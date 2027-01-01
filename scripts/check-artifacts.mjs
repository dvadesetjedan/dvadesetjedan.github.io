import fs from "node:fs"
import path from "node:path"
import { calendarData, eventData } from "./load-event-data.mjs"
import { calendarEvents } from "./event-calendars.mjs"

const distDir = path.join(process.cwd(), "dist")
const failures = []

function readFile(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8")
}

function exists(relativePath) {
  return fs.existsSync(path.join(distDir, relativePath))
}

function walkFiles(directory) {
  if (!fs.existsSync(directory)) return []

  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name)

    if (entry.isDirectory()) return walkFiles(entryPath)
    return entryPath
  })
}

function toWebpPath(filePath) {
  return filePath.replace(/\.(png|jpe?g)$/i, ".webp")
}

for (const event of eventData.events.filter(eventData.isScheduledEvent)) {
  if (!exists(calendarData.makeIcsUrl(event))) {
    failures.push(`Nedostaje ICS datoteka za ${event.slug}.`)
  }
}
for (const event of calendarEvents()) {
  const relativePath = calendarData.makeIcsUrl(event)
  if (!exists(relativePath)) {
    failures.push(`Nedostaje dist${relativePath}.`)
    continue
  }
  const content = fs.readFileSync(path.join(distDir, relativePath), "utf8")
  if (
    !content.startsWith("BEGIN:VCALENDAR\r\n") ||
    !content.endsWith("END:VCALENDAR\r\n")
  ) {
    failures.push(`Neispravna ICS datoteka: ${relativePath}.`)
  }
  if (
    content.replace(/\r\n/g, "").match(/[\r\n]/) ||
    content.split("\r\n").some((line) => Buffer.byteLength(line) > 75)
  ) {
    failures.push(`Neispravni ICS redci: ${relativePath}.`)
  }
}

for (const file of [
  "index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "rss.xml",
  "feed.json",
]) {
  if (!exists(file)) failures.push(`Nedostaje dist/${file}.`)
}

if (exists("robots.txt")) {
  const robots = fs.readFileSync(path.join(distDir, "robots.txt"), "utf8")
  if (!robots.includes("Sitemap: https://dvadesetjedan.com/sitemap.xml")) {
    failures.push("robots.txt ne referencira canonical sitemap.")
  }
  if (!robots.includes("User-agent: OAI-SearchBot\nAllow: /")) {
    failures.push("robots.txt ne dopušta OAI-SearchBot za AI pretraživanje.")
  }
}

if (exists("sitemap.xml")) {
  const sitemap = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8")
  for (const route of [
    "/",
    "/pocni-ovdje/",
    "/sigurnost/",
    "/clanci/",
    "/dogadaji/",
    "/livestream/",
    "/gradovi/",
    "/pokreni-meetup/",
    "/zajednica/",
    "/iz-zajednice/",
    "/iz-zajednice/bitchamler/",
    "/iz-zajednice/croatianhodl/",
    "/iz-zajednice/lux-bitcoin-clanci-i-prijevodi/",
    "/iz-zajednice/bitcoin-diploma-na-nasem-jeziku/",
    "/iz-zajednice/villa-btc/",
    "/iz-zajednice/bitcoin-drustvo-slovenije/",
    "/iz-zajednice/bitcoin-filozofija-2022/",
  ]) {
    if (!sitemap.includes(`https://dvadesetjedan.com${route}`)) {
      failures.push(`Sitemap ne sadrži ${route}.`)
    }
  }
  if (sitemap.includes("https://dvadesetjedan.com/events/")) {
    failures.push(
      "Legacy redirect /events/ ne smije biti canonical sitemap URL.",
    )
  }
  if (sitemap.includes("interni-koncept-21")) {
    failures.push(
      "Interna neindeksirana ruta /interni-koncept-21/ ne smije biti u sitemapu.",
    )
  }
}

if (!exists("events/index.html")) {
  failures.push(
    "Nedostaje barem jedan legacy redirect page: dist/events/index.html.",
  )
}

if (exists("index.html")) {
  const home = fs.readFileSync(path.join(distDir, "index.html"), "utf8")
  if (home.includes("bitcoin-diploma-na-nasem-jeziku")) {
    failures.push(
      "Homepage ne smije sadržavati Bitcoin Diploma projekt ako nije featured.",
    )
  }
}

const optimizedImageRoots = [
  path.join(distDir, "events"),
  path.join(distDir, "images"),
]
const optimizedImages = optimizedImageRoots
  .flatMap(walkFiles)
  .filter((file) => /\.(png|jpe?g)$/i.test(file))

