/** V2 phase 7: prospect → client conversion, content channel, Clients layout guards. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clientFromProspect, whatsappFrom } from "../src/lib/prospect-to-client";
import { contentCreateSchema, contentUpdateSchema, planContentCreate, planContentUpdate, CONTENT_CHANNELS } from "../src/lib/content-posts";

const read = (p: string) => readFileSync(p, "utf8");

test("client fields come from the prospect, without money", () => {
  const c = clientFromProspect({ name: " Café Atlas ", phone: "0612345678", whatsappLink: "https://wa.me/212612345678", email: "n/a", website: "atlas.ma", sector: "Café", source: "INSTAGRAM" });
  assert.equal(c.companyName, "Café Atlas");
  assert.equal(c.whatsapp, "212612345678");
  assert.equal(c.email, "", "the legacy placeholder n/a is not copied");
  assert.equal(c.industry, "Café");
  assert.equal(c.acquisitionSource, "Instagram");
  assert.equal(c.status, "ACTIVE");
  assert.ok(!("contractValue" in c));
  assert.equal(whatsappFrom({ whatsappLink: "", phone: " 0600 " }), "0600");
  assert.equal(clientFromProspect({ name: "X", source: null }).acquisitionSource, "Prospecting");
});

test("conversion route: team only, locked, idempotent, never creates a website enquiry", () => {
  const src = read("src/app/api/admin/prospecting/[id]/convert-to-client/route.ts");
  assert.match(src, /requireTeam\(\)/);
  assert.match(src, /FOR UPDATE/);
  assert.match(src, /client\.findFirst\(\{ where: \{ prospectId: id \}/);
  assert.match(src, /\$transaction/);
  assert.doesNotMatch(src, /createLead|\.lead\.create/);
  const page = read("src/app/admin/prospecting/[id]/page.tsx");
  assert.match(page, /convert-to-client/);
  assert.doesNotMatch(page, /\/api\/admin\/prospecting\/convert"/, "Sales no longer turns prospects into fake website enquiries");
});

test("content channel: defaults to Instagram, validated, editable", () => {
  const created = contentCreateSchema.parse({ title: "Tip", format: "REEL" });
  const plan = planContentCreate(created);
  assert.ok(plan.ok && plan.data.channel === "INSTAGRAM");
  const tik = planContentCreate(contentCreateSchema.parse({ title: "Tip", format: "REEL", channel: "TIKTOK" }));
  assert.ok(tik.ok && tik.data.channel === "TIKTOK");
  assert.equal(contentCreateSchema.safeParse({ title: "Tip", format: "REEL", channel: "MYSPACE" }).success, false);
  const before = { title: "Tip", format: "REEL", status: "IDEA", plannedAt: null, caption: "", mediaPaths: [], publishedUrl: "", publishedAt: null, archivedAt: null };
  const up = planContentUpdate(before, contentUpdateSchema.parse({ channel: "LINKEDIN" }));
  assert.ok(up.ok && up.data.channel === "LINKEDIN");
  assert.ok(CONTENT_CHANNELS.includes("INSTAGRAM"));
  assert.match(read("src/app/admin/content/ContentPostForm.tsx"), /cp-channel/);
  assert.match(read("src/app/admin/content/page.tsx"), /Filter by channel/);
});

test("Clients: contract value only shown when the API returned it (finance roles)", () => {
  const list = read("src/app/admin/clients/page.tsx");
  assert.match(list, /finance && <th/);
  assert.match(list, /target: "_blank"/);
  assert.doesNotMatch(list, /fetch\([^)]*method: "POST"/, "the list never sends anything");
  const profile = read("src/app/admin/clients/[id]/page.tsx");
  assert.match(profile, /\{finance && money && <MoneyFigures m=\{money\} \/>\}/);
  assert.match(profile, /TABS\.filter\(\(t\) => t\.id !== "money" \|\| finance\)/);
  const api = read("src/app/api/admin/clients/route.ts");
  assert.match(api, /redactClient/);
});
