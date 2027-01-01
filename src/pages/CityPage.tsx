import { useEffect, useState } from "react"
import { ArrowUpRight, Check, Coffee, Copy, MapPinned, Send } from "lucide-react"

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
import { usePageMeta } from "@/lib/usePageMeta"

const starterChecklist = [
  "Odaberi jednostavno javno mjesto",
  "Predloži datum",
  "Zadrži Bitcoin-only fokus",
  "Početnici su dobrodošli",
  "Ne traži privatne podatke",
  "Javi se u zajednicu",
] as const

export function CityPage({
  city,
  events,
}: {
  city: CityEntry
  events: EventEntry[]
}) {
  usePageMeta(`${city.name} | DvadesetJedan gradovi`, city.summary)

  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const cityEvents = events.filter((event) => event.citySlug === city.slug)
  const now = new Date()
  const upcomingEvents = cityEvents
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))
  const pastEvents = cityEvents
    .filter((event) => getEventStatus(event, now) === "past")
    .sort((left, right) => eventSortTime(right) - eventSortTime(left))

  const telegramDraft = `Pozdrav ekipa! Ima li nekoga u gradu ${city.name} za prvu Bitcoin-only kavu? Predlažem jednostavno javno mjesto, bez obveza i bez crypto hypea.`
  const startMeetupPrefillUrl = `${START_MEETUP_URL}?grad=${encodeURIComponent(city.name)}#najava`
  const githubPrefillUrl = `${CITY_MEETUP_ISSUE_URL}&title=${encodeURIComponent(`[${city.name}]: Prva Bitcoin kava`)}&city=${encodeURIComponent(city.name)}`
  const isSloveniaCity = city.slug === "ljubljana" || city.slug === "maribor"

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(telegramDraft)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href={CITIES_URL}>Svi gradovi</BackLink>
        <section className="overflow-hidden rounded-[1.75rem] bg-card/85 shadow-[var(--shadow-border)]">
          <div className="grid lg:min-h-[28rem] lg:grid-cols-2 lg:items-stretch">
            <div className="min-w-0 px-6 py-8 sm:px-10 sm:py-11 lg:self-center">
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                <span className="size-1.5 rounded-full bg-primary" />
                <span>Gradovi</span>
              </p>
              <h1 className="safe-heading mt-4 flex items-center gap-3 text-4xl font-semibold leading-[1.05] tracking-[-0.038em] text-foreground sm:text-5xl lg:text-[3.5rem]">
                <MapPinned className="size-8 shrink-0 text-primary-strong" />
                {city.name}
              </h1>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-muted-foreground">
                {city.country}
                {city.region ? ` / ${city.region}` : ""}
              </p>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
                {city.summary}
              </p>
            </div>

            {city.image ? (
              <figure className="relative min-h-full overflow-hidden bg-muted/50">
                <OptimizedImage
                  alt={city.image.alt}
                  className="h-full min-h-[18rem] w-full object-cover lg:min-h-[30rem]"
                  decoding="async"
                  fetchPriority="high"
                  height={1080}
                  loading="eager"
                  pictureClassName="block h-full"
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
                    href={city.image.sourceUrl}
                  >
                    Foto: {city.image.credit}
                  </a>
                )}
              </figure>
            ) : null}
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Nadolazeći događaji
            </h2>
            {upcomingEvents.length ? (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.slug} event={event} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-[1.4rem] border border-dashed border-border/80 px-5 py-5 text-sm leading-7 text-muted-foreground">
                {city.status === "emerging"
                  ? `Još nema javno potvrđenih DvadesetJedan događaja u gradu ${city.name}. Ako želiš pokrenuti malu Bitcoin kavu, iskoristi vodič s desne strane i javi se u Telegram.`
                  : "Trenutno nema javno najavljenih nadolazećih događaja za ovaj grad."}
              </p>
            )}

            <h2 className="mt-10 text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Arhiva
            </h2>
            {pastEvents.length ? (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {pastEvents.map((event) => (
                  <EventCard key={event.slug} event={event} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-[1.4rem] border border-dashed border-border/80 px-5 py-5 text-sm leading-7 text-muted-foreground">
                {city.status === "archive"
                  ? "Buduće najave ovise o zajednici i službenim kanalima."
                  : "Arhiva za ovaj grad još nema dodatnih javnih unosa."}
              </p>
            )}

            {isSloveniaCity ? (
              <div className="mt-8 rounded-[1.25rem] bg-primary/8 px-6 py-5 shadow-[var(--shadow-border)]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Regionalna poveznica u Sloveniji
                </p>
                <p className="mt-2 text-sm leading-7 text-foreground">
                  Uz DvadesetJedan susrete, pogledaj i lokalni unos za{" "}
                  <a
                    className="font-semibold underline underline-offset-4 hover:text-primary-strong"
                    href="/iz-zajednice/bitcoin-drustvo-slovenije/"
                  >
                    Bitcoin Društvo Slovenije
                  </a>
                  .
                </p>
              </div>
            ) : null}
          </div>

          <aside className="space-y-4 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] lg:self-start">
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
              {city.status === "emerging"
                ? `Pokreni prvu Bitcoin kavu u gradu ${city.name}`
                : "Kako pokrenuti lokalni susret"}
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              Počni malim druženjem, bez pritiska i bez hypea. Dvoje ljudi na
              kavi već je dovoljan početak.
            </p>
            {city.status === "emerging" ? (
              <ul className="space-y-2 text-sm leading-7 text-foreground">
                {starterChecklist.map((item) => (
                  <li className="flex gap-3" key={item}>
                    <span className="mt-2.5 size-2 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="rounded-[1.125rem] bg-background/80 p-4 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Gotova poruka za Telegram
              </p>
              <p className="mt-2 text-xs leading-6 text-foreground">
                {telegramDraft}
              </p>
              <button
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-border/80 bg-card px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
                onClick={() => void copyDraft()}
                type="button"
              >
                {copied ? (
                  <Check className="size-3.5 text-primary-strong" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>{copied ? "Kopirano" : "Kopiraj poruku za Telegram"}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <ActionButton
                href={startMeetupPrefillUrl}
                icon={<Coffee className="size-4" />}
                primary
              >
                Dogovori prvu kavu
              </ActionButton>
              <ActionButton
                external
                href={MEETUPS_TELEGRAM_URL}
                icon={<Send className="size-4" />}
              >
                Telegram za susrete
              </ActionButton>
              <ActionButton
                external
                href={githubPrefillUrl}
                icon={<ArrowUpRight className="size-4" />}
              >
                Predloži {city.name} na GitHubu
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
          </aside>
        </section>
      </main>
    </Layout>
  )
}
