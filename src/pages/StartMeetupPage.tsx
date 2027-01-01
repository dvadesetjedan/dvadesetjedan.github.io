import { useEffect, useState, useSyncExternalStore } from "react"
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Send,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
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
  const cleanDate = dateIso.replace(/-/g, "")
  const [hh = "19", mm = "00"] = time.split(":")
  const startHour = Number(hh)
  const endHour = (startHour + 2) % 24
  const dtStart = `${cleanDate}T${String(startHour).padStart(2, "0")}${mm}00`
  const dtEnd = `${cleanDate}T${String(endHour).padStart(2, "0")}${mm}00`
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
  const title = `Bitcoin meetup — ${city}`
  const loc = venue ? `${venue}, ${city}` : city

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DvadesetJedan//Meetup//HR",
    "BEGIN:VEVENT",
    `UID:dvadesetjedan-${cleanDate}-${city.toLowerCase().replace(/[^a-z0-9]/g, "")}@dvadesetjedan.com`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc}`,
    "DESCRIPTION:Bitcoin-only susret zajednice DvadesetJedan. Svatko plaća svoje piće, početnici dobrodošli.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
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
  const [cityInput, setCityInput] = useState<string | null>(null)
  const cityName = cityInput ?? urlCityParam
  const setCityName = (value: string) => setCityInput(value)
  const [dateIso, setDateIso] = useState("")
  const [time, setTime] = useState("19:00")
  const [venue, setVenue] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const trimmedCity = cityName.trim()
  const trimmedVenue = venue.trim()
  const displayCity = trimmedCity || "[Grad]"
  const displayDate = dateIso ? formatCroatianDate(dateIso) : "[datum]"
  const displayTime = time.trim() || "19:00"
  const displayVenue = trimmedVenue || "[lokacija]"

  const announcementText = `Bitcoin-only meetup — ${displayCity}, ${displayDate} u ${displayTime}, ${displayVenue}. Svi su dobrodošli, svatko plaća svoje piće. Javi se ako dolaziš.`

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

  const canDownloadIcs = Boolean(trimmedCity && dateIso)

  const copyAnnouncement = async () => {
    try {
      await navigator.clipboard.writeText(announcementText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const downloadIcs = () => {
    if (!canDownloadIcs) return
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
    a.download = `bitcoin-meetup-${trimmedCity.toLowerCase().replace(/\s+/g, "-")}-${dateIso}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Layout>
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <BackLink href={EVENTS_URL}>Zajednica i susreti</BackLink>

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
            Dvoje ljudi na kavi već je meetup. Upiši grad, mjesto i termin —
            dobit ćeš poruku za Telegram, kalendar (.ics) i predložak za objavu
            na stranici.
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
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                id="meetup-date-input"
                onChange={(event) => setDateIso(event.target.value)}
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
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
              onClick={() => void copyAnnouncement()}
              type="button"
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              <span>{copied ? "Kopirano" : "Kopiraj najavu"}</span>
            </button>

            <ActionButton
              external
              href={MEETUPS_TELEGRAM_URL}
              icon={<Send className="size-4" />}
            >
              Objavi u Telegramu
            </ActionButton>

            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={!canDownloadIcs}
              onClick={downloadIcs}
              title={
                canDownloadIcs
                  ? "Preuzmi .ics pozivnicu za kalendar"
                  : "Upiši grad i datum za .ics datoteku"
              }
              type="button"
            >
              <CalendarDays className="size-4" />
              <span>Preuzmi .ics</span>
            </button>
          </div>

          <div className="mt-7 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">
              Bitcoin-only · svatko plaća svoje piće · bez fotkanja bez
              pristanka.
            </p>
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
