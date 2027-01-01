import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  HelpCircle,
  LayoutList,
  ListChecks,
  Lock,
  NotebookPen,
  Play,
  PlayCircle,
  RotateCcw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react"
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ChangeEvent,
  type KeyboardEvent,
} from "react"

import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { OptimizedImage } from "@/components/OptimizedImage"
import {
  AttackerRoiLab,
  Bip39AndBudgetLab,
  CoreDefenseAndRbfLab,
  type CourseLabId,
} from "@/components/course/CourseLabs"
import {
  CoursePictogram,
  CourseSystemXray,
  LessonArchitectureVisual,
} from "@/components/course/CourseVisuals"
import {
  AI_AUDIT_PROMPT_TEXT,
  COURSE_STORAGE_KEY,
  PUBLISHED_MAX_WEEK,
  cohortSchedule,
  courseLessons,
  courseWeeks,
  custodyTiers,
  equipmentChecklistItems,
  troubleshootingItems,
  type CourseLesson,
  type CoursePictogramTone,
  type CoursePictogramTopic,
  type LessonQuiz,
} from "@/data/bitcoinCoreCourse"
import { COMMUNITY_URL, LIVESTREAM_URL, SAFETY_URL } from "@/data/site"
import { usePageMeta } from "@/lib/usePageMeta"

type LastBookmark = {
  lessonId: string
  chapterTime: string
  chapterTitle: string
}

type CourseProgressState = {
  completedLessons: string[]
  watchedVideos: string[]
  reviewedSlides: string[]
  completedChapters: string[]
  completedActions: string[]
  completedLabs: CourseLabId[]
  completedEquipment: string[]
  completedMissions: number[]
  completedMissionSteps: string[]
  flaggedLessons: string[]
  lessonNotes: Record<string, string>
  lastBookmark: LastBookmark | null
  quizAnswers: Record<string, number>
}

const DEFAULT_PROGRESS: CourseProgressState = {
  completedLessons: [],
  watchedVideos: [],
  reviewedSlides: [],
  completedChapters: [],
  completedActions: [],
  completedLabs: [],
  completedEquipment: [],
  completedMissions: [],
  completedMissionSteps: [],
  flaggedLessons: [],
  lessonNotes: {},
  lastBookmark: null,
  quizAnswers: {},
}

const PUBLISHED_LABS: ReadonlyArray<{
  id: CourseLabId
  shortLabel: string
}> = [
  { id: "lab-roi", shortLabel: "1. ROI napadača" },
  { id: "lab-bip39-budget", shortLabel: "2. BIP39 & RTX 4090" },
  { id: "lab-core-defense", shortLabel: "3. Core random.cpp" },
]

const REF_BTC_PRICE_EUR = 90000
const MAX_IMPORT_BYTES = 1_048_576
const MAX_NOTE_CHARS = 10_000
const MAX_TOTAL_NOTE_CHARS = 100_000
const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"])

function chapterKey(lessonId: string, time: string) {
  return `${lessonId}@${time}`
}

function missionStepKey(week: number, stepIndex: number) {
  return `w${week}-s${stepIndex}`
}

// Strict drip filtering: ONLY published weeks (<= PUBLISHED_MAX_WEEK) are accessible!
const publishedWeeks = courseWeeks.filter((w) => w.week <= PUBLISHED_MAX_WEEK)
const lockedWeeks = courseWeeks.filter((w) => w.week > PUBLISHED_MAX_WEEK)
const publishedLessons = courseLessons.filter(
  (lesson) => lesson.week <= PUBLISHED_MAX_WEEK,
)

const publishedQuizzes: readonly LessonQuiz[] = publishedLessons.flatMap(
  (lesson) => lesson.quizzes ?? [],
)

const publishedActionIds: readonly string[] = publishedLessons.flatMap(
  (lesson) => (lesson.actionItems ?? []).map((item) => item.id),
)

const publishedChapterKeys: readonly string[] = publishedLessons.flatMap(
  (lesson) =>
    (lesson.chapters ?? []).map((chapter) =>
      chapterKey(lesson.id, chapter.time),
    ),
)

const publishedMissionStepKeys: readonly string[] = publishedWeeks.flatMap(
  (w) => w.missionSteps.map((_, idx) => missionStepKey(w.week, idx)),
)

const publishedWeekSet = new Set(publishedWeeks.map((w) => w.week))
const publishedLessonIdSet = new Set(publishedLessons.map((l) => l.id))
const publishedActionIdSet = new Set(publishedActionIds)
const publishedChapterKeySet = new Set(publishedChapterKeys)
const publishedMissionStepSet = new Set(publishedMissionStepKeys)
const publishedLabIdSet = new Set<string>(PUBLISHED_LABS.map((l) => l.id))
const equipmentIdSet = new Set(equipmentChecklistItems.map((e) => e.id))
const publishedQuizMap = new Map<string, number>(
  publishedQuizzes.map((q) => [q.id, q.options.length]),
)

const PROGRESS_CHANGE_EVENT = "dvadesetjedan:course-progress"
let cachedRawProgress: string | null = null
let cachedParsedProgress: CourseProgressState = DEFAULT_PROGRESS
let lastStorageError: string | null = null

function getStorageErrorSnapshot(): string | null {
  return lastStorageError
}

function getServerStorageErrorSnapshot(): string | null {
  return null
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function hasForbiddenKeys(value: unknown, depth = 0): boolean {
  if (depth > 8 || !value || typeof value !== "object") return false
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item, depth + 1))
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) return true
    if (
      hasForbiddenKeys(
        (value as Record<string, unknown>)[key],
        depth + 1,
      )
    ) {
      return true
    }
  }
  return false
}

function readAllowedStringArray(
  value: unknown,
  allowed: Set<string>,
  strict: boolean,
): string[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value)) return strict ? null : []
  const result: string[] = []
  for (const item of value) {
    if (typeof item !== "string" || !allowed.has(item)) {
      if (strict) return null
      continue
    }
    if (!result.includes(item)) result.push(item)
  }
  return result
}

function readAllowedNumberArray(
  value: unknown,
  allowed: Set<number>,
  strict: boolean,
): number[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value)) return strict ? null : []
  const result: number[] = []
  for (const item of value) {
    if (
      typeof item !== "number" ||
      !Number.isInteger(item) ||
      !allowed.has(item)
    ) {
      if (strict) return null
      continue
    }
    if (!result.includes(item)) result.push(item)
  }
  return result
}

const ALLOWED_PROGRESS_KEYS = new Set([
  "completedLessons",
  "watchedVideos",
  "reviewedSlides",
  "completedChapters",
  "completedActions",
  "completedLabs",
  "completedEquipment",
  "completedMissions",
  "completedMissionSteps",
  "flaggedLessons",
  "lessonNotes",
  "lastBookmark",
  "quizAnswers",
  // Legacy key tolerated only on non-strict localStorage read (stripped immediately).
  "btcSavingsEur",
])

function normalizeProgress(
  raw: unknown,
  options: { strict?: boolean } = {},
): CourseProgressState | null {
  const strict = Boolean(options.strict)
  if (!isPlainObject(raw) || hasForbiddenKeys(raw)) return null
  if (strict) {
    for (const key of Object.keys(raw)) {
      if (key === "btcSavingsEur" || !ALLOWED_PROGRESS_KEYS.has(key)) {
        return null
      }
    }
  }
  if (
    !Array.isArray(raw.completedLessons) &&
    !Array.isArray(raw.watchedVideos)
  ) {
    return null
  }

  const completedLessons = readAllowedStringArray(
    raw.completedLessons,
    publishedLessonIdSet,
    strict,
  )
  const watchedRaw = readAllowedStringArray(
    raw.watchedVideos,
    publishedLessonIdSet,
    strict,
  )
  const reviewedSlides = readAllowedStringArray(
    raw.reviewedSlides,
    publishedLessonIdSet,
    strict,
  )
  const completedChapters = readAllowedStringArray(
    raw.completedChapters,
    publishedChapterKeySet,
    strict,
  )
  const completedActions = readAllowedStringArray(
    raw.completedActions,
    publishedActionIdSet,
    strict,
  )
  const completedLabs = readAllowedStringArray(
    raw.completedLabs,
    publishedLabIdSet,
    strict,
  ) as CourseLabId[] | null
  const completedEquipment = readAllowedStringArray(
    raw.completedEquipment,
    equipmentIdSet,
    strict,
  )
  const completedMissions = readAllowedNumberArray(
    raw.completedMissions,
    publishedWeekSet,
    strict,
  )
  const completedMissionSteps = readAllowedStringArray(
    raw.completedMissionSteps,
    publishedMissionStepSet,
    strict,
  )
  const flaggedLessons = readAllowedStringArray(
    raw.flaggedLessons,
    publishedLessonIdSet,
    strict,
  )

  if (
    !completedLessons ||
    !watchedRaw ||
    !reviewedSlides ||
    !completedChapters ||
    !completedActions ||
    !completedLabs ||
    !completedEquipment ||
    !completedMissions ||
    !completedMissionSteps ||
    !flaggedLessons
  ) {
    return null
  }

  const watchedVideos = Array.from(new Set([...watchedRaw, ...completedLessons]))

  const lessonNotes: Record<string, string> = {}
  if (raw.lessonNotes !== undefined) {
    if (!isPlainObject(raw.lessonNotes)) {
      if (strict) return null
    } else {
      let totalChars = 0
      for (const [k, v] of Object.entries(raw.lessonNotes)) {
        if (!publishedLessonIdSet.has(k) || typeof v !== "string") {
          if (strict) return null
          continue
        }
        if (v.length > MAX_NOTE_CHARS || totalChars + v.length > MAX_TOTAL_NOTE_CHARS) {
          if (strict) return null
          const remaining = MAX_TOTAL_NOTE_CHARS - totalChars
          if (remaining > 0) {
            const clipped = v.slice(0, Math.min(MAX_NOTE_CHARS, remaining))
            lessonNotes[k] = clipped
            totalChars += clipped.length
          }
          continue
        }
        lessonNotes[k] = v
        totalChars += v.length
      }
    }
  }

  const quizAnswers: Record<string, number> = {}
  if (raw.quizAnswers !== undefined) {
    if (!isPlainObject(raw.quizAnswers)) {
      if (strict) return null
    } else {
      for (const [k, v] of Object.entries(raw.quizAnswers)) {
        const optionCount = publishedQuizMap.get(k)
        if (
          optionCount === undefined ||
          typeof v !== "number" ||
          !Number.isInteger(v) ||
          v < 0 ||
          v >= optionCount
        ) {
          if (strict) return null
          continue
        }
        quizAnswers[k] = v
      }
    }
  }

  let lastBookmark: LastBookmark | null = null
  if (raw.lastBookmark !== undefined && raw.lastBookmark !== null) {
    if (!isPlainObject(raw.lastBookmark)) {
      if (strict) return null
    } else {
      const { lessonId, chapterTime, chapterTitle } = raw.lastBookmark
      if (
        typeof lessonId === "string" &&
        publishedLessonIdSet.has(lessonId) &&
        typeof chapterTime === "string" &&
        /^\d{1,2}:[0-5]\d(?::[0-5]\d)?$/.test(chapterTime) &&
        typeof chapterTitle === "string" &&
        chapterTitle.length <= 240
      ) {
        lastBookmark = { lessonId, chapterTime, chapterTitle }
      } else if (strict) {
        return null
      }
    }
  }

  return {
    completedLessons,
    watchedVideos,
    reviewedSlides,
    completedChapters,
    completedActions,
    completedLabs,
    completedEquipment,
    completedMissions,
    completedMissionSteps,
    flaggedLessons,
    lessonNotes,
    lastBookmark,
    quizAnswers,
  }
}

function readProgressSnapshot(): CourseProgressState {
  if (typeof window === "undefined") return DEFAULT_PROGRESS
  try {
    const raw = window.localStorage.getItem(COURSE_STORAGE_KEY)
    if (raw === cachedRawProgress) return cachedParsedProgress
    if (!raw) {
      cachedRawProgress = raw
      cachedParsedProgress = DEFAULT_PROGRESS
      return cachedParsedProgress
    }
    const parsed: unknown = JSON.parse(raw)
    const normalized = normalizeProgress(parsed, { strict: false }) ?? DEFAULT_PROGRESS
    cachedRawProgress = raw
    cachedParsedProgress = normalized
    return cachedParsedProgress
  } catch {
    return DEFAULT_PROGRESS
  }
}

function getServerProgressSnapshot(): CourseProgressState {
  return DEFAULT_PROGRESS
}

function subscribeProgress(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === COURSE_STORAGE_KEY) callback()
  }
  const onLocal = () => callback()
  window.addEventListener("storage", onStorage)
  window.addEventListener(PROGRESS_CHANGE_EVENT, onLocal)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(PROGRESS_CHANGE_EVENT, onLocal)
  }
}

function writeProgress(
  updater:
    | CourseProgressState
    | ((prev: CourseProgressState) => CourseProgressState),
): boolean {
  const current = readProgressSnapshot()
  const next = typeof updater === "function" ? updater(current) : updater
  const serialized = JSON.stringify(next)
  if (typeof window === "undefined") return false
  try {
    window.localStorage.setItem(COURSE_STORAGE_KEY, serialized)
    cachedRawProgress = serialized
    cachedParsedProgress = next
    lastStorageError = null
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
    return true
  } catch {
    lastStorageError =
      "Preglednik nije dopustio spremanje napretka (localStorage je pun ili blokiran)."
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
    return false
  }
}

