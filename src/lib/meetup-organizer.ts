import { escapeText, foldLine } from "./event-calendar"

export type DstChoice = "first" | "second" | null

export type AmbiguousOffsetOption = {
  choice: "first" | "second"
  utcMs: number
  offsetLabel: string
}

export type ResolvedMeetup = {
  city: string
  venue: string
  timeZone: string
  startUtcMs: number
  endUtcMs: number
  startDateIso: string
  startTimeLabel: string
  endDateIso: string
  endTimeLabel: string
  startOffsetLabel: string
  endOffsetLabel: string
  previewDateLabel: string
  previewTimeRangeLabel: string
  announcementText: string
}

export type ResolveMeetupResult =
  | {
      ok: true
      meetup: ResolvedMeetup
    }
  | {
      ok: false
      code:
        | "missing_fields"
        | "invalid_chars"
        | "too_long"
        | "invalid_timezone"
        | "intl_unavailable"
        | "invalid_date"
        | "invalid_time"
        | "dst_gap"
        | "dst_ambiguous"
        | "past_time"
      message: string
      missingFields?: string[]
      ambiguousOffsets?: AmbiguousOffsetOption[]
    }

export const REGIONAL_TIMEZONES = [
  { value: "Europe/Zagreb", label: "Europe/Zagreb (HR)" },
  { value: "Europe/Belgrade", label: "Europe/Belgrade (RS)" },
  { value: "Europe/Sarajevo", label: "Europe/Sarajevo (BA)" },
  { value: "Europe/Podgorica", label: "Europe/Podgorica (ME)" },
  { value: "Europe/Ljubljana", label: "Europe/Ljubljana (SI)" },
] as const

export const REGIONAL_CITY_TIMEZONES: Readonly<Record<string, string>> = {
  zagreb: "Europe/Zagreb",
  rijeka: "Europe/Zagreb",
  kraljevica: "Europe/Zagreb",
  rab: "Europe/Zagreb",
  zadar: "Europe/Zagreb",
  split: "Europe/Zagreb",
  osijek: "Europe/Zagreb",
  beograd: "Europe/Belgrade",
  belgrade: "Europe/Belgrade",
  "novi-sad": "Europe/Belgrade",
  kragujevac: "Europe/Belgrade",
  nis: "Europe/Belgrade",
  sarajevo: "Europe/Sarajevo",
  "banja-luka": "Europe/Sarajevo",
  mostar: "Europe/Sarajevo",
  tuzla: "Europe/Sarajevo",
  podgorica: "Europe/Podgorica",
  ljubljana: "Europe/Ljubljana",
  maribor: "Europe/Ljubljana",
}

export function hasControlOrBidiChars(value: string): boolean {
  for (const ch of value) {
    const cp = ch.codePointAt(0) ?? 0
    if (
      cp <= 0x1f ||
      (cp >= 0x7f && cp <= 0x9f) ||
      (cp >= 0x202a && cp <= 0x202e) ||
      (cp >= 0x2066 && cp <= 0x2069)
    ) {
      return true
    }
  }
  return false
}

export function stripControlOrBidiChars(value: string): string {
  let out = ""
  for (const ch of value) {
    if (!hasControlOrBidiChars(ch)) out += ch
  }
  return out
}

const TWO_HOURS_MS = 7_200_000

export function normalizeCityKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/ž/g, "z")
    .replace(/č|ć/g, "c")
    .replace(/š/g, "s")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function lookupCityTimeZone(city: string): string | null {
  const key = normalizeCityKey(city)
  if (!key) return null
  return REGIONAL_CITY_TIMEZONES[key] ?? null
}

function codePointLength(value: string): number {
  return [...value].length
}

function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone || typeof timeZone !== "string") return false
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(0)
    return true
  } catch {
    return false
  }
}

type ZonedParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

