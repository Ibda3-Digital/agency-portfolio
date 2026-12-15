// Blog V2 — page copy (design-references/blog-v2). Article content, categories and dates come from the blog data.
import type { BlogPost } from "@/lib/blog";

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

// Covers: crops of existing renders, used only when an article has no image of its own (listing + article).
const COVER_BY_SLUG: Record<string, string> = {
  "pourquoi-site-web-2026": "site-web",
  "seo-visible-google-marrakech": "seo",
  "ecommerce-maroc-opportunites": "ecommerce",
};
const FALLBACK = ["site-web", "ecommerce", "seo"];
export type PostCover = { src: string; avif?: [string, string]; webp?: [string, string] };

export function postCover(post: Pick<BlogPost, "slug" | "image">, i = 0): PostCover {
  if (post.image) return { src: post.image };
  const k = COVER_BY_SLUG[post.slug] ?? FALLBACK[i % FALLBACK.length];
  const base = `/blog-v2/cover-${k}`;
  return { src: `${base}-1200.webp`, avif: [`${base}-640.avif`, `${base}-1200.avif`], webp: [`${base}-640.webp`, `${base}-1200.webp`] };
}

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-MA" };
/** "12 oct. 2026" style date with Latin digits; the raw value when it isn't a date. */
export function dateLabel(date: string, locale: string) {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat(DATE_LOCALE[locale] ?? "fr-FR", { day: "numeric", month: "short", year: "numeric", numberingSystem: "latn", timeZone: "UTC" }).format(d);
}
