import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { getPortfolioProjects } from "@/lib/dal";
import { ABOUT, type AboutLocale } from "./about-copy";
import s from "./about.module.css";

// About V2 — design-references/about-v2. Hero art: the existing glass iD sculpture (public/blog-v2/hero-*),
// no new render. Story: editorial three columns (heading, narrative, figures). The project count is live from the
// same read-only portfolio source as /portfolio, so they can never drift from what is published.
const ART = "/blog-v2";
const stroke = { stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const ICONS = [
  <svg key="target" viewBox="0 0 24 24" {...stroke}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /><path d="M12 12l7-7M16 4.5h3.5V8" /></svg>,
  <svg key="layers" viewBox="0 0 24 24" {...stroke}><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5" /></svg>,
  <svg key="bolt" viewBox="0 0 24 24" {...stroke}><path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" /></svg>,
  <svg key="hands" viewBox="0 0 24 24" {...stroke}><path d="m11 17 2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1.4 1.4 0 1 1-2-2l2.8-2.8a3.6 3.6 0 0 1 4.5-.5l.5.3a2 2 0 0 0 1.4.3L22 6.5M21 15l-2-2M3 6.5l3.2.4a2 2 0 0 0 1.4-.3L8.4 6M3 13l6.5 6.5a1.4 1.4 0 0 0 2-2" /></svg>,
];
const STAT_ICONS = [
  <svg key="grid" viewBox="0 0 24 24" {...stroke}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>,
  <svg key="code" viewBox="0 0 24 24" {...stroke}><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" /></svg>,
  <svg key="pin" viewBox="0 0 24 24" {...stroke}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
];

export default async function AboutV2({ locale }: { locale: string }) {
  const c = ABOUT[locale as AboutLocale] ?? ABOUT.fr;
  const rtl = locale === "ar";
  const projects = await getPortfolioProjects(locale);

  const stats = [
    projects.length ? { value: String(projects.length), label: c.stats.projects } : null,
    { value: c.stats.custom, label: c.stats.customLabel },
    { value: c.stats.city, label: c.stats.base },
  ];

  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale} data-about-cine="">
      <section className={s.hero} aria-labelledby="about-title">
        <picture className={s.heroArt}>
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-760.avif`} type="image/avif" />
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-760.webp`} type="image/webp" />
          <source srcSet={`${ART}/hero-1400.avif`} type="image/avif" />
          <img src={`${ART}/hero-1400.webp`} alt="" width={1400} height={927} fetchPriority="high" decoding="async" />
        </picture>
        <div className={s.heroInner}>
          <p className={s.eyebrow}>
            <span className={s.sq} aria-hidden />
            {c.eyebrow}
          </p>
          <h1 className={s.h1} id="about-title">
            {c.h1[0]} <span className={s.blue}>{c.h1[1]}</span>
          </h1>
          <p className={s.lead}>{c.lead}</p>
        </div>
      </section>

      <section className={s.story} aria-labelledby="about-story">
        <div className={`${s.container} ${s.storyGrid}`}>
          <div className={s.storyHead}>
            <span className={s.bar} aria-hidden />
            <h2 className={s.storyTitle} id="about-story">{c.storyTitle}</h2>
          </div>
          <div className={s.storyText}>
            <p className={s.storyLead}>{c.story[0]}</p>
            <p>{c.story[1]}</p>
          </div>
          <ul className={s.stats}>
            {stats.map(
              (st, i) =>
                st && (
                  <li key={st.label}>
                    <span className={s.statIcon} aria-hidden>{STAT_ICONS[i]}</span>
                    <span>
                      <strong className={s.statValue}>{st.value}</strong>
                      <span className={s.statLabel}>{st.label}</span>
                    </span>
                  </li>
                ),
            )}
          </ul>
        </div>
      </section>

      <section className={s.story} aria-labelledby="about-founder" data-about-founder="">
        <div className={`${s.container} ${s.storyGrid}`}>
          <div className={s.storyHead}>
            <span className={s.bar} aria-hidden />
            <h2 className={s.storyTitle} id="about-founder">{c.founder.title}</h2>
          </div>
          <div className={s.storyText}>
            <p className={s.storyLead}>
              {rtl ? <bdi dir="ltr">{c.founder.name}</bdi> : c.founder.name}, {c.founder.role}
            </p>
            <p>{c.founder.text}</p>
          </div>
          <ul className={s.stats}>
            <li>
              <span className={s.statIcon} aria-hidden>{STAT_ICONS[1]}</span>
              <span>
                <strong className={s.statValue}>{c.founder.degree}</strong>
                <span className={s.statLabel}>{c.founder.field}</span>
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className={s.values} aria-labelledby="about-values">
        <div className={`${s.container} ${s.valuesGrid}`}>
          <div className={s.valuesHead}>
            <span className={s.bar} aria-hidden />
            <h2 className={s.valuesTitle} id="about-values">{c.valuesTitle}</h2>
          </div>
          <ul className={s.valueList}>
            {c.values.map((v, i) => (
              <li key={v.title} className={s.value}>
                <span className={s.valueIcon} aria-hidden>{ICONS[i]}</span>
                <h3 className={s.valueName}>{v.title}</h3>
                <p className={s.valueText}>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.cta} aria-labelledby="about-cta">
        <div className={s.container}>
          <div className={s.ctaCard}>
            <h2 className={s.ctaTitle} id="about-cta">
              {c.ctaTitle[0]} <span className={s.blue}>{c.ctaTitle[1]}</span>
            </h2>
            <p className={s.ctaText}>{c.ctaText}</p>
            <Link href="/contact" className={s.btnWhite}>
              {c.ctaButton}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
