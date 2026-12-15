import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { DETAIL_PAGE_IDS, contactHref, getService } from "@/lib/services-catalog";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ServiceDetailV2 from "@/components/service-detail-v2/ServiceDetailV2";
import { serializeJsonLd } from "@/lib/json-ld";

// Services with their own page come from the shared catalog.
const SLUGS = DETAIL_PAGE_IDS;
type Slug = (typeof SLUGS)[number];

const BASE_URL = SITE_URL;

function ServiceJsonLd({ locale, slug, name, description }: { locale: string; slug: string; name: string; description: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${BASE_URL}/${locale}/services/${slug}`,
    provider: {
      "@type": "ProfessionalService",
      name: "Ibda3 Digital",
      url: `${BASE_URL}/${locale}`,
      telephone: "+212625461645",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Marrakech",
        addressCountry: "MA",
      },
    },
    areaServed: {
      "@type": "Country",
      name: "Morocco",
    },
    serviceType: name,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!SLUGS.includes(slug as Slug)) notFound(); // 404 metadata (noindex), not the layout's
  const t = await getTranslations({ locale, namespace: "ServiceDetail" });
  const key = getService(slug as Slug).msg;
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: `${t(`${key}_title`)} — Ibda3 Digital`,
    description: t(`${key}_intro`),
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!SLUGS.includes(slug as Slug)) notFound();

  const t = await getTranslations({ locale, namespace: "ServiceDetail" });
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const sv = await getTranslations({ locale, namespace: "Services" });
  const wa = await getTranslations({ locale, namespace: "WhatsApp" });
  const home = await getTranslations({ locale, namespace: "HomeV2" });
  const service = getService(slug as Slug);
  // ServiceDetail copy is keyed by the catalog message key (website-repair → repair_*).
  const key = service.msg;
  const waUrl = buildWhatsAppUrl(wa("prefill_service", { service: sv(`${key}_title`) }));

  const features = t(`${key}_features`).split(",").map((f) => f.trim());
  // Web keeps its full four-step "idea to launch" process; the others their three steps.
  const isWeb = key === "web";
  const steps = isWeb
    ? [1, 2, 3, 4].map((n) => ({ title: t(`web_process_s${n}`), desc: t(`web_process_s${n}_d`) }))
    : [1, 2, 3].map((n) => ({ title: t(`${key}_step${n}_title`), desc: t(`${key}_step${n}_desc`) }));
  const tools = t(`${key}_tools`).split(",").map((tool) => tool.trim());

  return (
    <>
      <ServiceJsonLd
        locale={locale}
        slug={slug}
        name={t(`${key}_title`)}
        description={t(`${key}_intro`)}
      />
      <ServiceDetailV2
        locale={locale}
        slug={slug as Slug}
        title={t(`${key}_title`)}
        tagline={t(`${key}_tagline`)}
        intro={t(`${key}_intro`)}
        featuresLabel={t("features_label")}
        featuresTitle={t(`${key}_features_title`)}
        features={features}
        processLabel={isWeb ? t("web_process_kicker") : t("process_label")}
        processTitle={isWeb ? t("web_process_title") : t("process_title")}
        steps={steps}
        toolsLabel={t("tools_label")}
        tools={tools}
        ctaTitle={t("cta_title")}
        ctaDesc={t("cta_desc")}
        ctaButton={t("cta_button")}
        contactHref={contactHref(slug as Slug)}
        waUrl={waUrl}
        waLabel={home("cta_wa")}
        home={nav("home")}
        services={nav("services")}
      />
    </>
  );
}
