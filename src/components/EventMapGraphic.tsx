import { MapPin } from "lucide-react"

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

export type EventMapGraphicProps = {
  event: Pick<EventEntry, "city" | "citySlug" | "country" | "venue" | "title">
  variant?: "card" | "hero" | "thumb"
  className?: string
}

export function EventMapGraphic({
  event,
  variant = "card",
  className,
}: EventMapGraphicProps) {
  const point = event.citySlug ? CITY_POINTS[event.citySlug] : undefined
  const gradId = `event-map-glow-${variant}-${event.citySlug ?? "region"}`
  const gridId = `event-map-grid-${variant}-${event.citySlug ?? "region"}`

  const viewBox = point
    ? variant === "thumb"
      ? `${point.x - 60} ${point.y - 48} 120 96`
      : variant === "hero"
        ? `${point.x - 170} ${point.y - 75} 340 150`
        : `${point.x - 130} ${point.y - 78} 260 150`
    : "100 72 455 300"

  const glowCx = point?.x ?? 320
  const glowCy = point?.y ?? 215
  const glowR = variant === "thumb" ? 65 : 155

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#0b0d11] text-[#f3f4f6]",
        className,
      )}
    >
      <svg
        aria-label={`Karta lokacije: ${event.city}, ${event.country}`}
        className="block h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        viewBox={viewBox}
      >
        <defs>
          <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#475569" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#475569" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#475569" stopOpacity="0" />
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
              stroke="rgba(255,255,255,0.03)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>

        <rect fill="#0b0d11" height="500" width="620" x="0" y="0" />
        <rect fill={`url(#${gridId})`} height="500" width="620" x="0" y="0" />
        <circle cx={glowCx} cy={glowCy} fill={`url(#${gradId})`} r={glowR} />

        <g strokeLinejoin="round" strokeWidth="1">
          {regionalMapCountries.map((country) => (
            <path
              d={country.d}
              fill={country.focus ? "#171c24" : "#0f1319"}
              key={country.code}
              stroke={country.focus ? "#f7931a" : "#262b34"}
              strokeOpacity={country.focus ? 0.34 : 0.85}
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
              r={13}
              stroke="#f7931a"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={point.x}
              cy={point.y}
              fill="#f7931a"
              fillOpacity={0.25}
              r={7}
            />
            <circle
              cx={point.x}
              cy={point.y}
              fill="#f7931a"
              r={4.2}
              stroke="#ffffff"
              strokeWidth={1.6}
              vectorEffect="non-scaling-stroke"
            />
            {variant !== "thumb" ? (
              <text
                fill="#f3f4f6"
                fontSize={variant === "hero" ? 11 : 10.5}
                fontWeight={600}
                paintOrder="stroke"
                stroke="#0b0d11"
                strokeLinejoin="round"
                strokeWidth={3.5}
                textAnchor="start"
                x={point.x + 15}
                y={point.y + 4}
              >
                {event.city}
              </text>
            ) : null}
          </g>
        ) : null}
      </svg>

      {variant === "hero" ? (
        <div className="pointer-events-none absolute bottom-4 left-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur sm:bottom-5 sm:left-6">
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
