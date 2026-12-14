import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

/** Neon needs its serverless driver; any other Postgres (the VPS) uses the standard pg driver. */
export function isNeonUrl(url: string): boolean {
  try {
    return new URL(url).hostname.endsWith(".neon.tech");
  } catch {
    return false;
  }
}

let _prisma: PrismaClient | null | undefined;

const PROSPECT_LIST_OPS = new Set(["findMany", "findFirst", "findFirstOrThrow", "count", "groupBy", "aggregate", "updateMany"]);

/**
 * Archived prospects (V2) stay in the database but leave active Sales: every list, count, statistic,
 * reminder and bulk update on prospects ignores them unless the query names `archivedAt` itself
 * (the Archive page and restore do). Lookups by id (findUnique) still find them.
 */
export function scopeActiveProspects(operation: string, args: Record<string, unknown> | undefined): Record<string, unknown> {
  const a = { ...(args ?? {}) };
  if (!PROSPECT_LIST_OPS.has(operation)) return a;
  const where = (a.where ?? {}) as Record<string, unknown>;
  if (JSON.stringify(where).includes('"archivedAt"')) return a;
  a.where = { AND: [where, { archivedAt: null }] };
  return a;
}

function withActiveProspects(client: PrismaClient): PrismaClient {
  return client.$extends({
    query: {
      prospect: {
        $allOperations({ operation, args, query }) {
          return query(scopeActiveProspects(operation, args as Record<string, unknown>) as typeof args);
        },
      },
    },
  }) as unknown as PrismaClient;
}

function getClient(): PrismaClient | null {
  if (_prisma !== undefined) return _prisma;

  const url = process.env.DATABASE_URL;
  if (!url || url.startsWith("file:")) {
    _prisma = null;
    return null;
  }
  try {
    const adapter = isNeonUrl(url)
      ? new PrismaNeon({ connectionString: url })
      : new PrismaPg({ connectionString: url });
    _prisma = withActiveProspects(new PrismaClient({ adapter }));
    return _prisma;
  } catch (e) {
    console.error("[prisma] Failed:", e);
    _prisma = null;
    return null;
  }
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    if (!client) return undefined;
    return (client as unknown as Record<string | symbol, unknown>)[prop];
  },
});

/** Add to a prospect `where` to include archived records too (duplicate checks, the Archive). */
export const ANY_ARCHIVE_STATE = { OR: [{ archivedAt: null }, { archivedAt: { not: null } }] };

export function hasPrisma(): boolean {
  return getClient() !== null;
}
