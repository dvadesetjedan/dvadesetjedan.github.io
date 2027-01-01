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
import { episodes } from "@/data/episodes"
import type { EventEntry } from "@/data/events"
import { latestEpisode } from "@/data/latestEpisode"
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
import { usePageMeta } from "@/lib/usePageMeta"

function eventCityName(event: EventEntry) {
  return event.citySlug
    ? (cities.find((city) => city.slug === event.citySlug)?.name ?? event.city)
    : event.city
}

function RecentEpisodeThumb({
  episode,
}: {
  episode: (typeof episodes)[number]
}) {
  const thumbs = getYoutubeThumbnail(episode.youtubeUrl)
  const [failedPrimary, setFailedPrimary] = useState(false)
  const src = failedPrimary
    ? (thumbs?.fallbackJpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (thumbs?.jpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const webp = failedPrimary ? thumbs?.fallbackWebp : thumbs?.webp

  return (
    <a
      className="group flex min-w-0 flex-col overflow-hidden rounded-[1.15rem] bg-card shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
      href={episodeHref(episode.slug)}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
        <SafeImage
          alt={episode.title}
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
      <div className="p-3">
        {episode.publishedAt ? (
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
            {formatEpisodeDate(episode.publishedAt)}
          </p>
        ) : null}
        <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-foreground group-hover:text-primary-strong sm:text-sm">
          {episode.title}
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
    episodes.find((ep) => ep.slug === latestEpisode?.slug) ?? episodes[0]
  const latestEpisodeThumbs = getYoutubeThumbnail(featuredEpisode?.youtubeUrl)
  const recentEpisodes = episodes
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

  return (
    <Layout>
      <main>
        {/* Compact Atmospheric Hero */}
        <section className="relative isolate overflow-hidden bg-background">
          <OptimizedImage
            alt="DvadesetJedan Bitcoin zajednica"
            className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-[filter] duration-200 dark:brightness-[0.68] dark:saturate-[0.85] motion-reduce:transition-none sm:object-[64%_center] lg:object-right"
            decoding="async"
            fetchPriority="high"
            height={1080}
            loading="eager"
            pictureClassName="absolute inset-0 block"
            sizes="100vw"
            src="/events/docker-brewery-belgrade.png"
            width={1920}
          />
          <div
            aria-hidden="true"
            className="hero-light-fade absolute inset-0"
          />

          <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pb-12 sm:pt-14 lg:pb-14 lg:pt-16">
            <div className="hero-copy max-w-2xl">
              <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                <span className="size-2 rounded-full bg-primary shadow-[0_0_0_5px_rgba(247,147,26,0.13)]" />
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

        {/* Latest Podcast + Upcoming Meetup (single source, zero duplication) */}
        <section
          aria-labelledby="sada-heading"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12"
          id="signal"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
              id="sada-heading"
            >
              DvadesetJedan Podcast i sljedeći susret
            </h2>
            <a
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
              href={withBasePath(LIVESTREAM_URL)}
            >
              Sve epizode ({episodes.length})
              <ArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12">
            {/* Left: Latest episode + 3 recent */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              {latestEpisode ? (
                <a
                  className="group block overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                  href={episodeHref(latestEpisode.slug)}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
                    <SafeImage
                      alt={latestEpisode.title}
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
                      <PlayCircle className="size-3.5 text-[#ff9f2e]" />
                      Nedjeljom uživo
                    </span>
                  </div>
                  <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-end sm:p-6">
                    <div className="min-w-0">
                      {featuredEpisode?.publishedAt ? (
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground tabular-nums">
                          {formatEpisodeDate(featuredEpisode.publishedAt)}
                          {featuredEpisode.chapters?.length
                            ? ` · ${featuredEpisode.chapters.length} poglavlja`
                            : ""}
                        </p>
                      ) : null}
                      <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                        {featuredEpisode?.title ?? latestEpisode.title}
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
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {recentEpisodes.map((episode) => (
                    <RecentEpisodeThumb episode={episode} key={episode.slug} />
                  ))}
                </div>
              ) : null}
            </div>

            {/* Right: Arrival-focused Meetup Invitation Card */}
            <div className="flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] lg:col-span-5 lg:self-start">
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
                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[var(--cta-bg)] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)]">
                        Svake treće srijede
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong tabular-nums">
                          {formatEventDate(nextEvent)}
                        </p>
                        <a
                          className="text-xs font-semibold text-muted-foreground hover:text-primary-strong"
                          href={withBasePath(EVENTS_URL)}
                        >
                          Svi susreti →
                        </a>
                      </div>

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
                        <ActionButton
                          className="px-4 py-2.5 text-xs sm:text-sm"
                          href={eventHref(nextEvent.slug)}
                          icon={<ArrowRight className="size-4" />}
                          primary
                        >
                          Detalji susreta
                        </ActionButton>
                        <a
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                          download={`${nextEvent.slug}-${nextEvent.start.slice(0, 10)}.ics`}
                          href={withBasePath(makeIcsUrl(nextEvent))}
                          type="text/calendar"
                        >
                          <CalendarDays className="size-3.5" />
                          .ics
                        </a>
                        {nextEvent.mapUrl ? (
                          <a
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                            href={nextEvent.mapUrl}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            <MapPinned className="size-3.5" />
                            Mapa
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

                      <a
                        className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary-strong"
                        href={withBasePath(START_MEETUP_URL)}
                      >
                        <Coffee className="size-3.5 text-primary-strong" />
                        Nema susreta u tvom gradu? Pokreni kavu →
                      </a>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col justify-between p-6 sm:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                      Druženja uživo
                    </p>
                    <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-foreground">
                      Trenutno nema najavljenog susreta.
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      Najave prvo idu u Telegram grupu. Možeš i sam pokrenuti
                      prvu Bitcoin kavu u svom gradu.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ActionButton
                      href={START_MEETUP_URL}
                      icon={<Coffee className="size-4" />}
                      primary
                    >
                      Pokreni meetup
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
          </div>
        </section>

        {/* Learning Ladder: Beginners + Core Articles + Advanced Course */}
        <section
          aria-labelledby="ucenje-heading"
          className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8 sm:pb-16"
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            <div className="flex min-w-0 flex-col justify-between rounded-[1.5rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Učenje
                </p>
                <h2
                  className="mt-2.5 text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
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

              {/* Option 2: Subtle dynamic Tečaj card driven by PUBLISHED_MAX_WEEK */}
              <a
                className={`group mt-7 flex items-center justify-between gap-3 rounded-[1.125rem] bg-background/80 px-4 py-3.5 shadow-[var(--shadow-border)] transition-colors hover:bg-background hover:shadow-[var(--shadow-border-hover)] ${
                  courseState.isFresh ? "border border-primary/30" : ""
                }`}
                href={withBasePath(BITCOIN_CORE_COURSE_URL)}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {courseState.isFresh ? (
                      <span className="inline-flex items-center rounded-full bg-[var(--cta-bg)] px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[var(--cta-fg)]">
                        Novo
                      </span>
                    ) : null}
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-primary-strong tabular-nums">
                      Tjedan {courseState.week.week} ·{" "}
                      {courseState.week.totalDurationLabel}
                    </p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground group-hover:text-primary-strong">
                    Bitcoin Core Self-Custody Tečaj
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {courseState.week.shortLabel}
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary-strong" />
              </a>
            </div>

            <div className="min-w-0 rounded-[1.5rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Članci
                  </p>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                    3 temeljna teksta
                  </h3>
                </div>
                <a
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
                  href={withBasePath(ARTICLES_URL)}
                >
                  Svi članci ({articleMetas.length})
                  <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="mt-5 space-y-2.5">
                {canonicalArticles.map((article) => {
                  const curation = getArticleCuration(article.slug)
                  const hasCover =
                    Boolean(article.image) &&
                    !article.image.endsWith("/social-preview.svg")

                  return (
                    <a
                      className="group flex min-w-0 items-center gap-3.5 rounded-[1.125rem] bg-background/75 p-2.5 pr-4 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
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
                        <div className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">
                          <span className="font-semibold uppercase tracking-[0.16em] text-primary-strong">
                            {curation?.topic ?? "Članak"}
                          </span>
                          {article.readingTimeMinutes ? (
                            <span className="tabular-nums">
                              · {article.readingTimeMinutes} min
                            </span>
                          ) : null}
                        </div>
                        <h4 className="mt-0.5 truncate text-sm font-semibold tracking-[-0.025em] text-foreground group-hover:text-primary-strong sm:text-base">
                          {article.title}
                        </h4>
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
