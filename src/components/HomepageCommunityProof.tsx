import { ArrowUpRight, Coffee, Expand } from "lucide-react"
import { useState } from "react"

import { CommunityMap } from "@/components/CommunityMap"
import { GalleryLightbox } from "@/components/GalleryLightbox"
import { SafeImage } from "@/components/SafeImage"
import { cities } from "@/data/cities"
import {
  communityArchivePhotos,
  type GalleryPhoto,
} from "@/data/eventGalleries"
import { events } from "@/data/events"
import { CITIES_URL, EVENTS_URL, START_MEETUP_URL } from "@/data/site"
import { cityHref, communityHref } from "@/lib/content"
import { cn } from "@/lib/utils"

const CURATED_HOME_PHOTOS = [
  "/images/events/Rab meetup 2022.37.jpeg",
  "/images/events/belgrade bitcoin meetup 2024.jpeg",
  "/images/events/kraljevica meetup august 2024.jpeg",
  "/images/events/btc van visit belgrade 2023.23.jpeg",
] as const

function createCommunitySlideshow(): GalleryPhoto[] {
  const leadPhotos = CURATED_HOME_PHOTOS.map((src) =>
    communityArchivePhotos.find((photo) => photo.src === src),
  ).filter((photo): photo is GalleryPhoto => Boolean(photo))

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

export function HomepageCommunityProof() {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null)
  const [photoSlideshow] = useState(createCommunitySlideshow)
  const photoWall = photoSlideshow.slice(0, 4)
  const documentedCities = cities.filter((city) =>
    events.some((event) => event.citySlug === city.slug),
  )
  const otherCities = cities.filter(
    (city) => !events.some((event) => event.citySlug === city.slug),
  )

  return (
    <>
      <section
        className="scroll-mt-24 border-y border-border/70 bg-[#111318] py-12 text-[#f3f4f6] sm:py-16"
        id="druzenja"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-balance text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
                Zajednica i susreti
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
                Druženja, konferencije i kave u regiji. Uživo je ipak najbolje.
              </p>
            </div>
            <a
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#ffd35f] hover:text-white"
              href={`${EVENTS_URL}#arhiva`}
            >
              Svi prošli događaji
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
            {photoWall.map((photo, index) => (
              <figure
                className="group relative aspect-[4/3] min-w-[74vw] snap-center overflow-hidden rounded-[1.25rem] bg-[#0b0d11] md:min-w-0"
                key={photo.src}
              >
                <button
                  aria-label={`Otvori fotografiju ${index + 1} od ${photoWall.length}: ${photo.alt}`}
                  className="absolute inset-0 block h-full w-full cursor-pointer transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:scale-[0.97] motion-reduce:transition-none"
                  onClick={() => setActivePhotoIndex(index)}
                  type="button"
                >
                  <SafeImage
                    alt={photo.alt}
                    className={cn(
                      "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none",
                      photoObjectPosition(photo.eventSlug),
                    )}
                    height={600}
                    pictureClassName="absolute inset-0 h-full w-full"
                    sizes="(min-width: 1280px) 300px, (min-width: 768px) 24vw, 74vw"
                    src={photo.src}
                    width={800}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors group-hover:bg-black/85">
                    <Expand className="size-3.5" />
                  </span>
                </button>
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 text-xs font-medium text-white/95">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)]">
            <CommunityMap cities={cities} compact events={events} />

            <div className="flex flex-col justify-between rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-[-0.03em]">
                    Gradovi u mreži
                  </h3>
                  <a
                    className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-[#ffd35f] hover:text-white"
                    href={CITIES_URL}
                  >
                    Svi gradovi <ArrowUpRight className="size-3.5" />
                  </a>
                </div>

                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
                  Dokumentirani događaji
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {documentedCities.map((city) => (
                    <a
                      className="inline-flex min-h-9 items-center rounded-full border border-[#f7931a]/35 bg-[#f7931a]/10 px-3 py-1 text-xs font-medium text-[#f3f4f6] transition-colors hover:border-[#f7931a] hover:bg-[#f7931a]/20"
                      href={cityHref(city.slug)}
                      key={city.slug}
                    >
                      {city.name}
                    </a>
                  ))}
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
                  U nastajanju
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {otherCities.map((city) => (
                    <a
                      className="inline-flex min-h-8 items-center rounded-full border border-white/12 bg-black/20 px-3 py-1 text-xs text-white/70 transition-colors hover:border-white/30 hover:text-white"
                      href={cityHref(city.slug)}
                      key={city.slug}
                    >
                      {city.name}
                    </a>
                  ))}
                </div>
              </div>

              <div
                className="mt-6 scroll-mt-24 border-t border-white/10 pt-5"
                id="pokreni-druzenje"
              >
                <p className="text-sm font-semibold">
                  Nema meetupa u tvom gradu?
                </p>
                <p className="mt-1.5 text-xs leading-5 text-white/65">
                  Preuzmi predložak najave i stolnu karticu za prvu Bitcoin
                  kavu.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                    href={START_MEETUP_URL}
                  >
                    <Coffee className="size-3.5" />
                    Pokreni meetup
                  </a>
                  <a
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/85 transition-colors hover:border-white/35 hover:text-white"
                    href={communityHref()}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Telegram grupa
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
              </div>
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
