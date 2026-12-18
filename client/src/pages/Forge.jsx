import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { fmt } from "../lib/format.js";
import RippleChart from "../components/RippleChart.jsx";
import { ImpactChips, Loader, ErrorBox, PageHead } from "../components/Bits.jsx";
import { Quill, Restore, Check, Close, Ripple, Book } from "../components/Icons.jsx";

// Users never type the story: they pick one hardcoded outcome per event, then
// walk down the scenario tree through up to three follow-up decisions.
// Draft = { picks: { [eventId]: "root/child/grandchild" }, title: a chosen name, isPublic }
const DRAFT_KEY = "tareekh.draft.v2";
const rootOf = (path) => (path ? path.split("/")[0] : null);
const depthOf = (path) => (path ? path.split("/").length - 1 : 0);
const emptyDraft = () => ({ picks: {}, title: "", isPublic: true });
const loadDraft = () => { try { return { ...emptyDraft(), ...JSON.parse(localStorage.getItem(DRAFT_KEY)) }; } catch { return emptyDraft(); } };

function OptionCard({ selected, onSelect, eyebrow, title, text, impact, children, history }) {
  return (
    <button type="button" role="radio" aria-checked={selected} className={`option ${selected ? "is-on" : ""} ${history ? "option--history" : ""}`} onClick={onSelect}>
      <span className="option-radio" aria-hidden="true">{selected && <Check size={14} />}</span>
      <span className="option-body">
        <span className="option-eyebrow">{eyebrow}</span>
        <span className="option-title">{title}</span>
        {text && <span className="option-text">{text}</span>}
        {impact && <ImpactChips impact={impact} compact />}
        {children}
      </span>
    </button>
  );
}

