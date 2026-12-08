/**
 * V2 Sales: seven simple stages shown on the board and in Contacts. A DISPLAY layer over the stored
 * `Prospect.status`: existing statuses and their history are kept as they are, and each stored status
 * belongs to exactly one stage. Moving a card writes the stage's `writeStatus`.
 * Pure and framework-free so the mapping is unit-tested.
 */
export type SalesStageKey = "NEW" | "CONTACTED" | "REPLIED" | "OFFER_SENT" | "DISCUSSING" | "ACCEPTED" | "NOT_INTERESTED";

export type SalesStage = { key: SalesStageKey; en: string; fr: string; statuses: readonly string[]; writeStatus: string };

export const SALES_STAGES: readonly SalesStage[] = [
  // PAS_DE_WHATSAPP ("no WhatsApp found") is still a contact not reached yet: another channel may work.
  { key: "NEW",            en: "New",            fr: "Nouveau",         statuses: ["A_ENVOYER", "PAS_DE_WHATSAPP"], writeStatus: "A_ENVOYER" },
  { key: "CONTACTED",      en: "Contacted",      fr: "Contacté",        statuses: ["ENVOYE"],                      writeStatus: "ENVOYE" },
  { key: "REPLIED",        en: "Replied",        fr: "A répondu",       statuses: ["REPONDU"],                     writeStatus: "REPONDU" },
  { key: "OFFER_SENT",     en: "Offer sent",     fr: "Offre envoyée",   statuses: ["PROPOSAL_SENT"],               writeStatus: "PROPOSAL_SENT" },
  { key: "DISCUSSING",     en: "Discussing",     fr: "En discussion",   statuses: ["MEETING", "NEGOTIATION"],      writeStatus: "NEGOTIATION" },
  { key: "ACCEPTED",       en: "Accepted",       fr: "Accepté",         statuses: ["CONVERTI", "CLIENT"],          writeStatus: "CONVERTI" },
  { key: "NOT_INTERESTED", en: "Not interested", fr: "Pas intéressé",   statuses: ["LOST", "PERDU", "REFUSE"],     writeStatus: "LOST" },
];

export function salesStageOf(status: string | null | undefined): SalesStage {
  return SALES_STAGES.find((s) => s.statuses.includes(status ?? "")) ?? SALES_STAGES[0];
}

export function salesStageByKey(key: string): SalesStage | null {
  return SALES_STAGES.find((s) => s.key === key) ?? null;
}

/** Moving to Contacted says a message went out: the UI must get the user's confirmation first. */
export function stageNeedsSendConfirmation(to: SalesStageKey): boolean {
  return to === "CONTACTED";
}

/** Where a contact came from. INSTAGRAM_ADS links to an ad campaign. Older values stay readable. */
export const SALES_SOURCES = ["MANUAL", "INSTAGRAM", "INSTAGRAM_ADS", "WEBSITE", "REFERRAL", "WALK_IN", "DISCOVERY_GOOGLE", "DISCOVERY_OSM", "IMPORT"] as const;
export type SalesSource = (typeof SALES_SOURCES)[number];
export const SOURCE_LABELS: Record<SalesSource, { en: string; fr: string }> = {
  MANUAL: { en: "Added by hand", fr: "Ajouté à la main" },
  INSTAGRAM: { en: "Instagram", fr: "Instagram" },
  INSTAGRAM_ADS: { en: "Instagram ads", fr: "Publicité Instagram" },
  WEBSITE: { en: "Website", fr: "Site web" },
  REFERRAL: { en: "Referral", fr: "Recommandation" },
  WALK_IN: { en: "Walk-in", fr: "Visite" },
  DISCOVERY_GOOGLE: { en: "Business search (Google)", fr: "Recherche (Google)" },
  DISCOVERY_OSM: { en: "Business search (map)", fr: "Recherche (carte)" },
  IMPORT: { en: "Import", fr: "Import" },
};
/** Sources a person picks when adding a contact. */
export const PICKABLE_SOURCES: readonly SalesSource[] = ["INSTAGRAM", "INSTAGRAM_ADS", "WEBSITE", "REFERRAL", "WALK_IN", "MANUAL"];

export function sourceLabel(source: string | null | undefined, lang: "en" | "fr" = "en"): string {
  const l = SOURCE_LABELS[(source ?? "MANUAL") as SalesSource];
  return l ? l[lang] : (source ?? "—");
}
