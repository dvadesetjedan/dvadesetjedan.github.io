import {
  CalendarDays,
  Images,
  MapPinned,
  MoveRight,
  PlayCircle,
} from "lucide-react"
import { useState } from "react"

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
      className="group overflow-hidden rounded-[1.8rem] bg-card/70 shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
      href={eventHref(event.slug)}
    >
      <div className="relative">
        <SafeImage
          key={coverImage ?? "fallback"}
          alt={`${event.title} — ${locationLabel ?? event.city}`}
          className={`h-60 w-full object-cover ${event.coverObjectPosition ?? "object-center"}`}
          fallbackClassName={`h-60 w-full object-cover ${event.coverObjectPosition ?? "object-center"}`}
          onError={() => {
            if (youtubeThumb && !useFallbackThumb) {
              setFailedThumbSrc(youtubeThumb.jpg)
            }
          }}
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 95vw"
          src={coverImage}
          webpSrc={coverWebp}
        />
        {youtubeId ? (
          <span className="absolute bottom-4 right-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 text-xs font-semibold text-white backdrop-blur">
            <PlayCircle className="size-3.5" />
            {event.videoLabel ? "Aftermovie" : "Video zapis"}
          </span>
        ) : gallery?.photos.length ? (
          <span className="absolute bottom-4 right-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 text-xs font-semibold text-white backdrop-blur">
            <Images className="size-3.5" />
            Fotografije · {gallery.photos.length}
          </span>
        ) : null}
      </div>
      <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2 tabular-nums">
            <CalendarDays className="size-4" />
            {formatEventDate(event)}
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPinned className="size-4" />
            {event.city}, {event.country}
          </span>
        </div>

        <div>
          <h3 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            {event.title}
          </h3>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {event.summary}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {locationLabel ?? "Arhivski zapis"}
          </span>
          <span className="inline-flex items-center gap-2 text-foreground">
            Detalji
            <MoveRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </a>
  )
}
