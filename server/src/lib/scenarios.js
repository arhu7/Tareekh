import Scenario from "../models/Scenario.js";

export const MAX_PATH = 400;

/** "a/b/c" -> ["a", "a/b", "a/b/c"] */
export const prefixes = (path) => path.split("/").map((_, i, parts) => parts.slice(0, i + 1).join("/"));

/**
 * Loads the tree nodes below the roots for a list of picks.
 * @param {Array} picks [{ event, choice: "root/child/..." }]
 * @returns {Map<string, object>} keyed by `${eventId}|${path}`
 */
export async function loadNodes(picks = []) {
  const deep = picks.filter((p) => String(p.choice).includes("/"));
  if (!deep.length) return new Map();
  const docs = await Scenario.find({
    $or: deep.map((p) => ({ event: p.event, path: { $in: prefixes(String(p.choice)).slice(1) } })),
  }).lean();
  return new Map(docs.map((d) => [`${d.event}|${d.path}`, d]));
}

/** The longest part of a pick's path that really exists in the tree. */
export function validPath(eventId, choice, nodes) {
  const parts = prefixes(choice);
  let ok = parts[0];
  for (const p of parts.slice(1)) {
    if (!nodes.has(`${eventId}|${p}`)) break;
    ok = p;
  }
  return ok;
}
