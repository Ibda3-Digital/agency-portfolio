"use client";
// Section 04 — published projects: list + glass browser frame + thumbnails (reference 04).
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import s from "./sections.module.css";

type P = { slug: string; title: string; sector: string; image: string; url: string };
type Labels = { eyebrow: string; title: [string, string]; highlight: string; lead: string; all: string; view: string };

export default function ProjectShowcase({ projects, labels, rtl }: { projects: P[]; labels: Labels; rtl: boolean }) {
  const [i, setI] = useState(0);
  const cur = projects[i];
  const host = (() => {
    try {
      return new URL(cur.url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();

  return (
    <div className={s.work}>
      <div className={s.workText} data-rv>
        <p className={s.eyebrow}>
          <span className={s.sq} aria-hidden />
          {labels.eyebrow}
        </p>
        <h2 id="hv2-work" className={s.h2}>
          {labels.title[0]} <br />
          {labels.title[1]} <span className={s.blue}>{labels.highlight}</span>
        </h2>
        <p className={s.lead}>{labels.lead}</p>
        <Link href="/portfolio" className={s.pillDark}>
          {labels.all}
          <span aria-hidden>{rtl ? "↖" : "↗"}</span>
        </Link>
        <ol className={s.projList}>
          {projects.map((p, k) => (
            <li key={p.slug}>
              <button type="button" onClick={() => setI(k)} aria-pressed={k === i} className={k === i ? s.projOn : undefined}>
                <span className={s.projNum}>{String(k + 1).padStart(2, "0")}</span>
                <span>
                  <b>{p.title}</b>
                  <small>{p.sector}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.stage3d} data-rv>
        <Link href={`/portfolio/${cur.slug}`} className={s.browser} aria-label={`${labels.view} — ${cur.title}`}>
          <span className={s.browserBar}>
            <i /><i /><i />
            <em>{host}</em>
          </span>
          <span className={s.browserShot}>
            <Image key={cur.slug} src={cur.image} alt={cur.title} fill sizes="(max-width: 900px) 92vw, 52vw" className={s.shotImg} />
          </span>
        </Link>
        <div className={s.thumbs}>
          {projects.map((p, k) => (
            <button key={p.slug} type="button" onClick={() => setI(k)} aria-label={p.title} className={`${s.thumb} ${k === i ? s.thumbOn : ""}`}>
              <Image src={p.image} alt="" fill sizes="140px" className={s.shotImg} />
            </button>
          ))}
        </div>
        <p className={s.counter} aria-hidden>
          <b>{String(i + 1).padStart(2, "0")}</b> / {String(projects.length).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}
