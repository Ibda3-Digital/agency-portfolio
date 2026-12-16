"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import s from "./cinematic.module.css";

export type GalleryItem = { slug: string; title: string; image: string; sector: string; url: string; isClient: boolean };
export type GalleryLabels = {
  group: string;
  all: string;
  clients: string;
  concepts: string;
  tagClient: string;
  tagConcept: string;
  caseStudy: string;
  liveSite: string;
  newTab: string;
  conceptNote: string;
};
type Filter = "all" | "clients" | "concepts";

const Diag = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// One gallery for every visible project (clients first, then concepts), with the All / Clients / Concepts filter.
// Cards are always rendered visible: no scroll-reveal hidden state.
export default function PortfolioGallery({ items, labels }: { items: GalleryItem[]; labels: GalleryLabels }) {
  const [filter, setFilter] = useState<Filter>("all");
  const clients = items.filter((p) => p.isClient).length;
  const options: [Filter, string, number][] = [
    ["all", labels.all, items.length],
    ["clients", labels.clients, clients],
    ["concepts", labels.concepts, items.length - clients],
  ];
  const shown = items.filter((p) => filter === "all" || (filter === "clients") === p.isClient);
  return (
    <>
      <div className={s.filters} role="group" aria-label={labels.group}>
        {options.map(([key, label, n]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={s.chip}>
            {label} <span className={s.chipN} dir="ltr">{n}</span>
          </button>
        ))}
      </div>
      <p className={s.sr} aria-live="polite">{`${shown.length} / ${items.length}`}</p>
      <ul className={`${s.grid} ${filter === "all" ? s.gridAll : ""}`}>
        {shown.map((p, i) => (
          <li key={p.slug} className={s.cell}>
            <article className={s.tile}>
              <span className={s.tileImg}>
                <Image src={p.image} alt={p.title} fill sizes="(max-width: 760px) 96px, (max-width: 1099px) 50vw, 33vw" priority={i < 2} />
              </span>
              <span className={`${s.badge} ${p.isClient ? s.badgeClient : s.badgeConcept}`}>{p.isClient ? labels.tagClient : labels.tagConcept}</span>
              <span className={s.tileBody}>
                <Link href={`/portfolio/${p.slug}`} className={s.tileLink}>
                  <span className={s.tileTitle}>{p.title}</span>
                  <span className={s.sr}> — {labels.caseStudy}</span>
                </Link>
                <span className={s.tileMeta}>{p.sector}</span>
              </span>
              <span className={s.tileGo} aria-hidden>
                <Diag />
              </span>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={s.tileLive}>
                  {labels.liveSite}
                  <span className={s.sr}> {labels.newTab}</span>
                </a>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
      {filter !== "clients" ? (
        <p className={s.conceptNote}>
          <span className={`${s.badge} ${s.badgeConcept} ${s.badgeInline}`}>{labels.tagConcept}</span>
          {labels.conceptNote}
        </p>
      ) : null}
    </>
  );
}
