import fs from "node:fs/promises"
import path from "node:path"

import sharp from "sharp"

const TARGET_DIRS = [
  "images/events",
  "images/cities",
  "images/articles",
  "events",
  "images/livestream",
]

const TARGET_FILES = [
  "images/bitcoin-kao-novac-beograd-2026-hero.png",
  "images/sava-centar-lighting.jpg",
]

const EXCLUDED_BASENAMES = new Set([
  "social-preview.png",
  "favicon.png",
  "bitcoin-favicon.png",
  "dvadesetjedan-logo.png",
  "dvadesetjedan-logo-dark.png",
  "bitcoin-logo.png",
])

const JPEG_THRESHOLD_BYTES = 150 * 1024
const PNG_THRESHOLD_BYTES = 250 * 1024

async function collectFiles(distDir) {
  const candidates = []

  for (const relDir of TARGET_DIRS) {
    const absDir = path.join(distDir, relDir)
    try {
      const entries = await fs.readdir(absDir, { withFileTypes: true })
      for (const entry of entries) {
        if (!entry.isFile()) continue
        if (EXCLUDED_BASENAMES.has(entry.name)) continue
        if (/\.(jpe?g|png)$/i.test(entry.name)) {
          candidates.push(path.join(absDir, entry.name))
        }
      }
    } catch {
      // Direktorij ne mora postojati u svakoj konfiguraciji.
    }
  }

  for (const relFile of TARGET_FILES) {
    const absFile = path.join(distDir, relFile)
    try {
      const stat = await fs.stat(absFile)
      if (stat.isFile()) candidates.push(absFile)
    } catch {
      // Datoteka ne mora postojati.
    }
  }

  return candidates
}

async function optimizeFile(filePath) {
  const stat = await fs.stat(filePath)
  const ext = path.extname(filePath).toLowerCase()
  const isJpeg = ext === ".jpg" || ext === ".jpeg"
  const isPng = ext === ".png"

  if (isJpeg && stat.size <= JPEG_THRESHOLD_BYTES) return 0
  if (isPng && stat.size <= PNG_THRESHOLD_BYTES) return 0
  if (!isJpeg && !isPng) return 0

  const tempPath = `${filePath}.tmp-${process.pid}-${Math.random().toString(36).slice(2)}`

  try {
    let pipeline = sharp(filePath)
      .rotate()
      .resize({ width: 1280, fit: "inside", withoutEnlargement: true })

    if (isJpeg) {
      pipeline = pipeline.jpeg({ quality: 72, mozjpeg: true })
    } else {
      pipeline = pipeline.png({
        compressionLevel: 9,
        palette: true,
        quality: 80,
        effort: 8,
      })
    }

    await pipeline.toFile(tempPath)
    const nextStat = await fs.stat(tempPath)

    if (nextStat.size > 0 && nextStat.size < stat.size) {
      await fs.rename(tempPath, filePath)
      return stat.size - nextStat.size
    }

    await fs.rm(tempPath, { force: true })
    return 0
  } catch (error) {
    await fs.rm(tempPath, { force: true })
    throw error
  }
}

export async function optimizeDistImages(distDir) {
  const files = await collectFiles(distDir)
  let index = 0
  let optimizedCount = 0
  let savedBytes = 0
  const concurrency = 8

  async function worker() {
    while (index < files.length) {
      const filePath = files[index++]
      const saved = await optimizeFile(filePath)
      if (saved > 0) {
        optimizedCount += 1
        savedBytes += saved
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, files.length) }, worker),
  )

  return { optimizedCount, savedBytes }
}
