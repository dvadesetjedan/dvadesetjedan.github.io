import { articleContentBySlug } from "@/data/articleContent/all"
import { articleMetas, type ArticleMeta } from "@/data/articlesIndex"

export type { ArticleMeta }

export type ArticleEntry = ArticleMeta & {
  contentHtml: string
}

export const articles: ArticleEntry[] = articleMetas.map((meta) => ({
  ...meta,
  contentHtml: articleContentBySlug[meta.slug] ?? "",
}))
