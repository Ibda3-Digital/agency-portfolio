// Homepage V2 — sections 03–06 (solutions, work, approach, diagnosis + finale), server-rendered on real data.
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getHomepageProjects } from "@/lib/dal";
import { isClientProject } from "@/lib/project-kind";
import { isRenderableProjectImage } from "@/lib/project-image";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { SERVICE_GROUPS, groupHref } from "@/lib/services-catalog";
import DiagnosisForm from "@/components/home-v2/DiagnosisForm";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import type { HV2Locale } from "./copy";
import { SEC } from "./sections-copy";
import ProjectShowcase from "./ProjectShowcase";
import Reveal from "./Reveal";
import s from "./sections.module.css";

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Lightweight vector ribbon (two layered strokes) used between the pre-rendered hero and the footer. */
function Ribbon({ d, id, className }: { d: string; id: string; className?: string }) {
  return (
    <svg className={`${s.ribbon} ${className ?? ""}`} viewBox="0 0 1600 600" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0047e6" />
          <stop offset="0.45" stopColor="#1a66ff" />
          <stop offset="0.7" stopColor="#0a3fd1" />
          <stop offset="1" stopColor="#4d8dff" />
        </linearGradient>
      </defs>
      <path d={d} stroke={`url(#${id}-g)`} strokeWidth="58" fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="10" fill="none" strokeLinecap="round" transform="translate(0 -14)" />
    </svg>
  );
}

const Eyebrow = ({ children, dark }: { children: string; dark?: boolean }) => (
  <p className={`${s.eyebrow} ${dark ? s.eyebrowDark : ""}`}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);

