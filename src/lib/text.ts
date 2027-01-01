import { withBasePath } from "@/lib/routes"

export function stripHtml(input: string) {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function normalizeSearchText(input: string) {
  return input
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/ž/g, "z")
    .replace(/č|ć/g, "c")
    .replace(/š/g, "s")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
}

function decodeHtmlEntities(input: string) {
  return input
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#0?38;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
}

export function truncateText(input: string, maxLength = 160) {
  if (input.length <= maxLength) return input
  return `${input.slice(0, maxLength - 1).trimEnd()}…`
}

const legacyArticleImageDimensions: Record<string, readonly [number, number]> = {
  "/images/content/blog/bitcoin-je-vrijeme/alice-bob-bank.webp": [1920, 1080],
  "/images/content/blog/bitcoin-je-vrijeme/ledger-token.webp": [1920, 1080],
  "/images/content/blog/bitcoin-je-vrijeme/proof-of-publication.webp": [
    1920, 1080,
  ],
  "/images/content/blog/bitcoin-je-vrijeme/proof-of-time.webp": [350, 230],
  "/images/content/blog/bitcoin-je-vrijeme/sha256.webp": [1920, 1080],
  "/images/content/blog/bitcoin-je-vrijeme/timechain.webp": [1210, 744],
  "/images/content/blog/bullishcase/1*HsB1VOYAf1MUvPyuf13b9g.webp": [
    720, 412,
  ],
  "/images/content/blog/bullishcase/1*Wpt9pCznLfQP9KoWzv9vGA.webp": [
    720, 353,
  ],
  "/images/content/blog/bullishcase/1*_63fojX4ZSQxWlLNR6brLQ.webp": [
    720, 834,
  ],
  "/images/content/blog/bullishcase/1*bSHwkeSS0akMdp563SeZWw.webp": [
    720, 481,
  ],
  "/images/content/blog/bullishcase/1*sR1Puz5clh5-X_9VMBGZ-A.webp": [
    720, 539,
  ],
  "/images/content/blog/bullishcase/1*tCCCuRLl5IZcamvdaNWV4Q.webp": [
    720, 480,
  ],
  "/images/content/blog/bullishcase/monetarnapremija-razlicita-dobra.webp": [
    512, 408,
  ],
  "/images/content/blog/bullishcase/povjerenjevriijemebitcoin.webp": [
    512, 310,
  ],
  "/images/content/blog/bullishcase/vidljivost-vrijeme.webp": [512, 331],
  "/images/content/blog/bullishcase/vrijeme-penetracija-trzista.webp": [
    512, 341,
  ],
  "/images/content/blog/bullishcase/1*77EFO1Wmx6uHOmbL5aHFiA.gif": [
    720, 445,
  ],
  "/images/content/blog/niko-ne-moze-zabraniti-btc/FUD-kockica.webp": [
    918, 326,
  ],
  "/images/content/blog/niko-ne-moze-zabraniti-btc/centralizovan-decentralizovan-monetarni-sistem.webp": [
    512, 256,
  ],
  "/images/content/blog/niko-ne-moze-zabraniti-btc/da-li-drzava-moze-zabraniti-bitcoin.webp": [
    512, 332,
  ],
  "/images/content/blog/niko-ne-moze-zabraniti-btc/drzava.webp": [
    512, 186,
  ],
  "/images/content/blog/niko-ne-moze-zabraniti-btc/mapa-bitcoin-nodova.webp": [
    624, 385,
  ],
}

