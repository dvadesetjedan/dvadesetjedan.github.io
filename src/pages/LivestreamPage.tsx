import { ArrowUpRight, PlayCircle, RotateCcw, Search, Send } from "lucide-react"
import { useMemo, useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { SafeImage } from "@/components/SafeImage"
import { episodes, type EpisodeEntry } from "@/data/episodes"
import { YOUTUBE_URL } from "@/data/site"
import { communityHref, episodeHref, formatEpisodeDate } from "@/lib/content"
import { getYoutubeThumbnail } from "@/lib/images"
import { matchSearchQuery, splitEpisodeTitle } from "@/lib/search"
import { usePageMeta } from "@/lib/usePageMeta"

const topicFilters: ReadonlyArray<{
  label: string
  keywords: readonly string[]
}> = [
  { label: "Sve", keywords: [] },
  {
    label: "Čuvanje bitcoina",
    keywords: [
      "samostalno čuvanje",
      "samostalnog skrbništva",
      "multisig",
      "seed",
      "24 riječi",
      "hardversk",
      "trezor",
      "ledger",
      "coldcard",
      "gpg",
      "passphrase",
      "backup",
      "novčanik",
    ],
  },
  {
    label: "Novac, dug i štednja",
    keywords: [
      "novac",
      "štednj",
      "inflacij",
      "dug",
      "kredit",
      "fiat",
      "zlato",
      "dolar",
      "standard",
    ],
  },
  {
    label: "Kako radi Bitcoin",
    keywords: [
      "nod",
      "mining",
      "rudar",
      "blok",
      "lightning",
      "sloj",
      "entropij",
      "adrese",
      "potpis",
      "linux",
      "mrež",
    ],
  },
  {
    label: "Zajednica i susreti",
    keywords: [
      "meetup",
      "beograd",
      "konferencij",
      "druženj",
      "zajednic",
      "rođendan",
      "gost",
    ],
  },
]

const PAGE_SIZE = 12

function episodeCountLabel(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} epizoda`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} epizode`
  }
  return `${count} epizoda`
}

