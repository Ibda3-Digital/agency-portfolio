/**
 * Ibda3 OS V2 navigation: six main sections (Today, Sales, Clients, Projects, Money, Marketing)
 * and three secondary ones (Website, Tools, Settings).
 *
 * Links only. Every URL is an existing page, and every query string is a filter that page
 * already reads. Nothing here reads or writes data. Pure and framework-free so it can be
 * regression-tested without a database. Money is shown only to roles with finance access;
 * the server enforces that separately (requireFinance in src/lib/authz.ts).
 */

export type NavLink = {
  /** Path, optionally with a query string the target page already understands. */
  href: string;
  label: string;
  /** Translation key (src/lib/admin-i18n.ts). */
  tkey?: string;
};
export type SectionKey =
  | "today" | "sales" | "clients" | "projects" | "money" | "marketing"
  | "website" | "tools" | "settings";
export type NavGroup = "main" | "secondary";
export type MainSection = {
  key: SectionKey;
  label: string;
  group: NavGroup;
  /** Where the menu item goes. */
  href: string;
  tabs: readonly NavLink[];
  /** Pages that belong to this section without having a tab of their own. */
  alsoMatches?: readonly string[];
  /** Shown in the phone bottom bar (the rest are in the phone menu). */
  phone?: boolean;
  /** Only for roles with finance access (owner or admin). */
  finance?: boolean;
};

export const NAV_GROUP_LABELS: Record<NavGroup, string> = { main: "Workspace", secondary: "More" };

export const MAIN_NAV: readonly MainSection[] = [
  { key: "today", label: "Today", group: "main", href: "/admin", tabs: [], phone: true },
  {
    key: "sales",
    label: "Sales",
    group: "main",
    href: "/admin/sales",
    tabs: [
      { href: "/admin/sales", label: "Sales board", tkey: "tab.board" },
      { href: "/admin/sales/contacts", label: "Contacts", tkey: "tab.contacts" },
      { href: "/admin/contracts", label: "Offers & contracts", tkey: "tab.offers" },
      { href: "/admin/meetings", label: "Meetings", tkey: "tab.meetings" },
      { href: "/admin/sales/archive", label: "Archive", tkey: "tab.archive" },
    ],
    // A contact's own page and the classic list stay part of Sales.
    alsoMatches: ["/admin/prospecting", "/admin/workspace/prospect"],
    phone: true,
  },
  { key: "clients", label: "Clients", group: "main", href: "/admin/clients", tabs: [], phone: true },
  { key: "projects", label: "Projects", group: "main", href: "/admin/pipeline", tabs: [], phone: true },
  {
    key: "money",
    label: "Money",
    group: "main",
    href: "/admin/invoices",
    tabs: [
      { href: "/admin/invoices", label: "Invoices", tkey: "tab.invoices" },
      { href: "/admin/expenses", label: "Expenses", tkey: "tab.expenses" },
      { href: "/admin/revenue", label: "Revenue", tkey: "tab.revenue" },
    ],
    finance: true,
  },
  {
    key: "marketing",
    label: "Marketing",
    group: "main",
    href: "/admin/content",
    tabs: [
      { href: "/admin/content", label: "Content", tkey: "tab.content" },
      { href: "/admin/ads", label: "Ads", tkey: "tab.ads" },
      { href: "/admin/marketing/results", label: "Results", tkey: "tab.results" },
    ],
  },
  {
    key: "website",
    label: "Website",
    group: "secondary",
    href: "/admin/projects",
    tabs: [
      { href: "/admin/projects", label: "Portfolio", tkey: "tab.portfolio" },
      { href: "/admin/blog", label: "Blog", tkey: "tab.blog" },
      { href: "/admin/leads", label: "Requests", tkey: "tab.requests" },
      { href: "/admin/website/seo", label: "SEO", tkey: "tab.seo" },
      { href: "/admin/website/settings", label: "Settings", tkey: "tab.websiteSettings" },
    ],
  },
  { key: "tools", label: "Tools", group: "secondary", href: "/admin/more", tabs: [], phone: true },
  {
    key: "settings",
    label: "Settings",
    group: "secondary",
    href: "/admin/settings",
    tabs: [
      { href: "/admin/settings", label: "Settings", tkey: "tab.settings" },
      { href: "/admin/team", label: "Team", tkey: "tab.team" },
      { href: "/admin/profile", label: "Profile", tkey: "tab.profile" },
    ],
  },
];

