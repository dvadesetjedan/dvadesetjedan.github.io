import { LocateFixed, MapPin, Minus, Plus } from "lucide-react"
import { useMemo, useState } from "react"

import { SafeImage } from "@/components/SafeImage"
import type { CityEntry } from "@/data/cities"
import { getEventGallery, type GalleryPhoto } from "@/data/eventGalleries"
import { eventSortTime, getEventStatus, type EventEntry } from "@/data/events"
import { regionalMapCountries } from "@/data/regionalMapPaths"
import { cityHref, eventHref, formatEventDate } from "@/lib/content"
import { withBasePath } from "@/lib/routes"
import { cn } from "@/lib/utils"

type MapPoint = { x: number; y: number }

const mapCities: Record<string, MapPoint> = {
  ljubljana: { x: 165.7, y: 127 },
  maribor: { x: 201, y: 108 },
  zagreb: { x: 229.4, y: 139.6 },
  rijeka: { x: 163, y: 165.1 },
  kraljevica: { x: 174, y: 177 },
  rab: { x: 176.7, y: 194.9 },
  zadar: { x: 211, y: 224 },
  split: { x: 249.2, y: 260 },
  osijek: { x: 342, y: 148 },
  "banja-luka": { x: 281.6, y: 194 },
  sarajevo: { x: 334.3, y: 241.9 },
  mostar: { x: 310, y: 276 },
  tuzla: { x: 348, y: 207 },
  "novi-sad": { x: 395.6, y: 168.2 },
  beograd: { x: 422.1, y: 193.3 },
  kragujevac: { x: 425, y: 234 },
  nis: { x: 468, y: 260 },
  podgorica: { x: 370.8, y: 316.3 },
}

const restingLabelOffsets: Record<string, { dx: number; dy: number; anchor?: "start" | "middle" | "end" }> = {
  ljubljana: { dx: -10, dy: -10, anchor: "end" },
  maribor: { dx: 10, dy: -10, anchor: "start" },
  zagreb: { dx: 12, dy: -8, anchor: "start" },
  rab: { dx: -12, dy: 6, anchor: "end" },
  split: { dx: -12, dy: 14, anchor: "end" },
  sarajevo: { dx: -10, dy: -10, anchor: "end" },
  beograd: { dx: 16, dy: -8, anchor: "start" },
  nis: { dx: 12, dy: 4, anchor: "start" },
  podgorica: { dx: 12, dy: 6, anchor: "start" },
}
function isRegionalFocusCountry(code: string) {
  return regionalMapCountries.find((country) => country.code === code)?.focus
}

function eventCountLabel(allCount: number, upcomingCount: number) {
  if (allCount === 0) return "Još nema susreta"
  const base = allCount === 1 ? "1 susret" : `${allCount} susreta`

  if (upcomingCount > 0 && allCount > upcomingCount) {
    return `${base} (${upcomingCount} nadolazeći)`
  }
  return base
}

export type CommunityMapProps = {
  cities: CityEntry[]
  events: EventEntry[]
  selectedCitySlug?: string | null
  onSelectCity?: (citySlug: string) => void
  className?: string
  compact?: boolean
}

