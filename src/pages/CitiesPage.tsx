import { ArrowUpRight, Coffee, MapPinned, Send } from "lucide-react"

import type { CityEntry } from "@/data/cities"
import type { EventEntry } from "@/data/events"
import { ActionButton } from "@/components/ActionButton"
import { CommunityMap } from "@/components/CommunityMap"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { CONTRIBUTE_URL, START_MEETUP_URL } from "@/data/site"
import { cityHref, communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

function statusLabel(status: CityEntry["status"]) {
  if (status === "active") return "Aktivno"
  if (status === "emerging") return "Još nema susreta"
  return "Arhiva"
}

function sectionTitle(status: CityEntry["status"]) {
  if (status === "active") return "Aktivni gradovi"
  if (status === "emerging") return "Još nema susreta"
  return "Arhiva"
}

function relatedEventCountLabel(count: number) {
  if (count === 0) return "Još nema susreta"
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} susret`
  return `${count} susreta`
}

export function CitiesPage({
  cities,
  events,
}: {
  cities: CityEntry[]
  events: EventEntry[]
}) {
  usePageMeta(
    "Gradovi | DvadesetJedan",
    "Regionalne DvadesetJedan ulazne točke za gradove, lokalne susrete i pokretanje Bitcoin kava.",
  )

  const groupedCities = (["active", "emerging", "archive"] as const).map(
    (status) => ({
      status,
      cities: cities.filter((city) => city.status === status),
    }),
  )

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                href={START_MEETUP_URL}
                icon={<Coffee className="size-4" />}
                primary
              >
                Pokreni susret
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Telegram za susrete
              </ActionButton>
            </>
          }
          compact
          intro="Gradovi s prošlim i nadolazećim susretima u regiji."
          title="Gradovi"
        />

        <div className="mt-7">
          <CommunityMap cities={cities} compact events={events} />
        </div>

        {groupedCities.map((group) =>
          group.cities.length ? (
            <section className="mt-10" key={group.status}>
              <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                {sectionTitle(group.status)}
              </h2>
              <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.cities.map((city) => {
                  const cityEvents = events.filter(
                    (event) => event.citySlug === city.slug,
                  )

                  return (
                    <a
                      className="flex h-full min-w-0 flex-col rounded-[1.35rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none sm:px-6"
                      href={cityHref(city.slug)}
                      key={city.slug}
                    >
                      <p className="inline-flex w-fit rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary-strong">
                        {statusLabel(city.status)}
                      </p>
                      <h3 className="mt-3.5 flex items-center gap-2 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                        <MapPinned className="size-5 shrink-0 text-primary-strong" />
                        {city.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {city.country}
                      </p>
                      <p className="mb-4 mt-3 text-sm leading-6 text-muted-foreground">
                        {city.summary}
                      </p>
                      <p className="mt-auto border-t border-border/50 pt-3.5 text-xs font-semibold text-primary-strong tabular-nums">
                        {relatedEventCountLabel(cityEvents.length)}
                      </p>
                    </a>
                  )
                })}
              </div>
            </section>
          ) : null,
        )}

        <section className="mt-10 rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">
            Pokreni susret u svom gradu
          </h2>
          <p className="mt-2.5 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            Sastavi najavu za Telegram i kalendar (.ics) u minuti.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ActionButton
              href={START_MEETUP_URL}
              icon={<Coffee className="size-4" />}
              primary
            >
              Pokreni susret
            </ActionButton>
            <ActionButton
              href={CONTRIBUTE_URL}
              icon={<ArrowUpRight className="size-4" />}
            >
              Doprinesi
            </ActionButton>
          </div>
        </section>
      </main>
    </Layout>
  )
}
