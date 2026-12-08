/**
 * V2 settings kept in the `app_settings` table (one JSON value per key). Defaults apply until someone
 * saves a value, so nothing has to be seeded. Pure parsing lives here; reading/writing is in the API.
 */
import { z } from "zod";

export const NOTIFICATION_EVENTS = ["NEW_ENQUIRY", "FOLLOW_UP", "MEETING", "OFFER_ACCEPTED", "CONTRACT_SIGNED", "DEADLINE", "PAYMENT_OVERDUE"] as const;
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];
export const NOTIFICATION_LABELS: Record<NotificationEvent, [string, string]> = {
  NEW_ENQUIRY: ["New website request", "Nouvelle demande du site"],
  FOLLOW_UP: ["Follow-up due", "Relance à faire"],
  MEETING: ["Upcoming meeting", "Rendez-vous à venir"],
  OFFER_ACCEPTED: ["Offer accepted", "Offre acceptée"],
  CONTRACT_SIGNED: ["Contract signed", "Contrat signé"],
  DEADLINE: ["Project deadline approaching", "Échéance de projet proche"],
  PAYMENT_OVERDUE: ["Payment overdue", "Paiement en retard"],
};

export const settingsSchemas = {
  agency: z.object({
    name: z.string().max(120), address: z.string().max(300), phone: z.string().max(40), email: z.string().max(200),
    taxId: z.string().max(60), logoUrl: z.string().max(500),
  }),
  money: z.object({ currency: z.enum(["MAD", "EUR", "USD"]), defaultVat: z.number().min(0).max(100) }),
  notifications: z.object(Object.fromEntries(NOTIFICATION_EVENTS.map((e) => [e, z.boolean()])) as Record<NotificationEvent, z.ZodBoolean>),
} as const;
export type SettingsKey = keyof typeof settingsSchemas;
export type Settings = { [K in SettingsKey]: z.infer<(typeof settingsSchemas)[K]> };

export const DEFAULT_SETTINGS: Settings = {
  agency: { name: "Ibda3 Digital", address: "", phone: "", email: "", taxId: "", logoUrl: "/brand/os-logo-light.png" },
  money: { currency: "MAD", defaultVat: 20 },
  notifications: Object.fromEntries(NOTIFICATION_EVENTS.map((e) => [e, true])) as Record<NotificationEvent, boolean>,
};

/** Stored rows → full settings; a missing or unreadable value falls back to its default. */
export function readSettings(rows: { key: string; value: string }[]): Settings {
  const out: Settings = structuredClone(DEFAULT_SETTINGS);
  for (const row of rows) {
    if (!(row.key in settingsSchemas)) continue;
    const key = row.key as SettingsKey;
    try {
      const parsed = settingsSchemas[key].safeParse({ ...DEFAULT_SETTINGS[key], ...JSON.parse(row.value) });
      if (parsed.success) (out as Record<SettingsKey, unknown>)[key] = parsed.data;
    } catch { /* keep the default */ }
  }
  return out;
}

/** Who may change a section: agency and money details are owner/admin, notifications too. */
export const FINANCE_KEYS: readonly SettingsKey[] = ["agency", "money", "notifications"];
