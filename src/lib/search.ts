import { normalizeSearchText } from "@/lib/text"

export function splitEpisodeTitle(rawTitle: string): {
  title: string
  number: string | undefined
} {
  const match = rawTitle.match(
    /^(.*?)\s*\|\s*DvadesetJedan\s+Uživo\s*(#\d+)\s*$/i,
  )
  if (!match) return { title: rawTitle, number: undefined }
  return { title: match[1].trim(), number: match[2] }
}

const ALIAS_GROUPS: ReadonlyArray<readonly string[]> = [
  ["epizoda", "epizode", "emisija", "emisije", "podcast", "livestream"],
  ["susret", "susreti", "meetup", "meetupi", "druzenje", "dogadaj", "dogadaji"],
  ["novcanik", "novcanika", "wallet", "wallets"],
  ["cvor", "node", "nodu", "noda", "nodes"],
  ["cuvanje", "sigurnost", "skrbnistvo", "self-custody", "custody"],
  ["rudarenje", "rudar", "rudari", "mining", "miner"],
  ["biljeske", "shownotes", "opis"],
]

const PREFIX_STEMS = new Set(["nod", "bitcoin", "rudar", "skrbn", "novcan"])

function expandTokenVariants(token: string): string[] {
  const variants = new Set<string>([token])
  for (const group of ALIAS_GROUPS) {
    if (group.includes(token)) {
      for (const alias of group) variants.add(alias)
    }
  }
  return [...variants]
}

function tokenize(input: string): string[] {
  return normalizeSearchText(input)
    .split(/[^a-z0-9#]+/)
    .filter(Boolean)
}

export function matchSearchQuery(haystack: string, rawQuery: string): boolean {
  const queryTokens = tokenize(rawQuery)
  if (queryTokens.length === 0) return true

  const normalizedHaystack = normalizeSearchText(haystack)
  const haystackTokens = new Set(tokenize(haystack))

  return queryTokens.every((rawToken) => {
    // Episode number query such as "#232"
    if (/^#\d+$/.test(rawToken)) {
      return normalizedHaystack.includes(rawToken)
    }

    const variants = expandTokenVariants(rawToken)
    return variants.some((variant) => {
      if (variant.length < 4 && !PREFIX_STEMS.has(variant)) {
        return haystackTokens.has(variant)
      }
      if (PREFIX_STEMS.has(variant)) {
        for (const ht of haystackTokens) {
          if (ht.startsWith(variant)) return true
        }
        return false
      }
      return normalizedHaystack.includes(variant)
    })
  })
}