function youtubeVideoId(url: string) {
  const match = url.match(/(?:live\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  return match ? match[1] : null
}

function parseDurationSeconds(time: string) {
  if (!/^\d+:\d{2}(?::\d{2})?$/.test(time.trim())) return 0
  return time
    .trim()
    .split(":")
    .reduce((total, part) => total * 60 + Number(part), 0)
}

function formatDurationHuman(totalSeconds: number) {
  const clamped = Math.max(0, Math.round(totalSeconds))
  const totalMinutes = Math.round(clamped / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes} min`
  if (minutes === 0) return `${hours} h`
  return `${hours} h ${minutes} min`
}

function chapterUrl(url: string, time: string) {
  const seconds = parseDurationSeconds(time)
  const target = new URL(url)
  target.searchParams.set("t", `${seconds}s`)
  return target.href
}

function markdownCodeFence(text: string): string {
  const matches = text.match(/`+/g) ?? []
  const maxRun = matches.reduce((max, run) => Math.max(max, run.length), 0)
  return "`".repeat(Math.max(3, maxRun + 1))
}

function chapterGroupPictogram(title: string): {
  topic: CoursePictogramTopic
  tone: CoursePictogramTone
} {
  if (title.startsWith("I.")) {
    return { topic: "laptop-vault", tone: "amber" }
  }
  if (title.startsWith("II.")) {
    return { topic: "radar-target", tone: "alert" }
  }
  return { topic: "terminal-linux", tone: "teal" }
}

function toggleInArray<T>(items: readonly T[], target: T): T[] {
  return items.includes(target)
    ? items.filter((item) => item !== target)
    : [...items, target]
}

export function BitcoinCoreCoursePage() {
  usePageMeta(
    "Bitcoin Core Tečaj | DvadesetJedan",
    "Besplatni interaktivni tečaj samostalnog skrbništva nad Bitcoinom: generički hardver, Linux, Bitcoin Core, KeePassXC, GPG i PSBT na DvadesetJedan.",
  )

  const progress = useSyncExternalStore(
    subscribeProgress,
    readProgressSnapshot,
    getServerProgressSnapshot,
  )
  const storageError = useSyncExternalStore(
    subscribeProgress,
    getStorageErrorSnapshot,
    getServerStorageErrorSnapshot,
  )
  const setProgress = writeProgress

  // Volatile budget slider value — intentionally never persisted to localStorage.
  const [btcSavingsEur, setBtcSavingsEur] = useState(18000)

  // Strip legacy btcSavingsEur from localStorage on mount so old financial values do not linger.
  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const raw = window.localStorage.getItem(COURSE_STORAGE_KEY)
      if (!raw) return
      const parsed: unknown = JSON.parse(raw)
      if (
        isPlainObject(parsed) &&
        Object.prototype.hasOwnProperty.call(parsed, "btcSavingsEur")
      ) {
        const cleaned =
          normalizeProgress(parsed, { strict: false }) ?? DEFAULT_PROGRESS
        const serialized = JSON.stringify(cleaned)
        window.localStorage.setItem(COURSE_STORAGE_KEY, serialized)
        cachedRawProgress = serialized
        cachedParsedProgress = cleaned
        lastStorageError = null
        window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
      }
    } catch {
      lastStorageError =
        "Nije moguće ukloniti stari spremljeni iznos iz preglednika (localStorage je nedostupan)."
      window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT))
    }
  }, [])

  const [activeWeek, setActiveWeek] = useState(1)
  const [activeLessonId, setActiveLessonId] = useState<string>("1.1")
  const [viewMode, setViewMode] = useState<"step" | "all">("step")
  const [sidebarFilter, setSidebarFilter] = useState<
    "all" | "remaining" | "flagged"
  >("all")
  const [playingVideo, setPlayingVideo] = useState<{
    lessonId: string
    startSeconds: number
    nonce: number
  } | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [copiedChaptersId, setCopiedChaptersId] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [includeNotesInExport, setIncludeNotesInExport] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingImport, setPendingImport] = useState<CourseProgressState | null>(
    null,
  )
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const activeReaderRef = useRef<FileReader | null>(null)
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  // Q&A Question Builder (strictly published lessons)
  const [qaLessonId, setQaLessonId] = useState("1.4C")
  const [qaMinute, setQaMinute] = useState("08:15")
  const [qaText, setQaText] = useState("")
  const [copiedQa, setCopiedQa] = useState(false)

  // Per-lesson 4-phase status calculation (Video · PDF Slajdovi · Praktični koraci · Kviz)
  const lessonPhaseStatusMap = useMemo(() => {
    const map = new Map<
      string,
      {
        videoDone: boolean
        slidesDone: boolean
        actionsDone: boolean
        quizDone: boolean
        doneActionsCount: number
        totalActionsCount: number
        passedQuizCount: number
        totalQuizCount: number
        doneChaptersCount: number
        totalChaptersCount: number
        phasesCompleted: number
        isFullyComplete: boolean
        isFlagged: boolean
        hasNote: boolean
      }
    >()

    for (const lesson of publishedLessons) {
      const explicitLessonDone = progress.completedLessons.includes(lesson.id)
      const videoDone =
        explicitLessonDone || progress.watchedVideos.includes(lesson.id)
      const slidesDone =
        explicitLessonDone || progress.reviewedSlides.includes(lesson.id)

      const actions = lesson.actionItems ?? []
      const doneActionsCount = actions.filter((a) =>
        progress.completedActions.includes(a.id),
      ).length
      const actionsDone =
        actions.length > 0
          ? doneActionsCount === actions.length
          : explicitLessonDone

      const quizzes = lesson.quizzes ?? []
      const passedQuizInLesson = quizzes.filter(
        (q) => progress.quizAnswers[q.id] === q.correctIndex,
      ).length
      const quizDone =
        quizzes.length > 0 && passedQuizInLesson === quizzes.length

      const chapters = lesson.chapters ?? []
      const doneChaptersCount = chapters.filter((ch) =>
        progress.completedChapters.includes(chapterKey(lesson.id, ch.time)),
      ).length

      const phasesCompleted =
        Number(videoDone) +
        Number(slidesDone) +
        Number(actionsDone) +
        Number(quizDone)

      const isFullyComplete =
        explicitLessonDone ||
        (videoDone && slidesDone && actionsDone && quizDone)

      map.set(lesson.id, {
        videoDone,
        slidesDone,
        actionsDone,
        quizDone,
        doneActionsCount,
        totalActionsCount: actions.length,
        passedQuizCount: passedQuizInLesson,
        totalQuizCount: quizzes.length,
        doneChaptersCount,
        totalChaptersCount: chapters.length,
        phasesCompleted,
        isFullyComplete,
        isFlagged: progress.flaggedLessons.includes(lesson.id),
        hasNote: Boolean(progress.lessonNotes[lesson.id]?.trim()),
      })
    }
    return map
  }, [
    progress.completedActions,
    progress.completedChapters,
    progress.completedLessons,
    progress.flaggedLessons,
    progress.lessonNotes,
    progress.quizAnswers,
    progress.reviewedSlides,
    progress.watchedVideos,
  ])

  const totalLessons = publishedLessons.length
  const totalActions = publishedActionIds.length
  const totalQuizzes = publishedQuizzes.length
  const totalEquipment = equipmentChecklistItems.length
  const totalLabs = PUBLISHED_LABS.length
  const totalChapters = publishedChapterKeys.length
  const totalMissionSteps = publishedMissionStepKeys.length

  const watchedVideosCount = useMemo(
    () =>
      publishedLessons.filter(
        (l) => lessonPhaseStatusMap.get(l.id)?.videoDone ?? false,
      ).length,
    [lessonPhaseStatusMap],
  )

  const reviewedSlidesCount = useMemo(
    () =>
      publishedLessons.filter(
        (l) => lessonPhaseStatusMap.get(l.id)?.slidesDone ?? false,
      ).length,
    [lessonPhaseStatusMap],
  )

  const completedLessonsCount = useMemo(
    () =>
      publishedLessons.filter(
        (l) => lessonPhaseStatusMap.get(l.id)?.isFullyComplete ?? false,
      ).length,
    [lessonPhaseStatusMap],
  )

  const flaggedLessonsCount = useMemo(
    () =>
      progress.flaggedLessons.filter((id) => publishedLessonIdSet.has(id))
        .length,
    [progress.flaggedLessons],
  )

  const notesCount = useMemo(
    () =>
      Object.entries(progress.lessonNotes).filter(
        ([id, text]) => publishedLessonIdSet.has(id) && text.trim().length > 0,
      ).length,
    [progress.lessonNotes],
  )

  const completedActionsCount = useMemo(
    () =>
      progress.completedActions.filter((id) => publishedActionIdSet.has(id))
        .length,
    [progress.completedActions],
  )

  const completedChaptersCount = useMemo(
    () =>
      progress.completedChapters.filter((key) => publishedChapterKeySet.has(key))
        .length,
    [progress.completedChapters],
  )

  const completedLabsCount = progress.completedLabs.length
  const completedEquipmentCount = progress.completedEquipment.length

  const completedMissionStepsCount = useMemo(() => {
    // If legacy completedMissions has week 1, count all its steps as done
    if (progress.completedMissions.includes(1)) return totalMissionSteps
    return progress.completedMissionSteps.filter((k) =>
      publishedMissionStepSet.has(k),
    ).length
  }, [
    progress.completedMissionSteps,
    progress.completedMissions,
    totalMissionSteps,
  ])

  const passedQuizCount = useMemo(
    () =>
      publishedQuizzes.filter(
        (quiz) => progress.quizAnswers[quiz.id] === quiz.correctIndex,
      ).length,
    [progress.quizAnswers],
  )

  // Exact video duration tracking (in seconds)
  const totalVideoSeconds = useMemo(
    () =>
      publishedLessons.reduce(
        (sum, lesson) => sum + parseDurationSeconds(lesson.duration),
        0,
      ),
    [],
  )

  const watchedVideoSeconds = useMemo(
    () =>
      publishedLessons.reduce((sum, lesson) => {
        const watched = lessonPhaseStatusMap.get(lesson.id)?.videoDone ?? false
        return watched ? sum + parseDurationSeconds(lesson.duration) : sum
      }, 0),
    [lessonPhaseStatusMap],
  )

  const remainingVideoSeconds = Math.max(
    0,
    totalVideoSeconds - watchedVideoSeconds,
  )

  // Transparent total checkpoints (no XP, pure concrete study items)
  const totalCheckpoints =
    totalLessons + // 9 videos
    totalLessons + // 9 PDF slide decks
    totalActions + // 19 lesson action steps
    totalLabs + // 3 interactive labs
    totalQuizzes + // 18 comprehension questions
    totalEquipment + // 5 equipment items
    totalMissionSteps // 3 weekly summary steps

  const doneCheckpoints =
    watchedVideosCount +
    reviewedSlidesCount +
    completedActionsCount +
    completedLabsCount +
    passedQuizCount +
    completedEquipmentCount +
    completedMissionStepsCount

  const overallPercent = Math.min(
    100,
    Math.round((doneCheckpoints / Math.max(totalCheckpoints, 1)) * 100),
  )

  const nextIncompleteLesson = useMemo(
    () =>
      publishedLessons.find(
        (lesson) => !(lessonPhaseStatusMap.get(lesson.id)?.isFullyComplete),
      ) ?? null,
    [lessonPhaseStatusMap],
  )

  const safeActiveWeek =
    activeWeek <= PUBLISHED_MAX_WEEK ? activeWeek : PUBLISHED_MAX_WEEK

  const currentWeekData =
    publishedWeeks.find((entry) => entry.week === safeActiveWeek) ??
    publishedWeeks[0]

  const weekLessons = useMemo(
    () => publishedLessons.filter((lesson) => lesson.week === safeActiveWeek),
    [safeActiveWeek],
  )

  const filteredWeekLessons = useMemo(() => {
    if (sidebarFilter === "remaining") {
      return weekLessons.filter(
        (l) => !(lessonPhaseStatusMap.get(l.id)?.isFullyComplete),
      )
    }
    if (sidebarFilter === "flagged") {
      return weekLessons.filter(
        (l) => lessonPhaseStatusMap.get(l.id)?.isFlagged,
      )
    }
    return weekLessons
  }, [lessonPhaseStatusMap, sidebarFilter, weekLessons])

  const chapterGroups = useMemo(() => {
    const groups: Array<{ title: string; lessons: CourseLesson[] }> = []
    for (const lesson of filteredWeekLessons) {
      const groupTitle = lesson.chapterGroup ?? `Tjedan ${lesson.week}`
      const existing = groups.find((g) => g.title === groupTitle)
      if (existing) {
        existing.lessons.push(lesson)
      } else {
        groups.push({ title: groupTitle, lessons: [lesson] })
      }
    }
    return groups
  }, [filteredWeekLessons])

  const activeLesson = useMemo(
    () =>
      weekLessons.find((lesson) => lesson.id === activeLessonId) ??
      weekLessons[0],
    [activeLessonId, weekLessons],
  )

  const displayedLessons = viewMode === "step" ? [activeLesson] : weekLessons

  const maxHardwareBudgetEur = Math.round(btcSavingsEur / 60)
  const approxBits = Math.round(
    (btcSavingsEur / REF_BTC_PRICE_EUR) * 1_000_000,
  )

  // Granular toggle handlers
  const toggleVideoWatched = (lessonId: string) => {
    setProgress((prev) => {
      const currentlyWatched =
        prev.watchedVideos.includes(lessonId) ||
        prev.completedLessons.includes(lessonId)
      const nextWatched = currentlyWatched
        ? prev.watchedVideos.filter((id) => id !== lessonId)
        : Array.from(new Set([...prev.watchedVideos, lessonId]))
      const nextCompleted = currentlyWatched
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : prev.completedLessons
      return {
        ...prev,
        watchedVideos: nextWatched,
        completedLessons: nextCompleted,
      }
    })
  }

  const toggleSlidesReviewed = (lessonId: string, forceTrue = false) => {
    setProgress((prev) => {
      const currentlyReviewed =
        prev.reviewedSlides.includes(lessonId) ||
        prev.completedLessons.includes(lessonId)
      if (forceTrue && currentlyReviewed) return prev
      const shouldBeTrue = forceTrue ? true : !currentlyReviewed
      const nextSlides = shouldBeTrue
        ? Array.from(new Set([...prev.reviewedSlides, lessonId]))
        : prev.reviewedSlides.filter((id) => id !== lessonId)
      const nextCompleted = shouldBeTrue
        ? prev.completedLessons
        : prev.completedLessons.filter((id) => id !== lessonId)
      return {
        ...prev,
        reviewedSlides: nextSlides,
        completedLessons: nextCompleted,
      }
    })
  }

  const toggleAllLessonActions = (lesson: CourseLesson) => {
    const actionIds = (lesson.actionItems ?? []).map((a) => a.id)
    if (!actionIds.length) return
    setProgress((prev) => {
      const allDone = actionIds.every((id) =>
        prev.completedActions.includes(id),
      )
      const nextActions = allDone
        ? prev.completedActions.filter((id) => !actionIds.includes(id))
        : Array.from(new Set([...prev.completedActions, ...actionIds]))
      const nextCompleted = allDone
        ? prev.completedLessons.filter((id) => id !== lesson.id)
        : prev.completedLessons
      return {
        ...prev,
        completedActions: nextActions,
        completedLessons: nextCompleted,
      }
    })
  }

  const toggleWholeLesson = (lesson: CourseLesson) => {
    const status = lessonPhaseStatusMap.get(lesson.id)
    const actionIds = (lesson.actionItems ?? []).map((a) => a.id)
    const chapterIds = (lesson.chapters ?? []).map((ch) =>
      chapterKey(lesson.id, ch.time),
    )

    setProgress((prev) => {
      if (status?.isFullyComplete) {
        return {
          ...prev,
          completedLessons: prev.completedLessons.filter(
            (id) => id !== lesson.id,
          ),
          watchedVideos: prev.watchedVideos.filter((id) => id !== lesson.id),
          reviewedSlides: prev.reviewedSlides.filter((id) => id !== lesson.id),
          completedActions: prev.completedActions.filter(
            (id) => !actionIds.includes(id),
          ),
        }
      }
      return {
        ...prev,
        completedLessons: Array.from(
          new Set([...prev.completedLessons, lesson.id]),
        ),
        watchedVideos: Array.from(new Set([...prev.watchedVideos, lesson.id])),
        reviewedSlides: Array.from(
          new Set([...prev.reviewedSlides, lesson.id]),
        ),
        completedActions: Array.from(
          new Set([...prev.completedActions, ...actionIds]),
        ),
        completedChapters: Array.from(
          new Set([...prev.completedChapters, ...chapterIds]),
        ),
      }
    })
  }

  const toggleFlagLesson = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      flaggedLessons: toggleInArray(prev.flaggedLessons, lessonId),
    }))
  }

  const toggleChapterDone = (lesson: CourseLesson, time: string) => {
    const key = chapterKey(lesson.id, time)
    const allKeysForLesson = (lesson.chapters ?? []).map((ch) =>
      chapterKey(lesson.id, ch.time),
    )
    setProgress((prev) => {
      const nextChapters = toggleInArray(prev.completedChapters, key)
      const allLessonChaptersDone =
        allKeysForLesson.length > 0 &&
        allKeysForLesson.every((k) => nextChapters.includes(k))
      return {
        ...prev,
        completedChapters: nextChapters,
        watchedVideos: allLessonChaptersDone
          ? Array.from(new Set([...prev.watchedVideos, lesson.id]))
          : prev.watchedVideos,
      }
    })
  }

  const toggleAllChaptersInLesson = (lesson: CourseLesson) => {
    const keys = (lesson.chapters ?? []).map((ch) =>
      chapterKey(lesson.id, ch.time),
    )
    if (!keys.length) return
    setProgress((prev) => {
      const allDone = keys.every((k) => prev.completedChapters.includes(k))
      return {
        ...prev,
        completedChapters: allDone
          ? prev.completedChapters.filter((k) => !keys.includes(k))
          : Array.from(new Set([...prev.completedChapters, ...keys])),
        watchedVideos: !allDone
          ? Array.from(new Set([...prev.watchedVideos, lesson.id]))
          : prev.watchedVideos,
      }
    })
  }

  const toggleActionItem = (actionId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedActions: toggleInArray(prev.completedActions, actionId),
    }))
  }

  const toggleLabComplete = (labId: CourseLabId) => {
    setProgress((prev) => ({
      ...prev,
      completedLabs: toggleInArray(prev.completedLabs, labId),
    }))
  }

  const toggleEquipmentItem = (equipmentId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedEquipment: toggleInArray(prev.completedEquipment, equipmentId),
    }))
  }

  const toggleMissionStep = (weekNumber: number, stepIndex: number) => {
    const weekObj = publishedWeeks.find((w) => w.week === weekNumber)
    if (!weekObj) return
    const allStepKeys = weekObj.missionSteps.map((_, idx) =>
      missionStepKey(weekNumber, idx),
    )
    const targetKey = missionStepKey(weekNumber, stepIndex)

    setProgress((prev) => {
      const baseSteps = prev.completedMissions.includes(weekNumber)
        ? Array.from(new Set([...prev.completedMissionSteps, ...allStepKeys]))
        : prev.completedMissionSteps
      const nextSteps = toggleInArray(baseSteps, targetKey)
      const allChecked = allStepKeys.every((k) => nextSteps.includes(k))
      return {
        ...prev,
        completedMissionSteps: nextSteps,
        completedMissions: allChecked
          ? Array.from(new Set([...prev.completedMissions, weekNumber]))
          : prev.completedMissions.filter((w) => w !== weekNumber),
      }
    })
  }

  const toggleWholeMission = (weekNumber: number) => {
    const weekObj = publishedWeeks.find((w) => w.week === weekNumber)
    if (!weekObj) return
    const allStepKeys = weekObj.missionSteps.map((_, idx) =>
      missionStepKey(weekNumber, idx),
    )
    setProgress((prev) => {
      const allDone =
        prev.completedMissions.includes(weekNumber) ||
        allStepKeys.every((k) => prev.completedMissionSteps.includes(k))
      return {
        ...prev,
        completedMissions: allDone
          ? prev.completedMissions.filter((w) => w !== weekNumber)
          : Array.from(new Set([...prev.completedMissions, weekNumber])),
        completedMissionSteps: allDone
          ? prev.completedMissionSteps.filter((k) => !allStepKeys.includes(k))
          : Array.from(new Set([...prev.completedMissionSteps, ...allStepKeys])),
      }
    })
  }

  const updateLessonNote = (lessonId: string, noteText: string) => {
    setProgress((prev) => ({
      ...prev,
      lessonNotes: {
        ...prev.lessonNotes,
        [lessonId]: noteText,
      },
    }))
  }

  const handleSelectQuiz = (quizId: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [quizId]: optionIndex,
      },
    }))
  }

  const resetLessonQuizzes = (lesson: CourseLesson) => {
    const ids = (lesson.quizzes ?? []).map((q) => q.id)
    if (!ids.length) return
    setProgress((prev) => {
      const nextAnswers = { ...prev.quizAnswers }
      for (const id of ids) {
        delete nextAnswers[id]
      }
      return {
        ...prev,
        quizAnswers: nextAnswers,
      }
    })
  }

  const selectLessonById = (lessonId: string) => {
    const target = publishedLessons.find((l) => l.id === lessonId)
    if (!target) return
    setActiveWeek(target.week)
    setActiveLessonId(target.id)
    setViewMode("step")
    document
      .getElementById("aktivna-lekcija")
      ?.scrollIntoView({ behavior: "smooth" })
  }

  const playLessonVideo = (
    lessonId: string,
    startSeconds = 0,
    bookmark?: { chapterTime: string; chapterTitle: string },
  ) => {
    setPlayingVideo((prev) => ({
      lessonId,
      startSeconds,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
    if (bookmark) {
      setProgress((prev) => ({
        ...prev,
        lastBookmark: {
          lessonId,
          chapterTime: bookmark.chapterTime,
          chapterTitle: bookmark.chapterTitle,
        },
      }))
    }
    window.requestAnimationFrame(() => {
      document
        .getElementById(`video-stage-${lessonId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    })
  }

  const resumeFromLastBookmark = () => {
    if (progress.lastBookmark) {
      const { lessonId, chapterTime, chapterTitle } = progress.lastBookmark
      const target = publishedLessons.find((l) => l.id === lessonId)
      if (target) {
        setActiveWeek(target.week)
        setActiveLessonId(target.id)
        setViewMode("step")
        window.setTimeout(() => {
          playLessonVideo(lessonId, parseDurationSeconds(chapterTime), {
            chapterTime,
            chapterTitle,
          })
        }, 60)
        return
      }
    }
    selectLessonById(nextIncompleteLesson?.id ?? "1.1")
  }

  const handleQaLessonChange = (lessonId: string, nextText?: string) => {
    setQaLessonId(lessonId)
    if (
      progress.lastBookmark &&
      progress.lastBookmark.lessonId === lessonId &&
      progress.lastBookmark.chapterTime
    ) {
      const bm = progress.lastBookmark.chapterTime.trim()
      const parts = bm.split(":")
      setQaMinute(
        parts.length === 2
          ? `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`
          : bm,
      )
    } else {
      setQaMinute("00:00")
    }
    setQaText(nextText ?? "")
    setCopiedQa(false)
  }

  const sendNoteToQaBuilder = (lessonId: string) => {
    const note = progress.lessonNotes[lessonId]?.trim() ?? ""
    handleQaLessonChange(lessonId, note)
    document.getElementById("qa-seminar")?.scrollIntoView({ behavior: "smooth" })
  }

  const handleExportProgress = () => {
    const payload: CourseProgressState = includeNotesInExport
      ? progress
      : { ...progress, lessonNotes: {} }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "dvadesetjedan-bitcoin-core-napredak.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleExportStudyJournalMarkdown = () => {
    const now = new Date()
    const dd = String(now.getDate()).padStart(2, "0")
    const mm = String(now.getMonth() + 1).padStart(2, "0")
    const yyyy = now.getFullYear()
    const formattedDate = `${dd}.${mm}.${yyyy}.`

    const lines: string[] = [
      `# DvadesetJedan — Dnevnik učenja (Bitcoin Core Tečaj)`,
      ``,
      `- Datum izvoza: ${formattedDate}`,
      `- Ukupni napredak Tjedna 1: ${doneCheckpoints}/${totalCheckpoints} stavki (${overallPercent}%)`,
      `- Pogledano video materijala: ${formatDurationHuman(watchedVideoSeconds)} od ${formatDurationHuman(totalVideoSeconds)} (preostalo ${formatDurationHuman(remainingVideoSeconds)})`,
      `- Provjera razumijevanja: ${passedQuizCount}/${totalQuizzes} točnih odgovora`,
      `- Isprobani simulatori: ${completedLabsCount}/${totalLabs}`,
      `- Spremnost opreme: ${completedEquipmentCount}/${totalEquipment}`,
      `- Osobne bilješke uključene: ${includeNotesInExport ? "Da (nešifriran tekst)" : "Ne"}`,
      ``,
      `## Pregled po lekcijama (Tjedan 1)`,
      ``,
    ]

    for (const lesson of publishedLessons) {
      const st = lessonPhaseStatusMap.get(lesson.id)
      const check = st?.isFullyComplete ? "x" : " "
      const flagText = st?.isFlagged ? " · [OZNAČENO ZA PONAVLJANJE]" : ""
      lines.push(
        `- [${check}] **Lekcija ${lesson.id} — ${lesson.title}** (${lesson.duration})${flagText}`,
      )
      lines.push(
        `  - Video: ${st?.videoDone ? "Pogledan ✓" : "Nije označen"} | PDF slajdovi: ${st?.slidesDone ? "Pregledani ✓" : "Nisu označeni"} | Koraci: ${st?.doneActionsCount ?? 0}/${st?.totalActionsCount ?? 0} | Poglavlja: ${st?.doneChaptersCount ?? 0}/${st?.totalChaptersCount ?? 0} | Kviz: ${st?.passedQuizCount ?? 0}/${st?.totalQuizCount ?? 0}`,
      )
      if (includeNotesInExport) {
        const note = progress.lessonNotes[lesson.id]?.trim()
        if (note) {
          const fence = markdownCodeFence(note)
          lines.push(``, `  Bilješka:`, ``, `${fence}text`, note, fence, ``)
        }
      }
    }

    lines.push(``, `## Checklista opreme sustava`, ``)
    for (const eq of equipmentChecklistItems) {
      const done = progress.completedEquipment.includes(eq.id)
      lines.push(`- [${done ? "x" : " "}] ${eq.category}: ${eq.title}`)
    }

    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "dvadesetjedan-dnevnik-ucenja-tjedan-1.md"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportProgress = (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null)
    setPendingImport(null)
    setConfirmReset(false)
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) {
      setImportError("Datoteka je prevelika (najviše 1 MiB).")
      return
    }
    activeReaderRef.current?.abort()
    const reader = new FileReader()
    activeReaderRef.current = reader
    reader.onload = () => {
      if (activeReaderRef.current !== reader) return
      activeReaderRef.current = null
      try {
        const parsed: unknown = JSON.parse(String(reader.result ?? ""))
        const normalized = normalizeProgress(parsed, { strict: true })
        if (!normalized) {
          setImportError(
            "Datoteka ne odgovara važećem formatu ili sadrži nepoznate ID-jeve.",
          )
          return
        }
        if (doneCheckpoints > 0 || notesCount > 0) {
          setPendingImport(normalized)
        } else {
          setProgress(normalized)
        }
      } catch {
        setImportError("Neuspješno čitanje JSON datoteke.")
      }
    }
    reader.onerror = () => {
      if (activeReaderRef.current === reader) activeReaderRef.current = null
      setImportError("Neuspješno čitanje JSON datoteke.")
    }
    reader.onabort = () => {
      if (activeReaderRef.current === reader) activeReaderRef.current = null
    }
    reader.readAsText(file)
  }

  const handleConfirmReset = () => {
    activeReaderRef.current?.abort()
    activeReaderRef.current = null
    setPendingImport(null)
    setImportError(null)
    setConfirmReset(false)
    setProgress(DEFAULT_PROGRESS)
  }

  const handleConfirmImport = () => {
    if (!pendingImport) return
    const next = pendingImport
    setPendingImport(null)
    setImportError(null)
    setProgress(next)
  }

  const handleCopyAuditPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_AUDIT_PROMPT_TEXT)
      setCopiedPrompt(true)
      window.setTimeout(() => setCopiedPrompt(false), 2500)
    } catch {
      setCopiedPrompt(false)
    }
  }

  const handleCopyYoutubeChapters = async (lesson: CourseLesson) => {
    if (!lesson.chapters?.length) return
    const formatted = lesson.chapters
      .map((ch) => `${ch.time} ${ch.title}`)
      .join("\n")
    try {
      await navigator.clipboard.writeText(formatted)
      setCopiedChaptersId(lesson.id)
      window.setTimeout(() => setCopiedChaptersId(null), 2500)
    } catch {
      setCopiedChaptersId(null)
    }
  }

  const selectedQaLesson =
    publishedLessons.find((l) => l.id === qaLessonId) ?? publishedLessons[0]
  const qaDurationSeconds = selectedQaLesson
    ? parseDurationSeconds(selectedQaLesson.duration)
    : 0
  const qaMinuteTrimmed = qaMinute.trim()
  const qaMinuteFormatValid = /^\d{2}:[0-5]\d$/.test(qaMinuteTrimmed)
  const qaMinuteSeconds = qaMinuteFormatValid
    ? parseDurationSeconds(qaMinuteTrimmed)
    : -1
  const qaMinuteError = !qaMinuteFormatValid
    ? "Upiši vrijeme u obliku MM:SS (npr. 08:15)."
    : qaDurationSeconds > 0 && qaMinuteSeconds >= qaDurationSeconds
      ? `Vrijeme mora biti kraće od trajanja lekcije (${selectedQaLesson.duration}).`
      : null
  const canCopyQa = qaText.trim().length > 0 && !qaMinuteError

  const formattedQaMessage = `[Q&A Tečaj · Lekcija ${qaLessonId} · min ${qaMinuteTrimmed}]\n${qaText.trim()}`

  const handleCopyQa = async () => {
    if (!canCopyQa) return
    try {
      await navigator.clipboard.writeText(formattedQaMessage)
      setCopiedQa(true)
      window.setTimeout(() => setCopiedQa(false), 2500)
    } catch {
      setCopiedQa(false)
    }
  }

  const handleCourseTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = weekLessons.length
    if (!count) return
    let nextIndex = -1
    if (event.key === "ArrowRight") nextIndex = (index + 1) % count
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + count) % count
    else if (event.key === "Home") nextIndex = 0
    else if (event.key === "End") nextIndex = count - 1
    if (nextIndex < 0) return
    event.preventDefault()
    const target = weekLessons[nextIndex]
    setActiveLessonId(target.id)
    setViewMode("step")
    tabRefs.current.get(target.id)?.focus()
  }

  const jumpToLab = (labId: string) => {
    document.getElementById(labId)?.scrollIntoView({ behavior: "smooth" })
  }

  const renderLessonCard = (lesson: CourseLesson) => {
    const pubIndex = publishedLessons.findIndex((item) => item.id === lesson.id)
    const prevLesson = pubIndex > 0 ? publishedLessons[pubIndex - 1] : null
    const nextLesson =
      pubIndex >= 0 && pubIndex < publishedLessons.length - 1
        ? publishedLessons[pubIndex + 1]
        : null

    const status = lessonPhaseStatusMap.get(lesson.id)
    const isFullyDone = status?.isFullyComplete ?? false
    const videoDone = status?.videoDone ?? false
    const slidesDone = status?.slidesDone ?? false
    const actionsDone = status?.actionsDone ?? false
    const quizDone = status?.quizDone ?? false
    const isFlagged = status?.isFlagged ?? false

    const videoId = lesson.youtubeUrl ? youtubeVideoId(lesson.youtubeUrl) : null
    const isPlayingThisLesson =
      Boolean(videoId) && playingVideo?.lessonId === lesson.id
    const activeEmbedUrl =
      isPlayingThisLesson && videoId && playingVideo
        ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0${
            playingVideo.startSeconds > 0
              ? `&start=${playingVideo.startSeconds}`
              : ""
          }`
        : null

    const lessonActions = lesson.actionItems ?? []
    const doneActionsInLesson = status?.doneActionsCount ?? 0
    const lessonQuizzes = lesson.quizzes ?? []
    const passedQuizzesInLesson = status?.passedQuizCount ?? 0
    const anyQuizAnsweredInLesson = lessonQuizzes.some(
      (q) => progress.quizAnswers[q.id] !== undefined,
    )
    const lessonChapters = lesson.chapters ?? []
    const doneChaptersInLesson = status?.doneChaptersCount ?? 0
    const allChaptersDoneInLesson =
      lessonChapters.length > 0 &&
      doneChaptersInLesson === lessonChapters.length

    const tableCaptionId = `lesson-table-${lesson.id.replace(".", "-")}`
    const quizSectionId = `kviz-lekcije-${lesson.id.replace(".", "-")}`
    const noteInputId = `biljeska-lekcije-${lesson.id.replace(".", "-")}`
    const visibleSources = lesson.primarySources ?? []
    const lessonNoteValue = progress.lessonNotes[lesson.id] ?? ""

    return (
      <article
        className="min-w-0 max-w-full rounded-[1.75rem] bg-background/85 px-4 py-5 shadow-[var(--shadow-border)] sm:px-7 sm:py-8"
        key={lesson.id}
      >
        {/* Top Metadata + Flag for Review + Master Lesson Completion Checkbox */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/75 pb-5">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-card px-3 py-1 font-mono font-semibold text-primary-strong shadow-[var(--shadow-border)]">
                Lekcija {lesson.id}
              </span>
              <span className="rounded-full bg-card px-3 py-1 font-mono font-medium text-foreground shadow-[var(--shadow-border)] tabular-nums">
                {lesson.duration}
              </span>
              {lesson.slidesRange ? (
                <span className="rounded-full bg-card px-3 py-1 font-medium text-muted-foreground shadow-[var(--shadow-border)]">
                  {lesson.slidesRange}
                </span>
              ) : null}
              {lesson.chapterGroup ? (
                <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-primary-strong">
                  {lesson.chapterGroup}
                </span>
              ) : null}
            </div>

            <div className="mt-3 flex items-center gap-3.5">
              <CoursePictogram
                size="lg"
                tone={lesson.pictogramTone ?? "amber"}
                topic={lesson.pictogramTopic ?? "laptop-vault"}
              />
              <h3 className="min-w-0 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                {lesson.title}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              aria-pressed={isFlagged}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none ${
                isFlagged
                  ? "bg-secondary text-primary-strong ring-1 ring-primary/45"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => toggleFlagLesson(lesson.id)}
              title="Označi lekciju ako je želiš ponovno proći prije seminara ili idućeg tjedna"
              type="button"
            >
              <Bookmark
                className={`size-3.5 shrink-0 ${isFlagged ? "fill-current" : ""}`}
              />
              <span>{isFlagged ? "Za ponavljanje" : "Ponovi kasnije"}</span>
            </button>

            <label
              className={`inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-sm ${
                isFullyDone
                  ? "bg-chart-2/15 text-foreground"
                  : "bg-card text-foreground hover:bg-background"
              }`}
            >
              <input
                checked={isFullyDone}
                className="course-checkbox"
                onChange={() => toggleWholeLesson(lesson)}
                type="checkbox"
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {isFullyDone ? "Lekcija završena" : "Označi cijelu lekciju"}
              </span>
            </label>
          </div>
        </div>

        {/* 4-Phase Granular Lesson Progress Strip (Video · PDF Slajdovi · Praktični koraci · Kviz) */}
        <div
          aria-label={`Praćenje napretka po fazama za Lekciju ${lesson.id}`}
          className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4"
        >
          <label
            className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
              videoDone
                ? "bg-chart-2/14 text-foreground"
                : "bg-card text-foreground hover:bg-muted/50"
            }`}
          >
            <input
              checked={videoDone}
              className="course-checkbox"
              onChange={() => toggleVideoWatched(lesson.id)}
              type="checkbox"
            />
            <span className="min-w-0 truncate">
              1. Video ({lesson.duration})
            </span>
          </label>

          <label
            className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
              slidesDone
                ? "bg-chart-2/14 text-foreground"
                : "bg-card text-foreground hover:bg-muted/50"
            }`}
          >
            <input
              checked={slidesDone}
              className="course-checkbox"
              onChange={() => toggleSlidesReviewed(lesson.id)}
              type="checkbox"
            />
            <span className="min-w-0 truncate">2. PDF slajdovi</span>
          </label>

          {lessonActions.length ? (
            <label
              className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
                actionsDone
                  ? "bg-chart-2/14 text-foreground"
                  : "bg-card text-foreground hover:bg-muted/50"
              }`}
            >
              <input
                checked={actionsDone}
                className="course-checkbox"
                onChange={() => toggleAllLessonActions(lesson)}
                type="checkbox"
              />
              <span className="min-w-0 truncate tabular-nums">
                3. Koraci ({doneActionsInLesson}/{lessonActions.length})
              </span>
            </label>
          ) : null}

          {lessonQuizzes.length ? (
            <button
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
                quizDone
                  ? "bg-chart-2/14 text-foreground"
                  : "bg-card text-foreground hover:bg-muted/50"
              }`}
              onClick={() =>
                document
                  .getElementById(quizSectionId)
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              type="button"
            >
              <span className="inline-flex min-w-0 items-center gap-2 truncate tabular-nums">
                {quizDone ? (
                  <CheckCircle2 className="size-4 shrink-0 text-chart-2" />
                ) : (
                  <HelpCircle className="size-4 shrink-0 text-primary-strong" />
                )}
                <span className="truncate">
                  4. Kviz ({passedQuizzesInLesson}/{lessonQuizzes.length})
                </span>
              </span>
              <span className="shrink-0 text-[11px] text-primary-strong">
                {quizDone ? "Riješeno" : "Otvori ↓"}
              </span>
            </button>
          ) : null}
        </div>

        {/* Standalone DvadesetJedan Privacy-Preserving YouTube Cinema Player + Self-Hosted PDF Slides */}
        <div
          className="mt-5 scroll-mt-24 space-y-3"
          id={`video-stage-${lesson.id}`}
        >
          {activeEmbedUrl && playingVideo ? (
            <div className="aspect-video overflow-hidden rounded-[1.5rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
              <iframe
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
                key={`${lesson.id}-${playingVideo.nonce}`}
                referrerPolicy="strict-origin-when-cross-origin"
                src={activeEmbedUrl}
                title={`DvadesetJedan · Lekcija ${lesson.id} — ${lesson.title}`}
              />
            </div>
          ) : (
            <div className="relative isolate overflow-hidden rounded-[1.5rem] bg-[#0d0f12] px-5 py-7 text-[#f3f4f6] shadow-[var(--shadow-border)] sm:px-8 sm:py-9">
              {lesson.visualImage ? (
                <OptimizedImage
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover opacity-35 saturate-[0.88]"
                  decoding="async"
                  height={756}
                  loading="lazy"
                  pictureClassName="pointer-events-none absolute inset-0 -z-20 block"
                  src={lesson.visualImage}
                  width={1344}
                />
              ) : null}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    "linear-gradient(105deg, rgba(13, 15, 18, 0.96) 0%, rgba(21, 24, 29, 0.9) 55%, rgba(21, 24, 29, 0.78) 100%)",
                }}
              />

              <div className="relative z-10 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#f3f4f6] backdrop-blur-xs">
                    <PlayCircle className="size-4 shrink-0 text-[#f7931a]" />
                    <span>
                      {lesson.videoPlaceholderBadge ??
                        `Video lekcija (${lesson.duration}) · DvadesetJedan`}
                    </span>
                  </span>
                  <span className="rounded-full bg-black/40 px-3 py-1 font-mono text-xs font-semibold text-[#f3f4f6] backdrop-blur-xs tabular-nums">
                    {videoDone ? "✓ Pogledano · " : ""}
                    {lesson.id} · {lesson.duration}
                  </span>
                </div>

                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9f2e]">
                    DvadesetJedan YouTube kanal · Bitcoin Core Tečaj
                  </p>
                  <h4 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                    {lesson.title}
                  </h4>
                  {lesson.videoPlaceholderHighlights?.length ? (
                    <ul className="mt-3.5 space-y-2 text-xs leading-6 text-[#d1d5db] sm:text-sm">
                      {lesson.videoPlaceholderHighlights.map((highlight) => (
                        <li className="flex items-start gap-2.5" key={highlight}>
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f7931a]" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                {videoId ? (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2.5 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-left text-xs font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[background-color,box-shadow,scale] duration-150 hover:bg-[var(--cta-bg-hover)] active:scale-[0.96] motion-reduce:transition-none sm:text-sm"
                      onClick={() =>
                        playLessonVideo(lesson.id, 0, {
                          chapterTime: "00:00",
                          chapterTitle: lesson.title,
                        })
                      }
                      type="button"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-grid size-6 shrink-0 place-items-center rounded-full bg-white/18 pl-[1.5px]"
                      >
                        <Play className="size-3.5 fill-current" />
                      </span>
                      <span>Pokreni video lekciju ({lesson.duration})</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* Persistent Standalone DvadesetJedan Lesson Materials Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[1.25rem] bg-card px-4 py-3 shadow-[var(--shadow-border)] sm:px-5">
            <div className="flex flex-wrap items-center gap-2.5">
              {lesson.slidesPdfUrl ? (
                <a
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[background-color,scale] duration-150 hover:bg-[var(--cta-bg-hover)] active:scale-[0.96] motion-reduce:transition-none"
                  href={lesson.slidesPdfUrl}
                  onClick={() => toggleSlidesReviewed(lesson.id, true)}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <FileText className="size-3.5 shrink-0" />
                  <span>Prezentacija lekcije {lesson.id} (PDF)</span>
                  <ArrowUpRight className="size-3.5 shrink-0" />
                </a>
              ) : null}

              {lesson.youtubeUrl ? (
                <a
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full bg-background px-4 py-2 text-xs font-semibold text-foreground shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 hover:text-primary-strong active:scale-[0.96] motion-reduce:transition-none"
                  href={lesson.youtubeUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <PlayCircle className="size-3.5 shrink-0 text-primary-strong" />
                  <span>Otvori na YouTubeu</span>
                  <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                </a>
              ) : null}

              {lesson.labTargetId ? (
                <button
                  className="inline-flex min-h-10 max-w-full cursor-pointer items-center gap-2 rounded-full bg-background px-4 py-2 text-left text-xs font-semibold text-primary-strong shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 hover:text-foreground active:scale-[0.96] motion-reduce:transition-none"
                  onClick={() =>
                    lesson.labTargetId && jumpToLab(lesson.labTargetId)
                  }
                  type="button"
                >
                  <Sparkles className="size-3.5 shrink-0" />
                  <span>Interaktivni simulator</span>
                  <ArrowUpRight className="size-3.5 shrink-0" />
                </button>
              ) : null}
            </div>

            <button
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
                videoDone
                  ? "bg-chart-2/15 text-chart-2"
                  : "bg-background text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => toggleVideoWatched(lesson.id)}
              type="button"
            >
              <Check className="size-3.5 shrink-0" />
              <span>
                {videoDone ? "Video pogledan" : "Označi video pogledanim"}
              </span>
            </button>
          </div>
        </div>

        {/* Rich Lesson Visuals + Full Content */}
        <div className="mt-7 space-y-6">
          {/* Custom SVG Architecture Diagram + Documentary Visual */}
          <LessonArchitectureVisual
            visualAlt={lesson.visualAlt}
            visualCaption={lesson.visualCaption}
            visualId={lesson.visualId}
            visualImage={lesson.visualImage}
          />

          <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
            <div className="flex items-center gap-2.5">
              <CoursePictogram size="sm" tone="amber" topic="compass-idea" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                Središnja ideja lekcije
              </p>
            </div>
            <p className="mt-3 text-base font-medium leading-7 text-foreground sm:text-lg sm:leading-8">
              {lesson.hook}
            </p>
          </div>

          {lesson.deepDiveParagraphs?.length ? (
            <div className="rounded-[1.25rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-7">
              <div className="flex items-center gap-2.5">
                <CoursePictogram size="sm" tone="espresso" topic="book-open" />
                <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Detaljni sadržaj i razrada lekcije
                </h4>
              </div>
              <div className="mt-3.5 max-w-[72ch] space-y-4 text-sm leading-7 text-foreground sm:text-base sm:leading-8">
                {lesson.deepDiveParagraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ))}
              </div>
            </div>
          ) : null}

          {/* Key Takeaways */}
          <div className="rounded-[1.25rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-7">
            <div className="flex items-center gap-2.5">
              <CoursePictogram size="sm" tone="amber" topic="list-checks" />
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Ključni zaključci za pamćenje
              </h4>
            </div>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-7 text-foreground sm:text-base">
              {lesson.summaryBullets.map((bullet) => (
                <li className="flex items-start gap-3" key={bullet}>
                  <span className="mt-2.5 size-2 shrink-0 rounded-full bg-primary" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Structured Reference Data Table */}
          {lesson.dataTable ? (
            <div className="overflow-hidden rounded-[1.25rem] bg-card shadow-[var(--shadow-border)]">
              <div
                className="flex items-center gap-2.5 border-b border-border/75 px-5 py-3.5 sm:px-6"
                id={tableCaptionId}
              >
                <CoursePictogram size="sm" tone="espresso" topic="table-grid" />
                <p className="text-xs font-semibold leading-5 text-foreground sm:text-sm">
                  {lesson.dataTable.caption}
                </p>
              </div>
              <div
                aria-labelledby={tableCaptionId}
                className="course-table-region"
                role="region"
                tabIndex={0}
              >
                <table
                  aria-labelledby={tableCaptionId}
                  className="w-full min-w-[38rem] border-collapse text-left text-xs sm:text-sm"
                >
                  <thead>
                    <tr className="border-b border-border/80 bg-muted/65 text-xs uppercase tracking-[0.08em] text-muted-foreground">
                      {lesson.dataTable.headers.map((header) => (
                        <th
                          className="px-5 py-3 font-semibold sm:px-6"
                          key={header}
                          scope="col"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lesson.dataTable.rows.map((row) => (
                      <tr
                        className="border-b border-border/50 align-top last:border-b-0"
                        key={row[0]}
                      >
                        {row.map((cell, cellIdx) => (
                          <td
                            className={`px-5 py-3.5 leading-6 sm:px-6 ${
                              cellIdx === 0
                                ? "font-semibold text-foreground"
                                : "text-muted-foreground"
                            }`}
                            key={`${row[0]}-${cellIdx}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* Honest Engineering Caveat */}
          {lesson.honestCaveat ? (
            <div className="callout-accent callout-accent-teal rounded-[1.25rem] bg-chart-2/10 px-6 py-4 text-sm leading-7 text-foreground">
              <div className="flex items-center gap-2.5">
                <CoursePictogram size="sm" tone="teal" topic="shield-caveat" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-chart-2">
                  Poštena inženjerska ograda
                </p>
              </div>
              <p className="mt-2 text-muted-foreground">
                {lesson.honestCaveat}
              </p>
            </div>
          ) : null}

          {/* Video Timestamps / Chapters WITH Per-Chapter Checkboxes + In-Page Seek */}
          {lessonChapters.length ? (
            <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CoursePictogram
                    className="mt-0.5"
                    size="sm"
                    tone="amber"
                    topic="clock-chapters"
                  />
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Praćenje po poglavljima videa ({doneChaptersInLesson}/
                      {lessonChapters.length} obrađeno)
                    </h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Označi kvačicom obrađene cjeline ili klikni minutu za skok
                      u playeru (pamti zadnju poziciju).
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 hover:text-primary-strong active:scale-[0.96] motion-reduce:transition-none"
                    onClick={() => toggleAllChaptersInLesson(lesson)}
                    type="button"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0 text-chart-2" />
                    <span>
                      {allChaptersDoneInLesson
                        ? "Poništi poglavlja"
                        : "Označi sva poglavlja"}
                    </span>
                  </button>

                  <button
                    className="inline-flex min-h-10 max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-background px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 hover:text-foreground active:scale-[0.96] motion-reduce:transition-none"
                    onClick={() => void handleCopyYoutubeChapters(lesson)}
                    type="button"
                  >
                    {copiedChaptersId === lesson.id ? (
                      <>
                        <Check className="size-3.5 shrink-0 text-chart-2" />
                        <span>Kopirano!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 shrink-0" />
                        <span>Kopiraj popis</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-border/60 text-sm">
                {lessonChapters.map((chapter) => {
                  const chDone = progress.completedChapters.includes(
                    chapterKey(lesson.id, chapter.time),
                  )
                  const isBookmarkedHere =
                    progress.lastBookmark?.lessonId === lesson.id &&
                    progress.lastBookmark?.chapterTime === chapter.time

                  return (
                    <li
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      key={`${chapter.time}-${chapter.title}`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <input
                          aria-label={`Označi poglavlje ${chapter.time} ${chapter.title} obrađenim`}
                          checked={chDone}
                          className="course-checkbox"
                          onChange={() =>
                            toggleChapterDone(lesson, chapter.time)
                          }
                          type="checkbox"
                        />

                        {videoId ? (
                          <button
                            className="group inline-flex min-h-10 min-w-0 cursor-pointer items-center gap-2 text-left text-foreground transition-colors hover:text-primary-strong"
                            onClick={() =>
                              playLessonVideo(
                                lesson.id,
                                parseDurationSeconds(chapter.time),
                                {
                                  chapterTime: chapter.time,
                                  chapterTitle: chapter.title,
                                },
                              )
                            }
                            type="button"
                          >
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-semibold shadow-[var(--shadow-border)] tabular-nums ${
                                isBookmarkedHere
                                  ? "bg-secondary text-primary-strong ring-1 ring-primary/45"
                                  : "bg-background text-primary-strong group-hover:bg-secondary"
                              }`}
                            >
                              ▶ {chapter.time}
                            </span>
                            <span
                              className={`min-w-0 [overflow-wrap:anywhere] ${
                                chDone
                                  ? "text-muted-foreground line-through decoration-chart-2/60"
                                  : ""
                              }`}
                            >
                              {chapter.title}
                            </span>
                          </button>
                        ) : (
                          <span className="min-w-0 text-foreground">
                            <span className="font-mono font-semibold text-primary-strong tabular-nums">
                              {chapter.time}
                            </span>{" "}
                            — {chapter.title}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isBookmarkedHere ? (
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary-strong">
                            Zadnje gledano
                          </span>
                        ) : null}

                        {chapter.labTargetId ? (
                          <button
                            className="inline-flex min-h-9 cursor-pointer items-center rounded-full bg-background px-3 py-1 text-xs font-semibold text-primary-strong shadow-[var(--shadow-border)] transition-colors hover:text-foreground"
                            onClick={() =>
                              chapter.labTargetId &&
                              jumpToLab(chapter.labTargetId)
                            }
                            type="button"
                          >
                            Simulator →
                          </button>
                        ) : null}

                        {lesson.youtubeUrl ? (
                          <a
                            aria-label={`Otvori ${chapter.time} (${chapter.title}) na YouTubeu`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong"
                            href={chapterUrl(lesson.youtubeUrl, chapter.time)}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            <span>YT</span>
                            <ExternalLink className="size-3" />
                          </a>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}

          {/* One-Click AI Audit Prompt (when unlocked in Week 3) */}
          {lesson.hasAiAuditPrompt ? (
            <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">
                  AI Audit prompt za provjeru Vault v1.0.1 i Node v1.0.2 koda
                </p>
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-transform active:scale-[0.96] motion-reduce:transition-none"
                  onClick={() => void handleCopyAuditPrompt()}
                  type="button"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="size-3.5" />
                      <span>Kopirano!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>Kopiraj AI audit prompt</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-background px-4 py-3 font-mono text-xs leading-6 text-muted-foreground shadow-[var(--shadow-border)]">
                {AI_AUDIT_PROMPT_TEXT}
              </pre>
            </div>
          ) : null}

          {/* External Sources & Technical References */}
          {visibleSources.length ? (
            <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <div className="flex items-center gap-2.5">
                <CoursePictogram
                  size="sm"
                  tone="espresso"
                  topic="external-refs"
                />
                <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Vanjski izvori i tehničke reference ({visibleSources.length})
                </h4>
              </div>
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                {visibleSources.map((src) => (
                  <a
                    className="group flex flex-col justify-between rounded-xl bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)] transition-[background-color,box-shadow] duration-150 hover:bg-background hover:shadow-[var(--shadow-border-hover)]"
                    href={src.url}
                    key={`${lesson.id}-${src.url}-${src.label}`}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold leading-5 text-foreground group-hover:text-primary-strong sm:text-sm">
                        {src.label}
                      </span>
                      <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground group-hover:text-primary-strong" />
                    </div>
                    {src.note ? (
                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        {src.note}
                      </p>
                    ) : null}
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          {/* Interactive Lesson Micro-Checklist (Action Items) */}
          {lessonActions.length ? (
            <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CoursePictogram size="sm" tone="teal" topic="check-task" />
                  <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                    Praktični koraci lekcije (Checklista)
                  </h4>
                </div>
                <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                  {doneActionsInLesson}/{lessonActions.length} odrađeno
                </span>
              </div>
              <div className="mt-3.5 space-y-2">
                {lessonActions.map((item) => {
                  const checked = progress.completedActions.includes(item.id)
                  return (
                    <label
                      className={`flex min-h-11 cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 text-sm leading-6 shadow-[var(--shadow-border)] transition-colors ${
                        checked
                          ? "bg-chart-2/12 text-foreground"
                          : "bg-background/80 text-foreground hover:bg-background"
                      }`}
                      key={item.id}
                    >
                      <input
                        checked={checked}
                        className="course-checkbox"
                        onChange={() => toggleActionItem(item.id)}
                        type="checkbox"
                      />
                      <span className={checked ? "font-medium" : ""}>
                        {item.label}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          ) : null}

          {/* Personal Local Study Notes for Lesson + 1-Click Send to Q&A */}
          <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong"
                htmlFor={noteInputId}
              >
                <span
                  aria-hidden="true"
                  className="inline-grid size-8 shrink-0 place-items-center rounded-[0.65rem] bg-secondary text-foreground shadow-[var(--shadow-border)]"
                >
                  <NotebookPen className="size-4" strokeWidth={1.9} />
                </span>
                <span>Moje osobne bilješke uz Lekciju {lesson.id}</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {lessonNoteValue.trim()
                    ? "Spremljeno nešifrirano u localStorage ovog preglednika ✓"
                    : "Ostaje nešifrirano lokalno u ovom pregledniku"}
                </span>
                {lessonNoteValue.trim() ? (
                  <button
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-background px-3 py-1 text-xs font-semibold text-primary-strong shadow-[var(--shadow-border)] transition-colors hover:text-foreground"
                    onClick={() => sendNoteToQaBuilder(lesson.id)}
                    type="button"
                  >
                    <Send className="size-3 shrink-0" />
                    <span>Prebaci u Q&amp;A pitanje</span>
                  </button>
                ) : null}
              </div>
            </div>

            <textarea
              className="mt-3 min-h-20 w-full rounded-xl bg-background/85 px-3.5 py-2.5 text-sm leading-6 text-foreground shadow-[var(--shadow-border)]"
              id={noteInputId}
              onChange={(event) =>
                updateLessonNote(lesson.id, event.target.value)
              }
              placeholder="Zapiši vlastiti podsjetnik, pitanje za tjedni Q&A seminar ili zaključak iz ove lekcije (nikad ne upisuj stvarne lozinke, adrese ni ključeve)..."
              value={lessonNoteValue}
            />
          </div>

          {/* Comprehension Quizzes (with retry option, zero XP) */}
          {lessonQuizzes.length ? (
            <div className="scroll-mt-24 space-y-4" id={quizSectionId}>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2.5">
                  <CoursePictogram size="sm" tone="amber" topic="quiz-brain" />
                  <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                    Provjera razumijevanja
                  </h4>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                    {passedQuizzesInLesson}/{lessonQuizzes.length} točno
                  </span>
                  {anyQuizAnsweredInLesson ? (
                    <button
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:text-foreground"
                      onClick={() => resetLessonQuizzes(lesson)}
                      type="button"
                    >
                      <RotateCcw className="size-3" />
                      <span>Ponovi kviz</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {lessonQuizzes.map((quiz, qIndex) => {
                const selectedAnswer = progress.quizAnswers[quiz.id]
                const showFeedback = selectedAnswer !== undefined

                return (
                  <div
                    className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6"
                    key={quiz.id}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Pitanje {qIndex + 1} od {lessonQuizzes.length}
                      </p>
                      {showFeedback && selectedAnswer === quiz.correctIndex ? (
                        <span className="rounded-full bg-chart-2/15 px-2.5 py-0.5 text-xs font-semibold text-chart-2">
                          Točan odgovor ✓
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-6 text-foreground sm:text-base">
                      {quiz.question}
                    </p>
                    <div className="mt-3.5 space-y-2">
                      {quiz.options.map((opt, idx) => {
                        const chosen = selectedAnswer === idx
                        const isCorrect = idx === quiz.correctIndex
                        let style =
                          "bg-background text-foreground hover:bg-muted/60"
                        if (showFeedback && isCorrect) {
                          style =
                            "bg-chart-2/15 text-foreground ring-1 ring-chart-2"
                        } else if (showFeedback && chosen) {
                          style =
                            "bg-destructive/12 text-foreground ring-1 ring-destructive"
                        }

                        return (
                          <button
                            className={`flex min-h-11 w-full cursor-pointer items-center rounded-xl px-4 py-3 text-left text-xs leading-6 shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.99] motion-reduce:transition-none sm:text-sm ${style}`}
                            key={opt}
                            onClick={() => handleSelectQuiz(quiz.id, idx)}
                            type="button"
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>

                    {showFeedback ? (
                      <p className="mt-3.5 rounded-xl bg-background px-4 py-3.5 text-xs leading-6 text-muted-foreground sm:text-sm">
                        <strong
                          className={
                            selectedAnswer === quiz.correctIndex
                              ? "text-chart-2"
                              : "text-foreground"
                          }
                        >
                          {selectedAnswer === quiz.correctIndex
                            ? "Točno! "
                            : "Objašnjenje: "}
                        </strong>
                        {quiz.explanation}
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          ) : null}

          {/* Lesson Footer Bar: Complete + Previous / Next Lesson Stepper */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/75 pt-6">
            <button
              className={`inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-left text-sm font-semibold transition-[background-color,color,box-shadow,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-center ${
                isFullyDone
                  ? "bg-chart-2 text-white"
                  : "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)]"
              }`}
              onClick={() => toggleWholeLesson(lesson)}
              type="button"
            >
              <CheckCircle2 className="size-4 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {isFullyDone
                  ? `Lekcija ${lesson.id} završena ✓`
                  : `Označi lekciju ${lesson.id} završenom`}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {prevLesson ? (
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-[var(--shadow-border)] transition-[background-color,box-shadow,scale] duration-150 hover:bg-background active:scale-[0.96] motion-reduce:transition-none sm:text-sm"
                  onClick={() => selectLessonById(prevLesson.id)}
                  type="button"
                >
                  <ArrowLeft className="size-4 shrink-0" />
                  <span>Lekcija {prevLesson.id}</span>
                </button>
              ) : null}

              {nextLesson ? (
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-card px-4 py-2.5 text-xs font-semibold text-primary-strong shadow-[var(--shadow-border)] transition-[background-color,box-shadow,scale] duration-150 hover:bg-background active:scale-[0.96] motion-reduce:transition-none sm:text-sm"
                  onClick={() => selectLessonById(nextLesson.id)}
                  type="button"
                >
                  <span>Sljedeća: Lekcija {nextLesson.id}</span>
                  <ArrowRight className="size-4 shrink-0" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <Layout>
      <main className="pb-20">
        {/* Framed Illustrated Hero Banner + Multi-Track Study Progress Dashboard */}
        <div className="mx-auto max-w-7xl px-5 pt-5 sm:px-8 sm:pt-6">
          <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-card shadow-[var(--shadow-border)]">
            <OptimizedImage
              alt="Generički crni prijenosnik uz USB stick i šalicu kave na drvenom radnom stolu"
              className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center] saturate-[0.25] dark:grayscale dark:brightness-[0.42] sm:object-right"
              decoding="async"
              fetchPriority="high"
              height={756}
              loading="eager"
              pictureClassName="pointer-events-none absolute inset-0 -z-20 block"
              sizes="(min-width: 1280px) 1216px, 100vw"
              src="/images/course/hero-trezor-laptop.jpg"
              width={1344}
            />
            <div
              aria-hidden="true"
              className="hero-light-fade pointer-events-none absolute inset-0 -z-10"
            />

            <div className="px-6 pb-10 pt-9 sm:px-10 sm:pb-12 sm:pt-11 lg:px-12 lg:pb-14 lg:pt-12">
              <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
                <div className="hero-copy min-w-0 lg:col-span-7">
                  <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-primary-strong">
                    <span className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_5px_rgba(247,147,26,0.16)]" />
                    <span>DvadesetJedan · Bitcoin Core Tečaj (Tjedan 1)</span>
                  </p>

                <h1 className="safe-heading mt-4 max-w-2xl text-4xl font-semibold leading-[1.03] tracking-[-0.045em] text-foreground sm:text-6xl">
                  Nauči čuvati Bitcoin uz Bitcoin Core i Linux.
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                  Ne treba ti hardverski novčanik niti se išta čuva na samom
                  laptopu. Svoj Bitcoin čuvaš u šifriranom Bitcoin Core
                  novčaniku unutar GPG-a (<code>.gpg</code>), dok obično
                  generičko računalo s čistim Linuxom služi samo za kreiranje
                  novčanika i potpisivanje transakcija.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    className="inline-flex min-h-12 max-w-full cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-6 py-3 text-left text-sm font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
                    onClick={resumeFromLastBookmark}
                    type="button"
                  >
                    <BookOpen className="size-4 shrink-0" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {progress.lastBookmark
                        ? `Nastavi: Lekcija ${progress.lastBookmark.lessonId} (${progress.lastBookmark.chapterTime})`
                        : completedLessonsCount > 0 && nextIncompleteLesson
                          ? `Nastavi: Lekcija ${nextIncompleteLesson.id}`
                          : completedLessonsCount === totalLessons
                            ? "Pregledaj završeni Tjedan 1"
                            : "Kreni od Lekcije 1.1"}
                    </span>
                    <ArrowRight className="size-4 shrink-0" />
                  </button>

                  <ActionButton
                    href="#interaktivni-labovi"
                    icon={<ShieldCheck className="size-4" />}
                  >
                    Otvori simulatore
                  </ActionButton>

                  <ActionButton
                    external
                    href={COMMUNITY_URL}
                    icon={<Send className="size-4" />}
                  >
                    Telegram Q&amp;A
                  </ActionButton>
                </div>
              </div>

              {/* Multi-Dimensional Study Progress Dashboard (Zero XP / Zero RPG Titles) */}
              <aside
                aria-label="Osobna evidencija napretka kroz Tjedan 1"
                className="min-w-0 rounded-[1.75rem] bg-card/95 px-5 py-6 shadow-[var(--shadow-border)] backdrop-blur-md sm:px-6 lg:col-span-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
                    <ListChecks className="size-4 shrink-0" />
                    <span>Evidencija napretka · Tjedan 1</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-foreground tabular-nums sm:text-sm">
                    {doneCheckpoints}/{totalCheckpoints} stavki ·{" "}
                    {overallPercent}%
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground tabular-nums">
                    <Clock3 className="size-3.5 shrink-0 text-primary-strong" />
                    <span>
                      Pogledano {formatDurationHuman(watchedVideoSeconds)} /{" "}
                      {formatDurationHuman(totalVideoSeconds)} · Preostalo{" "}
                      <strong className="text-foreground">
                        {formatDurationHuman(remainingVideoSeconds)}
                      </strong>
                    </span>
                  </p>
                  {overallPercent === 100 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-chart-2/15 px-2.5 py-0.5 text-xs font-semibold text-chart-2">
                      <ShieldCheck className="size-3.5" />
                      <span>Tjedan 1 kompletiran</span>
                    </span>
                  ) : null}
                </div>

                <progress
                  aria-label="Ukupni napredak kroz Tjedan 1"
                  className="course-progress mt-3"
                  max={totalCheckpoints}
                  style={
                    {
                      "--progress-bar-fill":
                        overallPercent === 100
                          ? "var(--chart-2)"
                          : "var(--primary)",
                    } as CSSProperties
                  }
                  value={doneCheckpoints}
                />

                {/* Last Watched Bookmark Bar (if saved) */}
                {progress.lastBookmark ? (
                  <button
                    className="mt-3 flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-secondary px-3.5 py-2 text-left text-xs ring-1 ring-primary/35 transition-colors hover:bg-secondary/80"
                    onClick={resumeFromLastBookmark}
                    type="button"
                  >
                    <span className="min-w-0 truncate text-foreground">
                      <strong className="text-primary-strong">
                        Zadnja pozicija:
                      </strong>{" "}
                      Lekcija {progress.lastBookmark.lessonId} ·{" "}
                      <span className="font-mono tabular-nums">
                        {progress.lastBookmark.chapterTime}
                      </span>{" "}
                      — {progress.lastBookmark.chapterTitle}
                    </span>
                    <span className="shrink-0 font-semibold text-primary-strong">
                      Nastavi →
                    </span>
                  </button>
                ) : null}

                {/* 3x3 Visual Lesson Matrix (shows 4-phase progress inside every lesson + review flag) */}
                <div
                  aria-label="Matrica statusa svih 9 lekcija Tjedna 1"
                  className="mt-3.5 grid grid-cols-3 gap-1.5 sm:gap-2"
                  role="group"
                >
                  {publishedLessons.map((lesson) => {
                    const st = lessonPhaseStatusMap.get(lesson.id)
                    const active =
                      viewMode === "step" && activeLesson.id === lesson.id
                    const full = st?.isFullyComplete ?? false
                    const phases = [
                      st?.videoDone ?? false,
                      st?.slidesDone ?? false,
                      st?.actionsDone ?? false,
                      st?.quizDone ?? false,
                    ]

                    return (
                      <button
                        aria-label={`Otvori Lekciju ${lesson.id}: ${lesson.title} (${st?.phasesCompleted ?? 0}/4 faze)`}
                        className={`flex min-h-12 min-w-0 cursor-pointer flex-col justify-between rounded-xl px-2 py-2 text-left transition-[background-color,box-shadow,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:px-2.5 ${
                          active
                            ? "bg-secondary ring-2 ring-primary"
                            : full
                              ? "bg-chart-2/12 shadow-[var(--shadow-border)]"
                              : "bg-background/85 shadow-[var(--shadow-border)] hover:bg-background"
                        }`}
                        key={lesson.id}
                        onClick={() => selectLessonById(lesson.id)}
                        title={`Lekcija ${lesson.id}: ${lesson.title}`}
                        type="button"
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="font-mono text-xs font-bold text-foreground">
                            {lesson.id}
                          </span>
                          <span className="flex items-center gap-1">
                            {st?.isFlagged ? (
                              <Bookmark className="size-3 fill-primary text-primary-strong" />
                            ) : null}
                            {full ? (
                              <CheckCircle2 className="size-3.5 text-chart-2" />
                            ) : (
                              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                {lesson.duration}
                              </span>
                            )}
                          </span>
                        </div>

                        {/* 4 micro-phase segments: Video | PDF | Koraci | Kviz */}
                        <div
                          aria-hidden="true"
                          className="mt-1.5 grid w-full grid-cols-4 gap-1"
                        >
                          {phases.map((donePhase, pIdx) => (
                            <span
                              className={`h-1.5 rounded-full ${
                                donePhase
                                  ? "bg-chart-2"
                                  : "bg-muted-foreground/25"
                              }`}
                              key={pIdx}
                            />
                          ))}
                        </div>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  4 crtice po lekciji: 1. Video · 2. PDF slajdovi · 3. Koraci ·
                  4. Kviz
                  {flaggedLessonsCount > 0
                    ? ` · ${flaggedLessonsCount} za ponavljanje`
                    : ""}
                  {notesCount > 0 ? ` · ${notesCount} s bilješkom` : ""}
                </p>

                {/* Collapsible Detailed Metrics + Backup/Export Tools */}
                <details className="mt-3.5 rounded-xl bg-background/70 px-3.5 py-2.5 shadow-[var(--shadow-border)]">
                  <summary className="disclosure-summary cursor-pointer list-none text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">
                    Detalji napretka i izvoz (.md / JSON)
                  </summary>

                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-[var(--shadow-border)]">
                      <dt className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <PlayCircle
                          aria-hidden="true"
                          className="size-3 shrink-0 text-primary-strong"
                        />
                        <span>Videi i PDF</span>
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                        {watchedVideosCount}/{totalLessons} ·{" "}
                        {reviewedSlidesCount}/{totalLessons}
                      </dd>
                    </div>

                    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-[var(--shadow-border)]">
                      <dt className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <ListChecks
                          aria-hidden="true"
                          className="size-3 shrink-0 text-chart-2"
                        />
                        <span>Koraci i labovi</span>
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                        {completedActionsCount}/{totalActions} ·{" "}
                        {completedLabsCount}/{totalLabs}
                      </dd>
                    </div>

                    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-[var(--shadow-border)]">
                      <dt className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <HelpCircle
                          aria-hidden="true"
                          className="size-3 shrink-0 text-primary-strong"
                        />
                        <span>Kvizovi i pogl.</span>
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                        {passedQuizCount}/{totalQuizzes} ·{" "}
                        {completedChaptersCount}/{totalChapters}
                      </dd>
                    </div>

                    <div className="min-w-0 rounded-lg bg-card px-2.5 py-2 shadow-[var(--shadow-border)]">
                      <dt className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Scale
                          aria-hidden="true"
                          className="size-3 shrink-0 text-chart-2"
                        />
                        <span>Oprema i zad.</span>
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                        {completedEquipmentCount}/{totalEquipment} ·{" "}
                        {completedMissionStepsCount}/{totalMissionSteps}
                      </dd>
                    </div>
                  </dl>

                  <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
                    <input
                      checked={includeNotesInExport}
                      className="course-checkbox mt-0.5"
                      onChange={(event) =>
                        setIncludeNotesInExport(event.target.checked)
                      }
                      type="checkbox"
                    />
                    <span>
                      Uključi osobne bilješke u izvoz (.md / JSON) — izvoz je
                      nešifriran tekst.
                    </span>
                  </label>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong"
                      onClick={handleExportStudyJournalMarkdown}
                      title="Preuzmi čitljivi Markdown izvještaj"
                      type="button"
                    >
                      <FileDown className="size-3.5" />
                      <span>Dnevnik (.md)</span>
                    </button>
                    <button
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong"
                      onClick={handleExportProgress}
                      type="button"
                    >
                      <Download className="size-3.5" />
                      <span>JSON</span>
                    </button>
                    <button
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong"
                      onClick={() => fileInputRef.current?.click()}
                      type="button"
                    >
                      <Upload className="size-3.5" />
                      <span>Uvezi</span>
                    </button>
                    <button
                      className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:text-[var(--destructive-text)]"
                      onClick={() => {
                        setPendingImport(null)
                        setConfirmReset(true)
                      }}
                      type="button"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>Reset</span>
                    </button>
                    <input
                      accept="application/json"
                      className="hidden"
                      onChange={handleImportProgress}
                      ref={fileInputRef}
                      type="file"
                    />
                  </div>
                  {confirmReset ? (
                    <div
                      className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2 text-xs text-foreground"
                      role="alert"
                    >
                      <span>Obrisati sav spremljeni napredak i bilješke?</span>
                      <button
                        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-destructive px-3 py-1 font-semibold text-white"
                        onClick={handleConfirmReset}
                        type="button"
                      >
                        Potvrdi reset
                      </button>
                      <button
                        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-background px-3 py-1 font-medium text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                        onClick={() => setConfirmReset(false)}
                        type="button"
                      >
                        Odustani
                      </button>
                    </div>
                  ) : null}
                  {pendingImport ? (
                    <div
                      className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-primary/35 bg-card px-3 py-2 text-xs text-foreground"
                      role="alert"
                    >
                      <span>Uvoz će zamijeniti trenutni napredak i bilješke.</span>
                      <button
                        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-[var(--cta-bg)] px-3 py-1 font-semibold text-[var(--cta-fg)]"
                        onClick={handleConfirmImport}
                        type="button"
                      >
                        Zamijeni trenutni napredak
                      </button>
                      <button
                        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-background px-3 py-1 font-medium text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                        onClick={() => setPendingImport(null)}
                        type="button"
                      >
                        Odustani
                      </button>
                    </div>
                  ) : null}
                  {importError ? (
                    <p
                      className="mt-2 text-xs font-medium text-[var(--destructive-text)]"
                      role="alert"
                    >
                      {importError}
                    </p>
                  ) : null}
                  {storageError ? (
                    <p
                      className="mt-2 text-xs font-medium text-[var(--destructive-text)]"
                      role="alert"
                    >
                      {storageError}
                    </p>
                  ) : null}
                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    Kvačice i bilješke ostaju nešifrirano lokalno u tvom
                    pregledniku.
                  </p>
                </details>
              </aside>
            </div>
          </div>
          </section>
        </div>

        <nav
          aria-label="Brza navigacija tečajem"
          className="mx-auto mt-5 max-w-7xl px-5 sm:px-8"
        >
          <ul className="flex flex-wrap items-center gap-2 text-xs font-semibold sm:text-sm">
            {[
              ["#uvod", "Uvod"],
              ["#kurikulum", "Lekcije"],
              ["#interaktivni-labovi", "Labovi"],
              ["#oprema", "Oprema"],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  className="inline-flex min-h-10 items-center rounded-full bg-card px-4 py-1.5 text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:text-foreground hover:shadow-[var(--shadow-border-hover)]"
                  href={href}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 sm:pt-10">
          {/* Ritam Kohorte #1 */}
          <section className="grid scroll-mt-24 gap-5 md:grid-cols-3" id="uvod">
            {cohortSchedule.map((item) => (
              <article
                className="rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]"
                key={item.period}
              >
                <div className="flex items-center gap-3">
                  <CoursePictogram
                    size="md"
                    tone={item.pictogramTone}
                    topic={item.pictogramTopic}
                  />
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
                    <Calendar
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                    <span>{item.period}</span>
                  </p>
                </div>
                <h2 className="mt-3.5 text-xl font-semibold tracking-[-0.03em] text-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.detail}
                </p>
              </article>
            ))}
          </section>

          {/* Interactive 4-Zone System X-Ray */}
          <div className="mt-12">
            <CourseSystemXray onSelectLessonId={selectLessonById} />
          </div>

          {/* Tri razine skrbništva & Oprema sustava + <= 1/60 Kalkulator */}
          <section
            className="mt-12 rounded-[1.75rem] bg-card px-5 py-8 shadow-[var(--shadow-border)] sm:px-8 sm:py-10"
            id="oprema"
          >
            <div className="flex items-start gap-3.5">
              <CoursePictogram
                className="mt-0.5"
                size="lg"
                tone="teal"
                topic="scale-budget"
              />
              <div className="min-w-0 max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                  Tri razine skrbništva &amp; Oprema sustava (≤ 1/60)
                </p>
                <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.04em] text-foreground">
                  Gdje stoji novčanik i što ti treba od opreme
                </h2>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
                  Na samom laptopu ne čuvamo ništa: dugoročni ključevi stoje u{" "}
                  <strong>
                    Bitcoin Core novčaniku šifriranom u GPG-u (<code>.gpg</code>)
                  </strong>
                  , dok offline RAM-only Vault laptop služi samo za kreiranje
                  novčanika i potpisivanje transakcija — uz ukupan trošak opreme
                  ispod <strong>jedne šezdesetine (≤ 1/60)</strong> tvoje
                  ušteđevine.
                </p>
              </div>
            </div>

            {/* 3 Custody Tiers */}
            <div className="mt-7 grid gap-4 lg:grid-cols-3">
              {custodyTiers.map((tierItem) => (
                <article
                  className="flex flex-col justify-between rounded-[1.5rem] bg-background/85 px-5 py-6 shadow-[var(--shadow-border)] sm:px-6"
                  key={tierItem.tier}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <CoursePictogram
                        size="md"
                        tone={tierItem.pictogramTone}
                        topic={tierItem.pictogramTopic}
                      />
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
                        {tierItem.tier}
                      </p>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-foreground">
                      {tierItem.title}
                    </h3>
                    <p className="mt-2 rounded-lg bg-card px-3 py-1.5 font-mono text-xs font-medium text-foreground shadow-[var(--shadow-border)]">
                      {tierItem.tool}
                    </p>
                    <p className="mt-3 text-xs leading-6 text-muted-foreground sm:text-sm">
                      {tierItem.purpose}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-border/65 pt-3 text-xs leading-6 text-foreground">
                    <strong>Tok u praksi:</strong> {tierItem.replenishment}
                  </p>
                </article>
              ))}
            </div>

            {/* Interactive <= 1/60 Hardware Budget Calculator */}
            <div className="mt-7 rounded-[1.5rem] bg-background/85 px-5 py-6 shadow-[var(--shadow-border)] sm:px-7">
              <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <label
                    className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-semibold text-foreground"
                    htmlFor="btc-savings-slider"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CoursePictogram
                        size="xs"
                        tone="amber"
                        topic="scale-budget"
                      />
                      <span>
                        Okvirna vrijednost tvoje Bitcoin ušteđevine (pravilo ≤
                        1/60)
                      </span>
                    </span>
                    <span className="font-mono text-base text-primary-strong tabular-nums">
                      {btcSavingsEur.toLocaleString("hr-HR")} € (~
                      {approxBits.toLocaleString("hr-HR")} bits)
                    </span>
                  </label>
                  <input
                    className="mt-3 min-h-11 w-full cursor-pointer accent-[var(--primary)]"
                    id="btc-savings-slider"
                    max={120000}
                    min={1500}
                    onChange={(event) =>
                      setBtcSavingsEur(Number(event.target.value))
                    }
                    step={1500}
                    type="range"
                    value={btcSavingsEur}
                  />
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    Iznos ostaje samo u ovoj sesiji i ne sprema se u preglednik.
                    Napomena o jedinicama:{" "}
                    <strong>1 BTC = 1.000.000 bits</strong> (1 bit = 100
                    satoshija; izračun u bitsima prikazan je okvirno pri
                    referentnoj cijeni 1 BTC ≈ 90.000 €).
                  </p>
                </div>

                <div className="rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Maksimalni budžet za SVU opremu (1/60 = ~1,67 %)
                  </p>
                  <p className="mt-1.5 font-mono text-3xl font-semibold text-foreground tabular-nums">
                    ≤ {maxHardwareBudgetEur.toLocaleString("hr-HR")} €
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {maxHardwareBudgetEur < 120
                      ? "Uz ovaj iznos ne kupuj zasebna računala: vježbaj s postojećim laptopom i 2 USB sticka (~15–25 €), a fokus stavi na učenje i štednju."
                      : maxHardwareBudgetEur < 260
                        ? "Ovaj budžet pokriva USB stickove, vanjsku CD/DVD pržilicu + optičke medije i jedan jeftin rabljeni generički laptop za offline RAM Vault."
                        : "Budžet komotno pokriva puni dvoračunalni postav: dva rabljena generička laptopa (Node + offline RAM Vault), USB stickove i vanjsku CD/DVD pržilicu."}
                  </p>
                </div>
              </div>
            </div>

            {/* Equipment Checklist with Checkboxes + Thematic Pictograms (zero XP) */}
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CoursePictogram size="sm" tone="teal" topic="check-task" />
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground">
                    Checklista opreme sustava
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                  {completedEquipmentCount}/{totalEquipment} označeno spremnim
                </span>
              </div>

              <div className="mt-3.5 grid gap-3.5 md:grid-cols-2">
                {equipmentChecklistItems.map((eq, idx) => {
                  const checked = progress.completedEquipment.includes(eq.id)
                  const spansFull =
                    equipmentChecklistItems.length % 2 === 1 &&
                    idx === equipmentChecklistItems.length - 1
                  return (
                    <label
                      className={`flex cursor-pointer items-start gap-3.5 rounded-[1.25rem] px-5 py-4 shadow-[var(--shadow-border)] transition-colors ${
                        checked
                          ? "bg-chart-2/12 text-foreground"
                          : "bg-background/85 text-foreground hover:bg-background"
                      } ${spansFull ? "md:col-span-2" : ""}`}
                      key={eq.id}
                    >
                      <input
                        checked={checked}
                        className="course-checkbox mt-1.5"
                        onChange={() => toggleEquipmentItem(eq.id)}
                        type="checkbox"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary-strong">
                            <CoursePictogram
                              size="xs"
                              tone={eq.pictogramTone}
                              topic={eq.pictogramTopic}
                            />
                            <span>{eq.category}</span>
                          </span>
                          <span className="rounded-full bg-card px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground shadow-[var(--shadow-border)]">
                            {eq.costHint}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold leading-snug text-foreground">
                          {eq.title}
                        </p>
                        <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                          {eq.detail}
                        </p>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Split Course Player (#kurikulum — Sticky Left Chapter Outline with Filters + Right Active Lesson Stage) */}
          <section className="mt-14 scroll-mt-24" id="kurikulum">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <CoursePictogram
                  className="mt-1"
                  size="lg"
                  tone="amber"
                  topic="book-open"
                />
                <div className="min-w-0 max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Tjedan {currentWeekData.week} ·{" "}
                    {currentWeekData.totalDurationLabel}
                  </p>
                  <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                    Preglednik lekcija — Tjedan 1
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
                    Prati napredak na način koji ti najviše odgovara: po fazama
                    svake lekcije (video, PDF slajdovi, koraci, kviz), po
                    pojedinim minutama i poglavljima videa, kroz osobne bilješke
                    ili oznake za ponavljanje.
                  </p>
                </div>
              </div>

              {/* Mode switch: Step-by-Step vs All Published Week Lessons */}
              <div
                aria-label="Način prikaza lekcija"
                className="inline-flex rounded-full bg-card p-1 shadow-[var(--shadow-border)]"
                role="group"
              >
                <button
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === "step"
                      ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setViewMode("step")}
                  type="button"
                >
                  <BookOpen className="size-3.5" />
                  <span>Lekcija po lekcija</span>
                </button>
                <button
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === "all"
                      ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setViewMode("all")}
                  type="button"
                >
                  <LayoutList className="size-3.5" />
                  <span>Sve lekcije Tjedna 1</span>
                </button>
              </div>
            </div>

            {/* 2-Column Split Player */}
            <div
              className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-6 scroll-mt-24 xl:grid-cols-[19.5rem_minmax(0,1fr)]"
              id="aktivna-lekcija"
            >
              {/* Left Sticky Curriculum Navigator with Study Filters */}
              <aside
                aria-label="Navigacija kroz poglavlja i lekcije Tjedna 1"
                className="min-w-0 max-w-full rounded-[1.75rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] xl:sticky xl:top-24"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-4">
                  <div className="flex items-center gap-2.5">
                    <CoursePictogram
                      size="sm"
                      tone="amber"
                      topic="list-checks"
                    />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-strong">
                        Tjedan 1
                      </p>
                      <p className="mt-0.5 text-base font-semibold text-foreground">
                        {currentWeekData.shortLabel}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-background px-2.5 py-1 font-mono text-xs font-semibold text-foreground shadow-[var(--shadow-border)] tabular-nums">
                    {completedLessonsCount}/{weekLessons.length}
                  </span>
                </div>

                {/* Filter buttons: Sve | Preostalo | Za ponavljanje */}
                <div
                  aria-label="Filtriraj popis lekcija"
                  className="mt-3.5 grid grid-cols-3 gap-1 rounded-xl bg-background p-1 shadow-[var(--shadow-border)]"
                  role="group"
                >
                  {(
                    [
                      ["all", `Sve (${weekLessons.length})`],
                      [
                        "remaining",
                        `Preostalo (${weekLessons.length - completedLessonsCount})`,
                      ],
                      ["flagged", `Ponovi (${flaggedLessonsCount})`],
                    ] as const
                  ).map(([filterKey, label]) => (
                    <button
                      aria-pressed={sidebarFilter === filterKey}
                      className={`min-h-8 cursor-pointer rounded-lg px-1.5 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                        sidebarFilter === filterKey
                          ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      key={filterKey}
                      onClick={() => setSidebarFilter(filterKey)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-5">
                  {chapterGroups.length === 0 ? (
                    <div className="rounded-xl bg-background/80 px-3.5 py-4 text-center text-xs leading-5 text-muted-foreground shadow-[var(--shadow-border)]">
                      {sidebarFilter === "flagged"
                        ? "Nijedna lekcija trenutno nije označena gumbom „Ponovi kasnije”."
                        : "Sve lekcije Tjedna 1 su označene završenima ✓"}
                    </div>
                  ) : null}

                  {chapterGroups.map((group) => {
                    const doneInGroup = group.lessons.filter(
                      (l) =>
                        lessonPhaseStatusMap.get(l.id)?.isFullyComplete ??
                        false,
                    ).length
                    const groupBadge = chapterGroupPictogram(group.title)

                    return (
                      <div key={group.title}>
                        <div className="flex items-center justify-between gap-2 px-1">
                          <div className="flex min-w-0 items-center gap-2">
                            <CoursePictogram
                              size="xs"
                              tone={groupBadge.tone}
                              topic={groupBadge.topic}
                            />
                            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              {group.title}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                            {doneInGroup}/{group.lessons.length}
                          </span>
                        </div>

                        <ol className="mt-2 space-y-1.5">
                          {group.lessons.map((lesson) => {
                            const isCurrent =
                              viewMode === "step" &&
                              activeLesson.id === lesson.id
                            const st = lessonPhaseStatusMap.get(lesson.id)
                            const done = st?.isFullyComplete ?? false
                            const phasesCompleted = st?.phasesCompleted ?? 0

                            return (
                              <li key={lesson.id}>
                                <button
                                  aria-current={isCurrent ? "step" : undefined}
                                  className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-[background-color,color,scale] duration-150 active:scale-[0.98] motion-reduce:transition-none ${
                                    isCurrent
                                      ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                                      : "bg-background/75 text-foreground hover:bg-background"
                                  }`}
                                  onClick={() => selectLessonById(lesson.id)}
                                  type="button"
                                >
                                  <div className="flex min-w-0 items-center gap-2">
                                    <span
                                      className={`shrink-0 font-mono text-[11px] font-bold ${
                                        isCurrent
                                          ? "text-[var(--cta-fg)]"
                                          : "text-primary-strong"
                                      }`}
                                    >
                                      {lesson.id}
                                    </span>
                                    <span className="truncate">
                                      {lesson.title}
                                    </span>
                                  </div>
                                  <span className="flex shrink-0 items-center gap-1.5">
                                    {st?.isFlagged ? (
                                      <Bookmark
                                        className={`size-3.5 shrink-0 fill-current ${
                                          isCurrent
                                            ? "text-[var(--cta-fg)]"
                                            : "text-primary-strong"
                                        }`}
                                      />
                                    ) : null}
                                    {done ? (
                                      <CheckCircle2
                                        className={`size-4 shrink-0 ${
                                          isCurrent
                                            ? "text-[var(--cta-fg)]"
                                            : "text-chart-2"
                                        }`}
                                      />
                                    ) : (
                                      <span
                                        className={`font-mono text-[10px] tabular-nums ${
                                          isCurrent
                                            ? "text-[var(--cta-fg)]/85"
                                            : "text-muted-foreground"
                                        }`}
                                        title={`${phasesCompleted} od 4 faze odrađeno`}
                                      >
                                        {phasesCompleted > 0
                                          ? `${phasesCompleted}/4`
                                          : lesson.duration}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        </ol>
                      </div>
                    )
                  })}
                </div>

                {/* Locked Drip Roadmap Preview (non-clickable, zero RPG titles) */}
                {lockedWeeks.length ? (
                  <div className="mt-6 border-t border-border/70 pt-4">
                    <div className="flex items-center gap-2 px-1">
                      <CoursePictogram
                        size="xs"
                        tone="espresso"
                        topic="calendar-lock"
                      />
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Slijedi po rasporedu (Drip)
                      </p>
                    </div>
                    <ul className="mt-2.5 space-y-1.5">
                      {lockedWeeks.map((lw) => (
                        <li
                          className="flex items-center justify-between gap-2 rounded-xl bg-muted/45 px-3 py-2 text-xs text-muted-foreground"
                          key={lw.week}
                        >
                          <span className="truncate">
                            <strong>Tjedan {lw.week}:</strong> {lw.shortLabel}
                          </span>
                          <Lock
                            aria-label="Zaključano do objave"
                            className="size-3.5 shrink-0 opacity-75"
                          />
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 px-1 text-[11px] leading-4 text-muted-foreground">
                      Slajdovi, videi i vježbe otključavaju se tek kad pojedini
                      tjedan bude javno objavljen.
                    </p>
                  </div>
                ) : null}
              </aside>

              {/* Right Active Lesson Stage */}
              <div className="min-w-0 max-w-full space-y-6">
                <div className="min-w-0 max-w-full rounded-[1.75rem] bg-card px-4 py-5 shadow-[var(--shadow-border)] sm:px-7 sm:py-6">
                  {/* Mobile/tablet quick horizontal stepper */}
                  <div
                    aria-label="Brzi odabir lekcija Tjedna 1"
                    className="course-tablist mb-5 gap-1 xl:hidden"
                    role="tablist"
                  >
                    {weekLessons.map((lesson, idx) => {
                      const st = lessonPhaseStatusMap.get(lesson.id)
                      const done = st?.isFullyComplete ?? false
                      const selected =
                        viewMode === "step" && activeLesson.id === lesson.id

                      return (
                        <button
                          aria-controls="course-lesson-panel"
                          aria-selected={selected}
                          className="course-tab"
                          id={`course-tab-${lesson.id}`}
                          key={lesson.id}
                          onClick={() => {
                            setActiveLessonId(lesson.id)
                            setViewMode("step")
                          }}
                          onKeyDown={(event) => handleCourseTabKeyDown(event, idx)}
                          ref={(node) => {
                            if (node) tabRefs.current.set(lesson.id, node)
                            else tabRefs.current.delete(lesson.id)
                          }}
                          role="tab"
                          tabIndex={selected ? 0 : -1}
                          type="button"
                        >
                          {done ? (
                            <CheckCircle2 className="size-4 shrink-0 text-chart-2" />
                          ) : st?.isFlagged ? (
                            <Bookmark className="size-3.5 shrink-0 fill-primary text-primary-strong" />
                          ) : (
                            <span className="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
                          )}
                          <span className="font-mono text-xs font-semibold">
                            {lesson.id}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Lesson Card(s) */}
                  <div
                    aria-labelledby={
                      viewMode === "step"
                        ? `course-tab-${activeLesson.id}`
                        : undefined
                    }
                    className="space-y-6"
                    id="course-lesson-panel"
                    role={viewMode === "step" ? "tabpanel" : undefined}
                  >
                    {displayedLessons.map((lesson) => renderLessonCard(lesson))}
                  </div>

                  {/* Weekly Practical Assignment Checklist (each step checkable!) */}
                  <div className="callout-accent mt-8 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 max-w-3xl">
                        <div className="flex items-center gap-2.5">
                          <CoursePictogram
                            size="sm"
                            tone="amber"
                            topic="check-task"
                          />
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                            Završni praktični zadatak Tjedna{" "}
                            {currentWeekData.week} ({completedMissionStepsCount}
                            /{currentWeekData.missionSteps.length} koraka)
                          </p>
                        </div>
                        <h3 className="mt-2 text-xl font-semibold text-foreground">
                          {currentWeekData.missionTitle}
                        </h3>
                      </div>

                      <button
                        className={`inline-flex min-h-11 w-full max-w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-center text-sm font-semibold transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:w-auto ${
                          completedMissionStepsCount ===
                          currentWeekData.missionSteps.length
                            ? "bg-chart-2 text-white"
                            : "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)]"
                        }`}
                        onClick={() => toggleWholeMission(currentWeekData.week)}
                        type="button"
                      >
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {completedMissionStepsCount ===
                          currentWeekData.missionSteps.length
                            ? "Završni zadatak odrađen ✓"
                            : "Označi sve korake zadatka"}
                        </span>
                      </button>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {currentWeekData.missionSteps.map((step, idx) => {
                        const key = missionStepKey(currentWeekData.week, idx)
                        const checked =
                          progress.completedMissions.includes(
                            currentWeekData.week,
                          ) || progress.completedMissionSteps.includes(key)

                        return (
                          <label
                            className={`flex min-h-11 cursor-pointer items-start gap-3.5 rounded-xl px-4 py-3 text-sm leading-6 shadow-[var(--shadow-border)] transition-colors ${
                              checked
                                ? "bg-chart-2/14 text-foreground"
                                : "bg-card/90 text-foreground hover:bg-card"
                            }`}
                            key={key}
                          >
                            <input
                              checked={checked}
                              className="course-checkbox mt-1"
                              onChange={() =>
                                toggleMissionStep(currentWeekData.week, idx)
                              }
                              type="checkbox"
                            />
                            <span>{step}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Interaktivni Simulatori Tjedna 1 with Completion Tracking */}
          <section
            className="mt-16 scroll-mt-24 space-y-8"
            id="interaktivni-labovi"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <CoursePictogram
                  className="mt-1"
                  size="lg"
                  tone="teal"
                  topic="dice-entropy"
                />
                <div className="min-w-0 max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Interaktivni laboratoriji · Tjedan 1 ({completedLabsCount}/
                    {totalLabs} isprobano)
                  </p>
                  <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                    Provjeri brojeve i mehanizme vlastitim rukama
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
                    Isprobaj svaki od tri simulatora ispod i označi kvačicom
                    kada si prošao vježbu.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {PUBLISHED_LABS.map((lab) => {
                  const done = progress.completedLabs.includes(lab.id)
                  return (
                    <button
                      className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-[var(--shadow-border)] transition-colors ${
                        done
                          ? "bg-chart-2/15 text-foreground"
                          : "bg-card text-muted-foreground hover:text-foreground"
                      }`}
                      key={lab.id}
                      onClick={() => jumpToLab(lab.id)}
                      type="button"
                    >
                      {done ? (
                        <CheckCircle2 className="size-3.5 text-chart-2" />
                      ) : (
                        <span className="size-2 rounded-full bg-muted-foreground/50" />
                      )}
                      <span>{lab.shortLabel}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <AttackerRoiLab
              isCompleted={progress.completedLabs.includes("lab-roi")}
              onToggleComplete={() => toggleLabComplete("lab-roi")}
            />
            <Bip39AndBudgetLab
              isCompleted={progress.completedLabs.includes("lab-bip39-budget")}
              onToggleComplete={() => toggleLabComplete("lab-bip39-budget")}
            />
            <CoreDefenseAndRbfLab
              isCompleted={progress.completedLabs.includes("lab-core-defense")}
              onToggleComplete={() => toggleLabComplete("lab-core-defense")}
            />
          </section>

          {/* Zapelo je? + Q&A Generator */}
          <section
            className="mt-16 grid gap-8 lg:grid-cols-12"
            id="qa-seminar"
          >
            <div className="rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8 lg:col-span-7">
              <div className="flex items-start gap-3.5">
                <CoursePictogram
                  className="mt-0.5"
                  size="lg"
                  tone="amber"
                  topic="quiz-brain"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Zapelo je? Najčešći problemi
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
                    Brza pomoć za BIOS, USB, disk i hardver
                  </h2>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {troubleshootingItems.map((item) => (
                  <details
                    className="rounded-[1.25rem] bg-background/85 px-5 py-3 shadow-[var(--shadow-border)]"
                    key={item.question}
                  >
                    <summary className="disclosure-summary cursor-pointer text-sm font-semibold text-foreground sm:text-base">
                      <span className="inline-flex min-w-0 items-center gap-3">
                        <CoursePictogram
                          size="xs"
                          tone="amber"
                          topic={item.pictogramTopic}
                        />
                        <span className="min-w-0">{item.question}</span>
                      </span>
                    </summary>
                    <p className="pb-2 pt-2 text-sm leading-7 text-muted-foreground">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8 lg:col-span-5">
              <div className="flex items-start gap-3.5">
                <CoursePictogram
                  className="mt-0.5"
                  size="lg"
                  tone="teal"
                  topic="qa-mic"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Tjedni Q&amp;A seminar za polaznike
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                    Pripremi pitanje unaprijed
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Označi lekciju Tjedna 1 i minutu gdje je zapelo, kopiraj
                strukturirano pitanje i pošalji ga u DvadesetJedan Telegram
                grupu — na Q&amp;A seminaru prvo obrađujemo unaprijed poslana
                pitanja.
              </p>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      className="block text-xs font-semibold text-foreground"
                      htmlFor="qa-lesson"
                    >
                      Lekcija (Tjedan 1)
                    </label>
                    <select
                      className="mt-1.5 min-h-11 w-full rounded-xl bg-background px-3 py-2.5 text-sm text-foreground shadow-[var(--shadow-border)]"
                      id="qa-lesson"
                      onChange={(event) =>
                        handleQaLessonChange(event.target.value)
                      }
                      value={qaLessonId}
                    >
                      {publishedLessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.id} — {l.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      className="block text-xs font-semibold text-foreground"
                      htmlFor="qa-minute"
                    >
                      Minuta u videu (MM:SS)
                    </label>
                    <input
                      aria-invalid={Boolean(qaMinuteError)}
                      className="mt-1.5 min-h-11 w-full rounded-xl bg-background px-3 py-2.5 font-mono text-sm text-foreground shadow-[var(--shadow-border)]"
                      id="qa-minute"
                      onChange={(event) => setQaMinute(event.target.value)}
                      placeholder="08:15"
                      type="text"
                      value={qaMinute}
                    />
                    {qaMinuteError ? (
                      <p
                        className="mt-1 text-xs font-medium text-[var(--destructive-text)]"
                        role="alert"
                      >
                        {qaMinuteError}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-foreground"
                    htmlFor="qa-question"
                  >
                    Tvoje pitanje (nikad ne dijeli adrese, ključeve ni iznose!)
                  </label>
                  <textarea
                    className="mt-1.5 min-h-24 w-full rounded-xl bg-background px-3.5 py-2.5 text-sm leading-6 text-foreground shadow-[var(--shadow-border)]"
                    id="qa-question"
                    onChange={(event) => setQaText(event.target.value)}
                    placeholder="Npr. U Lekciji 1.4C kod usporedbe KDF-a zanima me kako KeePassXC Argon2..."
                    value={qaText}
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform motion-reduce:transition-none ${
                      canCopyQa
                        ? "cursor-pointer bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)] active:scale-[0.96]"
                        : "cursor-not-allowed bg-[#e6e9ee] text-[#5b626e] dark:bg-[#232830] dark:text-[#8b93a1]"
                    }`}
                    disabled={!canCopyQa}
                    onClick={() => void handleCopyQa()}
                    type="button"
                  >
                    {copiedQa ? (
                      <>
                        <Check className="size-4" />
                        <span>Kopirano!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" />
                        <span>Kopiraj pitanje</span>
                      </>
                    )}
                  </button>
                  <ActionButton
                    external
                    href={COMMUNITY_URL}
                    icon={<Send className="size-4" />}
                  >
                    Otvori Telegram
                  </ActionButton>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  Pitanje kopiraš u javnu Telegram grupu — provjeri da ne
                  sadrži iznose, adrese, imena datoteka ni seed riječi.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-border/75 pt-5 text-xs text-muted-foreground">
                <a
                  className="underline underline-offset-4 hover:text-primary-strong"
                  href={LIVESTREAM_URL}
                >
                  Redovni nedjeljni livestream (14:00)
                </a>
                <span>·</span>
                <a
                  className="underline underline-offset-4 hover:text-primary-strong"
                  href={SAFETY_URL}
                >
                  Osnove sigurnosti
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
    </Layout>
  )
}
