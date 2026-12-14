import { NextResponse } from "next/server";
import { requireTeam } from "@/lib/authz";
import { getProspects, createProspect, logProspectActivity, findDuplicateProspect } from "@/lib/dal";
import { z } from "zod";
import { SALES_SOURCES } from "@/lib/sales-stages";
import { prisma } from "@/lib/prisma";
import { dispatchWebhook } from "@/lib/webhooks";

export async function GET(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;

  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const status = url.searchParams.get("status") || undefined;
  const sector = url.searchParams.get("sector") || undefined;
  const search = url.searchParams.get("search") || undefined;
  const qualityLabel = url.searchParams.get("qualityLabel") || undefined;
  const segment = url.searchParams.get("segment") || undefined;
  const due = url.searchParams.get("due") || undefined;
  const channel = url.searchParams.get("channel") || undefined;
  const evidence = url.searchParams.get("evidence") || undefined;
  const group = url.searchParams.get("group") || undefined;
  let owner = url.searchParams.get("owner") || undefined;
  if (url.searchParams.get("unassigned") === "true") owner = "UNASSIGNED";

  const result = await getProspects(page, status, sector, owner, search, qualityLabel, segment, due, channel, evidence, group);
  return NextResponse.json(result);
}

const createSchema = z.object({
  name: z.string().min(1),
  // A phone or an Instagram handle is needed to contact the lead; either one is enough.
  phone: z.string().optional().default(""),
  whatsappLink: z.string().optional(),
  sector: z.string().optional().default(""),
  neighborhood: z.string().optional().default(""),
  instagram: z.string().optional().default(""),
  hasWebsite: z.boolean().optional().default(false),
  priority: z.number().int().min(1).max(3).optional().default(2),
  // A new contact is never "contacted": that needs a confirmed send. An inbound lead (they wrote first) may start as Replied.
  status: z.enum(["A_ENVOYER", "REPONDU"]).optional().default("A_ENVOYER"),
  ownerUserId: z.string().optional(),
  website: z.string().max(300).optional().default(""),
  email: z.union([z.literal(""), z.string().email().max(200)]).optional().default(""),
  /** How a manually added lead was found. Imports and discovery set their own values. */
  source: z.enum(SALES_SOURCES).optional(),
  businessNeed: z.string().max(2000).optional().default(""),
  nextStep: z.string().max(500).optional().default(""),
  proposalAmount: z.number().nonnegative().nullable().optional(),
  followUpDate: z.string().nullable().optional(),
  adCampaignId: z.string().min(1).nullable().optional(),
});

export async function POST(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  const { session } = auth;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    const errors = Object.entries(flat.fieldErrors).map(([k, v]) => `${k}: ${v?.join(", ")}`);
    return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  }
  if (!parsed.data.phone.trim() && !parsed.data.instagram.trim()) {
    return NextResponse.json({ error: "Add a phone number or an Instagram handle." }, { status: 400 });
  }

  // Check for duplicate by phone number or Instagram handle
  const duplicate = await findDuplicateProspect(parsed.data.phone, parsed.data.instagram);
  if (duplicate) {
    return NextResponse.json(
      {
        error: "Duplicate prospect detected",
        duplicate: {
          id: duplicate.id,
          name: duplicate.name,
          phone: duplicate.phone,
          instagram: duplicate.instagram,
          status: duplicate.status,
          archived: !!(duplicate as { archivedAt?: Date | null }).archivedAt,
        },
      },
      { status: 409 }
    );
  }

  if (parsed.data.adCampaignId && !(await prisma.adCampaign.findUnique({ where: { id: parsed.data.adCampaignId }, select: { id: true } }))) {
    return NextResponse.json({ error: "Unknown campaign" }, { status: 400 });
  }
  const prospect = await createProspect({
    ...parsed.data,
    instagram: parsed.data.instagram.trim().replace(/^@/, ""),
    followUpDate: parsed.data.followUpDate ? new Date(parsed.data.followUpDate) : null,
  });

  // Fire webhook for new prospect
  dispatchWebhook("prospect.created", {
    id: prospect.id,
    name: prospect.name,
    phone: prospect.phone,
    sector: prospect.sector,
    neighborhood: prospect.neighborhood,
    status: prospect.status,
    createdBy: session.fullName,
  });

  await logProspectActivity({
    prospectId: prospect.id,
    userId: session.userId,
    userName: session.fullName,
    actionType: "CREATED",
    details: `Created prospect "${prospect.name}"`,
  });

  return NextResponse.json(prospect, { status: 201 });
}
