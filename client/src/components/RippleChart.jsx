import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { STATS, fmt } from "../lib/format.js";
import { Chart, Table } from "./Icons.jsx";

const X0 = 1520;
const X1 = 1862;
const M = { top: 18, right: 92, bottom: 34, left: 40 };

// Step path: a stat holds its value until the next event changes it.
function stepPath(points, key, field, x, y) {
  let d = "";
  points.forEach((p, i) => {
    const px = x(p.year);
    const py = y(p[field][key]);
    if (i === 0) d += `M${x(X0)},${py}H${px}`;
    else d += `H${px}V${py}`;
  });
  if (points.length) d += `H${x(X1)}`;
  return d;
}

// Push labels apart so they never overlap (min gap in px).
function spread(items, gap, lo, hi) {
  const s = [...items].sort((a, b) => a.y - b.y);
  for (let i = 1; i < s.length; i++) if (s[i].y - s[i - 1].y < gap) s[i].y = s[i - 1].y + gap;
  const over = s.length ? s[s.length - 1].y - hi : 0;
  if (over > 0) s.forEach((it) => (it.y -= over));
  for (let i = s.length - 2; i >= 0; i--) if (s[i + 1].y - s[i].y < gap) s[i].y = s[i + 1].y - gap;
  s.forEach((it) => (it.y = Math.max(lo, it.y)));
  return s;
}

/**
 * Butterfly Effect Ripple Meter.
 * mode "canonical": recorded history only. mode "compare": branch (solid) vs history (dashed).
 */
