import { db } from "./db";

/** Invoices still owed: sent or marked overdue (drafts and cancelled ones are not owed). */
export const OWED_INVOICE_STATUSES = ["SENT", "OVERDUE"] as const;

/** An owed invoice whose due date is before today counts as overdue, whatever its stored status. */
export function isOverdue(inv: { status: string; dueDate: Date | null }, startOfToday: Date): boolean {
  return inv.status === "OVERDUE" || (inv.status === "SENT" && !!inv.dueDate && inv.dueDate < startOfToday);
}

/**
 * Extra Today panels for V2 (read-only): upcoming meetings (today and tomorrow), proposals and
 * contracts waiting on the client, my open tasks due by today, and — only when `finance` is true —
 * money received this month and invoices still owed. Money is never computed for other roles.
 */
export async function getTodayExtras(userId: string, finance: boolean, now: Date = new Date()) {
  const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
  const endOfTomorrow = new Date(startOfToday); endOfTomorrow.setDate(endOfTomorrow.getDate() + 2); endOfTomorrow.setMilliseconds(-1);
  const endOfToday = new Date(startOfToday); endOfToday.setDate(endOfToday.getDate() + 1); endOfToday.setMilliseconds(-1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [meetings, proposals, contracts, tasks] = await Promise.all([
    db().meeting.findMany({
      where: { status: "SCHEDULED", startAt: { gte: startOfToday, lte: endOfTomorrow } },
      orderBy: { startAt: "asc" }, take: 8,
      select: { id: true, title: true, type: true, startAt: true, client: { select: { id: true, companyName: true } }, prospect: { select: { id: true, name: true } } },
    }),
    db().proposal.findMany({
      where: { status: "SENT" }, orderBy: { sentAt: { sort: "asc", nulls: "last" } }, take: 6,
      select: { id: true, amount: true, currency: true, sentAt: true, packageName: true, prospect: { select: { id: true, name: true } }, client: { select: { id: true, companyName: true } } },
    }),
    db().contract.findMany({
      where: { status: "PENDING_SIGNATURE" }, orderBy: { updatedAt: "asc" }, take: 6,
      select: { id: true, title: true, amount: true, currency: true, updatedAt: true, client: { select: { id: true, companyName: true } }, prospect: { select: { id: true, name: true } } },
    }),
    db().task.findMany({
      where: { ownerId: userId, status: { not: "DONE" }, dueDate: { lte: endOfToday } },
      orderBy: { dueDate: "asc" }, take: 8,
      select: { id: true, title: true, dueDate: true, status: true, parentLabel: true },
    }),
  ]);

  let money: null | {
    receivedThisMonth: number; receivedCount: number; owed: number; overdue: number;
    overdueList: { id: string; invoiceNumber: string; clientName: string; total: number; currency: string; dueDate: Date | null }[];
  } = null;
  if (finance) {
    const [paid, owed] = await Promise.all([
      db().invoice.findMany({ where: { status: "PAID", paidAt: { gte: monthStart } }, select: { total: true } }),
      db().invoice.findMany({ where: { status: { in: [...OWED_INVOICE_STATUSES] } }, orderBy: { dueDate: { sort: "asc", nulls: "last" } }, select: { id: true, invoiceNumber: true, clientName: true, total: true, currency: true, status: true, dueDate: true } }),
    ]);
    const overdueRows = owed.filter((i) => isOverdue(i, startOfToday));
    money = {
      receivedThisMonth: paid.reduce((s, i) => s + i.total, 0), receivedCount: paid.length,
      owed: owed.reduce((s, i) => s + i.total, 0), overdue: overdueRows.reduce((s, i) => s + i.total, 0),
      overdueList: overdueRows.slice(0, 4).map(({ id, invoiceNumber, clientName, total, currency, dueDate }) => ({ id, invoiceNumber, clientName, total, currency, dueDate })),
    };
  }
  return { meetings, proposals, contracts, tasks, money };
}

export type TodayExtras = Awaited<ReturnType<typeof getTodayExtras>>;
