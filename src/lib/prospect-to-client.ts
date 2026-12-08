/**
 * V2: turning a won prospect into a client. Pure so it is unit-tested.
 * The legacy /api/admin/prospecting/convert route created a website enquiry (Lead) instead; it is kept
 * for compatibility but no longer offered, so the website enquiries inbox only holds real enquiries.
 */
export type ProspectForClient = {
  name: string; phone?: string | null; whatsappLink?: string | null; email?: string | null;
  website?: string | null; sector?: string | null; source?: string | null; instagram?: string | null;
};

const ACQUISITION: Record<string, string> = {
  MANUAL: "Prospecting", INSTAGRAM: "Instagram", WEBSITE: "Website", REFERRAL: "Referral", WALK_IN: "Walk-in",
  DISCOVERY_GOOGLE: "Prospecting (Google)", DISCOVERY_OSM: "Prospecting (map)", IMPORT: "Import",
};

const clean = (s?: string | null) => (s ?? "").trim();

/** WhatsApp number from a wa.me link, or the phone. */
export function whatsappFrom(p: Pick<ProspectForClient, "whatsappLink" | "phone">): string {
  const m = clean(p.whatsappLink).match(/wa\.me\/(\+?\d{6,15})/);
  return m ? m[1] : clean(p.phone);
}

/** Client fields prefilled from the prospect. Money fields are never set here. */
export function clientFromProspect(p: ProspectForClient) {
  const website = clean(p.website);
  return {
    companyName: clean(p.name),
    contactPerson: "",
    phone: clean(p.phone),
    whatsapp: whatsappFrom(p),
    email: clean(p.email) === "n/a" ? "" : clean(p.email),
    website,
    instagram: clean(p.instagram).replace(/^@/, ""),
    industry: clean(p.sector),
    acquisitionSource: ACQUISITION[clean(p.source)] ?? (clean(p.source) || "Prospecting"),
    status: "ACTIVE" as const,
  };
}
