"use client";

import { useEffect } from "react";

/**
 * Fades sections up as they scroll into view. Only sections that start below the fold are hidden
 * (so nothing flashes), and the hero is never touched.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("#main section, #main [data-reveal]")).filter(
      (el) => !el.closest("[data-no-reveal]") && el.getAttribute("aria-label") !== "Featured collection" && el.getBoundingClientRect().top > window.innerHeight * 0.92,
    );
    if (!targets.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("reveal-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of targets) {
      el.classList.add("reveal");
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return null;
}
