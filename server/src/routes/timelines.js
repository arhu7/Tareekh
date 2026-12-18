import { Router } from "express";
import crypto from "node:crypto";
import mongoose from "mongoose";
import Event from "../models/Event.js";
import Timeline from "../models/Timeline.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { simulateChoices } from "../lib/ripple.js";
import { loadNodes, validPath, MAX_PATH } from "../lib/scenarios.js";

import { assetFor } from "../lib/images.js";
const router = Router();

// Users never send text for the story: only which option they picked for which
// event, as a path down the scenario tree ("root/child/grandchild"). Anything that
// is not a real event + option is dropped, and a path is cut back to the part of
// it that exists in the tree.
async function readPicks(body = {}) {
  const events = await Event.find().lean();
  const byId = new Map(events.map((e) => [String(e._id), e]));
  const seen = new Set();
  const raw = (Array.isArray(body.choices) ? body.choices : [])
    .map((p) => ({ event: String(p?.event ?? ""), choice: String(p?.choice ?? "").slice(0, MAX_PATH) }))
    .filter((p) => {
      const ev = byId.get(p.event);
      const root = p.choice.split("/")[0];
      if (!ev || seen.has(p.event) || !ev.choices.some((c) => c.key === root)) return false;
      seen.add(p.event);
      return true;
    });
  const nodes = await loadNodes(raw);
  const picks = raw.map((p) => ({ ...p, choice: validPath(p.event, p.choice, nodes) }));
  return { events, picks, nodes };
}

// Title: one of the picked scenarios' names (chosen from a list, never typed).
function titleFor(picked, requested) {
  const names = picked.flatMap((p) => [p.name, ...p.steps.map((s) => s.name)]);
  return names.includes(requested) ? requested : names[0];
}
const summaryFor = (picked) =>
  picked.map((p) => [`${p.year}: ${p.label}.`, ...p.steps.map((s) => `${s.year}: ${s.title}.`)].join(" ")).join(" ").slice(0, 600);

const serialize = (t, userId, extra = {}) => {
  const { votes, author, ...rest } = t;
  const has = (arr) => !!userId && arr.some((v) => String(v) === String(userId));
  return {
    ...rest,
    author: String(author),
    votes: {
      wild: votes.wild.length,
      realistic: votes.realistic.length,
      mine: { wild: has(votes.wild), realistic: has(votes.realistic) },
    },
    ...extra,
  };
};

// POST /api/timelines/simulate { choices } -> live preview of an unsaved branch
router.post("/simulate", async (req, res) => {
  const { events, picks, nodes } = await readPicks(req.body);
  res.json(simulateChoices(events, picks, nodes));
});

// GET /api/timelines?sort=top|wild|realistic|new&mine=1
router.get("/", optionalAuth, async (req, res) => {
  const { sort = "top", mine } = req.query;
  const match = mine && req.user ? { author: new mongoose.Types.ObjectId(req.user.id) } : { isPublic: true };
  const sortBy = {
    wild: { wildCount: -1, createdAt: -1 },
    realistic: { realisticCount: -1, createdAt: -1 },
    new: { createdAt: -1 },
    top: { totalVotes: -1, createdAt: -1 },
  }[sort] ?? { totalVotes: -1 };
  const list = await Timeline.aggregate([
    { $match: match },
    { $addFields: { wildCount: { $size: "$votes.wild" }, realisticCount: { $size: "$votes.realistic" } } },
    { $addFields: { totalVotes: { $add: ["$wildCount", "$realisticCount"] } } },
    { $sort: sortBy },
    { $limit: 60 },
    { $project: { wildCount: 0, realisticCount: 0, totalVotes: 0 } },
  ]);
  res.json(list.map((t) => serialize(t, req.user?.id)));
});

// GET /api/timelines/:slug -> one branch with its full scenario
router.get("/:slug", optionalAuth, async (req, res) => {
  const t = await Timeline.findOne({ slug: req.params.slug }).lean();
  if (!t || (!t.isPublic && String(t.author) !== req.user?.id)) return res.status(404).json({ error: "This chronicle was not found." });
  const [events, nodes] = await Promise.all([Event.find().lean(), loadNodes(t.choices)]);
  res.json(serialize(t, req.user?.id, { simulation: simulateChoices(events, t.choices, nodes) }));
});

async function build(body, events, picks, nodes) {
  const sim = simulateChoices(events, picks, nodes);
  const first = events.find((e) => String(e._id) === sim.picked[0]?.event);
  return {
    title: titleFor(sim.picked, body?.title),
    summary: summaryFor(sim.picked),
    choices: picks,
    stats: sim.summary,
    cover: first?.image || assetFor("jahangirsufi"),
  };
}

// POST /api/timelines { choices, title?, isPublic? } -> publish a branch
router.post("/", requireAuth, async (req, res) => {
  const { events, picks, nodes } = await readPicks(req.body);
  if (!picks.length) return res.status(400).json({ error: "Choose an alternate outcome for at least one event." });
  const t = await Timeline.create({
    slug: crypto.randomBytes(5).toString("base64url"),
    author: req.user.id,
    authorName: req.user.username,
    isPublic: req.body?.isPublic !== false,
    ...(await build(req.body, events, picks, nodes)),
  });
  res.status(201).json(serialize(t.toObject(), req.user.id));
});

// PUT /api/timelines/:slug -> change the picks of your own branch
router.put("/:slug", requireAuth, async (req, res) => {
  const t = await Timeline.findOne({ slug: req.params.slug });
  if (!t) return res.status(404).json({ error: "This chronicle was not found." });
  if (String(t.author) !== req.user.id) return res.status(403).json({ error: "Only the author can edit this chronicle." });
  const { events, picks, nodes } = await readPicks(req.body);
  if (!picks.length) return res.status(400).json({ error: "Choose an alternate outcome for at least one event." });
  Object.assign(t, await build(req.body, events, picks, nodes));
  if (req.body?.isPublic !== undefined) t.isPublic = !!req.body.isPublic;
  await t.save();
  res.json(serialize(t.toObject(), req.user.id));
});

// DELETE /api/timelines/:slug
router.delete("/:slug", requireAuth, async (req, res) => {
  const t = await Timeline.findOne({ slug: req.params.slug });
  if (!t) return res.status(404).json({ error: "This chronicle was not found." });
  if (String(t.author) !== req.user.id) return res.status(403).json({ error: "Only the author can delete this chronicle." });
  await t.deleteOne();
  res.status(204).end();
});

// POST /api/timelines/:slug/vote { kind: "wild" | "realistic" } -> toggles your vote
router.post("/:slug/vote", requireAuth, async (req, res) => {
  const kind = req.body?.kind;
  if (!["wild", "realistic"].includes(kind)) return res.status(400).json({ error: "Vote must be 'wild' or 'realistic'." });
  const t = await Timeline.findOne({ slug: req.params.slug });
  if (!t) return res.status(404).json({ error: "This chronicle was not found." });
  const list = t.votes[kind];
  const i = list.findIndex((v) => String(v) === req.user.id);
  if (i >= 0) list.splice(i, 1);
  else list.push(req.user.id);
  await t.save();
  res.json(serialize(t.toObject(), req.user.id).votes);
});

export default router;
