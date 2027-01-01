import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Coffee,
  Compass,
  Images,
  MapPinned,
  Send,
} from "lucide-react"
import { useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { CommunityMap } from "@/components/CommunityMap"
import { EventCard } from "@/components/EventCard"
import { EventMapGraphic } from "@/components/EventMapGraphic"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { SafeImage } from "@/components/SafeImage"
import type { CityEntry } from "@/data/cities"
import { getEventGallery } from "@/data/eventGalleries"
import { eventMeta } from "@/data/eventMeta"
import {
  eventSortTime,
  getEventStatus,
  isArchiveEvent,
  type EventEntry,
} from "@/data/events"
import {
  CITIES_URL,
  MEETUPS_TELEGRAM_URL,
  START_MEETUP_URL,
} from "@/data/site"
import { cityHref, eventHref, formatEventDate } from "@/lib/content"
import { withBasePath } from "@/lib/routes"
import { usePageMeta } from "@/lib/usePageMeta"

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

function isRoadEvent(event: EventEntry) {
  return (
    ROAD_EVENT_SLUGS.has(event.slug) ||
    Boolean(event.tags?.includes("Konferencija"))
  )
}

function eventYearKey(event: EventEntry) {
  const raw = isArchiveEvent(event) ? event.sortDate : event.start
  if (!raw) return "Arhiva"
  const year = new Date(raw).getFullYear()
  return Number.isNaN(year) ? "Arhiva" : String(year)
}

function isPhotoMilestone(event: EventEntry) {
  const gallery = getEventGallery(event.slug)
  return Boolean(event.videoUrl || (gallery && gallery.photos.length >= 3))
}

function hrCount(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} ${few}`
  }
  return `${count} ${many}`
}

function eventCountLabel(count: number) {
  return hrCount(count, "susret", "susreta", "susreta")
}

function roadCountLabel(count: number) {
  return hrCount(count, "događaj", "događaja", "događaja")
}

function cityAnchorId(city: string) {
  return `grad-${city.toLowerCase().replace(/\s+/g, "-")}`
}

function CompactArchiveRow({ event }: { event: EventEntry }) {
  const gallery = getEventGallery(event.slug)
  const photoCount = gallery?.photos.length ?? 0

  return (
    <a
      className="group flex min-w-0 items-center gap-3 overflow-hidden rounded-[1.15rem] bg-card/85 p-3 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none sm:gap-4"
      href={eventHref(event.slug)}
    >
      {event.coverImage ? (
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[0.8rem] bg-muted/50 sm:h-18 sm:w-28">
          <SafeImage
            alt={`${event.title} — ${event.city}`}
            className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none ${event.coverObjectPosition ?? "object-center"}`}
            fallbackClassName="h-full w-full object-cover"
            height={240}
            loading="lazy"
            pictureClassName="block h-full w-full"
            sizes="112px"
            src={event.coverImage}
            width={360}
          />
        </div>
      ) : null}

      <div className={event.coverImage ? "min-w-0 flex-1" : "min-w-0 flex-1 py-1 pl-1"}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
          <span className="tabular-nums">{formatEventDate(event)}</span>
          <span className="truncate">
            {event.city}, {event.country}
          </span>
          {photoCount > 1 ? (
            <span className="inline-flex items-center gap-1 text-primary-strong tabular-nums">
              <Images className="size-3" />
              {photoCount}
            </span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-sm font-semibold tracking-[-0.02em] text-foreground group-hover:text-primary-strong sm:text-base">
          {event.title}
        </p>
      </div>

      <ArrowRight className="mr-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong motion-reduce:transition-none" />
    </a>
  )
}

