import { useState } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Coffee,
  Compass,
  MapPin,
  MapPinned,
  PlayCircle,
  Radio,
  ShieldCheck,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { HomepageCommunityProof } from "@/components/HomepageCommunityProof"
import { Layout } from "@/components/Layout"
import { OptimizedImage } from "@/components/OptimizedImage"
import { SafeImage } from "@/components/SafeImage"
import { TwentyOneWorldNetwork } from "@/components/TwentyOneWorldNetwork"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import { episodes } from "@/data/episodes"
import {
  eventSortTime,
  events,
  getEventStatus,
  isScheduledEvent,
  type EventEntry,
} from "@/data/events"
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
import { getYoutubeThumbnail } from "@/lib/images"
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
      className="group flex flex-col overflow-hidden rounded-[1.15rem] bg-card shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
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

  const upcomingEvents = events
    .filter(isScheduledEvent)
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))
  const nextEvent = upcomingEvents[0]
  const featuredArticle =
    articleMetas.find((article) => article.slug === "bitcoin-je-vrijeme") ??
    articleMetas[0]

  const canonicalSlugs = [
    "niko-ne-moze-zabraniti-bitcoin",
    "btc-scenarij-uspjeha",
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
            alt={
              nextEvent
                ? `Druženje u ${nextEvent.venue}`
                : "DvadesetJedan Bitcoin druženje"
            }
            className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-[filter] duration-200 dark:brightness-[0.68] dark:saturate-[0.85] motion-reduce:transition-none sm:object-[64%_center] lg:object-right"
            decoding="async"
            fetchPriority="high"
            height={1080}
            loading="eager"
            pictureClassName="absolute inset-0 block"
            sizes="100vw"
            src={nextEvent?.coverImage ?? media.heroUrl}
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
                Bitcoin-only · na našim jezicima
              </p>
              <h1 className="safe-heading mt-5 text-balance text-4xl font-semibold leading-[1.03] tracking-[-0.042em] text-foreground sm:text-5xl lg:text-[4rem]">
                Bitcoin zajednica na našim jezicima.
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
                DvadesetJedan Podcast nedjeljom uživo, lokalni susreti i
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
                  href={LIVESTREAM_URL}
                >
                  <PlayCircle className="size-4" />
                  DvadesetJedan Podcast
                </a>
                <a
                  className="inline-flex min-h-11 w-fit items-center gap-1.5 px-1 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary"
                  href={START_MEETUP_URL}
                >
                  Pokreni kavu u svom gradu
                  <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Live Pulse Strip — Meetup, Podcast, Featured Essay */}
        <section
          aria-label="Aktivno sada"
          className="border-y border-border/70 bg-card/70"
        >
          <div className="mx-auto grid max-w-7xl gap-3 px-5 py-4 sm:px-8 md:grid-cols-3">
            {nextEvent ? (
              <a
                className="group flex min-w-0 items-center justify-between gap-3 rounded-[1.15rem] bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                href={eventHref(nextEvent.slug)}
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary-strong tabular-nums">
                    <CalendarDays className="size-3" />
                    Sljedeći susret · {eventCityName(nextEvent)}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground tabular-nums">
                    {formatEventDate(nextEvent)} · {nextEvent.venue}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong" />
              </a>
            ) : (
              <a
                className="group flex min-w-0 items-center justify-between gap-3 rounded-[1.15rem] bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                href={START_MEETUP_URL}
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    <Coffee className="size-3" />
                    Druženja uživo
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    Pokreni Bitcoin kavu u svom gradu
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong" />
              </a>
            )}

            {latestEpisode ? (
              <a
                className="group flex min-w-0 items-center justify-between gap-3 rounded-[1.15rem] bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                href={episodeHref(latestEpisode.slug)}
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    <Radio className="size-3" />
                    Podcast
                    {latestEpisode.publishedAt
                      ? ` · ${formatEpisodeDate(latestEpisode.publishedAt)}`
                      : ""}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {latestEpisode.title}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong" />
              </a>
            ) : null}

            {featuredArticle ? (
              <a
                className="group flex min-w-0 items-center justify-between gap-3 rounded-[1.15rem] bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                href={articleHref(featuredArticle.slug)}
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    <BookOpen className="size-3" />
                    Članci
                    {featuredArticle.readingTimeMinutes
                      ? ` · ${featuredArticle.readingTimeMinutes} min`
                      : ""}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {featuredArticle.title}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong" />
              </a>
            ) : null}
          </div>
        </section>

        {/* Latest Livestream + Upcoming Meetup (single source, no photo duplication) */}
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
              href={LIVESTREAM_URL}
            >
              Sve epizode ({episodes.length})
              <ArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Latest episode + 3 recent */}
            <div className="space-y-4 lg:col-span-7">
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
                      <PlayCircle className="size-3.5 text-[#f7a53c]" />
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
            <div className="flex flex-col overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] lg:col-span-5">
              {nextEvent ? (
                <>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted/40">
                    <SafeImage
                      alt="Bitcoin meetup u Beogradu — ekipa za stolom"
                      className="h-full w-full object-cover object-[center_65%]"
                      height={540}
                      loading="lazy"
                      pictureClassName="block h-full w-full"
                      sizes="(min-width: 1024px) 480px, 95vw"
                      src="/images/events/belgrade bitcoin meetup 2024.jpeg"
                      width={960}
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[var(--cta-bg)] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white">
                        Svake treće srijede · Slobodno dođi sam
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong tabular-nums">
                          {formatEventDate(nextEvent)}
                        </p>
                        <a
                          className="text-xs font-semibold text-muted-foreground hover:text-primary-strong"
                          href={EVENTS_URL}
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

                      <ul className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm text-foreground/90">
                        <li className="flex items-start gap-2">
                          <Check className="mt-1 size-3.5 shrink-0 text-primary-strong" />
                          <span>Ulaz besplatan, svatko plaća svoje piće</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-1 size-3.5 shrink-0 text-primary-strong" />
                          <span>Ne moraš imati bitcoin niti išta znati unaprijed</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-1 size-3.5 shrink-0 text-primary-strong" />
                          <span>Srpski i engleski · broj stola u Telegramu</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-border/60 pt-4">
                      <div className="flex flex-wrap gap-2">
                        <ActionButton
                          href={eventHref(nextEvent.slug)}
                          icon={<ArrowRight className="size-4" />}
                          primary
                        >
                          Detalji susreta
                        </ActionButton>
                        <a
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                          download="dvadesetjedan-svi-dogadaji.ics"
                          href="/calendars/dvadesetjedan-svi-dogadaji.ics"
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

                      <a
                        className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary-strong"
                        href={START_MEETUP_URL}
                      >
                        <Coffee className="size-3.5 text-primary-strong" />
                        Nema susreta u tvom gradu? Pokreni kavu →
                      </a>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between p-6 sm:p-7">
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

        {/* Merged Community Photos + Regional Map + City Index */}
        <HomepageCommunityProof />

        {/* Learning Ladder: Beginners + Core Articles + Advanced Course */}
        <section
          aria-labelledby="ucenje-heading"
          className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            <div className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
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

              <a
                className="group mt-7 flex items-center justify-between gap-3 rounded-[1.125rem] bg-background/80 px-4 py-3.5 shadow-[var(--shadow-border)] transition-colors hover:bg-background hover:shadow-[var(--shadow-border-hover)]"
                href={BITCOIN_CORE_COURSE_URL}
              >
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary-strong">
                    Za naprednije · Linux i Bitcoin Core
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    Bitcoin Core Self-Custody Tečaj
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary-strong" />
              </a>
            </div>

            <div className="rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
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
                  href={ARTICLES_URL}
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
                      className="group flex items-center gap-3.5 rounded-[1.125rem] bg-background/75 p-2.5 pr-4 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                      href={articleHref(article.slug)}
                      key={article.slug}
                    >
                      {hasCover ? (
                        <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-[0.75rem] bg-[#0d0f12]">
                          <img
                            alt={article.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                            loading="lazy"
                            src={article.image}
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
                        <h4 className="mt-0.5 truncate text-base font-semibold tracking-[-0.025em] text-foreground group-hover:text-primary-strong">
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

        {/* Compact TwentyOne.World banner */}
        <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-8">
          <TwentyOneWorldNetwork href={media.twentyOneUrl} />
        </section>
      </main>
    </Layout>
  )
}
