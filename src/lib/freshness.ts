import { articleMetas } from "@/data/articlesIndex"
import {
  COURSE_WEEK_SUMMARIES,
  PUBLISHED_MAX_WEEK,
  type CourseWeekSummary,
} from "@/data/courseSummary"
import {
  eventSortTime,
  events,
  getEventStatus,
  isScheduledEvent,
  type ScheduledEventEntry,
} from "@/data/events"
import { BITCOIN_CORE_COURSE_URL } from "@/data/site"
import { articleHref, eventHref, formatEventDate } from "@/lib/content"

export const FRESHNESS_WINDOW_DAYS = 45

const COURSE_WEEK_PUBLISHED_AT: Record<number, string> = {
  1: "2026-12-31",
}

function isWithinDays(
  isoDate: string | undefined,
  now: Date,
  days: number,
): boolean {
  if (!isoDate) return false
  const ts = new Date(isoDate).getTime()
  if (Number.isNaN(ts)) return false
  const diffMs = now.getTime() - ts
  return diffMs >= -86_400_000 && diffMs <= days * 86_400_000
}

export type LatestCourseState = {
  week: CourseWeekSummary
  publishedAt?: string
  isFresh: boolean
}

export function getLatestCourseState(now = new Date()): LatestCourseState {
  const week =
    COURSE_WEEK_SUMMARIES.find((item) => item.week === PUBLISHED_MAX_WEEK) ??
    COURSE_WEEK_SUMMARIES[0]
  const publishedAt = COURSE_WEEK_PUBLISHED_AT[week.week]
  const isFresh = publishedAt
    ? isWithinDays(publishedAt, now, FRESHNESS_WINDOW_DAYS)
    : false

  return { week, publishedAt, isFresh }
}

export function getUpcomingScheduledEvents(
  now = new Date(),
): ScheduledEventEntry[] {
  return events
    .filter(isScheduledEvent)
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))
}

export type FreshHighlight = {
  id: string
  badge: string
  category: string
  title: string
  meta?: string
  href: string
  cta: string
}

export function getHomepageFreshItems(now = new Date()): FreshHighlight[] {
  const items: FreshHighlight[] = []

  const courseState = getLatestCourseState(now)
  if (courseState.isFresh) {
    items.push({
      id: `course-w${courseState.week.week}`,
      badge: "Novo",
      category: "Tečaj",
      title: `Bitcoin Core Tečaj · Tjedan ${courseState.week.week}`,
      meta: `${courseState.week.shortLabel} · ${courseState.week.totalDurationLabel}`,
      href: BITCOIN_CORE_COURSE_URL,
      cta: "Otvori tečaj",
    })
  }

  const freshArticle = [...articleMetas]
    .filter((article) =>
      isWithinDays(article.date, now, FRESHNESS_WINDOW_DAYS),
    )
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime(),
    )[0]

  if (freshArticle) {
    items.push({
      id: `article-${freshArticle.slug}`,
      badge: "Novo",
      category: "Članak",
      title: freshArticle.title,
      meta: freshArticle.readingTimeMinutes
        ? `${freshArticle.readingTimeMinutes} min`
        : undefined,
      href: articleHref(freshArticle.slug),
      cta: "Čitaj",
    })
  }

  const upcoming = getUpcomingScheduledEvents(now)
  if (upcoming[1]) {
    items.push({
      id: `event-${upcoming[1].slug}`,
      badge: "Najava",
      category: "Susret",
      title: upcoming[1].title,
      meta: `${upcoming[1].city} · ${formatEventDate(upcoming[1])}`,
      href: eventHref(upcoming[1].slug),
      cta: "Detalji",
    })
  }

  return items.slice(0, 2)
}
