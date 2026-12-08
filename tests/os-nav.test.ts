/**
 * Ibda3 OS V2 navigation. Pure, no database: reads the nav config and the admin folder to prove
 * no page became unreachable, every link is real, Money is finance-only, and query-aware active
 * states pick the right entry.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { MAIN_NAV, MORE_GROUPS, activeTab, hrefPath, sectionForPath, visibleSections, searchShortcutLabel } from "../src/lib/admin-nav";
import { nextCitySweepLink } from "../src/lib/next-city-link";

const url = (rel: string) => new URL(`../${rel}`, import.meta.url);
const tabLinks = MAIN_NAV.flatMap((s) => s.tabs.map((t) => t.href));
const moreLinks = MORE_GROUPS.flatMap((g) => g.links.map((l) => l.href));
const allLinks = [...MAIN_NAV.map((s) => s.href), ...tabLinks, ...moreLinks, ...MAIN_NAV.flatMap((s) => s.alsoMatches ?? [])];
const allPaths = allLinks.map(hrefPath);
const shell = () => readFileSync(url("src/components/admin/admin-shell.tsx"), "utf8");

test("V2 menu: six main sections, then Website, Tools and Settings", () => {
  assert.deepEqual(MAIN_NAV.filter((s) => s.group === "main").map((s) => s.label), ["Today", "Sales", "Clients", "Projects", "Money", "Marketing"]);
  assert.deepEqual(MAIN_NAV.filter((s) => s.group === "secondary").map((s) => s.label), ["Website", "Tools", "Settings"]);
});

test("Money is the only finance section and is hidden without finance access", () => {
  assert.deepEqual(MAIN_NAV.filter((s) => s.finance).map((s) => s.key), ["money"]);
  assert.ok(!visibleSections(false).some((s) => s.key === "money"));
  assert.ok(visibleSections(true).some((s) => s.key === "money"));
  assert.match(shell(), /visibleSections\(finance\)/);
  assert.match(shell(), /CREATE_ITEMS\.filter\(\(i\) => !i\.finance \|\| finance\)/);
});

test("every admin page is reachable from the menu, a tab or More", () => {
  const notTools = new Set(["login", "more", "workspace"]); // sign-in, More itself, and per-record screens
  const pages = readdirSync(url("src/app/admin"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !notTools.has(d.name) && existsSync(url(`src/app/admin/${d.name}/page.tsx`)))
    .map((d) => `/admin/${d.name}`);
  assert.ok(pages.length > 25, "admin folder not read");
  for (const page of pages) assert.ok(allPaths.includes(page), `${page} is not linked`);
});

test("every link points at a page that exists", () => {
  for (const href of allPaths) {
    if (href.startsWith("/admin/workspace/")) continue; // per-record screens: /admin/workspace/<kind>/[id]
    const rel = href === "/admin" ? "src/app/admin/page.tsx" : `src/app${href}/page.tsx`;
    assert.ok(existsSync(url(rel)), `${href} has no page`);
  }
  for (const kind of ["discovery", "prospect"]) assert.ok(existsSync(url(`src/app/admin/workspace/${kind}/[id]/page.tsx`)));
});

test("query filters are ones the target page already reads", () => {
  const queue = readFileSync(url("src/app/admin/lead-queue/page.tsx"), "utf8");
  const prospecting = readFileSync(url("src/app/admin/prospecting/page.tsx"), "utf8");
  const stages = readFileSync(url("src/lib/prospect-stages.ts"), "utf8");
  for (const href of allLinks.filter((h) => h.includes("?"))) {
    const params = new URLSearchParams(href.split("?")[1]);
    if (hrefPath(href) === "/admin/lead-queue") {
      assert.deepEqual([...params.keys()], ["view"], href);
      assert.match(queue, new RegExp(`view === "${params.get("view")}"`), href);
    } else if (hrefPath(href) === "/admin/prospecting") {
      assert.deepEqual([...params.keys()], ["status"], href);
      assert.match(prospecting, /searchParams\.get\("status"\)/);
      for (const st of params.get("status")!.split(",")) assert.match(stages, new RegExp(`"${st}"`), `${href}: ${st}`);
    } else {
      assert.fail(`${href}: no known filter`);
    }
  }
  // The queue follows the URL on every visit, so Contact → Follow Up changes the view without a reload.
  assert.match(queue, /useSearchParams\(\)\.get\("view"\)/);
  // ...and a filter picked on the page writes ?view= back, so the menu stays on the right entry.
  assert.match(queue, /router\.replace\(v === "all" \? "\/admin\/lead-queue" : `\/admin\/lead-queue\?view=\$\{v\}`, \{ scroll: false \}\)/);
});

test("no tool is listed twice", () => {
  assert.equal(new Set([...tabLinks, ...moreLinks]).size, tabLinks.length + moreLinks.length);
  const sidebar = MAIN_NAV.map((s) => s.href);
  for (const href of moreLinks) assert.ok(!sidebar.includes(href), `${href} is in the menu and in More`);
});

test("pages land in the right section", () => {
  const cases: [string, string, string][] = [
    ["/admin", "", "today"],
    ["/admin/sales", "", "sales"],
    ["/admin/sales/contacts", "new=1", "sales"],
    ["/admin/sales/archive", "", "sales"],
    ["/admin/prospecting", "", "sales"],
    ["/admin/prospecting/abc", "", "sales"],
    ["/admin/contracts", "new=offer", "sales"],
    ["/admin/meetings", "scope=today", "sales"],
    ["/admin/workspace/prospect/abc", "", "sales"],
    ["/admin/clients/abc", "", "clients"],
    ["/admin/pipeline", "", "projects"],
    ["/admin/invoices", "", "money"],
    ["/admin/expenses", "", "money"],
    ["/admin/revenue", "", "money"],
    ["/admin/content", "", "marketing"],
    ["/admin/ads", "", "marketing"],
    ["/admin/marketing/results", "", "marketing"],
    ["/admin/projects/abc/edit", "", "website"],
    ["/admin/blog", "", "website"],
    ["/admin/leads/abc", "", "website"],
    ["/admin/website/seo", "", "website"],
    ["/admin/website/settings", "", "website"],
    ["/admin/settings", "", "settings"],
    ["/admin/team", "", "settings"],
    ["/admin/more", "", "tools"],
    ["/admin/qualify", "", "tools"],
    ["/admin/batch-discovery", "", "tools"],
    ["/admin/lead-queue", "view=followUps", "tools"],
    ["/admin/outreach", "", "tools"],
    ["/admin/tasks", "", "tools"],
    ["/admin/prospect-discovery", "", "tools"], // must not be caught by /admin/prospecting
  ];
  for (const [path, search, key] of cases) assert.equal(sectionForPath(path, search).key, key, `${path}?${search}`);
});

test("tabs follow the page: five Sales tabs, three Marketing tabs, five Website tabs", () => {
  assert.deepEqual(MAIN_NAV.find((s) => s.key === "sales")!.tabs.map((t) => t.label), ["Sales board", "Contacts", "Offers & contracts", "Meetings", "Archive"]);
  assert.deepEqual(MAIN_NAV.find((s) => s.key === "marketing")!.tabs.map((t) => t.label), ["Content", "Ads", "Results"]);
  assert.deepEqual(MAIN_NAV.find((s) => s.key === "website")!.tabs.map((t) => t.label), ["Portfolio", "Blog", "Requests", "SEO", "Settings"]);
  assert.equal(activeTab("/admin/sales")?.label, "Sales board");
  assert.equal(activeTab("/admin/sales/archive")?.label, "Archive");
  assert.equal(activeTab("/admin/contracts")?.label, "Offers & contracts");
  assert.equal(activeTab("/admin/leads")?.label, "Requests");
  assert.equal(activeTab("/admin/revenue")?.label, "Revenue");
  assert.equal(activeTab("/admin"), null);
  assert.equal(activeTab("/admin/more"), null);
  for (const s of MAIN_NAV) for (const t of s.tabs) assert.ok(t.tkey, `${t.href} has a translation key`);
});

test("shell: phone bar, scroll reset, platform shortcut, login keeps no menu", () => {
  assert.deepEqual(MAIN_NAV.filter((s) => s.phone).map((s) => s.key), ["today", "sales", "clients", "projects", "tools"]);
  const src = shell();
  assert.match(src, /mainRef\.current\?\.scrollTo\(\{ top: 0 \}\)/);
  assert.match(src, /\(mac \? e\.metaKey : e\.ctrlKey\)/);
  assert.equal(searchShortcutLabel("MacIntel"), "⌘K");
  assert.equal(searchShortcutLabel("Win32"), "Ctrl K");
  assert.equal(searchShortcutLabel("Linux x86_64"), "Ctrl K");
  assert.match(src, /if \(isLogin\) return <>\{children\}<\/>;/);
  assert.match(src, /<SectionTabs pathname=\{pathname\} search=\{search\} \/>/);
  for (const s of MAIN_NAV) assert.match(src, new RegExp(`\\b${s.key}: `), `icon for ${s.key}`);
  assert.match(readFileSync(url("src/app/admin/layout.tsx"), "utf8"), /<AdminShell>\{children\}<\/AdminShell>/);
});

test("admin text uses theme tokens and no purple is left in the admin palette", () => {
  assert.doesNotMatch(shell(), /text-\[#(0F172A|475569|64748B|94A3B8)\]/);
  const css = readFileSync(url("src/app/globals.css"), "utf8");
  assert.equal((css.match(/--os-hover:/g) ?? []).length, 2, "--os-hover needs a light and a dark value");
  const admin = css.slice(css.indexOf("IBDA3 OS Admin Design System"));
  assert.doesNotMatch(admin, /#7C5CFA|#A78BFA|#6a4ee0|#8B00FF|#B98CFF/i);
  for (const fam of ["purple", "violet", "indigo", "fuchsia"]) assert.match(css, new RegExp(`--color-${fam}-500: #0077B3`));
});

test("legacy discovery: active links lead to Find businesses; old routes, records and APIs stay", () => {
  const palette = readFileSync(url("src/components/admin/command-palette.tsx"), "utf8");
  const workspace = readFileSync(url("src/components/admin/workspace/workspace-view.tsx"), "utf8");
  const outreach = readFileSync(url("src/app/admin/outreach/page.tsx"), "utf8");
  const legacyPage = /["'`]\/admin\/(discovery|prospect-discovery)["'`?]/;

  // No active link opens the hidden template-based or old Prospect Discovery pages.
  assert.doesNotMatch(palette, /qa-discovery/);
  assert.match(palette, /id: "qa-find",[^\n]*href: "\/admin\/batch-discovery"/);
  // The outreach next-city button is the one deliberate legacy link (see the next test), built by nextCitySweepLink.
  for (const [name, src] of [["command palette", palette], ["workspace", workspace], ["outreach", outreach]] as const) {
    assert.doesNotMatch(src, legacyPage, `${name} links to a legacy discovery page`);
  }

  // Generic back navigation from a discovery record goes to Find businesses.
  assert.match(workspace, /\{ label: "Find businesses", href: "\/admin\/batch-discovery" \}/);
  assert.match(workspace, /href="\/admin\/batch-discovery"[^\n]*\n\s*<ArrowLeft[^\n]*Back to Find businesses/);
  assert.match(outreach, /href=\{nextCitySweepLink\(recommendations\[0\]\)\.href\}/);

  // A prospect's own discovery record is still linked, without claiming AI.
  assert.match(workspace, /href=\{`\/admin\/workspace\/discovery\/\$\{data\.origin\.discoveryResultId\}`\}/);
  assert.doesNotMatch(workspace, /AI Discovery/);

  // Legacy pages and APIs are kept, and still belong to a section / More.
  for (const f of [
    "src/app/admin/discovery/page.tsx",
    "src/app/admin/prospect-discovery/page.tsx",
    "src/app/admin/workspace/discovery/[id]/page.tsx",
    "src/app/api/admin/discovery/search/route.ts",
    "src/app/api/admin/discovery/import/route.ts",
    "src/app/api/admin/prospect-discovery/search/route.ts",
    "src/app/api/admin/prospect-discovery/import/route.ts",
  ]) assert.ok(existsSync(url(f)), f);
  assert.equal(sectionForPath("/admin/discovery").key, "tools");
  assert.equal(sectionForPath("/admin/workspace/discovery/abc").key, "tools");
  assert.ok(MORE_GROUPS.some((g) => g.links.some((l) => l.href === "/admin/prospect-discovery")));
});

test("outreach next-city button: Marrakech opens Find businesses, other cities keep the legacy sweep", () => {
  assert.deepEqual(nextCitySweepLink({ key: "MARRAKECH", label: "Marrakech" }),
    { href: "/admin/batch-discovery", label: "Find more Marrakech businesses" });
  assert.equal(nextCitySweepLink({ key: " marrakech ", label: "Marrakech" }).href, "/admin/batch-discovery");
  for (const [key, label] of [["CASABLANCA", "Casablanca"], ["RABAT", "Rabat"], ["FES", "Fès"]]) {
    assert.deepEqual(nextCitySweepLink({ key, label }),
      { href: "/admin/prospect-discovery", label: `Open Discovery to sweep ${label}` });
  }
  // The legacy sweep page and its search API stay, so the non-Marrakech link still works.
  assert.ok(existsSync(url("src/app/admin/prospect-discovery/page.tsx")));
  assert.ok(existsSync(url("src/app/api/admin/prospect-discovery/search/route.ts")));
  assert.equal(sectionForPath("/admin/prospect-discovery").key, "tools");
});

test("Reports (Phase 1): login lands on Today; Today links the Business report; the old dashboard stays reachable", () => {
  // Login goes to Today, not straight to a report.
  const login = readFileSync(url("src/app/admin/login/page.tsx"), "utf8");
  // The only redirect is to /admin, and it runs only once the API has answered OK (after the welcome animation).
  assert.deepEqual(login.match(/router\.push\([^)]*\)/g), ['router.push("/admin")']);
  assert.match(login, /ok = res\.ok;[\s\S]*if \(ok\) \{[^}]*router\.push\("\/admin"\)/);
  assert.doesNotMatch(login, /router\.push\("\/admin\/command-center"\)/);

  // Today's header points to the Business report, no longer to the old dashboard.
  const today = readFileSync(url("src/app/admin/page.tsx"), "utf8");
  assert.match(today, /<Link href="\/admin\/command-center"[^>]*>\s*\{lang === "fr" \? t\("t\.report"\) : "Business report"\} <ArrowRight/);
  assert.doesNotMatch(today, /href="\/admin\/overview"/);

  // More → Reports, in this order; every page exists, the old dashboard last but still linked.
  const reports = MORE_GROUPS.find((g) => g.label === "Reports")!;
  assert.deepEqual(reports.links.map((l) => [l.label, l.href]), [
    ["Business report", "/admin/command-center"],
    ["Prospecting report", "/admin/analytics"],
    ["Activity", "/admin/activity"],
    ["Workload", "/admin/workload"],
    ["Full dashboard (old)", "/admin/overview"],
  ]);
  for (const l of reports.links) assert.ok(existsSync(url(`src/app${l.href}/page.tsx`)), l.href);
  assert.equal(sectionForPath("/admin/overview").key, "tools");

  // Command palette: same names, no entry for the old dashboard, every link a real page.
  const palette = readFileSync(url("src/components/admin/command-palette.tsx"), "utf8");
  assert.doesNotMatch(palette, /qa-dashboard/);
  assert.doesNotMatch(palette, /href: "\/admin\/overview"/);
  assert.match(palette, /id: "qa-cmd", +label: "Business report",[^\n]*href: "\/admin\/command-center"/);
  assert.match(palette, /id: "qa-analytics", +label: "Prospecting report",[^\n]*href: "\/admin\/analytics"/);
  for (const [, href] of palette.matchAll(/href: "(\/admin[^"?]*)(?:\?[^"]*)?"/g)) {
    assert.ok(href === "/admin" || existsSync(url(`src/app${href}/page.tsx`)), `palette link ${href}`);
  }

  // Page titles follow the new names.
  const cc = readFileSync(url("src/app/admin/command-center/page.tsx"), "utf8");
  assert.doesNotMatch(cc, /title="Command Center"/);
  assert.equal(cc.match(/title="Business report"/g)?.length, 3, "loading, error and loaded states");
  const an = readFileSync(url("src/app/admin/analytics/page.tsx"), "utf8");
  assert.doesNotMatch(an, /title="Analytics"/);
  assert.equal(an.match(/title="Prospecting report"/g)?.length, 3, "loading, error and loaded states");
});