const legacyArticleImageAlts: Record<string, string> = {
  "/images/content/blog/bitcoin-je-vrijeme/alice-bob-bank.webp":
    "Shema: Alice i Bob šalju transakcije banci, uz zasebne štoperice i središnji sat.",
  "/images/content/blog/bitcoin-je-vrijeme/ledger-token.webp":
    "Glinena pločica s drevnom evidencijom uz metalne novčiće, usporedba evidencije i tokena.",
  "/images/content/blog/bitcoin-je-vrijeme/proof-of-publication.webp":
    "Četiri dokumenta povezana strelicama; svaki sljedeći sadrži otisak prethodnog kao dokaz redoslijeda objave.",
  "/images/content/blog/bitcoin-je-vrijeme/proof-of-time.webp":
    "Oteti muškarac pod prijetnjom oružjem drži novine kao dokaz da je bio živ nakon datuma njihova izdanja.",
  "/images/content/blog/bitcoin-je-vrijeme/sha256.webp":
    "Shema: dokument A prolaskom kroz SHA-256 daje jedinstveni digitalni otisak B.",
  "/images/content/blog/bitcoin-je-vrijeme/timechain.webp":
    "Isječak Bitcoinova izvornog koda s komentarom „put the main timechain first”.",
  "/images/content/blog/bullishcase/1*_63fojX4ZSQxWlLNR6brLQ.webp":
    "Tablica ocjena Bitcoina, zlata i fiat novca prema trajnosti, prenosivosti, zamjenjivosti, provjerljivosti, djeljivosti, oskudnosti, povijesti i otpornosti na cenzuru.",
  "/images/content/blog/bullishcase/1*sR1Puz5clh5-X_9VMBGZ-A.webp":
    "Kupci uz gotovo potpuno prazne police u trgovini, ilustracija nestašice tijekom hiperinflacije.",
  "/images/content/blog/bullishcase/1*HsB1VOYAf1MUvPyuf13b9g.webp":
    "Povijesna linija cijene zlata od 1968. do 2011., s vrhuncem oko 1980. i snažnim rastom nakon 2001.",
  "/images/content/blog/bullishcase/1*bSHwkeSS0akMdp563SeZWw.webp":
    "Šumski put koji se račva u dva smjera kao ilustracija forka mreže.",
  "/images/content/blog/bullishcase/1*tCCCuRLl5IZcamvdaNWV4Q.webp":
    "Fizičke kovanice Bitcoina i raznih altcoina poredane na drvenoj podlozi.",
  "/images/content/blog/bullishcase/1*Wpt9pCznLfQP9KoWzv9vGA.webp":
    "Povijesna karta drevnih trgovačkih puteva između Europe, Bliskog istoka i Azije.",
  "/images/content/blog/bullishcase/monetarnapremija-razlicita-dobra.webp":
    "Stupčasti graf: industrijska potražnja prevladava kod srebra, monetarna kod zlata, a Bitcoin ima isključivo monetarnu premiju.",
  "/images/content/blog/bullishcase/povjerenjevriijemebitcoin.webp":
    "Krivulja porasta povjerenja kroz vrijeme: Bitcoin je na ranijoj točki, a zlato na zreloj gornjoj razini.",
  "/images/content/blog/bullishcase/vidljivost-vrijeme.webp":
    "Gartnerov ciklus vidljivosti: tehnološki okidač, vrhunac napuhanih očekivanja, dolina razočaranja, uspon prosvjetljenja i plato produktivnosti.",
  "/images/content/blog/bullishcase/vrijeme-penetracija-trzista.webp":
    "S-krivulja prihvaćanja kroz vrijeme, od ranih entuzijasta i rane većine do kasne većine i najsporijih korisnika.",
  "/images/content/blog/bullishcase/1*77EFO1Wmx6uHOmbL5aHFiA.gif":
    "Animirana ilustracija uz odjeljak o čestim pogrešnim shvaćanjima Bitcoina.",
  "/images/content/blog/niko-ne-moze-zabraniti-btc/FUD-kockica.webp":
    "Usporedba crnih Bitcoin kockica s pozitivnim porukama i sivih FUD kockica s uobičajenim prigovorima Bitcoinu.",
  "/images/content/blog/niko-ne-moze-zabraniti-btc/centralizovan-decentralizovan-monetarni-sistem.webp":
    "Dijagram: centralizirani monetarni sustav ovisi o središnjoj banci, dok su Bitcoin čvorovi međusobno povezani bez središnje točke.",
  "/images/content/blog/niko-ne-moze-zabraniti-btc/da-li-drzava-moze-zabraniti-bitcoin.webp":
    "Dijagram odluke: ako Bitcoin ne funkcionira kao novac, država ga nema što zabraniti; ako funkcionira, postavlja se može li ga država zabraniti.",
  "/images/content/blog/niko-ne-moze-zabraniti-btc/drzava.webp":
    "Matrica izbora dviju država: zabrana Bitcoina uzrokuje odljev kapitala, a prihvaćanje priljev i prosperitet; u svim scenarijima Bitcoin pobjeđuje.",
  "/images/content/blog/niko-ne-moze-zabraniti-btc/mapa-bitcoin-nodova.webp":
    "Karta svijeta s koncentracijom dostupnih Bitcoin čvorova, najviše u Sjevernoj Americi, Europi i istočnoj Aziji.",
}

