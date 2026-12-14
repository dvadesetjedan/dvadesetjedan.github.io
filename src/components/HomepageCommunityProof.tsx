import { ArrowUpRight, Expand, MapPin } from "lucide-react"
import { useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { CommunityMap } from "@/components/CommunityMap"
import { GalleryLightbox } from "@/components/GalleryLightbox"
import { SafeImage } from "@/components/SafeImage"
import { cities } from "@/data/cities"
import {
  communityArchivePhotos,
  type GalleryPhoto,
} from "@/data/eventGalleries"
import { events, type ScheduledEventEntry } from "@/data/events"
import { EVENTS_URL, START_MEETUP_URL } from "@/data/site"
import { communityHref, eventHref, formatEventDate } from "@/lib/content"
import { cn } from "@/lib/utils"

const photoWallClasses = [
  "md:col-span-7 md:row-span-2",
  "md:col-span-5",
  "md:col-span-5",
  "md:col-span-4",
  "md:col-span-4",
  "md:col-span-4",
] as const

function createCommunitySlideshow(): GalleryPhoto[] {
  const photosByEvent = new Map<string, GalleryPhoto[]>()

  communityArchivePhotos.forEach((photo) => {
    if (!photo.eventSlug) return
    const eventPhotos = photosByEvent.get(photo.eventSlug) ?? []
    eventPhotos.push(photo)
    photosByEvent.set(photo.eventSlug, eventPhotos)
  })

  const leadPhotos = [...photosByEvent.values()]
    .slice(0, photoWallClasses.length)
    .map((photos) => photos[0])
    .filter((photo): photo is GalleryPhoto => Boolean(photo))
  const leadSources = new Set(leadPhotos.map((photo) => photo.src))
  const remainingPhotos = communityArchivePhotos.filter(
    (photo) => !leadSources.has(photo.src),
  )

  return [...leadPhotos, ...remainingPhotos]
}

function photoObjectPosition(eventSlug?: string) {
  return eventSlug === "beograd-bitcoin-meetup-2024"
    ? "object-[center_72%]"
    : "object-center"
}

function eventCityName(event: ScheduledEventEntry) {
  return event.citySlug
    ? (cities.find((city) => city.slug === event.citySlug)?.name ?? event.city)
    : event.city
}

export function HomepageCommunityProof({
  upcomingEvents,
}: {
  upcomingEvents: ScheduledEventEntry[]
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null)
  const [photoSlideshow] = useState(createCommunitySlideshow)
  const photoWall = photoSlideshow.slice(0, photoWallClasses.length)

  return (
    <>
      <section className="border-y border-foreground/10 bg-[#fff8ef] py-16 dark:bg-background sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-strong">
                Ljudi se pojavljuju
              </p>
              <h2 className="mt-3 max-w-3xl text-balance text-4xl font-semibold tracking-[-0.055em] text-foreground sm:text-6xl">
                Zajednicu gradimo i druženjima uživo.
              </h2>
              <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
                DvadesetJedan nastaje kroz razgovore, druženja, konferencije,
                kave i ljude koji se pojavljuju.
              </p>
            </div>
            <ActionButton
              className="min-h-12 w-full px-6 shadow-[0_12px_28px_rgba(247,147,26,0.22)] sm:w-fit"
              href={`${EVENTS_URL}#arhiva`}
              icon={<ArrowUpRight className="size-4" />}
              primary
            >
              Pogledaj prošla druženja
            </ActionButton>
          </div>

          <div className="-mx-5 mt-9 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:auto-rows-[14rem] md:grid-cols-12 md:overflow-visible md:px-0 md:pb-0">
            {photoWall.map((photo, index) => (
              <figure
                className={cn(
                  "group relative h-72 min-w-[82vw] snap-center overflow-hidden rounded-[1.5rem] bg-[#17120e] md:h-auto md:min-w-0",
                  photoWallClasses[index],
                )}
                key={photo.src}
              >
                <button
                  aria-label={`Otvori fotografiju ${index + 1} od ${photoWall.length}: ${photo.alt}`}
                  className="absolute inset-0 block h-full w-full transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                  onClick={() => setActivePhotoIndex(index)}
                  type="button"
                >
                  <SafeImage
                    alt={photo.alt}
                    className={cn(
                      "h-full w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                      photoObjectPosition(photo.eventSlug),
                    )}
                    height={900}
                    pictureClassName="absolute inset-0 h-full w-full"
                    sizes={
                      index === 0
                        ? "(min-width: 1280px) 700px, (min-width: 768px) 58vw, 82vw"
                        : index <= 2
                          ? "(min-width: 1280px) 500px, (min-width: 768px) 42vw, 82vw"
                          : "(min-width: 1280px) 400px, (min-width: 768px) 33vw, 82vw"
                    }
                    src={photo.src}
                    width={1400}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute right-4 top-4 inline-flex size-10 items-center justify-center rounded-full bg-black/65 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.16)] backdrop-blur transition-colors duration-150 ease-out group-hover:bg-black/82">
                    <Expand className="size-4" />
                  </span>
                </button>
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-16 text-pretty text-sm font-medium text-white sm:p-5 sm:pr-16">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section
        className="scroll-mt-32 bg-[#17120e] py-16 text-[#fff8ef] sm:py-24"
        id="druzenja"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f7a53c]">
              Gdje se družimo
            </p>
            <h2 className="mt-4 text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
              Lokalna mreža i sljedeća druženja.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(20rem,0.82fr)]">
            <CommunityMap cities={cities} events={events} />

            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-balance text-2xl font-semibold tracking-[-0.04em]">
                  Sljedeća druženja
                </h3>
                <a
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#ffd35f] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd35f]"
                  href={EVENTS_URL}
                >
                  Sva <ArrowUpRight className="size-4" />
                </a>
              </div>

              {upcomingEvents.length ? (
                <div className="mt-5 space-y-3">
                  {upcomingEvents.slice(0, 3).map((event, index) => (
                    <a
                      className={cn(
                        "group block rounded-[1.25rem] border p-4 transition-[translate,border-color,background-color] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd35f] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
                        index === 0
                          ? "border-[#f7931a]/50 bg-[#f7931a]/10"
                          : "border-white/10 bg-black/15 hover:border-white/25",
                      )}
                      href={eventHref(event.slug)}
                      key={event.slug}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffd35f] tabular-nums">
                        {formatEventDate(event)}
                      </p>
                      <h4 className="mt-2 text-balance text-xl font-semibold leading-tight tracking-[-0.035em]">
                        {event.title}
                      </h4>
                      <p className="mt-3 flex items-start gap-2 text-pretty text-sm text-white/60">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#f7931a]" />
                        {eventCityName(event)} · {event.venue}
                      </p>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-5 rounded-[1.25rem] border border-dashed border-white/15 px-4 py-5 text-pretty text-sm leading-7 text-white/60">
                  Trenutno nema javno najavljenih događaja. Najave se prvo
                  pojave u zajednici.
                </p>
              )}

              <div
                className="mt-6 scroll-mt-32 border-t border-white/10 pt-6"
                id="pokreni-druzenje"
              >
                <p className="font-semibold">Nema druženja u tvom gradu?</p>
                <p className="mt-2 text-pretty text-sm leading-6 text-white/60">
                  Javi se u Telegram grupi ili otvori vodič s predloškom najave
                  i stolnom karticom za prvu Bitcoin kavu.
                </p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  <a
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#ffd35f] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd35f]"
                    href={START_MEETUP_URL}
                  >
                    Otvori vodič za prvu kavu{" "}
                    <ArrowUpRight className="size-4" />
                  </a>
                  <a
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#f7a53c] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd35f]"
                    href={communityHref()}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Javi se zajednici <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[#17120e] px-6 py-10 text-white sm:px-12 sm:py-14">
          <SafeImage
            alt="DvadesetJedan Bitcoin druženje na Rabu."
            className="absolute inset-0 h-full w-full object-cover object-[center_22%] opacity-60 outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            height={900}
            sizes="(min-width: 1280px) 1280px, 100vw"
            src="/images/events/Rab meetup 2022.37.jpeg"
            width={1400}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#140f0b]/95 via-[#140f0b]/78 to-[#140f0b]/25" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7a53c]">
              Lokalna mreža
            </p>
            <h2 className="mt-4 text-balance text-4xl font-semibold leading-[1.03] tracking-[-0.045em] sm:text-6xl">
              Bitcoin je globalan. Zajednica počinje lokalno.
            </h2>
            <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-white/75 sm:text-lg">
              Pronađi ljude iz regije, postavi pitanje i pomozi da se sljedeća
              dobra ideja dogodi baš u tvom gradu.
            </p>
            <div className="mt-8">
              <ActionButton
                external
                href={communityHref()}
                icon={<ArrowUpRight className="size-4" />}
                primary
              >
                Pridruži se zajednici
              </ActionButton>
            </div>
          </div>
        </div>
      </section>

      {activePhotoIndex !== null ? (
        <GalleryLightbox
          activeIndex={activePhotoIndex}
          onChange={setActivePhotoIndex}
          onClose={() => setActivePhotoIndex(null)}
          photos={photoSlideshow}
        />
      ) : null}
    </>
  )
}
