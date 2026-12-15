import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPostSlugs } from "@/lib/blog";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { serializeJsonLd } from "@/lib/json-ld";
import BlogArticleV2 from "@/components/blog-article-v2/BlogArticleV2";

const BASE_URL = SITE_URL;

function BlogPostJsonLd({
  locale,
  slug,
  title,
  excerpt,
  date,
  author,
}: {
  locale: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: excerpt,
    datePublished: date,
    url: `${BASE_URL}/${locale}/blog/${slug}`,
    inLanguage: locale,
    author: { "@type": "Organization", name: author },
    publisher: {
      "@type": "Organization",
      name: "Ibda3 Digital",
      url: BASE_URL,
      logo: { "@type": "ImageObject", url: `${BASE_URL}/icon.png` },
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs("fr");
  const locales = ["fr", "en", "ar"];
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug, locale);
  if (!post) notFound(); // 404 metadata (noindex), not the layout's

  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: `${post.title} — Ibda3 Digital`,
    description: post.excerpt,
    type: "article",
    image: post.image,
    article: { publishedTime: post.date || undefined, authors: [post.author] },
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug, locale);
  if (!post) notFound();

  return (
    <>
      <BlogPostJsonLd
        locale={locale}
        slug={slug}
        title={post.title}
        excerpt={post.excerpt}
        date={post.date}
        author={post.author}
      />
      <BlogArticleV2 post={post} locale={locale} />
    </>
  );
}