export function CommunityMap({
  cities,
  events,
  selectedCitySlug,
  onSelectCity,
  className,
  compact = false,
}: CommunityMapProps) {
  const metrics = useMemo(() => {
    const now = new Date()
    return new Map(
      cities.map((city) => {
        const cityEvents = events.filter(
          (event) => event.citySlug === city.slug,
        )
        const upcomingEvents = cityEvents
          .filter((event) => getEventStatus(event, now) === "upcoming")
          .sort((left, right) => eventSortTime(left) - eventSortTime(right))
        const pastCount = cityEvents.filter(
          (event) => getEventStatus(event, now) === "past",
        ).length

        return [
          city.slug,
          {
            allCount: cityEvents.length,
            pastCount,
            upcomingCount: upcomingEvents.length,
            nextEvent: upcomingEvents[0],
          },
        ]
      }),
    )
  }, [cities, events])
  const defaultCitySlug =
    cities.find((city) => metrics.get(city.slug)?.nextEvent)?.slug ??
    cities.find((city) => (metrics.get(city.slug)?.pastCount ?? 0) > 0)?.slug ??
    cities[0]?.slug ??
    null
  const [internalSelectedSlug, setInternalSelectedSlug] = useState<
    string | null
  >(defaultCitySlug)
  const [previewSlug, setPreviewSlug] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const selectedSlug =
    selectedCitySlug === undefined ? internalSelectedSlug : selectedCitySlug
  const activeSlug = previewSlug ?? selectedSlug ?? defaultCitySlug
  const activeCity = cities.find((city) => city.slug === activeSlug)
  const activeMetrics = activeCity ? metrics.get(activeCity.slug) : undefined
  const activeCityPhotos = useMemo(() => {
    if (!activeCity) return [] as Array<{ photo: GalleryPhoto; eventSlug: string }>
    const cityPast = events
      .filter((event) => event.citySlug === activeCity.slug)
      .sort((left, right) => eventSortTime(right) - eventSortTime(left))
    const picked: Array<{ photo: GalleryPhoto; eventSlug: string }> = []
    const seen = new Set<string>()
    for (const ev of cityPast) {
      const gallery = getEventGallery(ev.slug)
      if (!gallery?.photos.length) continue
      const candidate =
        gallery.photos.find((photo) => photo.featured) ?? gallery.photos[0]
      if (!candidate || seen.has(candidate.src)) continue
      seen.add(candidate.src)
      picked.push({ photo: candidate, eventSlug: ev.slug })
      if (picked.length >= 3) break
    }
    return picked
  }, [activeCity, events])
  const backdropSrc = activeCity?.image?.src
  const viewWidth = 455 / zoom
  const viewHeight = 330 / zoom
  const viewBox = `${327.5 - viewWidth / 2} ${237 - viewHeight / 2} ${viewWidth} ${viewHeight}`

  const selectCity = (citySlug: string) => {
    setInternalSelectedSlug(citySlug)
    onSelectCity?.(citySlug)
  }

  return (
    <figure
      className={cn(
        "relative overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#0a192c] text-[#f3f4f6] shadow-soft",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        {backdropSrc ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[68%] overflow-hidden opacity-[0.3]"
            style={{
              WebkitMaskImage:
                "linear-gradient(100deg, transparent 0%, rgba(0,0,0,0.45) 30%, black 75%)",
              maskImage:
                "linear-gradient(100deg, transparent 0%, rgba(0,0,0,0.45) 30%, black 75%)",
            }}
          >
            <img
              alt=""
              className="h-full w-full scale-[1.12] object-cover object-top saturate-[1.15]"
              loading="lazy"
              src={withBasePath(backdropSrc)}
            />
          </div>
        ) : null}

        <div className="absolute right-2.5 top-2.5 z-10 flex gap-1 rounded-full border border-white/15 bg-[#0a192c]/80 p-1 backdrop-blur sm:right-3 sm:top-3 sm:gap-2 sm:p-1.5">
          <button
            aria-label="Povećaj kartu"
            className="inline-flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7931a] disabled:opacity-40 sm:size-11"
            disabled={zoom >= 1.75}
            onClick={() => setZoom((value) => Math.min(1.75, value + 0.25))}
            type="button"
          >
            <Plus className="size-4" />
          </button>
          <button
            aria-label="Smanji kartu"
            className="inline-flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7931a] disabled:opacity-40 sm:size-11"
            disabled={zoom <= 1}
            onClick={() => setZoom((value) => Math.max(1, value - 0.25))}
            type="button"
          >
            <Minus className="size-4" />
          </button>
          <button
            aria-label="Vrati početni prikaz karte"
            className="inline-flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7931a] sm:size-11"
            onClick={() => setZoom(1)}
            type="button"
          >
            <LocateFixed className="size-4" />
          </button>
        </div>

        <svg
          aria-labelledby="community-map-title community-map-description"
          className={cn(
            "relative z-[1] aspect-[1.45] w-full",
            compact ? "max-h-[22rem] min-h-[16rem]" : "max-h-[27rem] min-h-[19rem]",
          )}
          role="img"
          viewBox={viewBox}
        >
          <title id="community-map-title">Karta DvadesetJedan gradova</title>
          <desc id="community-map-description">
            Interaktivna karta gradova s nadolazećim i dokumentiranim Bitcoin
            događajima.
          </desc>
          <defs>
            <linearGradient id="community-sea-gradient" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#091728" stopOpacity="0.86" />
              <stop offset="55%" stopColor="#0e223a" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#13304c" stopOpacity="0.58" />
            </linearGradient>
            <pattern
              height="28"
              id="community-map-grid"
              patternUnits="userSpaceOnUse"
              width="28"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="rgba(148,197,255,0.06)"
                strokeWidth="0.75"
              />
            </pattern>
            <radialGradient id="community-region-glow" cx="50%" cy="54%" r="55%">
              <stop offset="0%" stopColor="#f7931a" stopOpacity="0.16" />
              <stop offset="48%" stopColor="#2dd4bf" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#0e223a" stopOpacity="0" />
            </radialGradient>
            <filter
              id="community-marker-glow"
              height="260%"
              width="260%"
              x="-80%"
              y="-80%"
            >
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect height="700" width="1200" fill="url(#community-sea-gradient)" x="-260" y="-120" />
          <rect height="700" width="1200" fill="url(#community-map-grid)" x="-260" y="-120" />
          <circle cx="305" cy="230" fill="url(#community-region-glow)" r="235" />

          <g strokeLinejoin="round" strokeWidth="1.25">
            {regionalMapCountries.map((country) => {
              const isFocus = isRegionalFocusCountry(country.code)
              return (
                <path
                  d={country.d}
                  fill={isFocus ? "#1b324e" : "#102136"}
                  fillOpacity={isFocus ? 0.88 : 0.78}
                  key={country.code}
                  stroke={isFocus ? "#f7931a" : "#2f4a6b"}
                  strokeOpacity={isFocus ? 0.48 : 0.85}
                  vectorEffect="non-scaling-stroke"
                />
              )
            })}
          </g>

        <g filter="url(#community-marker-glow)">
          {cities.map((city) => {
            const point = mapCities[city.slug]
            if (!point) return null
            const cityMetrics = metrics.get(city.slug)
            const hasUpcoming = Boolean(cityMetrics?.nextEvent)
            const hasHistory = (cityMetrics?.pastCount ?? 0) > 0
            const highlighted = hasUpcoming || hasHistory
            const isSelected = activeSlug === city.slug
            const accessibleStatus = hasUpcoming
              ? "ima nadolazeći događaj"
              : hasHistory
                ? eventCountLabel(
                    cityMetrics?.allCount ?? 0,
                    cityMetrics?.upcomingCount ?? 0,
                  )
                : "još nema susreta"
            const isDenseKvarner =
              city.slug === "rijeka" ||
              city.slug === "kraljevica" ||
              city.slug === "rab"
            const hitRadius = isDenseKvarner
              ? Math.max(15, 16 / Math.sqrt(zoom))
              : Math.max(29, 29 / Math.sqrt(zoom))

            return (
              <a
                aria-label={`${city.name}, ${accessibleStatus}`}
                className="group outline-none"
                href={cityHref(city.slug)}
                key={city.slug}
                onBlur={() => setPreviewSlug(null)}
                onClick={(event) => {
                  event.preventDefault()
                  selectCity(city.slug)
                }}
                onFocus={() => setPreviewSlug(city.slug)}
                onMouseEnter={() => setPreviewSlug(city.slug)}
                onMouseLeave={() => setPreviewSlug(null)}
              >
                <title>{`${city.name}: ${accessibleStatus}`}</title>
                <circle
                  aria-hidden="true"
                  cx={point.x}
                  cy={point.y}
                  fill="transparent"
                  r={hitRadius}
                />
                <circle
                  className="transition-[r,stroke-opacity] group-hover:stroke-opacity-100 group-focus:stroke-opacity-100 motion-reduce:transition-none"
                  cx={point.x}
                  cy={point.y}
                  fill="none"
                  r={isSelected ? 16 : hasUpcoming ? 13 : hasHistory ? 11 : 8}
                  stroke={highlighted || isSelected ? "#ffffff" : "#f7931a"}
                  strokeOpacity={
                    isSelected || hasUpcoming ? 1 : highlighted ? 0.72 : 0.45
                  }
                  strokeWidth={isSelected ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  fill={highlighted ? "#ffffff" : "#f7931a"}
                  fillOpacity={highlighted ? 1 : 0.85}
                  r={hasUpcoming ? 7 : highlighted ? 5.5 : 4}
                  stroke="#f7931a"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </a>
            )
          })}
        </g>

        <g className="pointer-events-none select-none">
          {cities.map((city) => {
            const point = mapCities[city.slug]
            if (!point) return null
            const offset = restingLabelOffsets[city.slug]
            const isSelected = activeSlug === city.slug
            const showLabel = Boolean(offset) || isSelected || zoom >= 1.25
            if (!showLabel) return null
            const dx = offset?.dx ?? 10
            const dy = offset?.dy ?? -8
            const anchor = offset?.anchor ?? "start"

            return (
              <text
                fill={isSelected ? "#ff9f2e" : "#e5e7eb"}
                fillOpacity={isSelected ? 1 : 0.84}
                fontSize={isSelected ? 11.5 / Math.sqrt(zoom) : 10 / Math.sqrt(zoom)}
                fontWeight={isSelected ? 700 : 500}
                key={`label-${city.slug}`}
                paintOrder="stroke"
                stroke="#0a192c"
                strokeLinejoin="round"
                strokeWidth={3 / Math.sqrt(zoom)}
                textAnchor={anchor}
                x={point.x + dx / Math.sqrt(zoom)}
                y={point.y + dy / Math.sqrt(zoom)}
              >
                {city.name}
              </text>
            )
          })}
        </g>
        </svg>
      </div>

      <div className="border-t border-white/10 bg-[#0d1d31]/90 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/80">
          <span className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#ffffff]" />
            Nadolazeće
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#e5e7eb] ring-2 ring-[#f7931a]" />
            Prošli susreti
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#f7931a]" />
            Grad u mreži
          </span>
        </div>

        {activeCity ? (
          <div
            aria-live="polite"
            className="mt-4 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"
          >
            {activeCity.image ? (
              <a
                className="group relative block w-full shrink-0 overflow-hidden rounded-[0.9rem] bg-[#091728] ring-1 ring-white/12 sm:w-40"
                href={cityHref(activeCity.slug)}
              >
                <SafeImage
                  alt={activeCity.image.alt}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                  height={200}
                  loading="lazy"
                  pictureClassName="block w-full"
                  sizes="160px"
                  src={activeCity.image.src}
                  width={320}
                />
              </a>
            ) : null}

            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xl font-semibold tracking-[-0.03em]">
                <MapPin className="size-4 shrink-0 text-[#f7931a]" />
                <span>{activeCity.name}</span>
              </p>
              <p className="mt-1 text-sm text-white/70">
                {eventCountLabel(
                  activeMetrics?.allCount ?? 0,
                  activeMetrics?.upcomingCount ?? 0,
                )}
              </p>
              {activeMetrics?.nextEvent ? (
                <a
                  className="mt-2 block text-sm font-medium text-[#ff9f2e] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9f2e]"
                  href={eventHref(activeMetrics.nextEvent.slug)}
                >
                  Sljedeće: {formatEventDate(activeMetrics.nextEvent)} ·{" "}
                  {activeMetrics.nextEvent.title}
                </a>
              ) : (
                <p className="mt-2 text-sm text-white/70">
                  Još nema najavljenog termina — pokreni susret.
                </p>
              )}

              {activeCityPhotos.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeCityPhotos.map(({ photo, eventSlug }) => (
                    <a
                      aria-label={photo.caption}
                      className="group block overflow-hidden rounded-lg bg-[#091728] ring-1 ring-white/15 transition hover:ring-[#f7931a]"
                      href={eventHref(eventSlug)}
                      key={photo.src}
                      title={photo.caption}
                    >
                      <SafeImage
                        alt={photo.alt}
                        className="h-11 w-16 object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
                        height={88}
                        loading="lazy"
                        pictureClassName="block"
                        sizes="64px"
                        src={photo.src}
                        width={128}
                      />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <a
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:border-[#f7931a] hover:bg-[#f7931a]/10 hover:text-[#ff9f2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9f2e]"
              href={cityHref(activeCity.slug)}
            >
              Stranica grada
            </a>
          </div>
        ) : null}
      </div>
    </figure>
  )
}
