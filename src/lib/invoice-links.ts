import { prisma } from "@/lib/prisma";
import { readSettings } from "@/lib/app-settings";

/**
 * V2 invoice ↔ client/project links. A project fixes the client (its own client wins); a client and
 * project that do not belong together are refused. Links are only ever set by a person: historical
 * invoices are never matched by name.
 */
export async function resolveInvoiceLinks(clientId: string | null, projectId: string | null): Promise<{ clientId: string | null; projectId: string | null } | { error: string }> {
  let cid = clientId;
  if (projectId) {
    const p = await prisma.clientProject.findUnique({ where: { id: projectId }, select: { clientId: true } });
    if (!p) return { error: "Unknown project" };
    if (cid && p.clientId && p.clientId !== cid) return { error: "That project belongs to another client" };
    cid = cid ?? p.clientId;
  }
  if (cid && !(await prisma.client.findUnique({ where: { id: cid }, select: { id: true } }))) return { error: "Unknown client" };
  return { clientId: cid, projectId };
}

export async function defaultVat(): Promise<number> {
  const rows = await prisma.appSetting.findMany({ where: { key: "money" }, select: { key: true, value: true } });
  return readSettings(rows).money.defaultVat;
}
