import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { parallaxHandlers } from "../lib/motion.js";
import RippleChart from "../components/RippleChart.jsx";
import Ornament from "../components/Ornament.jsx";
import { TimelineCard, assetFor } from "../components/Bits.jsx";
import { ArrowLeft, ArrowRight, Quill, Ripple, Book } from "../components/Icons.jsx";

const EMPERORS = [
  { key: "akbar", name: "Akbar", epithet: "The Great", reign: "1556 – 1605", line: "Forged an empire of 'peace with all' from a boy-king's throne.", event: "akbar-crowned-1556" },
  { key: "babur", name: "Babur", epithet: "The Founder", reign: "1526 – 1530", line: "A Timurid prince with cannon and memoirs who won Hindustan in a morning.", event: "panipat-1526" },
  { key: "humayun", name: "Humayun", epithet: "The Fortunate", reign: "1530 – 1540 · 1555 – 1556", line: "Lost an empire, wandered fifteen years, and took it back.", event: "kannauj-1540" },
  { key: "jahangir", name: "Jahangir", epithet: "Seizer of the World", reign: "1605 – 1627", line: "Naturalist, connoisseur and patron of the empire's finest painters.", event: "jahangir-1605" },
  { key: "shahjahan", name: "Shah Jahan", epithet: "King of the World", reign: "1628 – 1658", line: "Built the Taj Mahal, the Red Fort and the Shalimar Gardens of Lahore.", event: "taj-mahal-1631" },
  { key: "aurangzeb", name: "Aurangzeb", epithet: "Alamgir", reign: "1658 – 1707", line: "Ruled the empire at its greatest extent, and stretched it to breaking.", event: "samugarh-1658" },
];

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tree, setTree] = useState(null);
  const stage = useRef(null);
  const parallax = parallaxHandlers(() => stage.current, { x: 18, y: 12 });
  useEffect(() => { api("/scenarios").then(setTree).catch(() => {}); }, []);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % EMPERORS.length), 6500);
    return () => clearInterval(t);
  }, [paused]);
  const e = EMPERORS[i];

  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={(e) => { setPaused(false); parallax.onPointerLeave(e); }} onPointerMove={parallax.onPointerMove}>
      {EMPERORS.map((em, n) => (
        <div key={em.key} className={`hero-bg ${n === i ? "is-on" : ""}`} style={{ backgroundImage: `url(${assetFor(em.key)})` }} aria-hidden="true" />
      ))}
      <div className="hero-shade" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">The Mughal Empire · 1526 – 1857</p>
          <h1 className="display display--xl">
            Rewrite three centuries <em>of empire.</em>
          </h1>
          <p className="lede">
            Walk the chronicle from Panipat to the last emperor's exile. Choose a different outcome at any turning point, follow its
            tree of consequences, and watch the butterfly effect ripple through the empire's treasury, territory and stability.
          </p>
          <div className="hero-cta">
            <Link to="/chronicle" className="btn btn--gold btn--lg">Begin the journey <ArrowRight /></Link>
            <Link to="/forge" className="btn btn--ghost btn--lg"><Quill /> Forge a what-if</Link>
          </div>
          <dl className="hero-stats">
            <div><dt>Emperors</dt><dd>17</dd></div>
            <div><dt>Milestones</dt><dd>29</dd></div>
            <div><dt>Scenarios</dt><dd><Link to="/tree" className="hero-stat-link">{(tree?.scenarios ?? 2400).toLocaleString("en-US")}</Link></dd></div>
          </dl>
        </div>

        <div className="hero-portrait">
          <div className="hero-3d" ref={stage}>
          <span className="arch-ghost arch-ghost--far" aria-hidden="true" />
          <span className="arch-ghost arch-ghost--near" aria-hidden="true" />
          <div className={`arch-frame turn-${i % 2}`}>
            {EMPERORS.map((em, n) => (
              <img key={em.key} src={assetFor(em.key)} alt={n === i ? `Portrait of ${em.name}` : ""} className={n === i ? "is-on" : ""} />
            ))}
          </div>
          <div className="hero-caption">
            <span className="hero-caption-epithet">{e.epithet}</span>
            <h2>{e.name}</h2>
            <span className="hero-caption-years">{e.reign}</span>
            <p>{e.line}</p>
            <Link to={`/chronicle/${e.event}`} className="link-gold">Travel to his reign <ArrowRight size={15} /></Link>
          </div>
          </div>
          <div className="hero-dots" role="tablist" aria-label="Emperors">
            {EMPERORS.map((em, n) => (
              <button key={em.key} role="tab" aria-selected={n === i} aria-label={em.name} className={n === i ? "is-on" : ""} onClick={() => setI(n)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Moments({ events }) {
  const rail = useRef(null);
  const scroll = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  const picks = events.filter((e) => ["panipat-1526", "humayun-returns-1555", "fatehpur-1571", "din-i-ilahi-1582", "lahore-1585", "taj-mahal-1631", "shalimar-1641", "samugarh-1658", "badshahi-1673", "golconda-1687", "nadir-shah-1739", "plassey-1757"].includes(e.slug));
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Celebrated moments</p>
            <h2 className="display display--md">Turning points of the chronicle</h2>
          </div>
          <div className="rail-nav">
            <button className="icon-btn" onClick={() => scroll(-1)} aria-label="Scroll left"><ArrowLeft /></button>
            <button className="icon-btn" onClick={() => scroll(1)} aria-label="Scroll right"><ArrowRight /></button>
          </div>
        </div>
      </div>
      <div className="rail" ref={rail}>
        {picks.map((e) => (
          <Link key={e.slug} to={`/chronicle/${e.slug}`} className="moment">
            <div className="moment-img" style={{ backgroundImage: `url(${e.image})` }} />
            <div className="moment-body">
              <span className="moment-year">{e.year}</span>
              <h3>{e.title}</h3>
              <span className="moment-place">{e.location}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { n: "۱", icon: Book, title: "Travel the chronicle", text: "Step through 29 milestones, from Babur's cannon at Panipat to Zafar's exile, with a history stack that remembers your path." },
  { n: "۲", icon: Quill, title: "Rewrite a decree", text: "Pick any event and choose one of its alternate outcomes. Each choice sets off scripted consequences, and history itself is never overwritten." },
  { n: "۳", icon: Ripple, title: "Watch the ripples", text: "Every change shifts Treasury, Territory and Stability, and the effect grows over time. Publish your branch and let the court vote." },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [ripple, setRipple] = useState(null);
  const [top, setTop] = useState([]);
  const [about, setAbout] = useState(null);

  useEffect(() => {
    api("/events").then(setEvents).catch(() => {});
    api("/events/ripple").then(setRipple).catch(() => {});
    api("/timelines?sort=top").then((l) => setTop(l.slice(0, 3))).catch(() => {});
    api("/about").then(setAbout).catch(() => {});
  }, []);

  const paragraphs = (about?.text || "").split(/\n+/).filter(Boolean).slice(0, 2);

  return (
    <>
      <Hero />
      {events.length > 0 && <Moments events={events} />}

      <section className="section section--tint">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">How it works</p>
            <h2 className="display display--md">A chronicle you can argue with</h2>
          </div>
          <div className="steps">
            {STEPS.map(({ n, icon: Icon, title, text }) => (
              <article key={title} className="step">
                <span className="step-num" aria-hidden="true">{n}</span>
                <Icon size={26} className="step-icon" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {ripple && (
        <section className="section">
          <div className="container split">
            <div className="split-copy">
              <p className="eyebrow">The Ripple Meter</p>
              <h2 className="display display--md">Rise, zenith, and a long decline</h2>
              <p>
                Each milestone moves three measures of imperial health. Akbar's revenue reforms fill the treasury, Golconda's fall pushes
                territory to its peak in 1687, and after Aurangzeb, Nadir Shah and Plassey drain it all away.
              </p>
              <p className="muted">Hover or use the arrow keys to read any year. Then change one event and see how far the ripples travel.</p>
              <Link to="/forge?from=samugarh-1658" className="btn btn--gold"><Quill /> What if Dara Shikoh won?</Link>
            </div>
            <div className="panel">
              <RippleChart points={ripple.points} height={320} caption="Recorded history: index of imperial Treasury, Territory and Stability (0–100), 1526–1857." />
            </div>
          </div>
        </section>
      )}

      {top.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">From the court</p>
                <h2 className="display display--md">Most celebrated alternate histories</h2>
              </div>
              <Link to="/gallery" className="link-gold">See all <ArrowRight size={15} /></Link>
            </div>
            <div className="card-grid">
              {top.map((t) => <TimelineCard key={t.slug} t={t} />)}
            </div>
          </div>
        </section>
      )}

      {paragraphs.length > 0 && (
        <section className="section">
          <div className="container about">
            <img src={assetFor("jahangirsufi")} alt="Jahangir Preferring a Sufi Shaikh to Kings, by Bichitr, c. 1615–18" className="about-img" />
            <div>
              <p className="eyebrow">About the empire</p>
              <h2 className="display display--md">The Mughal Empire</h2>
              <Ornament className="ornament--left" />
              {paragraphs.map((p, n) => <p key={n} className="about-text">{p}</p>)}
              <p className="source">
                Text from <a href={about.source} target="_blank" rel="noreferrer">Wikipedia, “Mughal Empire”</a>, {about.license}.
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
