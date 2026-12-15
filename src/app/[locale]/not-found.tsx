import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import NotFoundV2 from "@/components/not-found-v2/NotFoundV2";

// Localized 404 inside the site layout (navbar + footer): unknown pages (via [...rest]) and
// notFound() from missing project, service, sector and article slugs. Next keeps the 404 status
// and adds noindex. Admin and invalid-locale 404s still use app/not-found.tsx.
// The locale layout's metadata says "index, follow"; a 404 must stay out of search results.
export const metadata: Metadata = { title: "404 — Ibda3 Digital", robots: { index: false, follow: false } };

export default async function LocaleNotFound() {
  const locale = await getLocale().catch(() => "fr");
  return <NotFoundV2 locale={locale} />;
}
