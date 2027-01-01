import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, Clock, FileDown } from "lucide-react"

import type { ArticleEntry } from "@/data/articles"
import type { ArticleMeta } from "@/data/articlesIndex"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { ARTICLES_URL, articleCurations } from "@/data/site"
import {
  articleHref,
  getArticleCuration,
  isTranslatedArticle,
} from "@/lib/content"
import { withBasePath } from "@/lib/routes"
import { prepareArticleContent, stripHtml, truncateText } from "@/lib/text"
import { usePageMeta } from "@/lib/usePageMeta"

const languageLabels: Record<
  NonNullable<ArticleMeta["languageVariant"]>,
  string
> = {
  hr: "HR",
  "sr-latn": "SR",
  bs: "BS",
  me: "ME",
  regional: "HR",
  en: "EN",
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
    article.shareDescription ?? truncateText(stripHtml(article.excerpt)),
    {
      image: article.image,
      ogDescription:
        article.shareDescription ?? truncateText(stripHtml(article.excerpt)),
      ogType: "article",
    },
  )

  const progressRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const desktopTocRef = useRef<HTMLElement>(null)

  const curation = getArticleCuration(article.slug)
  const externalOriginalUrl = article.originalUrl?.startsWith(
    "https://dvadesetjedan.com/",
  )
    ? undefined
    : article.originalUrl

  const hasEditorialCover =
    Boolean(article.image) && !article.image.endsWith("/social-preview.svg")

  const prepared = useMemo(
    () => prepareArticleContent(article.contentHtml),
    [article.contentHtml],
  )
  const readingMinutes =
    article.readingTimeMinutes ?? prepared.readingTimeMinutes

  const [progressRatio, setProgressRatio] = useState(0)
  const remainingMinutes = Math.max(
    0,
    Math.ceil(readingMinutes * (1 - progressRatio)),
  )

  const nextArticle = useMemo(() => {
    const preferredSlug = article.recommendedNextSlugs?.[0]
    if (preferredSlug && preferredSlug !== article.slug) {
      const found = articles.find((entry) => entry.slug === preferredSlug)
      if (found) return found
    }

    const currentIndex = articleCurations.findIndex(
      (entry) => entry.slug === article.slug,
    )
    if (currentIndex >= 0) {
      const nextSlug =
        articleCurations[(currentIndex + 1) % articleCurations.length]?.slug
      if (nextSlug && nextSlug !== article.slug) {
        const found = articles.find((entry) => entry.slug === nextSlug)
        if (found) return found
      }
    }

    return articles.find((entry) => entry.slug !== article.slug)
  }, [article.recommendedNextSlugs, article.slug, articles])

  const nextCuration = nextArticle
    ? getArticleCuration(nextArticle.slug)
    : undefined

  useEffect(() => {
    const progressEl = progressRef.current
    const bodyEl = contentRef.current

    let removeProgressFallback: (() => void) | undefined
    if (progressEl) {
      const updateProgress = () => {
        let ratio = 0
        if (bodyEl) {
          const rect = bodyEl.getBoundingClientRect()
          const bodyTop = window.scrollY + rect.top
          const bodyHeight = bodyEl.offsetHeight
          const start = Math.max(0, bodyTop - 120)
          const end = Math.max(start + 1, bodyTop + bodyHeight - window.innerHeight * 0.72)
          ratio = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)))
        } else {
          const scrollable =
            document.documentElement.scrollHeight - window.innerHeight
          ratio =
            scrollable > 0
              ? Math.min(1, Math.max(0, window.scrollY / scrollable))
              : 0
        }

        progressEl.style.transform = `scaleX(${ratio})`
        setProgressRatio((prev) =>
          Math.abs(prev - ratio) >= 0.02 || ratio === 0 || ratio === 1
            ? ratio
            : prev,
        )
      }

      updateProgress()
      window.addEventListener("scroll", updateProgress, { passive: true })
      window.addEventListener("resize", updateProgress, { passive: true })
      removeProgressFallback = () => {
        window.removeEventListener("scroll", updateProgress)
        window.removeEventListener("resize", updateProgress)
      }
    }

    const navEl = desktopTocRef.current
    if (!navEl || !bodyEl || prepared.headings.length < 2) {
      return () => {
        removeProgressFallback?.()
      }
    }

    const links = [...navEl.querySelectorAll<HTMLAnchorElement>("a[href^='#']")]
    if (!links.length) {
      return () => {
        removeProgressFallback?.()
      }
    }

    const headingElements = prepared.headings
      .map((heading) => bodyEl.querySelector<HTMLElement>(`#${heading.id}`))
      .filter((el): el is HTMLElement => Boolean(el))

    if (!headingElements.length) {
      return () => {
        removeProgressFallback?.()
      }
    }

    const setActiveId = (activeId: string) => {
      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeId}`
        link.classList.toggle("target-current", isActive)
        link.setAttribute("aria-current", isActive ? "true" : "false")
      })
    }

    setActiveId(headingElements[0].id)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible?.target.id) {
          setActiveId(visible.target.id)
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    )

    headingElements.forEach((heading) => observer.observe(heading))

    return () => {
      removeProgressFallback?.()
      observer.disconnect()
    }
  }, [prepared.headings])

  useEffect(() => {
    const eagerizeBodyImages = () => {
      contentRef.current?.querySelectorAll("img").forEach((img) => {
        img.loading = "eager"
        img.decoding = "sync"
      })
    }
    window.addEventListener("beforeprint", eagerizeBodyImages)
    return () => {
      window.removeEventListener("beforeprint", eagerizeBodyImages)
    }
  }, [])

  const handleExportPdf = async () => {
    const imgs = [...(contentRef.current?.querySelectorAll("img") ?? [])]
    if (imgs.length) {
      await Promise.all(
        imgs.map(
          (img) =>
            new Promise<void>((resolve) => {
              img.loading = "eager"
              img.decoding = "sync"
              if (img.complete) {
                resolve()
                return
              }
              const timer = window.setTimeout(resolve, 2500)
              const done = () => {
                window.clearTimeout(timer)
                resolve()
              }
              img.addEventListener("load", done, { once: true })
              img.addEventListener("error", done, { once: true })
            }),
        ),
      )
    }
    window.print()
  }

  const hasToc = prepared.headings.length >= 2
  const languageLabel = article.languageVariant
    ? languageLabels[article.languageVariant]
    : undefined

  return (
    <Layout>
      <div
        aria-hidden="true"
        className="reading-progress-bar"
        ref={progressRef}
      />

      <main
        className={`article-print-scope mx-auto px-5 pb-16 pt-8 sm:px-8 sm:pt-12 ${
          hasToc ? "max-w-7xl" : "max-w-4xl"
        }`}
      >
        <div className="article-print-hide">
          <BackLink href={ARTICLES_URL}>Svi članci</BackLink>
        </div>

        <div
          className={
            hasToc
              ? "article-print-grid grid gap-10 xl:grid-cols-[minmax(0,1fr)_17.5rem] xl:items-start"
              : undefined
          }
        >
          <article
            className="min-w-0 rounded-none bg-transparent px-0 py-2 shadow-none sm:rounded-[1.75rem] sm:bg-card/85 sm:px-10 sm:py-12 sm:shadow-[var(--shadow-border)]"
            lang={article.languageVariant === "sr-latn" ? "sr-Latn" : undefined}
          >
            <header className="article-print-header mx-auto max-w-[64ch] border-b border-border/75 pb-7">
              <div className="article-print-masthead hidden items-center justify-between border-b border-border/80 pb-2.5 text-[8.5pt] font-medium uppercase tracking-[0.14em] text-muted-foreground print:flex">
                <span className="font-bold text-foreground">
                  DVADESETJEDAN
                  <span className="article-print-masthead-dot text-[#f7931a]">
                    .
                  </span>
                </span>
                <span>dvadesetjedan.com · Članci</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="article-print-pills flex flex-wrap items-center gap-2">
                  {curation ? (
                    <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary-strong">
                      {curation.topic}
                    </span>
                  ) : null}
                  {isTranslatedArticle(article) ? (
                    <span className="inline-flex rounded-full bg-foreground/6 px-3 py-1 text-xs font-medium text-muted-foreground">
                      Prijevod
                    </span>
                  ) : null}
                  {languageLabel ? (
                    <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.08em] text-foreground">
                      {languageLabel}
                    </span>
                  ) : null}
                </div>

                <button
                  className={`article-print-hide inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] ${
                    hasToc ? "xl:hidden" : ""
                  }`}
                  onClick={() => void handleExportPdf()}
                  type="button"
                >
                  <FileDown className="size-3.5 text-primary-strong" />
                  Spremi kao PDF
                </button>
              </div>

              <h1 className="safe-heading mt-5 text-3xl font-semibold leading-[1.08] tracking-[-0.038em] text-foreground sm:text-5xl">
                {article.title}
              </h1>

              {curation ? (
                <p className="article-print-blurb mt-4 text-lg leading-8 text-muted-foreground sm:text-xl">
                  {curation.blurb}
                </p>
              ) : null}

              <div className="article-print-meta mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                {article.author ? (
                  <span className="font-medium text-foreground">
                    {article.author}
                  </span>
                ) : null}
                {article.originalYear ? (
                  <span className="tabular-nums">{article.originalYear}.</span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                  <Clock className="size-3.5 text-primary-strong" />
                  {readingMinutes} min čitanja
                </span>
                {article.translator ? (
                  <span>Prijevod: {article.translator}</span>
                ) : null}
              </div>

              {hasEditorialCover ? (
                <figure className="article-print-cover mt-7 overflow-hidden rounded-[1.2rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
                  <img
                    alt={article.title}
                    className="aspect-[16/9] w-full object-cover"
                    decoding="async"
                    fetchPriority="high"
                    height={720}
                    loading="eager"
                    src={withBasePath(article.image)}
                    width={1280}
                  />
                </figure>
              ) : null}
            </header>

            {hasToc ? (
              <details className="article-print-hide mx-auto mt-7 max-w-[64ch] rounded-[1.15rem] bg-background/80 px-5 py-3 shadow-[var(--shadow-border)] xl:hidden">
                <summary className="disclosure-summary cursor-pointer text-sm font-semibold text-foreground">
                  <span>
                    Sadržaj članka ({prepared.headings.length})
                    {readingMinutes >= 10 && progressRatio > 0.05 && progressRatio < 0.98
                      ? ` · ~${remainingMinutes} min do kraja`
                      : ""}
                  </span>
                </summary>
                <nav aria-label="Sadržaj članka na mobitelu" className="mt-3">
                  <ol className="space-y-2 border-l border-border/80 pl-4 text-sm text-muted-foreground">
                    {prepared.headings.map((heading) => (
                      <li key={heading.id}>
                        <a
                          className="inline-flex min-h-9 items-center py-1 hover:text-foreground"
                          href={`#${heading.id}`}
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </details>
            ) : null}

            {/* Legacy repository-controlled HTML. Migration path: docs/article-migration.md. */}
            <div
              className="wp-content mt-9 text-foreground"
              dangerouslySetInnerHTML={{ __html: prepared.html }}
              ref={contentRef}
            />

            {/* Quiet colophon — stays visible in PDF print export */}
            <footer className="article-print-footer mx-auto mt-10 max-w-[64ch] border-t border-border/70 pt-5 text-xs leading-6 text-muted-foreground">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p>
                  {article.author ? `Autor: ${article.author}` : "DvadesetJedan"}
                  {article.sourceName ? ` · Izvor: ${article.sourceName}` : ""}
                  {article.originalYear ? ` (${article.originalYear}.)` : ""}
                  {article.slug === "bitcoin-je-vrijeme" ? (
                    <>
                      {" · Licenca "}
                      <a
                        className="underline underline-offset-4 hover:text-foreground"
                        href="https://creativecommons.org/licenses/by-sa/4.0/"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        CC BY-SA 4.0
                      </a>
                    </>
                  ) : null}
                </p>

                {externalOriginalUrl ? (
                  <a
                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary-strong"
                    href={externalOriginalUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Izvorna objava
                  </a>
                ) : null}
              </div>
              {externalOriginalUrl ? (
                <p className="mt-1 hidden break-all text-[8.5pt] text-muted-foreground print:block">
                  Izvor: {externalOriginalUrl}
                </p>
              ) : null}
              <p className="mt-1 hidden text-[8.5pt] text-muted-foreground print:block">
                dvadesetjedan.com/clanci/{article.slug}/
              </p>
            </footer>

            {/* Single deliberately paired next essay */}
            {nextArticle ? (
              <section className="article-print-hide mx-auto mt-12 max-w-[64ch] border-t border-border/75 pt-9">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Sljedeći tekst za čitanje
                </p>
                <a
                  className="group mt-3 grid overflow-hidden rounded-[1.25rem] bg-background/85 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none sm:grid-cols-[12rem_minmax(0,1fr)]"
                  href={articleHref(nextArticle.slug)}
                >
                  {nextArticle.image &&
                  !nextArticle.image.endsWith("/social-preview.svg") ? (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0d0f12] sm:aspect-auto sm:h-full">
                      <img
                        alt={nextArticle.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                        loading="lazy"
                        src={withBasePath(nextArticle.image)}
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {nextCuration ? (
                          <span className="font-semibold uppercase tracking-[0.14em] text-primary-strong">
                            {nextCuration.topic}
                          </span>
                        ) : null}
                        {nextArticle.readingTimeMinutes ? (
                          <span className="tabular-nums">
                            · {nextArticle.readingTimeMinutes} min
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.025em] text-foreground group-hover:text-primary-strong">
                        {nextArticle.title}
                      </h2>
                      {nextCuration ? (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {nextCuration.blurb}
                        </p>
                      ) : null}
                    </div>

                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-strong">
                      Nastavi čitati
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </span>
                  </div>
                </a>
              </section>
            ) : null}
          </article>

          {hasToc ? (
            <aside className="article-print-hide hidden xl:sticky xl:top-28 xl:block">
              <div className="rounded-[1.5rem] bg-card/85 px-5 py-5 shadow-[var(--shadow-border)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Sadržaj
                  </p>
                  <span className="text-xs font-medium text-primary-strong tabular-nums">
                    {progressRatio >= 0.98
                      ? "Pročitano"
                      : progressRatio > 0.04
                        ? `~${remainingMinutes} min`
                        : `${readingMinutes} min`}
                  </span>
                </div>
                <nav
                  aria-label="Sadržaj članka"
                  className="article-toc mt-4"
                  ref={desktopTocRef}
                >
                  <ul className="space-y-1 text-sm">
                    {prepared.headings.map((heading) => (
                      <li key={heading.id}>
                        <a
                          className="block border-l-2 border-border/70 py-1.5 pl-3 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
                          href={`#${heading.id}`}
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="mt-4 border-t border-border/60 pt-3.5">
                  <button
                    className="inline-flex w-full min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong"
                    onClick={() => void handleExportPdf()}
                    type="button"
                  >
                    <FileDown className="size-3.5 text-primary-strong" />
                    Spremi kao PDF
                  </button>
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </main>
    </Layout>
  )
}
