import { Router } from "express";
import Event from "../models/Event.js";
import Scenario from "../models/Scenario.js";

const router = Router();

const FIELDS = "path parent depth key year name label title description impact tone epilogue question children";

// GET /api/scenarios -> size of the whole tree
router.get("/", async (_req, res) => {
  const [events, nodes, roots, leaves, byDepth] = await Promise.all([
    Event.countDocuments({ "choices.0": { $exists: true } }),
    Scenario.countDocuments(),
    Scenario.countDocuments({ depth: 0 }),
    Scenario.countDocuments({ children: 0 }),
    Scenario.aggregate([{ $group: { _id: "$depth", n: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
  ]);
  res.json({
    turningPoints: events,
    outcomes: roots,
    followUps: nodes - roots,
    scenarios: nodes,
    decisions: await Scenario.countDocuments({ children: { $gt: 0 } }),
    paths: leaves,
    depth: byDepth.length - 1,
    byDepth: byDepth.map((d) => d.n),
  });
});

// GET /api/scenarios/:slug -> the whole tree of one event, nested
// GET /api/scenarios/:slug?root=<key> -> only one outcome's subtree
router.get("/:slug", async (req, res) => {
  const ev = await Event.findOne({ slug: req.params.slug }).select("slug title year emperor image impact description").lean();
  if (!ev) return res.status(404).json({ error: "No such turning point." });
  const filter = { event: ev._id };
  if (req.query.root) filter.root = String(req.query.root);
  const flat = await Scenario.find(filter).select(FIELDS).sort({ depth: 1, _id: 1 }).lean();

  const byPath = new Map();
  const roots = [];
  for (const n of flat) {
    const node = { ...n, _id: undefined, next: [] };
    byPath.set(n.path, node);
    if (n.parent === null) roots.push(node);
    else byPath.get(n.parent)?.next.push(node);
  }
  res.json({ event: ev, count: flat.length, roots });
});

export default router;
