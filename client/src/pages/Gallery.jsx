import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { Loader, ErrorBox, PageHead, TimelineCard } from "../components/Bits.jsx";
import { Quill } from "../components/Icons.jsx";

import { assetFor } from "../lib/images.js";
const SORTS = [
  { key: "top", label: "Most voted" },
  { key: "wild", label: "Wildest" },
  { key: "realistic", label: "Most realistic" },
  { key: "new", label: "Newest" },
];

export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const sort = params.get("sort") || "top";
  const mine = params.get("mine") === "1" && !!user;
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setList(null);
    api(`/timelines?sort=${sort}${mine ? "&mine=1" : ""}`).then(setList).catch(setError);
  }, [sort, mine]);

  const set = (patch) => {
    const p = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p);
  };

  return (
    <div>
      <PageHead eyebrow="The court's gallery" title={<>Alternate histories, <em>judged by the court.</em></>} image={assetFor("peacock")}>
        <p>Browse chronicles forged by other travellers. Vote for the wildest rewrites and the most believable ones.</p>
      </PageHead>
      <div className="container section--flush">
        <div className="toolbar">
          <div className="tabs" role="tablist" aria-label="Sort">
            {SORTS.map((s) => (
              <button key={s.key} role="tab" aria-selected={!mine && sort === s.key} className={`tab ${!mine && sort === s.key ? "is-on" : ""}`} onClick={() => set({ sort: s.key, mine: null })}>
                {s.label}
              </button>
            ))}
            {user && (
              <button role="tab" aria-selected={mine} className={`tab ${mine ? "is-on" : ""}`} onClick={() => set({ mine: "1" })}>Mine</button>
            )}
          </div>
          <Link to="/forge" className="btn btn--gold btn--sm"><Quill size={16} /> New chronicle</Link>
        </div>
        {error && <ErrorBox error={error} />}
        {!list && !error && <Loader />}
        {list && list.length === 0 && (
          <div className="empty">
            <h3 className="display display--sm">{mine ? "You have not forged a chronicle yet." : "The gallery is empty."}</h3>
            <Link to="/forge" className="btn btn--gold"><Quill /> Forge the first one</Link>
          </div>
        )}
        {list && list.length > 0 && <div className="card-grid">{list.map((t) => <TimelineCard key={t.slug} t={t} />)}</div>}
      </div>
    </div>
  );
}
