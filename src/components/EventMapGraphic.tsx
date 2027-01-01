import { useId } from "react"
import { MapPin } from "lucide-react"

import { SafeImage } from "@/components/SafeImage"
import { cities } from "@/data/cities"
import type { EventEntry } from "@/data/events"
import { regionalMapCountries } from "@/data/regionalMapPaths"
import { cn } from "@/lib/utils"

type MapPoint = { x: number; y: number }

const CITY_POINTS: Record<string, MapPoint> = {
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

const CITY_OBJECT_POSITIONS: Record<string, string> = {
  beograd: "object-[42%_58%]",
}

export type EventMapGraphicProps = {
  event: Pick<EventEntry, "city" | "citySlug" | "country" | "venue" | "title">
  variant?: "card" | "hero" | "thumb"
  priority?: boolean
  className?: string
}

export function EventMapGraphic({
  event,
  variant = "card",
  priority = false,
  className,
}: EventMapGraphicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const point = event.citySlug ? CITY_POINTS[event.citySlug] : undefined
  const cityEntry = event.citySlug
    ? cities.find((city) => city.slug === event.citySlug)
    : undefined
  // Never pull an archive event photo (e.g. Kraljevica's city entry uses /images/events/...).
  const cityPhoto =
    cityEntry?.image && !cityEntry.image.src.startsWith("/images/events/")
      ? cityEntry.image
      : undefined
  const hasCityPhoto = Boolean(cityPhoto)
  const cityObjectPosition =
    (event.citySlug && CITY_OBJECT_POSITIONS[event.citySlug]) ||
    "object-center"

  const gradId = `event-map-glow-${variant}-${event.citySlug ?? "region"}-${uid}`
  const seaId = `event-map-sea-${variant}-${event.citySlug ?? "region"}-${uid}`
  const gridId = `event-map-grid-${variant}-${event.citySlug ?? "region"}-${uid}`

  const viewBox = point
    ? hasCityPhoto
      ? variant === "thumb"
        ? `${point.x - 48} ${point.y - 60} 118 120`
        : variant === "hero"
          ? `${point.x - 160} ${point.y - 98} 430 196`
          : `${point.x - 84} ${point.y - 72} 215 162`
      : variant === "thumb"
        ? `${point.x - 60} ${point.y - 48} 120 96`
        : variant === "hero"
          ? `${point.x - 190} ${point.y - 88} 380 176`
          : `${point.x - 130} ${point.y - 78} 260 150`
    : "100 72 455 300"

  const glowCx = point?.x ?? 320
  const glowCy = point?.y ?? 215
  const glowR = variant === "thumb" ? 72 : 165

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#0a192c] text-[#f3f4f6]",
        className,
      )}
    >
      <div className="relative h-full w-full">
        <svg
          aria-label={`Karta lokacije: ${event.city}, ${event.country}`}
          className="block h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          viewBox={viewBox}
        >
          <defs>
            <linearGradient id={seaId} x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#091728" />
              <stop offset="55%" stopColor="#0e223a" />
              <stop offset="100%" stopColor="#13304c" />
            </linearGradient>
            <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f7931a" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#2dd4bf" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#0e223a" stopOpacity="0" />
            </radialGradient>
            <pattern
              height="24"
              id={gridId}
              patternUnits="userSpaceOnUse"
              width="24"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(148,197,255,0.06)"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>

          <rect fill={`url(#${seaId})`} height="700" width="1200" x="-260" y="-120" />
          <rect fill={`url(#${gridId})`} height="700" width="1200" x="-260" y="-120" />
          <circle cx={glowCx} cy={glowCy} fill={`url(#${gradId})`} r={glowR} />

          <g strokeLinejoin="round" strokeWidth="1">
            {regionalMapCountries.map((country) => (
              <path
                d={country.d}
                fill={country.focus ? "#1b3350" : "#102136"}
                key={country.code}
                stroke={country.focus ? "#f7931a" : "#2f4a6b"}
                strokeOpacity={country.focus ? 0.52 : 0.85}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          {point ? (
            <g>
              <circle
                cx={point.x}
                cy={point.y}
                fill="none"
                r={variant === "hero" ? 13 : 14}
                stroke="#f7931a"
                strokeOpacity={0.55}
                strokeWidth={1.6}
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={point.x}
                cy={point.y}
                fill="#f7931a"
                fillOpacity={0.28}
                r={variant === "hero" ? 7 : 7.5}
              />
              <circle
                cx={point.x}
                cy={point.y}
                fill="#f7931a"
                r={variant === "hero" ? 4.2 : 4.2}
                stroke="#ffffff"
                strokeWidth={1.6}
                vectorEffect="non-scaling-stroke"
              />
              {variant !== "thumb" ? (
                <text
                  fill="#f8fafc"
                  fontSize={variant === "hero" ? 10 : 10.5}
                  fontWeight={600}
                  paintOrder="stroke"
                  stroke="#0a192c"
                  strokeLinejoin="round"
                  strokeWidth={variant === "hero" ? 3 : 3.8}
                  textAnchor={hasCityPhoto ? "end" : "start"}
                  x={hasCityPhoto ? point.x - (variant === "hero" ? 18 : 16) : point.x + 15}
                  y={point.y + 3.5}
                >
                  {event.city}
                </text>
              ) : null}
            </g>
          ) : null}
        </svg>
      </div>

      {cityPhoto ? (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[64%] overflow-hidden"
          style={{
            WebkitMaskImage:
              "linear-gradient(100deg, transparent 0%, rgba(0,0,0,0.42) 18%, black 42%)",
            maskImage:
              "linear-gradient(100deg, transparent 0%, rgba(0,0,0,0.42) 18%, black 42%)",
          }}
        >
          <SafeImage
            alt={cityPhoto.alt}
            className={cn(
              "h-full w-full object-cover brightness-[0.95] contrast-[1.06] saturate-[1.08] transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none",
              cityObjectPosition,
            )}
            fallbackClassName={cn(
              "h-full w-full object-cover",
              cityObjectPosition,
            )}
            height={variant === "thumb" ? 240 : 900}
            fetchPriority={priority || variant === "hero" ? "high" : undefined}
            loading={priority || variant === "hero" ? "eager" : "lazy"}
            pictureClassName="block h-full w-full"
            sizes={
              variant === "thumb"
                ? "96px"
                : variant === "hero"
                  ? "(min-width: 1024px) 640px, 64vw"
                  : "(min-width: 1024px) 380px, 64vw"
            }
            src={cityPhoto.src}
            width={variant === "thumb" ? 360 : 1440}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e223a]/55 via-transparent to-[#091728]/20"
          />
        </div>
      ) : null}

      {variant === "hero" ? (
        <div className="pointer-events-none absolute bottom-4 left-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-white/15 bg-[#0a192c]/80 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur sm:bottom-5 sm:left-6">
          <MapPin className="size-3.5 shrink-0 text-[#f7931a]" />
          <span className="truncate">
            {event.city}
            {event.venue ? ` · ${event.venue}` : ""}
          </span>
        </div>
      ) : null}
    </div>
  )
}
