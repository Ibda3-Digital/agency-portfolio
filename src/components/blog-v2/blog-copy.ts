// Blog V2 — page copy (design-references/blog-v2). Article content, categories and dates come from the blog data.
export type BlogLocale = "fr" | "en" | "ar";
export type BlogCopy = {
  eyebrow: string;
  h1: [string, string];
  lead: string;
  filters: string;
  all: string;
  search: string;
  searchLabel: string;
  featured: string;
  latest: string;
  results: string;
  none: string;
  reset: string;
};

export const BLOG: Record<BlogLocale, BlogCopy> = {
  fr: {
    eyebrow: "Le blog",
    h1: ["Insights, conseils et retours d’expérience", "digitaux."],
    lead: "Stratégie, web, e-commerce, SEO et croissance : des idées concrètes pour développer votre activité.",
    filters: "Catégories d’articles",
    all: "Tous les articles",
    search: "Rechercher un article…",
    searchLabel: "Rechercher dans le blog",
    featured: "À la une",
    latest: "Derniers articles",
    results: "Résultats",
    none: "Aucun article ne correspond à votre recherche.",
    reset: "Réinitialiser",
  },
  en: {
    eyebrow: "The blog",
    h1: ["Insights, advice and hands-on", "digital experience."],
    lead: "Strategy, web, e-commerce, SEO and growth: practical ideas to help your business grow.",
    filters: "Article categories",
    all: "All articles",
    search: "Search articles…",
    searchLabel: "Search the blog",
    featured: "Featured",
    latest: "Latest articles",
    results: "Results",
    none: "No article matches your search.",
    reset: "Reset",
  },
  ar: {
    eyebrow: "المدونة",
    h1: ["رؤى ونصائح وخبرات", "رقمية."],
    lead: "الاستراتيجية والويب والتجارة الإلكترونية وتحسين محركات البحث والنمو: أفكار عملية لتطوير نشاطك.",
    filters: "تصنيفات المقالات",
    all: "كل المقالات",
    search: "ابحث عن مقال…",
    searchLabel: "البحث في المدونة",
    featured: "مقال مميّز",
    latest: "أحدث المقالات",
    results: "النتائج",
    none: "لا يوجد مقال يطابق بحثك.",
    reset: "إعادة الضبط",
  },
};
