// 3D motion, with no animation library:
//
// 1. Reveal: blocks rise and swing forward in 3D (rotateX) as they scroll into
//    view, staggered among siblings. Classes are added by JS only, so without
//    JS (or with reduced motion) everything is simply visible.
// 2. Tilt: cards lean toward the mouse in perspective, with a soft glare that
//    follows the pointer. One delegated listener serves the whole app.
//
// Both are switched off for users who ask for reduced motion, and tilt is
// mouse-only (touch screens keep plain cards).
import { useEffect } from "react";

const REVEAL = [
  ".section-head", ".step", ".moment", ".tl-card", ".emperor", ".story-item", ".credit",
  ".panel", ".tile", ".age", ".split-copy", ".about > *", ".footer-grid > *", ".epilogues p",
].join(", ");
const TILT = ".moment, .tl-card, .emperor, .step, .credit, .chron-figure, .about-img";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupReveal() {
  const seen = new WeakSet();
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        target.classList.add("rv-in");
        const done = (e) => {
          if (e && (e.target !== target || e.propertyName !== "transform")) return;
          target.classList.remove("rv", "rv-in");
          target.style.removeProperty("--rv-i");
          target.removeEventListener("transitionend", done);
        };
        target.addEventListener("transitionend", done);
        setTimeout(done, 2200);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  const scan = (root) => {
    const found = root.matches?.(REVEAL) ? [root] : [];
    root.querySelectorAll?.(REVEAL).forEach((el) => found.push(el));
    for (const el of found) {
      if (seen.has(el) || el.closest(".rv-skip")) continue;
      seen.add(el);
      // Stagger among siblings that reveal together.
      const sibs = [...(el.parentElement?.children || [])].filter((s) => s.matches(REVEAL));
      el.style.setProperty("--rv-i", String(Math.min(6, Math.max(0, sibs.indexOf(el)))));
      el.classList.add("rv");
      io.observe(el);
    }
  };

  scan(document.body);
  const mo = new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n))));
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); };
}

function setupTilt() {
  let active = null;
  let frame = 0;
  const reset = (el) => {
    if (!el) return;
    ["--rx", "--ry", "--gx", "--gy"].forEach((p) => el.style.removeProperty(p));
    el.classList.remove("is-tilting");
  };
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.target.closest?.(TILT) || null;
    if (active && active !== el) reset(active);
    active = el;
    if (!el || el.classList.contains("rv")) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      const max = Number(el.dataset.tilt) || (r.width > 500 ? 4 : 8);
      el.style.setProperty("--rx", `${((0.5 - y) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      el.classList.add("is-tilting");
    });
  };
  const onOut = (e) => { if (!e.relatedTarget) { reset(active); active = null; } };
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerout", onOut);
    cancelAnimationFrame(frame);
  };
}

/** Mount once, in App. */
export function useMotion() {
  useEffect(() => {
    if (reducedMotion()) return;
    const offReveal = setupReveal();
    const offTilt = setupTilt();
    return () => { offReveal(); offTilt(); };
  }, []);
}

/**
 * Pointer parallax for a 3D stage: sets --px/--py (degrees) on `el`
 * from the pointer's position over `area`.
 */
export function parallaxHandlers(getEl, { x = 14, y = 10 } = {}) {
  const off = () => reducedMotion();
  return {
    onPointerMove: (e) => {
      const el = getEl();
      if (!el || off() || e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--py", `${(px * x).toFixed(2)}deg`);
      el.style.setProperty("--px", `${(-py * y).toFixed(2)}deg`);
    },
    onPointerLeave: () => {
      const el = getEl();
      el?.style.removeProperty("--px");
      el?.style.removeProperty("--py");
    },
  };
}
