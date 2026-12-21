import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { getMessages } from "next-intl/server";
import { CLIENT_NAMESPACES } from "@/i18n/client-namespaces";
import { routing } from "@/i18n/routing";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AssistantWidget from "@/components/assistant/AssistantWidget";
import WhatsAppClickTracker from "@/components/WhatsAppClickTracker";
import { SERVICES } from "@/lib/services-catalog";
import SetLang from "@/components/SetLang";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import EntryLoader from "@/components/EntryLoader";
import CookieConsent from "@/components/CookieConsent";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL, ORG_ID, ORG_REF, localeAlternates } from "@/lib/site";
import { serializeJsonLd } from "@/lib/json-ld";

const BASE_URL = SITE_URL;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // Not a locale (e.g. an unknown /admin/... path caught by [locale]/[...rest]): root metadata only,
  // as before; the layout itself then renders the root 404.
  if (!routing.locales.includes(locale as "fr" | "en" | "ar")) return {};
  const titles: Record<string, string> = {
    en: "Ibda3 Digital — Web Agency Marrakech | Websites, Apps & E-Commerce",
    fr: "Ibda3 Digital — Agence Web Marrakech | Sites Web, Apps & E-Commerce",
    ar: "إبداع ديجيتال — وكالة ويب مراكش | مواقع، تطبيقات وتجارة إلكترونية",
  };
  const descriptions: Record<string, string> = {
    en: "Professional web agency in Marrakech, Morocco. We build custom websites, mobile apps, e-commerce stores and SEO solutions. Free quote.",
    fr: "Agence web professionnelle à Marrakech, Maroc. Création de sites web, applications mobiles, boutiques e-commerce et solutions SEO. Devis gratuit.",
    ar: "وكالة ويب احترافية في مراكش، المغرب. نبني مواقع إلكترونية، تطبيقات موبايل، متاجر إلكترونية وحلول SEO. عرض سعر مجاني.",
  };
  const title = titles[locale] || titles.fr;
  const description = descriptions[locale] || descriptions.fr;
  const url = `${BASE_URL}/${locale}`;

  return {
    title,
    description,
    keywords: locale === "ar" ? [
      "تصميم مواقع مراكش", "وكالة ويب المغرب", "متجر إلكتروني", "تطوير تطبيقات الموبايل",
      "تحسين محركات البحث المغرب", "إنشاء موقع إلكتروني", "شركة برمجة مراكش",
      "تصميم متجر إلكتروني المغرب", "تطوير مواقع الويب", "وكالة تسويق رقمي مراكش",
      "إبداع ديجيتال", "Ibda3 Digital", "Marrakech",
    ] : locale === "en" ? [
      "web agency Marrakech", "website development Morocco", "mobile app development",
      "e-commerce solutions Morocco", "SEO Morocco", "web design Marrakech",
      "digital agency Morocco", "Ibda3 Digital",
    ] : [
      "agence web Marrakech", "création site web Maroc", "développement application mobile",
      "e-commerce Maroc", "SEO Maroc", "agence digitale Marrakech",
      "création site internet Marrakech", "Ibda3 Digital",
    ],
    authors: [{ name: "Ibda3 Digital" }],
    creator: "Ibda3 Digital",
    publisher: "Ibda3 Digital",
    // The locale home; every other page sets its own self-referencing alternates.
    alternates: localeAlternates(locale),
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_MA" : locale === "en" ? "en_US" : "fr_FR",
      url,
      siteName: "Ibda3 Digital",
      title,
      description,
      images: [
        {
          url: `${BASE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Ibda3 Digital — Web Agency Marrakech",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${BASE_URL}/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// Public profiles checked 2026-12-21: the Maps cid is the "Ibda3 Digital" listing (same phone, website ibda3digital.com);
// Instagram and TikTok are the brand's own accounts (their posts link to ibda3digital.com).
const GOOGLE_BUSINESS_PROFILE = "https://www.google.com/maps?cid=15295037669437291083";
const SAME_AS = [
  "https://www.instagram.com/ibda3digital/",
  "https://www.tiktok.com/@ibda3.digital",
  GOOGLE_BUSINESS_PROFILE,
];

function JsonLd({ locale }: { locale: string }) {
  const descs: Record<string, string> = {
    fr: "Agence web à Marrakech spécialisée en création de sites web, applications mobiles et e-commerce.",
    en: "Web agency in Marrakech specializing in website creation, mobile apps and e-commerce.",
    ar: "وكالة ويب في مراكش متخصصة في إنشاء المواقع الإلكترونية وتطبيقات الموبايل والتجارة الإلكترونية.",
  };

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORG_ID,
    name: "Ibda3 Digital",
    alternateName: "إبداع ديجيتال",
    description: descs[locale] || descs.fr,
    url: `${BASE_URL}/${locale}`,
    logo: `${BASE_URL}/brand/logo-ibda3.00aaff.png`,
    image: `${BASE_URL}/og-image.png`,
    telephone: "+212625461645",
    email: "ibda3.digital0@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Marrakech",
      addressCountry: "MA",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 31.6295,
      longitude: -7.9811,
    },
    // Matches the Google Business Profile service areas (Marrakech, Marrakech-Safi); remote work nationwide.
    areaServed: [
      { "@type": "City", name: "Marrakech" },
      { "@type": "AdministrativeArea", name: "Marrakech-Safi" },
      { "@type": "Country", name: "Morocco" },
    ],
    hasMap: GOOGLE_BUSINESS_PROFILE,
    serviceType: SERVICES.map((svc) => svc.schemaName),
    priceRange: "$$",
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: "+212625461645",
      email: "ibda3.digital0@gmail.com",
      areaServed: "MA",
      availableLanguage: ["French", "English", "Arabic"],
    },
    // Profiles only (a wa.me chat link is not one); contact details are in contactPoint.
    sameAs: SAME_AS,
    inLanguage: [locale],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/${locale}#website`,
    // The site name Google shows above results: the brand alone, the same in every language.
    name: "Ibda3 Digital",
    alternateName: ["إبداع ديجيتال", "Ibda3"],
    url: `${BASE_URL}/${locale}`,
    publisher: ORG_REF,
    inLanguage: locale === "ar" ? "ar" : locale === "en" ? "en" : "fr",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(localBusiness) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(website) }}
      />
    </>
  );
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "fr" | "en" | "ar")) {
    notFound();
  }
  // Only the namespaces client components use (about half of each locale's messages), not all of them.
  const messages = await getMessages({ locale });
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      <EntryLoader />
      <SetLang locale={locale} />
      <JsonLd locale={locale} />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary-strong focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold">
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar />
      <Breadcrumbs />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer />
      <AssistantWidget />
      <BackToTop />
      <CookieConsent />
      <WhatsAppClickTracker />
    </NextIntlClientProvider>
  );
}