if (exists("social-preview.png")) {
  optimizedImages.push(path.join(distDir, "social-preview.png"))
}

for (const imagePath of optimizedImages) {
  const webpPath = toWebpPath(imagePath)

  if (!fs.existsSync(webpPath)) {
    failures.push(
      `Nedostaje WebP par za dist/${path.relative(distDir, imagePath)}.`,
    )
  }
}

const appJs = fs
  .readdirSync(path.join(distDir, "assets"))
  .filter((file) => file.endsWith(".js"))
  .map((file) => fs.readFileSync(path.join(distDir, "assets", file), "utf8"))
  .join("\n")

if (!appJs.includes("image/webp") || !appJs.includes(".webp")) {
  failures.push("Build ne sadrži WebP picture/source reference.")
}

const optimizedImageSource = readFile("src/components/OptimizedImage.tsx")
for (const requiredSnippet of [
  "<picture",
  "<source",
  'type="image/webp"',
  "<img",
]) {
  if (!optimizedImageSource.includes(requiredSnippet)) {
    failures.push(
      "OptimizedImage ne čuva očekivani WebP + img fallback markup.",
    )
  }
}

const appSource = readFile("src/App.tsx")
for (const routeImport of [
  'import("@/pages/AboutPage")',
  'import("@/pages/CitiesPage")',
]) {
  if (!appSource.includes(routeImport)) {
    failures.push(`Nedostaje lazy route import: ${routeImport}.`)
  }
}

for (const route of [
  "iz-zajednice/index.html",
  "iz-zajednice/bitchamler/index.html",
  "iz-zajednice/croatianhodl/index.html",
  "iz-zajednice/lux-bitcoin-clanci-i-prijevodi/index.html",
  "iz-zajednice/bitcoin-diploma-na-nasem-jeziku/index.html",
  "iz-zajednice/villa-btc/index.html",
  "iz-zajednice/bitcoin-drustvo-slovenije/index.html",
  "iz-zajednice/bitcoin-filozofija-2022/index.html",
]) {
  if (!exists(route)) failures.push(`Nedostaje dist/${route}.`)
}

if (!exists("calendars/dvadesetjedan-svi-dogadaji.ics")) {
  failures.push("Nedostaje dist/calendars/dvadesetjedan-svi-dogadaji.ics.")
} else {
  const globalIcs = fs.readFileSync(
    path.join(distDir, "calendars/dvadesetjedan-svi-dogadaji.ics"),
    "utf8",
  )
  if (
    !globalIcs.startsWith("BEGIN:VCALENDAR\r\n") ||
    !globalIcs.endsWith("END:VCALENDAR\r\n") ||
    globalIcs.replace(/\r\n/g, "").match(/[\r\n]/) ||
    globalIcs.split("\r\n").some((line) => Buffer.byteLength(line) > 75)
  ) {
    failures.push(
      "Neispravna globalna ICS datoteka: calendars/dvadesetjedan-svi-dogadaji.ics.",
    )
  }
}

for (const ssgRoute of [
  "index.html",
  "o-projektu/index.html",
  "pocni-ovdje/index.html",
  "clanci/selo-i-mocnik/index.html",
  "dogadaji/index.html",
  "gradovi/kraljevica/index.html",
  "pokreni-meetup/index.html",
  "faq/index.html",
  "livestream/index.html",
]) {
  if (!exists(ssgRoute)) {
    failures.push(`Nedostaje SSG ruta: dist/${ssgRoute}.`)
    continue
  }
  const html = fs.readFileSync(path.join(distDir, ssgRoute), "utf8")
  const rootMatch =
    html.match(/<div id="root">([\s\S]*?)<\/div><\/body>/) ??
    html.match(/<div id="root">([\s\S]*?)<\/body>/)
  const rootContent = rootMatch?.[1] ?? ""
  if (!rootContent.includes("<main") || !rootContent.includes("<h1")) {
    failures.push(`SSG sadržaj nije pre-renderiran u dist/${ssgRoute}.`)
  }
  if (rootContent.includes("Učitavamo sadržaj.")) {
    failures.push(`SSG ruta sadrži loading fallback: dist/${ssgRoute}.`)
  }
}

for (const [routeFile, ogFile] of [
  ["clanci/index.html", "og/clanci.png"],
  ["gradovi/kraljevica/index.html", "og/gradovi-kraljevica.png"],
  ["pokreni-meetup/index.html", "og/pokreni-meetup.png"],
  ["iz-zajednice/bitchamler/index.html", "og/iz-zajednice-bitchamler.png"],
]) {
  if (!exists(ogFile)) {
    failures.push(`Nedostaje dinamička OG slika: dist/${ogFile}.`)
  } else if (exists(routeFile)) {
    const html = fs.readFileSync(path.join(distDir, routeFile), "utf8")
    if (!html.includes(`https://dvadesetjedan.com/${ogFile}`)) {
      failures.push(`Ruta ${routeFile} ne referencira ${ogFile}.`)
    }
  }
}

