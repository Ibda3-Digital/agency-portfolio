import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { PRICE_FAQ, pricingCopy, servicePriceFacts, type PriceLocale } from "@/lib/pricing";
import { SX, SECTOR_SLUGS, type SxLocale } from "@/components/sector-v2/sector-copy";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SITE_URL, ORG_REF, pageMetadata } from "@/lib/site";
import { DETAIL_PAGE_IDS, SERVICE_ARTICLE, contactHref, projectsForService, serviceForPage } from "@/lib/services-catalog";
import { getVisibleProjects } from "@/lib/dal";
import { getPostBySlug } from "@/lib/blog";
import { SD, type SdLocale } from "@/components/service-detail-v2/service-detail-copy";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ServiceDetailV2 from "@/components/service-detail-v2/ServiceDetailV2";
import { serializeJsonLd } from "@/lib/json-ld";

// Services with their own page come from the shared catalog.
const SLUGS = DETAIL_PAGE_IDS;
type Slug = (typeof SLUGS)[number];

const BASE_URL = SITE_URL;

function FaqJsonLd({ items }: { items: { q: string; a: string }[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />;
}

function ServiceJsonLd({ locale, slug, name, description }: { locale: string; slug: string; name: string; description: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${BASE_URL}/${locale}/services/${slug}`,
    "@id": `${BASE_URL}/${locale}/services/${slug}#service`,
    provider: ORG_REF,
    areaServed: [
      { "@type": "City", name: "Marrakech" },
      { "@type": "Country", name: "Morocco" },
    ],
    serviceType: name,
    inLanguage: locale,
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
  const t = await getTranslations({ locale, namespace: "Seo" });
  const key = serviceForPage(slug as Slug).msg;
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: t(`${key}_title`),
    description: t(`${key}_desc`),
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
  const service = serviceForPage(slug as Slug);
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

  // FAQ answers restate this page's own facts (location, tools, steps): nothing new is claimed.
  const sd = SD[(["fr", "en", "ar"].includes(locale) ? locale : "fr") as SdLocale];
  const brief = sd.brief;
  const colon = locale === "fr" ? " : " : ": ";
  // Web and mobile carry their approved FAQ; the visible list and FAQPage JSON-LD share this array.
  const pl = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as PriceLocale;
  const priceRows = servicePriceFacts(pl, slug as Slug);
  const faq = sd.commercial[slug as Slug]?.faq ?? [
    ...(PRICE_FAQ[pl][slug as Slug] ?? []),
    { q: brief.qWhere, a: brief.whereText },
    { q: brief.qTools, a: `${tools.join(", ")}.` },
    { q: brief.qSteps, a: steps.map((st, i) => `${i + 1}. ${st.title}${colon}${st.desc}`).join(" ") },
  ];
  const related = DETAIL_PAGE_IDS.filter((id) => id !== slug).map((id) => ({ href: `/services/${id}`, label: sv(`${serviceForPage(id).msg}_title`) }));
  const articleSlug = SERVICE_ARTICLE[slug as Slug];
  const post = articleSlug ? await getPostBySlug(articleSlug, locale) : null;
  const article = post ? { href: `/blog/${articleSlug}`, label: post.title } : undefined;
  const sxLocale = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as SxLocale;
  const projects = projectsForService(slug as Slug, await getVisibleProjects(locale)).map((pr) => ({
    href: `/portfolio/${pr.slug}`,
    label: pr.title,
  }));

  return (
    <>
      <ServiceJsonLd
        locale={locale}
        slug={slug}
        name={t(`${key}_title`)}
        description={t(`${key}_intro`)}
      />
      <FaqJsonLd items={faq} />
      {/* Same box as the layout instance (see the case-study page); adds the service name as the last item. */}
      <div className="flex flex-col">
        <Breadcrumbs childTitle={t(`${key}_title`)} />
      </div>
      <ServiceDetailV2
        faq={faq}
        related={related}
        article={article}
        projects={projects}
        price={priceRows.length ? { rows: priceRows, note: pricingCopy(pl).note } : undefined}
        sectors={slug === "web" || slug === "booking" ? SECTOR_SLUGS.map((sx) => ({ href: `/creation-site-web/${sx}`, label: SX[sxLocale][sx].h1 })) : undefined}
        locale={locale}
        slug={slug as Slug}
        title={t(`${key}_title`)}
        heading={t(`${key}_h1`)}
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
        contactHref={contactHref(serviceForPage(slug as Slug).id)}
        waUrl={waUrl}
        waLabel={home("cta_wa")}
        home={nav("home")}
        services={nav("services")}
      />
    </>
  );
}
