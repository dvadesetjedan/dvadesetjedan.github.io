import fs from "node:fs/promises"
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

export function buildOgSvg({ eyebrow, title, subtitle }) {
  const normalizedEyebrow = String(eyebrow || "").trim()
  const normalizedTitle = String(title || "").trim()
  const showEyebrow =
    Boolean(normalizedEyebrow) &&
    normalizedEyebrow.toLocaleLowerCase("hr-HR") !==
      normalizedTitle.toLocaleLowerCase("hr-HR")

  const titleLines = wrapLines(normalizedTitle, 28, 3)
  const subtitleLines = wrapLines(subtitle, 64, 3)
  const titleFontSize = titleLines.length >= 3 ? 50 : 58
  const titleLineHeight = titleLines.length >= 3 ? 62 : 70
  const titleStartY = showEyebrow ? 256 : 226
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 28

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
      ? `<text x="86" y="${subtitleStartY}" fill="#9ca3af" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="25" font-weight="400">
    ${subtitleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : 36}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>`
      : ""
  }

  <line x1="86" y1="522" x2="1114" y2="522" stroke="#262b34" stroke-width="1.5"/>
  <text x="86" y="558" fill="#f7931a" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="21" font-weight="700">dvadesetjedan.com</text>
  <text x="1114" y="558" text-anchor="end" fill="#9ca3af" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="20">Bitcoin-only zajednica</text>
</svg>`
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

  await fs.writeFile(svgPath, svg, "utf8")
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(pngPath)
  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(webpPath)
}

export async function generateOgImages(distDir, routes) {
  const ogDir = path.join(distDir, "og")
  await fs.mkdir(ogDir, { recursive: true })

  let count = 0
  for (const route of routes) {
    const key = routeOgKey(route)
    if (!key) continue

    const cleanTitle = (route.ogTitle ?? route.title).split("|")[0].trim()
    const subtitle = route.ogDescription ?? route.description ?? ""
    const svg = buildOgSvg({
      eyebrow: ogEyebrow(route),
      title: cleanTitle,
      subtitle,
    })
    const outputPath = path.join(ogDir, `${key}.png`)
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outputPath)

    route.image = `/og/${key}.png`
    route.hasOgDimensions = true
    count += 1
  }

  return count
}
