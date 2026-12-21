"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { HiChevronRight } from "react-icons/hi2";
import { SITE_URL } from "@/lib/site";
import { serializeJsonLd } from "@/lib/json-ld";

const BASE_URL = SITE_URL;

const PAGE_KEYS: Record<string, string> = {
  services: "services",
  portfolio: "portfolio",
  blog: "blog",
  about: "about",
  contact: "contact",
  privacy: "privacy", // label from Footer.privacy (not a Nav item)
};

// Case-study and service pages render their own instance with the page title (childTitle: the project
// title from the database, or the service name); the layout instance stays out of the way on those routes.
export default function Breadcrumbs({ childTitle }: { childTitle?: string } = {}) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("Nav");
  const footer = useTranslations("Footer");

  const segments = pathname.replace(/^\//, "").split("/");
  const slug = segments[0];
  const subSlug = segments[1];
  const pageKey = PAGE_KEYS[slug];

  if (!pageKey || pathname === "/") return null;

  const onChildRoute = (slug === "portfolio" || slug === "services") && Boolean(subSlug);
  if (onChildRoute && !childTitle) return null;
  const hasChild = onChildRoute && Boolean(childTitle);
  const pageName = slug === "privacy" ? footer("privacy") : t(pageKey);

  const items = [
    {
      "@type": "ListItem" as const,
      position: 1,
      name: t("home"),
      item: `${BASE_URL}/${locale}`,
    },
    {
      "@type": "ListItem" as const,
      position: 2,
      name: pageName,
      item: `${BASE_URL}/${locale}/${slug}`,
    },
  ];

  if (hasChild && childTitle) {
    items.push({
      "@type": "ListItem" as const,
      position: 3,
      name: childTitle,
      item: `${BASE_URL}/${locale}/${slug}/${subSlug}`,
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <nav
        aria-label="Breadcrumb"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4"
      >
        <ol className="flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase text-text-muted">
          <li>
            <Link href="/" className="hover:text-primary transition-colors">
              {t("home")}
            </Link>
          </li>
          <li aria-hidden="true">
            <HiChevronRight className="w-3 h-3" />
          </li>
          {hasChild ? (
            <>
              <li>
                <Link href={`/${slug}`} className="hover:text-primary transition-colors">
                  {pageName}
                </Link>
              </li>
              <li aria-hidden="true">
                <HiChevronRight className="w-3 h-3" />
              </li>
              <li>
                <span className="text-foreground">{childTitle}</span>
              </li>
            </>
          ) : (
            <li>
              <span className="text-foreground">{pageName}</span>
            </li>
          )}
        </ol>
      </nav>
    </>
  );
}
