import { NextResponse } from "next/server";
import { redactProject, stripFields, PROJECT_MONEY_FIELDS } from "@/lib/finance-access";
import { requireTeam, canSeeFinance } from "@/lib/authz";
import { prisma, hasPrisma } from "@/lib/prisma";
import { clientProjectStatusSchema } from "@/lib/project-status";
import { z } from "zod";

export async function GET() {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json([]);

  const projects = await prisma.clientProject.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  if (!(await canSeeFinance(auth.session))) return NextResponse.json(projects.map((p) => redactProject(p)));
  return NextResponse.json(projects);
}

const createSchema = z.object({
  name: z.string().min(1),
  clientName: z.string().min(1),
  description: z.string().optional().default(""),
  services: z.string().optional().default(""),
  status: clientProjectStatusSchema.optional().default("NEW"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional().default("MEDIUM"),
  budget: z.number().optional().default(0),
  currency: z.string().optional().default("MAD"),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  ownerUserId: z.string().nullable().optional(),
  ownerName: z.string().nullable().optional(),
  prospectId: z.string().nullable().optional(),
  proposalId: z.string().nullable().optional(),
  clientId: z.string().min(1).nullable().optional(),
});

export async function POST(req: Request) {
  const auth = await requireTeam();
  if (auth.response) return auth.response;
  if (!hasPrisma()) return NextResponse.json({ error: "No database" }, { status: 500 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });

  const data: Record<string, unknown> = (await canSeeFinance(auth.session)) ? { ...parsed.data } : stripFields({ ...parsed.data }, PROJECT_MONEY_FIELDS);
  if (parsed.data.startDate) data.startDate = new Date(parsed.data.startDate);
  if (parsed.data.dueDate) data.dueDate = new Date(parsed.data.dueDate);
  // V2: a project belongs to a client; it takes the client's contact link for offers made earlier.
  if (parsed.data.clientId) {
    const client = await prisma.client.findUnique({ where: { id: parsed.data.clientId }, select: { id: true, companyName: true, prospectId: true } });
    if (!client) return NextResponse.json({ error: "Unknown client" }, { status: 400 });
    data.clientName = client.companyName;
    if (!data.prospectId && client.prospectId) data.prospectId = client.prospectId;
  }

  const project = await prisma.clientProject.create({ data: data as never });

  return NextResponse.json(project, { status: 201 });
}
