"use client";
/* eslint-disable @next/next/no-img-element -- static pre-rendered artwork laid out on the reference grid; AVIF/WebP prepared offline */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { loadGsap } from "./load-gsap";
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
// Same test as hv2.module.css (which sets --m, --rw, --rh): the layout is chosen by CSS, so it is in the server HTML.
const MOBILE_Q = "(max-width: 767.98px), (max-aspect-ratio: 4/5)";

/* Reference-pixel layouts: desktop = the approved 1672×941 mockups; mobile = a 390×844 frame. */
const L = {
  desk: {
    rw: 1672, rh: 941,
    logo: { x: 140, y: 17, h: 50, pad: 16 },
    links: [623, 755, 906, 1046], linkY: 31, linkFs: 17.5, dot: { x: 600.5, y: 58, d: 7 },
    cta: { x: 1248, y: 20, w: 240, h: 46, fs: 15.5 },
    menu: { x: 1524, y: 17, d: 52 },
    eyebrow: { x: 156, y: 177, sq: 12, tx: 190, fs: 15 },
    h1: { x: 151, y: 212, fs: 86, lh: 86 },
    lead: { x: 155, y: 575, w: 500, fs: 22.5, lh: 29 },
    primary: { x: 152, y: 674, w: 244, h: 52, fs: 17 },
    secondary: { x: 432, y: 674, h: 52, pad: 22, gap: 10, icon: 19, fs: 17 },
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
    h1: { x: 22, y: 110, fs: 45, lh: 45 },
    lead: { x: 24, y: 298, w: 320, fs: 16, lh: 22 },
    primary: { x: 22, y: 362, w: 186, h: 48, fs: 15 },
    secondary: { x: 218, y: 362, h: 48, pad: 12, gap: 7, icon: 16, fs: 13.5 },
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

type Lay = typeof L.desk;
const D = L.desk;
const M = L.mob as unknown as Lay;
// desktop value d or mobile value m, picked by CSS (--m is 0 or 1)
const dm = (d: number, m: number) => (d === m ? `${d}` : `(${d} + ${m - d} * var(--m))`);
const kv = (d: number, m: number) => `calc(var(--k) * ${dm(d, m)})`;
const pick = <T,>(f: (l: Lay) => T) => [f(D), f(M)] as const;
const at2 = (f: (l: Lay) => { x: number; y: number; w?: number; h?: number }): CSSProperties => {
  const [d, m] = pick(f);
  return {
    insetInlineStart: kv(d.x, m.x),
    top: kv(d.y, m.y),
    ...(d.w !== undefined ? { width: kv(d.w, m.w!) } : {}),
    ...(d.h !== undefined ? { height: kv(d.h, m.h!) } : {}),
  };
};
const fs2 = (f: (l: Lay) => { fs: number; lh?: number }): CSSProperties => {
  const [d, m] = pick(f);
  return { fontSize: kv(d.fs, m.fs), ...(d.lh ? { lineHeight: kv(d.lh, m.lh!) } : {}) };
};
// artwork grid: centred on the stage, scaled by --ka
const fx2 = (d: number, m: number) => `calc(50% + var(--ka) * ${dm(d - D.rw / 2, m - M.rw / 2)})`;
const fy2 = (d: number, m: number) => `calc(50% + var(--ka) * ${dm(d - D.rh / 2, m - M.rh / 2)})`;
const ka2 = (d: number, m: number) => `calc(var(--ka) * ${dm(d, m)})`;
const fx = (x: number) => `calc(50% + var(--ka) * ${x - D.rw / 2})`; // desktop-only layers
const fy = (y: number) => `calc(50% + var(--ka) * ${y - D.rh / 2})`;
const ka = (n: number) => `calc(var(--ka) * ${n})`;
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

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

export default function HomepageV2({ locale, embedded = false }: { locale: HV2Locale; embedded?: boolean }) {
  const c = COPY[locale] ?? COPY.fr;
  const rtl = locale === "ar";
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const artZoomRef = useRef<HTMLDivElement>(null);
  const artParRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<{ mobile: boolean; reduced: boolean } | null>(null);

  // Layout is pure CSS (--k/--ka from the stage size, grid by media query). JS only needs the mode for the
  // pointer parallax, reduced motion and the prototype header.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_Q);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMode((m) => (m && m.mobile === mq.matches && m.reduced === rm.matches ? m : { mobile: mq.matches, reduced: rm.matches }));
    update();
    mq.addEventListener("change", update);
    rm.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      rm.removeEventListener("change", update);
    };
  }, []);

  const lay = mode?.mobile ? L.mob : L.desk;

  // scroll effects (GSAP, loaded after hydration; none under reduced motion)
  useEffect(() => {
    if (!mode || mode.reduced) return;
    let alive = true;
    let cleanup = () => {};
    loadGsap().then((gsap) => {
      if (!alive) return;
      const root = rootRef.current!;
      // --ka in px (same formula as the CSS): cover on desktop, the text grid factor on mobile
      const kpx = () => {
        const st = stageRef.current!;
        const fit = [st.clientWidth / lay.rw, st.clientHeight / lay.rh];
        return (mode.mobile ? Math.min(...fit) : Math.max(...fit)) || 1;
      };
      const ctxCleanup: (() => void)[] = [];
      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        // The entrance is CSS (hv2.module.css), on decorative layers only, so it runs from the first paint
        // and the headline and CTAs are never hidden waiting for hydration.

        // scroll: hero hands over to section 03
        const p = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: trackRef.current, scroller: embedded ? undefined : root, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        if (hintRef.current) p.to(hintRef.current, { autoAlpha: 0, duration: 0.35 }, 0);
        // The hero scrolls away in normal flow (no pin, so no blank viewport); the artwork lags slightly
        // behind (parallax) and the copy lifts and fades, handing over directly to section 03.
        p.fromTo(artZoomRef.current, { y: 0, scale: 1, autoAlpha: 1 }, { y: () => 0.22 * stageRef.current!.clientHeight, scale: 1.03, autoAlpha: 0.35, duration: 1 }, 0)
          .fromTo(heroRef.current, { y: 0, autoAlpha: 1 }, { y: () => -0.08 * stageRef.current!.clientHeight, autoAlpha: 0, duration: 0.6, ease: "power1.in" }, 0);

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

      cleanup = () => {
        ctxCleanup.forEach((f) => f());
        ctx.revert();
      };
    });
    return () => {
      alive = false;
      cleanup();
    };
  }, [mode, rtl, lay, embedded]);

  const [ox, oxm] = pick((l) => (rtl ? l.rw - l.heroZoom.ox : l.heroZoom.ox));
  const [aox, aoxm] = pick((l) => (rtl ? l.rw - l.art.zoom.ox : l.art.zoom.ox));
  const artOrigin = `${fx2(aox, aoxm)} ${fy2(D.art.zoom.oy, M.art.zoom.oy)}`;
  const artBox: CSSProperties = {
    left: fx2(rtl ? D.art.xr : D.art.x, rtl ? M.art.xr : M.art.x),
    top: fy2(D.art.y, M.art.y),
    width: ka2(D.art.w, M.art.w),
    height: ka2(D.art.h, M.art.h),
  };
  const dir = rtl ? "rtl" : "ltr";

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
      <div ref={trackRef} className={s.track} style={{ height: "100svh" }}>
        <div ref={stageRef} className={s.stage}>
          <div className={s.art} aria-hidden>
            <div ref={artZoomRef} className={s.artZoom} style={{ transformOrigin: artOrigin }}>
              <div ref={artParRef} className={s.artPar}>
                <span className={`${s.artSlot} ${s.settle}`} style={artBox}>
                  <picture>
                    <source media={MOBILE_Q} type="image/avif" srcSet={`${ART}-mobile-${dir}.avif`} />
                    <source media={MOBILE_Q} type="image/webp" srcSet={`${ART}-mobile-${dir}.webp`} />
                    <source type="image/avif" srcSet={`${ART}-${dir}.avif`} />
                    <img className={s.artImg} src={`${ART}-${dir}.webp`} alt="" fetchPriority="high" decoding="async" draggable={false} />
                  </picture>
                </span>
                {/* top-corner ribbon layer (desktop grid only), moves with the scene */}
                <span className={`${s.artSlot} ${s.accent}`} style={{ left: fx(rtl ? 1252 : -340), top: fy(-120), width: ka(760), height: ka(740) }}>
                  <picture>
                    <source media={MOBILE_Q} srcSet={BLANK} />
                    <source type="image/avif" srcSet={`${ART}-accent-${dir}.avif`} />
                    <img className={s.artImg} src={`${ART}-accent-${dir}.webp`} alt="" decoding="async" draggable={false} />
                  </picture>
                </span>
              </div>
            </div>
          </div>
          <div className={s.frame}>
            {/* nav (prototype only: the live site uses the shared redesigned Navbar) */}
            {!embedded && <header>
              <a
                href={`/${locale}`}
                className={s.logoTab}
               
                aria-label="Ibda3 Digital"
                style={{ ...at(lay.logo.x, lay.logo.y, undefined, lay.logo.h), padding: `${k(lay.logo.h * 0.2)} ${k(lay.logo.pad)}` }}
              >
                <img src="/homepage-v2/logo-horizontal.png" alt="Ibda3 Digital" />
              </a>
              <nav aria-label="Main">
                {lay.links.map((x, i) => (
                  <a key={x} href="#" className={s.navLink} style={{ ...at(x, lay.linkY), ...fs(lay.linkFs, 24) }} aria-current={i === 0 ? "page" : undefined}>
                    {[c.nav.home, c.nav.solutions, c.nav.work, c.nav.about][i]}
                    {i === 1 && <Chevron size={k(15)} />}
                  </a>
                ))}
                {lay.dot && <span className={s.activeDot} style={at(rtl ? lay.dot.x + 46 : lay.dot.x, lay.dot.y, lay.dot.d, lay.dot.d)} />}
              </nav>
              {lay.cta && (
                <a href="#" className={s.pill} data-mag style={{ ...at(lay.cta.x, lay.cta.y, lay.cta.w, lay.cta.h), ...fs(lay.cta.fs) }}>
                  <span>{c.nav.cta}</span>
                  <Arrow size={k(15)} />
                </a>
              )}
              <button type="button" className={s.menuBtn} aria-label={c.nav.menu} style={at(lay.menu.x, lay.menu.y, lay.menu.d, lay.menu.d)}>
                <i />
                <i />
                <i />
              </button>
            </header>}

            {/* hero */}
            <div ref={heroRef} className={s.hero} style={{ transformOrigin: `${kv(ox, oxm)} ${kv(D.heroZoom.oy, M.heroZoom.oy)}` }}>
              <span className={s.sq} style={at2((l) => ({ x: l.eyebrow.x, y: l.eyebrow.y + 3, w: l.eyebrow.sq, h: l.eyebrow.sq }))} />
              {/* SEO: one H1 = the eyebrow ("Agence web et digitale à Marrakech") + the outcome headline.
                  display: contents keeps both children positioned exactly as before (no box of its own). */}
              <h1 style={{ display: "contents" }}>
                <span className={s.eyebrow} style={{ ...at2((l) => ({ x: l.eyebrow.tx, y: l.eyebrow.y })), ...fs2((l) => ({ fs: l.eyebrow.fs, lh: l.eyebrow.fs * 1.2 })), margin: 0 }}>
                  {c.eyebrow}
                  {/* separator for the heading's text; collapses at the line end, so nothing renders */}
                  {" "}
                </span>
                <span className={s.h1} style={{ ...at2((l) => l.h1), ...fs2((l) => l.h1) }}>
                  {c.title.map((t, i) => (
                    <span key={i} className={s.line}>
                      <span>
                        {t}
                        {i === c.title.length - 1 ? (
                          <>
                            {" "}
                            <span className={s.blue}>{c.highlight}</span>
                          </>
                        ) : (
                          // word space between lines for the heading text (invisible at the end of a block line)
                          " "
                        )}
                      </span>
                    </span>
                  ))}
                </span>
              </h1>
              <p className={s.lead} style={{ ...at2((l) => l.lead), ...fs2((l) => l.lead) }}>
                {c.lead}
              </p>
              <a href={`/${locale}/contact`} className={s.pill} data-mag style={{ ...at2((l) => l.primary), ...fs2((l) => l.primary) }}>
                <span>{c.primary}</span>
                <Arrow size={kv(D.primary.fs, M.primary.fs)} />
              </a>
              {/* #diagnostic is in HomeSections; html[data-scroll-behavior="smooth"] makes the jump smooth (auto under reduced motion) */}
              <a href="#diagnostic" className={s.secondary} data-mag style={{ ...at2((l) => l.secondary), ...fs2((l) => l.secondary), gap: kv(D.secondary.gap, M.secondary.gap), paddingInline: kv(D.secondary.pad, M.secondary.pad) }}>
                <svg width={kv(D.secondary.icon, M.secondary.icon)} height={kv(D.secondary.icon, M.secondary.icon)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
                  <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                  <circle cx="11" cy="11" r="3.5" />
                  <path d="m16 16-2.5-2.5" />
                </svg>
                <span className={s.secWrap}>{c.secondary}</span>
              </a>
              {/* desktop grid only (hidden by CSS on mobile) */}
              <div ref={hintRef} className={s.scrollHint} aria-hidden style={{ ...at(0, 0), ...fs(15) }}>
                <span className={s.mouse} style={at(D.scroll.x, D.scroll.y, 23, 38)} />
                <span className={s.abs} style={{ ...at(140, 832), whiteSpace: "nowrap" }}>
                  {c.scroll}
                </span>
                <span className={s.rule} style={at(310, 842, 120)} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
