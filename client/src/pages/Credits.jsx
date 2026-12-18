import { useEffect, useState } from "react";
import { PageHead, Loader } from "../components/Bits.jsx";

import { assetFor } from "../lib/images.js";
export default function Credits() {
  const [credits, setCredits] = useState(null);
  useEffect(() => {
    fetch("/assets/credits.json").then((r) => r.json()).then((c) => setCredits(Object.values(c))).catch(() => setCredits([]));
  }, []);

  return (
    <div>
      <PageHead eyebrow="Credits" title={<>Art, text <em>and data.</em></>}>
        <p>
          Paintings are Mughal miniatures in the public domain; photographs are openly licensed. All were sourced through Wikipedia
          and Wikimedia Commons. Follow each link for full attribution and license terms.
        </p>
      </PageHead>
      <section className="container section--flush">
        <div className="credits-meta">
          <div><h3>Datasets</h3><p>monarchs_asia.csv and Indian_Rulers_Dataset.xlsx (project datasets), imported into MongoDB.</p></div>
          <div><h3>Text</h3><p>Empire overview from <a href="https://en.wikipedia.org/wiki/Mughal_Empire" target="_blank" rel="noreferrer">Wikipedia, “Mughal Empire”</a>, CC BY-SA 4.0.</p></div>
          <div><h3>Typefaces</h3><p>Cormorant Garamond and Inter, SIL Open Font License.</p></div>
        </div>
        {!credits ? <Loader /> : (
          <div className="credits">
            {credits.map((c) => (
              <figure key={c.file} className="credit">
                <img src={assetFor(c.file.replace(/\.\w+$/, ""))} alt={c.title} loading="lazy" />
                <figcaption>
                  <b>{c.title.replace(/\.(jpe?g|png)$/i, "")}</b>
                  <span>{c.artist}</span>
                  <span className="credit-license">{c.license}</span>
                  {c.source && <a href={c.source} target="_blank" rel="noreferrer">Source</a>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
