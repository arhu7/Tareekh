import { Link } from "react-router-dom";
import { Logo } from "./Navbar.jsx";
import Ornament from "./Ornament.jsx";

export default function Footer() {
  return (
    <footer className="footer">
      <Ornament />
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-tag">
            A playable chronicle of the Mughal Empire, 1526–1857. Travel its turning points, rewrite them, and watch the ripples.
          </p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/chronicle">The Chronicle</Link>
          <Link to="/dynasty">The Dynasty</Link>
          <Link to="/forge">The Forge</Link>
          <Link to="/gallery">Alternate histories</Link>
        </div>
        <div className="footer-col">
          <h4>About</h4>
          <Link to="/credits">Art &amp; data credits</Link>
          <a href="https://en.wikipedia.org/wiki/Mughal_Empire" target="_blank" rel="noreferrer">Mughal Empire on Wikipedia</a>
          <span className="muted">MERN · Web Engineering Lab</span>
        </div>
      </div>
      <div className="container footer-base">
        <span>Artwork: public-domain Mughal miniatures and openly licensed photographs via Wikimedia Commons.</span>
        <span>Alternate timelines are fiction, made for play.</span>
      </div>
    </footer>
  );
}
