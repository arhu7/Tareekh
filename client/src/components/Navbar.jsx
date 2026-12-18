import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";
import { Star8, Close } from "./Icons.jsx";

const LINKS = [
  { to: "/chronicle", label: "Chronicle" },
  { to: "/dynasty", label: "Dynasty" },
  { to: "/forge", label: "Forge" },
  { to: "/tree", label: "Tree" },
  { to: "/gallery", label: "Gallery" },
];

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Tareekh home">
      <Star8 size={26} className="logo-mark" />
      <span className="logo-word">Tareekh</span>
      <span className="logo-urdu" lang="ur">تاریخ</span>
    </Link>
  );
}

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "nav--solid" : ""}`}>
      <div className="nav-inner container">
        <Logo />
        <nav className={`nav-links ${open ? "is-open" : ""}`} aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}>
              {l.label}
            </NavLink>
          ))}
          <div className="nav-auth">
            {user ? (
              <>
                <Link to="/gallery?mine=1" className="nav-user" title="Your chronicles">
                  <span className="avatar" aria-hidden="true">{user.username[0].toUpperCase()}</span>
                  {user.username}
                </Link>
                <button className="btn btn--ghost btn--sm" onClick={() => { signOut(); navigate("/"); }}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="nav-link">Sign in</Link>
                <Link to="/join" className="btn btn--gold btn--sm">Join the court</Link>
              </>
            )}
          </div>
        </nav>
        <button className="nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <Close size={22} /> : <span className="burger" aria-hidden="true"><i /><i /><i /></span>}
        </button>
      </div>
    </header>
  );
}
