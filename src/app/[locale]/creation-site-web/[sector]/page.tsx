import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { offerLine, pricingCopy } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { serviceForPage, SERVICE_ARTICLE } from "@/lib/services-catalog";
import { getVisibleProjects } from "@/lib/dal";
import { getPostBySlug } from "@/lib/blog";
import { isClientProject } from "@/lib/project-kind";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import Reveal from "@/components/homepage-v2/Reveal";
import { SD, SCREENS } from "@/components/service-detail-v2/service-detail-copy";
import { PhoneVisual } from "@/components/service-detail-v2/HeroVisuals";
import { SX, SX_SHARED, SECTOR_SLUGS, SECTOR_KEY, SECTOR_PROJECTS, isSectorSlug, type SxLocale } from "@/components/sector-v2/sector-copy";
import s from "@/components/service-detail-v2/service-detail.module.css";
import sx from "@/components/sector-v2/sector.module.css";

// Sector landing pages: service-detail V2 design, copy from sector-copy.ts, primary CTA = free diagnosis page.
const asLocale = (l: string) => (["fr", "en", "ar"].includes(l) ? l : "fr") as SxLocale;

export const dynamic = "force-dynamic"; // same as the other localized pages (request-locale layout)

export async function generateMetadata({ params }: { params: Promise<{ locale: string; sector: string }> }): Promise<Metadata> {
  const { locale, sector } = await params;
  if (!isSectorSlug(sector)) notFound();
  const c = SX[asLocale(locale)][sector];
  return pageMetadata({ locale, path: `/creation-site-web/${sector}`, title: c.title, description: c.desc });
}

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Check = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className={s.check}>
    <circle cx="11" cy="11" r="11" fill="#0066ff" />
    <path d="m6.5 11.2 3 3 6-6.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={s.chev}>
    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Eyebrow = ({ children }: { children: string }) => (
  <p className={s.eyebrow}>
    <span className={s.sq} aria-hidden />
    {children}
  </p>
);
function Accent({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  return (
    <>
      {text.slice(0, i + 1)}
      <span className={s.blue}>{text.slice(i + 1)}</span>
    </>
  );
}

export default async function SectorPage({ params }: { params: Promise<{ locale: string; sector: string }> }) {
  const { locale: raw, sector } = await params;
  if (!isSectorSlug(sector)) notFound();
  const locale = asLocale(raw);
  const rtl = locale === "ar";
  const c = SX[locale][sector];
  const x = SX_SHARED[locale];
  const key = SECTOR_KEY[sector];
  const pc = pricingCopy(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const home = await getTranslations({ locale, namespace: "HomeV2" });
  const waUrl = buildWhatsAppUrl(wa("prefill_general"));
  const colon = locale === "fr" ? " : " : ": ";
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const screen = sector === "restaurant-marrakech" ? SCREENS.web : undefined; // Dandana, a real restaurant client

  // Portfolio references in the copy's order; client/concept from the project's own kind. Missing ones are skipped.
  const visible = await getVisibleProjects(locale);
  const projects = SECTOR_PROJECTS[sector].flatMap((slug) => visible.filter((p) => p.slug === slug));
  const articleSlug = SERVICE_ARTICLE.seo;
  const post = articleSlug ? await getPostBySlug(articleSlug, locale) : null;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const ctas = (
    <>
      <Link href="/diagnostic-gratuit" className={s.btnBlue}>
        {x.cta}
        <Arrow />
      </Link>
      <a href={waUrl} target="_blank" rel="noopener noreferrer" className={s.btnLine}>
        <FaWhatsapp aria-hidden className={s.waIcon} />
        {home("cta_wa")}
      </a>
    </>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd(locale, [[nav("home"), ""], [sv("web_title"), "/services/web"], [c.crumb, `/creation-site-web/${sector}`]])),
        }}
      />
      <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
        <Reveal />

        <section className={s.hero} aria-labelledby="sx-title">
          <div className={`${s.container} ${s.heroGrid}`}>
            <div className={s.heroCopy}>
              <nav aria-label={SD[locale].breadcrumb} className={s.crumbs}>
                <ol>
                  <li><Link href="/">{nav("home")}</Link></li>
                  <li aria-hidden><Chevron /></li>
                  <li><Link href="/services/web">{sv("web_title")}</Link></li>
                  <li aria-hidden><Chevron /></li>
                  <li><span aria-current="page">{c.crumb}</span></li>
                </ol>
              </nav>
              <Eyebrow>{x.eyebrow}</Eyebrow>
              <h1 id="sx-title" className={s.h1}><Accent text={c.h1} /></h1>
              <p className={s.lead}>{c.intro}</p>
              <div className={`${s.ctas} ${sx.ctas}`} data-wa-placement={`sector_${key}_hero`}>{ctas}</div>
              <ul className={s.highlights}>
                {c.highlights.map((h) => (
                  <li key={h}><Check />{h}</li>
                ))}
              </ul>
            </div>
            <div className={s.heroArt} aria-hidden>
              {screen ? (
                <div className={s.laptop}>
                  <div className={s.lid}>
                    <div className={s.screen}>
                      <picture>
                        {screen.avif && <source srcSet={screen.avif} type="image/avif" />}
                        <img src={screen.src} alt="" width={screen.w} height={screen.h} fetchPriority="high" decoding="async" />
                      </picture>
                    </div>
                  </div>
                  <div className={s.base} />
                </div>
              ) : (
                <PhoneVisual v={SD[locale].visuals} />
              )}
            </div>
          </div>
        </section>

        {/* What the site should do */}
        <section className={s.benefits} aria-labelledby="sx-needs">
          <div className={`${s.container} ${s.split}`}>
            <div data-rv="">
              <Eyebrow>{c.needs.label}</Eyebrow>
              <h2 id="sx-needs" className={s.h2}><Accent text={c.needs.title} /></h2>
            </div>
            <div data-rv="">
              <p className={s.intro}>{c.needs.text}</p>
              <ul className={s.checks}>
                {c.needs.items.map((it) => (
                  <li key={it.name}><Check /><span><strong>{it.name}</strong>{colon}{it.text}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Portfolio references, each labelled client or concept */}
        {projects.length > 0 && (
          <section className={s.types} aria-labelledby="sx-projects">
            <div className={s.container}>
              <Eyebrow>{x.projectsLabel}</Eyebrow>
              <h2 id="sx-projects" className={`${s.h2} ${sx.refTitle}`} data-rv="">{c.projects.title}</h2>
              <p className={s.intro} data-rv="">{c.projects.text}</p>
              <ul className={s.typeGrid} data-rv="">
                {projects.map((p) => (
                  <li key={p.slug} data-sx-project={p.slug}>
                    <p>
                      <strong>{p.title}</strong> ({isClientProject(p) ? x.client : x.concept}){colon}
                      {c.projects.notes[p.slug] ?? p.desc}
                    </p>
                    <Link href={`/portfolio/${p.slug}`} className={s.typeLink}>{x.caseStudy} <Arrow /></Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Three steps */}
        <section className={s.process} aria-labelledby="sx-steps">
          <div className={`${s.container} ${s.split}`}>
            <div data-rv="">
              <Eyebrow>{x.steps.label}</Eyebrow>
              <h2 id="sx-steps" className={s.h2}>{x.steps.title}</h2>
              <svg className={s.swoosh} viewBox="0 0 200 14" aria-hidden><path d="M3 11C60 2 140 2 197 6" fill="none" stroke="#0066ff" strokeWidth="3.5" strokeLinecap="round" /></svg>
            </div>
            <ol className={s.timeline}>
              {x.steps.items.map((st, i) => (
                <li key={st.title} data-rv="">
                  <span className={s.node} aria-hidden />
                  <span className={s.stepNum} dir="ltr">{num(i)}</span>
                  <div>
                    <h3 className={s.stepTitle}>{st.title}</h3>
                    <p className={s.stepDesc}>{st.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Related services, FAQ and other sectors */}
        <section className={s.brief} aria-labelledby="sx-links">
          <div className={`${s.container} ${s.deliverGrid}`}>
            <div data-rv="">
              <h2 className={s.h3}>{pc.title}</h2>
              <dl className={s.facts}>
                {(["vitrine", "booking"] as const).map((o) => (
                  <div key={o}><dt>{pc.names[o]}</dt><dd>{offerLine(locale, o)}</dd></div>
                ))}
              </dl>
              <p className={`${s.tools} ${sx.priceNote}`}>{pc.note}</p>
              <h2 id="sx-links" className={s.h3}>{x.linksTitle}</h2>
              <ul className={s.checks}>
                {c.links.map((l) => (
                  <li key={l.page}>
                    <Check />
                    <span><Link href={`/services/${l.page}`} className={s.typeLink}>{sv(`${serviceForPage(l.page).msg}_title`)}</Link>{colon}{l.text}</span>
                  </li>
                ))}
              </ul>
              <nav className={s.related} aria-label={x.others}>
                <p className={s.relatedTitle}>{x.others}</p>
                <ul>
                  {SECTOR_SLUGS.filter((o) => o !== sector).map((o) => (
                    <li key={o}><Link href={`/creation-site-web/${o}`}>{SX[locale][o].crumb}</Link></li>
                  ))}
                </ul>
                {post && (
                  <p className={s.relatedMore}>
                    <Link href={`/blog/${articleSlug}`}>{x.article}{colon}{post.title}</Link>
                  </p>
                )}
              </nav>
            </div>
            <div data-rv="">
              <h2 className={s.h3}>{x.faqTitle}</h2>
              {c.faq.map((f) => (
                <details key={f.q} className={s.faq}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={s.final}>
          <div className={s.container}>
            <div className={s.finalCard} data-rv="">
              <div>
                <h2 className={s.finalTitle}>{c.final.title}</h2>
                <p className={s.finalDesc}>{c.final.desc}</p>
              </div>
              <div className={`${s.finalCtas} ${sx.ctas}`} data-wa-placement={`sector_${key}_cta`}>{ctas}</div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
