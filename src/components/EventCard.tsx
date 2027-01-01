import {
  CalendarDays,
  Images,
  MapPinned,
  MoveRight,
  PlayCircle,
} from "lucide-react"
import { useState } from "react"

import { EventMapGraphic } from "@/components/EventMapGraphic"
import { SafeImage } from "@/components/SafeImage"
import { getEventGallery } from "@/data/eventGalleries"
import type { EventEntry } from "@/data/events"
import { eventHref, formatEventDate } from "@/lib/content"
import { getYoutubeId, getYoutubeThumbnail } from "@/lib/images"

export function EventCard({ event }: { event: EventEntry }) {
  const gallery = getEventGallery(event.slug)
  const locationLabel = event.venue
  const youtubeId = getYoutubeId(event.videoUrl)
  const youtubeThumb = getYoutubeThumbnail(event.videoUrl)
  const [failedThumbSrc, setFailedThumbSrc] = useState<string | null>(null)
  const useFallbackThumb =
    Boolean(youtubeThumb) && failedThumbSrc === youtubeThumb?.jpg
  const coverImage = youtubeThumb
    ? useFallbackThumb
      ? youtubeThumb.fallbackJpg
      : youtubeThumb.jpg
    : event.coverImage
  const coverWebp = youtubeThumb
    ? useFallbackThumb
      ? youtubeThumb.fallbackWebp
      : youtubeThumb.webp
    : undefined

  return (
    <a
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-card/85 shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
      href={eventHref(event.slug)}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/50">
        {coverImage ? (
          <SafeImage
            key={coverImage}
            alt={`${event.title} — ${locationLabel ?? event.city}`}
            className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${event.coverObjectPosition ?? "object-center"}`}
            fallbackClassName={`h-full w-full object-cover ${event.coverObjectPosition ?? "object-center"}`}
            height={900}
            onError={() => {
              if (youtubeThumb && !useFallbackThumb) {
                setFailedThumbSrc(youtubeThumb.jpg)
              }
            }}
            pictureClassName="block h-full w-full"
            sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 95vw"
            src={coverImage}
            webpSrc={coverWebp}
            width={1440}
          />
        ) : (
          <EventMapGraphic
            className="h-full w-full"
            event={event}
            variant="card"
          />
        )}
        {youtubeId ? (
          <span className="absolute bottom-3.5 right-3.5 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 text-xs font-semibold text-white backdrop-blur">
            <PlayCircle className="size-3.5" />
            {event.videoLabel ? "Aftermovie" : "Video zapis"}
          </span>
        ) : gallery?.photos.length ? (
          <span className="absolute bottom-3.5 right-3.5 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 text-xs font-semibold text-white backdrop-blur tabular-nums">
            <Images className="size-3.5" />
            {(() => {
              const count = gallery.photos.length
              const mod10 = count % 10
              const mod100 = count % 100
              if (mod10 === 1 && mod100 !== 11) return `${count} fotografija`
              if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
                return `${count} fotografije`
              }
              return `${count} fotografija`
            })()}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <CalendarDays className="size-3.5 text-primary-strong" />
            {formatEventDate(event)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPinned className="size-3.5 text-primary-strong" />
            {event.city}, {event.country}
          </span>
        </div>

        <h3 className="mt-3.5 text-2xl font-semibold tracking-[-0.035em] text-foreground">
          {event.title}
        </h3>
        <p className="mb-4 mt-2.5 text-sm leading-7 text-muted-foreground">
          {event.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-border/50 pt-4 text-sm">
          <span className="truncate text-muted-foreground">
            {locationLabel ?? "Arhivski zapis"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-2 font-medium text-primary-strong">
            Detalji
            <MoveRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </a>
  )
}
