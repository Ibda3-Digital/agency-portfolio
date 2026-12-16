// GSAP + ScrollTrigger only drive scroll effects (the hero entrance is CSS), so they load after hydration
// in their own chunk instead of in the homepage's initial JavaScript.
import type { gsap as Gsap } from "gsap";

let pending: Promise<typeof Gsap> | null = null;

export function loadGsap() {
  pending ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    return gsap;
  });
  return pending;
}
