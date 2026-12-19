import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const STREAMS_URL = "https://www.youtube.com/@dvadesetjedan/streams"
const EPISODES_PATH = path.resolve("src/data/episodes.ts")

function runYtDlp(args) {
  return execFileSync("yt-dlp", ["--no-update", ...args], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  })
}

function formatDate(raw) {
  if (!raw || !/^\d{8}$/.test(raw)) return null
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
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

function main() {
  const source = fs.readFileSync(EPISODES_PATH, "utf8")
  const existingIds = new Set(
    [...source.matchAll(/youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)].map(
      (m) => m[1]
    )
  )
  const existingSlugs = new Set(
    [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1])
  )

  const flatOut = runYtDlp([
    "--flat-playlist",
    "--playlist-end",
    "5",
    "--dump-json",
    STREAMS_URL,
  ])

  const candidates = flatOut
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((item) => item.id && !existingIds.has(item.id) && item.duration)

  if (candidates.length === 0) {
    console.log("Nema novih završenih livestreamova.")
    return
  }

  const newEntries = []
  for (const item of candidates) {
    const fullOut = runYtDlp([
      "--skip-download",
      "--dump-json",
      `https://www.youtube.com/watch?v=${item.id}`,
    ])
    const meta = JSON.parse(fullOut)
    if (meta.live_status !== "was_live") {
      console.log(`Preskačem ${item.id} (live_status=${meta.live_status}).`)
      continue
    }

    const publishedAt =
      formatDate(meta.release_date) ||
      formatDate(meta.upload_date) ||
      new Date().toISOString().slice(0, 10)

    let slug = `dvadesetjedan-livestream-${publishedAt}`
    if (existingSlugs.has(slug)) {
      let n = 2
      while (existingSlugs.has(`${slug}-${n}`)) n++
      slug = `${slug}-${n}`
    }
    existingSlugs.add(slug)

    const description = (meta.description || "").trim()
    const summary = firstParagraph(description) || meta.title
    const chapters = parseChapters(description)

    newEntries.push({
      slug,
      title: meta.title,
      summary,
      description,
      youtubeUrl: `https://www.youtube.com/watch?v=${item.id}`,
      publishedAt,
      chapters,
      needsShownotes: chapters.length === 0,
    })
  }

  if (newEntries.length === 0) {
    console.log("Nema novih was_live livestreamova za dodavanje.")
    return
  }

  // Sort newest first by publishedAt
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
  console.log(
    `Dodano ${newEntries.length} novih epizoda: ${newEntries.map((e) => e.slug).join(", ")}`
  )
}

main()
