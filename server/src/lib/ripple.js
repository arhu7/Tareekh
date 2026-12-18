// Butterfly Effect Ripple engine.
//
// Every event carries an impact on three empire stats (Treasury, Territory,
// Stability). Walking the chronicle in order and adding impacts gives the
// empire's score curve. A branch replaces some events (rewrites) and/or adds
// invented ones; the difference ("divergence") it introduces does not stay
// constant: like a butterfly effect it grows with time, up to AMPLIFY_MAX
// extra, over AMPLIFY_YEARS years. This is a deliberately simple, explainable
// rule-based model (a future version could hand this step to an LLM).

export const STATS = ["treasury", "territory", "stability"];
export const START = { treasury: 45, territory: 15, stability: 50 };
const AMPLIFY_YEARS = 150;
const AMPLIFY_MAX = 1;

const clamp = (v) => Math.max(0, Math.min(100, v));
const round = (v) => Math.round(v * 10) / 10;
const impactOf = (x = {}) => Object.fromEntries(STATS.map((s) => [s, Number(x[s]) || 0]));
const amplify = (years) => 1 + AMPLIFY_MAX * Math.min(1, Math.max(0, years) / AMPLIFY_YEARS);

/**
 * @param {Array} events   canonical events (any order) with _id, year, order, impact
 * @param {Array} rewrites [{ event: id, title, description, impact, cause? }]
 * @param {Array} customEvents [{ year, title, description, impact, cause }]
 */
export function simulate(events, rewrites = [], customEvents = []) {
  const byId = new Map(rewrites.map((r) => [String(r.event), r]));
  const canonical = [...events].sort((a, b) => a.order - b.order);

  // Merge canonical (possibly rewritten) events with invented ones.
  const merged = canonical.map((e) => {
    const rw = byId.get(String(e._id));
    return {
      kind: rw ? (rw.cause ? "consequence" : "rewritten") : "canonical",
      cause: rw?.cause,
      id: String(e._id),
      slug: e.slug,
      year: e.year,
      order: e.order,
      title: rw ? rw.title : e.title,
      description: rw ? rw.description || e.description : e.description,
      originalTitle: rw ? e.title : undefined,
      image: e.image,
      emperor: e.emperor,
      impact: impactOf(rw ? rw.impact : e.impact),
      canonicalImpact: impactOf(e.impact),
    };
  });
  customEvents.forEach((c, i) => {
    // Invented events slot in after every canonical event of an earlier or equal year.
    const after = canonical.filter((e) => e.year <= c.year).at(-1);
    merged.push({
      kind: c.chosen ? "rewritten" : "consequence",
      cause: c.cause,
      question: c.question,
      id: c._id ? String(c._id) : `custom-${i}`,
      year: Number(c.year),
      order: (after ? after.order : 0) + 0.5 + i / 1000,
      title: c.title,
      description: c.description || "",
      image: "",
      emperor: "",
      impact: impactOf(c.impact),
      canonicalImpact: impactOf({}),
    });
  });
  merged.sort((a, b) => a.order - b.order);

  // Divergences: where the branch differs from history, and by how much.
  const divergences = merged
    .filter((e) => e.kind !== "canonical")
    .map((e) => ({
      year: e.year,
      delta: Object.fromEntries(STATS.map((s) => [s, e.impact[s] - e.canonicalImpact[s]])),
    }));

  const branchYear = divergences.length ? Math.min(...divergences.map((d) => d.year)) : null;

  // Walk the merged chronicle, tracking both the canonical and the alternate score.
  const canon = { ...START };
  const points = merged.map((e) => {
    STATS.forEach((s) => (canon[s] += e.canonicalImpact[s]));
    const alt = {};
    STATS.forEach((s) => {
      const ripple = divergences
        .filter((d) => d.year <= e.year)
        .reduce((sum, d) => sum + d.delta[s] * amplify(e.year - d.year), 0);
      alt[s] = clamp(canon[s] + ripple);
    });
    const c = Object.fromEntries(STATS.map((s) => [s, clamp(canon[s])]));
    const gap = STATS.reduce((sum, s) => sum + Math.abs(alt[s] - c[s]), 0) / STATS.length;
    return {
      ...e,
      canonical: Object.fromEntries(STATS.map((s) => [s, round(c[s])])),
      alternate: Object.fromEntries(STATS.map((s) => [s, round(alt[s])])),
      ripple: round(gap),
      rippled: branchYear !== null && e.kind === "canonical" && e.year >= branchYear && gap >= 3,
    };
  });

  const last = points.at(-1);
  const legacyOf = (p) => round(STATS.reduce((sum, s) => sum + p[s], 0) / STATS.length);
  const legacy = last ? legacyOf(last.alternate) : 0;
  const canonicalLegacy = last ? legacyOf(last.canonical) : 0;
  const divergence = round(points.reduce((sum, p) => sum + p.ripple, 0) / Math.max(1, points.length));

  return {
    points,
    summary: {
      branchYear,
      divergence,
      legacy,
      canonicalLegacy,
      verdict: verdictFor(legacy, canonicalLegacy, divergence, branchYear),
      final: last ? { canonical: last.canonical, alternate: last.alternate } : null,
    },
  };
}

