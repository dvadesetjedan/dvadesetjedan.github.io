import {
  ArrowUpRight,
  CalendarDays,
  CircleDot,
  Images,
  MapPin,
  MapPinned,
  PlayCircle,
  Send,
} from "lucide-react"
import { useState, type ReactNode } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { EventMapGraphic } from "@/components/EventMapGraphic"
import { EventPhotoGallery } from "@/components/EventPhotoGallery"
import { GalleryLightbox } from "@/components/GalleryLightbox"
import { InfoTile } from "@/components/InfoTile"
import { Layout } from "@/components/Layout"
import { SafeImage } from "@/components/SafeImage"
import {
  getEventGallery,
  type GalleryPhoto,
} from "@/data/eventGalleries"
import {
  eventDefinitions,
  eventSortTime,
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
import { withBasePath } from "@/lib/routes"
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

const ROAD_EVENT_SLUGS = new Set([
  "btc-prague-2026",
  "btc-prague-2024",
  "btc-prague-2023",
  "plan-b-lugano-2024",
  "sofia-bitcoin-2025",
  "warsaw-bitcoin-film-fest-2024",
  "villa-btc-2026",
  "revolution-rocks-belgrade-2026",
  "bitcoin-konferencija-maribor-2024",
  "bitcoin-konferencija-podgorica-2024",
  "bridging-bitcoin-beograd-2024",
])

function photoCountLabel(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} fotografija`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} fotografije`
  }
  return `${count} fotografija`
}

