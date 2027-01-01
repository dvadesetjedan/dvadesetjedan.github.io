import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Send,
} from "lucide-react"

import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { SafeImage } from "@/components/SafeImage"
import {
  CITY_MEETUP_ISSUE_URL,
  EVENTS_URL,
  MEETUPS_TELEGRAM_URL,
} from "@/data/site"
import {
  REGIONAL_TIMEZONES,
  buildOrganizerIcs,
  getTodayInTimeZone,
  lookupCityTimeZone,
  normalizeCityKey,
  resolveMeetupInput,
  stripControlOrBidiChars,
  type DstChoice,
} from "@/lib/meetup-organizer"
import { usePageMeta } from "@/lib/usePageMeta"

type CopyState = "idle" | "pending" | "success" | "manual"

const MAX_GITHUB_URL_LENGTH = 6000
const subscribeEmpty = () => () => {}

function sanitizeInitialCityParam(raw: string): string {
  return stripControlOrBidiChars(raw).trim().slice(0, 80)
}

export function StartMeetupPage() {
  usePageMeta(
    "Pokreni susret | DvadesetJedan",
    "Sastavi najavu za Telegram, preuzmi kalendar (.ics) i predloži susret za objavu.",
  )

  const urlCityParam = useSyncExternalStore(
    subscribeEmpty,
    () =>
      sanitizeInitialCityParam(
        new URLSearchParams(window.location.search).get("grad") ?? "",
      ),
    () => "",
  )

  const [cityInput, setCityInput] = useState<string | null>(null)
  const cityName = cityInput ?? urlCityParam
  const [customTimeZone, setCustomTimeZone] = useState("")
  const [dateIso, setDateIso] = useState("")
  const [time, setTime] = useState("19:00")
  const [venue, setVenue] = useState("")
  const [dstChoice, setDstChoice] = useState<DstChoice>(null)
  const [nowMs, setNowMs] = useState<number | null>(null)
  const [copyState, setCopyState] = useState<CopyState>("idle")
  const [statusAnnouncement, setStatusAnnouncement] = useState("")
  const [showGithubDisclosure, setShowGithubDisclosure] = useState(false)

  const draftRevisionRef = useRef(0)
  const copyTimerRef = useRef<number | null>(null)
  const manualTextareaRef = useRef<HTMLTextAreaElement>(null)

  const detectedTimeZone = useMemo(() => lookupCityTimeZone(cityName), [cityName])
  const effectiveTimeZone = detectedTimeZone ?? customTimeZone

  const clearCopyFeedback = () => {
    draftRevisionRef.current += 1
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }
    setCopyState("idle")
  }

  useEffect(() => {
    const syncNow = () => setNowMs(Date.now())
    syncNow()
    const interval = window.setInterval(syncNow, 30_000)
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncNow()
    }
    window.addEventListener("focus", syncNow)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener("focus", syncNow)
      document.removeEventListener("visibilitychange", onVisibility)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (copyState === "manual" && manualTextareaRef.current) {
      manualTextareaRef.current.focus()
      manualTextareaRef.current.select()
    }
  }, [copyState])

  const onCityChange = (value: string) => {
    clearCopyFeedback()
    setShowGithubDisclosure(false)
    setDstChoice(null)
    const nextDetected = lookupCityTimeZone(value)
    if (!nextDetected && detectedTimeZone) {
      setCustomTimeZone("")
    }
    setCityInput(value)
  }

  const onVenueChange = (value: string) => {
    clearCopyFeedback()
    setShowGithubDisclosure(false)
    setVenue(value)
  }

  const onDateChange = (value: string) => {
    clearCopyFeedback()
    setShowGithubDisclosure(false)
    setDstChoice(null)
    setDateIso(value)
  }

  const onTimeChange = (value: string) => {
    clearCopyFeedback()
    setShowGithubDisclosure(false)
    setDstChoice(null)
    setTime(value)
  }

  const onTimeZoneChange = (value: string) => {
    clearCopyFeedback()
    setShowGithubDisclosure(false)
    setDstChoice(null)
    setCustomTimeZone(value)
  }

  const minDateIso =
    nowMs !== null && effectiveTimeZone
      ? getTodayInTimeZone(effectiveTimeZone, new Date(nowMs))
      : ""

  const resolution = useMemo(
    () =>
      resolveMeetupInput({
        city: cityName,
        venue,
        dateIso,
        time,
        timeZone: effectiveTimeZone,
        dstChoice,
        nowMs: nowMs ?? 0,
      }),
    [cityName, dateIso, dstChoice, effectiveTimeZone, nowMs, time, venue],
  )

  const trimmedCity = cityName.trim()
  const previewText = resolution.ok
    ? resolution.meetup.announcementText
    : `Bitcoin-only susret — ${trimmedCity || "[Grad]"}, ${dateIso || "[datum]"} u ${time || "[vrijeme]"}, ${venue.trim() || "[lokacija]"}. Svi su dobrodošli — javi se ako dolaziš.`

  const githubPrefillUrl = useMemo(() => {
    if (!resolution.ok) return null
    const { meetup } = resolution
    const params = new URLSearchParams()
    params.set(
      "title",
      `[${meetup.city}]: Bitcoin susret (${meetup.previewDateLabel})`,
    )
    params.set("city", meetup.city)
    params.set(
      "plan",
      [
        `Grad: ${meetup.city}`,
        `Datum i vrijeme: ${meetup.previewTimeRangeLabel}`,
        `Lokacija: ${meetup.venue}`,
        "",
        meetup.announcementText,
      ].join("\n"),
    )
    const fullUrl = `${CITY_MEETUP_ISSUE_URL}&${params.toString()}`
    return fullUrl.length <= MAX_GITHUB_URL_LENGTH ? fullUrl : null
  }, [resolution])

  const revalidateNow = () => {
    const freshNow = Date.now()
    setNowMs(freshNow)
    return resolveMeetupInput({
      city: cityName,
      venue,
      dateIso,
      time,
      timeZone: effectiveTimeZone,
      dstChoice,
      nowMs: freshNow,
    })
  }

  const copyAnnouncement = async () => {
    const fresh = revalidateNow()
    if (!fresh.ok) {
      setStatusAnnouncement(fresh.message)
      return
    }
    const revision = ++draftRevisionRef.current
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }
    setCopyState("pending")

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable")
      }
      await navigator.clipboard.writeText(fresh.meetup.announcementText)
      if (revision !== draftRevisionRef.current) return
      setCopyState("success")
      setStatusAnnouncement("Najava je kopirana u međuspremnik.")
      copyTimerRef.current = window.setTimeout(() => {
        if (revision === draftRevisionRef.current) {
          setCopyState("idle")
        }
      }, 2800)
    } catch {
      if (revision !== draftRevisionRef.current) return
      setCopyState("manual")
      setStatusAnnouncement(
        "Kopiranje nije uspjelo. Označi tekst i kopiraj ga ručno.",
      )
    }
  }

  const downloadIcs = () => {
    const fresh = revalidateNow()
    if (!fresh.ok) {
      setStatusAnnouncement(fresh.message)
      return
    }
    const content = buildOrganizerIcs(fresh.meetup, new Date())
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `bitcoin-susret-${normalizeCityKey(fresh.meetup.city) || "grad"}-${fresh.meetup.startDateIso}.ics`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setStatusAnnouncement("Datoteka kalendara (.ics) je preuzeta.")
  }

  const isFormComplete = nowMs !== null && resolution.ok
  const errorId = "meetup-form-status"
  const isDateInvalid =
    !resolution.ok &&
    (resolution.code === "invalid_date" || resolution.code === "past_time")
  const isTimeInvalid =
    !resolution.ok &&
    (resolution.code === "invalid_time" ||
      resolution.code === "dst_gap" ||
      resolution.code === "dst_ambiguous" ||
      resolution.code === "past_time")

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <BackLink href={EVENTS_URL}>Svi susreti</BackLink>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_21rem] lg:items-start">
          <section
            className="rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-9 sm:py-10"
            id="najava"
          >
          <h1 className="safe-heading text-3xl font-semibold leading-[1.08] tracking-[-0.038em] text-foreground sm:text-4xl">
            {trimmedCity
              ? `Pokreni susret — ${trimmedCity}`
              : "Pokreni susret u svom gradu"}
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
                aria-describedby={errorId}
                aria-invalid={
                  !resolution.ok &&
                  (resolution.code === "invalid_chars" ||
                    resolution.code === "too_long")
                }
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                id="meetup-city-input"
                maxLength={80}
                onChange={(event) => onCityChange(event.target.value)}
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
                aria-describedby={errorId}
                aria-invalid={
                  !resolution.ok &&
                  (resolution.code === "invalid_chars" ||
                    resolution.code === "too_long")
                }
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                id="meetup-venue-input"
                maxLength={160}
                onChange={(event) => onVenueChange(event.target.value)}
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
                aria-describedby={errorId}
                aria-invalid={isDateInvalid}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                id="meetup-date-input"
                min={minDateIso || undefined}
                onChange={(event) => onDateChange(event.target.value)}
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
                Vrijeme{" "}
                {detectedTimeZone ? (
                  <span className="font-normal normal-case tracking-normal text-muted-foreground">
                    ({detectedTimeZone})
                  </span>
                ) : null}
              </label>
              <input
                aria-describedby={errorId}
                aria-invalid={isTimeInvalid}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                id="meetup-time-input"
                onChange={(event) => onTimeChange(event.target.value)}
                required
                type="time"
                value={time}
              />
            </div>

            {!detectedTimeZone ? (
              <div className="sm:col-span-2">
                <label
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  htmlFor="meetup-timezone-select"
                >
                  Vremenska zona lokacije
                </label>
                <select
                  aria-describedby={errorId}
                  aria-invalid={
                    !resolution.ok && resolution.code === "invalid_timezone"
                  }
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground"
                  id="meetup-timezone-select"
                  onChange={(event) => onTimeZoneChange(event.target.value)}
                  required
                  value={customTimeZone}
                >
                  <option value="">Odaberi vremensku zonu…</option>
                  {REGIONAL_TIMEZONES.map((zone) => (
                    <option key={zone.value} value={zone.value}>
                      {zone.label}
                    </option>
                  ))}
                  <option value="Europe/Berlin">Europe/Berlin (CET/CEST)</option>
                  <option value="Europe/Vienna">Europe/Vienna (CET/CEST)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            ) : null}
          </div>

          {!resolution.ok &&
          resolution.code === "dst_ambiguous" &&
          resolution.ambiguousOffsets ? (
            <fieldset className="mt-4 rounded-xl bg-secondary/70 p-4">
              <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                Odaberi pomak sata
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {resolution.ambiguousOffsets.map((opt) => (
                  <button
                    className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      dstChoice === opt.choice
                        ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                        : "bg-card text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                    }`}
                    key={opt.choice}
                    onClick={() => {
                      clearCopyFeedback()
                      setDstChoice(opt.choice)
                    }}
                    type="button"
                  >
                    {opt.choice === "first" ? "Prvo" : "Drugo"} ({opt.offsetLabel})
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div className="mt-6 rounded-xl bg-background px-5 py-4 shadow-[var(--shadow-border)]">
            {resolution.ok ? (
              <p className="mb-2 text-xs font-semibold text-primary-strong tabular-nums">
                {resolution.meetup.previewTimeRangeLabel} · Predviđeno trajanje
                susreta je 2 sata.
              </p>
            ) : null}
            <p className="text-sm leading-7 text-foreground">{previewText}</p>
          </div>

          {copyState === "manual" && resolution.ok ? (
            <div className="mt-4">
              <label
                className="block text-xs font-semibold text-destructive-text"
                htmlFor="meetup-manual-copy"
              >
                Kopiranje nije uspjelo. Označi tekst i kopiraj ga ručno.
              </label>
              <textarea
                className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground"
                id="meetup-manual-copy"
                onFocus={(event) => event.currentTarget.select()}
                readOnly
                ref={manualTextareaRef}
                rows={3}
                value={resolution.meetup.announcementText}
              />
            </div>
          ) : null}

          <p
            aria-atomic="true"
            aria-live="polite"
            className={`mt-3 text-xs ${
              !resolution.ok && resolution.code !== "missing_fields"
                ? "font-medium text-destructive-text"
                : "text-muted-foreground"
            }`}
            id={errorId}
            role="status"
          >
            {statusAnnouncement ||
              (resolution.ok
                ? "Kopiraj najavu, zatim otvori Telegram i zalijepi je u temu za susrete. Prije objave provjeri automatski prepoznate poveznice."
                : resolution.message)}
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-[#e6e9ee] disabled:text-[#5b626e] disabled:shadow-none disabled:hover:translate-y-0 dark:disabled:bg-[#232830] dark:disabled:text-[#8b93a1] motion-reduce:transition-none"
              disabled={!isFormComplete || copyState === "pending"}
              onClick={() => void copyAnnouncement()}
              type="button"
            >
              {copyState === "success" ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              <span>
                {copyState === "success"
                  ? "Kopirano"
                  : copyState === "pending"
                    ? "Kopiranje…"
                    : "Kopiraj najavu"}
              </span>
            </button>

            <a
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
              href={MEETUPS_TELEGRAM_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Send className="size-4" />
              <span>Otvori Telegram</span>
            </a>

            <button
              aria-label="Preuzmi događaj za kalendar (.ics)"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] disabled:cursor-not-allowed disabled:bg-[#e6e9ee] disabled:text-[#5b626e] disabled:shadow-none dark:disabled:bg-[#232830] dark:disabled:text-[#8b93a1]"
              disabled={!isFormComplete}
              onClick={downloadIcs}
              type="button"
            >
              <CalendarDays className="size-4" />
              <span>Kalendar</span>
            </button>
          </div>

          <div className="mt-7 border-t border-border/70 pt-5">
            {isFormComplete && githubPrefillUrl ? (
              showGithubDisclosure ? (
                <div className="rounded-xl bg-background/85 p-4 text-xs leading-6 text-muted-foreground shadow-[var(--shadow-border)]">
                  <p className="font-medium text-foreground">
                    GitHubu šalješ grad, termin i lokaciju već pri otvaranju
                    obrasca. Objavljeni prijedlog bit će javan. Ne unosi
                    privatnu adresu ni osobne podatke.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <a
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--cta-fg)]"
                      href={githubPrefillUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Otvori obrazac na GitHubu
                      <ArrowUpRight className="size-3.5" />
                    </a>
                    <button
                      className="inline-flex min-h-10 cursor-pointer items-center px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                      onClick={() => setShowGithubDisclosure(false)}
                      type="button"
                    >
                      Odustani
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary-strong hover:text-foreground"
                    onClick={() => {
                      const fresh = revalidateNow()
                      if (fresh.ok) {
                        setShowGithubDisclosure(true)
                      } else {
                        setStatusAnnouncement(fresh.message)
                      }
                    }}
                    type="button"
                  >
                    Predloži susret za objavu
                    <ArrowUpRight className="size-3.5" />
                  </button>
                </div>
              )
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Popuni sva polja za ispunjeni prijedlog ili otvori prazan
                  obrazac.
                </span>
                <a
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 font-medium text-foreground underline underline-offset-4 hover:text-primary-strong"
                  href={CITY_MEETUP_ISSUE_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Prazan obrazac na GitHubu
                  <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            )}
          </div>
          </section>

          <aside
            aria-label="Fotografije s prijašnjih susreta"
            className="space-y-3"
          >
            <figure className="relative overflow-hidden rounded-[1.35rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
              <SafeImage
                alt="Bitcoin druženje za stolom pod borovima, Rab 2022."
                className="aspect-[16/10] w-full object-cover"
                height={400}
                loading="eager"
                pictureClassName="block w-full"
                sizes="(min-width: 1024px) 336px, 100vw"
                src="/images/events/Rab meetup 2022.37.jpeg"
                width={640}
              />
              <figcaption className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[0.7rem] font-medium text-white/95 backdrop-blur">
                Rab, 2022.
              </figcaption>
            </figure>

            <div className="grid grid-cols-2 gap-3">
              <figure className="relative overflow-hidden rounded-[1.1rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
                <SafeImage
                  alt="Bitcoin susret u Kraljevici, kolovoz 2024."
                  className="aspect-[4/3] w-full object-cover"
                  height={270}
                  loading="lazy"
                  pictureClassName="block w-full"
                  sizes="(min-width: 1024px) 162px, 50vw"
                  src="/images/events/kraljevica meetup august 2024.jpeg"
                  width={360}
                />
                <figcaption className="pointer-events-none absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[0.65rem] font-medium text-white/95 backdrop-blur">
                  Kraljevica, 2024.
                </figcaption>
              </figure>

              <figure className="relative overflow-hidden rounded-[1.1rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
                <SafeImage
                  alt="Bitcoin meetup u Beogradu, 2024."
                  className="aspect-[4/3] w-full object-cover object-[center_72%]"
                  height={270}
                  loading="lazy"
                  pictureClassName="block w-full"
                  sizes="(min-width: 1024px) 162px, 50vw"
                  src="/images/events/belgrade bitcoin meetup 2024.jpeg"
                  width={360}
                />
                <figcaption className="pointer-events-none absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[0.65rem] font-medium text-white/95 backdrop-blur">
                  Beograd, 2024.
                </figcaption>
              </figure>
            </div>
          </aside>
        </div>
      </main>
    </Layout>
  )
}
