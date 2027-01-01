import fs from "node:fs/promises"
import fsSync from "node:fs"
import path from "node:path"

import sharp from "sharp"

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function wrapLines(text, maxCharsPerLine, maxLines) {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!words.length) return []

  const lines = []
  let current = ""

  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]
    const next = current ? `${current} ${word}` : word

    if (next.length <= maxCharsPerLine) {
      current = next
      continue
    }

    if (current) {
      lines.push(current)
      current = word
    } else {
      lines.push(word.slice(0, maxCharsPerLine - 1) + "…")
      current = ""
    }

    if (lines.length === maxLines) {
      const last = lines[maxLines - 1]
      lines[maxLines - 1] =
        last.length >= maxCharsPerLine
          ? `${last.slice(0, maxCharsPerLine - 1).trim()}…`
          : `${last}…`
      return lines
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current)
    } else {
      const last = lines[maxLines - 1]
      lines[maxLines - 1] = `${last.slice(0, maxCharsPerLine - 1).trim()}…`
    }
  }

  return lines
}

export function buildOgSvg({ eyebrow, title, subtitle, hasArtwork = false }) {
  const normalizedEyebrow = String(eyebrow || "").trim()
  const normalizedTitle = String(title || "").trim()
  const showEyebrow =
    Boolean(normalizedEyebrow) &&
    normalizedEyebrow.toLocaleLowerCase("hr-HR") !==
      normalizedTitle.toLocaleLowerCase("hr-HR")

  const titleMaxChars = hasArtwork ? 20 : 28
  const subtitleMaxChars = hasArtwork ? 38 : 64
  const titleLines = wrapLines(normalizedTitle, titleMaxChars, 3)
  const subtitleLines = wrapLines(subtitle, subtitleMaxChars, 3)
  const titleFontSize =
    titleLines.length >= 3 ? (hasArtwork ? 46 : 50) : hasArtwork ? 54 : 58
  const titleLineHeight =
    titleLines.length >= 3 ? (hasArtwork ? 56 : 62) : hasArtwork ? 64 : 70
  const titleStartY = showEyebrow ? 248 : 220
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 26

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0d0f12"/>
  <rect x="36" y="36" width="1128" height="558" rx="28" fill="#15181d" stroke="#262b34" stroke-width="2"/>

  <g transform="translate(86, 94)">
    <circle cx="10" cy="10" r="8" fill="#f7931a"/>
    <text x="32" y="17" fill="#f3f4f6" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="3.5">DVADESETJEDAN</text>
  </g>

  ${
    showEyebrow
      ? `<text x="86" y="172" fill="#f7931a" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="2.4">${escapeXml(normalizedEyebrow.toUpperCase())}</text>`
      : ""
  }

  <text x="86" y="${titleStartY}" fill="#f3f4f6" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="${titleFontSize}" font-weight="700" letter-spacing="-1">
    ${titleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : titleLineHeight}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>

  ${
    subtitleLines.length
      ? `<text x="86" y="${subtitleStartY}" fill="#b0b8c4" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="24" font-weight="400">
    ${subtitleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : 35}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>`
      : ""
  }

  <line x1="86" y1="522" x2="${hasArtwork ? 650 : 1114}" y2="522" stroke="#2f3744" stroke-width="1.5"/>
  <text x="86" y="558" fill="#f7931a" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="21" font-weight="700">dvadesetjedan.com</text>
  <text x="${hasArtwork ? 650 : 1114}" y="558" text-anchor="end" fill="#9ca3af" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="19">Bitcoin-only zajednica</text>
</svg>`
}

function buildTextOverlaySvg({ eyebrow, title, subtitle }) {
  const normalizedEyebrow = String(eyebrow || "").trim()
  const normalizedTitle = String(title || "").trim()
  const showEyebrow =
    Boolean(normalizedEyebrow) &&
    normalizedEyebrow.toLocaleLowerCase("hr-HR") !==
      normalizedTitle.toLocaleLowerCase("hr-HR")

  const titleLines = wrapLines(normalizedTitle, 20, 3)
  const subtitleLines = wrapLines(subtitle, 38, 3)
  const titleFontSize = titleLines.length >= 3 ? 46 : 54
  const titleLineHeight = titleLines.length >= 3 ? 56 : 64
  const titleStartY = showEyebrow ? 248 : 220
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 26

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="left-scrim" x1="0%" x2="100%" y1="0%" y2="0%">
      <stop offset="0%" stop-color="#15181d" stop-opacity="0.98"/>
      <stop offset="52%" stop-color="#15181d" stop-opacity="0.92"/>
      <stop offset="72%" stop-color="#15181d" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#15181d" stop-opacity="0.06"/>
    </linearGradient>
    <clipPath id="card-clip">
      <rect x="36" y="36" width="1128" height="558" rx="28"/>
    </clipPath>
  </defs>
  <rect x="36" y="36" width="1128" height="558" rx="28" fill="url(#left-scrim)" clip-path="url(#card-clip)"/>
  <rect x="36" y="36" width="1128" height="558" rx="28" fill="none" stroke="#2c3340" stroke-width="2"/>

  <g transform="translate(86, 94)">
    <circle cx="10" cy="10" r="8" fill="#f7931a"/>
    <text x="32" y="17" fill="#f3f4f6" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="3.5">DVADESETJEDAN</text>
  </g>

  ${
    showEyebrow
      ? `<text x="86" y="172" fill="#f7931a" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="2.4">${escapeXml(normalizedEyebrow.toUpperCase())}</text>`
      : ""
  }

  <text x="86" y="${titleStartY}" fill="#f3f4f6" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="${titleFontSize}" font-weight="700" letter-spacing="-1">
    ${titleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : titleLineHeight}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>

  ${
    subtitleLines.length
      ? `<text x="86" y="${subtitleStartY}" fill="#cbd5e1" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="24" font-weight="400">
    ${subtitleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : 35}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>`
      : ""
  }

  <line x1="86" y1="522" x2="640" y2="522" stroke="#364152" stroke-width="1.5"/>
  <text x="86" y="558" fill="#f7931a" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="21" font-weight="700">dvadesetjedan.com</text>
  <text x="640" y="558" text-anchor="end" fill="#cbd5e1" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="19">Bitcoin-only zajednica</text>
</svg>`
}

