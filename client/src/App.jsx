import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Chronicle from "./pages/Chronicle.jsx";
import Forge from "./pages/Forge.jsx";
import ScenarioTree from "./pages/ScenarioTree.jsx";
import Gallery from "./pages/Gallery.jsx";
import TimelineView from "./pages/TimelineView.jsx";
import Dynasty from "./pages/Dynasty.jsx";
import Auth from "./pages/Auth.jsx";
import Credits from "./pages/Credits.jsx";
import NotFound from "./pages/NotFound.jsx";
import { useMotion } from "./lib/motion.js";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return null;
}

export default function App() {
  useMotion();
  // Re-run the page entrance when moving between sections (not between events of one page).
  const section = useLocation().pathname.split("/")[1] || "home";
  return (
    <div className="app">
      <ScrollToTop />
      <Navbar />
      <main className="main">
        <div className="page" key={section}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chronicle" element={<Chronicle />} />
          <Route path="/chronicle/:slug" element={<Chronicle />} />
          <Route path="/forge" element={<Forge />} />
          <Route path="/tree" element={<ScenarioTree />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/t/:slug" element={<TimelineView />} />
          <Route path="/dynasty" element={<Dynasty />} />
          <Route path="/signin" element={<Auth mode="login" />} />
          <Route path="/join" element={<Auth mode="register" />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
}
