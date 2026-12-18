import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import RippleChart from "../components/RippleChart.jsx";
import { ImpactChips, Loader, ErrorBox } from "../components/Bits.jsx";
import { ArrowLeft, ArrowRight, Undo, Quill, Search, Close } from "../components/Icons.jsx";

// The web version of the C++ prototype: events form a doubly linked list
// (prev / next) and a history stack remembers where you travelled from.
const STACK_KEY = "tareekh.history";
const readStack = () => { try { return JSON.parse(sessionStorage.getItem(STACK_KEY)) || []; } catch { return []; } };

export default function Chronicle() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [events, setEvents] = useState(null);
  const [ripple, setRipple] = useState(null);
  const [error, setError] = useState(null);
  const [stack, setStack] = useState(readStack);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const railRef = useRef(null);

  useEffect(() => {
    Promise.all([api("/events"), api("/events/ripple")])
      .then(([ev, rp]) => { setEvents(ev); setRipple(rp); })
      .catch(setError);
  }, []);

  useEffect(() => { sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-50))); }, [stack]);

  const index = useMemo(() => {
    if (!events) return -1;
    const i = events.findIndex((e) => e.slug === slug);
    return i < 0 ? 0 : i;
  }, [events, slug]);
  const current = events?.[index];
  const prev = events?.[index - 1];
  const next = events?.[index + 1];

  // travel = goForward() in C++: push where we are, then move.
  const travel = (to) => {
    if (!to || to.slug === current?.slug) return;
    setStack((s) => [...s, current.slug]);
    navigate(`/chronicle/${to.slug}`);
  };
  // goBack() in C++: pop the history stack.
  const back = () => {
    if (!stack.length) return;
    const s = [...stack];
    const to = s.pop();
    setStack(s);
    navigate(`/chronicle/${to}`);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea, [contenteditable], .viz-hit")) return;
      if (e.key === "ArrowRight") travel(next);
      else if (e.key === "ArrowLeft") travel(prev);
      else if (e.key === "Backspace" || e.key.toLowerCase() === "b") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Keep the active stop on the rail in view.
  useEffect(() => {
    // Scroll the rail sideways only; never move the page itself.
    const rail = railRef.current;
    const stop = rail?.querySelector(".stop.is-active");
    if (rail && stop) {
      const left = stop.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft - rail.clientWidth / 2 + stop.clientWidth / 2;
      rail.scrollTo({ left, behavior: "smooth" });
    }
  }, [index]);

  // searchEvent() in C++: case-insensitive keyword search, now via the API.
  useEffect(() => {
    if (!query.trim()) return setResults(null);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api(`/events?q=${encodeURIComponent(query.trim())}`, { signal: ctrl.signal }).then(setResults).catch(() => {});
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query]);

  if (error) return <div className="container pad"><ErrorBox error={error} /></div>;
  if (!current) return <Loader />;

  const eras = [...new Set(events.map((e) => e.era))];

  return (
    <div className="chronicle">
      <section className="chron-stage">
        <div className="chron-bg" style={{ backgroundImage: `url(${current.image})` }} aria-hidden="true" />
        <div className="container chron-grid">
          <figure className="chron-figure" key={current.slug}>
            <img src={current.image} alt={current.title} />
            <figcaption>
              <span className="chron-era">{current.era}</span>
              <span className="chron-count">{String(index + 1).padStart(2, "0")} / {events.length}</span>
            </figcaption>
          </figure>

          <article className="chron-card" key={`c-${current.slug}`}>
            <span className="vertical-label" aria-hidden="true">History</span>
            <div className="chron-card-inner">
              <p className="eyebrow">{current.location}</p>
              <h1 className="display display--lg">{current.title}</h1>
              <div className="chron-year">{current.year}</div>
              <dl className="meta-grid">
                <div><dt>Year</dt><dd>{current.year}</dd></div>
                <div><dt>Emperor</dt><dd>{current.emperor}</dd></div>
                <div><dt>Era</dt><dd>{current.era}</dd></div>
              </dl>
              <p className="chron-text">{current.description}</p>
              <h4 className="mini-head">Impact on the empire</h4>
              <ImpactChips impact={current.impact} />

              <div className="chron-actions">
                <button className="btn btn--ghost" onClick={back} disabled={!stack.length} title="Go back (B)">
                  <Undo /> Back{stack.length ? <span className="count">{stack.length}</span> : null}
                </button>
                <div className="chron-step">
                  <button className="icon-btn" onClick={() => travel(prev)} disabled={!prev} aria-label="Previous event (←)"><ArrowLeft /></button>
                  <button className="icon-btn" onClick={() => travel(next)} disabled={!next} aria-label="Next event (→)"><ArrowRight /></button>
                </div>
                <Link to={`/forge?from=${current.slug}`} className="btn btn--gold"><Quill /> Rewrite this event</Link>
              </div>
              {current.choices?.length > 0 && (
                <div className="whatifs">
                  <h4 className="mini-head">What if…</h4>
                  {current.choices.map((c) => (
                    <Link key={c.key} to={`/forge?from=${current.slug}&choice=${c.key}`} className="whatif">
                      {c.label}?
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      <section className="chron-nav container">
        <div className="chron-nav-head">
          <h2 className="display display--sm">The full timeline</h2>
          <div className="search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events, emperors, places…" aria-label="Search events" />
            {query && <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><Close size={14} /></button>}
            {results && (
              <ul className="search-results">
                {results.length === 0 && <li className="muted">No event matched “{query}”.</li>}
                {results.map((r) => (
                  <li key={r.slug}>
                    <button onClick={() => { setQuery(""); travel(r); }}>
                      <b>{r.year}</b> {r.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <p className="muted kbd-hint"><kbd>←</kbd> <kbd>→</kbd> travel · <kbd>B</kbd> back through your path</p>

        <div className="rail rail--stops" ref={railRef}>
          {eras.map((era) => (
            <div key={era} className="era-group">
              <span className="era-name">{era}</span>
              <div className="era-stops">
                {events.filter((e) => e.era === era).map((e) => (
                  <button key={e.slug} className={`stop ${e.slug === current.slug ? "is-active" : ""} ${stack.includes(e.slug) ? "is-visited" : ""}`} onClick={() => travel(e)}>
                    <span className="stop-year">{e.year}</span>
                    <span className="stop-dot" aria-hidden="true" />
                    <span className="stop-title">{e.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {ripple && (
        <section className="section section--flush">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Ripple meter</p>
                <h2 className="display display--sm">The empire's fortunes, as history recorded them</h2>
              </div>
            </div>
            <div className="panel">
              <RippleChart points={ripple.points} markerYear={current.year} height={300} caption={`The red line marks ${current.year}. Values are an index from 0 to 100.`} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
