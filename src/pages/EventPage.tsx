import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Images,
  MapPinned,
  PlayCircle,
  Send,
} from "lucide-react"
import { useState, type ReactNode } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { EventPhotoGallery } from "@/components/EventPhotoGallery"
import { InfoTile } from "@/components/InfoTile"
import { Layout } from "@/components/Layout"
import { SafeImage } from "@/components/SafeImage"
import {
  eventGalleries,
  getEventGallery,
  type EventGallery,
} from "@/data/eventGalleries"
import { eventMeta } from "@/data/eventMeta"
import {
  getEventStatus,
  isArchiveEvent,
  isScheduledEvent,
  type EventEntry,
} from "@/data/events"
import { EVENTS_URL, MEETUPS_TELEGRAM_URL } from "@/data/site"
import {
  cityHref,
  formatEventTimeRange,
  makeGoogleCalendarUrl,
} from "@/lib/content"
import { makeIcsUrl } from "@/lib/event-calendar"
import { getYoutubeId, getYoutubeThumbnail } from "@/lib/images"
import { truncateText } from "@/lib/text"
import { usePageMeta } from "@/lib/usePageMeta"

const DESCRIPTION_LINKS = [
  { label: "Bull Bitcoin", href: "https://www.bullbitcoin.com/" },
  { label: "Revolution.Rocks", href: "https://www.revolution.rocks/" },
] as const

