import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAllPosts, getAllCategories } from "@/lib/blog";
import BlogV2 from "@/components/blog-v2/BlogV2";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });
  return pageMetadata({ locale, path: "/blog", title: `${t("title")} — Ibda3 Digital`, description: t("subtitle") });
}

// Blog V2 (design-references/blog-v2). The previous list (src/components/BlogList.tsx) is kept for rollback.
export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const posts = await getAllPosts(locale);
  const categories = await getAllCategories(locale);
  return <BlogV2 locale={locale} posts={posts} categories={categories} />;
}
