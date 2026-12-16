import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PortfolioV2 from "@/components/portfolio-v2/PortfolioV2";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return pageMetadata({ locale, path: "/portfolio", title: t("portfolio_title"), description: t("portfolio_desc") });
}

// The previous grid (src/components/PortfolioGrid.tsx) is kept for rollback.
export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <PortfolioV2 locale={locale} />;
}