async function renderOgBuffer({ eyebrow, title, subtitle, artworkPath }) {
  const exists = artworkPath && fsSync.existsSync(artworkPath)
  if (!exists) {
    const svg = buildOgSvg({ eyebrow, title, subtitle, hasArtwork: false })
    return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer()
  }

  const PANEL_W = 600
  const PANEL_H = 558
  const PANEL_LEFT = 564
  const PANEL_TOP = 36

  const rightClipMask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_W}" height="${PANEL_H}">
      <defs>
        <linearGradient id="fade" x1="0%" x2="100%" y1="0%" y2="0%">
          <stop offset="0%" stop-color="white" stop-opacity="0"/>
          <stop offset="28%" stop-color="white" stop-opacity="0.72"/>
          <stop offset="52%" stop-color="white" stop-opacity="1"/>
          <stop offset="100%" stop-color="white" stop-opacity="1"/>
        </linearGradient>
        <clipPath id="rclip">
          <rect x="-40" y="0" width="${PANEL_W + 40}" height="${PANEL_H}" rx="28"/>
        </clipPath>
      </defs>
      <rect x="0" y="0" width="${PANEL_W}" height="${PANEL_H}" fill="url(#fade)" clip-path="url(#rclip)"/>
    </svg>`,
  )

  const artLayer = await sharp(artworkPath)
    .resize(PANEL_W, PANEL_H, { fit: "cover", position: "center" })
    .modulate({ saturation: 1.08, brightness: 0.96 })
    .composite([{ input: rightClipMask, blend: "dest-in" }])
    .png()
    .toBuffer()

  const baseSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#0d0f12"/>
    <rect x="36" y="36" width="1128" height="558" rx="28" fill="#15181d"/>
  </svg>`

  const textOverlay = Buffer.from(
    buildTextOverlaySvg({ eyebrow, title, subtitle }),
  )

  return sharp(Buffer.from(baseSvg))
    .composite([
      { input: artLayer, left: PANEL_LEFT, top: PANEL_TOP },
      { input: textOverlay, left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer()
}

function firstExisting(publicDir, relPaths) {
  for (const rel of relPaths) {
    if (!rel) continue
    const full = path.join(publicDir, rel)
    if (fsSync.existsSync(full)) return full
  }
  return null
}

function resolveOgArtworkPath(publicDir, route) {
  const defaultEmblem = "images/pages/og-default-emblem.jpg"

  if (route.path === "/o-projektu/") {
    return firstExisting(publicDir, [defaultEmblem])
  }
  if (route.path === "/pokreni-meetup/") {
    return firstExisting(publicDir, [
      "images/events/Rab meetup 2022.37.jpeg",
      defaultEmblem,
    ])
  }
  if (route.path === "/zajednica/") {
    return firstExisting(publicDir, [
      "images/events/btc van visit belgrade 2023.23.jpeg",
      defaultEmblem,
    ])
  }
  if (route.path === "/pocni-ovdje/") {
    return firstExisting(publicDir, ["images/pages/pocni-ovdje.jpg", defaultEmblem])
  }
  if (route.path === "/sigurnost/") {
    return firstExisting(publicDir, ["images/pages/sigurnost.jpg", defaultEmblem])
  }
  if (route.path === "/iz-zajednice/" || route.path === "/livestream/") {
    return firstExisting(publicDir, ["images/pages/iz-zajednice.jpg", defaultEmblem])
  }
  if (route.path === "/doprinesi/") {
    return firstExisting(publicDir, ["images/pages/doprinesi.jpg", defaultEmblem])
  }
  if (route.path === "/resursi/" || route.path === "/clanci/") {
    return firstExisting(publicDir, ["images/pages/resursi.jpg", defaultEmblem])
  }
  if (route.path === "/faq/") {
    return firstExisting(publicDir, ["images/pages/faq.jpg", defaultEmblem])
  }
  if (route.path === "/bitcoin-core-tecaj/") {
    return firstExisting(publicDir, [
      "images/course/hero-trezor-laptop.webp",
      defaultEmblem,
    ])
  }
  if (route.path === "/dogadaji/") {
    return firstExisting(publicDir, [
      "images/events/belgrade bitcoin meetup 2024.jpeg",
      defaultEmblem,
    ])
  }
  if (route.path === "/gradovi/") {
    return firstExisting(publicDir, ["images/cities/beograd.jpg", defaultEmblem])
  }
  if (route.type === "city" && route.slug) {
    return firstExisting(publicDir, [
      `images/cities/${route.slug}.jpg`,
      defaultEmblem,
    ])
  }
  if (route.type === "event" && route.citySlug) {
    return firstExisting(publicDir, [
      `images/cities/${route.citySlug}.jpg`,
      defaultEmblem,
    ])
  }
  if (route.type === "communityProject") {
    if (route.slug === "bitcoin-drustvo-slovenije") {
      return firstExisting(publicDir, [
        "images/cities/ljubljana.jpg",
        "images/pages/iz-zajednice.jpg",
        defaultEmblem,
      ])
    }
    if (route.slug === "villa-btc") {
      return firstExisting(publicDir, [
        "events/villa-btc-split-podstrana.jpg",
        "images/pages/iz-zajednice.jpg",
        defaultEmblem,
      ])
    }
    if (
      route.slug === "bitcoin-diploma-na-nasem-jeziku" ||
      route.slug === "lux-bitcoin-clanci-i-prijevodi"
    ) {
      return firstExisting(publicDir, ["images/pages/resursi.jpg", defaultEmblem])
    }
    return firstExisting(publicDir, ["images/pages/iz-zajednice.jpg", defaultEmblem])
  }

  return firstExisting(publicDir, [defaultEmblem])
}

export function buildDefaultSocialPreviewSvg() {
  return buildOgSvg({
    eyebrow: "Bitcoin-only · Balkan",
    title: "DvadesetJedan",
    subtitle: "Podcast, susreti i Bitcoin zajednica na našim jezicima.",
  })
}

export function routeOgKey(route) {
  if (route.path === "/") return null
  if (route.type === "livestreamEpisode") return null
  if (
    route.image &&
    !/\/social-preview\.(svg|png)(?:[?#]|$)/i.test(route.image)
  ) {
    return null
  }

  return route.path.replace(/^\/|\/$/g, "").replace(/\//g, "-")
}

const coreEyebrows = {
  "/o-projektu/": "O PROJEKTU",
  "/pocni-ovdje/": "POČETNI PUT",
  "/sigurnost/": "ČUVANJE BITCOINA",
  "/bitcoin-core-tecaj/": "TEČAJ",
  "/clanci/": "ČLANCI",
  "/livestream/": "PODCAST",
  "/dogadaji/": "SUSRETI",
  "/gradovi/": "GRADOVI",
  "/pokreni-meetup/": "POKRENI SUSRET",
  "/zajednica/": "ZAJEDNICA",
  "/iz-zajednice/": "IZ ZAJEDNICE",
  "/doprinesi/": "DOPRINESI",
  "/faq/": "ČESTA PITANJA",
  "/resursi/": "RESURSI",
}

function ogEyebrow(route) {
  if (route.type === "article") return "Članak"
  if (route.type === "city") return "Grad"
  if (route.type === "communityProject") return "Iz zajednice"
  if (route.type === "event") return "Susret"
  return coreEyebrows[route.path] ?? "DvadesetJedan"
}

export async function generateDefaultSocialPreview(publicDir) {
  const svg = buildDefaultSocialPreviewSvg()
  const svgPath = path.join(publicDir, "social-preview.svg")
  const pngPath = path.join(publicDir, "social-preview.png")
  const webpPath = path.join(publicDir, "social-preview.webp")
  const artworkPath = firstExisting(publicDir, [
    "images/pages/og-default-emblem.jpg",
  ])

  await fs.writeFile(svgPath, svg, "utf8")
  const pngBuffer = await renderOgBuffer({
    eyebrow: "Bitcoin-only · Balkan",
    title: "DvadesetJedan",
    subtitle: "Podcast, susreti i Bitcoin zajednica na našim jezicima.",
    artworkPath,
  })
  await fs.writeFile(pngPath, pngBuffer)
  await sharp(pngBuffer).webp({ quality: 90 }).toFile(webpPath)
}

export async function generateOgImages(
  distDir,
  routes,
  publicDir = path.resolve("public"),
) {
  const ogDir = path.join(distDir, "og")
  await fs.mkdir(ogDir, { recursive: true })

  let count = 0
  for (const route of routes) {
    const key = routeOgKey(route)
    if (!key) continue

    const cleanTitle = (route.ogTitle ?? route.title).split("|")[0].trim()
    const subtitle = route.ogDescription ?? route.description ?? ""
    const artworkPath = resolveOgArtworkPath(publicDir, route)
    const pngBuffer = await renderOgBuffer({
      eyebrow: ogEyebrow(route),
      title: cleanTitle,
      subtitle,
      artworkPath,
    })
    const outputPath = path.join(ogDir, `${key}.png`)
    await fs.writeFile(outputPath, pngBuffer)

    route.image = `/og/${key}.png`
    route.hasOgDimensions = true
    count += 1
  }

  return count
}
