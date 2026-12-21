import type { ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import RevealController from "@/components/home-v2/RevealController";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { getPortfolioProjects, type getProjectBySlug } from "@/lib/dal";
import { isClientProject } from "@/lib/project-kind";
import { isRenderableProjectImage } from "@/lib/project-image";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getService, serviceForProject, serviceHref } from "@/lib/services-catalog";
import { VERIFIED_RESULTS, isWithheld, type CaseField } from "./content-policy";
import { PD, HIRES, EXTRA_SHOTS, CASE_SERVICES, type PdLocale } from "./project-detail-copy";
import s from "./detail.module.css";

// Project Detail V2 — one case-study template for every project (design-references/project-detail-v2).
// Everything shown comes from the project data; optional sections disappear when their data is missing.
const ROOT_ID = "project-detail-v2";

type Project = NonNullable<Awaited<ReturnType<typeof getProjectBySlug>>>;

const Ext = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`${s.ico} ${s.flip}`}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Pics = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.ico}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="m21 16-5-5-9 9" />
  </svg>
);
const Check = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className={s.check}>
    <circle cx="11" cy="11" r="11" fill="#0066ff" />
    <path d="m6.5 11.2 3 3 6-6.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.flip}>
    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ICON_WA = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={s.wa}>
    <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.1 8.1 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.8 17.9L.2 23.8l6-1.6A11.8 11.8 0 1 0 12 .2z" />
  </svg>
);
const Eyebrow = ({ children }: { children: string }) => (
  <p className={s.eyebrow}>
    <span className={s.sq} aria-hidden="true" />
    {children}
  </p>
);
/** Last word in brand blue, as in the reference. */
function Accent({ text }: { text: string }) {
  const i = text.trimEnd().lastIndexOf(" ");
  if (i < 0) return <span className={s.blue}>{text}</span>;
  return (
    <>
      {text.slice(0, i + 1)}
      <span className={s.blue}>{text.slice(i + 1)}</span>
    </>
  );
}

const list = (v: string | null | undefined) => (v || "").split(",").map((x) => x.trim()).filter(Boolean);
const num = (n: number) => String(n).padStart(2, "0");
function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Browser-window frame around a real screenshot. */
function Frame({ src, alt, sizes, priority, className, host }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string; host: string }) {
  return (
    <div className={`${s.frame} ${className ?? ""}`}>
      <div className={s.frameBar} aria-hidden="true">
        <span className={s.dots}><i /><i /><i /></span>
        {host && <span className={s.frameUrl} dir="ltr">{host}</span>}
      </div>
      <div className={s.frameShot}>
        <Image src={src} alt={alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} />
      </div>
    </div>
  );
}