function readZonedParts(utcMs: number, timeZone: string): ZonedParts | null {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
    const parts = formatter.formatToParts(new Date(utcMs))
    const getNum = (type: string) => {
      const value = parts.find((part) => part.type === type)?.value
      return value === undefined ? Number.NaN : Number(value)
    }
    const year = getNum("year")
    const month = getNum("month")
    const day = getNum("day")
    const rawHour = getNum("hour")
    const hour = rawHour === 24 ? 0 : rawHour
    const minute = getNum("minute")
    if (
      !Number.isFinite(year) ||
      !Number.isFinite(month) ||
      !Number.isFinite(day) ||
      !Number.isFinite(hour) ||
      !Number.isFinite(minute)
    ) {
      return null
    }
    return { year, month, day, hour, minute }
  } catch {
    return null
  }
}

function formatOffsetFromMinutes(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-"
  const abs = Math.abs(Math.round(offsetMinutes))
  const hh = String(Math.floor(abs / 60)).padStart(2, "0")
  const mm = String(abs % 60).padStart(2, "0")
  return `UTC${sign}${hh}:${mm}`
}

function offsetMinutesAt(utcMs: number, timeZone: string): number | null {
  const parts = readZonedParts(utcMs, timeZone)
  if (!parts) return null
  const asUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
  )
  return Math.round((asUtcMs - Math.floor(utcMs / 60_000) * 60_000) / 60_000)
}

function isCalendarValidDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const check = new Date(Date.UTC(year, month - 1, day))
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  )
}

function formatCroatianNumericDate(year: number, month: number, day: number) {
  return `${day}. ${month}. ${year}.`
}

function pad2(n: number) {
  return String(n).padStart(2, "0")
}