// The chain of follow-up decisions below a picked outcome.
function FollowUps({ root, path, onPick }) {
  const levels = [];
  let node = root;
  while (node?.next?.length) {
    const chosen = node.next.find((c) => path === c.path || path.startsWith(`${c.path}/`));
    levels.push({ parent: node, options: node.next, chosen });
    node = chosen;
  }
  if (!levels.length) return null;
  return (
    <div className="followups">
      {levels.map(({ parent, options, chosen }, i) => (
        <section className="followup" key={parent.path} aria-label={`Decision ${i + 1}`}>
          <span className="followup-dot" aria-hidden="true">{i + 1}</span>
          <header className="followup-head">
            <p className="eyebrow">{options[0].year} · Decision {i + 1} of 3 · after “{parent.name}”</p>
            <h3 className="followup-title">{options[0].question.title}</h3>
            <p className="muted">{options[0].question.prompt}</p>
          </header>
          <div className="options options--compact" role="radiogroup" aria-label={options[0].question.title}>
            <OptionCard history selected={!chosen} onSelect={() => onPick(parent.path)} eyebrow="Stop here" title="Let events take their course" text="End this branch of the story at this point." />
            {options.map((c, j) => (
              <OptionCard key={c.path} selected={chosen?.path === c.path} onSelect={() => onPick(c.path)} eyebrow={`Option ${String.fromCharCode(65 + j)} · ${c.name}`} title={c.label} text={c.description} impact={c.impact}>
                {c.children > 0 && <span className="option-more">Opens {c.children} more options in {c.next?.[0]?.year}</span>}
              </OptionCard>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function Forge() {
  const [params, setParams] = useSearchParams();
  const editSlug = params.get("edit");
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState(() => (editSlug ? emptyDraft() : loadDraft()));
  const [selectedId, setSelectedId] = useState(null);
  const [sim, setSim] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState(null);
  const [trees, setTrees] = useState({}); // event slug -> nested scenario tree

  useEffect(() => { api("/events").then(setEvents).catch(setError); }, []);

  // Edit mode: load the picks of a branch you own.
  useEffect(() => {
    if (!editSlug) return;
    api(`/timelines/${editSlug}`)
      .then((t) => setDraft({ title: t.title, isPublic: t.isPublic, picks: Object.fromEntries(t.choices.map((c) => [String(c.event), c.choice])) }))
      .catch(setError);
  }, [editSlug]);

  // Deep links from the chronicle: /forge?from=<slug>[&choice=<key>]
  useEffect(() => {
    if (!events) return;
    const ev = events.find((e) => e.slug === params.get("from"));
    if (ev) {
      setSelectedId(ev._id);
      const key = params.get("choice");
      if (key && ev.choices.some((c) => c.key === rootOf(key))) setDraft((d) => ({ ...d, picks: { ...d.picks, [ev._id]: key } }));
      params.delete("from"); params.delete("choice");
      setParams(params, { replace: true });
    } else if (!selectedId) {
      const first = events.find((e) => draft.picks[e._id]) || events.find((e) => e.slug === "samugarh-1658") || events[0];
      setSelectedId(first._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events]);

  useEffect(() => { if (!editSlug) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); }, [draft, editSlug]);

  const choices = useMemo(() => Object.entries(draft.picks).map(([event, choice]) => ({ event, choice })), [draft.picks]);

  // Live preview from the server's scenario engine.
  useEffect(() => {
    const ctrl = new AbortController();
    api("/timelines/simulate", { method: "POST", body: { choices }, signal: ctrl.signal }).then(setSim).catch(() => {});
    return () => ctrl.abort();
  }, [choices]);

  const pick = (eventId, key) => setDraft((d) => {
    const picks = { ...d.picks };
    if (key) picks[eventId] = key; else delete picks[eventId];
    return { ...d, picks };
  });
  const reset = () => setDraft(emptyDraft());

  // Events changed as a consequence of an earlier pick (from the simulation).
  const consequenceOf = useMemo(() => {
    const m = new Map();
    sim?.points?.forEach((p) => p.kind === "consequence" && p.cause && m.set(p.id, p));
    return m;
  }, [sim]);
  const names = [...new Set(sim?.picked?.flatMap((p) => [p.name, ...(p.steps || []).map((x) => x.name)]) || [])];
  const title = names.includes(draft.title) ? draft.title : names[0] || "";
  const count = choices.length;
  const depth = choices.reduce((n, c) => n + 1 + depthOf(c.choice), 0);

  // Load the scenario tree of the selected event once it has a picked outcome.
  const selectedEv = events?.find((e) => e._id === selectedId);
  const needTree = selectedEv && draft.picks[selectedEv._id] && !trees[selectedEv.slug];
  useEffect(() => {
    if (!needTree) return;
    api(`/scenarios/${selectedEv.slug}`).then((t) => setTrees((m) => ({ ...m, [selectedEv.slug]: t.roots }))).catch(() => {});
  }, [needTree, selectedEv]);

  const publish = async () => {
    setPublishError(null);
    if (!user) { navigate("/signin?next=/forge"); return; }
    setPublishing(true);
    try {
      const body = { choices, title, isPublic: draft.isPublic };
      const t = editSlug ? await api(`/timelines/${editSlug}`, { method: "PUT", body }) : await api("/timelines", { method: "POST", body });
      if (!editSlug) localStorage.removeItem(DRAFT_KEY);
      navigate(`/t/${t.slug}`);
    } catch (e) {
      setPublishError(e.message);
    } finally {
      setPublishing(false);
    }
  };

  if (error) return <div className="container pad"><ErrorBox error={error} /></div>;
  if (!events) return <Loader />;

  const ev = events.find((e) => e._id === selectedId) || events[0];
  const current = draft.picks[ev._id];
  const currentRoot = rootOf(current);
  const tree = currentRoot && trees[ev.slug]?.find((r) => r.key === currentRoot);
  const knockOn = consequenceOf.get(ev._id);
  const s = sim?.summary;

  return (
    <div className="forge">
      <PageHead eyebrow={editSlug ? "Editing your chronicle" : "The Forge of Decrees"} title={<>Choose how <em>history turns.</em></>}>
        <p>Pick a turning point and choose one of its alternate outcomes. Each choice sets off a scripted chain of consequences. Recorded history stays untouched; your choices become a branch.</p>
      </PageHead>

      <div className="container forge-grid">
        <aside className="forge-list panel" aria-label="Events">
          <div className="forge-list-head">
            <h3>The chronicle</h3>
            <span className="badge">{depth} choice{depth === 1 ? "" : "s"}</span>
          </div>
          <ol>
            {events.map((e) => {
              const k = draft.picks[e._id];
              const ch = k && e.choices.find((c) => c.key === rootOf(k));
              const cons = consequenceOf.get(e._id);
              return (
                <li key={e._id}>
                  <button className={`forge-row ${e._id === ev._id ? "is-on" : ""} ${ch ? "is-rw" : cons ? "is-custom" : ""}`} onClick={() => setSelectedId(e._id)}>
                    <span className="forge-row-year">{e.year}</span>
                    <span className="forge-row-title">{ch ? ch.title : cons ? cons.title : e.title}</span>
                    {ch && depthOf(k) > 0 && <span className="forge-row-depth" title={`${depthOf(k)} follow-up decision${depthOf(k) > 1 ? "s" : ""}`}>+{depthOf(k)}</span>}
                    {ch && <Quill size={14} className="forge-row-icon" />}
                    {!ch && cons && <Ripple size={14} className="forge-row-icon forge-row-icon--lapis" />}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        <div className="forge-main">
          <section className="panel editor">
            <div className="editor-head">
              <img src={ev.image} alt="" className="editor-thumb" />
              <div>
                <p className="eyebrow">{ev.year} · {ev.emperor}</p>
                <h2 className="editor-title">What happens at this turning point?</h2>
                <p className="muted editor-desc">Choose one outcome. Hover the chips to compare their effect on the empire.</p>
              </div>
            </div>

            {knockOn && !current && (
              <p className="knock-on"><Ripple size={16} /> Already changed by your choice <b>{knockOn.cause}</b>: “{knockOn.title}”. Picking an outcome here will replace it.</p>
            )}

            <div className="options" role="radiogroup" aria-label={`Outcomes for ${ev.title}`}>
              <OptionCard history selected={!current} onSelect={() => pick(ev._id, null)} eyebrow="As history recorded" title={ev.title} text={ev.description} impact={ev.impact} />
              {ev.choices.map((c, i) => (
                <OptionCard key={c.key} selected={currentRoot === c.key} onSelect={() => currentRoot !== c.key && pick(ev._id, c.key)} eyebrow={`Option ${String.fromCharCode(65 + i)} · ${c.name}`} title={c.label} text={c.description} impact={c.impact}>
                  {(c.consequences.length > 0 || c.overrides.length > 0) && (
                    <span className="option-leads">
                      <b>Leads to</b>
                      {[...c.consequences.map((x) => ({ year: x.year, title: x.title })), ...c.overrides.map((o) => ({ year: events.find((e) => e.slug === o.slug)?.year, title: o.title }))]
                        .sort((a, b) => a.year - b.year)
                        .map((x) => <span key={x.title}><em>{x.year}</em> {x.title}</span>)}
                    </span>
                  )}
                </OptionCard>
              ))}
            </div>

            {current && (tree ? <FollowUps root={tree} path={current} onPick={(p) => pick(ev._id, p)} /> : <p className="muted small followups-loading">Loading what happens next…</p>)}
          </section>

          <section className="panel">
            <div className="tiles">
              <div className="tile"><span>Branch point</span><b>{s?.branchYear ?? "—"}</b></div>
              <div className="tile"><span>Divergence</span><b>{fmt(s?.divergence ?? 0)}</b></div>
              <div className="tile"><span>Legacy in 1857</span><b>{fmt(s?.legacy)}</b><em>history {fmt(s?.canonicalLegacy)}</em></div>
            </div>
            <p className="verdict">{s?.verdict || "Choose an outcome to see the ripples."}</p>
            {sim && <RippleChart points={sim.points} mode="compare" branchYear={s?.branchYear} height={320} />}
            {sim?.epilogues?.length > 0 && (
              <div className="epilogues">
                <h4 className="mini-head"><Book size={14} /> How your story ends</h4>
                {sim.epilogues.map((e, i) => <p key={i}><b>{e.year} · {e.name}.</b> {e.text}</p>)}
              </div>
            )}
          </section>

          <section className="panel publish">
            <h3 className="display display--sm">{editSlug ? "Save your chronicle" : "Publish your chronicle"}</h3>
            {count === 0 ? (
              <p className="muted">Choose at least one alternate outcome to publish a chronicle.</p>
            ) : (
              <>
                <div className="field">
                  <span className="field-label">Name your chronicle after one of your choices</span>
                  <div className="title-picks" role="radiogroup" aria-label="Chronicle title">
                    {names.map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={title === n} className={`title-pick ${title === n ? "is-on" : ""}`} onClick={() => setDraft((d) => ({ ...d, title: n }))}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="check">
                  <input type="checkbox" checked={draft.isPublic} onChange={(e) => setDraft((d) => ({ ...d, isPublic: e.target.checked }))} />
                  <span>Show in the public gallery</span>
                </label>
              </>
            )}
            {publishError && <p className="form-error" role="alert">{publishError}</p>}
            <div className="publish-actions">
              {!editSlug && count > 0 && <button className="btn btn--ghost" onClick={reset}><Restore size={16} /> Restore all history</button>}
              {editSlug && <Link to={`/t/${editSlug}`} className="btn btn--ghost"><Close size={16} /> Cancel</Link>}
              <button className="btn btn--gold" onClick={publish} disabled={publishing || count === 0 || !ready}>
                <Check /> {!user ? "Sign in to publish" : publishing ? "Sealing the decree…" : editSlug ? "Save changes" : "Publish chronicle"}
              </button>
            </div>
            {!user && count > 0 && <p className="muted small">Your choices are saved in this browser while you sign in.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