if (exists("clanci/selo-i-mocnik/index.html")) {
  const articleHtml = fs.readFileSync(
    path.join(distDir, "clanci/selo-i-mocnik/index.html"),
    "utf8",
  )
  if (
    !articleHtml.includes(
      "https://dvadesetjedan.com/images/articles/selo-i-mocnik.jpg",
    )
  ) {
    failures.push(
      "Ruta clanci/selo-i-mocnik/index.html ne referencira naslovnu ilustraciju.",
    )
  }
}

if (exists("faq/index.html")) {
  const faqHtml = fs.readFileSync(path.join(distDir, "faq/index.html"), "utf8")
  if (!faqHtml.includes('"@type":"FAQPage"')) {
    failures.push("faq/index.html ne sadrži FAQPage JSON-LD.")
  }
}

if (exists("livestream/dvadesetjedan-livestream-2026-12-06/index.html")) {
  const epHtml = fs.readFileSync(
    path.join(
      distDir,
      "livestream/dvadesetjedan-livestream-2026-12-06/index.html",
    ),
    "utf8",
  )
  if (!epHtml.includes('"@type":"Clip"')) {
    failures.push(
      "Epizoda livestream/dvadesetjedan-livestream-2026-12-06/index.html ne sadrži Clip poglavlja u JSON-LD.",
    )
  }
}

if (exists("interni-koncept-21/index.html")) {
  failures.push(
    "Uklonjena ruta dist/interni-koncept-21/index.html ne smije postojati u javnom buildu.",
  )
}

if (!exists("teme/index.html")) {
  failures.push("Nedostaje redirect dist/teme/index.html -> /clanci/.")
} else {
  const temeHtml = fs.readFileSync(path.join(distDir, "teme/index.html"), "utf8")
  if (!temeHtml.includes("url=/clanci/")) {
    failures.push("dist/teme/index.html ne preusmjerava na /clanci/.")
  }
}

// Validate every canonical HTML file's og:image URL is encoded and resolves cleanly on disk.
for (const htmlFile of walkFiles(distDir).filter((file) =>
  file.endsWith(".html"),
)) {
  const relHtml = path.relative(distDir, htmlFile).split(path.sep).join("/")
  const html = fs.readFileSync(htmlFile, "utf8")
  const ogMatch = html.match(
    /<meta\s+property="og:image"\s+content="([^"]+)"/i,
  )
  if (!ogMatch) continue
  const ogUrl = ogMatch[1]
  if (/\s/.test(ogUrl)) {
    failures.push(`og:image sadrži nekodirani razmak u dist/${relHtml}: ${ogUrl}`)
    continue
  }
  if (ogUrl.startsWith("https://dvadesetjedan.com/")) {
    const pathname = decodeURIComponent(new URL(ogUrl).pathname).replace(
      /^\/+/,
      "",
    )
    if (!exists(pathname)) {
      failures.push(
        `og:image ne postoji u dist/ za ${relHtml}: ${pathname}`,
      )
    }
  }
}

if (exists("dogadaji/bitcoin-only-meetup-belgrade/index.html")) {
  const bgHtml = fs.readFileSync(
    path.join(distDir, "dogadaji/bitcoin-only-meetup-belgrade/index.html"),
    "utf8",
  )
  if (bgHtml.includes("https://dvadesetjedan.com/social-preview.png")) {
    failures.push(
      "Beogradski susret ne smije padati natrag na zadani social-preview.png.",
    )
  }
  if (!bgHtml.includes("/og/dogadaji-bitcoin-only-meetup-belgrade.png")) {
    failures.push(
      "Beogradski susret mora imati vlastitu OG karticu.",
    )
  }
}

if (!exists("files/dvadesetjedan-stolna-kartica.svg")) {
  failures.push("Nedostaje dist/files/dvadesetjedan-stolna-kartica.svg.")
}

for (const filePath of walkFiles(distDir)) {
  if (fs.statSync(filePath).size === 0) {
    failures.push(
      `Prazna datoteka (0 B): dist/${path.relative(distDir, filePath)}.`,
    )
  }
}

if (failures.length) {
  console.error(failures.join("\n"))
  process.exit(1)
}

console.log("Artifact check passed.")
