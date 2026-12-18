import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import Event from "../models/Event.js";
import Ruler from "../models/Ruler.js";
import User from "../models/User.js";
import Timeline from "../models/Timeline.js";
import Scenario from "../models/Scenario.js";
import eventSeed from "./events.js";
import { simulateChoices } from "../lib/ripple.js";
import { buildScenarioTree } from "./scenarioTree.js";
import { loadNodes } from "../lib/scenarios.js";
import { assetFor } from "../lib/images.js";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");

// Portraits available in client/public/assets for rulers named in the datasets.
const PORTRAITS = {
  Babur: "babur", Humayun: "humayun", Akbar: "akbar", Jahangir: "jahangir",
  "Shah Jahan": "shahjahan", Aurangzeb: "aurangzeb", "Bahadur Shah II": "zafar",
  Shivaji: "shivaji", "Maharana Pratap": "pratap", "Sher Shah Suri": "shershah",
};

// Minimal CSV parser (handles quoted fields, commas and quotes inside quotes).
export function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const num = (v) => (v === "" || v == null || isNaN(Number(v)) ? null : Number(v));
const clean = (v) => (!v || v === "None" ? "" : v);

async function loadRulers() {
  const csv = parseCSV(await fs.readFile(path.join(dataDir, "monarchs_asia.csv"), "utf8"));
  const mughalWindow = (r) => (num(r.reign_end) ?? 0) >= 1500 && (num(r.reign_start) ?? 9999) <= 1860;
  const fromCsv = csv
    .filter((r) => r.country_or_region === "India" || r.country_or_region === "Afghanistan" || /Mughal/i.test(r.notable_events) || r.dynasty_name === "Mughal Dynasty")
    .filter(mughalWindow)
    .map((r) => {
      const isMughal = r.dynasty_name === "Mughal Dynasty";
      return {
        dataset: "monarchs_asia",
        sourceId: num(r.id),
        name: r.monarch_name,
        dynasty: r.dynasty_name,
        title: r.title,
        region: r.country_or_region,
        reignStart: num(r.reign_start),
        reignEnd: num(r.reign_end),
        birthYear: num(r.birth_year),
        deathYear: num(r.death_year),
        religion: r.religion,
        capital: r.capital_city,
        notableEvents: r.notable_events.split(";").map((s) => s.trim()).filter(Boolean),
        predecessor: clean(r.predecessor),
        successor: clean(r.successor),
        source: r.source_link,
        isMughal,
        mughalContact: !isMughal && /Mughal|Aurangzeb|Akbar|Babur|Humayun|Shah Jahan/i.test(r.notable_events),
        image: PORTRAITS[r.monarch_name] ? assetFor(PORTRAITS[r.monarch_name]) : "",
      };
    });

  const xlsx = JSON.parse(await fs.readFile(path.join(dataDir, "indian_rulers.json"), "utf8"));
  const fromXlsx = xlsx.map((r) => ({
    dataset: "indian_rulers",
    sourceId: r.id,
    name: r.name,
    dynasty: r.dynasty,
    region: r.region,
    reignStart: r.startYear,
    reignEnd: r.endYear,
    notableEvents: [r.contribution],
    isMughal: r.dynasty === "Mughal Empire",
    image: PORTRAITS[r.name] ? assetFor(PORTRAITS[r.name]) : "",
  }));
  return [...fromCsv, ...fromXlsx];
}

// Sample branches, made of the same choices users pick from:
// [event slug, root outcome, which option (0, 1 or 2) to take at each follow-up decision]
const SAMPLE_BRANCHES = [
  { picks: [["samugarh-1658", "dara-wins", [0, 2, 0]]], votes: { wild: 3, realistic: 9 } },
  { picks: [["nadir-shah-1739", "karnal-victory", [1, 0]], ["plassey-1757", "mir-jafar-loyal", [2]]], votes: { wild: 6, realistic: 5 } },
  { picks: [["kannauj-1540", "humayun-wins", [0, 0, 1]], ["revenue-1580", "cash-crops", []]], votes: { wild: 8, realistic: 2 } },
  { picks: [["lahore-1585", "lahore-forever", [1]], ["shalimar-1641", "canals", [2, 1]], ["badshahi-1673", "walls", []]], votes: { wild: 2, realistic: 7 } },
];

// Follows option indexes down the tree from a root: [0, 2] -> "root/<first option>/<third option>"
async function pathFor(eventId, root, steps) {
  let path = root;
  for (const i of steps) {
    const kids = await Scenario.find({ event: eventId, parent: path }).sort({ _id: 1 }).select("path").lean();
    if (!kids[i]) break;
    path = kids[i].path;
  }
  return path;
}

export async function seedIfEmpty({ force = false } = {}) {
  if (force) {
    await Promise.all([Event.deleteMany({}), Scenario.deleteMany({}), Ruler.deleteMany({}), Timeline.deleteMany({}), User.deleteMany({ username: /^(chronicler|demo_\d+)$/ })]);
  }

  if ((await Event.countDocuments()) === 0) {
    await Event.insertMany(eventSeed);
    console.log(`[seed] ${eventSeed.length} canonical events`);
  }
  if ((await Scenario.countDocuments()) === 0) {
    const ids = new Map((await Event.find().select("slug").lean()).map((e) => [e.slug, e._id]));
    const nodes = buildScenarioTree(eventSeed).map((n) => ({ ...n, event: ids.get(n.eventSlug) }));
    await Scenario.insertMany(nodes, { ordered: false });
    console.log(`[seed] scenario tree: ${nodes.length} scenarios, ${nodes.filter((n) => !n.children).length} complete paths`);
  }
  if ((await Ruler.countDocuments()) === 0) {
    const rulers = await loadRulers();
    await Ruler.insertMany(rulers);
    console.log(`[seed] ${rulers.length} rulers from datasets`);
  }
  if ((await Timeline.countDocuments()) === 0) {
    const author = await User.create({ username: "chronicler", passwordHash: await User.hashPassword("chronicler123") });
    // A few voter accounts so sample timelines start with votes.
    const voters = await Promise.all(
      Array.from({ length: 10 }, async (_, i) =>
        User.findOneAndUpdate(
          { username: `demo_${i + 1}` },
          { $setOnInsert: { passwordHash: await User.hashPassword(crypto.randomBytes(12).toString("hex")) } },
          { upsert: true, new: true }
        )
      )
    );
    const events = await Event.find().lean();
    const bySlug = new Map(events.map((e) => [e.slug, e]));
    for (const b of SAMPLE_BRANCHES) {
      const choices = [];
      for (const [slug, root, steps] of b.picks) {
        const id = bySlug.get(slug)._id;
        choices.push({ event: id, choice: await pathFor(id, root, steps) });
      }
      const sim = simulateChoices(events, choices, await loadNodes(choices));
      await Timeline.create({
        slug: crypto.randomBytes(5).toString("base64url"),
        title: sim.picked[0].steps.at(-1)?.name || sim.picked[0].name,
        summary: sim.picked.map((p) => [`${p.year}: ${p.label}.`, ...p.steps.map((s) => `${s.year}: ${s.title}.`)].join(" ")).join(" ").slice(0, 600),
        author: author._id,
        authorName: author.username,
        choices,
        votes: {
          wild: voters.slice(0, b.votes.wild).map((v) => v._id),
          realistic: voters.slice(0, b.votes.realistic).map((v) => v._id),
        },
        stats: sim.summary,
        cover: bySlug.get(b.picks[0][0]).image,
      });
    }
    console.log(`[seed] ${SAMPLE_BRANCHES.length} sample alternate timelines (login: chronicler / chronicler123)`);
  }
}