/**
 * Turns a user's picks into the scripted scenario.
 * @param {Array} events canonical events, each with its hardcoded `choices`
 * @param {Array} picks  [{ event: id, choice: "root/child/grandchild..." }]
 * @param {Map}   nodes  scenario-tree nodes below the roots, keyed `${eventId}|${path}`
 * @returns {{ rewrites, customEvents, picked, epilogues }}
 *  - each step taken down the tree after the root becomes an event of its own,
 *  - the picked event is rewritten with the choice's outcome,
 *  - its consequences are inserted as new events,
 *  - its overrides change later events, unless the user picked an outcome
 *    for that later event too (an explicit pick always wins).
 */
export function resolveChoices(events, picks = [], nodes = new Map()) {
  const byId = new Map(events.map((e) => [String(e._id), e]));
  const bySlug = new Map(events.map((e) => [e.slug, e]));
  const picked = [];
  for (const p of picks) {
    const ev = byId.get(String(p.event));
    const [rootKey, ...rest] = String(p.choice).split("/");
    const ch = ev?.choices?.find((c) => c.key === rootKey);
    if (!ev || !ch || picked.some((x) => x.event === String(ev._id))) continue;
    // Walk down the tree as far as the path is valid.
    const steps = [];
    let path = rootKey;
    for (const seg of rest) {
      const node = nodes.get(`${ev._id}|${path}/${seg}`);
      if (!node) break;
      path = `${path}/${seg}`;
      steps.push(node);
    }
    picked.push({ event: String(ev._id), ev, ch, steps, path });
  }
  picked.sort((a, b) => a.ev.order - b.ev.order);

  const explicit = new Set(picked.map((p) => p.event));
  const rewrites = new Map();
  const customEvents = [];
  for (const { ev, ch, steps } of picked) {
    rewrites.set(String(ev._id), { event: String(ev._id), title: ch.title, description: ch.description, impact: ch.impact });
    for (const o of ch.overrides || []) {
      const target = bySlug.get(o.slug);
      if (!target || target.order <= ev.order || explicit.has(String(target._id))) continue;
      rewrites.set(String(target._id), { event: String(target._id), title: o.title, description: o.description, impact: o.impact, cause: ch.name });
    }
    for (const c of ch.consequences || []) customEvents.push({ year: c.year, title: c.title, description: c.description, impact: c.impact, cause: ch.name });
    steps.forEach((s, i) => customEvents.push({ year: s.year, title: s.title, description: s.description, impact: s.impact, cause: i ? steps[i - 1].name : ch.name, chosen: true, question: s.question?.title }));
  }
  return {
    rewrites: [...rewrites.values()],
    customEvents,
    picked: picked.map(({ ev, ch, steps, path }) => ({
      event: String(ev._id), slug: ev.slug, year: ev.year, choice: path, name: ch.name, label: ch.label,
      steps: steps.map((s) => ({ path: s.path, year: s.year, name: s.name, label: s.label, title: s.title, question: s.question?.title })),
    })),
    epilogues: picked.flatMap(({ ev, ch, steps }) => [
      { year: ev.year, name: ch.name, text: ch.epilogue },
      ...steps.map((s) => ({ year: s.year, name: s.name, text: s.epilogue })),
    ]),
  };
}

/** resolveChoices + simulate in one step. */
export function simulateChoices(events, picks, nodes) {
  const r = resolveChoices(events, picks, nodes);
  return { ...simulate(events, r.rewrites, r.customEvents), picked: r.picked, epilogues: r.epilogues };
}

function verdictFor(legacy, canonicalLegacy, divergence, branchYear) {
  if (branchYear === null) return "History holds. The chronicle runs as it was written.";
  if (divergence < 1) return "The story changes, but the empire's fortunes barely move.";
  const diff = legacy - canonicalLegacy;
  if (legacy >= 60) return "The Peacock Throne endures. The empire outlives 1857 and enters the modern age.";
  if (legacy >= 35) return "A diminished but living empire. The Mughals survive 1857 as a regional power.";
  if (diff > 10) return "The fall is softened. Delhi bends, but the dynasty clings on longer than in our history.";
  if (diff < -10) return "Collapse comes early. The empire fractures generations before 1857.";
  return "The ripples fade. The empire still falls, though its path to 1857 is redrawn.";
}
