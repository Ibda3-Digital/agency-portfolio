/**
 * Telegram alert for a new website enquiry (contact form, project request, internal API). Same delivery
 * rules as the diagnosis alert: an atomic claim PENDING/FAILED → SENDING before each call, so concurrent
 * runners never both send; at most NOTIFY_MAX attempts; a SENDING claim left by a crash is retried by
 * maintenance recovery after LEAD_NOTIFY_STALE_MS. Only leads created by intake are PENDING; every other
 * lead (history, diagnosis requests with their own alert, admin-created) stays NONE and is never alerted.
 */
import { prisma } from "@/lib/prisma";
import { adminBase, postTelegram, telegramConfigured } from "@/lib/telegram";

type Db = typeof prisma;
const NOTIFY_MAX = 3;
export const LEAD_NOTIFY_STALE_MS = 5 * 60_000;
export const LEAD_ALERT_GRACE_MS = 15_000; // leave the after() send its chance first
export const LEAD_ALERT_WINDOW_MS = 24 * 3600_000; // recovery never sends an alert older than this
const log = (what: string, e: unknown) => console.error(`[lead-alert] ${what}:`, e instanceof Error ? e.name : typeof e);

/** The enquiry type as the visitor chose it, cleaned: no control characters, e-mails or long digit runs, 60 chars max. */
export function enquiryType(subject: string): string {
  const t = subject
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\S+@\S+/g, "…")
    .replace(/\+?\d[\d\s.-]{5,}\d/g, "…")
    .replace(/\s+/g, " ")
    .trim();
  return (t.length > 60 ? `${t.slice(0, 59)}…` : t) || "—";
}

/** Enquiry type and admin link only: never the visitor's name, email, phone or message. */
export function leadAlertText(r: { id: string; subject: string }): string {
  return ["Nouvelle demande (site web)", `Type : ${enquiryType(r.subject)}`, `Admin : ${adminBase()}/admin/leads/${r.id}`].join("\n");
}

export async function sendLeadAlert(id: string, db: Db = prisma, doFetch: typeof fetch = fetch, backoffMs = 1000): Promise<void> {
  try {
    if (!telegramConfigured()) {
      await db.lead.updateMany({ where: { id, notifyStatus: "PENDING" }, data: { notifyStatus: "DISABLED" } });
      return;
    }
    for (let i = 0; i < NOTIFY_MAX; i++) {
      const now = new Date();
      const claimed = await db.lead.updateMany({
        where: { id, notifyAttempts: { lt: NOTIFY_MAX }, OR: [{ notifyStatus: { in: ["PENDING", "FAILED"] } }, { notifyStatus: "SENDING", notifyClaimedAt: { lt: new Date(now.getTime() - LEAD_NOTIFY_STALE_MS) } }] },
        data: { notifyStatus: "SENDING", notifyClaimedAt: now, notifyAttempts: { increment: 1 } },
      });
      if (claimed.count !== 1) return;
      const row = await db.lead.findUnique({ where: { id }, select: { id: true, subject: true } });
      if (!row) return;
      const ok = await postTelegram(leadAlertText(row), doFetch);
      // Written only while our claim stands, so a slow send never overwrites a newer claim's result.
      await db.lead.updateMany({ where: { id, notifyStatus: "SENDING", notifyClaimedAt: now }, data: ok ? { notifyStatus: "SENT", notifiedAt: new Date() } : { notifyStatus: "FAILED" } });
      if (ok) return;
      if (i < NOTIFY_MAX - 1) await new Promise((r) => setTimeout(r, backoffMs * (i + 1)));
    }
  } catch (e) {
    log("alert not sent", e);
  }
}

/** Maintenance recovery: alerts whose after() never ran, failed or crashed, within the last 24 h. Never throws. */
export async function recoverLeadAlerts(db: Db, now: number, schedule: (task: () => Promise<unknown>) => void, limit = 3): Promise<void> {
  try {
    const rows = await db.lead.findMany({
      where: {
        notifyAttempts: { lt: NOTIFY_MAX },
        createdAt: { gte: new Date(now - LEAD_ALERT_WINDOW_MS) },
        OR: [
          { notifyStatus: { in: ["PENDING", "FAILED"] }, createdAt: { lt: new Date(now - LEAD_ALERT_GRACE_MS) } },
          { notifyStatus: "SENDING", notifyClaimedAt: { lt: new Date(now - LEAD_NOTIFY_STALE_MS) } },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
      select: { id: true },
    });
    for (const r of rows) schedule(() => sendLeadAlert(r.id, db));
  } catch (e) {
    log("recovery skipped", e);
  }
}
