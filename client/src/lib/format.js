export const STATS = [
  { key: "treasury", label: "Treasury", color: "var(--s-treasury)" },
  { key: "territory", label: "Territory", color: "var(--s-territory)" },
  { key: "stability", label: "Stability", color: "var(--s-stability)" },
];

export const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
export const fmt = (n) => (n == null ? "–" : Math.round(n).toString());
export const timeAgo = (iso) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  const units = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [u, sec] of units) if (s >= sec) { const n = Math.floor(s / sec); return `${n} ${u}${n > 1 ? "s" : ""} ago`; }
  return "just now";
};
