"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { BlogCopy } from "./blog-copy";
import s from "./blog.module.css";

export type BlogCard = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  dateIso: string;
  dateLabel: string;
  readTime: number;
  /** Article image when the post has one, else a brand cover (both: [small, large] base paths or a single URL). */
  image: { src: string; avif?: [string, string]; webp?: [string, string] };
};

const norm = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const Cal = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
    <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const Clock = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
    <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M8 4.8V8l2.2 1.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Cover({ img, sizes, priority }: { img: BlogCard["image"]; sizes: string; priority?: boolean }) {
  const load = priority ? "eager" : "lazy";
  if (!img.webp) {
    // eslint-disable-next-line @next/next/no-img-element -- article images may be remote CMS URLs
    return <img src={img.src} alt="" loading={load} decoding="async" />;
  }
  return (
    <picture>
      {img.avif && <source type="image/avif" srcSet={`${img.avif[0]} 640w, ${img.avif[1]} 1200w`} sizes={sizes} />}
      <img src={img.webp[1]} srcSet={`${img.webp[0]} 640w, ${img.webp[1]} 1200w`} sizes={sizes} alt="" width={1200} height={750} loading={load} decoding="async" />
    </picture>
  );
}

function Meta({ p, minRead }: { p: BlogCard; minRead: string }) {
  return (
    <span className={s.meta}>
      <span>
        <Cal /> <time dateTime={p.dateIso}>{p.dateLabel}</time>
      </span>
      <span className={s.dot} aria-hidden>·</span>
      <span>
        <Clock /> <span dir="ltr">{p.readTime}</span> {minRead}
      </span>
    </span>
  );
}

export default function BlogBrowser({ posts, categories, copy, minRead, readArticle }: { posts: BlogCard[]; categories: string[]; copy: BlogCopy; minRead: string; readArticle: string }) {
  const [cat, setCat] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const q = norm(query.trim());
  const matches = useMemo(
    () => posts.filter((p) => (!cat || p.category === cat) && (!q || norm(`${p.title} ${p.excerpt} ${p.category}`).includes(q))),
    [posts, cat, q],
  );
  const browsing = !cat && !q;
  const featured = browsing ? matches[0] : undefined;
  const list = featured ? matches.slice(1) : matches;

  return (
    <>
      <div className={s.toolbar}>
        <div className={s.container}>
          <div className={s.toolRow}>
            <div className={s.chips} role="group" aria-label={copy.filters}>
              {[null, ...categories].map((c) => (
                <button key={c ?? "all"} type="button" className={s.chip} aria-pressed={cat === c} onClick={() => setCat(c)}>
                  {c ?? copy.all}
                </button>
              ))}
            </div>
            <label className={s.search}>
              <span className={s.sr}>{copy.searchLabel}</span>
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden>
                <circle cx="8" cy="8" r="5.8" stroke="currentColor" strokeWidth="1.6" />
                <path d="m12.4 12.4 3.6 3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.search} />
            </label>
          </div>
        </div>
      </div>

      <div className={s.container}>
        {featured && (
          <article className={s.feat}>
            <div className={s.featImg}>
              <Cover img={featured.image} sizes="(max-width: 760px) 100vw, 640px" priority />
            </div>
            <div className={s.featBody}>
              <p className={s.cat}>
                <span className={s.featTag}>{copy.featured}</span>
                {featured.category}
              </p>
              <h2 className={s.featTitle}>
                <Link href={`/blog/${featured.slug}`} className={s.stretch}>
                  {featured.title}
                </Link>
              </h2>
              <p className={s.featExcerpt}>{featured.excerpt}</p>
              <div className={s.featFoot}>
                <Meta p={featured} minRead={minRead} />
                <span className={s.readMore} aria-hidden>
                  {readArticle} <Arrow />
                </span>
              </div>
            </div>
          </article>
        )}

        <section className={s.latest} aria-labelledby="blog-latest">
          <span className={s.bar} aria-hidden />
          <h2 className={s.h2} id="blog-latest">
            {browsing ? copy.latest : copy.results}
          </h2>
          <p className={s.sr} aria-live="polite">{`${matches.length}`}</p>
          {list.length ? (
            <ul className={s.grid}>
              {list.map((p) => (
                <li key={p.slug}>
                  <article className={s.card}>
                    <div className={s.cardImg}>
                      <Cover img={p.image} sizes="(max-width: 760px) 132px, 400px" />
                    </div>
                    <div className={s.cardBody}>
                      <p className={s.cat}>{p.category}</p>
                      <h3 className={s.cardTitle}>
                        <Link href={`/blog/${p.slug}`} className={s.stretch}>
                          {p.title}
                        </Link>
                      </h3>
                      <div className={s.cardFoot}>
                        <Meta p={p} minRead={minRead} />
                        <span className={s.go} aria-hidden>
                          <Arrow />
                        </span>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : matches.length === 0 ? (
            <div className={s.empty}>
              <p>{copy.none}</p>
              <button type="button" className={s.chip} onClick={() => (setCat(null), setQuery(""))}>
                {copy.reset}
              </button>
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}
