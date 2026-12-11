// Scroll reveal: watches for elements with [data-reveal] and adds .in-view
// when they appear in the viewport. CSS handles fade + rise and reduced
// motion. Safe to call repeatedly; it re-scans for new elements (route
// changes, lazy sections) and unobserves elements already shown.
let observer = null;
let sweepAdded = false;
let sweepQueued = false;

function showEligible() {
  const vh = window.innerHeight;
  document.querySelectorAll("[data-reveal]:not(.in-view)").forEach((el) => {
    const r = el.getBoundingClientRect();
    // Visible now, or already scrolled past by a fast scroll / anchor jump.
    if (r.bottom < 0 || (r.top < vh && r.bottom > 0)) {
      el.classList.add("in-view");
      if (observer) observer.unobserve(el);
    }
  });
}

function queueSweep() {
  if (sweepQueued) return;
  sweepQueued = true;
  requestAnimationFrame(() => {
    sweepQueued = false;
    showEligible();
  });
}

function ensureSweep() {
  if (sweepAdded) return;
  sweepAdded = true;
  // IntersectionObserver alone misses sections jumped over in one fast
  // scroll (state never changes). A passive scroll sweep catches those.
  window.addEventListener("scroll", queueSweep, { passive: true });
  window.addEventListener("resize", queueSweep, { passive: true });
}

function getObserver() {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
  }
  return observer;
}

export function initScrollReveal(root = document) {
  // Show anything already scrolled past, so a fast scroll or anchor jump
  // never leaves a section hidden above the viewport.
  root.querySelectorAll("[data-reveal]").forEach((el) => {
    if (el.getBoundingClientRect().bottom < 0) el.classList.add("in-view");
  });
  const obs = getObserver();
  if (!obs) {
    // No observer or reduced motion: show everything so nothing stays hidden.
    root.querySelectorAll("[data-reveal]:not(.in-view)").forEach((el) => el.classList.add("in-view"));
    return;
  }
  ensureSweep();
  root.querySelectorAll("[data-reveal]:not(.in-view):not(.observed)").forEach((el) => {
    el.classList.add("observed");
    obs.observe(el);
  });
}

export function revealInView() {
  const obs = getObserver();
  document.querySelectorAll("[data-reveal]:not(.in-view)").forEach((el) => {
    if (obs) {
      obs.unobserve(el);
    }
    el.classList.add("in-view");
  });
}
