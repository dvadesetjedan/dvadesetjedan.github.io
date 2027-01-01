import { ArrowUpRight, Coffee, MapPinned, Send } from "lucide-react"

import type { CityEntry } from "@/data/cities"
import { eventSortTime, getEventStatus, type EventEntry } from "@/data/events"
import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { EventCard } from "@/components/EventCard"
import { Layout } from "@/components/Layout"
import { OptimizedImage } from "@/components/OptimizedImage"
import {
  CITIES_URL,
  CITY_MEETUP_ISSUE_URL,
  MEETUPS_TELEGRAM_URL,
  START_MEETUP_URL,
} from "@/data/site"
import { withBasePath } from "@/lib/routes"
import { usePageMeta } from "@/lib/usePageMeta"

export function CityPage({
  city,
  events,
}: {
  city: CityEntry
  events: EventEntry[]
}) {
  usePageMeta(`${city.name} | DvadesetJedan gradovi`, city.summary)

  const cityEvents = events.filter((event) => event.citySlug === city.slug)
  const now = new Date()
  const upcomingEvents = cityEvents
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))
  const pastEvents = cityEvents
    .filter((event) => getEventStatus(event, now) === "past")
    .sort((left, right) => eventSortTime(right) - eventSortTime(left))

  const hasAnyEvents = upcomingEvents.length > 0 || pastEvents.length > 0
  const startMeetupHref = `${START_MEETUP_URL}?grad=${encodeURIComponent(city.name)}`
  const githubPrefillUrl = `${CITY_MEETUP_ISSUE_URL}&title=${encodeURIComponent(`[${city.name}]: Bitcoin kava`)}&city=${encodeURIComponent(city.name)}`
  const isSloveniaCity = city.slug === "ljubljana" || city.slug === "maribor"

  const inviteCard = (
    <aside className="space-y-4 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] lg:self-start">
      <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
        {city.status === "emerging"
          ? `Pokreni prvu Bitcoin kavu — ${city.name}`
          : "Dogovori kavu ili susret"}
      </h2>
      <p className="text-sm leading-6 text-muted-foreground">
        Dvoje ljudi na kavi već je meetup. Složi najavu u minuti ili se javi u
        Telegram temi za susrete i pitaj tko je u blizini.
      </p>

      <div className="flex flex-wrap gap-2.5 pt-1">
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
        {city.meetupUrl ? (
          <ActionButton
            external
            href={city.meetupUrl}
            icon={<ArrowUpRight className="size-4" />}
          >
            Meetup
          </ActionButton>
        ) : null}
      </div>

      <p className="border-t border-border/60 pt-3 text-xs text-muted-foreground">
        Imaš stalni termin?{" "}
        <a
          className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-strong"
          href={githubPrefillUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Dodaj ga preko GitHuba
        </a>
        .
      </p>
    </aside>
  )

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <BackLink href={CITIES_URL}>Svi gradovi</BackLink>
        <section className="overflow-hidden rounded-[1.75rem] bg-card/85 shadow-[var(--shadow-border)]">
          <div className="grid lg:min-h-[24rem] lg:grid-cols-2 lg:items-stretch">
            <div className="min-w-0 px-6 py-8 sm:px-10 sm:py-11 lg:self-center">
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                <span className="size-1.5 rounded-full bg-primary" />
                <span>
                  {city.status === "emerging" ? "Još nema susreta" : "Gradovi"}
                </span>
              </p>
              <h1 className="safe-heading mt-4 flex items-center gap-3 text-4xl font-semibold leading-[1.05] tracking-[-0.038em] text-foreground sm:text-5xl">
                <MapPinned className="size-8 shrink-0 text-primary-strong" />
                {city.name}
              </h1>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-muted-foreground">
                {city.country}
                {city.region ? ` / ${city.region}` : ""}
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
                {city.summary}
              </p>
            </div>

            {city.image ? (
              <figure className="relative h-60 overflow-hidden bg-muted/50 sm:h-72 lg:h-[24rem]">
                <OptimizedImage
                  alt={city.image.alt}
                  className="h-full w-full object-cover"
                  decoding="async"
                  fetchPriority="high"
                  height={1080}
                  loading="eager"
                  pictureClassName="block h-full w-full"
                  sizes="(min-width: 1280px) 608px, (min-width: 1024px) 50vw, 100vw"
                  src={city.image.src}
                  width={1920}
                />
                {city.image.sourceUrl.startsWith("http") ? (
                  <a
                    className="absolute bottom-3 right-3 inline-flex min-h-8 items-center rounded-full bg-black/75 px-3 py-1 text-[0.7rem] font-medium leading-4 text-white/90 backdrop-blur transition-colors hover:text-white"
                    href={city.image.sourceUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Foto: {city.image.credit} ({city.image.license})
                  </a>
                ) : (
                  <a
                    className="absolute bottom-3 right-3 inline-flex min-h-8 items-center rounded-full bg-black/75 px-3 py-1 text-[0.7rem] font-medium leading-4 text-white/90 backdrop-blur transition-colors hover:text-white"
                    href={withBasePath(city.image.sourceUrl)}
                  >
                    Foto: {city.image.credit}
                  </a>
                )}
              </figure>
            ) : null}
          </div>
        </section>

        {hasAnyEvents ? (
          <div className="mt-10 space-y-10">
            {upcomingEvents.length ? (
              <section className="city-upcoming city-upcoming--split">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                    Nadolazeći susreti
                  </h2>
                  <div
                    className={`mt-5 grid gap-5 ${
                      upcomingEvents.length > 1 ? "md:grid-cols-2" : ""
                    }`}
                  >
                    {upcomingEvents.map((event) => (
                      <EventCard event={event} key={event.slug} />
                    ))}
                  </div>
                </div>
                {inviteCard}
              </section>
            ) : (
              <section className="grid gap-6 lg:max-w-3xl">{inviteCard}</section>
            )}

            {pastEvents.length ? (
              <section>
                <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                  Arhiva
                </h2>
                <div className="city-archive mt-5">
                  {pastEvents.map((event) => (
                    <EventCard event={event} key={event.slug} />
                  ))}
                </div>
              </section>
            ) : null}

            {isSloveniaCity ? (
              <div className="callout-accent rounded-[1.25rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Regionalna poveznica u Sloveniji
                </p>
                <p className="mt-2 text-sm leading-7 text-foreground">
                  Uz DvadesetJedan susrete, pogledaj i{" "}
                  <a
                    className="font-semibold underline underline-offset-4 hover:text-primary-strong"
                    href="https://bitcoin.si/"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    bitcoin.si
                  </a>{" "}
                  i lokalni unos za{" "}
                  <a
                    className="font-semibold underline underline-offset-4 hover:text-primary-strong"
                    href={withBasePath(
                      "/iz-zajednice/bitcoin-drustvo-slovenije/",
                    )}
                  >
                    Bitcoin Društvo Slovenije
                  </a>
                  .
                </p>
              </div>
            ) : null}
          </div>
        ) : (
          <section className="mt-8 grid gap-6 lg:max-w-3xl">
            {inviteCard}

            {isSloveniaCity ? (
              <div className="callout-accent rounded-[1.25rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Regionalna poveznica u Sloveniji
                </p>
                <p className="mt-2 text-sm leading-7 text-foreground">
                  Pogledaj{" "}
                  <a
                    className="font-semibold underline underline-offset-4 hover:text-primary-strong"
                    href="https://bitcoin.si/"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    bitcoin.si
                  </a>{" "}
                  i lokalni unos za{" "}
                  <a
                    className="font-semibold underline underline-offset-4 hover:text-primary-strong"
                    href={withBasePath(
                      "/iz-zajednice/bitcoin-drustvo-slovenije/",
                    )}
                  >
                    Bitcoin Društvo Slovenije
                  </a>
                  .
                </p>
              </div>
            ) : null}
          </section>
        )}
      </main>
    </Layout>
  )
}
