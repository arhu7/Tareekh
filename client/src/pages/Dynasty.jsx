import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { Loader, ErrorBox, PageHead } from "../components/Bits.jsx";
import { Search } from "../components/Icons.jsx";

import { assetFor } from "../lib/images.js";
const span = (r) => (r.reignEnd ?? new Date().getFullYear()) - r.reignStart;
const yearLabel = (y) => (y == null ? "present" : y < 0 ? `${-y} BCE` : `${y}`);

// Humayun reigned twice: merge rows of the same emperor into one card.
function mergeReigns(rows) {
  const out = [];
  for (const r of rows) {
    const prev = out.find((o) => o.name === r.name);
    if (prev) {
      prev.reigns.push([r.reignStart, r.reignEnd]);
      prev.notableEvents = [...new Set([...prev.notableEvents, ...r.notableEvents])];
      prev.years += span(r);
      prev.successor = r.successor;
    } else out.push({ ...r, reigns: [[r.reignStart, r.reignEnd]], years: span(r) });
  }
  return out;
}

export default function Dynasty() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => { api("/rulers").then(setData).catch(setError); }, []);

  const mughals = useMemo(() => (data ? mergeReigns(data.mughals) : []), [data]);
  const maxYears = Math.max(1, ...mughals.map((m) => m.years));
  const rivals = useMemo(() => {
    if (!data) return [];
    const k = q.trim().toLowerCase();
    return data.contemporaries.filter((r) => !k || [r.name, r.dynasty, r.capital, ...r.notableEvents].join(" ").toLowerCase().includes(k));
  }, [data, q]);

  if (error) return <div className="container pad"><ErrorBox error={error} /></div>;
  if (!data) return <Loader />;

  return (
    <div>
      <PageHead eyebrow="From the project datasets" title={<>The House of Timur <em>in Hindustan.</em></>} image={assetFor("padshahnama")}>
        <p>Every Mughal emperor from Babur to Bahadur Shah Zafar, with the rivals and allies who shaped their reigns.</p>
      </PageHead>

      <section className="section section--flush">
        <div className="container">
          <p className="eyebrow">Ages of India</p>
          <h2 className="display display--sm">Where the Mughals sit in the long story</h2>
          <ol className="ages">
            {data.eras.map((e) => (
              <li key={e._id} className={`age ${e.isMughal ? "is-mughal" : ""}`}>
                <span className="age-years">{yearLabel(e.reignStart)} – {yearLabel(e.reignEnd)}</span>
                <b>{e.name}</b>
                <span className="age-dyn">{e.dynasty}</span>
                <span className="age-note">{e.notableEvents[0]}</span>
              </li>
            ))}
          </ol>
          <p className="source">Source: Indian_Rulers_Dataset.xlsx</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow">The emperors</p>
          <h2 className="display display--md">{mughals.length} emperors, 331 years</h2>
          <div className="emperors">
            {mughals.map((m, i) => (
              <article key={m._id} className="emperor">
                <div className="emperor-portrait">
                  {m.image ? <img src={m.image} alt={`Portrait of ${m.name}`} loading="lazy" /> : <span className="monogram" aria-hidden="true">{m.name[0]}</span>}
                  <span className="emperor-n">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="emperor-body">
                  <h3>{m.name}</h3>
                  <p className="emperor-reign">{m.reigns.map(([a, b]) => `${a}–${b}`).join(" · ")} · {m.capital}</p>
                  <div className="meter" title={`${m.years} years on the throne`}>
                    <span style={{ width: `${(m.years / maxYears) * 100}%` }} />
                    <em>{m.years || "<1"} yr{m.years === 1 ? "" : "s"}</em>
                  </div>
                  <ul className="emperor-notes">
                    {m.notableEvents.slice(0, 3).map((n) => <li key={n}>{n}</li>)}
                  </ul>
                  <p className="emperor-line muted">
                    {m.predecessor && <>After {m.predecessor}</>}{m.predecessor && m.successor && " · "}{m.successor && <>before {m.successor}</>}
                  </p>
                  {m.source && <a href={m.source} target="_blank" rel="noreferrer" className="link-gold small">Read on Wikipedia</a>}
                </div>
              </article>
            ))}
          </div>
          <p className="source">Source: monarchs_asia.csv (rows where dynasty is “Mughal Dynasty”)</p>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Rivals, allies and successors</p>
              <h2 className="display display--md">Who the Mughals contended with</h2>
            </div>
            <div className="search search--inline">
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, dynasty, city…" aria-label="Filter rulers" />
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Ruler</th><th>Dynasty</th><th className="num">Reign</th><th>Capital</th><th>Notable</th></tr>
              </thead>
              <tbody>
                {rivals.map((r) => (
                  <tr key={r._id}>
                    <td><b>{r.name}</b><span className="muted small block">{r.title}</span></td>
                    <td>{r.dynasty}</td>
                    <td className="num">{r.reignStart}–{r.reignEnd}</td>
                    <td>{r.capital}</td>
                    <td className="small">{r.notableEvents.join("; ")}</td>
                  </tr>
                ))}
                {rivals.length === 0 && <tr><td colSpan={5} className="muted">No ruler matches “{q}”.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="source">Source: monarchs_asia.csv ({data.contemporaries.length} rulers whose records mention the Mughals)</p>
        </div>
      </section>
    </div>
  );
}
