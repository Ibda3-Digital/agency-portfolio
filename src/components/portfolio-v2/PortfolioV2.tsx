import { preconnect } from "react-dom";
import { getTranslations } from "next-intl/server";
import RevealController from "@/components/home-v2/RevealController";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import { getPortfolioProjects, type PortfolioCardProject } from "@/lib/dal";
import { isClientProject } from "@/lib/project-kind";
import ProjectCard, { type CardLabels } from "./ProjectCard";
import WorkFilter from "./WorkFilter";
import { PortfolioCinematicBottom, PortfolioCinematicTop } from "./PortfolioCinematic";
import s from "./portfolio.module.css";

const ROOT_ID = "portfolio-v2";

export default async function PortfolioV2({ locale }: { locale: string }) {
  preconnect("https://cdn.fontshare.com", { crossOrigin: "anonymous" });
  const t = await getTranslations({ locale, namespace: "Portfolio" });
  const h = await getTranslations({ locale, namespace: "HomeV2" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const rtl = locale === "ar";

  const projects = await getPortfolioProjects(locale);
  // Client work as classified in the admin (Project.kind); every other visible project is a concept.
  const clients = projects.filter(isClientProject);
  const concepts = projects.filter((p) => !isClientProject(p));

  const cardLabels: CardLabels = {
    client: h("tag_client"),
    concept: h("tag_concept"),
    caseStudy: t("view_case_study"),
    liveSite: t("live_site"),
    newTab: t("new_tab"),
  };

  const secLabel = (n: string, text: string) => (
    <span className={s.label}>
      <span dir="ltr" className={s.secNum}>({n})</span>
      <span>{text}</span>
    </span>
  );
  const list = (items: PortfolioCardProject[], isClient: boolean) => (
    <ul className={s.work}>
      {items.map((p, i) => (
        <li key={p.slug} data-reveal="">
          <ProjectCard project={p} isClient={isClient} labels={cardLabels} priority={isClient && i === 0} />
        </li>
      ))}
    </ul>
  );

  const clientSection = (
    <section className={`${s.sec} ${s.clients}`} id="clients" aria-labelledby="portfolio-clients-title">
      <div className={s.wrap}>
        <div className={`${s.grid12} ${s.secHead}`} data-reveal="">
          {secLabel("01", h("tag_client"))}
          <div className={s.hd}>
            <h2 className={s.disp} id="portfolio-clients-title">{t("sec_clients")}</h2>
            <p className={s.secIntro}>{h("work_intro", { count: clients.length })}</p>
          </div>
        </div>
        {list(clients, true)}
      </div>
    </section>
  );
  const conceptSection = (
    <section className={`${s.sec} ${s.concepts}`} id="concepts" aria-labelledby="portfolio-concepts-title">
      <div className={s.wrap}>
        <div className={`${s.grid12} ${s.secHead}`} data-reveal="">
          {secLabel("02", h("tag_concept"))}
          <div className={s.hd}>
            <h2 className={s.disp} id="portfolio-concepts-title">{t("sec_concepts")}</h2>
          </div>
        </div>
        <div className={s.note} data-reveal="">
          <span className={`${s.badge} ${s.badgeConcept}`}>{h("tag_concept")}</span>
          <p>{h("lab_note")}</p>
        </div>
        {list(concepts, false)}
      </div>
    </section>
  );

  return (
    <>
      {/* Portfolio V2 (design-references/portfolio-v2): hero, featured case study, gallery */}
      <PortfolioCinematicTop locale={locale} projects={projects} />

      <div id={ROOT_ID} dir={rtl ? "rtl" : "ltr"} className={`${s.root} ${alexandria.variable} ${tajawal.variable}`}>
        <RevealController rootId={ROOT_ID} hiddenClass={s.jsReveal} />

        <WorkFilter
          clients={clientSection}
          concepts={conceptSection}
          counts={{ clients: clients.length, concepts: concepts.length }}
          labels={{
            group: t("filter_label"),
            all: t("filter_all"),
            clients: t("filter_clients"),
            concepts: t("filter_concepts"),
            tagClient: h("tag_client"),
            tagConcept: h("tag_concept"),
            secClients: t("sec_clients"),
            secConcepts: t("sec_concepts"),
          }}
        />

      </div>

      {/* Savoir-faire and final CTA (replace the previous CTA band) */}
      <PortfolioCinematicBottom locale={locale} waPrefill={wa("prefill_message")} />
    </>
  );
}
