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

function buildOgSvg({ eyebrow, title, subtitle }) {
  const titleLines = wrapLines(title, 28, 3)
  const subtitleLines = wrapLines(subtitle, 62, 2)
  const titleFontSize = titleLines.length >= 3 ? 52 : 60
  const titleLineHeight = titleLines.length >= 3 ? 64 : 74
  const titleStartY = 236
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 28

  const badgeText = escapeXml(eyebrow.toUpperCase())
  const badgeWidth = Math.max(108, Math.round(badgeText.length * 11.8 + 44))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="og-glow" cx="82%" cy="18%" r="70%">
      <stop offset="0%" stop-color="#f7931a" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#f7931a" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#0d0f12" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="og-border" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7931a" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#f3f4f6" stop-opacity="0.08"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="#0d0f12"/>
  <rect width="1200" height="630" fill="url(#og-glow)"/>
  <rect x="36" y="36" width="1128" height="558" rx="34" fill="#15181d" fill-opacity="0.82" stroke="url(#og-border)" stroke-width="2"/>

  <g transform="translate(86, 94)">
    <circle cx="10" cy="10" r="8" fill="#f7931a"/>
    <text x="32" y="17" fill="#f3f4f6" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="3.5">DVADESETJEDAN</text>
  </g>

  <g transform="translate(86, 138)">
    <rect width="${badgeWidth}" height="38" rx="19" fill="#f7931a" fill-opacity="0.16" stroke="#f7931a" stroke-opacity="0.45" stroke-width="1.5"/>
    <text x="${badgeWidth / 2}" y="24" text-anchor="middle" fill="#ff9f2e" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="16" font-weight="700" letter-spacing="2">${badgeText}</text>
  </g>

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
      ? `<text x="86" y="${subtitleStartY}" fill="#9ca3af" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="26" font-weight="400">
    ${subtitleLines
      .map(
        (line, index) =>
          `<tspan x="86" dy="${index === 0 ? 0 : 38}">${escapeXml(line)}</tspan>`,
      )
      .join("")}
  </text>`
      : ""
  }

  <line x1="86" y1="522" x2="1114" y2="522" stroke="#f3f4f6" stroke-opacity="0.12" stroke-width="1.5"/>
  <text x="86" y="558" fill="#ff9f2e" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="21" font-weight="700">dvadesetjedan.com</text>
  <text x="1114" y="558" text-anchor="end" fill="#9ca3af" font-family="DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif" font-size="20">Bitcoin-only zajednica</text>
</svg>`
}

export function routeOgKey(route) {
  if (route.path === "/") return null
  if (route.type === "event" || route.type === "livestreamEpisode") return null
  if (route.image && !/\/social-preview\.(svg|png)(?:[?#]|$)/i.test(route.image)) {
    return null
  }

  return route.path.replace(/^\/|\/$/g, "").replace(/\//g, "-")
}

const coreEyebrows = {
  "/pocni-ovdje/": "POČETNI PUT",
  "/sigurnost/": "SIGURNOST",
  "/bitcoin-core-tecaj/": "BITCOIN CORE TEČAJ",
  "/clanci/": "PISANI SIGNAL",
  "/livestream/": "SIGNAL UŽIVO",
  "/dogadaji/": "DRUŽENJA UŽIVO",
  "/gradovi/": "LOKALNA MREŽA",
  "/pokreni-meetup/": "MEETUP STARTER KIT",
  "/iz-zajednice/": "IZ ZAJEDNICE",
}

function ogEyebrow(route) {
  if (route.type === "article") return "Članak"
  if (route.type === "city") return "Grad"
  if (route.type === "communityProject") return "Iz zajednice"
  return coreEyebrows[route.path] ?? "BITCOIN-ONLY"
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
