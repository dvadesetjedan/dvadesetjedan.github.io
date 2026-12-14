import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Coffee,
  MapPinned,
  Send,
} from "lucide-react"
import { useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { CommunityMap } from "@/components/CommunityMap"
import { EventCard } from "@/components/EventCard"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { SafeImage } from "@/components/SafeImage"
import type { CityEntry } from "@/data/cities"
import { eventMeta } from "@/data/eventMeta"
import {
  eventSortTime,
  getEventStatus,
  type EventEntry,
} from "@/data/events"
import { CITIES_URL, START_MEETUP_URL } from "@/data/site"
import {
  communityHref,
  eventHref,
  formatEpisodeDate,
  formatEventDate,
} from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const eventSteps = [
  "Odaberi grad i okvirni datum",
  "Nađi jednostavnu lokaciju za razgovor",
  "Javi se u Telegram grupi",
  "Zadrži Bitcoin-only fokus",
  "Počni malim druženjem, ne velikim događajem",
] as const

function eventCountLabel(count: number) {
  return count === 1 ? "1 događaj" : `${count} događaja`
}

function cityAnchorId(city: string) {
  return `grad-${city.toLowerCase().replace(/\s+/g, "-")}`
}

export function EventsPage({
  cities,
  events,
}: {
  cities: CityEntry[]
  events: EventEntry[]
}) {
  usePageMeta(
    "Događaji | DvadesetJedan",
    "Nadolazeći Bitcoin događaji, arhiva druženja i način kako predložiti lokalni događaj kroz DvadesetJedan zajednicu.",
  )

  const [activeCitySlug, setActiveCitySlug] = useState<string | null>(null)
  const now = new Date()
  const totalUpcomingCount = events.filter(
    (event) => getEventStatus(event, now) === "upcoming",
  ).length
  const totalArchiveCount = events.filter(
    (event) => getEventStatus(event, now) === "past",
  ).length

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
  const cityAnchorOwners = new Map<string, string>()
  for (const event of [...upcomingEvents, ...cancelledEvents, ...pastEvents]) {
    if (!cityAnchorOwners.has(event.city)) {
      cityAnchorOwners.set(event.city, event.slug)
    }
  }
  const cityGroups = cities
    .filter((city) => events.some((event) => event.citySlug === city.slug))
    .sort((left, right) => left.name.localeCompare(right.name, "hr"))

  const featuredUpcoming =
    upcomingEvents.length === 1 ? upcomingEvents[0] : undefined

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Mreža susreta
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {totalUpcomingCount}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    nadolazeći
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {totalArchiveCount}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    u arhivi
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {cities.length}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    gradova
                  </p>
                </div>
              </div>
              <a
                className="mt-5 flex items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs font-semibold text-primary-strong hover:text-foreground"
                href={START_MEETUP_URL}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Coffee className="size-3.5 shrink-0" />
                  <span>Pokreni kavu u svom gradu</span>
                </span>
                <ArrowUpRight className="size-3.5 shrink-0" />
              </a>
            </div>
          }
          eyebrow="Događaji"
          intro="Nadolazeći događaji i fotografska arhiva prethodnih druženja, sa zasebnom stranicom za svaki potvrđeni ili dokumentirani događaj."
          title="Pregled svih događaja na jednom mjestu."
        />

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
          <p className="text-sm leading-7 text-muted-foreground">
            {eventMeta.freshnessNote}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <a
              className="inline-flex min-h-10 items-center font-medium text-foreground hover:text-primary-strong"
              href={eventMeta.primarySourceUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Službeni izvor: {eventMeta.primarySourceName}
            </a>
            {"lastManualCheck" in eventMeta && eventMeta.lastManualCheck ? (
              <span className="text-muted-foreground tabular-nums">
                Zadnje ručno ažuriranje:{" "}
                {formatEpisodeDate(eventMeta.lastManualCheck)}
              </span>
            ) : null}
            <a
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-background/85 px-4 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
              href="/calendars/dvadesetjedan-svi-dogadaji.ics"
              type="text/calendar"
            >
              <CalendarDays className="size-3.5" />
              Pretplati se na kalendar (ICS)
            </a>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className={`inline-flex min-h-10 items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeCitySlug === null
                  ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                  : "bg-background/80 text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
              }`}
              onClick={() => setActiveCitySlug(null)}
              type="button"
            >
              Svi gradovi
            </button>
            {cityGroups.map((city) => (
              <button
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                  activeCitySlug === city.slug
                    ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                    : "bg-background/80 text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
                }`}
                key={city.slug}
                onClick={() => setActiveCitySlug(city.slug)}
                type="button"
              >
                {city.name}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
              Lokalna mreža
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Aktivnost po gradovima
            </h2>
          </div>
          <CommunityMap
            cities={cities}
            events={events}
            onSelectCity={setActiveCitySlug}
            selectedCitySlug={activeCitySlug}
          />
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Nadolazeći događaji
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {eventCountLabel(upcomingEvents.length)}
            </p>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="mt-6 rounded-[1.5rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)]">
              <p className="text-base font-medium leading-8 text-foreground">
                Trenutno nema javno najavljenih događaja za ovaj odabir.
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                Najave se prvo pojavljuju u Telegram grupi. Ako želiš
                organizirati malu Bitcoin kavu u svom gradu, kreni s vodičem.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ActionButton
                  href={START_MEETUP_URL}
                  icon={<Coffee className="size-4" />}
                  primary
                >
                  Pokreni meetup u svom gradu
                </ActionButton>
                <ActionButton
                  external
                  href={communityHref()}
                  icon={<Send className="size-4" />}
                >
                  Uđi u Telegram grupu
                </ActionButton>
              </div>
            </div>
          ) : featuredUpcoming ? (
            <div
              className="mt-6 scroll-mt-32"
              id={
                cityAnchorOwners.get(featuredUpcoming.city) ===
                featuredUpcoming.slug
                  ? cityAnchorId(featuredUpcoming.city)
                  : undefined
              }
            >
              <a
                className="group grid overflow-hidden rounded-[1.75rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none md:grid-cols-[1.15fr_1fr]"
                href={eventHref(featuredUpcoming.slug)}
              >
                <div className="relative min-h-[16rem] overflow-hidden bg-muted/50 md:min-h-[21rem]">
                  <SafeImage
                    alt={`${featuredUpcoming.title} — ${featuredUpcoming.venue}`}
                    className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none ${featuredUpcoming.coverObjectPosition ?? "object-center"}`}
                    fallbackClassName="h-full w-full object-cover"
                    height={900}
                    loading="eager"
                    pictureClassName="block h-full w-full"
                    sizes="(min-width: 1280px) 660px, (min-width: 768px) 52vw, 95vw"
                    src={featuredUpcoming.coverImage}
                    width={1440}
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                  <div>
                    <span className="inline-flex rounded-full bg-primary/14 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                      Sljedeći susret
                    </span>
                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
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
                    <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                      {featuredUpcoming.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-border/50 pt-4 text-sm">
                    <span className="truncate text-muted-foreground">
                      {featuredUpcoming.venue}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary-strong">
                      Pogledaj detalje
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </span>
                  </div>
                </div>
              </a>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {upcomingEvents.map((event) => (
                <div
                  className="scroll-mt-32"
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

        {cancelledEvents.length ? (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                Otkazani događaji
              </h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {eventCountLabel(cancelledEvents.length)}
              </p>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {cancelledEvents.map((event) => (
                <div
                  className="scroll-mt-32"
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

        <section className="mt-14 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Kako organizirati mali Bitcoin događaj
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
            Događaj ne mora biti velik ni formalan. Dovoljno je nekoliko ljudi,
            jasna lokacija, vrijeme i Bitcoin-only fokus.
          </p>
          <ol className="mt-6 grid gap-3 text-base leading-8 text-foreground md:grid-cols-2">
            {eventSteps.map((step, index) => (
              <li className="flex gap-3" key={step}>
                <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary-strong tabular-nums">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              href={START_MEETUP_URL}
              icon={<Coffee className="size-4" />}
              primary
            >
              Otvori Meetup Starter Kit
            </ActionButton>
            <ActionButton
              external
              href={communityHref()}
              icon={<Send className="size-4" />}
            >
              Javi se u Telegramu
            </ActionButton>
            <ActionButton
              href={CITIES_URL}
              icon={<ArrowUpRight className="size-4" />}
            >
              Svi gradovi
            </ActionButton>
          </div>
        </section>

        <section className="mt-16 scroll-mt-32" id="arhiva">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Arhiva druženja
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {eventCountLabel(pastEvents.length)}
            </p>
          </div>

          {pastEvents.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {pastEvents.map((event) => (
                <div
                  className="scroll-mt-32"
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
          ) : (
            <div className="mt-6 rounded-[1.5rem] bg-card px-6 py-10 text-base leading-8 text-muted-foreground shadow-[var(--shadow-border)]">
              Arhiva će se pojaviti ovdje kako budemo dodavali prethodna
              okupljanja.
            </div>
          )}
        </section>
      </main>
    </Layout>
  )
}
