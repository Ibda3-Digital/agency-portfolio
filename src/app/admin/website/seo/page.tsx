import Link from "next/link";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

/**
 * Website › SEO: what search engines get from the public site, read from the site's own configuration.
 * Read-only: nothing on the public site changes from here.
 */
export default function WebsiteSeoPage() {
  const rows: [string, React.ReactNode][] = [
    ["Site address", SITE_URL],
    ["Languages", routing.locales.map((l) => l.toUpperCase()).join(", ") + ` (default ${routing.defaultLocale.toUpperCase()})`],
    ["Language links (hreflang)", "Every page lists its FR, EN and AR versions, plus x-default (FR)."],
    ["Sitemap", <a key="s" href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--os-accent-ink)] underline">/sitemap.xml</a>],
    ["Robots", <a key="r" href="/robots.txt" target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--os-accent-ink)] underline">/robots.txt</a>],
    ["Pages in the sitemap", "Home, services and each service page, portfolio and each project, blog and each post, about, contact — in every language."],
  ];
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-5 text-[13.5px] sm:grid-cols-[200px_1fr]">
        {rows.map(([k, v]) => (<div key={k} className="contents"><dt className="text-[var(--os-text-muted)]">{k}</dt><dd className="text-[var(--os-text)]">{v}</dd></div>))}
      </dl>
      <p className="text-[13px] text-[var(--os-text-muted)]">
        Page titles and descriptions come from each project and blog post. Edit them in <Link href="/admin/projects" className="font-medium text-[var(--os-accent-ink)] underline">Portfolio</Link> and <Link href="/admin/blog" className="font-medium text-[var(--os-accent-ink)] underline">Blog</Link>.
      </p>
    </div>
  );
}