function addHtmlAttribute(tag: string, name: string, value: string | number) {
  if (new RegExp(`\\b${name}=`, "i").test(tag)) return tag
  return tag.replace(/(\s*\/?>)$/, ` ${name}="${value}"$1`)
}

function imageDescriptionFromUrl(url: string) {
  const encodedName = url.split(/[?#]/)[0]?.split("/").pop() ?? ""
  let decodedName = encodedName

  try {
    decodedName = decodeURIComponent(encodedName)
  } catch {
    // Zadržavamo izvorni naziv ako URL sadrži neispravan escape slijed.
  }

  const readableName = decodedName
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  return readableName ? `Ilustracija: ${readableName}` : "Ilustracija uz članak"
}

export function sanitizeLegacyArticleHtml(input: string) {
  return input
    .replace(
      /<a\b[^>]*href=(["'])\/images\/[^>]+>\s*(<img\b[^>]*>)\s*<\/a>/gi,
      "$2",
    )
    .replace(
      /<p\b[^>]*>\s*<a\b[^>]*>\s*<\/a>\s*<\/p>/gi,
      "",
    )
    .replace(/<a\b[^>]*>\s*<\/a>/gi, "")
    .replace(/<p\b[^>]*>(?:\s|&nbsp;)*<\/p>/gi, "")
    .replace(/<img\b[^>]*>/gi, (imageTag) => {
      const src = imageTag.match(/\bsrc=(["'])(.*?)\1/i)?.[2] ?? ""
      let nextTag = imageTag

      const knownAlt = legacyArticleImageAlts[src]
      if (knownAlt !== undefined) {
        const escapedAlt = knownAlt.replace(/"/g, "&quot;")
        if (/\balt=(["'])[^"']*\1/i.test(nextTag)) {
          nextTag = nextTag.replace(
            /\balt=(["'])[^"']*\1/i,
            `alt="${escapedAlt}"`,
          )
        } else {
          nextTag = addHtmlAttribute(nextTag, "alt", escapedAlt)
        }
      } else if (/\balt=(["'])\1/i.test(nextTag)) {
        const description = imageDescriptionFromUrl(src).replace(/"/g, "&quot;")
        nextTag = nextTag.replace(/\balt=(["'])\1/i, `alt="${description}"`)
      }

      const dimensions = legacyArticleImageDimensions[src]
      if (dimensions) {
        const [width, height] = dimensions
        nextTag = addHtmlAttribute(nextTag, "width", width)
        nextTag = addHtmlAttribute(nextTag, "height", height)

        if (src.endsWith(".webp") && width > 480) {
          const base = src.replace(/\.webp$/, "")
          const candidates = [`${base}-480.webp 480w`]
          if (width > 960) candidates.push(`${base}-960.webp 960w`)
          if (width > 1440) candidates.push(`${base}-1440.webp 1440w`)
          candidates.push(`${src} ${width}w`)
          nextTag = addHtmlAttribute(nextTag, "srcset", candidates.join(", "))
          nextTag = addHtmlAttribute(
            nextTag,
            "sizes",
            "(min-width: 768px) 72ch, calc(100vw - 2.5rem)",
          )
        }
      }

      nextTag = addHtmlAttribute(nextTag, "loading", "lazy")
      nextTag = addHtmlAttribute(nextTag, "decoding", "async")

      return nextTag
    })
}

export type ArticleHeading = {
  id: string
  text: string
  level: 2 | 3
}

const tocPreservedTerms: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bbitcoin\b/gi, "Bitcoin"],
  [/\bbtc\b/gi, "BTC"],
  [/\bel salvador\b/gi, "El Salvador"],
  [/\bsad\b/gi, "SAD"],
  [/\blightning\b/gi, "Lightning"],
  [/\bchivo\b/gi, "Chivo"],
  [/\busd\b/gi, "USD"],
  [/\bimf\b/gi, "IMF"],
  [/\bmmf\b/gi, "MMF"],
]

export function formatTocHeading(text: string): string {
  const letters = text.match(/\p{L}/gu) ?? []
  if (letters.length < 6) return text

  const upperCount = letters.filter(
    (char) => char === char.toLocaleUpperCase("hr-HR") && char !== char.toLocaleLowerCase("hr-HR"),
  ).length
  if (upperCount / letters.length < 0.75) return text

  const romanMatch = text.match(/^([IVXLCDM]+)\.?(\s+)(.+)$/)
  const prefix = romanMatch ? `${romanMatch[1]}. ` : ""
  const body = (romanMatch ? romanMatch[3] : text).toLocaleLowerCase("hr-HR")
  let sentence = body.charAt(0).toLocaleUpperCase("hr-HR") + body.slice(1)

  for (const [pattern, replacement] of tocPreservedTerms) {
    sentence = sentence.replace(pattern, replacement)
  }

  return `${prefix}${sentence}`
}

function headingSlug(text: string) {
  return (
    normalizeSearchText(text)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "poglavlje"
  )
}

export function prepareArticleContent(input: string): {
  html: string
  headings: ArticleHeading[]
  readingTimeMinutes: number
} {
  const sanitized = sanitizeLegacyArticleHtml(input).replace(
    /(<a\b[^>]*\bhref=")(\/(?!\/)[^"]*)(")/gi,
    (_, prefix: string, href: string, suffix: string) =>
      `${prefix}${withBasePath(href)}${suffix}`,
  )
  const words = stripHtml(sanitized).split(/\s+/).filter(Boolean).length
  const readingTimeMinutes = Math.max(1, Math.round(words / 200))

  const h2Matches = [...sanitized.matchAll(/<h2\b[^>]*>/gi)]
  const h3Matches = [...sanitized.matchAll(/<h3\b[^>]*>/gi)]
  const targetLevel: 2 | 3 | null =
    h2Matches.length >= 2 ? 2 : h2Matches.length === 0 && h3Matches.length >= 2 ? 3 : null

  if (!targetLevel) {
    return { html: sanitized, headings: [], readingTimeMinutes }
  }

  const headings: ArticleHeading[] = []
  const usedIds = new Map<string, number>()
  const headingPattern = new RegExp(
    `<h${targetLevel}(\\b[^>]*)>([\\s\\S]*?)<\\/h${targetLevel}>`,
    "gi",
  )

  const html = sanitized.replace(
    headingPattern,
    (fullMatch, rawAttrs: string, innerHtml: string) => {
      const text = decodeHtmlEntities(stripHtml(innerHtml))
      if (!text) return fullMatch

      const baseId = headingSlug(text)
      const count = (usedIds.get(baseId) ?? 0) + 1
      usedIds.set(baseId, count)
      const id = count === 1 ? baseId : `${baseId}-${count}`

      headings.push({ id, text: formatTocHeading(text), level: targetLevel })

      const attrsWithoutIdTabindex = rawAttrs
        .replace(/\s+\bid=(["']).*?\1/gi, "")
        .replace(/\s+\btabindex=(["']).*?\1/gi, "")

      return `<h${targetLevel}${attrsWithoutIdTabindex} id="${id}" tabindex="-1">${innerHtml}</h${targetLevel}>`
    },
  )

  return { html, headings, readingTimeMinutes }
}
