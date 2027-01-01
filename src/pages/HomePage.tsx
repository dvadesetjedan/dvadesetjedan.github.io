import { useState } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Coffee,
  Compass,
  MapPin,
  MapPinned,
  PlayCircle,
  ShieldCheck,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { EventMapGraphic } from "@/components/EventMapGraphic"
import { HomepageCommunityProof } from "@/components/HomepageCommunityProof"
import { Layout } from "@/components/Layout"
import { OptimizedImage } from "@/components/OptimizedImage"
import { SafeImage } from "@/components/SafeImage"
import { TwentyOneWorldNetwork } from "@/components/TwentyOneWorldNetwork"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import type { EventEntry } from "@/data/events"
import {
  homepageEpisodes,
  latestEpisode,
  type HomepageEpisodeSummary,
} from "@/data/latestEpisode"
import {
  ARTICLES_URL,
  BEGINNERS_URL,
  BITCOIN_CORE_COURSE_URL,
  EVENTS_URL,
  LIVESTREAM_URL,
  SAFETY_URL,
  START_MEETUP_URL,
  media,
} from "@/data/site"
import {
  articleHref,
  episodeHref,
  eventHref,
  formatEpisodeDate,
  formatEventDate,
  getArticleCuration,
} from "@/lib/content"
import { makeIcsUrl } from "@/lib/event-calendar"
import {
  getHomepageFreshItems,
  getLatestCourseState,
  getUpcomingScheduledEvents,
} from "@/lib/freshness"
import { getYoutubeThumbnail } from "@/lib/images"
import { withBasePath } from "@/lib/routes"
import { splitEpisodeTitle } from "@/lib/search"
import { usePageMeta } from "@/lib/usePageMeta"

function languageBadge(variant?: string) {
  if (variant === "sr-latn") return "SR"
  if (variant === "bs") return "BS"
  if (variant === "me") return "ME"
  if (variant === "hr") return "HR"
  return null
}

function eventCityName(event: EventEntry) {
  return event.citySlug
    ? (cities.find((city) => city.slug === event.citySlug)?.name ?? event.city)
    : event.city
}

