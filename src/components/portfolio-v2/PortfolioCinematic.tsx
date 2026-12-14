import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { serviceHref, type ServiceId } from "@/lib/services-catalog";
import type { PortfolioCardProject } from "@/lib/dal";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import Reveal from "@/components/homepage-v2/Reveal";
import { PF, type PfLocale } from "./cinematic-copy";
import s from "./cinematic.module.css";

// Portfolio V2 — cinematic sections from design-references/portfolio-v2 (desktop.png, mobile.png).
// Hero artwork: qa/portfolio-v2/blender/build_pf.py (services laptop + real project screenshots).
const ART = "/portfolio-v2";
// Dandana Cabaret has no public URL yet: its button leads to the contact page until one is provided.
const DANDANA_URL: string | null = null;
const GALLERY = ["terrene", "aylani-parfums", "luxury-copro"] as const;
const SF_IDS: ServiceId[] = ["web", "ecommerce", "mobile", "automation"];

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Diag = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Eyebrow = ({ children }: { children: string }) => (
  <p className={s.eyebrow}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);
const SF_ICONS = [
  <path key="w" d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V15H4V6.5ZM2.5 17.5h19M9 15v2.5" />,
  <path key="e" d="M3 4h2.2l2.1 10.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L19.5 8H6.1M9.5 19.5h.01M16.5 19.5h.01" />,
  <path key="a" d="m12 3 9 4.5-9 4.5-9-4.5L12 3Zm-9 9 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />,
  <path key="i" d="M8 8h8v8H8zM6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3-3v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3" />,
];

type Props = { locale: string; projects: PortfolioCardProject[] };

function copy(locale: string) {
  return { c: PF[(locale as PfLocale)] ?? PF.fr, rtl: locale === "ar" };
}

/** Hero, featured case study and image-led gallery. */
export function PortfolioCinematicTop({ locale, projects }: Props) {
  const { c, rtl } = copy(locale);
  const gallery = GALLERY.map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is PortfolioCardProject => !!p);
  const featHref = DANDANA_URL ?? "/contact";
  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale} data-pf-cine="">
      <Reveal />
      <section className={s.hero} aria-labelledby="pf-hero-title">
        <picture className={s.heroArt}>
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-1240.avif`} type="image/avif" />
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-1240.webp`} type="image/webp" />
          <source srcSet={`${ART}/hero-2072.avif`} type="image/avif" />
          <img src={`${ART}/hero-2072.webp`} alt="" width={2072} height={1161} fetchPriority="high" decoding="async" />
        </picture>
        <div className={s.heroInner}>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h1 className={s.h1} id="pf-hero-title">
            {c.h1[0]} <span className={s.blue}>{c.h1[1]}</span>
          </h1>
          <p className={s.lead}>{c.lead}</p>
          <a href="#projets" className={s.down}>
            <span className={s.downDot} aria-hidden>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M3 8l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            {c.discover}
          </a>
        </div>
      </section>

      <section className={s.featSec} id="dandana" aria-labelledby="pf-feat-title">
        <div className={s.container}>
          <article className={s.feat} data-rv>
            <picture className={s.featImg}>
              <source srcSet={`${ART}/dandana-960.avif 960w, ${ART}/dandana-1920.avif 1920w`} sizes="(max-width: 760px) 100vw, 1240px" type="image/avif" />
              <img src={`${ART}/dandana-1920.webp`} srcSet={`${ART}/dandana-960.webp 960w, ${ART}/dandana-1920.webp 1920w`} sizes="(max-width: 760px) 100vw, 1240px" alt="Dandana Cabaret" width={1920} height={1200} loading="lazy" decoding="async" />
            </picture>
            <div className={s.featBody}>
              <span className={s.featRule} aria-hidden />
              <h2 className={s.featTitle} id="pf-feat-title" lang="fr" dir="ltr">Dandana Cabaret</h2>
              <p className={s.featMeta}>{c.featMeta}</p>
              <p className={s.featText}>{c.featText}</p>
              {DANDANA_URL ? (
                <a href={featHref} className={s.btnWhite} target="_blank" rel="noopener noreferrer">
                  {c.view} <Arrow /> <span className={s.sr}>{c.newTab}</span>
                </a>
              ) : (
                <Link href={featHref} className={s.btnWhite}>
                  {c.similar} <Arrow />
                </Link>
              )}
            </div>
          </article>
        </div>
      </section>

      <section className={s.gal} id="projets" aria-labelledby="pf-gal-title">
        <div className={s.container}>
          <div data-rv>
            <Eyebrow>{c.galEyebrow}</Eyebrow>
            <h2 className={s.h2} id="pf-gal-title">
              {c.galTitle[0]} <span className={s.blue}>{c.galTitle[1]}</span>
              {c.galTitle[2]}
            </h2>
          </div>
          <ul className={s.grid}>
            {gallery.map((p, i) => (
              <li key={p.slug} className={s[`g${i}`]} data-rv>
                <Link href={`/portfolio/${p.slug}`} className={s.tile}>
                  <span className={s.tileImg}>
                    <Image src={p.image} alt="" fill sizes="(max-width: 760px) 96px, 40vw" priority={i === 0} />
                  </span>
                  <span className={s.tileBody}>
                    <span className={s.tileTitle}>{p.title}</span>
                    <span className={s.tileMeta}>{c.sectors[p.slug as (typeof GALLERY)[number]]}</span>
                  </span>
                  <span className={s.tileGo} aria-hidden><Diag /></span>
                </Link>
              </li>
            ))}
            <li className={s.g3} data-rv>
              <a href="#dandana" className={s.tile}>
                <span className={s.tileImg}>
                  <picture>
                    <source srcSet={`${ART}/dandana-bar-720.avif`} type="image/avif" />
                    <img src={`${ART}/dandana-bar-720.webp`} alt="" width={720} height={749} loading="lazy" decoding="async" />
                  </picture>
                </span>
                <span className={s.tileBody}>
                  <span className={s.tileTitle} lang="fr" dir="ltr">Dandana Cabaret</span>
                  <span className={s.tileMeta}>{c.sectors.dandana}</span>
                </span>
                <span className={s.tileGo} aria-hidden><Diag /></span>
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

