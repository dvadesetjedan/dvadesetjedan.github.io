import { ArrowUpRight, Clock } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import { articleHref, getArticleCuration } from "@/lib/content"
import { withBasePath } from "@/lib/routes"

function languageCode(variant?: ArticleMeta["languageVariant"]) {
  if (variant === "hr") return "HR"
  if (variant === "sr-latn") return "SR"
  if (variant === "bs") return "BS"
  if (variant === "me") return "ME"
  return undefined
}

export function ArticleCard({
  article,
  featured = false,
}: {
  article: ArticleMeta
  featured?: boolean
}) {
  const curation = getArticleCuration(article.slug)
  const hasEditorialCover =
    Boolean(article.image) && !article.image.endsWith("/social-preview.svg")
  const langTag = languageCode(article.languageVariant)

  const bylineParts = [
    article.author,
    article.originalYear ? `${article.originalYear}.` : undefined,
  ].filter(Boolean)

  return (
    <a
      className="group flex h-full flex-col overflow-hidden rounded-[1.35rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.985] motion-reduce:transition-none"
      href={articleHref(article.slug)}
    >
      {hasEditorialCover ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0d0f12]">
          <img
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            decoding="async"
            height={720}
            loading="lazy"
            src={withBasePath(article.image)}
            width={1280}
          />
          {langTag ? (
            <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/15 bg-black/75 px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.08em] text-white/90 backdrop-blur">
              {langTag}
            </span>
          ) : null}
          {article.readingTimeMinutes ? (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur tabular-nums">
              <Clock className="size-3 text-[#f7931a]" />
              {article.readingTimeMinutes} min
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {curation ? (
              <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 font-medium text-primary-strong">
                {curation.topic}
              </span>
            ) : null}
            {bylineParts.length > 0 ? (
              <span className="text-muted-foreground">
                {bylineParts.join(" · ")}
              </span>
            ) : null}
          </div>
          {!hasEditorialCover && article.readingTimeMinutes ? (
            <span className="text-muted-foreground tabular-nums">
              {article.readingTimeMinutes} min
            </span>
          ) : null}
        </div>

        <h3
          className={`mt-3 font-semibold tracking-[-0.03em] text-foreground transition-colors group-hover:text-primary-strong ${
            featured ? "text-2xl leading-tight" : "text-xl leading-snug"
          }`}
        >
          {article.title}
        </h3>

        {curation ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {curation.blurb}
          </p>
        ) : (
          <div
            className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: article.excerpt }}
          />
        )}

        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-primary-strong">
          {(article.readingTimeMinutes ?? 0) <= 1
            ? "Čitaj bilješku"
            : "Čitaj esej"}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </div>
    </a>
  )
}
