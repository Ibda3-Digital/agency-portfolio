import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AboutV2 from "@/components/about-v2/AboutV2";
import { pageMetadata } from "@/lib/site";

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
  return <AboutV2 locale={locale} />;
}
