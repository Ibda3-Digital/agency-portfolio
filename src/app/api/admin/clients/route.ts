import { NextResponse } from "next/server";
import { redactClient, stripFields, CLIENT_MONEY_FIELDS } from "@/lib/finance-access";
import { requireTeam, canSeeFinance } from "@/lib/authz";
import { z } from "zod";
import { prisma, hasPrisma } from "@/lib/prisma";

const STATUSES = ["ACTIVE", "PAUSED", "ARCHIVED"] as const;

const createSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  contactPerson: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  whatsapp: z.string().optional().default(""),
  email: z.string().optional().default(""),
  website: z.string().optional().default(""),
  instagram: z.string().max(100).optional().default("").transform((v) => v.trim().replace(/^@/, "")),
  industry: z.string().optional().default(""),
  contractValue: z.number().nonnegative().optional().default(0),
  acquisitionSource: z.string().optional().default(""),
  status: z.enum(STATUSES).optional().default("ACTIVE"),
  accountManagerId: z.string().nullable().optional(),
  prospectId: z.string().nullable().optional(),
});

export async function GET(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const ownerId = searchParams.get("ownerId");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = {};
  if (status && STATUSES.includes(status as typeof STATUSES[number])) where.status = status;
  if (ownerId) where.accountManagerId = ownerId;
  if (q) {
    where.OR = [
      { companyName:   { contains: q, mode: "insensitive" } },
      { contactPerson: { contains: q, mode: "insensitive" } },
      { email:         { contains: q, mode: "insensitive" } },
      { phone:         { contains: q } },
      { industry:      { contains: q, mode: "insensitive" } },
    ];
  }

  const clients = await prisma.client.findMany({
    where,
    include: {
      accountManager: { select: { id: true, fullName: true, avatarInitials: true } },
      _count: { select: { projects: true, proposals: true, notes: true } },
      // V2 list: open projects by name, and the Instagram handle of the prospect the client came from.
      projects: { where: { status: { notIn: ["LIVE", "COMPLETED"] } }, select: { id: true, name: true }, orderBy: { updatedAt: "desc" }, take: 5 },
      prospect: { select: { instagram: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (!(await canSeeFinance(auth.session))) return NextResponse.json(clients.map((c) => redactClient(c)));
  return NextResponse.json(clients);
}

export async function POST(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  const { session } = auth;
  if (!hasPrisma()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    const msgs = Object.entries(flat.fieldErrors).map(([k, v]) => `${k}: ${(v as string[]).join(", ")}`);
    return NextResponse.json({ error: msgs.join("; ") || "Invalid input" }, { status: 400 });
  }
  const data = (await canSeeFinance(session)) ? parsed.data : stripFields(parsed.data, CLIENT_MONEY_FIELDS);

  const client = await prisma.client.create({
    data: {
      ...data,
      accountManagerId: data.accountManagerId || null,
      prospectId: data.prospectId || null,
    },
  });

  await prisma.clientActivity.create({
    data: {
      clientId: client.id,
      userId: session.userId,
      userName: session.fullName,
      actionType: "CLIENT_CREATED",
    },
  });

  return NextResponse.json(client, { status: 201 });
}
