/**
 * The single list of what Ibda3 Digital offers. The homepage, Services page,
 * service detail routes, footer, contact form, assistant and structured data
 * all read from here, so a service is added or renamed in one place.
 *
 * Wording lives in the `Services` messages namespace as `<msg>_title`,
 * `<msg>_subtitle`, `<msg>_desc` and `<msg>_features`; group wording as
 * `group_<msg>_title` and `group_<msg>_desc`. Safe to import from client components.
 */

export const SERVICE_GROUPS = [
  { id: "web-digital", msg: "web_digital" },
  { id: "growth", msg: "growth" },
  { id: "support", msg: "support" },
  { id: "creative", msg: "creative" },
] as const;

export type ServiceGroupId = (typeof SERVICE_GROUPS)[number]["id"];

export const SERVICES = [
  { id: "web", group: "web-digital", msg: "web", detailPage: true, schemaName: "Website Development" },
  { id: "ecommerce", group: "web-digital", msg: "ecommerce", detailPage: true, schemaName: "E-commerce Development" },
  { id: "mobile", group: "web-digital", msg: "mobile", detailPage: true, schemaName: "Web & Mobile Application Development" },
  { id: "booking", group: "web-digital", msg: "booking", detailPage: true, schemaName: "Booking & Reservation Systems" },
  // Automation and AI share one page, /services/ai-automation (`page`); their ids stay for contact and the assistant.
  { id: "automation", group: "web-digital", msg: "automation", detailPage: true, page: "ai-automation", schemaName: "Business Process Automation" },
  { id: "ai", group: "web-digital", msg: "ai", detailPage: false, page: "ai-automation", schemaName: "AI Solutions" },
  { id: "seo", group: "growth", msg: "seo", detailPage: true, schemaName: "SEO" },
  { id: "maintenance", group: "support", msg: "maintenance", detailPage: true, schemaName: "Website Maintenance & Technical Support" },
  { id: "website-repair", group: "support", msg: "repair", detailPage: true, schemaName: "Website Repair & Improvement" },
  { id: "video-editing", group: "creative", msg: "video", detailPage: false, schemaName: "Video Editing" },
  { id: "reels-editing", group: "creative", msg: "reels", detailPage: false, schemaName: "Reels Editing" },
  { id: "graphic-design", group: "creative", msg: "graphic", detailPage: false, schemaName: "Graphic Design" },
] as const satisfies readonly { id: string; group: ServiceGroupId; msg: string; detailPage: boolean; page?: string; schemaName: string }[];

export type Service = (typeof SERVICES)[number];
export type ServiceId = Service["id"];

/** Existing blog articles on the same subject as a service page (contextual links both ways). */
export const SERVICE_ARTICLE: Partial<Record<DetailPageId, string>> = {
  web: "pourquoi-site-web-2026",
  ecommerce: "ecommerce-maroc-opportunites",
  seo: "seo-visible-google-marrakech",
};
export function serviceForArticle(slug: string): DetailPageId | undefined {
  return (Object.keys(SERVICE_ARTICLE) as DetailPageId[]).find((id) => SERVICE_ARTICLE[id] === slug);
}

/** Online shops by slug: `tag` is a display label (translated in the fallback list), so it cannot identify e-commerce. */
const ECOMMERCE_PROJECT_SLUGS = ["tannour", "aylani-parfums", "asrar-lalla"];

/** Service page matching a portfolio project: apps -> mobile/web apps, known shops -> e-commerce, else websites. */
export function serviceForProject(p: { slug: string; category?: string | null }): "web" | "ecommerce" | "mobile" {
  if (p.category === "app") return "mobile";
  return ECOMMERCE_PROJECT_SLUGS.includes(p.slug) ? "ecommerce" : "web";
}

/** Booking has no project category of its own: the portfolio projects built around online booking. */
const SERVICE_PROJECT_SLUGS: Partial<Record<DetailPageId, string[]>> = {
  booking: ["dandana-cabaret", "hammam-nour"],
};

/**
 * Portfolio projects to link from a service page (the reverse of serviceForProject), client work first,
 * at most `max`. Services with no matching projects get none rather than loosely related ones.
 */
export function projectsForService<P extends { slug: string; category?: string | null; kind?: string | null }>(
  slug: DetailPageId,
  projects: P[],
  max = 3,
): P[] {
  const explicit = SERVICE_PROJECT_SLUGS[slug];
  const matches = explicit
    ? projects.filter((p) => explicit.includes(p.slug))
    : slug === "web" || slug === "ecommerce" || slug === "mobile"
      ? projects.filter((p) => serviceForProject(p) === slug)
      : [];
  return [...matches.filter((p) => p.kind === "CLIENT"), ...matches.filter((p) => p.kind !== "CLIENT")].slice(0, max);
}

const pageOf = (s: Service): string => ("page" in s ? s.page : s.id);

/** Detail page slugs (/services/<slug>), in Services-page order. */
export const DETAIL_PAGE_IDS = SERVICES.filter((s) => s.detailPage).map(pageOf) as DetailSlug[];
type DetailSlug = Extract<Service, { detailPage: true }> extends infer S ? (S extends { page: infer P } ? P : S extends { id: infer I } ? I : never) : never;
export type DetailPageId = DetailSlug;

/** The catalog service a detail page is about (its contact preselection, messages key and schema name). */
export function serviceForPage(slug: DetailPageId): Service {
  return SERVICES.find((s) => s.detailPage && pageOf(s) === slug)!;
}

const BY_ID = new Map<string, Service>(SERVICES.map((s) => [s.id, s]));

export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === "string" && BY_ID.has(value);
}

export function getService(id: ServiceId): Service {
  return BY_ID.get(id)!;
}

export function servicesInGroup(group: ServiceGroupId): Service[] {
  return SERVICES.filter((s) => s.group === group);
}

/** Where a service links: its detail page, or its card on the Services page. */
export function serviceHref(id: ServiceId): string {
  const s = getService(id);
  return s.detailPage || "page" in s ? `/services/${pageOf(s)}` : `/services#svc-${id}`;
}

export function groupHref(group: ServiceGroupId): string {
  return `/services#group-${group}`;
}

/** Contact form with the service preselected (see parseServiceParam). */
export function contactHref(id: ServiceId): string {
  return `/contact?service=${id}`;
}

/**
 * Validate a `?service=` value. Anything unknown, malformed or repeated yields
 * null, which means "nothing preselected".
 */
export function parseServiceParam(value: unknown): ServiceId | null {
  if (typeof value !== "string" || value.length > 40) return null;
  const id = value.trim().toLowerCase();
  return isServiceId(id) ? id : null;
}
