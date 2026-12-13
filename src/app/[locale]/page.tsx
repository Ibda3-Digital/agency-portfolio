import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import HomepageV2 from "@/components/homepage-v2/HomepageV2";
import HomeSections from "@/components/homepage-v2/HomeSections";
import type { HV2Locale } from "@/components/homepage-v2/copy";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  return pageMetadata({ locale, title: t("meta_title"), description: t("hero_subtitle") });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const l = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as HV2Locale;
  // Redesign V2: pre-rendered hero + scroll transition, then sections 03–06 on live data.
  return (
    <>
      <HomepageV2 locale={l} embedded />
      <HomeSections locale={l} />
    </>
  );
}
