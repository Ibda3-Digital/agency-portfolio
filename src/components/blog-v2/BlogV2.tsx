import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { alexandria, tajawal } from "@/components/home-v2/fonts";
import type { BlogPost } from "@/lib/blog";
import BlogBrowser, { type BlogCard } from "./BlogBrowser";
import { BLOG, type BlogLocale } from "./blog-copy";
import s from "./blog.module.css";

// Blog V2 — design-references/blog-v2. Hero art: the homepage glass iD sculpture render
// (qa/homepage-v2/blender/hero_os_render_main_rgba.png) on navy. Covers: crops of existing renders,
// used only when an article has no image of its own.
const ART = "/blog-v2";
const COVER_BY_SLUG: Record<string, string> = {
  "pourquoi-site-web-2026": "site-web",
  "seo-visible-google-marrakech": "seo",
  "ecommerce-maroc-opportunites": "ecommerce",
};
const FALLBACK = ["site-web", "ecommerce", "seo"];
const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-MA" };

function cover(post: BlogPost, i: number): BlogCard["image"] {
  if (post.image) return { src: post.image };
  const k = COVER_BY_SLUG[post.slug] ?? FALLBACK[i % FALLBACK.length];
  const base = `${ART}/cover-${k}`;
  return { src: `${base}-1200.webp`, avif: [`${base}-640.avif`, `${base}-1200.avif`], webp: [`${base}-640.webp`, `${base}-1200.webp`] };
}

export default async function BlogV2({ locale, posts, categories }: { locale: string; posts: BlogPost[]; categories: string[] }) {
  const t = await getTranslations({ locale, namespace: "Blog" });
  const c = BLOG[locale as BlogLocale] ?? BLOG.fr;
  const rtl = locale === "ar";
  const fmt = new Intl.DateTimeFormat(DATE_LOCALE[locale] ?? "fr-FR", { day: "numeric", month: "short", year: "numeric", numberingSystem: "latn" });
  const cards: BlogCard[] = posts.map((p, i) => {
    const d = new Date(`${p.date}T00:00:00Z`);
    return {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category,
      dateIso: p.date,
      dateLabel: Number.isNaN(d.getTime()) ? p.date : fmt.format(d),
      readTime: p.readTime,
      image: cover(p, i),
    };
  });

  return (
    <div className={`${s.wrap} ${alexandria.variable} ${tajawal.variable}`} dir={rtl ? "rtl" : "ltr"} lang={locale} data-blog-cine="">
      <section className={s.hero} aria-labelledby="blog-title">
        <picture className={s.heroArt}>
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-760.avif`} type="image/avif" />
          <source media="(max-width: 760px)" srcSet={`${ART}/hero-760.webp`} type="image/webp" />
          <source srcSet={`${ART}/hero-1400.avif`} type="image/avif" />
          <img src={`${ART}/hero-1400.webp`} alt="" width={1400} height={927} fetchPriority="high" decoding="async" />
        </picture>
        <div className={s.heroInner}>
          <p className={s.eyebrow}>
            <span className={s.sq} aria-hidden />
            {c.eyebrow}
          </p>
          <h1 className={s.h1} id="blog-title">
            {c.h1[0]} <span className={s.blue}>{c.h1[1]}</span>
          </h1>
          <p className={s.lead}>{c.lead}</p>
        </div>
      </section>

      <BlogBrowser posts={cards} categories={categories} copy={c} minRead={t("min_read")} readArticle={t("read_article")} />

      <section className={s.cta} aria-labelledby="blog-cta">
        <div className={s.container}>
          <div className={s.ctaCard}>
            <div>
              <h2 className={s.ctaTitle} id="blog-cta">{t("cta_title")}</h2>
              <p className={s.ctaText}>{t("cta_desc")}</p>
            </div>
            <Link href="/contact" className={s.btnWhite}>
              {t("cta_button")}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={s.arrow}>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
