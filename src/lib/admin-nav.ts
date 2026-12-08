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
    href: "/admin/prospecting",
    tabs: [
      { href: "/admin/prospecting", label: "Pipeline" },
      { href: "/admin/lead-queue", label: "Focus" },
      { href: "/admin/leads", label: "Inbox" },
      { href: "/admin/contracts", label: "Proposals & contracts" },
      { href: "/admin/meetings", label: "Meetings" },
      { href: "/admin/batch-discovery", label: "Find leads" },
    ],
    // A website check and the template-based finder belong to Find leads; record workspaces sit here too.
    alsoMatches: ["/admin/qualify", "/admin/discovery", "/admin/workspace/prospect", "/admin/workspace/discovery"],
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
      { href: "/admin/invoices", label: "Invoices" },
      { href: "/admin/expenses", label: "Expenses" },
      { href: "/admin/revenue", label: "Revenue" },
    ],
    finance: true,
  },
  {
    key: "marketing",
    label: "Marketing",
    group: "main",
    href: "/admin/content",
    tabs: [
      { href: "/admin/content", label: "Content calendar" },
      { href: "/admin/ads", label: "Advertising" },
      { href: "/admin/outreach", label: "Outreach" },
      { href: "/admin/inbox", label: "Reply inbox" },
      { href: "/admin/sales-playbook", label: "Playbook" },
    ],
  },
  {
    key: "website",
    label: "Website",
    group: "secondary",
    href: "/admin/projects",
    tabs: [
      { href: "/admin/projects", label: "Portfolio" },
      { href: "/admin/blog", label: "Blog" },
    ],
  },
  { key: "tools", label: "Tools", group: "secondary", href: "/admin/more", tabs: [], phone: true },
  {
    key: "settings",
    label: "Settings",
    group: "secondary",
    href: "/admin/settings",
    tabs: [
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/team", label: "Team" },
      { href: "/admin/profile", label: "Profile" },
    ],
  },
];

/** The Tools page: everything kept from the old admin that is not needed every day. */
export const MORE_GROUPS: readonly { label: string; links: readonly NavLink[] }[] = [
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
      // The previous dashboard: kept reachable, no longer promoted.
      { href: "/admin/overview", label: "Full dashboard (old)" },
    ],
  },
  {
    label: "Lead research",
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
