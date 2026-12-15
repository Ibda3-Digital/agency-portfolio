import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import HomepageV2 from "@/components/homepage-v2/HomepageV2";
import type { HV2Locale } from "@/components/homepage-v2/copy";

// Phase 1 prototype of the homepage redesign (hero + first scroll transition).
// Isolated route: the production homepage is untouched, and this page is never indexed.
const jakartaText = Plus_Jakarta_Sans({
  variable: "--font-hv2",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ibda3 Digital — Homepage V2 (prototype)",
  robots: { index: false, follow: false },
};

export default async function HomepageV2Lab({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!["fr", "en", "ar"].includes(locale)) notFound();
  return (
    <div className={jakartaText.variable}>
      <HomepageV2 locale={locale as HV2Locale} />
    </div>
  );
}
