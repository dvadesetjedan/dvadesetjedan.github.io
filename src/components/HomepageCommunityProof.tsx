import { ArrowUpRight, Expand } from "lucide-react"
import { useState } from "react"

import { GalleryLightbox } from "@/components/GalleryLightbox"
import { SafeImage } from "@/components/SafeImage"
import {
  communityArchivePhotos,
  type GalleryPhoto,
} from "@/data/eventGalleries"
import { EVENTS_URL } from "@/data/site"
import { withBasePath } from "@/lib/routes"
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

  return (
    <>
      <section
        className="scroll-mt-24 border-y border-border/70 bg-[#111318] py-12 text-[#f3f4f6] sm:py-14"
        id="druzenja"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-balance text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
                Uživo je ipak najbolje
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
                Druženja, kave i konferencije u regiji.
              </p>
            </div>
            <a
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#ff9f2e] hover:text-white"
              href={withBasePath(EVENTS_URL)}
            >
              Svi susreti i karta gradova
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
