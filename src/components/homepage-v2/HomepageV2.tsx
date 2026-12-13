"use client";
/* eslint-disable @next/next/no-img-element -- static pre-rendered artwork laid out on the reference grid; AVIF/WebP prepared offline */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY, type HV2Locale } from "./copy";
import s from "./hv2.module.css";

// Pre-rendered Blender V2 artwork (no live WebGL on this route). Built by qa/homepage-v2/blender/build_assets.py.
const ART = "/homepage-v2/art/hero-os"; // overscan stills: room for the reference-02 pull-back without exposing an edge

const BG = "#f5f6fa";
const k = (n: number) => `calc(var(--k) * ${n})`;
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  insetInlineStart: k(x),
  top: k(y),
  ...(w !== undefined ? { width: k(w) } : {}),
  ...(h !== undefined ? { height: k(h) } : {}),
});
const fs = (px: number, lh?: number): CSSProperties => ({ fontSize: k(px), ...(lh ? { lineHeight: k(lh) } : {}) });

/* Reference-pixel layouts: desktop = the approved 1672×941 mockups; mobile = a 390×844 frame. */
const L = {
  desk: {
    rw: 1672, rh: 941,
    logo: { x: 140, y: 17, h: 50, pad: 16 },
    links: [623, 755, 906, 1046], linkY: 31, linkFs: 17.5, dot: { x: 600.5, y: 58, d: 7 },
    cta: { x: 1248, y: 20, w: 240, h: 46, fs: 15.5 },
    menu: { x: 1524, y: 17, d: 52 },
    eyebrow: { x: 156, y: 177, sq: 12, tx: 190, fs: 15 },
    h1: { x: 151, y: 232, fs: 86, lh: 78 },
    lead: { x: 155, y: 575, w: 500, fs: 22.5, lh: 29 },
    primary: { x: 152, y: 674, w: 244, h: 52, fs: 17 },
    secondary: { x: 438, y: 674, d: 50, gap: 18, fs: 17, wrap: 0 },
    scroll: { x: 90, y: 823, show: true },
    heroZoom: { s: 0.8, ox: 395, oy: -180 },
    // canvas placement in reference px (LTR / RTL x), pull-back about the reference-02 origin, then lift
    art: { x: -340, xr: -210, y: -120, w: 2222, h: 1720, zoom: { s: 0.92, ox: 0, oy: 0, dx: 0, dy: -260 }, par: 6 },
    sol: {
      top: 740, sq: { x: 193, y: 16, d: 10 }, eyebrow: { x: 211, y: 11, fs: 14 },
      title: { x: 193, y: 50, fs: 48, lh: 48 },
      items: [881, 1061, 1255, 1449], itemY: 44, icon: 34, itemFs: 19, itemLh: 23,
      dividers: [968, 1160, 1356], divY: 40, divH: 100, enter: 260, rise: 330,
    },
  },
  mob: {
    rw: 390, rh: 844,
    logo: { x: 16, y: 16, h: 40, pad: 12 },
    links: [] as number[], linkY: 0, linkFs: 0, dot: null as null | { x: number; y: number; d: number },
    cta: null as null | { x: number; y: number; w: number; h: number; fs: number },
    menu: { x: 330, y: 14, d: 44 },
    eyebrow: { x: 24, y: 92, sq: 9, tx: 42, fs: 10.5 },
    h1: { x: 22, y: 114, fs: 45, lh: 42 },
    lead: { x: 24, y: 298, w: 320, fs: 16, lh: 22 },
    primary: { x: 22, y: 362, w: 186, h: 48, fs: 15 },
    secondary: { x: 220, y: 363, d: 46, gap: 10, fs: 13.5, wrap: 100 },
    scroll: { x: 0, y: 0, show: false },
    heroZoom: { s: 0.82, ox: 195, oy: -120 },
    art: { x: -138.5, xr: -103.5, y: 320.8, w: 632, h: 848, zoom: { s: 0.8, ox: 390, oy: 380, dx: 0, dy: -150 }, par: 0 },
    sol: {
      top: 622, sq: { x: 24, y: 6, d: 8 }, eyebrow: { x: 38, y: 2, fs: 10.5 },
      title: { x: 24, y: 26, fs: 28, lh: 30 },
      items: [62, 151, 240, 329], itemY: 106, icon: 24, itemFs: 11.5, itemLh: 14,
      dividers: [106, 195, 284], divY: 104, divH: 70, enter: 220, rise: 280,
    },
  },
};

