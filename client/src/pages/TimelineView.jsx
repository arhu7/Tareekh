import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { fmt, timeAgo } from "../lib/format.js";
import RippleChart from "../components/RippleChart.jsx";
import { ImpactChips, Loader, ErrorBox, VoteBar } from "../components/Bits.jsx";
import { LinkIcon, Edit, Trash, Check, Quill, Ripple } from "../components/Icons.jsx";

export default function TimelineView() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [t, setT] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showEarly, setShowEarly] = useState(false);

  useEffect(() => {
    setT(null);
    api(`/timelines/${slug}`).then(setT).catch(setError);
  }, [slug, user]);

  const share = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const remove = async () => {
    await api(`/timelines/${slug}`, { method: "DELETE" });
    navigate("/gallery?mine=1");
  };

  if (error) return <div className="container pad"><ErrorBox error={error}><Link to="/gallery" className="link-gold">Back to the gallery</Link></ErrorBox></div>;
  if (!t) return <Loader />;

  const { points, summary } = t.simulation;
  const mine = user && user.id === t.author;
  const diff = summary.legacy - summary.canonicalLegacy;
  const firstBranch = points.findIndex((p) => p.kind !== "canonical");
  const hiddenCount = showEarly ? 0 : Math.max(0, firstBranch - 1);

  return (
    <div className="tl-view">
      <section className="tl-hero">
        <div className="tl-hero-bg" style={{ backgroundImage: `url(${t.cover})` }} aria-hidden="true" />
        <div className="container tl-hero-inner">
          <p className="eyebrow">Alternate chronicle · branches in {summary.branchYear}</p>
          <h1 className="display display--xl">{t.title}</h1>
          {t.summary && <p className="lede">{t.summary}</p>}
          <p className="byline">
            <span className="avatar" aria-hidden="true">{t.authorName[0].toUpperCase()}</span>
            by <b>{t.authorName}</b> · {timeAgo(t.createdAt)} {!t.isPublic && <span className="badge">Private</span>}
          </p>
          <div className="tl-actions">
            <VoteBar slug={t.slug} votes={t.votes} onChange={(votes) => setT((x) => ({ ...x, votes }))} size="lg" />
            <button className="btn btn--ghost" onClick={share}>{copied ? <><Check /> Link copied</> : <><LinkIcon /> Share</>}</button>
            {mine && <Link to={`/forge?edit=${t.slug}`} className="btn btn--ghost"><Edit /> Edit</Link>}
            {mine && !confirming && <button className="btn btn--ghost btn--danger" onClick={() => setConfirming(true)}><Trash /> Delete</button>}
            {mine && confirming && (
              <span className="confirm">
                Delete forever?
                <button className="btn btn--danger btn--sm" onClick={remove}>Delete</button>
                <button className="btn btn--ghost btn--sm" onClick={() => setConfirming(false)}>Keep</button>
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container">
          <div className="panel">
            <div className="tiles">
              <div className="tile"><span>Branch point</span><b>{summary.branchYear}</b></div>
              <div className="tile"><span>Divergence</span><b>{fmt(summary.divergence)}</b></div>
              <div className="tile"><span>Legacy in 1857</span><b>{fmt(summary.legacy)}</b><em className={diff >= 0 ? "up" : "down"}>{diff >= 0 ? "▲" : "▼"} {fmt(Math.abs(diff))} vs history ({fmt(summary.canonicalLegacy)})</em></div>
            </div>
            <p className="verdict">{summary.verdict}</p>
            <RippleChart points={points} mode="compare" branchYear={summary.branchYear} height={340} caption="Solid lines follow this branch; dashed lines follow recorded history. Index from 0 to 100." />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <h2 className="display display--md">The alternate chronicle</h2>
          {hiddenCount > 0 && (
            <button className="story-more" onClick={() => setShowEarly(true)}>
              Show the {hiddenCount} earlier events of recorded history
            </button>
          )}
          <ol className="story">
            {points.map((p, i) => i < hiddenCount ? null : (
              <li key={p.id} className={`story-item is-${p.kind} ${p.rippled ? "is-rippled" : ""} ${i < firstBranch ? "is-before" : ""}`}>
                <div className="story-year">{p.year}</div>
                <div className="story-card">
                  {p.kind === "rewritten" && <span className="badge badge--gold"><Quill size={12} /> Your choice</span>}
                  {p.kind === "consequence" && <span className="badge badge--lapis"><Ripple size={12} /> Consequence of {p.cause}</span>}
                  {p.rippled && <span className="badge badge--rose"><Ripple size={12} /> Ripple {fmt(p.ripple)}</span>}
                  <h3>{p.title}</h3>
                  {p.originalTitle && <p className="story-orig">History: <s>{p.originalTitle}</s></p>}
                  {p.question && <p className="story-q">Decision: {p.question}</p>}
                  {(p.kind !== "canonical" || i === firstBranch) && p.description && <p className="story-text">{p.description}</p>}
                  {p.kind !== "canonical" && <ImpactChips impact={p.impact} compact />}
                </div>
              </li>
            ))}
          </ol>
          {t.simulation.epilogues?.length > 0 && (
            <div className="panel epilogues epilogues--final">
              <p className="eyebrow">Epilogue</p>
              {t.simulation.epilogues.map((e, i) => <p key={i}><b>{e.year} · {e.name}.</b> {e.text}</p>)}
            </div>
          )}
          <div className="center">
            <Link to="/forge" className="btn btn--gold"><Quill /> Forge your own</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
