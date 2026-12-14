export type ArticleMeta = {
  slug: string
  title: string
  date: string
  excerpt: string
  categories: string[]
  tags: string[]
  image: string
  originalUrl: string
  author?: string
  translator?: string
  originalTitle?: string
  sourceName?: string
  type?: "original" | "translation" | "curated" | "guide"
  difficulty?: "beginner" | "intermediate" | "advanced"
  languageVariant?: "regional" | "hr" | "sr-latn" | "bs" | "me" | "en"
  readingTimeMinutes?: number
  topics?: string[]
  recommendedNextSlugs?: string[]
  permissionStatus?:
    | "confirmed"
    | "public-domain"
    | "open-license"
    | "unknown"
    | "not-needed"
}

export const articleMetas: ArticleMeta[] = [
  {
    slug: "zasto-je-vazna-decentralizacija-bitcoina",
    title: "Zašto je važna decentralizacija Bitcoina",
    date: "2025-07-29 12:54:50",
    excerpt:
      "<p>Bitcoineri, od programera Bitcoin Core-a preko dugogodišnjih entuzijasta Bitcoina do nedavnih pronalazača /r/Bitcoina, vole razgovarati o tome kako je decentralizacija Bitcoina njegova ultimativna značajka. Doduše, rijetko vidite da netko objašnjava zašto je decentralizacija važna. Zasigurno je to zanimljiva…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl:
      "https://dvadesetjedan.com/zasto-je-vazna-decentralizacija-bitcoina/",
    readingTimeMinutes: 5,
  },
  {
    slug: "selo-i-mocnik",
    title: "Selo i moćnik",
    date: "2025-07-29 12:54:09",
    excerpt:
      "<p>Prateći Bitcoinovo putovanje u El Salvadoru, od nove nade u malom selu do novog zakona sve autoritarnije vlade. I. BRZ KAO MUNJA Stajao sam u malom kafiću nedaleko od neasfaltirane ulice, u srednjoameričkom selu bez semafora, sat vremena…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/selo-i-mocnik/",
    readingTimeMinutes: 56,
  },
  {
    slug: "niko-ne-moze-zabraniti-bitcoin",
    title: "Niko ne može zabraniti Bitcoin",
    date: "2025-07-29 12:53:29",
    excerpt:
      "<p>Ideja da država može nekako zabraniti bitcoin je jedna od poslednjih faza tuge, tačno pred prihvatanje realnosti. Posledica ove rečenice je priznanje da bitcoin “funkcioniše”. U stvari, ona predstavlja činjenicu da bitcoin funkcioniše toliko dobro da on preti…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/niko-ne-moze-zabraniti-bitcoin/",
    readingTimeMinutes: 13,
  },
  {
    slug: "never-stop-learning",
    title: "Nikad ne prestani učiti",
    date: "2025-07-29 12:52:36",
    excerpt:
      "<p>U novinama i na televiziji, Bitcoin je često prezentiran kao zlatni novčić sa “B” simbolom na licu. Zbog toga, mnogo ljudi koji ne znaju što je Bitcoin misle da tako zapravo i izgleda. No u stvarnosti, Bitcoin je…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin", "Prijevod"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/never-stop-learning/",
    readingTimeMinutes: 1,
  },
  {
    slug: "latin-american-bitcoin-perspective",
    title: "Latinskoamerička perspektiva na Bitcoin",
    date: "2025-07-29 12:51:22",
    excerpt:
      "<p>Ovo je kratko razmišljanje bazirano na nekim jučerašnjim konverzacijama, a predugo za Tweet.</p>\n",
    categories: ["Bitcoin"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl:
      "https://dvadesetjedan.com/latin-american-bitcoin-perspective/",
    readingTimeMinutes: 1,
  },
  {
    slug: "btc-scenarij-uspjeha",
    title: "BTC: scenarij uspjeha",
    date: "2025-07-29 12:37:29",
    excerpt:
      "<p>Sa zadnjim cijenama koje je bitcoin dosegao 2017., optimističan scenarij za ulagače se možda čini toliko očitim da ga nije potrebno niti spominjati. Alternativno, možda se nekome čini glupo ulagati u digitalnu vrijednost koja ne počiva na nijednom…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/btc-scenarij-uspjeha/",
    readingTimeMinutes: 41,
  },
  {
    slug: "borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda",
    title: "Borba protiv monetarnog kolonijalizma pomoću otvorenog koda",
    date: "2025-07-29 12:32:53",
    excerpt:
      "<p>Francuska još uvijek koristi monetarni kolonijalizam za iskorištavanje 15 afričkih nacija. Može li Bitcoin biti izlaz? U jesen 1993. obitelj Fodéa Diopa štedjela je za njegovu budućnost. Briljantan 18-godišnjak koji živi u Senegalu, Fodé je imao pred sobom…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/social-preview.svg",
    originalUrl:
      "https://dvadesetjedan.com/borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda/",
    readingTimeMinutes: 35,
  },
  {
    slug: "bitcoin-privatnost-najbolje-prakse",
    title: "Bitcoin privatnost najbolje prakse",
    date: "2025-07-29 12:30:27",
    excerpt:
      "<p>Postoji sveto carstvo privatnosti za svakog čoveka gde on bira i pravi odluke – carstvo stvoreno na bazičnim pravima i slobode koje zakon, generalno, ne sme narušavati. Džefri Fišer, Arhiepiskop Canterberija (1959) Pre ne toliko dugo, uobičajen režim…</p>\n",
    categories: ["Bitcoin"],
    tags: ["Bitcoin", "Privatnost"],
    image: "/social-preview.svg",
    originalUrl:
      "https://dvadesetjedan.com/bitcoin-privatnost-najbolje-prakse/",
    readingTimeMinutes: 7,
  },
  {
    slug: "bitcoin-je-vrijeme",
    title: "Bitcoin je vrijeme",
    date: "2025-07-29 12:26:32",
    excerpt:
      "<p>Jedan svjetleći sat na nebu Proglasio da vrijeme nije ni krivo ni ispravno. Robert Frost, Upoznat s noći (1928.) Vrijeme je za nas još uvijek velika misterija. To nije ništa više od koncepta; ne znamo da li uopće postoji…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/bitcoin-je-vrijeme/",
    readingTimeMinutes: 27,
  },
  {
    slug: "bitcoin-daje-ti-krila",
    title: "Bitcoin daje ti krila",
    date: "2025-07-29 12:20:29",
    excerpt:
      "<p>Kad bi janjadi iznenada izrasla krila, lavovi bi umrli od gladi Suvereni pojedinac (The Sovereign Individual) Svitanje informacijskog doba uvodi megapolitički preokret koji prijeti potkopavanjem moći nacionalne države. Glavne prijelomne točke u megapolitici obično su bile popraćene tehnološkim…</p>\n",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin", "Prijevod"],
    image: "/social-preview.svg",
    originalUrl: "https://dvadesetjedan.com/bitcoin-daje-ti-krila/",
    readingTimeMinutes: 8,
  },
]
