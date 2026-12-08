/** V2 simplification: archive scope, sales/project stages, client money, settings, notifications, i18n, migration. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { scopeActiveProspects, ANY_ARCHIVE_STATE } from "../src/lib/prisma";
import { SALES_STAGES, salesStageOf, stageNeedsSendConfirmation, sourceLabel, SALES_SOURCES } from "../src/lib/sales-stages";
import { PROJECT_STAGES, projectStageOf, projectPaymentStatus } from "../src/lib/project-stages";
import { clientMoney } from "../src/lib/client-money";
import { readSettings, DEFAULT_SETTINGS } from "../src/lib/app-settings";
import { eventFor } from "../src/lib/notification-policy";
import { translate, missingFrench } from "../src/lib/admin-i18n";
import { clientFromProspect } from "../src/lib/prospect-to-client";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("archived contacts leave every list, count and bulk update unless the query names archivedAt", () => {
  for (const op of ["findMany", "findFirst", "count", "groupBy", "aggregate", "updateMany"]) {
    const a = scopeActiveProspects(op, { where: { status: "ENVOYE" } });
    assert.deepEqual(a.where, { AND: [{ status: "ENVOYE" }, { archivedAt: null }] }, op);
  }
  assert.deepEqual(scopeActiveProspects("findMany", undefined).where, { AND: [{}, { archivedAt: null }] });
  // The Archive, restore and duplicate checks name archivedAt and are left alone.
  assert.deepEqual(scopeActiveProspects("findMany", { where: { archivedAt: { not: null } } }).where, { archivedAt: { not: null } });
  assert.deepEqual(scopeActiveProspects("findFirst", { where: { AND: [{ phone: "1" }, ANY_ARCHIVE_STATE] } }).where, { AND: [{ phone: "1" }, ANY_ARCHIVE_STATE] });
  // Lookups by id and writes to one record still work on archived contacts.
  for (const op of ["findUnique", "update", "create", "delete"]) assert.deepEqual(scopeActiveProspects(op, { where: { id: "x" } }), { where: { id: "x" } });
  assert.match(read("src/lib/lead-queue-sql.ts"), /AND p\.archived_at IS NULL/);
});

test("seven sales stages cover every stored status exactly once; Contacted needs a confirmed send", () => {
  assert.deepEqual(SALES_STAGES.map((s) => s.en), ["New", "Contacted", "Replied", "Offer sent", "Discussing", "Accepted", "Not interested"]);
  const all = SALES_STAGES.flatMap((s) => s.statuses);
  assert.equal(new Set(all).size, all.length);
  for (const st of ["A_ENVOYER", "ENVOYE", "REPONDU", "PAS_DE_WHATSAPP", "CONVERTI", "MEETING", "PROPOSAL_SENT", "NEGOTIATION", "CLIENT", "LOST", "PERDU", "REFUSE"]) assert.ok(all.includes(st), st);
  assert.equal(salesStageOf("MEETING").key, "DISCUSSING");
  assert.equal(salesStageOf("PAS_DE_WHATSAPP").key, "NEW");
  assert.equal(salesStageOf("weird").key, "NEW");
  for (const s of SALES_STAGES) assert.ok(s.statuses.includes(s.writeStatus), s.key);
  assert.equal(stageNeedsSendConfirmation("CONTACTED"), true);
  assert.equal(stageNeedsSendConfirmation("REPLIED"), false);
  assert.ok(SALES_SOURCES.includes("INSTAGRAM_ADS"));
  assert.equal(sourceLabel("INSTAGRAM_ADS", "fr"), "Publicité Instagram");
  // UI asks before moving to Contacted; a new contact can never start as contacted.
  assert.match(read("src/components/admin/sales/sales-workspace.tsx"), /stageNeedsSendConfirmation\(to\) && !window\.confirm/);
  assert.match(read("src/app/api/admin/prospecting/route.ts"), /status: z\.enum\(\["A_ENVOYER", "REPONDU"\]\)/);
  // No Hot/Warm/Cold scores in the active Sales screens.
  for (const f of ["src/components/admin/sales/sales-workspace.tsx", "src/components/admin/sales/contact-details.tsx", "src/app/admin/page.tsx"]) assert.doesNotMatch(read(f), /scoreLabel|"Hot"|Warm|"Cold"/, f);
  assert.doesNotMatch(read("src/app/admin/prospecting/[id]/page.tsx"), /<PlaybookPanel/);
});

test("archive and delete never remove data; restore is available", () => {
  const api = read("src/app/api/admin/prospecting/[id]/route.ts");
  assert.match(api, /archived: z\.boolean\(\)\.optional\(\)/);
  assert.match(api, /archivedAt: null, archivedReason: null, archivedByName: null/);
  assert.doesNotMatch(api.slice(api.indexOf("export async function DELETE")), /deleteProspect\(/);
  assert.match(read("src/app/api/admin/sales/contacts/route.ts"), /archivedAt: \{ not: null \}/);
  for (const f of ["src/app/admin/sales/page.tsx", "src/app/admin/sales/contacts/page.tsx", "src/app/admin/sales/archive/page.tsx"]) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
});

test("duplicates: archived contacts are found and offered for restore; conversion and signing reuse one client", () => {
  assert.match(read("src/lib/dal/prospects.ts"), /AND: \[\{ OR: conditions \}, ANY_ARCHIVE_STATE\]/);
  assert.match(read("src/app/api/admin/duplicates/route.ts"), /ANY_ARCHIVE_STATE/);
  assert.match(read("src/app/api/admin/contracts/[id]/route.ts"), /client\.findFirst\(\{ where: \{ prospectId: contract\.prospect\.id \}/);
  assert.match(read("src/app/api/admin/prospecting/[id]/convert-to-client/route.ts"), /proposal\.updateMany\(\{ where: \{ prospectId, clientId: null \}/);
  assert.equal(clientFromProspect({ name: "A", instagram: "@cafe" }).instagram, "cafe");
});

test("five project stages; payment status from recorded payments", () => {
  assert.deepEqual(PROJECT_STAGES.map((s) => s.en), ["Not started", "In progress", "Waiting for client", "Ready to deliver", "Completed"]);
  assert.equal(projectStageOf("DESIGN").key, "IN_PROGRESS");
  assert.equal(projectStageOf("ON_HOLD").key, "WAITING");
  assert.equal(projectStageOf("LIVE").key, "COMPLETED");
  assert.equal(projectPaymentStatus(10000, 0), "UNPAID");
  assert.equal(projectPaymentStatus(0, 0), "NOT_INVOICED");
  assert.equal(projectPaymentStatus(10000, 4000), "PART_PAID");
  assert.equal(projectPaymentStatus(10000, 10000), "PAID");
});

test("client money: offer and its contract counted once; received from payments; manual value as fallback", () => {
  const inv = (o: object) => ({ id: "i", total: 12000, taxRate: 20, status: "SENT", dueDate: null, paidAt: null, payments: [], ...o });
  const m = clientMoney({
    contractValue: 99999,
    offers: [{ amount: 12000, status: "ACCEPTED" }, { amount: 5000, status: "REJECTED" }],
    contracts: [{ amount: 12000, status: "SIGNED", proposalId: "p1" }, { amount: 3000, status: "SIGNED", proposalId: null }],
    invoices: [inv({ payments: [{ amount: 5000, paidAt: new Date(), method: "CASH" }] }), inv({ id: "j", total: 2000, status: "PAID", payments: [] })],
  });
  assert.equal(m.agreed, 15000);
  assert.equal(m.received, 7000);
  // 7 000 received at 20 % VAT is about 5 833 without VAT.
  assert.equal(m.receivedExVat, 5833.34); // VAT rounded per invoice (833.33 + 333.33)
  assert.equal(m.remaining, 9166.66);
  assert.equal(m.owedOnInvoices, 7000);
  const manual = clientMoney({ contractValue: 4000, offers: [], contracts: [], invoices: [] });
  assert.deepEqual([manual.agreed, manual.agreedSource, manual.remaining], [4000, "manual", 4000]);
});

test("settings: defaults until saved, bad values ignored, default VAT 20 %", () => {
  assert.equal(readSettings([]).money.defaultVat, 20);
  assert.equal(readSettings([{ key: "money", value: JSON.stringify({ currency: "MAD", defaultVat: 10 }) }]).money.defaultVat, 10);
  assert.equal(readSettings([{ key: "money", value: "{not json" }]).money.defaultVat, 20);
  assert.equal(readSettings([{ key: "money", value: JSON.stringify({ defaultVat: 500 }) }]).money.defaultVat, 20);
  assert.deepEqual(readSettings([{ key: "other", value: "1" }]), DEFAULT_SETTINGS);
  const api = read("src/app/api/admin/app-settings/route.ts");
  assert.match(api, /canSeeFinance\(auth\.session\)\)\) return NextResponse\.json\(\{ error: "Only the owner and admins/);
  assert.match(read("src/app/api/admin/invoices/route.ts"), /data\.taxRate \?\? \(await defaultVat\(\)\)/);
});

test("notifications: only actionable events", () => {
  assert.equal(eventFor("NEW_LEAD"), "NEW_ENQUIRY");
  assert.equal(eventFor("MEETING_SCHEDULED"), "MEETING");
  assert.equal(eventFor("conversion", "Proposal accepted: X"), "OFFER_ACCEPTED");
  assert.equal(eventFor("conversion", "X converted"), null);
  assert.equal(eventFor("CONTRACT_SIGNED"), "CONTRACT_SIGNED");
  assert.equal(eventFor("PAYMENT_OVERDUE"), "PAYMENT_OVERDUE");
  for (const t of ["CLIENT_STATUS_CHANGED", "ACCOUNT_ASSIGNED", "CONTRACT_CREATED"]) assert.equal(eventFor(t), null, t);
  const policy = read("src/lib/notification-policy.ts");
  assert.match(policy, /if \(p\?\.archivedAt\) return false/);
  assert.match(policy, /finance\s*\n?\s*\? prisma\.invoice\.findMany/);
});

test("finance stays restricted: new money routes require finance; search hides invoices from sales", () => {
  for (const f of ["src/app/api/admin/clients/[id]/money/route.ts", "src/app/api/admin/pipeline/[id]/money/route.ts"]) assert.match(read(f), /requireFinance\(\)/, f);
  assert.match(read("src/app/api/admin/search/route.ts"), /finance\s*\n?\s*\? prisma\.invoice\.findMany/);
  assert.match(read("src/app/api/admin/marketing/results/route.ts"), /finance \? \{ \.\.\.base, spend/);
  assert.match(read("src/app/api/admin/today/v2/route.ts"), /canSeeFinance/);
  assert.match(read("src/app/api/admin/ads/options/route.ts"), /select: \{ id: true, name: true, platform: true, status: true \}/);
});

test("English default and French for every interface key; automatic lead generation paused", () => {
  assert.deepEqual(missingFrench(), []);
  assert.equal(translate("en", "nav.money"), "Money");
  assert.equal(translate("fr", "nav.money"), "Finances");
  assert.equal(translate("fr", "unknown.key"), "unknown.key");
  assert.match(read("src/components/admin/lang.tsx"), /useState<Lang>\("en"\)/);
  assert.match(read("src/app/api/cron/daily-leads/route.ts"), /DAILY_LEADS_AUTO !== "on"\) return NextResponse\.json\(\{ paused: true \}\)/);
});

test("simplify migration is additive and leaves the AI tables alone", () => {
  const sql = read("prisma/sql/20261208_v2_simplify.sql").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  assert.doesNotMatch(sql, /\bDROP\b|\bTRUNCATE\b|\bDELETE\s+FROM\b|\bUPDATE\s+"|\bRENAME\b|ALTER COLUMN/i);
  assert.doesNotMatch(sql, /ai_controls|ai_runs/);
  assert.match(sql, /^BEGIN;/m);
  assert.match(sql, /^COMMIT;/m);
  for (const c of ["archived_at", "business_need", "next_step", "ad_campaign_id", "\"instagram\"", "client_id", "project_id", "app_settings"]) assert.ok(sql.includes(c), c);
});