export function EventPage({ event }: { event: EventEntry }) {
  usePageMeta(`${event.title} | DvadesetJedan`, truncateText(event.summary), {
    image: event.coverImage ?? `/og/dogadaji-${event.slug}.png`,
    ogDescription:
      isScheduledEvent(event) && event.recurrence
        ? `${event.city} · ${event.venue} · Treće srede u mesecu, 19:00`
        : undefined,
  })

  const gallery = getEventGallery(event.slug)
  const status = getEventStatus(event)
  const isCancelled = status === "cancelled"
  const youtubeId = getYoutubeId(event.videoUrl)
  const youtubeThumb = getYoutubeThumbnail(event.videoUrl, "hero")
  const [failedThumbSrc, setFailedThumbSrc] = useState<string | null>(null)
  const [heroLightboxOpen, setHeroLightboxOpen] = useState(false)
  const [cityStripLightboxIndex, setCityStripLightboxIndex] = useState<
    number | null
  >(null)
  const pastCityPhotos: GalleryPhoto[] =
    !event.coverImage && event.citySlug
      ? (() => {
          const pastInCity = eventDefinitions
            .filter(
              (entry) =>
                entry.citySlug === event.citySlug &&
                entry.slug !== event.slug &&
                getEventStatus(entry) === "past",
            )
            .sort((left, right) => eventSortTime(right) - eventSortTime(left))
          const picked: GalleryPhoto[] = []
          const seen = new Set<string>()
          for (const entry of pastInCity) {
            const entryGallery = getEventGallery(entry.slug)
            if (!entryGallery?.photos.length) continue
            const candidate =
              entryGallery.photos.find((photo) => photo.featured) ??
              entryGallery.photos[0]
            if (!candidate || seen.has(candidate.src)) continue
            seen.add(candidate.src)
            picked.push(candidate)
            if (picked.length >= 3) break
          }
          return picked
        })()
      : []
  const useFallbackThumb =
    Boolean(youtubeThumb) && failedThumbSrc === youtubeThumb?.jpg
  const videoPosterSrc =
    useFallbackThumb && event.coverImage
      ? event.coverImage
      : useFallbackThumb
        ? youtubeThumb?.fallbackJpg
        : youtubeThumb?.jpg
  const videoPosterWebp =
    useFallbackThumb && event.coverImage
      ? undefined
      : useFallbackThumb
        ? youtubeThumb?.fallbackWebp
        : youtubeThumb?.webp
  const isSinglePhotoGallery =
    Boolean(gallery?.photos.length === 1) && !youtubeId && Boolean(event.coverImage)
  const isRoad =
    ROAD_EVENT_SLUGS.has(event.slug) ||
    Boolean(event.tags?.includes("Konferencija"))
  const location = [event.venue, event.city, event.country]
    .filter(Boolean)
    .join(", ")
  const isMeetupListing = isScheduledEvent(event) && Boolean(event.meetupUrl)
  const isUpcoming = status === "upcoming"
  const showLiveActions = isScheduledEvent(event) && isUpcoming && !isCancelled
  const registrationAction = showLiveActions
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
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <BackLink
            href={
              isUpcoming
                ? EVENTS_URL
                : isRoad
                  ? `${EVENTS_URL}#na-putu`
                  : `${EVENTS_URL}#nasa-druzenja`
            }
          >
            {isUpcoming ? "Svi susreti" : isRoad ? "Na putu" : "Naša druženja"}
          </BackLink>
        </div>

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
                  key={videoPosterSrc}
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
                  src={videoPosterSrc}
                  webpSrc={videoPosterWebp}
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
            ) : event.coverImage && isSinglePhotoGallery ? (
              <button
                aria-label={`Otvori fotografiju: ${gallery?.photos[0]?.caption ?? event.title}`}
                className="group relative block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onClick={() => setHeroLightboxOpen(true)}
                type="button"
              >
                <SafeImage
                  alt={`${event.title} — ${location}`}
                  className={`h-48 w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015] motion-reduce:transition-none sm:h-[26rem] ${event.coverObjectPosition ?? "object-center"}`}
                  fallbackClassName={`h-48 w-full object-cover sm:h-[26rem] ${event.coverObjectPosition ?? "object-center"}`}
                  fetchPriority="high"
                  height={1000}
                  loading="eager"
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  src={event.coverImage}
                  width={1600}
                />
              </button>
            ) : event.coverImage ? (
              <SafeImage
                alt={`${event.title} — ${location}`}
                className={`h-48 w-full object-cover sm:h-[26rem] ${event.coverObjectPosition ?? "object-center"}`}
                fallbackClassName={`h-48 w-full object-cover sm:h-[26rem] ${event.coverObjectPosition ?? "object-center"}`}
                fetchPriority="high"
                height={1000}
                loading="eager"
                sizes="(min-width: 1024px) 1024px, 100vw"
                src={event.coverImage}
                width={1600}
              />
            ) : (
              <EventMapGraphic
                className="h-44 w-full sm:h-[22rem]"
                event={event}
                priority
                variant="hero"
              />
            )}
            {gallery?.photos.length ? (
              <span className="pointer-events-none absolute bottom-4 right-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3.5 text-xs font-semibold text-white backdrop-blur tabular-nums sm:bottom-5 sm:right-5 sm:min-h-10 sm:px-4">
                <Images className="size-4" />
                {photoCountLabel(gallery.photos.length)}
              </span>
            ) : null}
          </div>

          <div className="grid gap-8 px-5 py-7 sm:gap-10 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <h1 className="safe-heading text-3xl font-semibold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-5xl">
                {event.title}
              </h1>
              {isCancelled ? (
                <p className="mt-4 inline-flex rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-white">
                  Događaj je otkazan
                </p>
              ) : null}

              <div className="mt-6 grid gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-4">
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
                    icon={<MapPin className="size-4" />}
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
                  icon={<CircleDot className="size-4" />}
                  label="Status"
                  value={
                    isCancelled
                      ? "Otkazano"
                      : status === "upcoming"
                        ? "Nadolazeći susret"
                        : isArchiveEvent(event)
                          ? "Arhivski zapis"
                          : "Prošli susret"
                  }
                />
              </div>

              {registrationAction ? (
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

              <div className="mt-8 space-y-5 text-base leading-8 text-foreground sm:mt-10">
                {event.description.map((paragraph) => (
                  <p key={paragraph}>{renderDescriptionParagraph(paragraph)}</p>
                ))}
              </div>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-40 lg:self-start">
              {showLiveActions ? (
                <>
                  {registrationAction ? (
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
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-card px-5 py-3 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                    href={withBasePath(makeIcsUrl(event))}
                    type="text/calendar"
                  >
                    <CalendarDays className="size-4" />
                    Preuzmi ICS
                  </a>
                </>
              ) : isScheduledEvent(event) && event.mapUrl ? (
                <ActionButton
                  className="w-full justify-center"
                  external
                  href={event.mapUrl}
                  icon={<MapPinned className="size-4" />}
                >
                  Otvori Google Maps
                </ActionButton>
              ) : null}
              {isScheduledEvent(event) && event.sourceUrl && !event.meetupUrl ? (
                <ActionButton
                  className="w-full justify-center"
                  external
                  href={event.sourceUrl}
                  icon={<ArrowUpRight className="size-4" />}
                >
                  {event.sourceName ?? "Izvor"}
                </ActionButton>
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

              {pastCityPhotos.length > 0 ? (
                <div className="mt-2 rounded-[1.25rem] bg-background/80 p-3.5 shadow-[var(--shadow-border)]">
                  <p className="text-xs font-semibold text-foreground">
                    S prijašnjih druženja ({event.city})
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {pastCityPhotos.map((photo, index) => (
                      <button
                        aria-label={`Otvori fotografiju: ${photo.caption}`}
                        className="group block cursor-pointer overflow-hidden rounded-lg bg-[#0d0f12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        key={photo.src}
                        onClick={() => setCityStripLightboxIndex(index)}
                        type="button"
                      >
                        <SafeImage
                          alt={photo.alt}
                          className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
                          height={160}
                          loading="lazy"
                          pictureClassName="block w-full"
                          sizes="96px"
                          src={photo.src}
                          width={160}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
        </article>

        {gallery?.photos.length && !isSinglePhotoGallery ? (
          <EventPhotoGallery gallery={gallery} />
        ) : null}
        {heroLightboxOpen && gallery?.photos.length ? (
          <GalleryLightbox
            activeIndex={0}
            onChange={() => {}}
            onClose={() => setHeroLightboxOpen(false)}
            photos={gallery.photos}
          />
        ) : null}
        {cityStripLightboxIndex !== null && pastCityPhotos.length ? (
          <GalleryLightbox
            activeIndex={cityStripLightboxIndex}
            onChange={setCityStripLightboxIndex}
            onClose={() => setCityStripLightboxIndex(null)}
            photos={pastCityPhotos}
          />
        ) : null}
      </main>
    </Layout>
  )
}
