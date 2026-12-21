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
  related: string;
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
    related: "Ce projet réunit deux de nos services :",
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
    related: "This project brings together two of our services:",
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
    related: "هذا المشروع يجمع خدمتين:",
  },
};

/** Sharper sources of the same real screenshot, where the repo has one (used by the hero and gallery). */
export const HIRES: Readonly<Record<string, { src: string; w: number; h: number }>> = {
  "dandana-cabaret": { src: "/portfolio-v2/dandana-1920.webp", w: 1920, h: 1200 },
};

/** Further distinct real screenshots per project (existing files in /public only). With one screenshot the
 * gallery shows it large; with 2+ it switches to the asymmetric layout. Dandana: captured from the live site
 * (dandanacabaret.com, 2026-12-21): reservation flow, drinks menu, dishes. */
export const EXTRA_SHOTS: Readonly<Record<string, readonly string[]>> = {
  "dandana-cabaret": ["/portfolio-v2/dandana-reserver-1920.webp", "/portfolio-v2/dandana-menu-1920.webp", "/portfolio-v2/dandana-nos-plats-1920.webp"],
};

/** SEO <title> per case study and locale, where it targets a search (the H1, card and project title stay the data's). */
export const SEO_TITLE: Readonly<Record<string, Record<PdLocale, string>>> = {
  "dandana-cabaret": {
    fr: "Dandana Cabaret — étude de cas : site et réservation d’un cabaret à Marrakech | Ibda3 Digital",
    en: "Dandana Cabaret case study: cabaret website and bookings in Marrakech | Ibda3 Digital",
    ar: "دراسة حالة Dandana Cabaret: موقع وحجوزات كباريه في مراكش | Ibda3 Digital",
  },
};

/** Service pages a case study links to in context (besides its own service in the information card). */
export const CASE_SERVICES: Readonly<Record<string, readonly ("web" | "booking")[]>> = {
  "dandana-cabaret": ["web", "booking"],
};
