import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { serviceForPage } from "@/lib/services-catalog";
import DiagnosisForm from "@/components/home-v2/DiagnosisForm";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import Reveal from "@/components/homepage-v2/Reveal";
import { SD } from "@/components/service-detail-v2/service-detail-copy";
import { DX, type DxLocale } from "@/components/diagnostic-v2/diagnostic-copy";
import s from "@/components/service-detail-v2/service-detail.module.css";
import hs from "@/components/homepage-v2/sections.module.css";
import d from "@/components/diagnostic-v2/diagnostic.module.css";

// Free website diagnosis landing page: service-detail V2 design + the homepage's DiagnosisForm (same submit path).
const asLocale = (l: string) => (["fr", "en", "ar"].includes(l) ? l : "fr") as DxLocale;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return pageMetadata({ locale, path: "/diagnostic-gratuit", title: t("diag_title"), description: t("diag_desc") });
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
/** Last word in brand blue, as on the service pages. */
function Accent({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  return (
    <>
      {text.slice(0, i + 1)}
      <span className={s.blue}>{text.slice(i + 1)}</span>
    </>
  );
}

export default async function DiagnosticPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = asLocale(raw);
  const rtl = locale === "ar";
  const c = DX[locale];
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const dg = await getTranslations({ locale, namespace: "Diagnosis" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const home = await getTranslations({ locale, namespace: "HomeV2" });
  const waUrl = buildWhatsAppUrl(wa("prefill_general"));
  const colon = locale === "fr" ? " : " : ": ";
  const num = (i: number) => String(i + 1).padStart(2, "0");

  // Visible FAQ and FAQPage JSON-LD share this array.
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const ctas = (
    <>
      <a href="#formulaire" className={s.btnBlue}>
        {c.cta}
        <Arrow />
      </a>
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd(locale, [[nav("home"), ""], [c.crumb, "/diagnostic-gratuit"]])) }}
      />
      <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale}>
        <Reveal />

        {/* Hero: copy on the start side, the existing diagnosis form on the end side */}
        <section className={s.hero} aria-labelledby="dx-title">
          <div className={`${s.container} ${s.heroGrid}`}>
            <div>
              <nav aria-label={SD[locale].breadcrumb} className={s.crumbs}>
                <ol>
                  <li><Link href="/">{nav("home")}</Link></li>
                  <li aria-hidden><Chevron /></li>
                  <li><span aria-current="page">{c.crumb}</span></li>
                </ol>
              </nav>
              <Eyebrow>{c.eyebrow}</Eyebrow>
              <h1 id="dx-title" className={s.h1}><Accent text={c.h1} /></h1>
              <p className={s.lead}>{c.intro}</p>
              <div className={s.ctas} data-wa-placement="diagnostic_page">{ctas}</div>
              <ul className={s.highlights}>
                {(["trust_free", "trust_no_commitment", "trust_no_access"] as const).map((k) => (
                  <li key={k}><Check />{dg(k)}</li>
                ))}
              </ul>
            </div>
            <div id="formulaire" className={`${hs.dgHost} ${hs.dxForm} ${d.formHost}`}>
              <DiagnosisForm waUrl={waUrl} pageType="diagnostic" />
            </div>
          </div>
        </section>

        {/* What we check */}
        <section className={s.benefits} aria-labelledby="dx-checks">
          <div className={`${s.container} ${s.split}`}>
            <div data-rv="">
              <Eyebrow>{c.checks.label}</Eyebrow>
              <h2 id="dx-checks" className={s.h2}><Accent text={c.checks.title} /></h2>
            </div>
            <div data-rv="">
              <p className={s.intro}>{c.checks.text}</p>
              <ul className={s.checks}>
                {c.checks.items.map((it) => (
                  <li key={it.name}><Check /><span><strong>{it.name}</strong>{colon}{it.text}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Three steps */}
        <section className={s.process} aria-labelledby="dx-steps">
          <div className={`${s.container} ${s.split}`}>
            <div data-rv="">
              <Eyebrow>{c.steps.label}</Eyebrow>
              <h2 id="dx-steps" className={s.h2}>{c.steps.title}</h2>
              <svg className={s.swoosh} viewBox="0 0 200 14" aria-hidden><path d="M3 11C60 2 140 2 197 6" fill="none" stroke="#0066ff" strokeWidth="3.5" strokeLinecap="round" /></svg>
            </div>
            <ol className={s.timeline}>
              {c.steps.items.map((st, i) => (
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

        {/* After the diagnosis: related services */}
        <section className={s.types} aria-labelledby="dx-services">
          <div className={s.container}>
            <h2 id="dx-services" className={s.h2} data-rv="">{c.services.title}</h2>
            <p className={s.intro} data-rv="">{c.services.text}</p>
            <ul className={s.typeGrid} data-rv="">
              {c.services.items.map((it) => (
                <li key={it.page}>
                  <p><strong>{sv(`${serviceForPage(it.page).msg}_title`)}</strong>{colon}{it.text}</p>
                  <Link href={`/services/${it.page}`} className={s.typeLink}>{c.services.see} <Arrow /></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ (same items as the FAQPage JSON-LD) */}
        <section className={s.brief} aria-labelledby="dx-faq">
          <div className={`${s.container} ${d.faqWrap}`} data-rv="">
            <h2 id="dx-faq" className={s.h3}>{c.faqTitle}</h2>
            {c.faq.map((f) => (
              <details key={f.q} className={s.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className={s.final}>
          <div className={s.container}>
            <div className={s.finalCard} data-rv="">
              <div>
                <h2 className={s.finalTitle}>{c.final.title}</h2>
                <p className={s.finalDesc}>{c.final.desc}</p>
              </div>
              <div className={s.finalCtas} data-wa-placement="diagnostic_page_cta">{ctas}</div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
