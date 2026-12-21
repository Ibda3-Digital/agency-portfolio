// Homepage V2 — sections 03–06 (solutions, work, approach, diagnosis + finale), server-rendered on real data.
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getHomepageProjects, getPortfolioProjects } from "@/lib/dal";
import { isClientProject } from "@/lib/project-kind";
import { isRenderableProjectImage } from "@/lib/project-image";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { serviceHref, type ServiceId } from "@/lib/services-catalog";
import DiagnosisForm from "@/components/home-v2/DiagnosisForm";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import type { HV2Locale } from "./copy";
import { SEC } from "./sections-copy";
import { DX } from "@/components/diagnostic-v2/diagnostic-copy";
import ProjectShowcase from "./ProjectShowcase";
import Reveal from "./Reveal";
import SolutionsFx from "./SolutionsFx";
import s from "./sections.module.css";

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


const Eyebrow = ({ children, dark }: { children: string; dark?: boolean }) => (
  <p className={`${s.eyebrow} ${dark ? s.eyebrowDark : ""}`}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);

/** Section 03 columns: x = card centre in the 1672-px reference frame; line = connector length (frame px). */
const SOL_COLS: { id: ServiceId; x: number; line: number; icon: React.ReactNode }[] = [
  { id: "web", x: 173, line: 30, icon: <g><rect x="3" y="5" width="26" height="17" rx="2" /><path d="M11 27h10M16 22v5" /></g> },
  { id: "mobile", x: 548, line: 66, icon: <g><rect x="10" y="3" width="12" height="26" rx="2.6" /><path d="M14.5 25h3" /></g> },
  { id: "ai", x: 921, line: 112, icon: <path d="M16 4c.8 5.8 3.2 8.2 9 9-5.8.8-8.2 3.2-9 9-.8-5.8-3.2-8.2-9-9 5.8-.8 8.2-3.2 9-9Z" /> },
  { id: "seo", x: 1288, line: 166, icon: <path d="M7 27v-8M13 27V13M19 27v-10M25 27V7" /> },
];
/** Section 05 step labels: top-left of each label block in the 1672×941 reference frame. */
const AP_STEPS: [number, number][] = [[250, 570], [582, 538], [910, 446], [1247, 354]];
const Svg = ({ children, size = 30 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    {children}
  </svg>
);

export default async function HomeSections({ locale }: { locale: HV2Locale }) {
  const c = SEC[locale] ?? SEC.fr;
  const rtl = locale === "ar";
  const colon = locale === "fr" ? " : " : ": ";
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const waUrl = buildWhatsAppUrl(wa("prefill_general"));

  const projects = (await getHomepageProjects(locale)).filter((p) => isRenderableProjectImage(p.image));
  // Same count as /portfolio and About: every listed project, not only those with a homepage image.
  const listed = (await getPortfolioProjects(locale)).length;
  const featured = [...projects.filter(isClientProject), ...projects.filter((p) => !isClientProject(p))].slice(0, 4);

  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
      <Reveal />

      {/* 02b — intro: the approved supporting text lives here because the hero's pixel layout has no room for it */}
      <section className={`${s.sec} ${s.copySec}`} aria-labelledby="hv2-intro">
        <div className={s.inner} data-rv>
          <h2 id="hv2-intro" className={s.copyH2}>{c.intro.title}</h2>
          <p className={s.lead}>{c.intro.text}</p>
        </div>
      </section>

      {/* 03 — solutions: approved pre-rendered artwork (Blender) + real HTML copy and links */}
      <section className={s.sol} id="solutions" aria-labelledby="hv2-sol">
        <SolutionsFx />
        <header className={s.solHead}>
          <div data-rv>
            <Eyebrow>{c.sol.eyebrow}</Eyebrow>
            <h2 id="hv2-sol" className={s.solH2}>
              {c.sol.title[0]} <br />
              {c.sol.title[1]} <br className={rtl ? s.solBrRtl : undefined} />
              <span className={s.blue}>{c.sol.highlight}</span>
            </h2>
          </div>
          <p className={s.solLead} data-rv>{c.sol.lead}</p>
        </header>
        <div className={s.solScroll}>
          <div className={s.solStage} dir="ltr">
            <div className={s.solArt} data-sol-art aria-hidden>
              <picture>
                <source type="image/avif" srcSet="/homepage-v2/art/sol-1240.avif 1240w, /homepage-v2/art/sol-2072.avif 2072w" sizes="124vw" />
                <img src="/homepage-v2/art/sol-2072.webp" srcSet="/homepage-v2/art/sol-1240.webp 1240w, /homepage-v2/art/sol-2072.webp 2072w" sizes="124vw" alt="" loading="lazy" decoding="async" draggable={false} />
              </picture>
            </div>
            <span className={`${s.solTag} ${s.solTagConcept}`} dir="auto" data-rv>{c.sol.concept}</span>
            <span className={`${s.solTag} ${s.solTagDemo}`} dir="auto" data-rv>{c.sol.demo}</span>
            {SOL_COLS.map((col, i) => (
              <Link key={col.id} href={serviceHref(col.id)} className={s.solCol} style={{ left: `${((rtl ? col.x - 40 : col.x) / 1672) * 100}%`, "--line": col.line + (rtl ? 22 : 0) } as unknown as React.CSSProperties} dir={rtl ? "rtl" : "ltr"} data-rv>
                <span className={s.solLine} aria-hidden />
                <span className={s.solIcon}><Svg size={26}>{col.icon}</Svg></span>
                <h3 className={s.solH3}>{c.sol.items[i][0]}</h3>
                <p className={s.solP}>{c.sol.items[i][1]}</p>
                <span className={s.more}>{c.sol.more} <Arrow /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 03b — sectors */}
      <section className={`${s.sec} ${s.copySec}`} aria-labelledby="hv2-sectors">
        <div className={s.inner}>
          <h2 id="hv2-sectors" className={s.copyH2} data-rv>{c.sectors.title}</h2>
          <ul className={s.sectorList} data-rv>
            {c.sectors.items.map(([name, text, page]) => (
              <li key={name}>
                <p className={s.p}><b>{name}</b>{colon}{text}</p>
                <Link href={page} className={s.copyLink}>{c.sectors.more} <Arrow /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — work */}
      {featured.length > 0 && (
        <section className={s.workSec} id="realisations" aria-labelledby="hv2-work">
          <ProjectShowcase
            projects={featured.map((p) => ({ slug: p.slug, title: p.title, sector: p.sector, image: p.image, concept: !isClientProject(p) }))}
            labels={{ eyebrow: c.work.eyebrow, title: c.work.title, highlight: c.work.highlight, lead: c.work.lead, all: c.work.all, view: c.work.view, concept: c.work.concept }}
            rtl={rtl}
          >
            <ul className={s.workStats} dir={rtl ? "rtl" : "ltr"} data-rv>
              <li>
                <Svg size={30}><g><circle cx="16" cy="16" r="12" /><path d="M4 16h24M16 4c3.5 3.5 5 7.5 5 12s-1.5 8.5-5 12c-3.5-3.5-5-7.5-5-12s1.5-8.5 5-12Z" /></g></Svg>
                <span><b>{listed}</b>{c.work.delivered}</span>
              </li>
              <li>
                <Svg size={30}><path d="M18 3 6 18h9l-2 11 12-15h-9l2-11Z" /></Svg>
                <span><b>{c.work.bespoke[0]}</b>{c.work.bespoke[1]}</span>
              </li>
              <li>
                <Svg size={30}><g><path d="M16 29s9-8.2 9-15a9 9 0 0 0-18 0c0 6.8 9 15 9 15Z" /><circle cx="16" cy="14" r="3.2" /></g></Svg>
                <span><b>{c.work.local[0]}</b>{c.work.local[1]}</span>
              </li>
              <li>
                <Link href="/portfolio" className={s.playLink}>
                  <span className={s.play}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden style={{ transform: rtl ? "scaleX(-1)" : undefined }}><path d="M5 3.2v9.6L12.6 8 5 3.2Z" fill="currentColor" /></svg></span>
                  {c.work.all}
                  <span className={s.longArrow} aria-hidden />
                </Link>
              </li>
            </ul>
          </ProjectShowcase>
        </section>
      )}

      {/* 05 — approach: pre-rendered glass step icons + ribbon; copy, numbers and CTA band in HTML */}
      <section className={s.ap} id="approche" aria-labelledby="hv2-approach">
        <header className={s.apHead} data-rv>
          <Eyebrow>{c.approach.eyebrow}</Eyebrow>
          <h2 id="hv2-approach" className={s.apH2}>
            {c.approach.title[0]} <br />
            {c.approach.title[1]} <span className={s.blue}>{c.approach.highlight}</span>
          </h2>
          <p className={s.apLead}>{c.approach.lead}</p>
        </header>
        <div className={s.solScroll}>
          <div className={s.apStage} dir="ltr">
            <span className={s.apBandBg} aria-hidden />
            <div className={s.solArt} data-sol-art aria-hidden>
              <picture>
                <source type="image/avif" srcSet="/homepage-v2/art/approach-1240.avif 1240w, /homepage-v2/art/approach-2072.avif 2072w" sizes="124vw" />
                <img src="/homepage-v2/art/approach-2072.webp" srcSet="/homepage-v2/art/approach-1240.webp 1240w, /homepage-v2/art/approach-2072.webp 2072w" sizes="124vw" alt="" loading="lazy" decoding="async" draggable={false} />
              </picture>
            </div>
            <ol className={s.apSteps}>
              {c.approach.steps.map(([t, d], i) => (
                <li key={t} className={s.apStep} style={{ left: `${(AP_STEPS[i][0] / 1672) * 100}%`, top: `${(AP_STEPS[i][1] / 941) * 100}%` }} dir={rtl ? "rtl" : "ltr"} data-rv>
                  <span className={s.apNum}>{String(i + 1).padStart(2, "0")}</span>
                  <h3 className={s.apH3}>{t}</h3>
                  <p className={s.apP}>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className={s.apBand} data-rv>
          <h2 className={s.apBandTitle}>
            {c.approach.ctaTitle} <br />
            <span className={s.blueLight}>{c.approach.ctaHighlight}</span>
          </h2>
          <p className={s.apBandText}>{c.approach.ctaText}</p>
          <Link href="/contact" className={s.apBandBtn}>{c.approach.cta} <Arrow /></Link>
        </div>
      </section>

      {/* 06 — diagnosis: pre-rendered laptop (demo dashboard) + the existing, working diagnosis form */}
      <section className={s.dx} id="diagnostic" aria-labelledby="hv2-diag">
        <div className={s.dxArt} data-sol-art aria-hidden>
          <picture>
                <source type="image/avif" srcSet="/homepage-v2/art/diag-1240.avif 1240w, /homepage-v2/art/diag-2072.avif 2072w" sizes="124vw" />
                <img src="/homepage-v2/art/diag-2072.webp" srcSet="/homepage-v2/art/diag-1240.webp 1240w, /homepage-v2/art/diag-2072.webp 2072w" sizes="124vw" alt="" loading="lazy" decoding="async" draggable={false} />
              </picture>
        </div>
        <span className={s.dxDemo} dir="auto">{c.diag.demo}</span>
        <div className={s.dxText}>
          <div data-rv>
            <Eyebrow>{c.diag.eyebrow}</Eyebrow>
            <h2 id="hv2-diag" className={s.dxH2}>
              {c.diag.title} <span className={s.blue}>{c.diag.highlight}</span>
            </h2>
            <p className={s.dxLead}>{c.diag.lead}</p>
            <ul className={s.dxPoints}>
              {c.diag.points.map(([a, b], i) => (
                <li key={a}>
                  <Svg size={30}>{[<path key="a" d="M18 3 6 18h9l-2 11 12-15h-9l2-11Z" />, <g key="b"><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="6" /><circle cx="16" cy="16" r="1.5" /></g>, <g key="c"><rect x="5" y="17" width="4.5" height="10" rx="1" /><rect x="13.75" y="11" width="4.5" height="16" rx="1" /><rect x="22.5" y="4" width="4.5" height="23" rx="1" /></g>][i]}</Svg>
                  <span>{a}<br />{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={`${s.dgHost} ${s.dxForm}`} data-rv>
            <DiagnosisForm waUrl={waUrl} />
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className={s.waLink} data-wa-placement="home_hero">{c.diag.or} <Arrow /></a>
            <br />
            <Link href="/diagnostic-gratuit" className={s.waLink}>{(DX[locale] ?? DX.fr).homeLink} <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* 06a — why Ibda3 Digital */}
      <section className={`${s.sec} ${s.copySec}`} aria-labelledby="hv2-why">
        <div className={s.inner} data-rv>
          <h2 id="hv2-why" className={s.copyH2}>{c.why.title}</h2>
          <p className={s.lead}>{c.why.text}</p>
          <Link href="/about" className={s.copyLink}>{c.why.about} <Arrow /></Link>
        </div>
      </section>

      {/* 06b — finale over the pre-rendered mountain landscape */}
      <section className={s.fin} aria-labelledby="hv2-finale">
        <picture className={s.finBg}>
          <source type="image/avif" srcSet="/homepage-v2/art/finale-1240.avif 1240w, /homepage-v2/art/finale-2072.avif 2072w" sizes="100vw" />
          <img src="/homepage-v2/art/finale-2072.webp" srcSet="/homepage-v2/art/finale-1240.webp 1240w, /homepage-v2/art/finale-2072.webp 2072w" sizes="100vw" alt="" loading="lazy" decoding="async" draggable={false} />
        </picture>
        <div className={s.finInner}>
          <div data-rv>
            <Eyebrow dark>{c.finale.eyebrow}</Eyebrow>
            <h2 id="hv2-finale" className={s.finH2}>
              {c.finale.title} <span className={s.blueLight}>{c.finale.highlight}</span>
            </h2>
            <p className={s.finLead}>{c.finale.lead}</p>
            <ul className={s.finChecks}>
              {c.finale.checks.map((x) => (
                <li key={x}><span aria-hidden>✓</span>{x}</li>
              ))}
            </ul>
          </div>
          <div className={s.finCtas} data-rv>
            <a href="#approche" className={s.playLinkDark}>
              <span className={s.playDark}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden style={{ transform: rtl ? "scaleX(-1)" : undefined }}><path d="M5 3.2v9.6L12.6 8 5 3.2Z" fill="currentColor" /></svg></span>
              {c.finale.secondary}
            </a>
            <Link href="/contact" className={s.finBtn}>{c.finale.primary} <Arrow /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