function RecentEpisodeThumb({
  episode,
}: {
  episode: HomepageEpisodeSummary
}) {
  const thumbs = getYoutubeThumbnail(episode.youtubeUrl, "card")
  const [failedPrimary, setFailedPrimary] = useState(false)
  const parsed = splitEpisodeTitle(episode.title)
  const src = failedPrimary
    ? (thumbs?.fallbackJpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (thumbs?.jpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const webp = failedPrimary ? thumbs?.fallbackWebp : thumbs?.webp

  return (
    <a
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.15rem] bg-card shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
      href={episodeHref(episode.slug)}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
        <SafeImage
          alt={parsed.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          fallbackClassName="h-full w-full object-cover"
          height={360}
          loading="lazy"
          onError={() => setFailedPrimary(true)}
          pictureClassName="block h-full w-full"
          sizes="(min-width: 1024px) 240px, 33vw"
          src={src}
          webpSrc={webp}
          width={640}
        />
      </div>
      <div className="flex flex-1 flex-col p-3">
        {episode.publishedAt || parsed.number ? (
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
            {parsed.number ? `${parsed.number} · ` : ""}
            {episode.publishedAt ? formatEpisodeDate(episode.publishedAt) : ""}
          </p>
        ) : null}
        <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-foreground group-hover:text-primary-strong sm:text-sm">
          {parsed.title}
        </p>
      </div>
    </a>
  )
}

export function HomePage() {
  usePageMeta(
    "DvadesetJedan | Bitcoin zajednica, podcast i susreti",
    "DvadesetJedan Podcast nedjeljom uživo, druženja u regiji i otvorena Bitcoin zajednica.",
  )

  const [failedHeroThumb, setFailedHeroThumb] = useState(false)
  const now = new Date()
  const featuredEpisode =
    homepageEpisodes.find((ep) => ep.slug === latestEpisode?.slug) ??
    homepageEpisodes[0]
  const latestEpisodeThumbs = getYoutubeThumbnail(
    featuredEpisode?.youtubeUrl,
    "hero",
  )
  const recentEpisodes = homepageEpisodes
    .filter((ep) => ep.slug !== featuredEpisode?.slug)
    .slice(0, 3)

  const upcomingEvents = getUpcomingScheduledEvents(now)
  const nextEvent = upcomingEvents[0]
  const secondEvent = upcomingEvents[1]
  const freshItems = getHomepageFreshItems(now)
  const courseState = getLatestCourseState(now)

  const canonicalSlugs = [
    "zasto-je-vazna-decentralizacija-bitcoina",
    "niko-ne-moze-zabraniti-bitcoin",
    "bitcoin-je-vrijeme",
  ] as const
  const canonicalArticles = canonicalSlugs
    .map((slug) => articleMetas.find((article) => article.slug === slug))
    .filter((article): article is (typeof articleMetas)[number] =>
      Boolean(article),
    )

  const heroEpisodeSrc = failedHeroThumb
    ? (latestEpisodeThumbs?.fallbackJpg ??
      "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (latestEpisodeThumbs?.jpg ??
      "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const heroEpisodeWebp = failedHeroThumb
    ? latestEpisodeThumbs?.fallbackWebp
    : latestEpisodeThumbs?.webp

  const featuredParsedTitle = splitEpisodeTitle(
    featuredEpisode?.title ?? latestEpisode.title,
  )

  return (
    <Layout>
      <main>
        {/* Framed Atmospheric Hero aligned to max-w-7xl container */}
        <div className="mx-auto max-w-7xl px-5 pt-5 sm:px-8 sm:pt-6">
          <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-card shadow-[var(--shadow-border)]">
            <OptimizedImage
              alt="DvadesetJedan Bitcoin zajednica"
              className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-[filter] duration-200 dark:brightness-[0.68] dark:saturate-[0.85] motion-reduce:transition-none sm:object-[64%_center] lg:object-right"
              decoding="async"
              fetchPriority="high"
              height={1080}
              loading="eager"
              pictureClassName="absolute inset-0 block"
              sizes="(min-width: 1280px) 1216px, 100vw"
              src="/events/docker-brewery-belgrade.png"
              width={1920}
            />
            <div
              aria-hidden="true"
              className="hero-light-fade absolute inset-0"
            />

            <div className="relative px-6 pb-10 pt-10 sm:px-10 sm:pb-12 sm:pt-12 lg:px-12 lg:pb-14 lg:pt-14">
              <div className="hero-copy max-w-2xl">
                <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  <span className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_5px_rgba(247,147,26,0.13)]" />
                  Bitcoin-only · Balkan
                </p>
                <h1 className="safe-heading mt-5 text-balance text-4xl font-semibold leading-[1.03] tracking-[-0.042em] text-foreground sm:text-5xl lg:text-[4rem]">
                  Bitcoin zajednica na našim jezicima.
                </h1>
                <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
                  DvadesetJedan Podcast nedjeljom uživo, susreti u regiji i
                  otvorena Telegram grupa.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <ActionButton
                    className="w-full sm:w-fit"
                    href={BEGINNERS_URL}
                    icon={<Compass className="size-4" />}
                    primary
                  >
                    Bitcoin za početnike
                  </ActionButton>
                  <a
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-card/90 px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] backdrop-blur-sm transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-card hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none sm:w-fit"
                    href={withBasePath(LIVESTREAM_URL)}
                  >
                    <PlayCircle className="size-4" />
                    DvadesetJedan Podcast
                  </a>
                  <a
                    className="inline-flex min-h-11 w-fit items-center gap-1.5 px-1 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary"
                    href={withBasePath(EVENTS_URL)}
                  >
                    Susreti uživo
                    <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Option 1: High-visibility slim Novo strip (auto-hides after 45 days) */}
        {freshItems.length > 0 ? (
          <section
            aria-label="Novo na stranici"
            className="mx-auto max-w-7xl px-5 pt-6 sm:px-8"
          >
            <div
              className={`grid gap-3 ${
                freshItems.length > 1 ? "md:grid-cols-2" : ""
              }`}
            >
              {freshItems.map((item) => (
                <a
                  className="group flex flex-col gap-2 rounded-[1.15rem] border border-primary/30 bg-card px-4 py-3 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
                  href={withBasePath(item.href)}
                  key={item.id}
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--cta-bg)] px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--cta-fg)]">
                      {item.badge}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
                      {item.category}
                    </span>
                    <span className="min-w-0 text-sm font-semibold text-foreground group-hover:text-primary-strong">
                      {item.title}
                    </span>
                    {item.meta ? (
                      <span className="hidden text-xs text-muted-foreground lg:inline">
                        · {item.meta}
                      </span>
                    ) : null}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary-strong">
                    {item.cta}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        {/* Latest Podcast + Upcoming Meetup (balanced symmetric row) */}
        <section
          aria-labelledby="sada-heading"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12"
          id="signal"
        >
          <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-6 lg:grid-cols-12">
            {/* Left: Latest episode + 3 recent */}
            <div className="flex min-w-0 flex-col lg:col-span-7">
              <div className="mb-4 flex min-h-11 items-end justify-between gap-4">
                <h2
                  className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
                  id="sada-heading"
                >
                  DvadesetJedan Podcast
                </h2>
                <a
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
                  href={withBasePath(LIVESTREAM_URL)}
                >
                  Sve epizode
                  <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="flex flex-1 flex-col gap-4">
              {latestEpisode ? (
                <a
                  className="group flex flex-1 flex-col overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                  href={episodeHref(latestEpisode.slug)}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
                    <SafeImage
                      alt={featuredParsedTitle.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                      fallbackClassName="h-full w-full object-cover"
                      height={720}
                      loading="eager"
                      onError={() => setFailedHeroThumb(true)}
                      pictureClassName="block h-full w-full"
                      sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 95vw"
                      src={heroEpisodeSrc}
                      webpSrc={heroEpisodeWebp}
                      width={1280}
                    />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      <PlayCircle className="size-3.5 text-[#f7931a]" />
                      Nedjeljom uživo
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:flex-row sm:items-end sm:p-6">
                    <div className="min-w-0">
                      {featuredEpisode?.publishedAt ||
                      featuredParsedTitle.number ? (
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground tabular-nums">
                          {featuredParsedTitle.number
                            ? `${featuredParsedTitle.number} · `
                            : ""}
                          {featuredEpisode?.publishedAt
                            ? formatEpisodeDate(featuredEpisode.publishedAt)
                            : ""}
                          {featuredEpisode.chapterCount
                            ? ` · ${featuredEpisode.chapterCount} poglavlja`
                            : ""}
                        </p>
                      ) : null}
                      <h3 className="mt-1.5 line-clamp-2 text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                        {featuredParsedTitle.title}
                      </h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-strong">
                      Gledaj
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </a>
              ) : null}

              {recentEpisodes.length ? (
                <div className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-3">
                  {recentEpisodes.map((episode) => (
                    <RecentEpisodeThumb episode={episode} key={episode.slug} />
                  ))}
                </div>
              ) : null}
              </div>
            </div>

            {/* Right: Arrival-focused Meetup Invitation + Start Meetup Companion Card */}
            <div className="flex min-w-0 flex-col lg:col-span-5">
              <div className="mb-4 flex min-h-11 items-end justify-between gap-4">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                  Sljedeći susret
                </h2>
                <a
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
                  href={withBasePath(EVENTS_URL)}
                >
                  Svi susreti
                  <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="flex flex-1 flex-col gap-4">
                <div className="flex flex-1 flex-col overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)]">
                {nextEvent ? (
                  <>
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted/40">
                      {nextEvent.coverImage ? (
                        <SafeImage
                          alt={`${nextEvent.title} — ${nextEvent.venue}`}
                          className="h-full w-full object-cover object-center"
                          height={540}
                          loading="lazy"
                          pictureClassName="block h-full w-full"
                          sizes="(min-width: 1024px) 480px, 95vw"
                          src={nextEvent.coverImage}
                          width={960}
                        />
                      ) : (
                        <EventMapGraphic
                          className="h-full w-full"
                          event={nextEvent}
                          variant="card"
                        />
                      )}
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      {nextEvent.recurrence ? (
                        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-[var(--cta-bg)] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)]">
                            Treće srede u mesecu
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong tabular-nums">
                          {formatEventDate(nextEvent)}
                        </p>

                        <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                          {nextEvent.title}
                        </h3>

                        <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary-strong" />
                          <span>
                            {eventCityName(nextEvent)} · {nextEvent.venue}
                          </span>
                        </p>

                        <p className="mt-3 border-t border-border/60 pt-3.5 text-sm text-muted-foreground">
                          Srpski i engleski · broj stola objavljujemo u Telegramu.
                        </p>
                      </div>

                      <div className="space-y-3 border-t border-border/60 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            className="inline-flex min-h-11 w-fit max-w-full min-w-0 items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-xs font-semibold leading-snug text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none sm:text-sm"
                            href={eventHref(nextEvent.slug)}
                          >
                            <span>Detalji susreta</span>
                            <ArrowRight className="size-4 shrink-0" />
                          </a>
                          <a
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                            download={`${nextEvent.slug}-${nextEvent.start.slice(0, 10)}.ics`}
                            href={withBasePath(makeIcsUrl(nextEvent))}
                            type="text/calendar"
                          >
                            <CalendarDays className="size-3.5" />
                            Kalendar
                          </a>
                          {nextEvent.mapUrl ? (
                            <a
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                              href={nextEvent.mapUrl}
                              rel="noopener noreferrer"
                              target="_blank"
                            >
                              <MapPinned className="size-3.5" />
                              Google Maps
                            </a>
                          ) : null}
                        </div>

                        {secondEvent ? (
                          <a
                            className="inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-foreground/85 hover:text-primary-strong"
                            href={eventHref(secondEvent.slug)}
                          >
                            <CalendarDays className="size-3.5 shrink-0 text-primary-strong" />
                            <span>
                              Iduće i: {secondEvent.title} (
                              {formatEventDate(secondEvent)}) →
                            </span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                        Druženja uživo
                      </p>
                      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-foreground">
                        Trenutno nema najavljenog susreta.
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        Najave prvo idu u Telegram grupu. Možeš i sam pokrenuti
                        prvi Bitcoin susret u svom gradu.
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <ActionButton
                        href={START_MEETUP_URL}
                        icon={<Coffee className="size-4" />}
                        primary
                      >
                        Pokreni susret
                      </ActionButton>
                      <ActionButton
                        href={EVENTS_URL}
                        icon={<CalendarDays className="size-4" />}
                      >
                        Arhiva
                      </ActionButton>
                    </div>
                  </div>
                )}
                </div>

                {/* Companion card locks Row 1 bottom alignment cleanly across breakpoints */}
                <a
                  className="group flex items-center justify-between gap-4 rounded-[1.25rem] bg-card px-5 py-4 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                  href={withBasePath(START_MEETUP_URL)}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="inline-grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary-strong">
                      <Coffee className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary-strong">
                        Pokreni susret u svom gradu
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        Sastavi najavu za Telegram i kalendar (.ics) u minuti.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong motion-reduce:transition-none" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Learning Ladder: Beginners + Core Articles + Advanced Course (symmetric 50/50 row) */}
        <section
          aria-labelledby="ucenje-heading"
          className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8 sm:pb-16"
        >
          <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-6 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col justify-between rounded-[1.5rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Učenje
                </p>
                <h2
                  className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-foreground"
                  id="ucenje-heading"
                >
                  Bitcoin za početnike i čuvanje bitcoina
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                  Kako novac radi, zašto postoji Bitcoin i kako sam čuvati svoj
                  bitcoin prije prve kupnje.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <ActionButton
                    href={BEGINNERS_URL}
                    icon={<Compass className="size-4" />}
                    primary
                  >
                    Bitcoin za početnike (21 korak)
                  </ActionButton>
                  <ActionButton
                    href={SAFETY_URL}
                    icon={<ShieldCheck className="size-4" />}
                  >
                    Čuvanje bitcoina
                  </ActionButton>
                </div>
              </div>

              {/* Dynamic Tečaj card driven by PUBLISHED_MAX_WEEK */}
              <a
                className="group mt-7 flex items-center justify-between gap-3 rounded-[1.125rem] bg-background/80 px-4 py-4 shadow-[var(--shadow-border)] transition-colors hover:bg-background hover:shadow-[var(--shadow-border-hover)]"
                href={withBasePath(BITCOIN_CORE_COURSE_URL)}
              >
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-primary-strong tabular-nums">
                    Tjedan {courseState.week.week} ·{" "}
                    {courseState.week.totalDurationLabel}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground group-hover:text-primary-strong">
                    Bitcoin Core Tečaj
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {courseState.week.shortLabel}
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary-strong" />
              </a>
            </div>

            <div className="flex min-w-0 flex-col rounded-[1.5rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Članci
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                    3 temeljna teksta
                  </h2>
                </div>
                <a
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
                  href={withBasePath(ARTICLES_URL)}
                >
                  Svi članci ({articleMetas.length})
                  <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="mt-5 grid flex-1 auto-rows-fr gap-3">
                {canonicalArticles.map((article) => {
                  const curation = getArticleCuration(article.slug)
                  const lang = languageBadge(article.languageVariant)
                  const hasCover =
                    Boolean(article.image) &&
                    !article.image.endsWith("/social-preview.svg")

                  return (
                    <a
                      className="group flex h-full min-w-0 items-center gap-3.5 rounded-[1.125rem] bg-background/75 p-2.5 pr-4 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                      href={articleHref(article.slug)}
                      key={article.slug}
                    >
                      {hasCover ? (
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-[#0d0f12] sm:w-24">
                          <img
                            alt={article.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                            loading="lazy"
                            src={withBasePath(article.image)}
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted-foreground">
                          <span className="font-semibold uppercase tracking-[0.16em] text-primary-strong">
                            {curation?.topic ?? "Članak"}
                          </span>
                          {lang ? (
                            <span className="rounded bg-secondary px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-[0.06em] text-foreground">
                              {lang}
                            </span>
                          ) : null}
                          {article.readingTimeMinutes ? (
                            <span className="tabular-nums">
                              · {article.readingTimeMinutes} min
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold tracking-[-0.025em] text-foreground group-hover:text-primary-strong sm:text-base">
                          {article.title}
                        </h3>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong motion-reduce:transition-none" />
                    </a>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Trimmed 4-photo community strip (map & full city directory live on /dogadaji/) */}
        <HomepageCommunityProof />

        {/* Compact TwentyOne.World banner */}
        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <TwentyOneWorldNetwork href={media.twentyOneUrl} />
        </section>
      </main>
    </Layout>
  )
}
