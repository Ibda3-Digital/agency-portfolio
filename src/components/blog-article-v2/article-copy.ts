// Blog Article V2 — template labels (design-references/blog-article-v2). Article text, dates and
// categories come from the blog data.
export type ArticleLocale = "fr" | "en" | "ar";

export const BA: Record<ArticleLocale, { breadcrumb: string; toc: string; recent: string; categories: string; published: string; service: string }> = {
  fr: { breadcrumb: "Fil d'Ariane", toc: "Sommaire", recent: "Articles récents", categories: "Catégories", published: "Publié le", service: "Notre service à Marrakech sur ce sujet" },
  en: { breadcrumb: "Breadcrumb", toc: "Contents", recent: "Recent articles", categories: "Categories", published: "Published on", service: "Our service in Marrakech on this topic" },
  ar: { breadcrumb: "مسار التنقل", toc: "محتوى المقال", recent: "مقالات حديثة", categories: "التصنيفات", published: "نُشر في", service: "خدمتنا في مراكش حول هذا الموضوع" },
};

/** The article's `## ` headings (outside code fences), as plain text, in order. */
export function sectionHeadings(markdown: string): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (fence) continue;
    const m = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) out.push(m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim());
  }
  return out;
}
