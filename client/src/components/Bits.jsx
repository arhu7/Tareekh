import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { STATS, signed, timeAgo, fmt } from "../lib/format.js";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { Flame, Scale } from "./Icons.jsx";

import { assetFor } from "../lib/images.js";
export function ImpactChips({ impact = {}, compact = false }) {
  return (
    <div className={`chips ${compact ? "chips--compact" : ""}`}>
      {STATS.map((s) => {
        const v = impact[s.key] ?? 0;
        return (
          <span key={s.key} className={`chip ${v > 0 ? "is-up" : v < 0 ? "is-down" : ""}`}>
            <i style={{ background: s.color }} aria-hidden="true" />
            <span className="chip-label">{s.label}</span>
            <b>{signed(v)}</b>
          </span>
        );
      })}
    </div>
  );
}

export function Loader({ label = "Unrolling the scrolls…" }) {
  return (
    <div className="loader" role="status">
      <span className="loader-star" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBox({ error, children }) {
  return (
    <div className="error-box" role="alert">
      <strong>The archive could not be opened.</strong>
      <span>{error?.message || String(error)}</span>
      {children}
    </div>
  );
}

export function PageHead({ eyebrow, title, children, image }) {
  return (
    <section className={`page-head ${image ? "page-head--image" : ""}`}>
      {image && <div className="page-head-bg" style={{ backgroundImage: `url(${image})` }} aria-hidden="true" />}
      <div className="container page-head-inner">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display display--lg">{title}</h1>
        {children && <div className="page-head-body">{children}</div>}
      </div>
    </section>
  );
}

export function VoteBar({ slug, votes, onChange, size = "md" }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(null);
  const vote = async (kind) => {
    if (!user) return navigate(`/signin?next=/t/${slug}`);
    setBusy(kind);
    try {
      onChange(await api(`/timelines/${slug}/vote`, { method: "POST", body: { kind } }));
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className={`votes votes--${size}`}>
      <button className={`vote ${votes.mine?.wild ? "is-on" : ""}`} onClick={() => vote("wild")} disabled={busy === "wild"} aria-pressed={!!votes.mine?.wild} title="Vote: wildest rewrite">
        <Flame size={16} /> <span>Wildest</span> <b>{votes.wild}</b>
      </button>
      <button className={`vote ${votes.mine?.realistic ? "is-on" : ""}`} onClick={() => vote("realistic")} disabled={busy === "realistic"} aria-pressed={!!votes.mine?.realistic} title="Vote: most realistic rewrite">
        <Scale size={16} /> <span>Realistic</span> <b>{votes.realistic}</b>
      </button>
    </div>
  );
}

export function TimelineCard({ t }) {
  const delta = (t.stats?.legacy ?? 0) - (t.stats?.canonicalLegacy ?? 0);
  return (
    <Link to={`/t/${t.slug}`} className="tl-card">
      <div className="tl-card-img" style={{ backgroundImage: `url(${t.cover || assetFor("jahangirsufi")})` }}>
        {t.stats?.branchYear && <span className="tl-card-year">Branches {t.stats.branchYear}</span>}
      </div>
      <div className="tl-card-body">
        <h3>{t.title}</h3>
        <p className="tl-card-summary">{t.summary || t.stats?.verdict}</p>
        <div className="tl-card-meta">
          <span>by <b>{t.authorName}</b> · {timeAgo(t.createdAt)}</span>
        </div>
        <div className="tl-card-stats">
          <span title="Average of Treasury, Territory and Stability in 1857">
            Legacy <b>{fmt(t.stats?.legacy)}</b>
            <em className={delta >= 0 ? "up" : "down"}>{delta >= 0 ? "▲" : "▼"} {fmt(Math.abs(delta))}</em>
          </span>
          <span className="tl-card-votes">
            <Flame size={14} /> {t.votes.wild}
            <Scale size={14} /> {t.votes.realistic}
          </span>
        </div>
      </div>
    </Link>
  );
}

export { assetFor } from "../lib/images.js";
