import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { ImpactChips, Loader, ErrorBox, PageHead } from "../components/Bits.jsx";
import { ArrowRight } from "../components/Icons.jsx";

const TONES = {
  war: "War", gold: "Wealth", faith: "Faith", reform: "Reform", diplomacy: "Diplomacy", fracture: "Fracture", culture: "Culture",
};
const n = (v) => (v ?? 0).toLocaleString("en-US");
const playLink = (slug, path) => `/forge?from=${slug}&choice=${encodeURIComponent(path)}`;

function TreeNode({ node, slug, openAll }) {
  const kids = node.next || [];
  const row = (
    <div className="tnode-row">
      <span className="tnode-year">{node.year}</span>
      <span className="tnode-main">
        <span className="tnode-name">
          {node.name}
          {node.tone && <span className={`tone tone--${node.tone}`}>{TONES[node.tone]}</span>}
        </span>
        <span className="tnode-label">{node.depth === 0 ? node.label : node.title}</span>
      </span>
      <ImpactChips impact={node.impact} compact />
      <Link className="tnode-play" to={playLink(slug, node.path)} title="Open this path in the Forge">
        Play <ArrowRight size={14} />
      </Link>
    </div>
  );
  if (!kids.length) return <li className="tnode tnode--leaf">{row}</li>;
  return (
    <li className="tnode">
      <details open={openAll ?? node.depth === 0}>
        <summary>{row}</summary>
        <p className="tnode-q">
          <b>{kids[0].year} · {kids[0].question.title}.</b> {kids[0].question.prompt}
        </p>
        <ul className="tree">
          {kids.map((c) => <TreeNode key={c.path} node={c} slug={slug} openAll={openAll} />)}
        </ul>
      </details>
    </li>
  );
}

export default function ScenarioTree() {
  const [params, setParams] = useSearchParams();
  const slug = params.get("event") || "samugarh-1658";
  const [events, setEvents] = useState(null);
  const [stats, setStats] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [view, setView] = useState({ openAll: null, key: 0 });

  useEffect(() => {
    api("/events").then(setEvents).catch(setError);
    api("/scenarios").then(setStats).catch(() => {});
  }, []);
  useEffect(() => {
    setData(null);
    setView({ openAll: null, key: 0 });
    api(`/scenarios/${slug}`).then(setData).catch(setError);
  }, [slug]);

  if (error) return <div className="container pad"><ErrorBox error={error} /></div>;

  return (
    <div className="tree-page">
      <PageHead eyebrow="The tree of possibilities" title={<>Every road the empire <em>could have taken.</em></>}>
        <p>
          Each turning point branches into hand-written alternate outcomes. Each outcome opens a follow-up decision a few years later,
          and every answer opens another, three levels deep. Open any branch and play it in the Forge.
        </p>
      </PageHead>

      <div className="container">
        <div className="tiles tiles--4 tree-stats" aria-label="Size of the scenario tree">
          <div className="tile"><span>Turning points</span><b>{n(stats?.turningPoints ?? 29)}</b></div>
          <div className="tile"><span>Alternate outcomes</span><b>{n(stats?.outcomes ?? 60)}</b><em>written by hand</em></div>
          <div className="tile"><span>Follow-up scenarios</span><b>{n(stats?.followUps ?? 2340)}</b><em>in {n(stats?.decisions ?? 780)} decisions</em></div>
          <div className="tile"><span>Complete paths</span><b>{n(stats?.paths ?? 1620)}</b><em>{stats?.depth ?? 3} decisions deep</em></div>
        </div>
      </div>

      <div className="container forge-grid">
        <aside className="forge-list panel" aria-label="Turning points">
          <div className="forge-list-head"><h3>Turning points</h3></div>
          {!events ? <Loader /> : (
            <ol>
              {events.map((e) => (
                <li key={e._id}>
                  <button className={`forge-row ${e.slug === slug ? "is-on" : ""}`} onClick={() => setParams({ event: e.slug })}>
                    <span className="forge-row-year">{e.year}</span>
                    <span className="forge-row-title">{e.title}</span>
                    <span className="forge-row-depth" title={`${e.choices.length} alternate outcomes`}>{e.choices.length}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>

        <section className="panel tree-panel">
          {!data ? <Loader /> : (
            <>
              <div className="editor-head">
                <img src={data.event.image} alt="" className="editor-thumb" />
                <div>
                  <p className="eyebrow">{data.event.year} · {data.event.emperor}</p>
                  <h2 className="editor-title">{data.event.title}</h2>
                  <p className="muted editor-desc">
                    {n(data.count)} scenarios grow from this turning point: {data.roots.length} alternate outcomes, each with {n(data.count / data.roots.length - 1)} follow-ups.
                  </p>
                </div>
              </div>
              <div className="tree-tools">
                <span className="tnode-history"><b>As history recorded:</b> {data.event.title}</span>
                <span className="tree-tools-btns">
                  <button className="btn btn--ghost btn--sm" onClick={() => setView((v) => ({ openAll: true, key: v.key + 1 }))}>Expand all</button>
                  <button className="btn btn--ghost btn--sm" onClick={() => setView((v) => ({ openAll: false, key: v.key + 1 }))}>Collapse all</button>
                </span>
              </div>
              <ul className="tree tree--root" key={view.key}>
                {data.roots.map((r) => <TreeNode key={r.path} node={r} slug={slug} openAll={view.openAll} />)}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
