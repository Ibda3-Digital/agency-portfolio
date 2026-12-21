import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AboutV2 from "@/components/about-v2/AboutV2";
import { pageMetadata, FOUNDER_ID, ORG_REF, SITE_URL } from "@/lib/site";
import { serializeJsonLd } from "@/lib/json-ld";
import { ABOUT, type AboutLocale } from "@/components/about-v2/about-copy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return pageMetadata({ locale, path: "/about", title: t("about_title"), description: t("about_desc") });
}

// About V2 (design-references/about-v2). The previous layout is in git history (before this commit) for rollback.
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const f = (ABOUT[locale as AboutLocale] ?? ABOUT.fr).founder;
  // Founder: name, role and a short description of his work only (no credentials or experience claims).
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: f.name,
    jobTitle: f.role,
    worksFor: ORG_REF,
    url: `${SITE_URL}/${locale}/about`,
    description: f.text,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(person) }} />
      <AboutV2 locale={locale} />
    </>
  );
}