export function EventsPage({
  cities,
  events,
}: {
  cities: CityEntry[]
  events: EventEntry[]
}) {
  usePageMeta(
    "Susreti | DvadesetJedan",
    "Nadolazeći Bitcoin susreti, arhiva lokalnih druženja i regionalne konferencije.",
  )

  const [activeCitySlug, setActiveCitySlug] = useState<string | null>(null)
  const now = new Date()

  const upcomingEvents = events
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .filter(
      (event) => activeCitySlug === null || event.citySlug === activeCitySlug,
    )
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))

  const pastEvents = events
    .filter((event) => getEventStatus(event, now) === "past")
    .filter(
      (event) => activeCitySlug === null || event.citySlug === activeCitySlug,
    )
    .sort((left, right) => eventSortTime(right) - eventSortTime(left))

  const cancelledEvents = events.filter(
    (event) =>
      getEventStatus(event, now) === "cancelled" &&
      (activeCitySlug === null || event.citySlug === activeCitySlug),
  )

  const localPastEvents = pastEvents.filter((event) => !isRoadEvent(event))
  const roadPastEvents = pastEvents.filter((event) => isRoadEvent(event))

  // Group local past events year by year (newest first, undated at end)
  const localByYear = (() => {
    const map = new Map<string, EventEntry[]>()
    for (const event of localPastEvents) {
      const key = eventYearKey(event)
      const list = map.get(key)
      if (list) list.push(event)
      else map.set(key, [event])
    }
    return [...map.entries()].sort(([a], [b]) => {
      if (a === "Arhiva") return 1
      if (b === "Arhiva") return -1
      return Number(b) - Number(a)
    })
  })()

  const cityAnchorOwners = new Map<string, string>()
  for (const event of [...upcomingEvents, ...cancelledEvents, ...pastEvents]) {
    if (!cityAnchorOwners.has(event.city)) {
      cityAnchorOwners.set(event.city, event.slug)
    }
  }

  const cityGroups = cities
    .filter((city) => events.some((event) => event.citySlug === city.slug))
    .sort((left, right) => left.name.localeCompare(right.name, "hr"))

  const emergingCities = cities
    .filter((city) => !events.some((event) => event.citySlug === city.slug))
    .sort((left, right) => left.name.localeCompare(right.name, "hr"))

  const featuredUpcoming =
    upcomingEvents.length === 1 ? upcomingEvents[0] : undefined

  const activeCity = activeCitySlug
    ? cities.find((c) => c.slug === activeCitySlug)
    : undefined

  const startMeetupHref = activeCity
    ? `${START_MEETUP_URL}?grad=${encodeURIComponent(activeCity.name)}`
    : START_MEETUP_URL

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                href={startMeetupHref}
                icon={<Coffee className="size-4" />}
                primary
              >
                Pokreni susret
              </ActionButton>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                download="dvadesetjedan-svi-dogadaji.ics"
                href={withBasePath("/calendars/dvadesetjedan-svi-dogadaji.ics")}
                type="text/calendar"
              >
                <CalendarDays className="size-4" />
                Kalendar (.ics)
              </a>
            </>
          }
          compact
          intro="Otvorena Bitcoin-only druženja u regiji i zajednička putovanja na konferencije."
          title="Susreti"
        />

        {/* Wrapper lets mobile put next meetup above city filters */}
        <div className="flex flex-col">
        {/* City filter bar + emerging cities quick links */}
        <div className="order-2 mt-5 space-y-3 md:order-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                  activeCitySlug === null
                    ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                    : "bg-card text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                }`}
                onClick={() => setActiveCitySlug(null)}
                type="button"
              >
                Svi gradovi
              </button>
              {cityGroups.map((city) => (
                <button
                  className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                    activeCitySlug === city.slug
                      ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                      : "bg-card text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                  }`}
                  key={city.slug}
                  onClick={() => setActiveCitySlug(city.slug)}
                  type="button"
                >
                  {city.name}
                </button>
              ))}
            </div>

            <a
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary-strong"
              href={eventMeta.primarySourceUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Najave na Telegramu
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>

          {emergingCities.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">
                Još nema susreta:
              </span>
              {emergingCities.map((city) => (
                <a
                  className="inline-flex min-h-7 items-center rounded-full border border-border/70 bg-card/70 px-2.5 py-0.5 transition-colors hover:border-primary/45 hover:text-foreground"
                  href={cityHref(city.slug)}
                  key={city.slug}
                >
                  {city.name}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {/* 1. Upcoming events — immediately above the fold on mobile and desktop */}
        <section className="order-1 mt-6 md:order-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Sljedeći susret
            </h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {eventCountLabel(upcomingEvents.length)}
            </p>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="mt-4 rounded-[1.35rem] bg-card/85 px-6 py-7 shadow-[var(--shadow-border)]">
              <p className="text-base font-medium text-foreground">
                Trenutno nema najavljenih susreta za ovaj grad.
              </p>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                Dvoje ljudi na kavi već je meetup. Javi se u Telegram temi za
                susrete ili pripremi najavu u minuti.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ActionButton
                  href={startMeetupHref}
                  icon={<Coffee className="size-4" />}
                  primary
                >
                  Pokreni susret
                </ActionButton>
                <ActionButton
                  external
                  href={MEETUPS_TELEGRAM_URL}
                  icon={<Send className="size-4" />}
                >
                  Telegram za susrete
                </ActionButton>
              </div>
            </div>
          ) : featuredUpcoming ? (
            <div
              className="mt-4 scroll-mt-24"
              id={
                cityAnchorOwners.get(featuredUpcoming.city) ===
                featuredUpcoming.slug
                  ? cityAnchorId(featuredUpcoming.city)
                  : undefined
              }
            >
              <a
                className="group grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none md:grid-cols-[1.08fr_1fr]"
                href={eventHref(featuredUpcoming.slug)}
              >
                <div className="relative min-h-[14rem] overflow-hidden bg-muted/50 md:min-h-[19rem]">
                  {featuredUpcoming.coverImage ? (
                    <SafeImage
                      alt={`${featuredUpcoming.title} — ${featuredUpcoming.venue}`}
                      className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none ${featuredUpcoming.coverObjectPosition ?? "object-center"}`}
                      fallbackClassName="h-full w-full object-cover"
                      height={900}
                      loading="eager"
                      pictureClassName="block h-full w-full"
                      sizes="(min-width: 1280px) 640px, (min-width: 768px) 52vw, 95vw"
                      src={featuredUpcoming.coverImage}
                      width={1440}
                    />
                  ) : (
                    <EventMapGraphic
                      className="h-full min-h-[14rem] w-full md:min-h-[19rem]"
                      event={featuredUpcoming}
                      priority
                      variant="card"
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8">
                  <div>
                    {"recurrence" in featuredUpcoming &&
                    featuredUpcoming.recurrence ? (
                      <span className="inline-flex rounded-full border border-primary/35 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
                        Treće srede u mesecu
                      </span>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <CalendarDays className="size-3.5 text-primary-strong" />
                        {formatEventDate(featuredUpcoming)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinned className="size-3.5 text-primary-strong" />
                        {featuredUpcoming.city}, {featuredUpcoming.country}
                      </span>
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                      {featuredUpcoming.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                      Otvoreno Bitcoin-only druženje na srpskom i engleskom.
                      Broj stola objavljujemo u Telegramu.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-border/50 pt-4 text-sm">
                    <span className="truncate text-muted-foreground">
                      {featuredUpcoming.venue}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary-strong">
                      Detalji dolaska
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </span>
                  </div>
                </div>
              </a>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
              {upcomingEvents.map((event) => (
                <div
                  className="min-w-0 scroll-mt-24"
                  id={
                    cityAnchorOwners.get(event.city) === event.slug
                      ? cityAnchorId(event.city)
                      : undefined
                  }
                  key={event.slug}
                >
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          )}
        </section>
        </div>

        {cancelledEvents.length ? (
          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                Otkazani susreti
              </h2>
              <p className="text-xs text-muted-foreground tabular-nums">
                {eventCountLabel(cancelledEvents.length)}
              </p>
            </div>
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
              {cancelledEvents.map((event) => (
                <div
                  className="min-w-0 scroll-mt-24"
                  id={
                    cityAnchorOwners.get(event.city) === event.slug
                      ? cityAnchorId(event.city)
                      : undefined
                  }
                  key={event.slug}
                >
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* 2. Naša druženja — year-by-year timeline with multi-photo milestones highlighted */}
        {localPastEvents.length > 0 ? (
          <section className="mt-12 scroll-mt-24" id="nasa-druzenja">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">
                  Naša druženja
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Lokalni meetupi, kave i večeri zajednice kroz godine.
                </p>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {eventCountLabel(localPastEvents.length)}
              </p>
            </div>

            {activeCitySlug === null ? (
              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {[
                  {
                    slug: "rab-meetup-2022",
                    src: "/images/events/Rab meetup 2022.37.jpeg",
                    alt: "Bitcoin druženje za stolom pod borovima na Rabu, 2022.",
                    label: "Rab · 2022.",
                    position: "object-center",
                  },
                  {
                    slug: "beograd-bitcoin-meetup-2024",
                    src: "/images/events/belgrade bitcoin meetup 2024.jpeg",
                    alt: "Bitcoin meetup u Beogradu, 2024.",
                    label: "Beograd · 2024.",
                    position: "object-[center_72%]",
                  },
                  {
                    slug: "kraljevica-meetup-kolovoz-2024",
                    src: "/images/events/kraljevica meetup august 2024.jpeg",
                    alt: "Bitcoin meetup u Kraljevici, kolovoz 2024.",
                    label: "Kraljevica · 2024.",
                    position: "object-center",
                  },
                ].map((moment) => (
                  <a
                    className="group relative block overflow-hidden rounded-[1.2rem] bg-[#0d0f12] shadow-[var(--shadow-border)]"
                    href={eventHref(moment.slug)}
                    key={moment.slug}
                  >
                    <SafeImage
                      alt={moment.alt}
                      className={`aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none ${moment.position}`}
                      height={360}
                      loading="lazy"
                      pictureClassName="block w-full"
                      sizes="(min-width: 1024px) 390px, (min-width: 640px) 33vw, 100vw"
                      src={moment.src}
                      width={576}
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent" />
                    <span className="pointer-events-none absolute bottom-2.5 left-3 text-xs font-semibold text-white">
                      {moment.label}
                    </span>
                  </a>
                ))}
              </div>
            ) : null}

            <div className="mt-6 space-y-10">
              {localByYear.map(([year, yearEvents]) => {
                const milestones = yearEvents.filter(isPhotoMilestone)
                const compactEntries = yearEvents.filter(
                  (event) => !isPhotoMilestone(event),
                )

                return (
                  <div
                    className="relative min-w-0 border-l border-border/70 pl-4 sm:pl-7"
                    key={year}
                  >
                    <div className="flex items-center gap-3">
                      <span className="absolute -left-[5px] size-2.5 rounded-full bg-primary" />
                      <h3 className="text-lg font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                        {year}
                      </h3>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {eventCountLabel(yearEvents.length)}
                      </span>
                    </div>

                    {milestones.length > 0 ? (
                      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
                        {milestones.map((event) => (
                          <div
                            className="min-w-0 scroll-mt-24"
                            id={
                              cityAnchorOwners.get(event.city) === event.slug
                                ? cityAnchorId(event.city)
                                : undefined
                            }
                            key={event.slug}
                          >
                            <EventCard event={event} />
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {compactEntries.length > 0 ? (
                      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
                        {compactEntries.map((event) => (
                          <div
                            className="min-w-0 scroll-mt-24"
                            id={
                              cityAnchorOwners.get(event.city) === event.slug
                                ? cityAnchorId(event.city)
                                : undefined
                            }
                            key={event.slug}
                          >
                            <CompactArchiveRow event={event} />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </section>
        ) : null}

        {/* 3. Na putu — conferences, festivals & regional events */}
        {roadPastEvents.length > 0 ? (
          <section className="mt-14 scroll-mt-24" id="na-putu">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                  <Compass className="size-3.5" />
                  Konferencije i festivali
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                  Na putu
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Veći događaji i konferencije na kojima se ekipa iz regije
                  okuplja izvan lokalnih kava.
                </p>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {roadCountLabel(roadPastEvents.length)}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 lg:grid-cols-3">
              {roadPastEvents.map((event) => (
                <div
                  className="min-w-0 scroll-mt-24"
                  id={
                    cityAnchorOwners.get(event.city) === event.slug
                      ? cityAnchorId(event.city)
                      : undefined
                  }
                  key={event.slug}
                >
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {localPastEvents.length === 0 && roadPastEvents.length === 0 ? (
          <div className="mt-8 rounded-[1.35rem] bg-card px-6 py-8 text-sm text-muted-foreground shadow-[var(--shadow-border)]">
            Nema arhiviranih susreta za ovaj odabir.
          </div>
        ) : null}

        {/* 4. Regional Map — synced with filters */}
        <section className="mt-14">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Karta gradova
            </h2>
            <a
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-strong hover:text-foreground"
              href={withBasePath(CITIES_URL)}
            >
              Svi gradovi ({cities.length})
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
          <CommunityMap
            cities={cities}
            compact
            events={events}
            onSelectCity={(slug) => setActiveCitySlug(slug)}
            selectedCitySlug={activeCitySlug}
          />
        </section>

        {/* 5. Compact Start Meetup strip */}
        <section className="mt-10 flex flex-col gap-4 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.03em] text-foreground sm:text-xl">
              Nema susreta u tvom gradu?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Dvoje ljudi na kavi već je meetup. Javi se u Telegram i pitaj tko
              je u blizini.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <ActionButton
              href={startMeetupHref}
              icon={<Coffee className="size-4" />}
              primary
            >
              Pokreni susret
            </ActionButton>
            <ActionButton
              external
              href={MEETUPS_TELEGRAM_URL}
              icon={<Send className="size-4" />}
            >
              Telegram za susrete
            </ActionButton>
          </div>
        </section>
      </main>
    </Layout>
  )
}
