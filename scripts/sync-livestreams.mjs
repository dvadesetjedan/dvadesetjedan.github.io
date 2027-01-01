import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { readSourceString } from "./read-source-string.mjs"

const CHANNEL_HANDLE = "dvadesetjedan"
const EPISODES_PATH = path.resolve("src/data/episodes.ts")
const LATEST_EPISODE_PATH = path.resolve("src/data/latestEpisode.ts")
const YT_API_BASE = "https://www.googleapis.com/youtube/v3"

async function ytGet(endpoint, params) {
  const apiKey = (process.env.YOUTUBE_API_KEY || "").trim()
  if (!apiKey) {
    throw new Error("Nedostaje environment varijabla YOUTUBE_API_KEY.")
  }
  const url = new URL(`${YT_API_BASE}/${endpoint}`)
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v))
  }
  url.searchParams.set("key", apiKey)

  const res = await fetch(url)
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`YouTube API HTTP ${res.status} (${endpoint}): ${text.slice(0, 500)}`)
  }
  return JSON.parse(text)
}

function formatZagrebDate(isoTimestamp) {
  if (!isoTimestamp) return null
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zagreb",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const get = (type) => parts.find((p) => p.type === type)?.value
  return `${get("year")}-${get("month")}-${get("day")}`
}

function parseChapters(description) {
  const chapters = []
  const re = /^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/
  for (const line of description.split(/\r?\n/)) {
    const match = line.trim().match(re)
    if (match) {
      chapters.push({ time: match[1], title: match[2].trim() })
    }
  }
  return chapters
}

function firstParagraph(description) {
  const trimmed = description.trim()
  if (!trimmed) return ""
  const blocks = trimmed.split(/\r?\n\s*\r?\n/)
  return blocks[0].replace(/\s*\r?\n\s*/g, " ").trim()
}

function serializeEntry(entry) {
  const lines = [
    "  {",
    `    slug: ${JSON.stringify(entry.slug)},`,
    `    title: ${JSON.stringify(entry.title)},`,
    `    summary: ${JSON.stringify(entry.summary)},`,
    `    description: ${JSON.stringify(entry.description)},`,
    `    youtubeUrl: ${JSON.stringify(entry.youtubeUrl)},`,
    `    publishedAt: ${JSON.stringify(entry.publishedAt)},`,
  ]
  if (entry.chapters && entry.chapters.length > 0) {
    lines.push("    chapters: [")
    for (const ch of entry.chapters) {
      lines.push(
        `      { time: ${JSON.stringify(ch.time)}, title: ${JSON.stringify(ch.title)} },`
      )
    }
    lines.push("    ],")
  }
  lines.push(`    needsShownotes: ${entry.needsShownotes},`)
  lines.push("  },")
  return lines.join("\n")
}

function extractEpisodeObjects(source, limit = 4) {
  const start = source.indexOf("export const episodes")
  if (start === -1) {
    throw new Error("Ne mogu pronaći `export const episodes` u episodes.ts")
  }
  const equalsIndex = source.indexOf("=", start)
  const arrayStart = equalsIndex === -1 ? -1 : source.indexOf("[", equalsIndex)
  if (arrayStart === -1) {
    throw new Error("Ne mogu pronaći početak niza `episodes` u episodes.ts")
  }

  const objects = []
  let depth = 0
  let objectStart = -1
  let inString = null
  let escaped = false
  let inLineComment = false
  let inBlockComment = false

  for (let i = arrayStart + 1; i < source.length; i += 1) {
    const ch = source[i]
    const next = source[i + 1]

    if (inLineComment) {
      if (ch === "\n") inLineComment = false
      continue
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false
        i += 1
      }
      continue
    }
    if (inString) {
      if (escaped) {
        escaped = false
      } else if (ch === "\\") {
        escaped = true
      } else if (ch === inString) {
        inString = null
      }
      continue
    }

    if (ch === "/" && next === "/") {
      inLineComment = true
      i += 1
      continue
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true
      i += 1
      continue
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inString = ch
      continue
    }
    if (ch === "{") {
      if (depth === 0) objectStart = i
      depth += 1
    } else if (ch === "}") {
      depth -= 1
      if (depth === 0 && objectStart >= 0) {
        objects.push(source.slice(objectStart, i + 1))
        objectStart = -1
        if (objects.length >= limit) break
      }
    } else if (ch === "]" && depth === 0) {
      break
    }
  }

  return objects
}

