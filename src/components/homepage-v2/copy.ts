// Prototype copy for the homepage V2 (phase 1: hero + first scroll transition).
// Kept local to the prototype so the production message catalogues stay untouched.
export type HV2Locale = "fr" | "en" | "ar";

type Copy = {
  nav: { home: string; solutions: string; work: string; about: string; cta: string; menu: string };
  eyebrow: string;
  title: string[]; // last line: [before, highlighted]
  highlight: string;
  lead: string;
  primary: string;
  secondary: string;
  scroll: string;
  solEyebrow: string;
  solTitle: [string, string];
  solHighlight: string;
  services: [string, string][];
};

export const COPY: Record<HV2Locale, Copy> = {
  fr: {
    nav: { home: "Accueil", solutions: "Solutions", work: "Réalisations", about: "À propos", cta: "Parlons de votre projet", menu: "Ouvrir le menu" },
    eyebrow: "Agence web et digitale à Marrakech",
    title: ["Des solutions", "digitales qui", "font grandir", "votre"],
    highlight: "business.",
    lead: "Web, applications, IA et automatisation pour des entreprises plus performantes.",
    primary: "Démarrer un projet",
    secondary: "Diagnostic gratuit",
    scroll: "Scroller pour explorer",
    solEyebrow: "Nos solutions",
    solTitle: ["Tout ce qu’il vous faut", "pour passer"],
    solHighlight: "à l’échelle.",
    services: [["Web", "& Sites"], ["Applications", "sur mesure"], ["IA &", "Automatisation"], ["Data &", "Performance"]],
  },
  en: {
    nav: { home: "Home", solutions: "Solutions", work: "Work", about: "About", cta: "Let’s talk about your project", menu: "Open menu" },
    eyebrow: "Web & digital agency in Marrakech",
    title: ["Digital solutions", "that help", "your business", "keep"],
    highlight: "growing.",
    lead: "Web, apps, AI and automation for higher-performing companies.",
    primary: "Start a project",
    secondary: "Free website diagnosis",
    scroll: "Scroll to explore",
    solEyebrow: "Our solutions",
    solTitle: ["Everything you need", "to"],
    solHighlight: "scale up.",
    services: [["Web", "& Sites"], ["Custom", "applications"], ["AI &", "Automation"], ["Data &", "Performance"]],
  },
  ar: {
    nav: { home: "الرئيسية", solutions: "الحلول", work: "أعمالنا", about: "من نحن", cta: "لنتحدث عن مشروعك", menu: "فتح القائمة" },
    eyebrow: "وكالة ويب ورقمية في مراكش",
    title: ["حلول رقمية", "تساعد", "على نمو"],
    highlight: "أعمالك.",
    lead: "مواقع، تطبيقات، ذكاء اصطناعي وأتمتة لشركات أكثر أداءً.",
    primary: "ابدأ مشروعك",
    secondary: "تشخيص مجاني للموقع",
    scroll: "مرّر للاستكشاف",
    solEyebrow: "حلولنا",
    solTitle: ["كل ما تحتاجه", "للانتقال"],
    solHighlight: "إلى مستوى أكبر.",
    services: [["الويب", "والمواقع"], ["تطبيقات", "حسب الطلب"], ["الذكاء الاصطناعي", "والأتمتة"], ["البيانات", "والأداء"]],
  },
};
