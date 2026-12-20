import fs from "node:fs"
import path from "node:path"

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

  const newest = newEntries[0]
  const latestContent = `import type { EpisodeEntry } from "@/data/episodes"

export const latestEpisode: Pick<
  EpisodeEntry,
  "slug" | "title" | "youtubeUrl" | "publishedAt"
> = {
  slug: ${JSON.stringify(newest.slug)},
  title: ${JSON.stringify(newest.title)},
  youtubeUrl: ${JSON.stringify(newest.youtubeUrl)},
  publishedAt: ${JSON.stringify(newest.publishedAt)},
}
`
  fs.writeFileSync(LATEST_EPISODE_PATH, latestContent, "utf8")

  console.log(
    `Dodano ${newEntries.length} novih livestream epizoda: ${newEntries.map((e) => e.slug).join(", ")}`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
