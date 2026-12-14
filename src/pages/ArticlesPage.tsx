import { useMemo, useState } from "react"
import { ArrowUpRight, BookOpen, Clock3, RotateCcw, Search, Send } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import {
  BEGINNERS_URL,
  articleCategories,
  readingOrder,
} from "@/data/site"
import {
  articleHref,
  communityHref,
  getArticleCuration,
  sortArticles,
} from "@/lib/content"
import { normalizeSearchText, stripHtml } from "@/lib/text"
import { ActionButton } from "@/components/ActionButton"
import { ArticleCard } from "@/components/ArticleCard"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { usePageMeta } from "@/lib/usePageMeta"

const macroFilters: ReadonlyArray<{
  label: string
  topics: readonly string[]
}> = [
  { label: "Svi", topics: [] },
  { label: "Osnove", topics: ["Osnove", "Učenje", "Perspektiva"] },
  { label: "Sloboda i mreža", topics: ["Svojstva", "Sloboda"] },
  { label: "Privatnost", topics: ["Privatnost"] },
  { label: "Vrijeme i kultura", topics: ["Vrijeme", "Kultura"] },
  { label: "Društvo i regija", topics: ["Društvo", "Regionalni kontekst"] },
]

export function ArticlesPage({ articles }: { articles: ArticleMeta[] }) {
  usePageMeta(
    "Članci | DvadesetJedan",
    "Pisani Bitcoin signal DvadesetJedan zajednice: početni redoslijed čitanja, tematski putokazi i arhiva tekstova.",
  )

  const [selectedFilter, setSelectedFilter] = useState<string>("Svi")
  const [query, setQuery] = useState("")

  const orderedArticles = useMemo(() => sortArticles(articles), [articles])
  const totalReadingMinutes = useMemo(
    () =>
      orderedArticles.reduce(
        (sum, article) => sum + (article.readingTimeMinutes ?? 0),
        0,
      ),
    [orderedArticles],
  )
  const firstRecommended = orderedArticles[0]

  const filteredArticles = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)
    const activeGroup = macroFilters.find(
      (entry) => entry.label === selectedFilter,
    )

    return orderedArticles.filter((article) => {
      const curation = getArticleCuration(article.slug)

      if (activeGroup && activeGroup.topics.length > 0) {
        const matchesTopic =
          (curation && activeGroup.topics.includes(curation.topic)) ||
          article.tags.some((tag) => activeGroup.topics.includes(tag))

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
  }, [orderedArticles, query, selectedFilter])

  const isFiltered = selectedFilter !== "Svi" || query.trim().length > 0

  const resetFilters = () => {
    setSelectedFilter("Svi")
    setQuery("")
  }

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Pisani signal u brojkama
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {orderedArticles.length}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    odabranih tekstova
                  </p>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    <Clock3 className="size-4 text-primary-strong" />~
                    {Math.max(1, Math.round(totalReadingMinutes / 60))} h
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    ukupno {totalReadingMinutes} min
                  </p>
                </div>
              </div>
              {firstRecommended ? (
                <a
                  className="mt-5 flex items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs font-semibold text-primary-strong hover:text-foreground"
                  href={articleHref(firstRecommended.slug)}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <BookOpen className="size-3.5 shrink-0" />
                    <span className="truncate">
                      Počni: {firstRecommended.title}
                    </span>
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0" />
                </a>
              ) : null}
            </div>
          }
          eyebrow="Članci"
          intro="Pisani dio projekta raste postupno. Ovdje su početni redoslijed čitanja, tematski putokazi i arhiva tekstova koji čine jezgru DvadesetJedan sadržaja."
          title="Pisani signal za dublje razumijevanje Bitcoina."
        />

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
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
            {macroFilters.map((filter) => {
              const active = selectedFilter === filter.label

              return (
                <button
                  aria-pressed={active}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                      : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground hover:shadow-[var(--shadow-border-hover)]"
                  }`}
                  key={filter.label}
                  onClick={() => setSelectedFilter(filter.label)}
                  type="button"
                >
                  {filter.label}
                </button>
              )
            })}

            {isFiltered ? (
              <button
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-background/80 px-4 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
                onClick={resetFilters}
                type="button"
              >
                <RotateCcw className="size-3.5" />
                Poništi filtere
              </button>
            ) : null}
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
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
                    <span className="mt-2 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary-strong tabular-nums">
                      {index + 1}
                    </span>
                    {article ? (
                      <div>
                        <a
                          className="inline-flex min-h-10 items-center font-medium text-foreground hover:text-primary-strong"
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
              <div className="grid gap-5 md:grid-cols-2">
                {filteredArticles.map((article) => (
                  <ArticleCard article={article} key={article.slug} />
                ))}
              </div>
            ) : (
              <div className="rounded-[1.5rem] bg-card px-6 py-10 text-center shadow-[var(--shadow-border)]">
                <p className="text-lg font-semibold text-foreground">
                  Nema članaka koji odgovaraju ovom filteru.
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pokušaj s drugom ključnom riječi ili poništi aktivne filtere.
                </p>
                <button
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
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
                className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6 sm:py-6"
                key={category.title}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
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
