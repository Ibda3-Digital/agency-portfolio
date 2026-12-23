import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { applyRetentionTx } from "@/lib/ai-workforce/retention";
import { recoverStale } from "@/lib/website-diagnosis-job";

/**
 * Scheduled maintenance (GitHub Actions every 15 min → /api/cron/maintenance): recovery of stalled diagnosis jobs,
 * alerts and performance runs, and the 90-day retention once per UTC day. Every job keeps its own atomic claim,
 * so overlapping calls never run anything twice. Work is awaited inline (not after()), so it all fits maxDuration.
 */

/** HTTPS only: the scheme the client used, as the platform reports it (Vercel and most proxies set x-forwarded-proto). */
export function isHttps(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? new URL(req.url).protocol.replace(":", "");
  return proto === "https";
}

const RETENTION_LOCK = 482_017; // pg advisory lock id, distinct from the budget lock
export const RETENTION_ACTION = "RETENTION_RUN";

export type RetentionRun = { ran: true; day: string; counts: Record<string, number> } | { ran: false; day: string; reason: "locked" | "done_today" | "error" };

/**
 * Once per UTC day, all or nothing: lock, check today's marker, clear, write the marker (audit_logs) in one
 * transaction. A crash rolls everything back and the next call retries; a second caller skips.
 */
export async function runDailyRetention(db: PrismaClient = prisma, now = new Date()): Promise<RetentionRun> {
  const day = now.toISOString().slice(0, 10);
  try {
    return await db.$transaction(async (tx) => {
      const [lock] = await tx.$queryRaw<{ ok: boolean }[]>`SELECT pg_try_advisory_xact_lock(${RETENTION_LOCK}::int) AS ok`;
      if (!lock?.ok) return { ran: false, day, reason: "locked" } as const;
      if (await tx.auditLog.findFirst({ where: { action: RETENTION_ACTION, entityId: day }, select: { id: true } })) return { ran: false, day, reason: "done_today" } as const;
      const counts = await applyRetentionTx(tx, now);
      await tx.auditLog.create({ data: { userId: "system", userName: "Maintenance", action: RETENTION_ACTION, entity: "maintenance", entityId: day, details: JSON.stringify(counts) } });
      return { ran: true, day, counts } as const;
    }, { timeout: 20_000, maxWait: 5_000 });
  } catch (e) {
    console.error("[maintenance] retention not run:", e instanceof Error ? e.message.slice(0, 200) : "error");
    return { ran: false, day, reason: "error" };
  }
}

export async function runMaintenance(db: PrismaClient = prisma, now = new Date(), retention = runDailyRetention) {
  const tasks: Promise<unknown>[] = [];
  const [ret] = await Promise.all([retention(db, now), recoverStale(db, 3, (t) => void tasks.push(t()))]);
  await Promise.allSettled(tasks);
  return { retention: ret, recovered: tasks.length };
}
