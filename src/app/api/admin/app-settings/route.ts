import { NextResponse } from "next/server";
import { requireTeam, canSeeFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { readSettings, settingsSchemas, DEFAULT_SETTINGS, type SettingsKey } from "@/lib/app-settings";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

/** GET: settings for any team member (no secrets in them). PUT { key, value }: owner and admins only, audited. */
export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ settings: DEFAULT_SETTINGS, canEdit: false });
  const rows = await prisma.appSetting.findMany({ select: { key: true, value: true } });
  return NextResponse.json({ settings: readSettings(rows), canEdit: await canSeeFinance(auth.session) });
}

export async function PUT(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!(await canSeeFinance(auth.session))) return NextResponse.json({ error: "Only the owner and admins can change settings" }, { status: 403 });
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const body = await req.json().catch(() => null) as { key?: string; value?: unknown } | null;
  const key = body?.key as SettingsKey | undefined;
  if (!key || !(key in settingsSchemas)) return NextResponse.json({ error: "Unknown setting" }, { status: 400 });
  const parsed = settingsSchemas[key].safeParse(body?.value);
  if (!parsed.success) return NextResponse.json({ error: "Invalid value" }, { status: 400 });
  const value = JSON.stringify(parsed.data);
  await prisma.appSetting.upsert({ where: { key }, create: { key, value, updatedByName: auth.session.fullName }, update: { value, updatedByName: auth.session.fullName } });
  await logAudit({ userId: auth.session.userId, userName: auth.session.fullName, action: "UPDATE_SETTINGS", entity: "AppSetting", entityId: key, details: `Updated ${key} settings` }).catch(() => {});
  return NextResponse.json({ ok: true, value: parsed.data });
}
