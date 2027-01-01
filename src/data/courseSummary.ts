export const PUBLISHED_MAX_WEEK = 1

export type CourseWeekSummary = {
  week: number
  shortLabel: string
  totalDurationLabel: string
}

export const COURSE_WEEK_SUMMARIES: readonly CourseWeekSummary[] = [
  {
    week: 1,
    shortLabel: "Temelji i arhitektura",
    totalDurationLabel: "9 video lekcija · 2 h 49 min",
  },
]

export const latestCourseWeekSummary: CourseWeekSummary =
  COURSE_WEEK_SUMMARIES.find((item) => item.week === PUBLISHED_MAX_WEEK) ??
  COURSE_WEEK_SUMMARIES[0]
