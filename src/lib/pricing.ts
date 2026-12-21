/**
 * Public starting prices and indicative timelines (approved 2026-12-21). The fact blocks on service and sector
 * pages read from here; FAQ answers restate the same figures (tests/pricing.test.ts keeps them in sync).
 * Custom apps and AI automation are quoted on request; the website diagnosis is free.
 */
import type { DetailPageId } from "@/lib/services-catalog";

export type PriceLocale = "fr" | "en" | "ar";

export const OFFERS = {
  vitrine: { mad: 2500, days: [5, 10] },
  booking: { mad: 3500, days: [7, 14] },
  ecommerce: { mad: 5000, days: [10, 21] },
} as const;
export type OfferId = keyof typeof OFFERS;

/** Service page → its starting offer, or "quote" (sur devis). Pages not listed show no price. */
export const PAGE_OFFER: Partial<Record<DetailPageId, OfferId | "quote">> = {
  web: "vitrine",
  booking: "booking",
  ecommerce: "ecommerce",
  mobile: "quote",
  "ai-automation": "quote",
};

export const formatMad = (l: PriceLocale, n: number) =>
  l === "ar" ? `${n} درهم` : `${n.toLocaleString(l === "fr" ? "fr-FR" : "en-US")} MAD`;

const COPY = {
  fr: {
    title: "Tarifs",
    names: { vitrine: "Site vitrine", booking: "Site avec réservation en ligne", ecommerce: "Boutique e-commerce" },
    from: "À partir de",
    days: (a: number, b: number) => `${a} à ${b} jours`,
    delay: (d: string) => `délai indicatif : ${d}`,
    price: "Tarif",
    quote: "Sur devis",
    note: "Prix de départ : le tarif final dépend du périmètre du projet et les délais sont indicatifs. Nom de domaine, hébergement et fonctionnalités avancées non inclus.",
  },
  en: {
    title: "Pricing",
    names: { vitrine: "Business website", booking: "Website with online booking", ecommerce: "E-commerce store" },
    from: "From",
    days: (a: number, b: number) => `${a}–${b} days`,
    delay: (d: string) => `typically ${d}`,
    price: "Price",
    quote: "Quoted on request",
    note: "Starting prices: the final price depends on the project scope, and timelines are indicative. Domain name, hosting and advanced features are not included.",
  },
  ar: {
    title: "الأسعار",
    names: { vitrine: "موقع تعريفي", booking: "موقع مع حجز عبر الإنترنت", ecommerce: "متجر إلكتروني" },
    from: "ابتداءً من",
    // Arabic counted noun: أيام after 3–10, يوماً after 11 and more (agrees with the last number).
    days: (a: number, b: number) => `من ${a} إلى ${b} ${b <= 10 ? "أيام" : "يوماً"}`,
    delay: (d: string) => `مدة تقديرية: ${d}`,
    price: "السعر",
    quote: "حسب عرض السعر",
    note: "أسعار ابتدائية: يتوقف السعر النهائي على نطاق المشروع، والمدد المذكورة تقديرية. ولا تشمل هذه الأسعار اسم النطاق والاستضافة والوظائف المتقدمة.",
  },
} as const;

export const pricingCopy = (l: PriceLocale) => COPY[l];

/** One fact line for an offer: "À partir de 2 500 MAD · délai indicatif : 5 à 10 jours". */
export function offerLine(l: PriceLocale, id: OfferId): string {
  const c = COPY[l];
  const o = OFFERS[id];
  return `${c.from} ${formatMad(l, o.mad)} · ${c.delay(c.days(o.days[0], o.days[1]))}`;
}

/** Fact rows (label + value) for a service page, or none when the page has no public price. */
export function servicePriceFacts(l: PriceLocale, page: DetailPageId): { label: string; value: string }[] {
  const offer = PAGE_OFFER[page];
  if (!offer) return [];
  const c = COPY[l];
  return [{ label: c.price, value: offer === "quote" ? c.quote : offerLine(l, offer) }];
}

type Faq = { q: string; a: string };
/** Cost and timeline questions for service pages whose FAQ is otherwise generic (web and mobile carry their own). */
export const PRICE_FAQ: Record<PriceLocale, Partial<Record<DetailPageId, Faq[]>>> = {
  fr: {
    booking: [
      { q: "Combien coûte un site avec réservation en ligne ?", a: "À partir de 3 500 MAD. Le prix final dépend du périmètre (services, règles de réservation, langues) ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
      { q: "Quel est le délai de réalisation ?", a: "7 à 14 jours, à titre indicatif, selon le périmètre et la disponibilité de vos contenus." },
    ],
    ecommerce: [
      { q: "Combien coûte une boutique e-commerce ?", a: "À partir de 5 000 MAD. Le prix final dépend du périmètre (catalogue, paiement, livraison) ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
      { q: "Quel est le délai de réalisation ?", a: "10 à 21 jours, à titre indicatif, selon le périmètre et la disponibilité de vos contenus." },
    ],
    "ai-automation": [
      { q: "Combien coûte une automatisation ou une solution IA ?", a: "Sur devis : le prix dépend des tâches à automatiser et des outils à connecter. Le diagnostic gratuit permet de cadrer le besoin avant le devis." },
    ],
  },
  en: {
    booking: [
      { q: "How much does a website with online booking cost?", a: "From 3,500 MAD. The final price depends on the scope (services, booking rules, languages); domain name, hosting and advanced features are not included." },
      { q: "How long does it take?", a: "Typically 7–14 days, depending on the scope and when your content is ready." },
    ],
    ecommerce: [
      { q: "How much does an e-commerce store cost?", a: "From 5,000 MAD. The final price depends on the scope (catalogue, payment, delivery); domain name, hosting and advanced features are not included." },
      { q: "How long does it take?", a: "Typically 10–21 days, depending on the scope and when your content is ready." },
    ],
    "ai-automation": [
      { q: "How much does an automation or AI solution cost?", a: "Quoted on request: the price depends on the tasks to automate and the tools to connect. The free diagnosis frames the need before the quote." },
    ],
  },
  ar: {
    booking: [
      { q: "كم تبلغ تكلفة موقع مع حجز عبر الإنترنت؟", a: "ابتداءً من 3500 درهم. يتوقف السعر النهائي على نطاق المشروع (الخدمات وقواعد الحجز واللغات)، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
      { q: "ما مدة الإنجاز؟", a: "من 7 إلى 14 يوماً بشكل تقديري، حسب نطاق المشروع وجاهزية محتواك." },
    ],
    ecommerce: [
      { q: "كم تبلغ تكلفة متجر إلكتروني؟", a: "ابتداءً من 5000 درهم. يتوقف السعر النهائي على نطاق المشروع (المنتجات والدفع والتوصيل)، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
      { q: "ما مدة الإنجاز؟", a: "من 10 إلى 21 يوماً بشكل تقديري، حسب نطاق المشروع وجاهزية محتواك." },
    ],
    "ai-automation": [
      { q: "كم تبلغ تكلفة الأتمتة أو حلول الذكاء الاصطناعي؟", a: "حسب عرض السعر: يتوقف السعر على المهام المراد أتمتتها والأدوات المراد ربطها. ويساعد التشخيص المجاني على تحديد الحاجة قبل عرض السعر." },
    ],
  },
};
