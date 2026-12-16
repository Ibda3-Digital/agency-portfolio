import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPostSlugs } from "@/lib/blog";
import { SITE_URL, ORG_REF, pageMetadata } from "@/lib/site";
import { postCover } from "@/components/blog-v2/blog-copy";
import { serializeJsonLd } from "@/lib/json-ld";
import BlogArticleV2 from "@/components/blog-article-v2/BlogArticleV2";

const BASE_URL = SITE_URL;

function BlogPostJsonLd({
  locale,
  slug,
  title,
  excerpt,
  date,
  modified,
  author,
  image,
}: {
  locale: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  modified?: string;
  author: string;
  image: string;
}) {
  const url = `${BASE_URL}/${locale}/blog/${slug}`;
  // Articles are signed by the agency itself (front matter "Ibda3 Digital" / "إبداع ديجيتال"): the business entity.
  const byAgency = /ibda3|إبداع/i.test(author);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: excerpt,
    datePublished: date,
    ...(modified ? { dateModified: modified } : {}),
    url,
    mainEntityOfPage: url,
    image: image.startsWith("http") ? image : `${BASE_URL}${image}`,
    inLanguage: locale,
    isPartOf: { "@id": `${BASE_URL}/${locale}#website` },
    author: byAgency ? ORG_REF : { "@type": "Person", name: author },
    publisher: ORG_REF,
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
    image: post.image ?? postCover(post).webp?.[1],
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
        modified={post.lastModified}
        author={post.author}
        image={postCover(post).webp?.[1] ?? postCover(post).src}
      />
      <BlogArticleV2 post={post} locale={locale} />
    </>
  );
}