/** "Notre savoir-faire" and the final CTA (after the preserved full project list). */
export function PortfolioCinematicBottom({ locale, waPrefill }: { locale: string; waPrefill: string }) {
  const { c, rtl } = copy(locale);
  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
      <section className={s.sfSec} aria-labelledby="pf-sf-title">
        <div className={`${s.container} ${s.sfGrid}`}>
          <div data-rv>
            <Eyebrow>{c.sfEyebrow}</Eyebrow>
            <h2 className={s.h2} id="pf-sf-title">
              {c.sfTitle[0]} <span className={s.blue}>{c.sfTitle[1]}</span>
              {c.sfTitle[2]}
            </h2>
          </div>
          <ul className={s.sfList} data-rv>
            {c.sf.map(([title, text], i) => (
              <li key={SF_IDS[i]}>
                <Link href={serviceHref(SF_IDS[i])} className={s.sfItem}>
                  <span className={s.sfIcon} aria-hidden>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{SF_ICONS[i]}</svg>
                  </span>
                  <span className={s.sfBody}>
                    <span className={s.sfTitle}>{title}</span>
                    <span className={s.sfText}>{text}</span>
                  </span>
                  <span className={s.sfGo} aria-hidden><Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.fin} id="contact" aria-labelledby="pf-fin-title">
        <div className={s.container}>
          <div className={s.finCard} data-rv>
            <picture className={s.finBg}>
              <source media="(max-width: 760px)" srcSet="/services-v2/art/finale-1240.avif" type="image/avif" />
              <source srcSet="/services-v2/art/finale-2072.avif" type="image/avif" />
              <img src="/services-v2/art/finale-2072.webp" alt="" width={2072} height={800} loading="lazy" decoding="async" />
            </picture>
            <h2 className={s.finTitle} id="pf-fin-title">
              {c.ctaTitle[0]} <span className={s.blue}>{c.ctaTitle[1]}</span>
            </h2>
            <div className={s.finCtas}>
              <a href={buildWhatsAppUrl(waPrefill)} className={s.btnWhite} target="_blank" rel="noopener noreferrer" data-wa-placement="portfolio_cta">
                {c.ctaTalk} <Arrow /> <span className={s.sr}>{c.newTab}</span>
              </a>
              <Link href="/contact" className={s.btnGhost}>
                {c.ctaQuote}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
