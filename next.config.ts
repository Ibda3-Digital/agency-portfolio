import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { DETAIL_PAGE_IDS } from "./src/lib/services-catalog";
import { SITE_URL } from "./src/lib/site";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Self-hosted Docker image only (NEXT_OUTPUT=standalone); Vercel builds are unchanged.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  images: {
    remotePatterns: [
      { hostname: "opengraph.githubassets.com" },
      // Admin-uploaded project covers (Vercel Blob, public store).
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/projects/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  // Private areas: never indexed, even if a URL leaks.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/admin/:path*", headers: noindex },
      { source: "/sign/:path*", headers: noindex },
    ];
  },
  // Unprefixed public pages → French with a permanent 308, so Google keeps the /fr URL as canonical.
  // Only known page paths: "/" keeps the middleware's language detection, anything else falls through to it.
  async redirects() {
    const pages = ["/services", "/portfolio", "/blog", "/about", "/contact", "/privacy", "/diagnostic-gratuit"];
    return [
      // The old Vercel hostname still served full copies of the site (Google indexed some, shown as "Vercel").
      // Pages move permanently to the real domain; API routes are left alone (webhooks, crons).
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host" as const, value: "ibda3-digital.vercel.app" }],
        destination: `${SITE_URL}/:path`,
        permanent: true,
      },
      ...pages.map((source) => ({ source, destination: `/fr${source}`, permanent: true })),
      { source: `/services/:slug(${DETAIL_PAGE_IDS.join("|")})`, destination: "/fr/services/:slug", permanent: true },
      { source: "/portfolio/:slug([a-z0-9-]+)", destination: "/fr/portfolio/:slug", permanent: true },
      { source: "/creation-site-web/:sector([a-z0-9-]+)", destination: "/fr/creation-site-web/:sector", permanent: true },
      { source: "/blog/:slug([a-z0-9-]+)", destination: "/fr/blog/:slug", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