export default async function ProjectDetailV2({ project, locale }: { project: Project; locale: string }) {
  const t = await getTranslations({ locale, namespace: "CaseStudy" });
  const h = await getTranslations({ locale, namespace: "HomeV2" });
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as PdLocale;
  const c = PD[loc];
  const rtl = loc === "ar";
  const tr = project.translation!;
  const slug = project.slug;
  const isClient = isClientProject(project);
  const show = (field: CaseField, value: string | null | undefined) => (value && !isWithheld(slug, field) ? value : "");

  const challenge = show("challenge", tr.challenge);
  const solution = show("solution", tr.solution);
  const steps = (["step1", "step2", "step3"] as const)
    .map((k, i) => ({ k, title: [tr.step1Title, tr.step2Title, tr.step3Title][i] || "", desc: [tr.step1Desc, tr.step2Desc, tr.step3Desc][i] || "" }))
    .filter((st) => st.title && !isWithheld(slug, st.k));
  // A single remaining step reads as an orphan: show the approach only with 2+ steps.
  const showApproach = steps.length >= 2;
  const features = list(tr.features);
  const tech = list(tr.tech);
  // Results only for verified client work (none yet): no unverified figure is shown as a result.
  const results = isClient && VERIFIED_RESULTS.has(slug)
    ? [
        { value: tr.result1Value || "", label: tr.result1Label || "" },
        { value: tr.result2Value || "", label: tr.result2Label || "" },
        { value: tr.result3Value || "", label: tr.result3Label || "" },
      ].filter((r) => r.value)
    : [];
  const host = hostname(project.url);
  const image = isRenderableProjectImage(project.image) ? (HIRES[slug]?.src ?? project.image) : "";
  // Distinct screenshots only; the gallery layout follows how many there are.
  const shots = image ? [...new Set([image, ...(EXTRA_SHOTS[slug] ?? []).filter(isRenderableProjectImage)])].slice(0, 4) : [];
  const lead = tr.desc || tr.tagline || "";
  const overviewTitle = tr.tagline || tr.title;
  // Never repeat the hero description in the overview.
  const overviewText = challenge && challenge !== lead ? challenge : "";
  const showOverview = Boolean(overviewText || showApproach);
  const showSolution = Boolean(solution || features.length || results.length);

  // Next project: the following visible project in portfolio order (wrapping round).
  const all = await getPortfolioProjects(locale);
  const at = all.findIndex((x) => x.slug === slug);
  const next = all.length > 1 || (all.length === 1 && at < 0) ? all[(at + 1) % all.length] : undefined;

  const badge = (client: boolean) => (
    <span className={`${s.badge} ${client ? s.badgeClient : s.badgeConcept}`}>{client ? h("tag_client") : h("tag_concept")}</span>
  );

  const facts: { label: string; value: ReactNode }[] = [];
  if (isClient && tr.client) facts.push({ label: t("client_label"), value: tr.client });
  facts.push({ label: c.type, value: badge(isClient) });
  if (tr.industry) facts.push({ label: t("sector_label"), value: tr.industry });
  const svcId = serviceForProject(project);
  facts.push({ label: c.service, value: <Link href={serviceHref(svcId)}>{sv(`${getService(svcId).msg}_title`)}</Link> });
  if (tech.length)
    facts.push({
      label: t("stack_label"),
      value: (
        <span className={s.chips} dir="ltr">
          {tech.map((x) => <span key={x} className={s.chip}>{x}</span>)}
        </span>
      ),
    });
  if (host)
    facts.push({
      label: t("live_label"),
      value: (
        <a href={project.url} target="_blank" rel="noopener noreferrer" className={s.factLink}>
          <span dir="ltr">{host}</span>
          <Ext />
          <span className={s.srOnly}>{t("new_tab")}</span>
        </a>
      ),
    });

  return (
    <div id={ROOT_ID} dir={rtl ? "rtl" : "ltr"} lang={loc} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`} data-pd-cine="">
      <RevealController rootId={ROOT_ID} hiddenClass={s.jsReveal} />

      {/* Hero: navy, copy on the start side, the real screenshot on the end side */}
      <section className={s.hero} aria-labelledby="pd-title">
        <div className={`${s.wrap} ${s.heroGrid} ${image ? "" : s.heroSolo}`}>
          <div className={s.heroCopy}>
            <nav aria-label={c.breadcrumb} className={s.crumbs} data-pd-crumbs="">
              <ol>
                <li><Link href="/">{nav("home")}</Link></li>
                <li aria-hidden="true"><Chevron /></li>
                <li><Link href="/portfolio">{nav("portfolio")}</Link></li>
                <li aria-hidden="true"><Chevron /></li>
                <li><span aria-current="page">{tr.title}</span></li>
              </ol>
            </nav>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h1 id="pd-title" className={s.h1}><Accent text={tr.title} /></h1>
            {lead && <p className={s.lead}>{lead}</p>}
            <div className={s.tags}>
              {tr.industry && <span className={s.tag}>{tr.industry}</span>}
              {badge(isClient)}
            </div>
            {!isClient && <p className={s.note}>{h("lab_note")}</p>}
            {(host || image) && (
              <div className={s.ctas}>
                {host && (
                  <a className={s.btnBlue} href={project.url} target="_blank" rel="noopener noreferrer">
                    {t("visit_site")}
                    <Ext />
                    <span className={s.srOnly}>{t("new_tab")}</span>
                  </a>
                )}
                {image && (
                  <a className={s.btnLine} href="#pd-gallery">
                    <Pics />
                    {c.viewShots}
                  </a>
                )}
              </div>
            )}
          </div>
          {image && (
            <div className={s.heroArt}>
              <Frame src={image} alt={tr.title} host={host} priority sizes="(max-width: 960px) 100vw, 720px" />
            </div>
          )}
        </div>
      </section>

      {/* Overview: tagline as the headline, the brief and the approach steps */}
      {showOverview && (
        <section className={s.overview}>
          <div className={`${s.wrap} ${s.split}`}>
            <div data-reveal="">
              <Eyebrow>{c.overview}</Eyebrow>
              <h2 className={s.h2}><Accent text={overviewTitle} /></h2>
            </div>
            <div className={s.overRight} data-reveal="">
              {overviewText && <p className={s.text}>{overviewText}</p>}
              {showApproach && (
                <>
                  <p className={s.mini}>{t("approach_label")}</p>
                  <ol className={s.steps}>
                    {steps.map((st, i) => (
                      <li key={st.k}>
                        <span className={s.stepNum} dir="ltr">{num(i + 1)}</span>
                        <div>
                          <h3>{st.title}</h3>
                          {st.desc && <p>{st.desc}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Gallery: one large framed screenshot, or an asymmetric grid when there are several distinct ones */}
      {shots.length > 0 && (
        <section className={s.gallery} id="pd-gallery" aria-label={c.gallery}>
          <div className={`${s.wrap} ${shots.length > 1 ? s.galGrid : s.galSolo}`} data-reveal="">
            {shots.map((src, i) => (
              <Frame
                key={src}
                src={src}
                alt={shots.length > 1 ? `${tr.title} (${i + 1}/${shots.length})` : tr.title}
                host={host}
                className={i === 0 ? s.galMain : s.galSide}
                sizes={i === 0 ? "(max-width: 960px) 100vw, 1100px" : "(max-width: 960px) 100vw, 480px"}
              />
            ))}
          </div>
        </section>
      )}

      {/* Solution + features, and the project information card */}
      <section className={s.solution}>
        <div className={`${s.wrap} ${showSolution ? s.solGrid : ""}`}>
          {showSolution && (
            <div className={s.solCopy} data-reveal="">
              <Eyebrow>{t("solution_label")}</Eyebrow>
              {solution && <p className={s.text}>{solution}</p>}
              {features.length > 0 && (
                <>
                  <h2 className={s.h3}>{t("features_label")}</h2>
                  <ul className={s.checks}>
                    {features.map((f) => (
                      <li key={f}><Check />{f}</li>
                    ))}
                  </ul>
                </>
              )}
              {CASE_SERVICES[slug] && (
                <p className={s.text} data-pd-services="">
                  {c.related}{" "}
                  {CASE_SERVICES[slug].map((id, i) => (
                    <span key={id}>
                      {i > 0 && " · "}
                      <Link href={serviceHref(id)} className={s.factLink}>{sv(`${getService(id).msg}_title`)}</Link>
                    </span>
                  ))}
                </p>
              )}
              {results.length > 0 && (
                <>
                  <h2 className={s.h3}>{t("results_label")}</h2>
                  <ul className={s.results}>
                    {results.map((r) => (
                      <li key={r.label}><strong dir="auto">{r.value}</strong>{r.label}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          <aside className={s.info} data-reveal="">
            <h2 className={s.infoTitle}>{c.info}</h2>
            <dl>
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      {/* Next project */}
      {next && (
        <section className={s.nextSec}>
          <div className={s.wrap}>
            <Link href={`/portfolio/${next.slug}`} className={s.next} data-reveal="">
              {isRenderableProjectImage(next.image) && (
                <span className={s.nextShot}>
                  <Image src={next.image} alt="" fill sizes="280px" />
                </span>
              )}
              <span className={s.nextBody}>
                <span className={s.nextEyebrow}><span className={s.sq} aria-hidden="true" />{c.next}</span>
                <span className={s.nextTitle}>{next.title}</span>
                <span className={s.nextMeta}>
                  {next.sector && <span>{next.sector}</span>}
                  {badge(isClientProject(next))}
                </span>
              </span>
              <span className={s.nextArrow} aria-hidden="true"><Arrow /></span>
            </Link>
          </div>
        </section>
      )}

      {/* Closing CTA (same WhatsApp placement and project-named message as before) */}
      <section className={s.final}>
        <div className={s.wrap}>
          <div className={s.finalCard} data-reveal="">
            <div>
              <h2 className={s.finalTitle}>{t("cta_title").replace(/ ([?!:;])/g, " $1")}</h2>
              <p className={s.finalDesc}>{t("cta_desc")}</p>
            </div>
            <div className={s.finalCtas}>
              <Link href="/contact" className={s.btnBlue}>
                {t("cta_button")}
                <Arrow />
              </Link>
              <a className={s.btnLine} href={buildWhatsAppUrl(wa("prefill_case_study", { project: tr.title }))} target="_blank" rel="noopener noreferrer" data-wa-placement="case_study_cta">
                {ICON_WA}
                <span>{h("cta_wa")}</span>
                <span className={s.srOnly}>{t("new_tab")}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
