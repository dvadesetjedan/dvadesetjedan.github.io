import { useMemo } from "react"

import type { ArticleEntry } from "@/data/articles"
import type { ArticleMeta } from "@/data/articlesIndex"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { ARTICLES_URL } from "@/data/site"
import {
  articleHref,
  formatArticleDate,
  getArticleCuration,
  isTranslatedArticle,
} from "@/lib/content"
import {
  sanitizeLegacyArticleHtml,
  stripHtml,
  truncateText,
} from "@/lib/text"
import { usePageMeta } from "@/lib/usePageMeta"

const difficultyLabels: Record<NonNullable<ArticleMeta["difficulty"]>, string> = {
  beginner: "Za početnike",
  intermediate: "Srednja razina",
  advanced: "Napredno",
}

const articleTypeLabels: Record<NonNullable<ArticleMeta["type"]>, string> = {
  original: "Izvorni tekst",
  translation: "Prijevod",
  curated: "Kurirano",
  guide: "Vodič",
}

const permissionLabels: Record<
  NonNullable<ArticleMeta["permissionStatus"]>,
  string
> = {
  confirmed: "Potvrđeno",
  "public-domain": "Javno dobro",
  "open-license": "Otvorena licenca",
  unknown: "Nepoznato",
  "not-needed": "Nije potrebno",
}

export function ArticlePage({
  article,
  articles,
}: {
  article: ArticleEntry
  articles: ArticleMeta[]
}) {
  usePageMeta(
    `${article.title} | DvadesetJedan`,
    truncateText(stripHtml(article.excerpt)),
  )

  const curation = getArticleCuration(article.slug)
  const recommendedNext = article.recommendedNextSlugs ?? []
  const externalOriginalUrl = article.originalUrl?.startsWith(
    "https://dvadesetjedan.com/",
  )
    ? undefined
    : article.originalUrl
  const safeContentHtml = useMemo(
    () => sanitizeLegacyArticleHtml(article.contentHtml),
    [article.contentHtml],
  )

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href={ARTICLES_URL}>Svi članci</BackLink>

        <article className="overflow-hidden rounded-[2.2rem] border border-border/80 bg-card/75">
          <div className="flex h-[20rem] w-full items-center justify-center border-b border-border/80 bg-[#070707] px-8 py-10 sm:h-[24rem]">
            <img
              alt=""
              className="h-full max-h-[14rem] w-full object-contain drop-shadow-[0_0_28px_rgba(247,147,26,0.38)] sm:max-h-[17rem]"
              src="/images/twentyone-beacon.svg"
              width={1009}
              height={810}
            />
          </div>

          <div className="px-6 py-8 sm:px-10 sm:py-12">
            <div className="flex flex-wrap gap-2">
              {curation ? (
                <span className="inline-flex rounded-full bg-primary/12 px-3 py-1 text-xs font-medium text-primary-strong">
                  {curation.topic}
                </span>
              ) : null}
              {isTranslatedArticle(article) ? (
                <span className="inline-flex rounded-full bg-foreground/6 px-3 py-1 text-xs font-medium text-muted-foreground">
                  Prijevod
                </span>
              ) : null}
            </div>

            <h1 className="safe-heading mt-5 text-5xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl">
              {article.title}
            </h1>
            {curation ? (
              <p className="mt-4 max-w-3xl text-base leading-8 text-foreground/80">
                {curation.blurb}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="tabular-nums">
                {formatArticleDate(article.date)}
              </span>
              {article.author ? <span>Autor: {article.author}</span> : null}
              {article.translator ? (
                <span>Prijevod: {article.translator}</span>
              ) : null}
              {article.difficulty ? (
                <span>{difficultyLabels[article.difficulty]}</span>
              ) : null}
              {article.readingTimeMinutes ? (
                <span className="tabular-nums">
                  {article.readingTimeMinutes} min čitanja
                </span>
              ) : null}
              {article.tags.length ? (
                <span>{article.tags.join(" • ")}</span>
              ) : null}
              {article.type ? (
                <span>Tip: {articleTypeLabels[article.type]}</span>
              ) : null}
              {article.sourceName ? (
                <span>Izvor: {article.sourceName}</span>
              ) : null}
              {article.permissionStatus &&
              article.permissionStatus !== "unknown" ? (
                <span>
                  Dozvola: {permissionLabels[article.permissionStatus]}
                </span>
              ) : null}
              {externalOriginalUrl ? (
                <a
                  href={externalOriginalUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Originalna objava
                </a>
              ) : null}
            </div>

            {/* Legacy repository-controlled HTML. Migration path: docs/article-migration.md. */}
            <div
              className="wp-content mt-10 text-base leading-8 text-foreground"
              dangerouslySetInnerHTML={{ __html: safeContentHtml }}
            />

            {article.slug === "bitcoin-je-vrijeme" ? (
              <p className="wp-content mt-8 border-t border-border/70 pt-5 text-sm leading-7 text-muted-foreground">
                Tekst i ilustracije: Gigi, licenca{" "}
                <a
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary-strong"
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  CC BY-SA 4.0
                </a>
                .{" "}
                <a
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary-strong"
                  href="https://dergigi.com/2021/01/14/bitcoin-is-time/"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Izvorna objava
                </a>
                .
              </p>
            ) : null}

            {recommendedNext.length ? (
              <section className="mt-10 rounded-[1.5rem] border border-border/80 bg-background/70 px-5 py-5 sm:px-6">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Preporučeno dalje
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {recommendedNext.map((slug) => {
                    const nextArticle = articles.find(
                      (entry) => entry.slug === slug,
                    )

                    return (
                      <a
                        key={slug}
                        className="inline-flex min-h-11 items-center rounded-full border border-border/80 px-4 py-2 text-sm font-medium text-foreground hover:border-primary/40"
                        href={articleHref(slug)}
                      >
                        {nextArticle?.title ?? slug}
                      </a>
                    )
                  })}
                </div>
              </section>
            ) : null}
          </div>
        </article>
      </main>
    </Layout>
  )
}
