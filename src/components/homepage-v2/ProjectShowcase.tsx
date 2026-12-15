"use client";
// Section 04 — published projects over the approved Blender artwork (reference 4-portfolio.png).
// The tablet screen in the render is empty: the live screenshot is mapped onto its projected quad with a
// CSS homography, and a ribbon-only front layer (clipped to the quad) keeps the ribbon in front of it.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import s from "./sections.module.css";

type P = { slug: string; title: string; sector: string; image: string; concept: boolean };
type Labels = { eyebrow: string; title: [string, string]; highlight: string; lead: string; all: string; view: string; concept: string };

/** Screen quad of the tablet in the 1672×941 reference frame (from qa/homepage-v2/blender/work/screen_quad.json): TL, TR, BR, BL. */
const QUAD: [number, number][] = [[682.09, 325.52], [1280.69, 256.1], [1306.2, 683.5], [694.3, 702.0]];
const BOX_W = 1600;
const BOX_H = 1000;

/** CSS matrix3d mapping the BOX_W×BOX_H rectangle onto the four destination points (projective). */
function homography(dst: [number, number][]): string {
  const src: [number, number][] = [[0, 0], [BOX_W, 0], [BOX_W, BOX_H], [0, BOX_H]];
  const A: number[][] = [];
  const b: number[] = [];
  for (let k = 0; k < 4; k++) {
    const [x, y] = src[k];
    const [X, Y] = dst[k];
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]);
    b.push(Y);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const h = b.map((v, k) => v / A[k][k]);
  return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const FRONT = { x: 682, y: 256, w: 624, h: 446 };
const FRONT_CLIP = `polygon(${QUAD.map(([x, y]) => `${pct(x - FRONT.x, FRONT.w)} ${pct(y - FRONT.y, FRONT.h)}`).join(",")})`;

export default function ProjectShowcase({ projects, labels, rtl, children }: { projects: P[]; labels: Labels; rtl: boolean; children?: ReactNode }) {
  const [i, setI] = useState(0);
  const [m, setM] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const cur = projects[i];

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const fit = () => {
      const u = el.clientWidth / 1672;
      setM(homography(QUAD.map(([x, y]) => [x * u, y * u])));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={s.workStage} dir="ltr">
      <div className={s.workMove} ref={frameRef} data-sol-art>
        <picture className={s.workArt}>
          <source type="image/avif" srcSet="/homepage-v2/art/work-1240.avif 1240w, /homepage-v2/art/work-2072.avif 2072w" sizes="124vw" />
          <img src="/homepage-v2/art/work-2072.webp" srcSet="/homepage-v2/art/work-1240.webp 1240w, /homepage-v2/art/work-2072.webp 2072w" sizes="124vw" alt="" loading="lazy" decoding="async" draggable={false} />
        </picture>
        <Link
          href={`/portfolio/${cur.slug}`}
          className={s.workScreen}
          style={{ width: BOX_W, height: BOX_H, transform: m ?? undefined, visibility: m ? "visible" : "hidden" }}
          aria-label={`${labels.view} — ${cur.title}`}
        >
          <Image key={cur.slug} src={cur.image} alt={cur.title} fill sizes="(max-width: 1099px) 92vw, 40vw" className={s.workShot} />
          <span className={s.workSheen} aria-hidden />
        </Link>
        <picture className={s.workFront} style={{ left: pct(FRONT.x, 1672), top: pct(FRONT.y, 941), width: pct(FRONT.w, 1672), height: pct(FRONT.h, 941), clipPath: FRONT_CLIP }}>
          <source type="image/avif" srcSet="/homepage-v2/art/work-front.avif" />
          <img src="/homepage-v2/art/work-front.webp" alt="" loading="lazy" decoding="async" draggable={false} />
        </picture>
      </div>

      <div className={s.workText} dir={rtl ? "rtl" : "ltr"} data-rv>
        <p className={s.eyebrow}>
          <span className={s.sq} aria-hidden />
          {labels.eyebrow}
        </p>
        <h2 id="hv2-work" className={s.workH2}>
          {labels.title[0]} <br />
          {labels.title[1]} <span className={s.blue}>{labels.highlight}</span>
        </h2>
        <p className={s.workLead}>{labels.lead}</p>
        <Link href="/portfolio" className={s.workBtn}>
          {labels.all}
          <span aria-hidden>{rtl ? "↖" : "↗"}</span>
        </Link>
      </div>

      <ol className={s.workList} dir={rtl ? "rtl" : "ltr"} data-rv>
        {projects.map((p, k) => (
          <li key={p.slug}>
            <button type="button" onClick={() => setI(k)} aria-pressed={k === i} className={k === i ? s.workOn : undefined}>
              <span className={s.workNum}>{String(k + 1).padStart(2, "0")}</span>
              <span>
                <b>{p.title}</b>
                <small>
                  {p.sector}
                  {p.concept && <em className={s.workConcept}>{labels.concept}</em>}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className={s.workThumbs} data-rv>
        {projects.map((p, k) => (
          <button key={p.slug} type="button" onClick={() => setI(k)} aria-label={p.title} aria-pressed={k === i} className={`${s.workThumb} ${k === i ? s.workThumbOn : ""}`}>
            <Image src={p.image} alt="" fill sizes="140px" className={s.workShot} />
          </button>
        ))}
      </div>

      <p className={s.workCounter} aria-hidden>
        <b>{String(i + 1).padStart(2, "0")}</b>
        <span>/ {String(projects.length).padStart(2, "0")}</span>
        <i />
      </p>

      {children}
    </div>
  );
}