function EpisodeCard({
  episode,
  featured = false,
}: {
  episode: EpisodeEntry
  featured?: boolean
}) {
  const thumbs = getYoutubeThumbnail(
    episode.youtubeUrl,
    featured ? "hero" : "card",
  )
  const [failedPrimary, setFailedPrimary] = useState(false)
  const imageSrc = failedPrimary
    ? (thumbs?.fallbackJpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (thumbs?.jpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const webpSrc = failedPrimary ? thumbs?.fallbackWebp : thumbs?.webp
  const parsedTitle = splitEpisodeTitle(episode.title)

  return (
    <a
      className={`group overflow-hidden rounded-[1.35rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none ${
        featured ? "grid md:grid-cols-[1.15fr_1fr]" : "flex h-full flex-col"
      }`}
      href={episodeHref(episode.slug)}
    >
      <div
        className={`relative overflow-hidden bg-muted/50 ${
          featured
            ? "aspect-video md:aspect-auto md:min-h-[17rem]"
            : "aspect-video w-full"
        }`}
      >
        <SafeImage
          alt={episode.title}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
          fallbackClassName="h-full w-full object-cover"
          height={720}
          loading={featured ? "eager" : "lazy"}
          onError={() => setFailedPrimary(true)}
          pictureClassName="block h-full w-full"
          sizes={
            featured
              ? "(min-width: 1280px) 660px, (min-width: 768px) 52vw, 95vw"
              : "(min-width: 1024px) 380px, (min-width: 768px) 48vw, 95vw"
          }
          src={imageSrc}
          webpSrc={webpSrc}
          width={1280}
        />
        {featured ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
            <PlayCircle className="size-3.5 text-[#f7931a]" />
            Najnovija epizoda
          </span>
        ) : null}
      </div>

      <div className={`flex flex-1 flex-col ${featured ? "p-5 sm:p-7" : "p-4 sm:p-5"}`}>
        {episode.publishedAt || parsedTitle.number ? (
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground tabular-nums">
            {parsedTitle.number ? `${parsedTitle.number}` : ""}
            {parsedTitle.number && episode.publishedAt ? " · " : ""}
            {episode.publishedAt ? formatEpisodeDate(episode.publishedAt) : ""}
            {!featured && episode.chapters?.length
              ? ` · ${episode.chapters.length} poglavlja`
              : ""}
          </p>
        ) : null}
        <h3
          className={`mt-2 font-semibold leading-snug tracking-[-0.03em] text-foreground group-hover:text-primary-strong ${
            featured
              ? "text-xl sm:text-2xl lg:text-[1.75rem]"
              : "text-base sm:line-clamp-2 sm:text-lg"
          }`}
        >
          {parsedTitle.title}
        </h3>
        {featured ? (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {episode.summary}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs sm:text-sm">
          <span className="text-xs text-muted-foreground">
            {featured
              ? episode.chapters?.length
                ? `${episode.chapters.length} poglavlja`
                : "Video i bilješke"
              : episode.needsShownotes
                ? "Bilješke u pripremi"
                : ""}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-primary-strong">
            Gledaj
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </a>
  )
}

export function LivestreamPage() {
  usePageMeta(
    "DvadesetJedan Podcast | DvadesetJedan",
    "Bitcoin podcast: novosti, rasprave i poneka digresija. Nedjeljom uživo.",
  )

  const [selectedTopic, setSelectedTopic] = useState("Sve")
  const [query, setQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const [latestEpisode, ...allArchive] = episodes
  const isFiltered = selectedTopic !== "Sve" || query.trim().length > 0

  const filteredEpisodes = useMemo(() => {
    const activeFilter = topicFilters.find((f) => f.label === selectedTopic)
    const pool = isFiltered ? episodes : allArchive

    return pool.filter((episode) => {
      const topicHaystack = `${episode.title} ${episode.summary}`
      const searchHaystack = [
        topicHaystack,
        ...(episode.chapters?.map((c) => c.title) ?? []),
      ].join(" ")

      if (activeFilter && activeFilter.keywords.length > 0) {
        const matchesTopic = activeFilter.keywords.some((kw) =>
          matchSearchQuery(topicHaystack, kw),
        )
        if (!matchesTopic) return false
      }

      if (query.trim() && !matchSearchQuery(searchHaystack, query)) {
        return false
      }

      return true
    })
  }, [allArchive, isFiltered, query, selectedTopic])

  const shownEpisodes = filteredEpisodes.slice(0, visibleCount)
  const remaining = filteredEpisodes.length - shownEpisodes.length

  const resetFilters = () => {
    setSelectedTopic("Sve")
    setQuery("")
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                external={Boolean(YOUTUBE_URL)}
                href={YOUTUBE_URL}
                icon={<PlayCircle className="size-4" />}
                primary
              >
                YouTube kanal
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Pitaj u Telegramu
              </ActionButton>
            </>
          }
          compact
          intro={`Bitcoin podcast: novosti, rasprave i poneka digresija. Nedjeljom uživo · ${episodeCountLabel(episodes.length)}.`}
          title="DvadesetJedan Podcast"
        />

        {latestEpisode && !isFiltered ? (
          <section className="mt-6">
            <EpisodeCard episode={latestEpisode} featured />
          </section>
        ) : null}

        <section className="mt-8">
          <div className="flex flex-col gap-3 rounded-[1.25rem] bg-card px-4 py-4 shadow-[var(--shadow-border)] sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              aria-label="Filter tema"
              className="flex flex-wrap gap-1.5"
              role="group"
            >
              {topicFilters.map((filter) => {
                const active = selectedTopic === filter.label
                return (
                  <button
                    aria-pressed={active}
                    className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                        : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                    }`}
                    key={filter.label}
                    onClick={() => {
                      setSelectedTopic(filter.label)
                      setVisibleCount(PAGE_SIZE)
                    }}
                    type="button"
                  >
                    {filter.label}
                  </button>
                )
              })}
              {isFiltered ? (
                <button
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full bg-background/80 px-3 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                  onClick={resetFilters}
                  type="button"
                >
                  <RotateCcw className="size-3" />
                  Poništi
                </button>
              ) : null}
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                aria-label="Pretraži epizode"
                className="min-h-10 w-full rounded-full border border-input bg-background py-1.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => {
                  setQuery(event.target.value)
                  setVisibleCount(PAGE_SIZE)
                }}
                placeholder="Traži po naslovu ili poglavlju…"
                type="search"
                value={query}
              />
            </div>
          </div>

          <div className="mt-6 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              {isFiltered
                ? query.trim()
                  ? "Rezultati pretrage"
                  : selectedTopic
                : "Ranije epizode"}
            </h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {episodeCountLabel(filteredEpisodes.length)}
            </p>
          </div>

          {shownEpisodes.length ? (
            <>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {shownEpisodes.map((episode) => (
                  <EpisodeCard episode={episode} key={episode.slug} />
                ))}
              </div>

              {remaining > 0 ? (
                <div className="mt-8 flex justify-center">
                  <button
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-card px-6 py-2.5 text-sm font-semibold text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    type="button"
                  >
                    Prikaži još ({remaining})
                  </button>
                </div>
              ) : null}

              {!isFiltered ? (
                <p className="mt-8 text-center text-xs text-muted-foreground">
                  U arhivskom nizu nedostaju #209 i #228.
                </p>
              ) : null}
            </>
          ) : (
            <div className="mt-6 rounded-[1.35rem] bg-card px-6 py-10 text-center shadow-[var(--shadow-border)]">
              <p className="text-base font-semibold text-foreground">
                Nema epizoda za ovaj upit.
              </p>
              <button
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)]"
                onClick={resetFilters}
                type="button"
              >
                <RotateCcw className="size-3.5" />
                Prikaži sve epizode
              </button>
            </div>
          )}
        </section>
      </main>
    </Layout>
  )
}