export function buildLatestEpisodeModule(episodesSource) {
  const objects = extractEpisodeObjects(episodesSource, 4)
  if (objects.length < 4) {
    throw new Error(
      `Očekivane su najmanje 4 epizode u src/data/episodes.ts, pronađeno: ${objects.length}.`
    )
  }

  const entries = objects.map((objectSource, index) => {
    const slug = readSourceString(objectSource, "slug")
    const title = readSourceString(objectSource, "title")
    const youtubeUrl = readSourceString(objectSource, "youtubeUrl")
    const publishedAt = readSourceString(objectSource, "publishedAt")
    if (!slug || !title || !youtubeUrl || !publishedAt) {
      throw new Error(
        `Epizoda #${index + 1} u src/data/episodes.ts nema obavezna polja za latestEpisode.ts.`
      )
    }
    const chapterCount = [
      ...objectSource.matchAll(/\btime:\s*"[^"]+"\s*,\s*title:\s*"/g),
    ].length
    return { slug, title, youtubeUrl, publishedAt, chapterCount }
  })

  const serialized = entries
    .map(
      (entry) => `  {
    slug: ${JSON.stringify(entry.slug)},
    title: ${JSON.stringify(entry.title)},
    youtubeUrl: ${JSON.stringify(entry.youtubeUrl)},
    publishedAt: ${JSON.stringify(entry.publishedAt)},
    chapterCount: ${entry.chapterCount},
  },`
    )
    .join("\n")

  return `import type { EpisodeEntry } from "@/data/episodes"

export type HomepageEpisodeSummary = Pick<
  EpisodeEntry,
  "slug" | "title" | "youtubeUrl" | "publishedAt"
> & {
  chapterCount: number
}

export const homepageEpisodes: readonly HomepageEpisodeSummary[] = [
${serialized}
]

export const latestEpisode: HomepageEpisodeSummary = homepageEpisodes[0]
`
}

async function main() {
  const source = fs.readFileSync(EPISODES_PATH, "utf8")
  const existingIds = new Set(
    [...source.matchAll(/youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)].map(
      (m) => m[1]
    )
  )
  const existingSlugs = new Set(
    [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1])
  )

  // 1. Dohvati uploads playlist ID za @dvadesetjedan (1 quota unit)
  const channelData = await ytGet("channels", {
    part: "contentDetails",
    forHandle: CHANNEL_HANDLE,
  })
  const uploadsPlaylistId =
    channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
  if (!uploadsPlaylistId) {
    throw new Error(`Nije pronađen uploads playlist za @${CHANNEL_HANDLE}.`)
  }

  // 2. Dohvati zadnjih 15 videa s kanala (1 quota unit)
  const playlistData = await ytGet("playlistItems", {
    part: "contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: 15,
  })
  const candidateIds = (playlistData.items || [])
    .map((item) => item.contentDetails?.videoId)
    .filter((id) => id && !existingIds.has(id))

  if (candidateIds.length === 0) {
    console.log("Nema novih videa na kanalu.")
    return
  }

  // 3. Dohvati detalje i filtriraj isključivo završene livestreamove (1 quota unit)
  const videosData = await ytGet("videos", {
    part: "snippet,liveStreamingDetails",
    id: candidateIds.join(","),
  })

  const finishedStreams = (videosData.items || []).filter(
    (v) =>
      v.liveStreamingDetails &&
      v.liveStreamingDetails.actualEndTime &&
      v.snippet?.liveBroadcastContent === "none"
  )

  if (finishedStreams.length === 0) {
    console.log("Nema novih završenih livestreamova za dodavanje.")
    return
  }

  const newEntries = []
  for (const video of finishedStreams) {
    const snippet = video.snippet || {}
    const live = video.liveStreamingDetails || {}
    const publishedAt =
      formatZagrebDate(live.actualStartTime) ||
      formatZagrebDate(snippet.publishedAt) ||
      formatZagrebDate(new Date().toISOString())

    let slug = `dvadesetjedan-livestream-${publishedAt}`
    if (existingSlugs.has(slug)) {
      let n = 2
      while (existingSlugs.has(`${slug}-${n}`)) n++
      slug = `${slug}-${n}`
    }
    existingSlugs.add(slug)

    const description = (snippet.description || "").trim()
    const summary = firstParagraph(description) || snippet.title
    const chapters = parseChapters(description)

    newEntries.push({
      slug,
      title: snippet.title,
      summary,
      description,
      youtubeUrl: `https://www.youtube.com/watch?v=${video.id}`,
      publishedAt,
      chapters,
      needsShownotes: chapters.length === 0,
    })
  }

  // Sortiraj od najnovijeg prema starijem
  newEntries.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

  const marker = "export const episodes: EpisodeEntry[] = [\n"
  const idx = source.indexOf(marker)
  if (idx === -1) {
    throw new Error("Ne mogu pronaći `export const episodes` u episodes.ts")
  }

  const insertAt = idx + marker.length
  const serialized = newEntries.map(serializeEntry).join("\n") + "\n"
  const updated = source.slice(0, insertAt) + serialized + source.slice(insertAt)

  fs.writeFileSync(EPISODES_PATH, updated, "utf8")

  const latestContent = buildLatestEpisodeModule(updated)
  fs.writeFileSync(LATEST_EPISODE_PATH, latestContent, "utf8")

  console.log(
    `Dodano ${newEntries.length} novih livestream epizoda: ${newEntries.map((e) => e.slug).join(", ")}`
  )
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