const Arrow = ({ size }: { size: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chevron = ({ size }: { size: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ICONS = [
  // monitor
  <g key="0"><rect x="3" y="4" width="26" height="18" rx="2" /><path d="M12 28h8M16 22v6" /></g>,
  // layers
  <g key="1"><path d="m16 4 12 6.5L16 17 4 10.5 16 4Z" /><path d="m4 16 12 6.5L28 16" /><path d="m4 21.5 12 6.5 12-6.5" /></g>,
  // sparkle
  <g key="2"><path d="M16 3c.9 6.6 3.4 9.1 10 10-6.6.9-9.1 3.4-10 10-.9-6.6-3.4-9.1-10-10 6.6-.9 9.1-3.4 10-10Z" /></g>,
  // bars
  <g key="3"><rect x="5" y="17" width="4.5" height="10" rx="1" /><rect x="13.75" y="11" width="4.5" height="16" rx="1" /><rect x="22.5" y="4" width="4.5" height="23" rx="1" /></g>,
];

export default function HomepageV2({ locale, embedded = false }: { locale: HV2Locale; embedded?: boolean }) {
  const c = COPY[locale] ?? COPY.fr;
  const rtl = locale === "ar";
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const solRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const artZoomRef = useRef<HTMLDivElement>(null);
  const artParRef = useRef<HTMLDivElement>(null);
  const artImgRef = useRef<HTMLSpanElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<{ mobile: boolean; reduced: boolean } | null>(null);

  // layout mode + --k (reference px → screen px)
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const mobile = w < 768 || w / h < 0.8;
      const lay = mobile ? L.mob : L.desk;
      rootRef.current!.style.setProperty("--k", `${Math.min(w / lay.rw, h / lay.rh)}px`);
      // artwork: cover (never letterboxed) on desktop; mobile crop keeps the text grid factor
      rootRef.current!.style.setProperty("--ka", `${mobile ? Math.min(w / lay.rw, h / lay.rh) : Math.max(w / lay.rw, h / lay.rh)}px`);
      setMode((m) => (m && m.mobile === mobile && m.reduced === mq.matches ? m : { mobile, reduced: mq.matches }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, []);

  const lay = mode?.mobile ? L.mob : L.desk;
  const reduced = mode?.reduced ?? false;

  // entrance + scroll transition
  useEffect(() => {
    if (!mode) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current!;
    const kpx = () => parseFloat(getComputedStyle(root).getPropertyValue("--ka")) || 1;
    const solEnter = () => parseFloat(getComputedStyle(root).getPropertyValue("--k")) * lay.sol.enter;
    const ctxCleanup: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      if (reduced) return;
      // entrance: artwork settles in (transform/opacity only), then the copy
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (accentRef.current) tl.fromTo(accentRef.current, { autoAlpha: 0, x: () => (rtl ? 1 : -1) * kpx() * 40 }, { autoAlpha: 1, x: 0, duration: 2.2 }, 0.35);
      tl.fromTo(artImgRef.current, { autoAlpha: 0, scale: 1.07, y: () => kpx() * 26 }, { autoAlpha: 1, scale: 1, y: 0, duration: 2.4 }, 0.05)
        .from(q("[data-a='nav']"), { y: -24, autoAlpha: 0, duration: 1.1, stagger: 0.05 }, 0.15)
        .from(q("[data-a='sq']"), { scale: 0, duration: 0.8, ease: "back.out(3)" }, 0.35)
        .from(q("[data-a='eyebrow']"), { autoAlpha: 0, x: rtl ? 16 : -16, duration: 1 }, 0.4)
        .from(q("[data-a='line']"), { yPercent: 110, rotate: rtl ? -2 : 2, duration: 1.3, stagger: 0.09 }, 0.45)
        .from(q("[data-a='fade']"), { autoAlpha: 0, y: 22, duration: 1.1, stagger: 0.08 }, 0.95)
        .from(q("[data-a='rule']"), { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 1.3);

      // scroll: hero pulls back, the ribbon flows on, solutions rise in
      const p = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: trackRef.current, scroller: embedded ? undefined : root, start: "top top", end: "bottom bottom", scrub: 0.9 },
      });
      if (hintRef.current) p.to(hintRef.current, { autoAlpha: 0, duration: 0.35 }, 0);
      // 1) the whole scene (artwork + copy) drifts up and dissolves; 2) only then the solutions rise in on a clean background.
      // The artwork only ever moves up inside its overscan and fades, so no image edge can appear.
      p.fromTo(artZoomRef.current, { y: 0, scale: 1, autoAlpha: 1 }, { y: () => -0.32 * stageRef.current!.clientHeight, scale: 1.04, duration: 0.55, ease: "power2.in" }, 0)
        .to(artZoomRef.current, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 0.25)
        .fromTo(heroRef.current, { y: 0, autoAlpha: 1 }, { y: () => -0.18 * stageRef.current!.clientHeight, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 0.05)
        .fromTo(solRef.current, { y: () => solEnter(), autoAlpha: 0 }, { y: () => -lay.sol.rise * parseFloat(getComputedStyle(root).getPropertyValue("--k")), autoAlpha: 1, duration: 0.4, ease: "power3.out" }, 0.6);

      // slow idle float
      gsap.to(artParRef.current, { yPercent: 0.45, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // magnetic buttons (Cuberto-style) + artwork parallax, fine pointers only
      if (window.matchMedia("(pointer: fine)").matches) {
        if (lay.art.par && artParRef.current) {
          const xTo = gsap.quickTo(artParRef.current, "x", { duration: 1.4, ease: "power3.out" });
          const yTo = gsap.quickTo(artParRef.current, "y", { duration: 1.4, ease: "power3.out" });
          const onPointer = (e: PointerEvent) => {
            const px = (e.clientX / window.innerWidth) * 2 - 1;
            const py = (e.clientY / window.innerHeight) * 2 - 1;
            xTo(-px * lay.art.par * kpx());
            yTo(-py * lay.art.par * 0.6 * kpx());
          };
          window.addEventListener("pointermove", onPointer);
          ctxCleanup.push(() => window.removeEventListener("pointermove", onPointer));
        }
        q("[data-mag]").forEach((el) => {
          const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
          const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
            yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
          };
          const leave = () => {
            xTo(0);
            yTo(0);
          };
          el.addEventListener("pointermove", move as EventListener);
          el.addEventListener("pointerleave", leave);
        });
      }
    }, root);

    return () => {
      ctxCleanup.forEach((f) => f());
      ctx.revert();
    };
  }, [mode, reduced, rtl, lay, embedded]);

  const originX = rtl ? lay.rw - lay.heroZoom.ox : lay.heroZoom.ox;
  // artwork is laid out on the same centred reference grid as the copy, so clearances hold in every locale
  const fx = (x: number) => `calc(50% + var(--ka) * ${x - lay.rw / 2})`;
  const fy = (y: number) => `calc(50% + var(--ka) * ${y - lay.rh / 2})`;
  const ka = (n: number) => `calc(var(--ka) * ${n})`;
  const artOrigin = `${fx(rtl ? lay.rw - lay.art.zoom.ox : lay.art.zoom.ox)} ${fy(lay.art.zoom.oy)}`;
  const artBox: CSSProperties = { left: fx(rtl ? lay.art.xr : lay.art.x), top: fy(lay.art.y), width: ka(lay.art.w), height: ka(lay.art.h) };
  const artSrc = `${ART}-${mode?.mobile ? "mobile-" : ""}${rtl ? "rtl" : "ltr"}`;
  const frameVars = { "--rw": lay.rw, "--rh": lay.rh } as CSSProperties;

  const solutions = (inFlow: boolean) => (
    <div ref={inFlow ? undefined : solRef} className={s.sol} style={{ top: inFlow ? 0 : k(lay.sol.top), height: k(200) }} data-a={inFlow ? undefined : "sol"}>
      <span className={s.sq} style={at(lay.sol.sq.x, lay.sol.sq.y, lay.sol.sq.d, lay.sol.sq.d)} />
      <span className={s.eyebrow} style={{ ...at(lay.sol.eyebrow.x, lay.sol.eyebrow.y), ...fs(lay.sol.eyebrow.fs, lay.sol.eyebrow.fs * 1.4) }}>
        {c.solEyebrow}
      </span>
      <h2 className={s.solTitle} style={{ ...at(lay.sol.title.x, lay.sol.title.y), ...fs(lay.sol.title.fs, lay.sol.title.lh) }}>
        {c.solTitle[0]}
        <br />
        {c.solTitle[1]} <span className={s.blue}>{c.solHighlight}</span>
      </h2>
      {lay.sol.dividers.map((x) => (
        <span key={x} className={s.divider} style={at(x, lay.sol.divY, undefined, lay.sol.divH)} />
      ))}
      {c.services.map(([a, b], i) => (
        <div key={a + b} className={s.svc} style={{ ...at(lay.sol.items[i], lay.sol.itemY), ...fs(lay.sol.itemFs, lay.sol.itemLh) }}>
          <svg
            width={k(lay.sol.icon)}
            height={k(lay.sol.icon)}
            viewBox="0 0 32 32"
            fill="none"
            stroke="#0a0a0b"
            strokeWidth="1.7"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden
            style={{ marginBottom: k(lay.sol.icon * 0.32) }}
          >
            {ICONS[i]}
          </svg>
          <span>{a}</span>
          <span>{b}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-hv2-root
      data-embedded={embedded ? "1" : "0"}
      className={s.root}
      dir={rtl ? "rtl" : "ltr"}
      lang={locale}
      style={(embedded ? { "--hv2-bg": BG, background: BG } : { "--hv2-bg": BG, position: "fixed", inset: 0, zIndex: 2147483000, background: BG }) as unknown as CSSProperties}
    >
      <div ref={trackRef} className={s.track} style={{ height: reduced || !mode ? "100svh" : "195svh" }}>
        <div ref={stageRef} className={s.stage}>
          {mode && (
            <div className={s.art} data-mobile={mode.mobile ? "1" : "0"} aria-hidden>
              <div ref={artZoomRef} className={s.artZoom} style={{ transformOrigin: artOrigin }}>
                <div ref={artParRef} className={s.artPar}>
                  <span ref={artImgRef} className={s.artSlot} style={artBox}>
                    <picture key={artSrc}>
                      <source type="image/avif" srcSet={`${artSrc}.avif`} />
                      <img className={s.artImg} src={`${artSrc}.webp`} alt="" fetchPriority="high" decoding="async" draggable={false} />
                    </picture>
                  </span>
                  {/* top-corner ribbon layer, moves with the scene */}
                  {!mode.mobile && (
                    <span ref={accentRef} className={s.artSlot} style={{ left: fx(rtl ? 1252 : -340), top: fy(-120), width: ka(760), height: ka(740) }}>
                      <picture key={`acc-${rtl}`}>
                        <source type="image/avif" srcSet={`${ART}-accent-${rtl ? "rtl" : "ltr"}.avif`} />
                        <img className={s.artImg} src={`${ART}-accent-${rtl ? "rtl" : "ltr"}.webp`} alt="" decoding="async" draggable={false} />
                      </picture>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className={s.frame} style={frameVars} data-ready={mode ? "1" : "0"}>
            {/* nav (prototype only: the live site uses the shared redesigned Navbar) */}
            {!embedded && <header>
              <a
                href={`/${locale}`}
                className={s.logoTab}
                data-a="nav"
                aria-label="Ibda3 Digital"
                style={{ ...at(lay.logo.x, lay.logo.y, undefined, lay.logo.h), padding: `${k(lay.logo.h * 0.2)} ${k(lay.logo.pad)}` }}
              >
                <img src="/homepage-v2/logo-horizontal.png" alt="Ibda3 Digital" />
              </a>
              <nav aria-label="Main">
                {lay.links.map((x, i) => (
                  <a key={x} href="#" className={s.navLink} data-a="nav" style={{ ...at(x, lay.linkY), ...fs(lay.linkFs, 24) }} aria-current={i === 0 ? "page" : undefined}>
                    {[c.nav.home, c.nav.solutions, c.nav.work, c.nav.about][i]}
                    {i === 1 && <Chevron size={k(15)} />}
                  </a>
                ))}
                {lay.dot && <span className={s.activeDot} data-a="nav" style={at(rtl ? lay.dot.x + 46 : lay.dot.x, lay.dot.y, lay.dot.d, lay.dot.d)} />}
              </nav>
              {lay.cta && (
                <a href="#" className={s.pill} data-a="nav" data-mag style={{ ...at(lay.cta.x, lay.cta.y, lay.cta.w, lay.cta.h), ...fs(lay.cta.fs) }}>
                  <span>{c.nav.cta}</span>
                  <Arrow size={k(15)} />
                </a>
              )}
              <button type="button" className={s.menuBtn} data-a="nav" aria-label={c.nav.menu} style={at(lay.menu.x, lay.menu.y, lay.menu.d, lay.menu.d)}>
                <i />
                <i />
                <i />
              </button>
            </header>}

            {/* hero */}
            <div ref={heroRef} className={s.hero} style={{ transformOrigin: `${k(originX)} ${k(lay.heroZoom.oy)}` }}>
              <span className={s.sq} data-a="sq" style={at(lay.eyebrow.x, lay.eyebrow.y + 3, lay.eyebrow.sq, lay.eyebrow.sq)} />
              <p className={s.eyebrow} data-a="eyebrow" style={{ ...at(lay.eyebrow.tx, lay.eyebrow.y), ...fs(lay.eyebrow.fs, lay.eyebrow.fs * 1.2), margin: 0 }}>
                {c.eyebrow}
              </p>
              <h1 className={s.h1} style={{ ...at(lay.h1.x, lay.h1.y), ...fs(lay.h1.fs, lay.h1.lh) }}>
                {c.title.map((t, i) => (
                  <span key={i} className={s.line}>
                    <span data-a="line">
                      {t}
                      {i === c.title.length - 1 && (
                        <>
                          {" "}
                          <span className={s.blue}>{c.highlight}</span>
                        </>
                      )}
                    </span>
                  </span>
                ))}
              </h1>
              <p className={s.lead} data-a="fade" style={{ ...at(lay.lead.x, lay.lead.y, lay.lead.w), ...fs(lay.lead.fs, lay.lead.lh) }}>
                {c.lead}
              </p>
              <a href={`/${locale}/contact`} className={s.pill} data-a="fade" data-mag style={{ ...at(lay.primary.x, lay.primary.y, lay.primary.w, lay.primary.h), ...fs(lay.primary.fs) }}>
                <span>{c.primary}</span>
                <Arrow size={k(lay.primary.fs)} />
              </a>
              <a href="#approche" className={s.secondary} data-a="fade" style={{ ...at(lay.secondary.x, lay.secondary.y), ...fs(lay.secondary.fs), gap: k(lay.secondary.gap) }}>
                <span className={s.circle} data-mag style={{ width: k(lay.secondary.d), height: k(lay.secondary.d) }}>
                  <svg width={k(16)} height={k(16)} viewBox="0 0 16 16" aria-hidden style={{ transform: rtl ? "scaleX(-1)" : undefined }}>
                    <path d="M5 3.2v9.6L12.6 8 5 3.2Z" fill="#0a0a0b" />
                  </svg>
                </span>
                <span style={lay.secondary.wrap ? { whiteSpace: "normal", width: k(lay.secondary.wrap), lineHeight: 1.2 } : undefined}>{c.secondary}</span>
              </a>
              {lay.scroll.show && (
                <div ref={hintRef} className={s.scrollHint} data-a="fade" aria-hidden style={{ ...at(0, 0), ...fs(15) }}>
                  <span className={s.mouse} style={at(lay.scroll.x, lay.scroll.y, 23, 38)} />
                  <span className={s.abs} style={{ ...at(140, 832), whiteSpace: "nowrap" }}>
                    {c.scroll}
                  </span>
                  <span className={s.rule} data-a="rule" style={at(310, 842, 120)} />
                </div>
              )}
            </div>

            {/* solutions (enters with the scroll transition) */}
            {!reduced && solutions(false)}
          </div>
        </div>
      </div>
      {reduced && (
        <section className={s.staticSol} style={{ ...frameVars, width: k(lay.rw) }}>
          {solutions(true)}
        </section>
      )}
    </div>
  );
}
