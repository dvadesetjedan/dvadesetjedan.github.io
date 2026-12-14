import { useEffect, useMemo, useRef } from "react"
import { ArrowRight, Compass, Send, ShieldCheck } from "lucide-react"

import type { ArticleEntry } from "@/data/articles"
import type { ArticleMeta } from "@/data/articlesIndex"
import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import {
  ARTICLES_URL,
  BEGINNERS_URL,
  SAFETY_URL,
  articleCurations,
} from "@/data/site"
import {
  articleHref,
  communityHref,
  formatArticleDate,
  getArticleCuration,
  isTranslatedArticle,
} from "@/lib/content"
import {
  prepareArticleContent,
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

  const progressRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const desktopTocRef = useRef<HTMLElement>(null)

  const curation = getArticleCuration(article.slug)
  const externalOriginalUrl = article.originalUrl?.startsWith(
    "https://dvadesetjedan.com/",
  )
    ? undefined
    : article.originalUrl

  const prepared = useMemo(
    () => prepareArticleContent(article.contentHtml),
    [article.contentHtml],
  )
  const readingMinutes =
    article.readingTimeMinutes ?? prepared.readingTimeMinutes

  const recommendedSlugs = useMemo(() => {
    if (article.recommendedNextSlugs?.length) {
      return article.recommendedNextSlugs
    }

    const currentIndex = articleCurations.findIndex(
      (entry) => entry.slug === article.slug,
    )
    if (currentIndex >= 0) {
      const firstNext =
        articleCurations[(currentIndex + 1) % articleCurations.length]
      const secondNext =
        articleCurations[(currentIndex + 2) % articleCurations.length]
      return [firstNext.slug, secondNext.slug].filter(
        (slug) => slug !== article.slug,
      )
    }

    return articles
      .filter((entry) => entry.slug !== article.slug)
      .slice(0, 2)
      .map((entry) => entry.slug)
  }, [article.recommendedNextSlugs, article.slug, articles])

  useEffect(() => {
    const progressEl = progressRef.current

    let removeProgressFallback: (() => void) | undefined
    if (progressEl) {
      const updateProgress = () => {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight
        const ratio =
          scrollable > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollable))
            : 0
        progressEl.style.transform = `scaleX(${ratio})`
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
    const bodyEl = contentRef.current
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

    if (CSS.supports("scroll-target-group: auto")) {
      const syncAriaCurrent = () => {
        const currentLink = navEl.querySelector("a:target-current")
        links.forEach((link) => {
          link.setAttribute("aria-current", link === currentLink ? "true" : "false")
        })
      }

      syncAriaCurrent()
      document.addEventListener("scrollend", syncAriaCurrent)
      return () => {
        removeProgressFallback?.()
        document.removeEventListener("scrollend", syncAriaCurrent)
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

  const hasToc = prepared.headings.length >= 2

  return (
    <Layout>
      <div
        aria-hidden="true"
        className="reading-progress-bar"
        ref={progressRef}
      />

      <main
        className={`mx-auto px-5 pb-16 pt-10 sm:px-8 sm:pt-14 ${
          hasToc ? "max-w-7xl" : "max-w-4xl"
        }`}
      >
        <BackLink href={ARTICLES_URL}>Svi članci</BackLink>

        <div
          className={
            hasToc
              ? "grid gap-10 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start"
              : undefined
          }
        >
          <article className="min-w-0 rounded-[1.75rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-12">
            <header className="border-b border-border/75 pb-8">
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

              <h1 className="safe-heading mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-5xl">
                {article.title}
              </h1>
              {curation ? (
                <p className="mt-5 max-w-3xl text-lg leading-8 text-foreground/85 sm:text-xl">
                  {curation.blurb}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
                <span className="tabular-nums">
                  {formatArticleDate(article.date)}
                </span>
                <span className="font-medium text-foreground tabular-nums">
                  {readingMinutes} min čitanja
                </span>
                {article.author ? <span>Autor: {article.author}</span> : null}
                {article.translator ? (
                  <span>Prijevod: {article.translator}</span>
                ) : null}
                {article.difficulty ? (
                  <span>{difficultyLabels[article.difficulty]}</span>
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
                    className="underline underline-offset-4 hover:text-foreground"
                    href={externalOriginalUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Originalna objava
                  </a>
                ) : null}
              </div>
            </header>

            {hasToc ? (
              <details className="mt-8 rounded-[1.25rem] bg-background/80 px-5 py-3.5 shadow-[var(--shadow-border)] xl:hidden">
                <summary className="disclosure-summary cursor-pointer text-sm font-semibold text-foreground">
                  Sadržaj članka ({prepared.headings.length})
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
              className="wp-content mt-10 text-base leading-8 text-foreground"
              dangerouslySetInnerHTML={{ __html: prepared.html }}
              ref={contentRef}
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

            {recommendedSlugs.length ? (
              <section className="mt-12 border-t border-border/75 pt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                  Nastavi čitati
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Preporučeno dalje
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {recommendedSlugs.map((slug) => {
                    const nextArticle = articles.find(
                      (entry) => entry.slug === slug,
                    )
                    const nextCuration = getArticleCuration(slug)

                    return (
                      <a
                        className="group flex flex-col justify-between rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                        href={articleHref(slug)}
                        key={slug}
                      >
                        <div>
                          {nextCuration ? (
                            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                              {nextCuration.topic}
                            </span>
                          ) : null}
                          <p className="mt-1.5 font-semibold tracking-[-0.02em] text-foreground">
                            {nextArticle?.title ?? slug}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary-strong group-hover:text-foreground">
                          Pročitaj članak
                          <ArrowRight className="size-3.5" />
                        </span>
                      </a>
                    )
                  })}
                </div>
              </section>
            ) : null}

            <section className="mt-10 border-t border-border/75 pt-10">
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                Želiš produbiti ovu temu?
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Prođi početni redoslijed od 21 koraka, provjeri osnove
                sigurnosti ili postavi pitanje u Telegram grupi.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ActionButton
                  href={BEGINNERS_URL}
                  icon={<Compass className="size-4" />}
                  primary
                >
                  Počni ovdje (21 korak)
                </ActionButton>
                <ActionButton
                  href={SAFETY_URL}
                  icon={<ShieldCheck className="size-4" />}
                >
                  Sigurnost
                </ActionButton>
                <ActionButton
                  external
                  href={communityHref()}
                  icon={<Send className="size-4" />}
                >
                  Raspravi u Telegramu
                </ActionButton>
              </div>
            </section>
          </article>

          {hasToc ? (
            <aside className="hidden xl:sticky xl:top-28 xl:block">
              <div className="rounded-[1.5rem] bg-card/85 px-5 py-5 shadow-[var(--shadow-border)]">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Sadržaj članka
                </p>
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
              </div>
            </aside>
          ) : null}
        </div>
      </main>
    </Layout>
  )
}
