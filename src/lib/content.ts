import type { ArticleMeta } from "@/data/articlesIndex"
import {
  isArchiveEvent,
  type EventEntry,
  type ScheduledEventEntry,
} from "@/data/events"
import {
  COMMUNITY_URL,
  COMMUNITY_PROJECTS_URL,
  CONTRIBUTE_URL,
  EVENTS_URL,
  articleCurations,
} from "@/data/site"
import { withBasePath } from "@/lib/routes"

export function communityHref() {
  return COMMUNITY_URL || CONTRIBUTE_URL
}

export function articleHref(slug: string) {
  return withBasePath(`/clanci/${slug}/`)
}

export function eventHref(slug: string) {
  return withBasePath(`${EVENTS_URL}${slug}/`)
}

export function episodeHref(slug: string) {
  return withBasePath(`/livestream/${slug}/`)
}

export function cityHref(slug: string) {
  return withBasePath(`/gradovi/${slug}/`)
}

export function communityProjectHref(slug: string) {
  return withBasePath(`${COMMUNITY_PROJECTS_URL}${slug}/`)
}

function datePartsInBelgrade(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(value)

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value)

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  }
}

function numericDate(value: Date) {
  const { day, month, year } = datePartsInBelgrade(value)
  return `${day}. ${month}. ${year}.`
}

export function formatArticleDate(value: string) {
  const legacyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (legacyMatch) {
    return `${Number(legacyMatch[3])}. ${Number(legacyMatch[2])}. ${legacyMatch[1]}.`
  }
  return numericDate(new Date(value))
}

export function formatEpisodeDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (match) {
    return `${Number(match[3])}. ${Number(match[2])}. ${match[1]}.`
  }
  return numericDate(new Date(value))
}

function belgradeDateKey(value: Date) {
  const { year, month, day } = datePartsInBelgrade(value)
  return `${year}-${month}-${day}`
}

export function formatEventDate(event: EventEntry) {
  if (isArchiveEvent(event)) return event.dateLabel
  if (event.displayDate) return event.displayDate

  const start = new Date(event.start)
  const end = new Date(event.end)

  const sameDay = belgradeDateKey(start) === belgradeDateKey(end)
  const dateFormatter = { format: numericDate }
  const timeFormatter = new Intl.DateTimeFormat("hr-HR", {
    timeZone: "Europe/Belgrade",
    hour: "2-digit",
    minute: "2-digit",
  })

  if (sameDay) {
    return `${dateFormatter.format(start)} • ${timeFormatter.format(start)}`
  }

  return `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`
}

export function formatEventTimeRange(event: EventEntry) {
  if (isArchiveEvent(event)) return event.dateLabel
  if (event.displayDate) return event.displayDate

  const start = new Date(event.start)
  const end = new Date(event.end)
  const sameDay = belgradeDateKey(start) === belgradeDateKey(end)
  const dateFormatter = { format: numericDate }
  const timeFormatter = new Intl.DateTimeFormat("hr-HR", {
    timeZone: "Europe/Belgrade",
    hour: "2-digit",
    minute: "2-digit",
  })

  if (sameDay) {
    return `${dateFormatter.format(start)} • ${timeFormatter.format(start)} – ${timeFormatter.format(end)}`
  }

  return `${dateFormatter.format(start)} ${timeFormatter.format(start)} – ${dateFormatter.format(end)} ${timeFormatter.format(end)}`
}

export function getArticleCuration(slug: string) {
  return articleCurations.find((item) => item.slug === slug)
}

export function sortArticles<T extends ArticleMeta>(entries: T[]) {
  return [...entries].sort((left, right) => {
    const leftOrder = getArticleCuration(left.slug)?.order ?? 999
    const rightOrder = getArticleCuration(right.slug)?.order ?? 999

    if (leftOrder !== rightOrder) return leftOrder - rightOrder
    return new Date(right.date).getTime() - new Date(left.date).getTime()
  })
}

export function isTranslatedArticle(article: ArticleMeta) {
  return (
    article.type === "translation" ||
    article.categories.some((category) =>
      ["prevodi", "prijevodi"].includes(category.toLowerCase()),
    ) ||
    article.tags.some((tag) =>
      ["prevod", "prijevod"].includes(tag.toLowerCase()),
    )
  )
}

export function makeGoogleCalendarUrl(event: ScheduledEventEntry) {
  const toCalendarStamp = (value: string) =>
    new Date(value).toISOString().replace(/[-:]/g, "").replace(".000", "")
  const toAllDayStamp = (value: string) => value.slice(0, 10).replace(/-/g, "")

  const start = event.allDay
    ? toAllDayStamp(event.start)
    : toCalendarStamp(event.start)
  const end = event.allDay
    ? toAllDayStamp(event.end)
    : toCalendarStamp(event.end)
  const details = encodeURIComponent(event.description.join("\n\n"))
  const location = encodeURIComponent(
    `${event.venue}, ${event.address}, ${event.city}, ${event.country}`,
  )

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${details}&location=${location}`
}
