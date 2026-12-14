import { preconnect } from "react-dom";
import { getTranslations } from "next-intl/server";
import { getPortfolioProjects } from "@/lib/dal";
import { isClientProject } from "@/lib/project-kind";
import { PortfolioCinematicBottom, PortfolioCinematicTop } from "./PortfolioCinematic";
import type { GalleryItem } from "./PortfolioGallery";

// Portfolio V2 (design-references/portfolio-v2). The previous catalogue (WorkFilter + ProjectCard)
// is merged into the single gallery; those files are kept for rollback.
export default async function PortfolioV2({ locale }: { locale: string }) {
  preconnect("https://cdn.fontshare.com", { crossOrigin: "anonymous" });
  const t = await getTranslations({ locale, namespace: "Portfolio" });
  const h = await getTranslations({ locale, namespace: "HomeV2" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });

  const projects = await getPortfolioProjects(locale);
  // Client work as classified in the admin (Project.kind) first, then concepts, each in admin order.
  const toItem = (p: (typeof projects)[number]): GalleryItem => ({
    slug: p.slug,
    title: p.title,
    image: p.image,
    sector: p.sector,
    url: p.url,
    isClient: isClientProject(p),
  });
  const items = [...projects.filter(isClientProject), ...projects.filter((p) => !isClientProject(p))].map(toItem);

  return (
    <>
      <PortfolioCinematicTop
        locale={locale}
        items={items}
        labels={{
          group: t("filter_label"),
          all: t("filter_all"),
          clients: t("filter_clients"),
          concepts: t("filter_concepts"),
          tagClient: h("tag_client"),
          tagConcept: h("tag_concept"),
          caseStudy: t("view_case_study"),
          liveSite: t("live_site"),
          newTab: t("new_tab"),
          conceptNote: h("lab_note"),
        }}
      />
      <PortfolioCinematicBottom locale={locale} waPrefill={wa("prefill_message")} />
    </>
  );
}
