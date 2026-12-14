/**
 * Pure helpers that remove money fields for team members without finance access.
 * Finance access itself is decided on the server by canSeeFinance() in src/lib/authz.ts.
 */

/** Fields a non-finance role may not set on a client project or a client. */
export const PROJECT_MONEY_FIELDS = ["budget", "amountPaid"] as const;
export const CLIENT_MONEY_FIELDS = ["contractValue"] as const;

/** Copy of `obj` with the listed keys set to null (present keys only). */
export function redactFields<T extends Record<string, unknown>>(obj: T, keys: readonly string[]): T {
  const out: Record<string, unknown> = { ...obj };
  for (const k of keys) if (k in out) out[k] = null;
  return out as T;
}

/** Copy of a write payload without the listed keys, so a non-finance role cannot change money values. */
export function stripFields<T extends Record<string, unknown>>(obj: T, keys: readonly string[]): T {
  const out: Record<string, unknown> = { ...obj };
  for (const k of keys) delete out[k];
  return out as T;
}

export const redactProject = <T extends Record<string, unknown>>(p: T): T => redactFields(p, PROJECT_MONEY_FIELDS);
export const redactClient = <T extends Record<string, unknown>>(c: T): T => redactFields(c, CLIENT_MONEY_FIELDS);

/** Executive summary without revenue figures and deal amounts. */
export function redactExecutive<T extends Record<string, unknown>>(body: T): T {
  const out: Record<string, unknown> = { ...body, totalRevenue: null, collectedRevenue: null };
  if (Array.isArray(body.recentWins)) out.recentWins = (body.recentWins as Record<string, unknown>[]).map((w) => ({ ...w, amount: null }));
  return out as T;
}

/** Business report without the money block, win amounts and per-person revenue. */
export function redactBusinessReport<T extends Record<string, unknown>>(body: T): T {
  const out: Record<string, unknown> = { ...body, money: null };
  if (Array.isArray(body.recentWins)) out.recentWins = (body.recentWins as Record<string, unknown>[]).map((w) => ({ ...w, amount: null }));
  for (const [k, v] of Object.entries(body)) {
    if (v && typeof v === "object" && !Array.isArray(v) && "revenue" in (v as object)) out[k] = { ...(v as object), revenue: null };
  }
  return out as T;
}
