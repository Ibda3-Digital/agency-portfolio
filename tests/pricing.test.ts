/** AEO/GEO Phase 1: public starting prices stay consistent everywhere they are written; schema and hours facts. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OFFERS, PAGE_OFFER, PRICE_FAQ, offerLine, servicePriceFacts } from "../src/lib/pricing";
import { SD } from "../src/components/service-detail-v2/service-detail-copy";
import { SX } from "../src/components/sector-v2/sector-copy";
import { ABOUT } from "../src/components/about-v2/about-copy";
import { breadcrumbJsonLd } from "../src/lib/json-ld";

const LOCALES = ["fr", "en", "ar"] as const;
const msgs = Object.fromEntries(LOCALES.map((l) => [l, JSON.parse(readFileSync(`src/messages/${l}.json`, "utf8"))]));
const all = (o: unknown): string[] => (typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(all) : []);
const norm = (s: string) => s.replace(/[\s\u202f\u00a0,]/g, "");
const APPROVED = new Set(Object.values(OFFERS).map((o) => String(o.mad)));

test("approved figures: 2,500 / 3,500 / 5,000 MAD; 5–10, 7–14, 10–21 days; apps and AI on quote", () => {
  assert.deepEqual(OFFERS, { vitrine: { mad: 2500, days: [5, 10] }, booking: { mad: 3500, days: [7, 14] }, ecommerce: { mad: 5000, days: [10, 21] } });
  assert.equal(PAGE_OFFER.mobile, "quote");
  assert.equal(PAGE_OFFER["ai-automation"], "quote");
  assert.equal(norm(offerLine("fr", "vitrine")), norm("À partir de 2 500 MAD · délai indicatif : 5 à 10 jours"));
  assert.deepEqual(servicePriceFacts("en", "seo"), []);
});

test("every price written in FAQs and copy is an approved starting price, with the scope note", () => {
  for (const l of LOCALES) {
    const texts = [
      msgs[l].Services.faq1_a, msgs[l].Assistant.pricing_reply,
      ...SD[l].commercial.web!.faq.map((f) => f.a), ...SD[l].commercial.mobile!.faq.map((f) => f.a),
      ...Object.values(PRICE_FAQ[l]).flat().map((f) => f!.a),
      ...Object.values(SX[l]).flatMap((p) => p.faq.map((f) => f.a)),
    ];
    for (const t of texts) {
      for (const m of norm(t).matchAll(/(\d+)(MAD|درهم)/g)) assert.ok(APPROVED.has(m[1]), `${l}: ${m[0]} in ${t}`);
      if (/MAD|درهم/.test(t)) assert.match(t, /hébergement|hosting|الاستضافة/, `${l}: scope note in ${t}`);
    }
  }
});

test("business schema: no geo coordinates, Marrakech service areas kept, founder linked; hours shown", () => {
  const layout = readFileSync("src/app/[locale]/layout.tsx", "utf8");
  assert.doesNotMatch(layout, /GeoCoordinates|latitude|longitude/);
  assert.match(layout, /name: "Marrakech"/);
  assert.match(layout, /founder: \{ "@id": FOUNDER_ID \}/);
  assert.equal(msgs.fr.Contact.info_hours, "Lundi – vendredi : 09:00 – 18:00");
  assert.match(readFileSync("src/components/Footer.tsx", "utf8"), /info_hours/);
});

test("founder: name, role and work description only; no academic or experience claims", () => {
  for (const l of LOCALES) {
    const f = ABOUT[l].founder;
    assert.equal(f.name, "Ayoub Khyat");
    assert.doesNotMatch(JSON.stringify(f), /\b\d+\b|\bans\b|years|سنوات|expert|licence|bachelor|degree|diplôme|diploma|إجازة|شهادة/i, `${l}: no credentials or experience claims`);
  }
});

test("Person schema carries no credential", () => {
  assert.doesNotMatch(readFileSync("src/app/[locale]/about/page.tsx", "utf8"), /hasCredential|EducationalOccupationalCredential/);
});

test("breadcrumb JSON-LD lists localized absolute URLs in order", () => {
  const b = breadcrumbJsonLd("ar", [["الرئيسية", ""], ["x", "/diagnostic-gratuit"]]);
  assert.equal(b["@type"], "BreadcrumbList");
  assert.deepEqual(b.itemListElement.map((i) => [i.position, i.item]), [[1, "https://www.ibda3digital.com/ar"], [2, "https://www.ibda3digital.com/ar/diagnostic-gratuit"]]);
});

test("wording: Arabic counted noun agrees (أيام ≤ 10, يوماً above); English timelines say 'Typically'", () => {
  assert.match(offerLine("ar", "vitrine"), /من 5 إلى 10 أيام/);
  assert.match(offerLine("ar", "booking"), /من 7 إلى 14 يوماً/);
  assert.match(offerLine("en", "vitrine"), /typically 5–10 days/);
  assert.match(msgs.en.Services.faq2_a, /^Typically 5–10 days/);
  for (const t of [...all(msgs.ar), ...Object.values(SX.ar).flatMap((p) => p.faq.map((f) => f.a))]) assert.doesNotMatch(t, /إلى (\d|10) يوماً/, t);
});

test("without a database the static list mirrors production's listed projects (9, Dandana and Luxury Copro included)", async () => {
  const { FALLBACK_SLUGS } = await import("../src/lib/fallback-projects");
  assert.deepEqual([...FALLBACK_SLUGS].sort(), ["asrar-lalla", "aylani-parfums", "dandana-cabaret", "goudoukh", "hammam-nour", "luxury-copro", "tannour", "terrene", "victory-path"]);
});
