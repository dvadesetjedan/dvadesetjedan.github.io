import { useEffect, useState, useSyncExternalStore } from "react"
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Send,
} from "lucide-react"

import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import {
  CITY_MEETUP_ISSUE_URL,
  EVENTS_URL,
  MEETUPS_TELEGRAM_URL,
} from "@/data/site"
import { usePageMeta } from "@/lib/usePageMeta"

function formatCroatianDate(isoDate: string) {
  if (!isoDate) return ""
  const [y, m, d] = isoDate.split("-").map(Number)
  if (!y || !m || !d) return isoDate
  return `${d}. ${m}. ${y}.`
}

function escapeIcsText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

function slugifyToken(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function toUtcIcsStamp(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z")
}

function buildClientIcs({
  city,
  dateIso,
  time,
  venue,
}: {
  city: string
  dateIso: string
  time: string
  venue: string
}) {
  const [year, month, day] = dateIso.split("-").map(Number)
  const [hh = "19", mm = "00"] = time.split(":")
  const startDate = new Date(year, month - 1, day, Number(hh), Number(mm), 0)
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000)
  const nowStamp = toUtcIcsStamp(new Date())
  const summary = escapeIcsText(`Bitcoin meetup — ${city}`)
  const location = escapeIcsText(venue ? `${venue}, ${city}` : city)
  const description = escapeIcsText(
    "Bitcoin-only susret zajednice DvadesetJedan.",
  )
  const uidParts = [
    slugifyToken(city) || "meetup",
    dateIso.replace(/-/g, ""),
    `${hh}${mm}`,
    slugifyToken(venue) || "lokacija",
  ].join("-")

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DvadesetJedan//Meetup//HR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:dvadesetjedan-${uidParts}@dvadesetjedan.com`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toUtcIcsStamp(startDate)}`,
    `DTEND:${toUtcIcsStamp(endDate)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n") + "\r\n"
}

function getTodayLocalIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

const subscribeEmpty = () => () => {}

export function StartMeetupPage() {
  usePageMeta(
    "Pokreni meetup | DvadesetJedan",
    "Pokreni Bitcoin-only meetup u svom gradu: sastavi najavu za Telegram, preuzmi .ics kalendar i objavi susret na stranici.",
  )

  const urlCityParam = useSyncExternalStore(
    subscribeEmpty,
    () => new URLSearchParams(window.location.search).get("grad")?.trim() ?? "",
    () => "",
  )
  const todayIso = useSyncExternalStore(
    subscribeEmpty,
    getTodayLocalIso,
    () => "",
  )

  const [cityInput, setCityInput] = useState<string | null>(null)
  const cityName = cityInput ?? urlCityParam
  const setCityName = (value: string) => setCityInput(value)
  const [dateIso, setDateIso] = useState("")
  const [time, setTime] = useState("19:00")
  const [venue, setVenue] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  const trimmedCity = cityName.trim()
  const trimmedVenue = venue.trim()
  const displayCity = trimmedCity || "[Grad]"
  const displayDate = dateIso ? formatCroatianDate(dateIso) : "[datum]"
  const displayTime = time.trim() || "19:00"
  const displayVenue = trimmedVenue || "[lokacija]"

  const isPastDate = Boolean(todayIso && dateIso && dateIso < todayIso)
  const missingFields: string[] = []
  if (!trimmedCity) missingFields.push("grad")
  if (!trimmedVenue) missingFields.push("lokaciju")
  if (!dateIso) missingFields.push("datum")
  const isFormComplete =
    Boolean(trimmedCity && trimmedVenue && dateIso) && !isPastDate

  const announcementText = `Bitcoin-only meetup — ${displayCity}, ${displayDate} u ${displayTime}, ${displayVenue}. Svi su dobrodošli — javi se ako dolaziš.`

  const githubPrefillUrl = (() => {
    const params = new URLSearchParams()
    if (trimmedCity) {
      params.set(
        "title",
        `[${trimmedCity}]: Bitcoin meetup${dateIso ? ` (${displayDate})` : ""}`,
      )
      params.set("city", trimmedCity)
    }
    const planLines = [
      `Grad: ${displayCity}`,
      `Datum i vrijeme: ${displayDate}, ${displayTime}`,
      `Lokacija: ${displayVenue}`,
      "",
      announcementText,
    ]
    if (trimmedCity || dateIso || trimmedVenue) {
      params.set("plan", planLines.join("\n"))
    }
    const qs = params.toString()
    return qs ? `${CITY_MEETUP_ISSUE_URL}&${qs}` : CITY_MEETUP_ISSUE_URL
  })()

  const copyAnnouncement = async () => {
    if (!isFormComplete) return
    try {
      await navigator.clipboard.writeText(announcementText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const copyAndOpenTelegram = async () => {
    if (!isFormComplete) return
    try {
      await navigator.clipboard.writeText(announcementText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
    window.open(MEETUPS_TELEGRAM_URL, "_blank", "noopener,noreferrer")
  }

  const downloadIcs = () => {
    if (!isFormComplete) return
    const content = buildClientIcs({
      city: trimmedCity,
      dateIso,
      time: displayTime,
      venue: trimmedVenue,
    })
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bitcoin-meetup-${slugifyToken(trimmedCity) || "susret"}-${dateIso}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Layout>
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <BackLink href={EVENTS_URL}>Svi susreti</BackLink>

        <section
          className="rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-9 sm:py-10"
          id="najava"
        >
          <h1 className="safe-heading text-3xl font-semibold leading-[1.08] tracking-[-0.038em] text-foreground sm:text-4xl">
            {trimmedCity
              ? `Pokreni meetup — ${trimmedCity}`
              : "Pokreni meetup u svom gradu"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Dvoje ljudi na kavi već je meetup. Upiši grad, mjesto i budući
            termin — dobit ćeš spremnu poruku za Telegram, kalendar (.ics) i
            prijedlog za objavu na stranici.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                htmlFor="meetup-city-input"
              >
                Grad
              </label>
              <input
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                id="meetup-city-input"
                onChange={(event) => setCityName(event.target.value)}
                placeholder="npr. Zagreb, Rijeka, Novi Sad"
                required
                type="text"
                value={cityName}
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                htmlFor="meetup-venue-input"
              >
                Kafić / lokacija
              </label>
              <input
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                id="meetup-venue-input"
                onChange={(event) => setVenue(event.target.value)}
                placeholder="npr. Caffe Bar XYZ"
                required
                type="text"
                value={venue}
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                htmlFor="meetup-date-input"
              >
                Datum
              </label>
              <input
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                id="meetup-date-input"
                min={todayIso || undefined}
                onChange={(event) => setDateIso(event.target.value)}
                required
                type="date"
                value={dateIso}
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                htmlFor="meetup-time-input"
              >
                Vrijeme
              </label>
              <input
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                id="meetup-time-input"
                onChange={(event) => setTime(event.target.value)}
                type="time"
                value={time}
              />
            </div>
          </div>

          <div className="mt-6 rounded-[1.125rem] bg-background px-5 py-4 text-sm leading-7 text-foreground shadow-[var(--shadow-border)]">
            {announcementText}
          </div>

          {isPastDate ? (
            <p className="mt-3 text-xs font-medium text-destructive">
              Odaberi današnji ili budući datum.
            </p>
          ) : !isFormComplete ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Za kopiranje najave i .ics datoteku upiši{" "}
              {missingFields.join(", ")}.
            </p>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">
              Poruka se kopira u međuspremnik — samo je zalijepi u Telegram temu
              za susrete.
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 motion-reduce:transition-none"
              disabled={!isFormComplete}
              onClick={() => void copyAndOpenTelegram()}
              type="button"
            >
              <Send className="size-4" />
              <span>Kopiraj i otvori Telegram</span>
            </button>

            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={!isFormComplete}
              onClick={() => void copyAnnouncement()}
              type="button"
            >
              {copied ? (
                <Check className="size-4 text-primary-strong" />
              ) : (
                <Copy className="size-4" />
              )}
              <span>{copied ? "Kopirano" : "Kopiraj najavu"}</span>
            </button>

            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={!isFormComplete}
              onClick={downloadIcs}
              type="button"
            >
              <CalendarDays className="size-4" />
              <span>Preuzmi .ics</span>
            </button>
          </div>

          <div className="mt-7 flex justify-end border-t border-border/70 pt-5">
            <a
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary-strong hover:text-foreground"
              href={githubPrefillUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Dodaj susret na dvadesetjedan.com
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </section>
      </main>
    </Layout>
  )
}