/** The Tools page: useful tools kept from the old admin. Nothing here runs on its own. */
export const MORE_GROUPS: readonly { label: string; links: readonly NavLink[] }[] = [
  {
    label: "Find clients",
    links: [
      { href: "/admin/qualify", label: "Website checker" },
      { href: "/admin/batch-discovery", label: "Business search (manual)" },
      { href: "/admin/discovery", label: "Business search by template" },
      { href: "/admin/prospecting", label: "Classic prospect list and CSV import" },
      { href: "/admin/lead-queue", label: "Follow-up queue" },
    ],
  },
  {
    label: "Messages",
    links: [
      { href: "/admin/outreach", label: "Message templates" },
      { href: "/admin/inbox", label: "Reply inbox" },
      { href: "/admin/sales-playbook", label: "Sales playbook" },
    ],
  },
  {
    label: "Work",
    links: [
      { href: "/admin/tasks", label: "Tasks" },
      { href: "/admin/documents", label: "Documents" },
      { href: "/admin/notifications", label: "Notifications" },
      { href: "/admin/chat", label: "Team chat" },
    ],
  },
  {
    label: "Reports",
    links: [
      { href: "/admin/command-center", label: "Business report" },
      { href: "/admin/analytics", label: "Prospecting report" },
      { href: "/admin/activity", label: "Activity" },
      { href: "/admin/workload", label: "Workload" },
      { href: "/admin/overview", label: "Full dashboard (old)" },
    ],
  },
  {
    label: "Market research",
    links: [
      { href: "/admin/prospect-discovery", label: "Prospect Discovery" },
      { href: "/admin/marrakech-audit", label: "Marrakech Audit" },
      { href: "/admin/city-comparison", label: "City Comparison" },
      { href: "/admin/saturation", label: "Saturation" },
      { href: "/admin/data-audit", label: "Data Audit" },
    ],
  },
  {
    label: "System",
    links: [
      { href: "/admin/settings#assistant", label: "AI assistant (off by default)" },
      { href: "/admin/system-status", label: "System Status" },
      { href: "/admin/webhooks", label: "Webhooks" },
    ],
  },
];

/** Sections a role may see. Money is hidden without finance access (the server also refuses it). */
export function visibleSections(canSeeFinance: boolean): readonly MainSection[] {
  return MAIN_NAV.filter((s) => !s.finance || canSeeFinance);
}

/** Path part of a nav href. */
export function hrefPath(href: string): string {
  const i = href.indexOf("?");
  return i === -1 ? href : href.slice(0, i);
}

/** True for the page itself and anything under it, but not for a sibling such as /admin/prospect-discovery. */
function isUnder(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * How well an href matches the current page: -1 for no match, otherwise a score where every
 * query parameter the href requires (and the page has, with the same value) outranks a plain
 * path match. A query href only matches its exact path, never a detail page under it.
 */
function matchScore(href: string, pathname: string, search: string): number {
  const path = hrefPath(href);
  const q = href.slice(path.length + 1);
  if (!q) return isUnder(pathname, path) ? path.length : -1;
  if (pathname !== path) return -1;
  const current = new URLSearchParams(search);
  const wanted = [...new URLSearchParams(q)];
  if (!wanted.every(([k, v]) => current.get(k) === v)) return -1;
  return 10_000 * wanted.length + path.length;
}

function sectionHrefs(s: MainSection): string[] {
  return [s.href, ...s.tabs.map((t) => t.href), ...(s.alsoMatches ?? [])];
}

/** The section a page belongs to. Anything unclaimed (Tools pages) is Tools. */
export function sectionForPath(pathname: string, search = ""): MainSection {
  const tools = MAIN_NAV.find((s) => s.key === "tools")!;
  if (pathname === "/admin") return MAIN_NAV[0];
  let best: MainSection = tools;
  let bestScore = -1;
  for (const s of MAIN_NAV) {
    if (s.key === "today") continue;
    for (const href of sectionHrefs(s)) {
      const score = matchScore(href, pathname, search);
      if (score > bestScore) { best = s; bestScore = score; }
    }
  }
  return best;
}

/** The tab a page sits under, or null when it has none. */
export function activeTab(pathname: string, search = ""): NavLink | null {
  let best: NavLink | null = null;
  let bestScore = -1;
  for (const t of sectionForPath(pathname, search).tabs) {
    const score = matchScore(t.href, pathname, search);
    if (score > bestScore) { best = t; bestScore = score; }
  }
  return best;
}

/** Keyboard shortcut label for the search palette: ⌘K on Apple devices, Ctrl K elsewhere. */
export function searchShortcutLabel(platform: string): string {
  return /mac|iphone|ipad/i.test(platform) ? "⌘K" : "Ctrl K";
}
