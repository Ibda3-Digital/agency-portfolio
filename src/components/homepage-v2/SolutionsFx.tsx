"use client";
// Sections 03–04: subtle cinematic scroll — the artwork drifts up slightly and settles from 1.04 → 1 while the
// section crosses the viewport. Transform-only, scrubbed; disabled under reduced motion.
import { useEffect } from "react";
import { loadGsap } from "./load-gsap";

export default function SolutionsFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let revert = () => {};
    loadGsap().then((gsap) => {
      if (!alive) return;
      const arts = Array.from(document.querySelectorAll<HTMLElement>("[data-sol-art]"));
      const ctx = gsap.context(() => {
        arts.forEach((art) =>
          gsap.fromTo(
            art,
            { yPercent: 4, scale: 1.04 },
            { yPercent: -3, scale: 1, ease: "none", scrollTrigger: { trigger: art.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.8 } },
          ),
        );
      });
      revert = () => ctx.revert();
    });
    return () => {
      alive = false;
      revert();
    };
  }, []);
  return null;
}
