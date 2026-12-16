// Project Detail V2 (design-references/project-detail-v2) — interface labels only. Every project fact
// (title, description, sector, challenge, solution, steps, features, technologies, URL, image) comes from
// the project data; the CaseStudy / HomeV2 messages keep their existing labels.
export type PdLocale = "fr" | "en" | "ar";

export const PD: Record<PdLocale, {
  eyebrow: string;
  breadcrumb: string;
  viewShots: string;
  overview: string;
  gallery: string;
  info: string;
  type: string;
  service: string;
  next: string;
}> = {
  fr: {
    eyebrow: "Projet",
    breadcrumb: "Fil d'Ariane",
    viewShots: "Voir les captures",
    overview: "Aperçu du projet",
    gallery: "Captures du projet",
    info: "Informations du projet",
    type: "Type",
    service: "Service",
    next: "Projet suivant",
  },
  en: {
    eyebrow: "Project",
    breadcrumb: "Breadcrumb",
    viewShots: "View screenshots",
    overview: "Project overview",
    gallery: "Project screenshots",
    info: "Project information",
    type: "Type",
    service: "Service",
    next: "Next project",
  },
  ar: {
    eyebrow: "مشروع",
    breadcrumb: "مسار التنقل",
    viewShots: "عرض اللقطات",
    overview: "نظرة على المشروع",
    gallery: "لقطات المشروع",
    info: "معلومات المشروع",
    type: "النوع",
    service: "الخدمة",
    next: "المشروع التالي",
  },
};

/** Sharper sources of the same real screenshot, where the repo has one (used by the hero and gallery). */
export const HIRES: Readonly<Record<string, { src: string; w: number; h: number }>> = {
  "dandana-cabaret": { src: "/portfolio-v2/dandana-1920.webp", w: 1920, h: 1200 },
};

/** Further distinct real screenshots per project (existing files in /public only). None in the repo yet:
 * with one screenshot the gallery shows it large; with 2+ it switches to the asymmetric layout. */
export const EXTRA_SHOTS: Readonly<Record<string, readonly string[]>> = {};