function renderDescriptionParagraph(paragraph: string) {
  return DESCRIPTION_LINKS.reduce<ReactNode[]>(
    (segments, link) => {
      return segments.flatMap((segment, segmentIndex) => {
        if (typeof segment !== "string" || !segment.includes(link.label)) {
          return segment
        }

        return segment.split(link.label).map((part, partIndex, parts) => (
          <span key={`${link.label}-${segmentIndex}-${partIndex}`}>
            {part}
            {partIndex < parts.length - 1 ? (
              <a
                className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-primary"
                href={link.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {link.label}
              </a>
            ) : null}
          </span>
        ))
      })
    },
    [paragraph],
  )
}

const PAST_BELGRADE_GALLERY_SLUGS = [
  "beograd-bitcoin-meetup-2024",
  "beograd-meetup-svibanj-2023",
  "bitcoin-van-beograd-2023",
  "halving-meetup-beograd-2024",
  "bitcoin-knjige-beograd-2023",
  "bridging-bitcoin-beograd-2024",
] as const

function buildPastBelgradeGallery(): EventGallery | undefined {
  const photos = PAST_BELGRADE_GALLERY_SLUGS.map((slug) => {
    const g = eventGalleries[slug]
    if (!g?.photos.length) return null
    return g.photos.find((p) => p.featured) ?? g.photos[0]
  }).filter((p): p is EventGallery["photos"][number] => Boolean(p))

  if (!photos.length) return undefined
  return {
    eventSlug: "bitcoin-only-meetup-belgrade",
    photos,
  }
}

export function EventPage({ event }: { event: EventEntry }) {
  usePageMeta(`${event.title} | DvadesetJedan`, truncateText(event.summary))

  const ownGallery = getEventGallery(event.slug)
  const pastBelgradeGallery =
    !ownGallery && event.slug === "bitcoin-only-meetup-belgrade"
      ? buildPastBelgradeGallery()
      : undefined
  const gallery = ownGallery
  const status = getEventStatus(event)
  const isCancelled = status === "cancelled"
  const youtubeId = getYoutubeId(event.videoUrl)
  const youtubeThumb = getYoutubeThumbnail(event.videoUrl)
  const [failedThumbSrc, setFailedThumbSrc] = useState<string | null>(null)
  const useFallbackThumb =
    Boolean(youtubeThumb) && failedThumbSrc === youtubeThumb?.jpg
  const location = [event.venue, event.city, event.country]
    .filter(Boolean)
    .join(", ")
  const isMeetupListing = isScheduledEvent(event) && Boolean(event.meetupUrl)
  const registrationAction = isScheduledEvent(event)
    ? isMeetupListing
      ? {
          href: MEETUPS_TELEGRAM_URL,
          icon: <Send className="size-4" />,
          label: "Informacije u Telegramu",
        }
      : {
          href: event.registrationUrl,
          icon: <ArrowUpRight className="size-4" />,
          label: "Otvori prijavu",
        }
    : null

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href={EVENTS_URL}>Svi događaji</BackLink>

        <article className="overflow-hidden rounded-[1.75rem] bg-card/85 shadow-[var(--shadow-border)]">
          <div className="relative bg-muted/50">
            {youtubeId ? (
              <a
                aria-label={`Pogledaj ${event.title} aftermovie na YouTubeu`}
                className="group relative block aspect-video overflow-hidden bg-black"
                href={event.videoUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <SafeImage
                  key={
                    useFallbackThumb
                      ? youtubeThumb?.fallbackJpg
                      : youtubeThumb?.jpg
                  }
                  alt={`${event.title} — kadar iz aftermovie videa`}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  fallbackClassName="h-full w-full object-cover"
                  fetchPriority="high"
                  height={1080}
                  loading="eager"
                  onError={() => {
                    if (youtubeThumb && !useFallbackThumb) {
                      setFailedThumbSrc(youtubeThumb.jpg)
                    }
                  }}
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  src={
                    useFallbackThumb
                      ? youtubeThumb?.fallbackJpg
                      : youtubeThumb?.jpg
                  }
                  webpSrc={
                    useFallbackThumb
                      ? youtubeThumb?.fallbackWebp
                      : youtubeThumb?.webp
                  }
                  width={1920}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/10 transition-colors duration-150 group-hover:from-black/65" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-16 items-center justify-center rounded-full border border-white/30 bg-black/75 text-white shadow-lg backdrop-blur-sm transition-[translate,scale,background-color,color] duration-150 ease-out group-hover:-translate-y-0.5 group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-fg)] group-active:scale-[0.96] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-active:scale-100 sm:size-20">
                    <PlayCircle className="size-8 sm:size-10" />
                  </span>
                </span>
                <span className="absolute bottom-5 left-5 text-sm font-semibold text-white sm:bottom-7 sm:left-8 sm:text-base">
                  {event.videoLabel ?? `${event.title} · video zapis`}
                </span>
              </a>
            ) : (
              <SafeImage
                alt={`${event.title} — ${location}`}
                className={`h-[22rem] w-full object-cover sm:h-[28rem] ${event.coverObjectPosition ?? "object-center"}`}
                fallbackClassName={`h-[22rem] w-full object-cover sm:h-[28rem] ${event.coverObjectPosition ?? "object-center"}`}
                fetchPriority="high"
                height={1000}
                loading="eager"
                sizes="(min-width: 1024px) 1024px, 100vw"
                src={event.coverImage}
                width={1600}
              />
            )}
            {gallery?.photos.length ? (
              <span className="absolute bottom-5 right-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-4 text-xs font-semibold text-white backdrop-blur">
                <Images className="size-4" />
                {gallery.photos.length} fotografija
              </span>
            ) : null}
          </div>

          <div className="grid gap-10 px-6 py-8 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <h1 className="safe-heading text-5xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl">
                {event.title}
              </h1>
              {isCancelled ? (
                <p className="mt-4 inline-flex rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-white">
                  Događaj je otkazan
                </p>
              ) : null}
              {isArchiveEvent(event) ? (
                <p className="mt-4 inline-flex rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-strong">
                  Dokumentirana arhiva
                </p>
              ) : null}

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <InfoTile
                  icon={<CalendarDays className="size-4" />}
                  label={isArchiveEvent(event) ? "Vrijeme" : "Datum i vrijeme"}
                  value={formatEventTimeRange(event)}
                />
                <InfoTile
                  icon={<MapPinned className="size-4" />}
                  label="Lokacija"
                  value={location}
                />
                {isScheduledEvent(event) ? (
                  <InfoTile
                    icon={<Clock3 className="size-4" />}
                    label="Adresa"
                    value={
                      event.address ? (
                        <a
                          className="inline-flex items-center gap-1 text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-primary"
                          href={event.mapUrl}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {event.address}
                          <ArrowUpRight className="size-3.5" />
                        </a>
                      ) : (
                        "Lokacija će biti objavljena naknadno."
                      )
                    }
                  />
                ) : null}
                <InfoTile
                  icon={<CalendarDays className="size-4" />}
                  label="Status"
                  value={
                    isCancelled
                      ? "Otkazano"
                      : status === "upcoming"
                        ? "Nadolazeći događaj"
                        : isArchiveEvent(event)
                          ? "Arhivski zapis"
                          : "Prošli događaj"
                  }
                />
              </div>

              {registrationAction && !isCancelled ? (
                <ActionButton
                  className="mt-6 w-full justify-center lg:hidden"
                  external
                  href={registrationAction.href}
                  icon={registrationAction.icon}
                  primary
                >
                  {registrationAction.label}
                </ActionButton>
              ) : null}

              <div className="mt-10 space-y-5 text-base leading-8 text-foreground">
                {event.description.map((paragraph) => (
                  <p key={paragraph}>{renderDescriptionParagraph(paragraph)}</p>
                ))}
              </div>

              {!isArchiveEvent(event) ? (
                <p className="mt-8 rounded-[1.25rem] bg-primary/8 px-5 py-4 text-sm leading-7 text-foreground shadow-[var(--shadow-border)] sm:px-6">
                  Slobodno dođi i ako tek upoznaješ Bitcoin. {eventMeta.freshnessNote}
                </p>
              ) : null}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-40 lg:self-start">
              {isScheduledEvent(event) ? (
                <>
                  {registrationAction && !isCancelled ? (
                    <div className="hidden lg:block">
                      <ActionButton
                        className="w-full justify-center"
                        external
                        href={registrationAction.href}
                        icon={registrationAction.icon}
                        primary
                      >
                        {registrationAction.label}
                      </ActionButton>
                    </div>
                  ) : null}
                  <ActionButton
                    className="w-full justify-center"
                    external
                    href={event.mapUrl}
                    icon={<MapPinned className="size-4" />}
                  >
                    Otvori Google Maps
                  </ActionButton>
                  <ActionButton
                    className="w-full justify-center"
                    external
                    href={makeGoogleCalendarUrl(event)}
                    icon={<CalendarDays className="size-4" />}
                  >
                    Dodaj u Google kalendar
                  </ActionButton>
                  {/* Let Safari hand the HTTP calendar file to Calendar instead of forcing a download. */}
                  <a
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-card py-3 pl-[1.125rem] pr-5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:pr-6"
                    href={makeIcsUrl(event)}
                    type="text/calendar"
                  >
                    <CalendarDays className="size-4" />
                    Preuzmi ICS
                  </a>
                  {event.sourceUrl && !event.meetupUrl ? (
                    <ActionButton
                      className="w-full justify-center"
                      external
                      href={event.sourceUrl}
                      icon={<ArrowUpRight className="size-4" />}
                    >
                      {event.sourceName ?? "Izvor"}
                    </ActionButton>
                  ) : null}
                </>
              ) : null}
              {event.citySlug ? (
                <ActionButton
                  className="w-full justify-center"
                  href={cityHref(event.citySlug)}
                  icon={<MapPinned className="size-4" />}
                >
                  Stranica grada
                </ActionButton>
              ) : null}
              {event.videoUrl ? (
                <ActionButton
                  className="w-full justify-center"
                  external
                  href={event.videoUrl}
                  icon={<PlayCircle className="size-4" />}
                >
                  Pogledaj na YouTubeu
                </ActionButton>
              ) : null}
            </aside>
          </div>
        </article>

        {gallery?.photos.length ? (
          <EventPhotoGallery gallery={gallery} />
        ) : null}

        {pastBelgradeGallery?.photos.length ? (
          <section className="mt-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              S prijašnjih druženja u Beogradu
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Fotografije s ranijih susreta u Beogradu na različitim lokacijama.
            </p>
            <EventPhotoGallery gallery={pastBelgradeGallery} />
          </section>
        ) : null}
      </main>
    </Layout>
  )
}
