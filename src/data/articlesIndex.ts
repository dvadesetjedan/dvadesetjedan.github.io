export type ArticleMeta = {
  slug: string
  title: string
  date: string
  excerpt: string
  shareDescription?: string
  categories: string[]
  tags: string[]
  image: string
  originalUrl: string
  author?: string
  translator?: string
  originalTitle?: string
  originalYear?: number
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
    shareDescription:
      "Matt Corallo objašnjava zašto je decentralizacija temelj koji štiti Bitcoinova pravila od cenzure i tihih promjena.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/images/articles/zasto-je-vazna-decentralizacija-bitcoina.jpg",
    originalUrl: "https://bluematt.bitcoin.ninja/2016/01/14/decentralization/",
    author: "Matt Corallo",
    originalYear: 2016,
    languageVariant: "hr",
    readingTimeMinutes: 5,
    recommendedNextSlugs: ["niko-ne-moze-zabraniti-bitcoin"],
  },
  {
    slug: "selo-i-mocnik",
    title: "Selo i moćnik",
    date: "2025-07-29 12:54:09",
    excerpt:
      "<p>Prateći Bitcoinovo putovanje u El Salvadoru, od nove nade u malom selu do novog zakona sve autoritarnije vlade. I. BRZ KAO MUNJA Stajao sam u malom kafiću nedaleko od neasfaltirane ulice, u srednjoameričkom selu bez semafora, sat vremena…</p>\n",
    shareDescription:
      "Reportaža Alexa Gladsteina iz El Salvadora o nastanku Bitcoin Beacha i napetosti između lokalne inicijative i države.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/images/articles/selo-i-mocnik.jpg",
    originalUrl:
      "https://bitcoinmagazine.com/culture/the-polarity-of-bitcoin-in-el-salvador",
    author: "Alex Gladstein",
    sourceName: "Bitcoin Magazine",
    originalYear: 2021,
    languageVariant: "hr",
    readingTimeMinutes: 56,
    recommendedNextSlugs: [
      "borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda",
    ],
  },
  {
    slug: "niko-ne-moze-zabraniti-bitcoin",
    title: "Niko ne može zabraniti Bitcoin",
    date: "2025-07-29 12:53:29",
    excerpt:
      "<p>Ideja da država može nekako zabraniti bitcoin je jedna od poslednjih faza tuge, tačno pred prihvatanje realnosti. Posledica ove rečenice je priznanje da bitcoin “funkcioniše”. U stvari, ona predstavlja činjenicu da bitcoin funkcioniše toliko dobro da on preti…</p>\n",
    shareDescription:
      "Parker Lewis objašnjava zašto zabrana Bitcoina u praksi nailazi na ekonomska i tehnička ograničenja.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/images/articles/niko-ne-moze-zabraniti-bitcoin.jpg",
    originalUrl: "https://www.unchained.com/blog/bitcoin-cannot-be-banned",
    author: "Parker Lewis",
    sourceName: "Unchained",
    originalYear: 2019,
    languageVariant: "sr-latn",
    readingTimeMinutes: 13,
    recommendedNextSlugs: ["zasto-je-vazna-decentralizacija-bitcoina"],
  },
  {
    slug: "never-stop-learning",
    title: "Nikad ne prestani učiti",
    date: "2025-07-29 12:52:36",
    excerpt:
      "<p>U novinama i na televiziji, Bitcoin je često prezentiran kao zlatni novčić sa “B” simbolom na licu. Zbog toga, mnogo ljudi koji ne znaju što je Bitcoin misle da tako zapravo i izgleda. No u stvarnosti, Bitcoin je…</p>\n",
    shareDescription:
      "Kratka bilješka o tome što Bitcoin doista jest i zašto se razumijevanje gradi strpljivo, korak po korak.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin", "Prijevod"],
    image: "/images/articles/never-stop-learning.jpg",
    originalUrl: "https://dvadesetjedan.com/never-stop-learning/",
    languageVariant: "hr",
    readingTimeMinutes: 1,
    recommendedNextSlugs: ["zasto-je-vazna-decentralizacija-bitcoina"],
  },
  {
    slug: "latin-american-bitcoin-perspective",
    title: "Latinskoamerička perspektiva na Bitcoin",
    date: "2025-07-29 12:51:22",
    excerpt:
      "<p>Ovo je kratko razmišljanje bazirano na nekim jučerašnjim konverzacijama, a predugo za Tweet.</p>\n",
    shareDescription:
      "Kratka bilješka iz perspektive zemalja koje su iskusile visoku inflaciju i gubitak kupovne moći.",
    categories: ["Bitcoin"],
    tags: ["Prijevod"],
    image: "/images/articles/latin-american-bitcoin-perspective.jpg",
    originalUrl:
      "https://dvadesetjedan.com/latin-american-bitcoin-perspective/",
    languageVariant: "hr",
    readingTimeMinutes: 1,
    recommendedNextSlugs: ["zasto-je-vazna-decentralizacija-bitcoina"],
  },
  {
    slug: "btc-scenarij-uspjeha",
    title: "BTC: scenarij uspjeha",
    date: "2025-07-29 12:37:29",
    excerpt:
      "<p>Sa zadnjim cijenama koje je bitcoin dosegao 2017., optimističan scenarij za ulagače se možda čini toliko očitim da ga nije potrebno niti spominjati. Alternativno, možda se nekome čini glupo ulagati u digitalnu vrijednost koja ne počiva na nijednom…</p>\n",
    shareDescription:
      "Esej Vijaya Boyapatija o svojstvima novca i dugoročnim fazama monetizacije Bitcoina.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image: "/images/articles/btc-scenarij-uspjeha.jpg",
    originalUrl:
      "https://vijayboyapati.medium.com/the-bullish-case-for-bitcoin-6ecc8bdecc1",
    author: "Vijay Boyapati",
    originalYear: 2018,
    languageVariant: "hr",
    readingTimeMinutes: 41,
    recommendedNextSlugs: ["bitcoin-je-vrijeme"],
  },
  {
    slug: "borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda",
    title: "Borba protiv monetarnog kolonijalizma pomoću otvorenog koda",
    date: "2025-07-29 12:32:53",
    excerpt:
      "<p>Francuska još uvijek koristi monetarni kolonijalizam za iskorištavanje 15 afričkih nacija. Može li Bitcoin biti izlaz? U jesen 1993. obitelj Fodéa Diopa štedjela je za njegovu budućnost. Briljantan 18-godišnjak koji živi u Senegalu, Fodé je imao pred sobom…</p>\n",
    shareDescription:
      "Reportaža Alexa Gladsteina o CFA franku u 15 afričkih država i ulozi Bitcoina u monetarnoj neovisnosti.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Prijevod"],
    image:
      "/images/articles/borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda.jpg",
    originalUrl:
      "https://bitcoinmagazine.com/culture/bitcoin-a-currency-of-decolonization",
    author: "Alex Gladstein",
    sourceName: "Bitcoin Magazine",
    originalYear: 2021,
    languageVariant: "hr",
    readingTimeMinutes: 35,
    recommendedNextSlugs: ["selo-i-mocnik"],
  },
  {
    slug: "bitcoin-privatnost-najbolje-prakse",
    title: "Bitcoin privatnost najbolje prakse",
    date: "2025-07-29 12:30:27",
    excerpt:
      "<p>Postoji sveto carstvo privatnosti za svakog čoveka gde on bira i pravi odluke – carstvo stvoreno na bazičnim pravima i slobode koje zakon, generalno, ne sme narušavati. Džefri Fišer, Arhiepiskop Canterberija (1959) Pre ne toliko dugo, uobičajen režim…</p>\n",
    shareDescription:
      "Praktične navike Gigija i Matta Odella za zaštitu privatnosti, adresa i podataka pri korištenju Bitcoina.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin", "Privatnost", "Prijevod"],
    image: "/images/articles/bitcoin-privatnost-najbolje-prakse.jpg",
    originalUrl:
      "https://dergigi.com/2021/03/14/bitcoin-privacy-best-practices/",
    author: "Gigi & Matt Odell",
    originalYear: 2021,
    languageVariant: "sr-latn",
    readingTimeMinutes: 7,
    recommendedNextSlugs: ["zasto-je-vazna-decentralizacija-bitcoina"],
  },
  {
    slug: "bitcoin-je-vrijeme",
    title: "Bitcoin je vrijeme",
    date: "2025-07-29 12:26:32",
    excerpt:
      "<p>Jedan svjetleći sat na nebu Proglasio da vrijeme nije ni krivo ni ispravno. Robert Frost, Upoznat s noći (1928.) Vrijeme je za nas još uvijek velika misterija. To nije ništa više od koncepta; ne znamo da li uopće postoji…</p>\n",
    shareDescription:
      "Gigi objašnjava kako Bitcoin mjeri vrijeme bez centralnog sata i zašto to omogućuje pouzdanu evidenciju.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin"],
    image: "/images/articles/bitcoin-je-vrijeme.jpg",
    originalUrl: "https://dergigi.com/2021/01/14/bitcoin-is-time/",
    author: "Gigi",
    originalYear: 2021,
    languageVariant: "hr",
    readingTimeMinutes: 27,
    recommendedNextSlugs: ["btc-scenarij-uspjeha"],
  },
  {
    slug: "bitcoin-daje-ti-krila",
    title: "Bitcoin daje ti krila",
    date: "2025-07-29 12:20:29",
    excerpt:
      "<p>Kad bi janjadi iznenada izrasla krila, lavovi bi umrli od gladi Suvereni pojedinac (The Sovereign Individual) Svitanje informacijskog doba uvodi megapolitički preokret koji prijeti potkopavanjem moći nacionalne države. Glavne prijelomne točke u megapolitici obično su bile popraćene tehnološkim…</p>\n",
    shareDescription:
      "Esej o tome kako digitalni novac mijenja odnos pojedinca, vlasništva i državne kontrole.",
    categories: ["Bitcoin", "Prijevodi"],
    tags: ["Bitcoin", "Prijevod"],
    image: "/images/articles/bitcoin-daje-ti-krila.jpg",
    originalUrl:
      "https://medium.com/quantum-economics/bitcoin-gives-you-wings-663aad3bfba4/",
    sourceName: "Quantum Economics",
    languageVariant: "hr",
    readingTimeMinutes: 8,
    recommendedNextSlugs: ["bitcoin-je-vrijeme"],
  },
]