export default function RippleChart({ points = [], mode = "canonical", branchYear = null, markerYear = null, height = 340, caption }) {
  const wrap = useRef(null);
  const [width, setWidth] = useState(320);
  const [hover, setHover] = useState(null);
  useEffect(() => setHover(null), [points]);
  const [asTable, setAsTable] = useState(false);
  const compare = mode === "compare";
  const field = compare ? "alternate" : "canonical";

  useLayoutEffect(() => {
    if (!wrap.current) return;
    const measure = () => setWidth(Math.max(320, wrap.current?.clientWidth || 720));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap.current);
    window.addEventListener("load", measure);
    return () => { ro.disconnect(); window.removeEventListener("load", measure); };
  }, []);

  const narrow = width < 560;
  const margin = { ...M, right: narrow ? 16 : M.right };
  const iw = width - margin.left - margin.right;
  const ih = height - margin.top - margin.bottom;
  const x = (yr) => margin.left + ((yr - X0) / (X1 - X0)) * iw;
  const y = (v) => margin.top + (1 - v / 100) * ih;

  const paths = useMemo(
    () =>
      STATS.map((s) => ({
        ...s,
        main: stepPath(points, s.key, field, x, y),
        ghost: compare ? stepPath(points, s.key, "canonical", x, y) : null,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, field, compare, width, height]
  );

  const last = points.at(-1);
  const endLabels = last && !narrow
    ? spread(STATS.map((s) => ({ ...s, y: y(last[field][s.key]), v: last[field][s.key] })), 30, margin.top + 6, margin.top + ih - 16)
    : [];

  // Nearest event by x; for events sharing a year, the last one wins (state after both).
  const indexAt = (px) => {
    let best = 0;
    let bestD = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(x(p.year) - px);
      if (d <= bestD) { best = i; bestD = d; }
    });
    return best;
  };
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(indexAt(e.clientX - r.left));
  };
  const onKey = (e) => {
    if (!points.length) return;
    if (e.key === "ArrowRight") { e.preventDefault(); setHover((h) => Math.min(points.length - 1, (h ?? -1) + 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setHover((h) => Math.max(0, (h ?? points.length) - 1)); }
    if (e.key === "Escape") setHover(null);
  };

  const hp = hover != null ? points[hover] : null;
  const hx = hp ? x(hp.year) : 0;
  const tipLeft = hp && hx > width * 0.58;
  const ticks = [1550, 1600, 1650, 1700, 1750, 1800, 1850];

  return (
    <figure className="viz" ref={wrap}>
      <div className="viz-head">
        <div className="viz-legend" role="list" aria-label="Legend">
          {STATS.map((s) => (
            <span key={s.key} className="viz-key" role="listitem">
              <i style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
          {compare && (
            <>
              <span className="viz-key viz-key--style" role="listitem"><b className="ls ls--solid" />Your branch</span>
              <span className="viz-key viz-key--style" role="listitem"><b className="ls ls--dash" />Recorded history</span>
            </>
          )}
        </div>
        <button className="btn btn--ghost btn--xs" onClick={() => setAsTable((t) => !t)} aria-pressed={asTable}>
          {asTable ? <><Chart size={14} /> Chart</> : <><Table size={14} /> Table</>}
        </button>
      </div>

      {asTable ? (
        <div className="viz-table-wrap">
          <table className="viz-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Event</th>
                {STATS.map((s) => <th key={s.key} className="num">{s.label}{compare ? " (branch / history)" : ""}</th>)}
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.id} className={p.kind !== "canonical" ? "is-changed" : ""}>
                  <td>{p.year}</td>
                  <td>{p.title}</td>
                  {STATS.map((s) => (
                    <td key={s.key} className="num">
                      {fmt(p[field][s.key])}{compare && <span className="muted"> / {fmt(p.canonical[s.key])}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="viz-plot" style={{ height }}>
          <svg width={width} height={height} role="img" aria-label={caption || "Empire stats over time"}>
            {/* grid + y axis */}
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1={margin.left} x2={margin.left + iw} y1={y(v)} y2={y(v)} className="viz-grid" />
                <text x={margin.left - 10} y={y(v)} className="viz-tick" textAnchor="end" dominantBaseline="middle">{v}</text>
              </g>
            ))}
            {ticks.map((t) => (
              <text key={t} x={x(t)} y={margin.top + ih + 22} className="viz-tick" textAnchor="middle">{t}</text>
            ))}
            <line x1={margin.left} x2={margin.left + iw} y1={y(0)} y2={y(0)} className="viz-axis" />

            {markerYear != null && (
              <line x1={x(markerYear)} x2={x(markerYear)} y1={margin.top} y2={margin.top + ih} className="viz-marker" />
            )}
            {branchYear != null && (
              <g>
                <line x1={x(branchYear)} x2={x(branchYear)} y1={margin.top} y2={margin.top + ih} className="viz-branch" />
                <text x={x(branchYear) + 6} y={margin.top + 10} className="viz-branch-label">Branch · {branchYear}</text>
              </g>
            )}

            {compare && paths.map((p) => <path key={`g-${p.key}`} d={p.ghost} className="viz-line viz-line--ghost" style={{ stroke: p.color }} />)}
            {paths.map((p) => <path key={p.key} d={p.main} className="viz-line" style={{ stroke: p.color }} />)}

            {endLabels.map((l) => (
              <g key={l.key} transform={`translate(${margin.left + iw + 10},${l.y})`}>
                <text className="viz-end-value" dominantBaseline="middle">{fmt(l.v)}</text>
                <text className="viz-end-label" dy="13" dominantBaseline="middle">{l.label}</text>
              </g>
            ))}

            {hp && (
              <g pointerEvents="none">
                <line x1={hx} x2={hx} y1={margin.top} y2={margin.top + ih} className="viz-crosshair" />
                {STATS.map((s) => (
                  <circle key={s.key} cx={hx} cy={y(hp[field][s.key])} r="4.5" className="viz-dot" style={{ fill: s.color }} />
                ))}
              </g>
            )}

            <rect
              x={margin.left} y={margin.top} width={iw} height={ih}
              fill="transparent" tabIndex={0} className="viz-hit"
              aria-label="Chart area. Use left and right arrow keys to step through events."
              onPointerMove={onMove} onPointerLeave={() => setHover(null)} onKeyDown={onKey} onBlur={() => setHover(null)}
            />
          </svg>

          {hp && (
            <div className="viz-tip" style={{ left: tipLeft ? undefined : hx + 14, right: tipLeft ? width - hx + 14 : undefined, top: margin.top }}>
              <div className="viz-tip-year">{hp.year}{hp.kind === "rewritten" ? " · your choice" : hp.kind === "consequence" ? " · consequence" : ""}</div>
              <div className="viz-tip-title">{hp.title}</div>
              <table>
                <tbody>
                  {STATS.map((s) => (
                    <tr key={s.key}>
                      <td><i style={{ background: s.color }} />{s.label}</td>
                      <td className="num strong">{fmt(hp[field][s.key])}</td>
                      {compare && <td className="num muted">{fmt(hp.canonical[s.key])}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
              {compare && <div className="viz-tip-foot">branch · history</div>}
            </div>
          )}
        </div>
      )}
      {caption && <figcaption className="viz-caption">{caption}</figcaption>}
    </figure>
  );
}
