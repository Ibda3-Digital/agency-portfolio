/**
 * V2 notifications: only actionable events, each switchable in Settings › Notifications.
 * Older notification types map onto these events; anything else (status changes, assignments,
 * "converted") is no longer created. Pure mapping here; the gate reads the settings.
 */
import { prisma, hasPrisma } from "@/lib/prisma";
import { readSettings, type NotificationEvent } from "@/lib/app-settings";

export function eventFor(type: string, title = ""): NotificationEvent | null {
  switch (type) {
    case "NEW_LEAD": return "NEW_ENQUIRY";
    case "reply": case "MENTION": case "TASK_ASSIGNED": case "TASK_DUE": case "FOLLOW_UP": return "FOLLOW_UP";
    case "MEETING_SCHEDULED": case "MEETING_REASSIGNED": case "MEETING": return "MEETING";
    case "conversion": return /^Proposal accepted/i.test(title) ? "OFFER_ACCEPTED" : null;
    case "OFFER_ACCEPTED": return "OFFER_ACCEPTED";
    case "CONTRACT_SIGNED": return "CONTRACT_SIGNED";
    case "DEADLINE": return "DEADLINE";
    case "PAYMENT_OVERDUE": return "PAYMENT_OVERDUE";
    default: return null;
  }
}

/** Whether a notification of this type may be created now. Never for an archived contact. */
export async function notificationAllowed(type: string, title = "", link?: string | null): Promise<boolean> {
  const event = eventFor(type, title);
  if (!event) return false;
  // Settings that cannot be read fall back to the defaults (every actionable event on).
  let rows: { key: string; value: string }[] = [];
  try { rows = await prisma.appSetting.findMany({ where: { key: "notifications" }, select: { key: true, value: true } }); } catch { rows = []; }
  if (!readSettings(rows).notifications[event]) return false;
  const m = link?.match(/^\/admin\/prospecting\/([^/?#]+)/);
  if (m) {
    try {
      const p = await prisma.prospect.findUnique({ where: { id: m[1] }, select: { archivedAt: true } });
      if (p?.archivedAt) return false;
    } catch { /* unknown: allow */ }
  }
  return true;
}

/**
 * Time-based alerts, created when someone opens their notifications (there is no scheduler):
 * follow-ups due (contacts they own), meetings in the next 24 h, project deadlines within 3 days, and —
 * finance roles only — overdue invoices. Each alert is created once per record and date.
 */
export async function ensureDueNotifications(userId: string, finance: boolean, now: Date = new Date()): Promise<number> {
  if (!hasPrisma()) return 0;
  const endOfToday = new Date(now); endOfToday.setHours(23, 59, 59, 999);
  const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
  const in24h = new Date(now.getTime() + 86400000);
  const in3d = new Date(startOfToday.getTime() + 4 * 86400000);
  const dayKey = startOfToday.toISOString().slice(0, 10);
  const wanted: { type: string; title: string; body?: string; link: string }[] = [];

  const [followUps, meetings, projects, overdue] = await Promise.all([
    prisma.prospect.findMany({ where: { ownerUserId: userId, followUpDate: { lte: endOfToday }, status: { notIn: ["CONVERTI", "CLIENT", "LOST", "PERDU", "REFUSE"] } }, select: { id: true, name: true, nextStep: true }, take: 20 }),
    prisma.meeting.findMany({ where: { ownerId: userId, status: "SCHEDULED", startAt: { gte: now, lte: in24h } }, select: { id: true, title: true, startAt: true }, take: 10 }),
    prisma.clientProject.findMany({ where: { ownerUserId: userId, dueDate: { gte: startOfToday, lt: in3d }, status: { notIn: ["LIVE", "COMPLETED"] } }, select: { id: true, name: true, dueDate: true }, take: 10 }),
    finance
      ? prisma.invoice.findMany({ where: { OR: [{ status: "OVERDUE" }, { status: "SENT", dueDate: { lt: startOfToday } }] }, select: { id: true, invoiceNumber: true, clientName: true }, take: 20 })
      : Promise.resolve([] as { id: string; invoiceNumber: string; clientName: string }[]),
  ]);
  for (const p of followUps) wanted.push({ type: "FOLLOW_UP", title: `Follow up ${p.name}`, body: p.nextStep || undefined, link: `/admin/prospecting/${p.id}#fu-${dayKey}` });
  for (const m of meetings) wanted.push({ type: "MEETING", title: `Meeting soon: ${m.title}`, body: m.startAt.toISOString(), link: `/admin/meetings#m-${m.id}` });
  for (const p of projects) wanted.push({ type: "DEADLINE", title: `Deadline soon: ${p.name}`, body: p.dueDate?.toISOString().slice(0, 10), link: `/admin/pipeline#p-${p.id}` });
  for (const i of overdue) wanted.push({ type: "PAYMENT_OVERDUE", title: `Payment overdue: ${i.invoiceNumber}`, body: i.clientName, link: `/admin/invoices#i-${i.id}` });
  if (!wanted.length) return 0;

  const existing = await prisma.notification.findMany({ where: { userId, link: { in: wanted.map((w) => w.link) } }, select: { link: true } });
  const have = new Set(existing.map((e) => e.link));
  let created = 0;
  for (const w of wanted) {
    if (have.has(w.link)) continue;
    if (!(await notificationAllowed(w.type, w.title, w.link.replace(/#.*/, "")))) continue;
    await prisma.notification.create({ data: { userId, type: w.type, title: w.title, body: w.body ?? null, link: w.link } });
    created++;
  }
  return created;
}