export function getTodayInTimeZone(timeZone: string, now = new Date()): string {
  if (!isValidTimeZone(timeZone)) return ""
  const parts = readZonedParts(now.getTime(), timeZone)
  if (!parts) return ""
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`
}

function findMatchingInstants(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): number[] | null {
  const naiveUtcMs = Date.UTC(year, month - 1, day, hour, minute)
  // Sample offsets across a +/- 36h window around the naive UTC time so DST transitions are always covered.
  const candidateOffsets = new Set<number>()
  for (let deltaHours = -36; deltaHours <= 36; deltaHours += 6) {
    const off = offsetMinutesAt(naiveUtcMs + deltaHours * 3_600_000, timeZone)
    if (off === null) return null
    candidateOffsets.add(off)
  }

  const matches: number[] = []
  for (const offsetMin of candidateOffsets) {
    const candidateUtcMs = naiveUtcMs - offsetMin * 60_000
    const roundTrip = readZonedParts(candidateUtcMs, timeZone)
    if (!roundTrip) return null
    if (
      roundTrip.year === year &&
      roundTrip.month === month &&
      roundTrip.day === day &&
      roundTrip.hour === hour &&
      roundTrip.minute === minute
    ) {
      if (!matches.includes(candidateUtcMs)) {
        matches.push(candidateUtcMs)
      }
    }
  }

  matches.sort((a, b) => a - b)
  return matches
}

export function resolveMeetupInput({
  city,
  venue,
  dateIso,
  time,
  timeZone,
  dstChoice = null,
  nowMs = Date.now(),
}: {
  city: string
  venue: string
  dateIso: string
  time: string
  timeZone: string
  dstChoice?: DstChoice
  nowMs?: number
}): ResolveMeetupResult {
  const trimmedCity = city.trim()
  const trimmedVenue = venue.trim()
  const trimmedDate = dateIso.trim()
  const trimmedTime = time.trim()
  const trimmedZone = timeZone.trim()

  if (
    hasControlOrBidiChars(city) ||
    hasControlOrBidiChars(venue) ||
    hasControlOrBidiChars(timeZone)
  ) {
    return {
      ok: false,
      code: "invalid_chars",
      message:
        "Ukloni prijelome redaka i nevidljive kontrolne znakove iz unosa.",
    }
  }

  if (codePointLength(trimmedCity) > 80) {
    return {
      ok: false,
      code: "too_long",
      message: "Naziv grada može imati najviše 80 znakova.",
    }
  }

  if (codePointLength(trimmedVenue) > 160) {
    return {
      ok: false,
      code: "too_long",
      message: "Naziv lokacije može imati najviše 160 znakova.",
    }
  }

  const missingFields: string[] = []
  if (!trimmedCity) missingFields.push("grad")
  if (!trimmedVenue) missingFields.push("lokaciju")
  if (!trimmedDate) missingFields.push("datum")
  if (!trimmedTime) missingFields.push("vrijeme")
  if (!trimmedZone) missingFields.push("vremensku zonu")

  if (missingFields.length > 0) {
    return {
      ok: false,
      code: "missing_fields",
      missingFields,
      message: `Za kopiranje najave i kalendar (.ics) upiši ${missingFields.join(", ")}.`,
    }
  }

  const probeParts = readZonedParts(nowMs, "UTC")
  if (!probeParts) {
    return {
      ok: false,
      code: "intl_unavailable",
      message:
        "Preglednik ne može pouzdano odrediti vrijeme susreta. Otvori stranicu u novijem pregledniku.",
    }
  }

  if (!isValidTimeZone(trimmedZone)) {
    return {
      ok: false,
      code: "invalid_timezone",
      message: "Odaberi valjanu vremensku zonu za lokaciju susreta.",
    }
  }

  const dateMatch = trimmedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!dateMatch) {
    return {
      ok: false,
      code: "invalid_date",
      message: "Upiši valjan datum u obliku GGGG-MM-DD.",
    }
  }
  const year = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const day = Number(dateMatch[3])
  if (!isCalendarValidDate(year, month, day)) {
    return {
      ok: false,
      code: "invalid_date",
      message: "Odabrani datum ne postoji u kalendaru.",
    }
  }

  const timeMatch = trimmedTime.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!timeMatch) {
    return {
      ok: false,
      code: "invalid_time",
      message: "Upiši valjano vrijeme između 00:00 i 23:59.",
    }
  }
  const hour = Number(timeMatch[1])
  const minute = Number(timeMatch[2])

  const matches = findMatchingInstants(
    year,
    month,
    day,
    hour,
    minute,
    trimmedZone,
  )
  if (!matches) {
    return {
      ok: false,
      code: "intl_unavailable",
      message:
        "Preglednik ne može pouzdano odrediti vrijeme susreta. Otvori stranicu u novijem pregledniku.",
    }
  }

  if (matches.length === 0) {
    return {
      ok: false,
      code: "dst_gap",
      message:
        "Ovo vrijeme ne postoji zbog prelaska na ljetno računanje vremena. Odaberi drugo vrijeme.",
    }
  }

  let startUtcMs: number
  if (matches.length >= 2) {
    const firstOff = offsetMinutesAt(matches[0], trimmedZone)
    const secondOff = offsetMinutesAt(matches[1], trimmedZone)
    if (firstOff === null || secondOff === null) {
      return {
        ok: false,
        code: "intl_unavailable",
        message:
          "Preglednik ne može pouzdano odrediti vrijeme susreta. Otvori stranicu u novijem pregledniku.",
      }
    }
    const options: AmbiguousOffsetOption[] = [
      {
        choice: "first",
        utcMs: matches[0],
        offsetLabel: formatOffsetFromMinutes(firstOff),
      },
      {
        choice: "second",
        utcMs: matches[1],
        offsetLabel: formatOffsetFromMinutes(secondOff),
      },
    ]
    if (dstChoice === "first") {
      startUtcMs = options[0].utcMs
    } else if (dstChoice === "second") {
      startUtcMs = options[1].utcMs
    } else {
      return {
        ok: false,
        code: "dst_ambiguous",
        ambiguousOffsets: options,
        message: `Ovo se vrijeme pojavljuje dvaput. Odaberi prvo (${options[0].offsetLabel}) ili drugo (${options[1].offsetLabel}).`,
      }
    }
  } else {
    startUtcMs = matches[0]
  }

  if (!Number.isFinite(startUtcMs) || startUtcMs <= nowMs) {
    return {
      ok: false,
      code: "past_time",
      message: "Odaberi budući datum i vrijeme.",
    }
  }

  const endUtcMs = startUtcMs + TWO_HOURS_MS
  const endParts = readZonedParts(endUtcMs, trimmedZone)
  const startOff = offsetMinutesAt(startUtcMs, trimmedZone)
  const endOff = offsetMinutesAt(endUtcMs, trimmedZone)
  if (!endParts || startOff === null || endOff === null) {
    return {
      ok: false,
      code: "intl_unavailable",
      message:
        "Preglednik ne može pouzdano odrediti vrijeme susreta. Otvori stranicu u novijem pregledniku.",
    }
  }

  const startDateIso = `${year}-${pad2(month)}-${pad2(day)}`
  const startTimeLabel = `${pad2(hour)}:${pad2(minute)}`
  const endDateIso = `${endParts.year}-${pad2(endParts.month)}-${pad2(endParts.day)}`
  const endTimeLabel = `${pad2(endParts.hour)}:${pad2(endParts.minute)}`
  const startOffsetLabel = formatOffsetFromMinutes(startOff)
  const endOffsetLabel = formatOffsetFromMinutes(endOff)
  const previewDateLabel = formatCroatianNumericDate(year, month, day)
  const endDatePrefix =
    endDateIso !== startDateIso
      ? `${formatCroatianNumericDate(endParts.year, endParts.month, endParts.day)} `
      : ""
  const offsetSuffix =
    endOffsetLabel !== startOffsetLabel
      ? `${startOffsetLabel} → ${endOffsetLabel}`
      : startOffsetLabel
  const previewTimeRangeLabel = `${previewDateLabel} · ${startTimeLabel}–${endDatePrefix}${endTimeLabel} · ${trimmedZone} (${offsetSuffix})`
  const announcementText = `Bitcoin-only susret — ${trimmedCity}, ${previewDateLabel} u ${startTimeLabel}–${endDatePrefix}${endTimeLabel} (${trimmedZone}, ${startOffsetLabel}), ${trimmedVenue}. Svi su dobrodošli — javi se ako dolaziš.`

  return {
    ok: true,
    meetup: {
      city: trimmedCity,
      venue: trimmedVenue,
      timeZone: trimmedZone,
      startUtcMs,
      endUtcMs,
      startDateIso,
      startTimeLabel,
      endDateIso,
      endTimeLabel,
      startOffsetLabel,
      endOffsetLabel,
      previewDateLabel,
      previewTimeRangeLabel,
      announcementText,
    },
  }
}

function toUtcStamp(utcMs: number): string {
  return new Date(utcMs)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z")
}

export function buildOrganizerIcs(
  meetup: ResolvedMeetup,
  now = new Date(),
): string {
  const startStamp = toUtcStamp(meetup.startUtcMs)
  const endStamp = toUtcStamp(meetup.endUtcMs)
  const nowStamp = toUtcStamp(now.getTime())
  const cityToken = normalizeCityKey(meetup.city) || "susret"
  const venueToken = normalizeCityKey(meetup.venue) || "lokacija"
  const uid = `dvadesetjedan-${cityToken}-${startStamp}-${venueToken}@dvadesetjedan.com`
  const summary = `Bitcoin susret — ${meetup.city}`
  const location = `${meetup.venue}, ${meetup.city}`
  const description = meetup.announcementText

  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DvadesetJedan//Susreti//HR",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${startStamp}`,
      `DTEND:${endStamp}`,
      `SUMMARY:${escapeText(summary)}`,
      `LOCATION:${escapeText(location)}`,
      `DESCRIPTION:${escapeText(description)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(foldLine)
      .join("\r\n") + "\r\n"
  )
}
