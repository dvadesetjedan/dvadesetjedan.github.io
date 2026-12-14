import { useMemo, useState } from "react"
import { ArrowUpRight, RotateCcw, Search, Send } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import {
  BEGINNERS_URL,
  articleCategories,
  articleCurations,
  readingOrder,
} from "@/data/site"
import {
  articleHref,
  communityHref,
  getArticleCuration,
  isTranslatedArticle,
  sortArticles,
} from "@/lib/content"
import { normalizeSearchText, stripHtml } from "@/lib/text"
import { ActionButton } from "@/components/ActionButton"
import { ArticleCard } from "@/components/ArticleCard"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { usePageMeta } from "@/lib/usePageMeta"

export function ArticlesPage({ articles }: { articles: ArticleMeta[] }) {
  usePageMeta(
    "Članci | DvadesetJedan",
    "Pisani Bitcoin signal DvadesetJedan zajednice: početni redoslijed čitanja, tematski putokazi i arhiva tekstova.",
  )

  const [selectedTopic, setSelectedTopic] = useState<string>("Svi")
  const [query, setQuery] = useState("")

  const orderedArticles = useMemo(() => sortArticles(articles), [articles])

  const topicFilters = useMemo(() => {
    const curationTopics = articleCurations
      .filter((entry) => articles.some((article) => article.slug === entry.slug))
      .map((entry) => entry.topic)
    const extraTags = articles.flatMap((article) => article.tags)
    const hasTranslations = articles.some((article) =>
      isTranslatedArticle(article),
    )

    return [
      "Svi",
      ...new Set([
        ...curationTopics,
        ...extraTags,
        ...(hasTranslations ? ["Prijevod"] : []),
      ]),
    ]
  }, [articles])

  const filteredArticles = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)

    return orderedArticles.filter((article) => {
      const curation = getArticleCuration(article.slug)

      if (selectedTopic !== "Svi") {
        const matchesTopic =
          curation?.topic === selectedTopic ||
          article.tags.includes(selectedTopic) ||
          article.categories.includes(selectedTopic) ||
          (selectedTopic === "Prijevod" && isTranslatedArticle(article))

        if (!matchesTopic) return false
      }

      if (!normalizedQuery) return true

      const searchable = normalizeSearchText(
        [
          article.title,
          curation?.topic ?? "",
          curation?.blurb ?? "",
          article.tags.join(" "),
          article.categories.join(" "),
          stripHtml(article.excerpt),
        ].join(" "),
      )

      return searchable.includes(normalizedQuery)
    })
  }, [orderedArticles, query, selectedTopic])

  const isFiltered = selectedTopic !== "Svi" || query.trim().length > 0

  const resetFilters = () => {
    setSelectedTopic("Svi")
    setQuery("")
  }

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>
        <section className="grid gap-8 overflow-hidden rounded-[2.2rem] border border-border/80 bg-card/70 px-6 py-8 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
              Članci
            </p>
            <h1 className="safe-heading mt-4 max-w-4xl text-5xl font-semibold tracking-[-0.05em] text-foreground sm:text-7xl">
              Pisani signal za dublje razumijevanje Bitcoina.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
              Pisani dio projekta raste postupno. Ovdje su početni redoslijed
              čitanja, tematski putokazi i arhiva tekstova koji čine jezgru
              DvadesetJedan sadržaja.
            </p>
          </div>

          <div className="mx-auto flex aspect-square w-full max-w-[16rem] items-center justify-center rounded-[2rem] border border-primary/25 bg-[#070707] p-7 shadow-soft">
            <img
              alt="Twenty One beacon ikona za članke"
              className="h-full w-full object-contain drop-shadow-[0_0_24px_rgba(247,147,26,0.35)]"
              height={810}
              src="/images/twentyone-beacon.svg"
              width={1009}
            />
          </div>
        </section>

        <section className="mt-10 rounded-[1.8rem] border border-border/80 bg-card px-6 py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
                Pretraži i filtriraj članke
              </h2>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                Prikazano {filteredArticles.length} od {orderedArticles.length}{" "}
                članaka
              </p>
            </div>

            <div className="relative w-full md:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                aria-label="Pretraži članke"
                className="min-h-11 w-full rounded-full border border-input bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Traži po naslovu ili temi…"
                type="search"
                value={query}
              />
            </div>
          </div>

          <div
            aria-label="Filteri tema"
            className="mt-5 flex flex-wrap gap-2"
            role="group"
          >
            {topicFilters.map((topic) => {
              const active = selectedTopic === topic

              return (
                <button
                  aria-pressed={active}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border/80 bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  type="button"
                >
                  {topic}
                </button>
              )
            })}

            {isFiltered ? (
              <button
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border/80 px-4 py-1.5 text-xs font-medium text-foreground hover:border-primary/40"
                onClick={resetFilters}
                type="button"
              >
                <RotateCcw className="size-3.5" />
                Poništi filtere
              </button>
            ) : null}
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="rounded-[1.8rem] border border-border/80 bg-card px-6 py-6 lg:self-start">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
              Ako si nov u Bitcoinu
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Čitaj ovim redom
            </h2>
            <ol className="mt-5 space-y-3 text-sm leading-7 text-muted-foreground">
              {readingOrder.map((item, index) => {
                const article = articles.find(
                  (entry) => entry.slug === item.slug,
                )

                return (
                  <li className="flex gap-3" key={item.slug}>
                    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary-strong">
                      {index + 1}
                    </span>
                    {article ? (
                      <div>
                        <a
                          className="inline-flex min-h-11 items-center font-medium text-foreground hover:text-primary-strong"
                          href={articleHref(article.slug)}
                        >
                          {item.label}
                        </a>
                        <p className="mt-1 text-xs leading-6 text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <ActionButton
                href={BEGINNERS_URL}
                icon={<ArrowUpRight className="size-4" />}
                primary
              >
                Početni put
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Pitaj u Telegramu
              </ActionButton>
            </div>
          </div>

          <div>
            {filteredArticles.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredArticles.map((article) => (
                  <ArticleCard article={article} key={article.slug} />
                ))}
              </div>
            ) : (
              <div className="rounded-[1.8rem] border border-dashed border-border/80 bg-card px-6 py-10 text-center">
                <p className="text-lg font-semibold text-foreground">
                  Nema članaka koji odgovaraju ovom filteru.
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pokušaj s drugom ključnom riječi ili poništi aktivne filtere.
                </p>
                <button
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
                  onClick={resetFilters}
                  type="button"
                >
                  <RotateCcw className="size-4" />
                  Poništi filtere
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="mt-10">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {articleCategories.map((category) => (
              <div
                className="rounded-[1.5rem] border border-border/80 bg-card px-5 py-5 sm:px-6 sm:py-6"
                key={category.title}
              >
                <p className="text-xs uppercase tracking-[0.22em] text-primary-strong">
                  {category.label}
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-foreground">
                  {category.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {category.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  )
}
