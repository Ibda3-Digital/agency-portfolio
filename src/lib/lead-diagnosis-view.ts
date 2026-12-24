import type { DiagnosisListItem } from "@/lib/website-diagnosis";

/**
 * What the lead page's V3 card shows for the stored automatic diagnosis (display only: never runs an analysis).
 * missing: the lead has no website_diagnoses row. historical: backfilled request from before automatic
 * diagnosis (never analysed). unverifiable: analysed but no score could be given.
 */
export type CardKind = "missing" | "historical" | "pending" | "failed" | "unverifiable" | "partial" | "complete";

export function cardKind(d: DiagnosisListItem | null): CardKind {
  if (!d) return "missing";
  if (d.status === "NOT_ANALYSED") return "historical";
  if (d.status === "QUEUED" || d.status === "RUNNING") return "pending";
  if (d.status === "FAILED") return "failed";
  if (d.score === null || d.quality === "unverifiable") return "unverifiable";
  return d.quality === "partial" ? "partial" : "complete";
}

/** Telegram delivery of the diagnosis alert, as stored (NONE = no alert expected, e.g. history). */
export const NOTIFY_KEYS = ["NONE", "PENDING", "SENDING", "SENT", "FAILED", "DISABLED"] as const;
export const notifyKey = (s: string) => `lv.notify_${(NOTIFY_KEYS as readonly string[]).includes(s) ? s : "NONE"}`;
