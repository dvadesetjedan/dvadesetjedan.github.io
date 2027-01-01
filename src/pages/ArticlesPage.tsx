import { useMemo, useState } from "react"
import { ArrowUpRight, BookOpen, Clock, Coffee, Moon, Sun } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import { BEGINNERS_URL, readingOrder } from "@/data/site"
import { articleHref, sortArticles } from "@/lib/content"
import { ActionButton } from "@/components/ActionButton"
import { ArticleCard } from "@/components/ArticleCard"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { usePageMeta } from "@/lib/usePageMeta"

type ShelfId = "all" | "coffee" | "evening" | "weekend"

const SHELVES: ReadonlyArray<{
  id: Exclude<ShelfId, "all">
  title: string
  rangeLabel: string
  subtitle: string
  min: number
  max: number
}> = [
  {
    id: "coffee",
    title: "Uz kavu",
    rangeLabel: "1–8 min",
    subtitle: "Kratki, jasni tekstovi za brz ulazak u bitne Bitcoin ideje.",
    min: 0,
    max: 10,
  },
  {
    id: "evening",
    title: "Za jednu večer",
    rangeLabel: "13–27 min",
    subtitle: "Eseji o otpornosti mreže, vremenu i dugoročnom pogledu.",
    min: 11,
    max: 30,
  },
  {
    id: "weekend",
    title: "Za vikend",
    rangeLabel: "35–56 min",
    subtitle:
      "Duboki tekstovi i reportaže — vrijedni sporog čitanja ili PDF ispisa.",
    min: 31,
    max: 999,
  },
]

function shelfIcon(id: Exclude<ShelfId, "all">) {
  if (id === "coffee") return <Coffee className="size-4 text-primary-strong" />
  if (id === "evening") return <Moon className="size-4 text-primary-strong" />
  return <Sun className="size-4 text-primary-strong" />
}

export function ArticlesPage({ articles }: { articles: ArticleMeta[] }) {
  usePageMeta(
    "Članci | DvadesetJedan",
    "Odabrani eseji i prijevodi o Bitcoinu na našim jezicima, posloženi prema vremenu čitanja.",
  )

  const [activeShelf, setActiveShelf] = useState<ShelfId>("all")

  const orderedArticles = useMemo(() => sortArticles(articles), [articles])

  const readingOrderMap = useMemo(() => {
    const map = new Map<string, number>()
    readingOrder.forEach((item, index) => map.set(item.slug, index + 1))
    return map
  }, [])

  const firstRecommended =
    orderedArticles.find(
      (entry) => entry.slug === "zasto-je-vazna-decentralizacija-bitcoina",
    ) ?? orderedArticles[0]

  const groupedShelves = useMemo(() => {
    return SHELVES.map((shelf) => {
      const items = orderedArticles
        .filter((article) => {
          const mins = article.readingTimeMinutes ?? 5
          return mins >= shelf.min && mins <= shelf.max
        })
        .sort(
          (a, b) =>
            (a.readingTimeMinutes ?? 0) - (b.readingTimeMinutes ?? 0),
        )
      return { ...shelf, items }
    })
  }, [orderedArticles])

  const visibleShelves =
    activeShelf === "all"
      ? groupedShelves
      : groupedShelves.filter((shelf) => shelf.id === activeShelf)

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            firstRecommended ? (
              <>
                <ActionButton
                  href={articleHref(firstRecommended.slug)}
                  icon={<BookOpen className="size-4" />}
                  primary
                >
                  Počni od: Decentralizacija ({firstRecommended.readingTimeMinutes}{" "}
                  min)
                </ActionButton>
                <ActionButton
                  href={BEGINNERS_URL}
                  icon={<ArrowUpRight className="size-4" />}
                >
                  Bitcoin za početnike
                </ActionButton>
              </>
            ) : undefined
          }
          compact
          intro="Odabrani eseji i prijevodi o Bitcoinu na našim jezicima — biraj prema vremenu koje imaš."
          title="Članci"
        />

        {/* Quiet time-based shelf filter + collapsible reading order */}
        <section className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            aria-label="Odaberi prema vremenu čitanja"
            className="flex flex-wrap gap-1.5"
            role="group"
          >
            <button
              aria-pressed={activeShelf === "all"}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeShelf === "all"
                  ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                  : "bg-card text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
              }`}
              onClick={() => setActiveShelf("all")}
              type="button"
            >
              Svi eseji ({orderedArticles.length})
            </button>
            {groupedShelves.map((shelf) => {
              const active = activeShelf === shelf.id
              return (
                <button
                  aria-pressed={active}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                      : "bg-card text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                  }`}
                  key={shelf.id}
                  onClick={() => setActiveShelf(shelf.id)}
                  type="button"
                >
                  <span>{shelf.title}</span>
                  <span className="opacity-75 tabular-nums">
                    {shelf.rangeLabel}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 text-primary-strong" />
            Svaki članak možeš spremiti kao PDF za čitanje offline.
          </p>
        </section>

        {/* Compact expandable beginner reading order */}
        <details className="mt-5 rounded-[1.25rem] bg-card px-5 py-3.5 shadow-[var(--shadow-border)]">
          <summary className="disclosure-summary cursor-pointer text-sm font-semibold text-foreground">
            Odakle krenuti? Preporučeni redoslijed čitanja (5 tekstova)
          </summary>
          <ol className="mt-3 grid gap-2.5 border-t border-border/60 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            {readingOrder.map((item, index) => {
              const article = articles.find((entry) => entry.slug === item.slug)
              if (!article) return null
              return (
                <li key={item.slug}>
                  <a
                    className="group flex h-full flex-col rounded-[1rem] bg-background/70 p-3.5 shadow-[var(--shadow-border)] transition-colors hover:bg-background"
                    href={articleHref(article.slug)}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary/14 font-semibold text-primary-strong tabular-nums">
                        {index + 1}
                      </span>
                      {article.readingTimeMinutes ? (
                        <span className="text-muted-foreground tabular-nums">
                          {article.readingTimeMinutes} min
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2.5 text-sm font-semibold leading-snug text-foreground group-hover:text-primary-strong">
                      {article.title}
                    </p>
                  </a>
                </li>
              )
            })}
          </ol>
        </details>

        {/* Reading-time shelves */}
        <div className="mt-10 space-y-14">
          {visibleShelves.map((shelf) => (
            <section key={shelf.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border/60 pb-3.5">
                <div className="flex items-center gap-2.5">
                  {shelfIcon(shelf.id)}
                  <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">
                    {shelf.title}
                  </h2>
                  <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-semibold text-primary-strong tabular-nums">
                    {shelf.rangeLabel}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {shelf.subtitle}
                </p>
              </div>

              <div
                className={`mt-5 grid gap-5 ${
                  shelf.id === "evening"
                    ? "md:grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {shelf.items.map((article) => (
                  <ArticleCard
                    article={article}
                    featured={shelf.id === "evening"}
                    key={article.slug}
                    orderNumber={readingOrderMap.get(article.slug)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </Layout>
  )
}