const ICON: Record<string, React.ReactNode> = {
  "web-digital": <g><rect x="3" y="4" width="26" height="18" rx="2" /><path d="M12 28h8M16 22v6" /></g>,
  growth: <g><rect x="5" y="17" width="4.5" height="10" rx="1" /><rect x="13.75" y="11" width="4.5" height="16" rx="1" /><rect x="22.5" y="4" width="4.5" height="23" rx="1" /></g>,
  support: <g><path d="M16 3 27 7v8c0 7-4.6 11.6-11 14-6.4-2.4-11-7-11-14V7l11-4Z" /><path d="m11 16 3.5 3.5L21 13" /></g>,
  creative: <g><path d="M16 3c.9 6.6 3.4 9.1 10 10-6.6.9-9.1 3.4-10 10-.9-6.6-3.4-9.1-10-10 6.6-.9 9.1-3.4 10-10Z" /></g>,
};
const STEP_ICON = [
  <g key="0"><path d="M16 4a8 8 0 0 0-4.6 14.5c.9.7 1.6 1.8 1.6 3V23h6v-1.5c0-1.2.7-2.3 1.6-3A8 8 0 0 0 16 4Z" /><path d="M13 27h6" /></g>,
  <g key="1"><path d="m16 4 12 6.5L16 17 4 10.5 16 4Z" /><path d="m4 16 12 6.5L28 16" /><path d="m4 21.5 12 6.5 12-6.5" /></g>,
  <g key="2"><path d="m11 9-7 7 7 7M21 9l7 7-7 7M18 6l-4 20" /></g>,
  <g key="3"><path d="M19 4c4 0 8 2 9 3 0 1-.5 6-4 9.5l-6 6-8-8 6-6C19.5 5 19 4 19 4Z" /><circle cx="20.5" cy="11.5" r="2" /><path d="M10 22c-2 0-4 2-5 6 4-1 6-3 6-5" /></g>,
];
const Svg = ({ children, size = 30 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    {children}
  </svg>
);

export default async function HomeSections({ locale }: { locale: HV2Locale }) {
  const c = SEC[locale] ?? SEC.fr;
  const rtl = locale === "ar";
  const sv = await getTranslations({ locale, namespace: "Services" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const waUrl = buildWhatsAppUrl(wa("prefill_general"));
  const groups = SERVICE_GROUPS.map((g) => ({ id: g.id, href: groupHref(g.id), title: sv(`group_${g.msg}_title`), desc: sv(`group_${g.msg}_desc`) }));

  const projects = (await getHomepageProjects(locale)).filter((p) => isRenderableProjectImage(p.image));
  const featured = [...projects.filter(isClientProject), ...projects.filter((p) => !isClientProject(p))].slice(0, 4);
  const heroShot = featured[0]?.image;

  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
      <Reveal />

      {/* 03 — solutions */}
      <section className={s.sec} id="solutions" aria-labelledby="hv2-sol">
        <Ribbon id="r3" className={s.r3} d="M-40 470 C 220 330, 330 560, 560 430 S 900 300, 1060 420 S 1350 120, 1660 60" />
        <div className={s.inner}>
          <div className={s.headRow}>
            <div data-rv>
              <Eyebrow>{c.sol.eyebrow}</Eyebrow>
              <h2 id="hv2-sol" className={s.h2}>
                {c.sol.title[0]} <br />
                {c.sol.title[1]} <span className={s.blue}>{c.sol.highlight}</span>
              </h2>
            </div>
            <p className={s.leadSide} data-rv>{c.sol.lead}</p>
          </div>
          <div className={s.cards}>
            {groups.map((g, i) => (
              <Link key={g.id} href={g.href} className={s.card} data-rv style={{ transitionDelay: `${i * 90}ms` }}>
                <div className={`${s.glass} ${s[`tilt${i}`]}`}>
                  {g.id === "web-digital" && (
                    <div className={s.mockBrowser}>
                      <i /><i /><i />
                      {/* eslint-disable-next-line @next/next/no-img-element -- published project screenshot */}
                      {heroShot ? <img src={heroShot} alt="" loading="lazy" /> : <span className={s.mockFill} />}
                    </div>
                  )}
                  {g.id === "growth" && (
                    <div className={s.mockChart}>
                      {[30, 44, 38, 58, 72, 88].map((h, k) => <span key={k} style={{ height: `${h}%` }} />)}
                      <svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 34 L20 28 L40 30 L60 18 L80 14 L100 4" /></svg>
                    </div>
                  )}
                  {g.id === "support" && (
                    <div className={s.mockList}>
                      {[0, 1, 2].map((k) => <span key={k}><b /><i /></span>)}
                    </div>
                  )}
                  {g.id === "creative" && (
                    <div className={s.mockSwatch}>
                      <span /><span /><span /><span />
                    </div>
                  )}
                </div>
                <span className={s.connector} aria-hidden />
                <span className={s.cardIcon}><Svg size={28}>{ICON[g.id]}</Svg></span>
                <h3 className={s.h3}>{g.title}</h3>
                <p className={s.p}>{g.desc}</p>
                <span className={s.more}>{c.sol.more} <Arrow /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — work */}
      {featured.length > 0 && (
        <section className={s.sec} id="realisations" aria-labelledby="hv2-work">
          <Ribbon id="r4" className={s.r4} d="M-60 300 C 120 120, 260 120, 300 330 S 520 560, 760 470 S 1180 360, 1300 520 S 1500 640, 1680 560" />
          <div className={s.inner}>
            <ProjectShowcase
              projects={featured.map((p) => ({ slug: p.slug, title: p.title, sector: p.sector, image: p.image, url: p.url }))}
              labels={{ eyebrow: c.work.eyebrow, title: c.work.title, highlight: c.work.highlight, lead: c.work.lead, all: c.work.all, view: c.work.view }}
              rtl={rtl}
            />
            <ul className={s.stats} data-rv>
              <li>
                <Svg size={30}><g><circle cx="16" cy="16" r="12" /><path d="M4 16h24M16 4c3.5 3.5 5 7.5 5 12s-1.5 8.5-5 12c-3.5-3.5-5-7.5-5-12s1.5-8.5 5-12Z" /></g></Svg>
                <span><b>{projects.length}</b>{c.work.delivered}</span>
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
          </div>
        </section>
      )}

      {/* 05 — approach + CTA band */}
      <section className={s.sec} id="approche" aria-labelledby="hv2-approach">
        <Ribbon id="r5" className={s.r5} d="M-60 560 C 180 400, 300 420, 470 400 S 760 330, 900 250 S 1200 120, 1330 110 S 1560 60, 1680 70" />
        <div className={s.inner}>
          <div data-rv className={s.approachHead}>
            <Eyebrow>{c.approach.eyebrow}</Eyebrow>
            <h2 id="hv2-approach" className={s.h2}>
              {c.approach.title[0]} <br />
              {c.approach.title[1]} <span className={s.blue}>{c.approach.highlight}</span>
            </h2>
            <p className={s.lead}>{c.approach.lead}</p>
          </div>
          <ol className={s.steps}>
            {c.approach.steps.map(([t, d], i) => (
              <li key={t} className={s.step} data-rv style={{ transitionDelay: `${i * 110}ms` }}>
                <span className={s.tile}><Svg size={40}>{STEP_ICON[i]}</Svg></span>
                <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={s.h3}>{t}</h3>
                <p className={s.p}>{d}</p>
              </li>
            ))}
          </ol>
          <div className={s.band} data-rv>
            <Ribbon id="rb" className={s.rBand} d="M-40 520 C 300 520, 520 420, 820 430 S 1300 300, 1660 40" />
            <h2 className={s.bandTitle}>
              {c.approach.ctaTitle} <br />
              <span className={s.blueLight}>{c.approach.ctaHighlight}</span>
            </h2>
            <p className={s.bandText}>{c.approach.ctaText}</p>
            <Link href="/contact" className={s.pillWhite}>{c.approach.cta} <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* 06 — diagnosis (existing, working form) + finale */}
      <section className={`${s.sec} ${s.diagSec}`} id="diagnostic" aria-labelledby="hv2-diag">
        <div className={`${s.inner} ${s.diagGrid}`}>
          <div data-rv>
            <Eyebrow>{c.diag.eyebrow}</Eyebrow>
            <h2 id="hv2-diag" className={s.h2}>
              {c.diag.title} <span className={s.blue}>{c.diag.highlight}</span>
            </h2>
            <p className={s.lead}>{c.diag.lead}</p>
            <ul className={s.points}>
              {c.diag.points.map(([a, b], i) => (
                <li key={a}>
                  <Svg size={28}>{[<path key="a" d="M18 3 6 18h9l-2 11 12-15h-9l2-11Z" />, <g key="b"><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="6" /><circle cx="16" cy="16" r="1.5" /></g>, <g key="c"><rect x="5" y="17" width="4.5" height="10" rx="1" /><rect x="13.75" y="11" width="4.5" height="16" rx="1" /><rect x="22.5" y="4" width="4.5" height="23" rx="1" /></g>][i]}</Svg>
                  <span>{a}<br />{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.dgHost} data-rv>
            <DiagnosisForm waUrl={waUrl} />
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className={s.waLink}>{c.diag.or} <Arrow /></a>
          </div>
        </div>
      </section>

      <section className={s.finale} aria-labelledby="hv2-finale">
        <Ribbon id="rf" className={s.rFinale} d="M-40 560 C 400 560, 700 520, 980 470 S 1150 330, 1240 300 S 1300 220, 1330 160" />
        <div className={`${s.inner} ${s.finaleInner}`}>
          <div data-rv>
            <Eyebrow dark>{c.finale.eyebrow}</Eyebrow>
            <h2 id="hv2-finale" className={`${s.h2} ${s.white}`}>
              {c.finale.title} <span className={s.blueLight}>{c.finale.highlight}</span>
            </h2>
            <p className={s.finaleLead}>{c.finale.lead}</p>
            <ul className={s.checks}>
              {c.finale.checks.map((x) => (
                <li key={x}><span aria-hidden>✓</span>{x}</li>
              ))}
            </ul>
          </div>
          <div className={s.finaleCtas} data-rv>
            <a href="#approche" className={s.playLinkDark}>
              <span className={s.playDark}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden style={{ transform: rtl ? "scaleX(-1)" : undefined }}><path d="M5 3.2v9.6L12.6 8 5 3.2Z" fill="currentColor" /></svg></span>
              {c.finale.secondary}
            </a>
            <Link href="/contact" className={s.pillWhite}>{c.finale.primary} <Arrow /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
