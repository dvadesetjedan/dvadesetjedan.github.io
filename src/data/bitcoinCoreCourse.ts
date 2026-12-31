export type PrimarySourceLink = {
  label: string
  url: string
  note?: string
}

export type LessonChapter = {
  time: string
  title: string
  labTargetId?: "lab-roi" | "lab-bip39-budget" | "lab-core-defense"
}

export type LessonQuiz = {
  id: string
  question: string
  options: readonly string[]
  correctIndex: number
  explanation: string
}

export type LessonActionItem = {
  id: string
  label: string
}

export type LessonTable = {
  caption: string
  headers: readonly string[]
  rows: ReadonlyArray<readonly string[]>
}

export type LessonVisualId =
  | "1.1"
  | "1.2"
  | "1.3A"
  | "1.3B"
  | "1.4A"
  | "1.4B"
  | "1.4C"
  | "1.5"
  | "1.6"

export type CoursePictogramTopic =
  | "laptop-vault"
  | "laptop-offline"
  | "layers-stack"
  | "optical-gpg"
  | "optical-disc"
  | "mobile-spv"
  | "exchange-swap"
  | "usb-stick"
  | "server-node"
  | "scale-budget"
  | "radar-target"
  | "chip-alert"
  | "file-warning"
  | "dice-entropy"
  | "key-kdf"
  | "terminal-linux"
  | "qa-mic"
  | "radio-live"
  | "compass-idea"
  | "book-open"
  | "list-checks"
  | "table-grid"
  | "shield-caveat"
  | "clock-chapters"
  | "external-refs"
  | "check-task"
  | "quiz-brain"
  | "award-mission"
  | "ram-chip"
  | "hard-drive"
  | "calendar-lock"

export type CoursePictogramTone = "amber" | "teal" | "espresso" | "alert"

export type CourseLesson = {
  id: string
  week: number
  chapterGroup?: string
  title: string
  duration: string
  slidesRange?: string
  slidesPdfUrl?: string
  status: "recorded-week-1" | "ready-week-2" | "upcoming"
  youtubeUrl?: string
  videoPlaceholderBadge?: string
  videoPlaceholderHighlights?: readonly string[]
  pictogramTopic?: CoursePictogramTopic
  pictogramTone?: CoursePictogramTone
  visualId?: LessonVisualId
  visualImage?: string
  visualAlt?: string
  visualCaption?: string
  hook: string
  deepDiveParagraphs?: readonly string[]
  summaryBullets: readonly string[]
  dataTable?: LessonTable
  honestCaveat?: string
  primarySources?: readonly PrimarySourceLink[]
  chapters?: readonly LessonChapter[]
  actionItems?: readonly LessonActionItem[]
  labTargetId?: "lab-roi" | "lab-bip39-budget" | "lab-core-defense"
  quizzes?: readonly LessonQuiz[]
  hasAiAuditPrompt?: boolean
}

export type CourseWeek = {
  week: number
  shortLabel: string
  title: string
  totalDurationLabel: string
  releaseDate: string
  qaDate: string
  missionTitle: string
  missionSteps: readonly string[]
  labLabel: string
  labTargetId?: "lab-roi" | "lab-bip39-budget" | "lab-core-defense"
}

export type CustodyTier = {
  tier: string
  title: string
  tool: string
  purpose: string
  replenishment: string
  pictogramTopic: CoursePictogramTopic
  pictogramTone: CoursePictogramTone
}

export type EquipmentChecklistItem = {
  id: string
  category: string
  title: string
  costHint: string
  detail: string
  pictogramTopic: CoursePictogramTopic
  pictogramTone: CoursePictogramTone
}

export type AjTownsFailureCase = {
  category: string
  incident: string
  date: string
  loss: string
  failureMechanism: string
  sourceLabel: string
  sourceUrl: string
}

export type TroubleshootingItem = {
  question: string
  answer: string
  pictogramTopic: CoursePictogramTopic
}

export const COURSE_STORAGE_KEY = "dvadesetjedan:bitcoin-core-tecaj:v2"

/**
 * Drip kontrola objave: dostupni su samo tjedni <= PUBLISHED_MAX_WEEK.
 * Kada objaviš Tjedan 2, promijeni na 2 kako bi se otključali videi, slajdovi i materijali Tjedna 2.
 *
 * Samostalni DvadesetJedan Google Drive paket materijala (dijeljen s dvadesetjedanpodcast@gmail.com):
 * - Korijenska mapa tečaja: 1t3l40-Ozqj8C1xahszxd13N-zLU7l-Al
 * - Tjedan 1 mapa:          1xZOAffZ-0yXQdVGU3oLdxBLI48IBFYVT
 * Svi PDF slajdovi Tjedna 1 poslužuju se samostalno s dvadesetjedan.com (/files/bitcoin-core-tecaj/tjedan-1/).
 */
export const PUBLISHED_MAX_WEEK = 1

const VAULT_ISO_EXTERNAL_REF_URL =
  "https://github.com/btcpavao/bitcoin-core-vault-releases/releases/tag/v1.0.1"

const NODE_ISO_EXTERNAL_REF_URL =
  "https://github.com/btcpavao/bitcoin-core-node-releases/releases/tag/v1.0.2"

export const AI_AUDIT_PROMPT_TEXT = `Ponašaj se kao skeptičan Linux i Bitcoin sigurnosni revizor. Pregledaj otvoreni kod build skripti, konfiguraciju paketa, SHA256SUMS.asc i BUILD-PROVENANCE.json / SOURCE-PROVENANCE.json za Bitcoin Core Vault v1.0.1 (${VAULT_ISO_EXTERNAL_REF_URL}) i Bitcoin Core Node v1.0.2 (${NODE_ISO_EXTERNAL_REF_URL}).

Odgovori konkretno na 5 pitanja bez nagađanja:
1. Povlače li build skripte službeni Bitcoin Core 32.1 binarni paket i provjeravaju li kriptografske potpise?
2. Postoje li bilo kakvi skriveni mrežni pozivi, telemetrija, vanjske binarne datoteke bez hash provjere ili neočekivani servisi u Vault v1.0.1 (offline RAM-only) slici?
3. Kako je konfiguriran stateless / RAM-only način rada Vaulta i ostaju li tragovi novčanika na internom disku računala nakon gašenja?
4. Koje naredbe trebam lokalno pokrenuti u terminalu da samostalno verificiram PGP ključeve, SHA256SUMS.asc i *.iso.asc prije flešanja USB sticka?
5. Koje su realne granice povjerenja i sigurnosne pretpostavke ovog sustava?`

export const custodyTiers: readonly CustodyTier[] = [
  {
    tier: "1. Temeljni sloj (Hladni trezor)",
    title: "Dugoročna ušteđevina koja se rijetko pomiče",
    tool: "Bitcoin Core novčanik šifriran u GPG-u (.gpg) · Vault samo kreira i potpisuje",
    purpose:
      "Na samom laptopu ne čuvamo ništa! Bitcoin čuvamo u Bitcoin Core novčaniku (wallet.dat) šifriranom u GPG-u (.gpg) na redundantnim optičkim CD/DVD medijima uz fizički odvojene KeePassXC šifre, a generički laptop s offline RAM-only Vaultom koristimo isključivo za kreiranje tog novčanika i potpisivanje transakcija.",
    replenishment:
      "Offline Vault podižemo u radnoj memoriji samo pri kreiranju novčanika ili rijetko kada potpisujemo PSBT za nadopunu srednjeg sloja — gašenjem laptopa na njemu ne ostaje nikakav zapis.",
    pictogramTopic: "optical-gpg",
    pictogramTone: "teal",
  },
  {
    tier: "2. Srednji sloj (Tekuća potrošnja)",
    title: "Samostalno skrbništvo za brza plaćanja",
    tool: "Mobilni self-custodial (SPV / Lightning) novčanik",
    purpose:
      "Manji operativni iznos za svakodnevna ili povremena plaćanja u pokretu. Ti držiš ključeve, bez potrebe da za svaku sitnicu dešifriraš hladni .gpg novčanik u offline Vaultu.",
    replenishment:
      "Nadopunjuje se po potrebi iz hladnog trezora ili prolaznog sloja, s iznosom čiji te eventualni gubitak na mobitelu ne bi ugrozio.",
    pictogramTopic: "mobile-spv",
    pictogramTone: "amber",
  },
  {
    tier: "3. Prolazni sloj (Konverzija)",
    title: "Isključivo za zamjenu fiat ↔ Bitcoin",
    tool: "Mjenjačnica (custodial račun — kratkotrajno)",
    purpose:
      "Služi samo za ulaz iz eura u Bitcoin ili prodaju dijela Bitcoina za tekuće fiat obveze — nikad kao mjesto za dugoročno čuvanje ušteđevine.",
    replenishment:
      "Čim kupiš dogovoreni iznos, povlačiš ga u vlastito skrbništvo (u srednji sloj ili izravno na adresu svog Bitcoin Core novčanika).",
    pictogramTopic: "exchange-swap",
    pictogramTone: "alert",
  },
]

export const equipmentChecklistItems: readonly EquipmentChecklistItem[] = [
  {
    id: "eq-usb",
    category: "1. USB memorija",
    title: "1 do 3 kvalitetna USB sticka (16 GB ili više)",
    costHint: "~15–25 € ukupno",
    detail:
      "USB stickovi u sustavu imaju tri jasne uloge: (1) flešanje i instalacija Linuxa pomoću Balena Etchera, (2) podizanje (boot) offline stateless Bitcoin Core Vaulta v1.0.1 u radnu memoriju i (3) prijenos nepotpisanih i potpisanih PSBT datoteka između Nodea i Vaulta.",
    pictogramTopic: "usb-stick",
    pictogramTone: "amber",
  },
  {
    id: "eq-vault-laptop",
    category: "2. Offline radna stanica (Vault)",
    title: "Jednostavan generički Intel/AMD (amd64) laptop ili PC za Vault",
    costHint: "Postojeći ili rabljeni ~60–120 €",
    detail:
      "Na ovom laptopu ništa se ne čuva! Vault ne sinkronizira blockchain niti koristi disk — služi samo da u RAM-u privremeno otvori Bitcoin Core kada kreiraš GPG-šifrirani novčanik ili potpisuješ PSBT transakciju. Dovoljan je i 10–15 godina star amd64 laptop (Apple Silicon M1–M4 Macovi ne bootaju amd64 ISO izravno).",
    pictogramTopic: "laptop-offline",
    pictogramTone: "teal",
  },
  {
    id: "eq-node-laptop",
    category: "3. Online čvor (Node)",
    title: "Drugi generički amd64 laptop ili mini-PC za Bitcoin Core Node (ili dijeljeni start)",
    costHint: "Rabljeni ~120–220 € (500 GB – 1 TB SSD)",
    detail:
      "Ultimativni postav koristi dva fizički odvojena laptopa (jedan za online Node v1.0.2, drugi za trajno offline Vault v1.0.1). Jače računalo ovdje donosi samo nešto bržu početnu sinkronizaciju (IBD). Uz 1 TB SSD vrtiš puni čvor, a na manjem disku možeš uključiti Pruned mode.",
    pictogramTopic: "server-node",
    pictogramTone: "espresso",
  },
  {
    id: "eq-optical",
    category: "4. Fizički arhivski backup",
    title: "Vanjska USB CD/DVD pržilica + optički CD/DVD ili M-DISC mediji",
    costHint: "~25–35 € pržilica + ~10 € mediji",
    detail:
      "Za razliku od USB stickova i SSD-ova koji bez struje pate od gubitka naboja (bit-rot), optički mediji čuvaju fizički upisanu šifriranu .gpg datoteku (5–6 KB) desetljećima i otporni su na magnete i EMP.",
    pictogramTopic: "optical-disc",
    pictogramTone: "teal",
  },
  {
    id: "eq-rule-1-60",
    category: "5. Ekonomsko pravilo palca",
    title: "Ukupni trošak opreme ≤ 1/60 (~1,67 %) tvog iznosa u Bitcoinu",
    costHint: "Provjeri u kalkulatoru ispod",
    detail:
      "Nema nikakvog ekonomskog smisla potrošiti polovicu ušteđevine na opremu za čuvanje. Ako tek gradiš prve iznose, vježbaj s postojećim računalom i USB stickom, a puni dvoračunalni postav složi kad ukupni hardver padne ispod 1/60 tvog Bitcoina.",
    pictogramTopic: "scale-budget",
    pictogramTone: "amber",
  },
]

export const cohortSchedule: ReadonlyArray<{
  period: string
  title: string
  detail: string
  pictogramTopic: CoursePictogramTopic
  pictogramTone: CoursePictogramTone
}> = [
  {
    period: "Tjedan 1 · Kompletan temelj (9 lekcija)",
    title: "Zašto generički hardver, zašto NE BIP39 i zašto Linux",
    detail:
      "Svih 9 video lekcija Tjedna 1 (2 h 49 min materijala, 6 demonstracija uživo, PDF slajdovi, checklista i 18 pitanja za provjeru) dostupno je za prolazak korak po korak.",
    pictogramTopic: "laptop-vault",
    pictogramTone: "amber",
  },
  {
    period: "Tjedni Q&A seminar uživo",
    title: "Fokusirani seminar za polaznike tečaja",
    detail:
      "Zaseban tjedni Q&A termin posvećen isključivo lekcijama tečaja: prvo obrađujemo unaprijed poslana pitanja polaznika, a zatim pitanja iz chata uživo.",
    pictogramTopic: "qa-mic",
    pictogramTone: "teal",
  },
  {
    period: "Nedjeljom u 14:00",
    title: "Redovni DvadesetJedan YouTube livestream",
    detail:
      "Naš redoviti nedjeljni termin koji traje kontinuirano od 2022. godine ostaje nepromijenjen za šire Bitcoin teme i zajednicu.",
    pictogramTopic: "radio-live",
    pictogramTone: "espresso",
  },
]

export const courseWeeks: readonly CourseWeek[] = [
  {
    week: 1,
    shortLabel: "Temelji i arhitektura",
    title: "Arhitektura trezora, incidenti 2026., zamke BIP39, GPG i dedicirani Linux",
    totalDurationLabel: "9 video lekcija · 2 h 49 min · S01–S73",
    releaseDate: "Tjedan 1 — Svih 9 video lekcija i PDF prezentacija dostupno na DvadesetJedan",
    qaDate: "Tjedni Q&A seminar (najava termina u Telegram grupi)",
    missionTitle:
      "Izračunaj svoj ≤ 1/60 budžet opreme, prođi 3 simulatora i riješi svih 18 provjera Tjedna 1",
    missionSteps: [
      "Označi opremu koju već imaš (Intel/AMD računalo, USB stickove, vanjsku CD/DVD pržilicu) i provjeri pravilo ≤ 1/60 u kalkulatoru.",
      "Prođi sve tri cjeline Tjedna 1: ekonomsku targetiranost i incidente 2026. (1.3A/B), tri zamke BIP39 standarda uz Sparrow demoe (1.4A/B/C) te GPG brute-force matematiku i Linux arhitekturu (1.5 i 1.6).",
      "Riješi pitanja za provjeru razumijevanja na kraju svake lekcije i zapiši barem jedno pitanje za Q&A seminar.",
    ],
    labLabel: "ROI napadača + Sparrow BIP39 & 10.000× RTX 4090 kalkulator",
    labTargetId: "lab-roi",
  },
  {
    week: 2,
    shortLabel: "Prvi koraci u Linuxu i zašto Bitcoin Core",
    title: "Linux u 10 minuta, AI mentor, zašto Bitcoin Core i zamke laganih novčanika",
    totalDurationLabel: "4 lekcije · S74–S95",
    releaseDate: "Tjedan 2 — U pripremi",
    qaDate: "Tjedni Q&A seminar nakon objave Tjedna 2",
    missionTitle: "Samostalno flešaj i pokreni Linux Mint Live USB bez diranja diska",
    missionSteps: [
      "Preuzmi službeni Linux Mint ISO i Balena Etcher.",
      "Flešaj Linux Mint na prazan USB stick i pokreni Live okruženje iz BIOS/Boot izbornika.",
      "Prođi Bitcoin Core random.cpp štit, kompilaciju AJ Townsa (>131.700 BTC) i Electrum RBF simulator.",
    ],
    labLabel: "Bitcoin Core štit (random.cpp) + Electrum RBF simulator",
    labTargetId: "lab-core-defense",
  },
  {
    week: 3,
    shortLabel: "Kriptografska provjera ISO slika i koda",
    title: "SHA-256, PGP provjera Vault v1.0.1 & Node v1.0.2 i AI revizija koda",
    totalDurationLabel: "4 lekcije · S96+",
    releaseDate: "Tjedan 3 — U pripremi",
    qaDate: "Tjedni Q&A seminar Tjedna 3",
    missionTitle:
      "Kriptografski provjeri Vault v1.0.1 i Node v1.0.2 te odradi AI audit otvorenih build skripti",
    missionSteps: [
      "Preuzmi Vault v1.0.1 i Node v1.0.2 ISO slike zajedno s PGP potpisima i SHA256SUMS.asc datotekom.",
      "Verificiraj PGP potpise i SHA-256 sažetke u terminalu prije prvog flešanja.",
      "Kopiraj AI Audit prompt iz Lekcije 3.3 i neovisno provjeri javne build skripte.",
    ],
    labLabel: "AI Audit prompt za Vault v1.0.1 & Node v1.0.2",
  },
  {
    week: 4,
    shortLabel: "Podizanje Vaulta, Nodea i novčanika",
    title: "Podizanje RAM-only Vaulta i online Nodea + kreiranje šifriranog novčanika",
    totalDurationLabel: "4 lekcije · Praktični rad",
    releaseDate: "Tjedan 4 — U pripremi",
    qaDate: "Tjedni Q&A seminar Tjedna 4",
    missionTitle:
      "Podigni offline RAM-only Vault v1.0.1 i online Node v1.0.2 te kreiraj šifrirani novčanik",
    missionSteps: [
      "Pokreni Bitcoin Core Vault v1.0.1 offline u RAM-u i instaliraj Node v1.0.2 (Bitcoin Core 32.1).",
      "Kreiraj BIP380 descriptor novčanik u Vaultu (File → Create Wallet).",
      "Generiraj 6-riječni (~77,5 bita) ili 8-riječni (~103,4 bita) passphrase u KeePassXC-u i šifriraj novčanik.",
    ],
    labLabel: "KeePassXC & RTX 4090 kalkulator sigurnosnog budžeta",
    labTargetId: "lab-bip39-budget",
  },
  {
    week: 5,
    shortLabel: "Slojeviti GPG backup i optički mediji",
    title: "Slojeviti GPG backup, optički CD/DVD mediji i fizičko razdvajanje",
    totalDurationLabel: "4 lekcije · Praktični rad",
    releaseDate: "Tjedan 5 — U pripremi",
    qaDate: "Tjedni Q&A seminar Tjedna 5",
    missionTitle:
      "Izradi slojeviti .gpg backup na optičkim medijima i fizički razdvoji datoteke od šifri",
    missionSteps: [
      "Izvezi wallet.dat (File → Backup Wallet) i omotaj ga vanjskim GPG slojem u RAM-only Vaultu.",
      "Snimi .gpg kopije na optičke CD/DVD medije i provjeri čitljivost + Restore Wallet u čistoj RAM sesiji.",
      "Geografski razdvoji kopije .gpg datoteke od zapisanih KeePassXC passphraseova.",
    ],
    labLabel: "Simulator redundancije (gubitak vs. krađa)",
    labTargetId: "lab-bip39-budget",
  },
  {
    week: 6,
    shortLabel: "Watch-only čvor, PSBT ciklus i test oporavka",
    title: "Watch-only čvor, Mainnet test (~15 €), PSBT ciklus i Slijepi test nasljednika",
    totalDurationLabel: "5 lekcija · Završni ispit u praksi",
    releaseDate: "Tjedan 6 — U pripremi",
    qaDate: "Završni Q&A seminar Kohorte #1",
    missionTitle:
      "Odradi puni Mainnet test (~15 €): brisanje → GPG oporavak → USB PSBT potpis i Blind Heir Drill",
    missionSteps: [
      "Uvezi watch-only deskriptore na online Node v1.0.2 i pošalji mali testni iznos (~15 €) na Mainnetu.",
      "Izradi PSBT na online Nodeu, prenesi ga USB-om na offline RAM-only Vault, potpiši, ugasi Vault i pošalji transakciju u mempool.",
      "Provedi Slijepi test nasljednika s članom obitelji koristeći samo napisane upute bez usmene pomoći.",
    ],
    labLabel: "Mainnet test protokol i godišnji Recovery Drill",
  },
]

export const courseLessons: readonly CourseLesson[] = [
  // ==========================================================================
  // TJEDAN 1 — SVIH 9 OBJAVLJENIH SPEECH-FIRST LEKCIJA (1.1 – 1.6)
  // ==========================================================================
  {
    id: "1.1",
    week: 1,
    chapterGroup: "I. Arhitektura trezora i oprema",
    title: "Laptop kao Bitcoin trezor",
    duration: "13:55",
    slidesRange: "Slajdovi S01–S08 (8)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.1-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=qh0ZA2YCAT0",
    status: "recorded-week-1",
    pictogramTopic: "laptop-vault",
    pictogramTone: "amber",
    visualId: "1.1",
    visualImage: "/images/course/lekcija-1-1-laptop.jpg",
    visualAlt:
      "Običan generički prijenosnik zatvoren na drvenom stolu uz bilježnicu na dnevnom svjetlu.",
    visualCaption:
      "Običan generički laptop bez ikakvih kripto obilježja: u spoju s čistim Linuxom i Bitcoin Coreom postaje neupadljiva radna stanica za tvoj trezor.",
    videoPlaceholderBadge: "Video lekcija (13:55) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Put svakog bitcoinera: od mjenjačnice (Mt. Gox, FTX, Bybit) preko SPV-a i hardverskih novčanika do čistog Bitcoin Corea",
      "Zašto multisig nije sigurnosna kopija (backup) nego politika autorizacije trošenja",
      "Tri sastojka dugoročnog trezora (generički hardver + Linux + Bitcoin Core) na horizontu od 33 halvinga",
    ],
    hook: "Gotovo svaki bitcoiner prođe isti put: mjenjačnica, prvi mobilni BIP39 novčanik, kupnja hardverskog novčanika pa priča o multi-vendor multisigu — a da nikad ne stane i iz prvih principa provjeri kome i čemu u tom lancu mora vjerovati.",
    deepDiveParagraphs: [
      "Prvi korak većine ljudi je ostavljanje Bitcoina na mjenjačnici u skrbničkom (custodial) aranžmanu. Povijest od Mt. Goxa preko FTX-a do Bybit haka stalno podsjeća da Bitcoin na mjenjačnici nije tvoj Bitcoin nego obećanje treće strane. No prijelaz u samostalno skrbništvo uvodi dva različita rizika kojima moramo upravljati istovremeno: rizik krađe i rizik vlastite greške (gubitka pristupa) — zato svaki novi korak u ovom tečaju prvo vježbamo mirno i na malom iznosu.",
      "Kada ljudi krenu dalje, industrija ih usmjerava na BIP39 riječi, lagane (SPV) novčanike koji se oslanjaju na tuđe servere, a zatim na specijalizirane hardverske novčanike i složene 2-od-3 multi-vendor multisig kombinacije. Ključna zabluda je tretiranje multisiga kao zamjene za kvalitetan backup: višepotpisni novčanik ima jasnu svrhu kod kolaborativnog skrbništva i raspodjele ovlasti trošenja (tko i pod kojim uvjetima smije potpisati), ali kao mehanizam običnog backupa za pojedinca često samo umnožava uređaje, proizvođače i točke na kojima oporavak može zapeti.",
      "Središnja teza ovog tečaja je jednostavna: ne treba ti hardverski novčanik. Obično generičko računalo, čist i dediciran Linux operativni sustav te referentni klijent Bitcoin Core daju ti najčišći, najprovjerljiviji trezor. Jedini stvarni kompromis Bitcoin Corea je početno preuzimanje i provjera svih blokova (Initial Block Download — IBD), što rješavamo jednom (uz opciju Pruned načina rada na manjim diskovima). U 2026. godini prošli smo tek 4. od ukupno 33 halvinga — gradimo vještinu i arhitekturu za desetljeća pred nama.",
    ],
    summaryBullets: [
      "Dva temeljna rizika u self-custodyju su krađa i vlastiti gubitak pristupa — dobar sustav ne smije smanjivati jedan rizik tako da eksplodira drugi.",
      "Hardverski novčanici nose strukturni problem ekonomske ciljanosti: 100 % tih uređaja proizvedeno je i kupljeno isključivo za čuvanje kriptovaluta.",
      "Multisig (npr. 2-od-3) je politika autorizacije trošenja i alat za kolaborativno skrbništvo, a ne zamjena za čist, šifriran i jednostavan backup.",
      "Tri sastojka našeg sustava: (1) generički hardver, (2) dedicirani otvoreni Linux i (3) referentni klijent i puni čvor Bitcoin Core.",
      "Jedini trade-off punog čvora je jednokratni Initial Block Download (IBD), uz mogućnost Pruned načina rada ako nemaš veliki disk.",
    ],
    honestCaveat:
      "Za ljude koji tek kupuju prve manje iznose, zadržavanje malog iznosa u jednostavnijem aranžmanu dok uče nije grijeh — veća je pogreška na brzinu složiti komplicirani sustav koji ne razumiješ. Ovaj tečaj gradimo korak po korak za dugoročnu ušteđevinu.",
    primarySources: [
      {
        label: "Bitcoin Core — službena stranica (bitcoincore.org)",
        url: "https://bitcoincore.org/",
        note: "Referentni klijent i puni čvor Bitcoin protokola",
      },
      {
        label: "Bitcoin Core — službena dokumentacija i verifikacija izdanja",
        url: "https://bitcoincore.org/en/download/",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: Laptop kao Bitcoin trezor" },
      { time: "01:03", title: "Početak na mjenjačnici (Bybit, FTX, Mt. Gox)" },
      { time: "02:05", title: "Dva različita rizika i vježba na malom iznosu" },
      { time: "02:45", title: "Prvi self-custody: BIP39 i lagani (SPV) novčanici" },
      {
        time: "04:32",
        title: "Hardverski novčanici i ekonomska ciljanost",
        labTargetId: "lab-roi",
      },
      { time: "06:17", title: "„Ultimativni“ model: multi-vendor multisig" },
      { time: "07:50", title: "Multisig nije backup — nego politika trošenja" },
      { time: "08:31", title: "Kolaborativno skrbništvo (2-od-3)" },
      { time: "09:55", title: "Tri sastojka: generički hardver + Linux + Bitcoin Core" },
      { time: "11:50", title: "Jedini kompromis: Initial Block Download (IBD) i Pruned mode" },
      { time: "12:48", title: "Zaključak: 4 od 33 halvinga i dugoročni horizont" },
    ],
    actionItems: [
      {
        id: "1.1-a1",
        label: "Razumijem razliku između uloge sigurnosne kopije (backupa) i politike autorizacije trošenja (multisig).",
      },
      {
        id: "1.1-a2",
        label: "Pregledao sam prezentaciju Lekcije 1.1 (S01–S08) i glavna tri sastojka sustava.",
      },
    ],
    quizzes: [
      {
        id: "1.1-q1",
        question: "Koja je stvarna inženjerska uloga višepotpisnog (multisig) novčanika u Bitcoinu?",
        options: [
          "Zamjena za šifriranje sigurnosne kopije kod pojedinca koji ne želi čuvati lozinku.",
          "Definiranje politike autorizacije trošenja i podjela ovlasti (npr. kolaborativno ili obiteljsko/poslovno skrbništvo).",
          "Ubrzavanje početne sinkronizacije blockchaina (IBD).",
        ],
        correctIndex: 1,
        explanation:
          "Multisig rješava pitanje TKO i po kojim pravilima smije autorizirati trošenje. Koristiti 3 različita hardverska novčanika samo kao „backup za jednog čovjeka“ uvodi nepotrebnu operativnu krhkost.",
      },
      {
        id: "1.1-q2",
        question: "Koji je jedini stvarni praktični kompromis pokretanja vlastitog Bitcoin Core punog čvora u usporedbi s laganim SPV novčanikom?",
        options: [
          "Moraš plaćati mjesečnu pretplatu razvojnom timu Bitcoin Corea.",
          "Jednokratno početno preuzimanje i neovisna verifikacija povijesti blokova (Initial Block Download — IBD).",
          "Bitcoin Core ne može generirati suvremene Taproot i SegWit adrese.",
        ],
        correctIndex: 1,
        explanation:
          "IBD traži malo strpljenja i prostora na disku (ili uključivanje Pruned načina rada), ali zauzvrat trajno uklanja potrebu da vjeruješ bilo čijem tuđem indeksnom serveru.",
      },
    ],
  },

  {
    id: "1.2",
    week: 1,
    chapterGroup: "I. Arhitektura trezora i oprema",
    title: "Tri razine i oprema sustava",
    duration: "10:41",
    slidesRange: "Slajdovi S09–S13 (5)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.2-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=b0BTUbyLK74",
    status: "recorded-week-1",
    pictogramTopic: "layers-stack",
    pictogramTone: "teal",
    visualId: "1.2",
    visualImage: "/images/course/lekcija-1-2-oprema-cd.jpg",
    visualAlt:
      "Generički crni prijenosnik pokraj kutije s arhivskim optičkim CD i DVD diskovima na drvenom stolu.",
    visualCaption:
      "Ključevi ne žive na laptopu: novčanik se trajno čuva šifriran u GPG-u na optičkim CD/DVD medijima, dok laptop služi samo kao privremena RAM radna stanica.",
    videoPlaceholderBadge: "Video lekcija (10:41) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Ptičja perspektiva: 3 razine skrbništva (GPG-šifrirani Bitcoin Core novčanik · Mobilni SPV za plaćanja · Mjenjačnica za fiat konverziju)",
      "Sva potrebna oprema: USB stickovi za 3 uloge, 1 ili 2 generička amd64 laptopa i optički CD/DVD mediji",
      "Ekonomsko pravilo palca: cjelokupni hardver ne bi smio prelaziti 1/60 ukupnog iznosa u Bitcoinu",
    ],
    hook: "Prije nego što uđemo u kriptografiju i operativni sustav, postavljamo ptičju perspektivu: kako izgleda praktična podjela Bitcoina u tri razine u stvarnom životu i što ti točno od opreme treba na stolu.",
    deepDiveParagraphs: [
      "U praksi ne držimo sav Bitcoin na istom mjestu niti za istu namjenu. Najdonji, temeljni sloj (hladni trezor) namijenjen je dugoročnoj štednji koja se rijetko pomiče: važno je razumjeti da na samom laptopu ne čuvamo ništa — Bitcoin čuvamo u Bitcoin Core novčaniku šifriranom u GPG-u (.gpg), a offline RAM-only Vault koristimo samo za kreiranje tog novčanika i potpisivanje transakcija. Srednji sloj je manji iznos na mobilnom, samostalnom (self-custodial SPV) novčaniku s kojeg možeš obaviti brza plaćanja bez vlastitog punog čvora u džepu. Treći, najviši prolazni sloj je mjenjačnica u skrbničkom (custodial) obliku isključivo kada trebaš obaviti konverziju iz fiata u Bitcoin ili obratno — te tri razine se po potrebi mirno nadopunjavaju.",
      "Za naš cjelokupni sustav ne gradimo nikakve umjetne „levele“ nego koristimo standardnu, generičku opremu: jedan ili više USB stickova (za flešanje i instalaciju sustava, za bootanje offline stateless Bitcoin Core Vaulta u radnu memoriju te za prijenos PSBT transakcija pri potpisivanju), jedno ili idealno dva generička računala s Intel ili AMD (amd64) procesorom, te optičke CD/DVD medije (uz jeftinu vanjsku USB pržilicu) za trajni fizički zapis šifriranih .gpg sigurnosnih kopija.",
      "Posebno kod laptopa za offline Vault nemoj razmišljati o skupom stroju: budući da se na njemu ništa trajno ne sprema i on uopće ne sinkronizira blockchain, nego samo privremeno u RAM-u otvori Bitcoin Core da kreira novčanik ili potpiše transakciju, dovoljan je i više od 10–15 godina star, jeftin zamjenjivi generički laptop. Drugi laptop za online Bitcoin Core Node može biti malo bolji (SSD disk), ali ni on ne traži ništa egzotično jer jači procesor donosi samo nešto brži početni sync. Ekonomsko pravilo palca glasi: sav hardver zajedno (računala, USB stickovi, pržilica i CD-i) ne bi smio koštati više od jedne šezdesetine (1/60) tvog ukupnog iznosa u Bitcoinu.",
    ],
    summaryBullets: [
      "Tri razine u stvarnom životu: (1) Bitcoin Core novčanik šifriran u GPG-u (uz offline RAM Vault samo za kreiranje i potpisivanje), (2) Mobilni self-custodial SPV novčanik za plaćanja i (3) Mjenjačnica isključivo za ulaz/izlaz iz fiata.",
      "USB stickovi pokrivaju tri uloge: instalaciju OS-a, pokretanje offline stateless Vaulta u RAM-u i prijenos PSBT datoteka.",
      "Na offline Vault laptopu ne čuvamo ništa — to je zamjenjivo generičko amd64 računalo koje ne sinkronizira lanac; online Node laptop traži SSD prostor za blokove.",
      "Optički mediji (CD/DVD + vanjska USB pržilica) služe za dugoročnu fizičku arhivu šifriranih .gpg datoteka novčanika.",
      "Pravilo ≤ 1/60: ako cjelokupna oprema košta npr. 250 €, takav puni dvoračunalni postav ima puni ekonomski smisao od ~15.000 € ušteđevine naviše (prije toga vježbaš na postojećem računalu i USB sticku).",
    ],
    dataTable: {
      caption: "Pregled 3 razine skrbništva i opreme sustava (Lekcija 1.2)",
      headers: ["Komponenta / razina", "Uloga u sustavu", "Ključna napomena"],
      rows: [
        [
          "1. Bitcoin Core novčanik u GPG-u (.gpg)",
          "Dugoročni hladni trezor (rijetko se pomiče)",
          "Na laptopu se ne čuva ništa! Ključevi su u .gpg datoteci na CD/DVD-u; RAM Vault samo kreira i potpisuje",
        ],
        [
          "2. Mobilni SPV novčanik",
          "Srednji sloj za tekuća plaćanja",
          "Self-custodial na mobitelu za manje iznose; nadopunjuje se po potrebi",
        ],
        [
          "3. Mjenjačnica (custodial)",
          "Isključivo konverzija fiat ↔ Bitcoin",
          "Nikad za dugoročno čuvanje; povlačenje odmah nakon kupnje",
        ],
        [
          "USB stickovi + CD/DVD mediji",
          "Flešanje OS-a, Live Vault, PSBT prijenos i .gpg arhiva",
          "Sveukupni trošak sve opreme držati ≤ 1/60 iznosa u Bitcoinu",
        ],
      ],
    },
    honestCaveat:
      "Naše ISO slike (Vault v1.0.1 i Node v1.0.2) građene su za standardnu Intel/AMD (x86_64 / amd64) arhitekturu i ne bootaju se izravno na Apple Silicon (M1–M4) Macovima. Upravo zato za trezor koristimo jeftin, generički rabljeni poslovni laptop (poput starijeg ThinkPada, Della ili HP-a).",
    primarySources: [
      {
        label: "Balena Etcher — alat za flešanje ISO slika na USB",
        url: "https://etcher.balena.io/",
      },
      {
        label: "Bitcoin Core Vault v1.0.1 — ISO izdanje i PGP potpisi (GitHub)",
        url: VAULT_ISO_EXTERNAL_REF_URL,
        note: "bitcoin-core-vault-v1.0.1-amd64.iso (1,12 GB · 20.12.2026.)",
      },
      {
        label: "Bitcoin Core Node v1.0.2 — ISO izdanje i PGP potpisi (GitHub)",
        url: NODE_ISO_EXTERNAL_REF_URL,
        note: "bitcoin-core-node-v1.0.2-core32.1-amd64.iso (1,69 GB · 22.12.2026.)",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod — ptičja perspektiva samostalnog skrbništva" },
      { time: "00:21", title: "Tri razine skrbništva (Cold storage, Mobilni SPV, Mjenjačnica)" },
      { time: "01:59", title: "Oprema (1/4): USB stickovi i tri ključne uloge" },
      { time: "04:37", title: "Oprema (2/4): Generički laptop ili PC (amd64 vs. Apple Silicon)" },
      { time: "05:32", title: "Vault (offline potpisnik) vs. Node (online čvor)" },
      { time: "06:52", title: "Oprema (3/4): Optički mediji (CD / DVD) i GPG backup" },
      { time: "08:06", title: "Pravilo palca (4/4): ≤ 1/60 ukupne ušteđevine" },
      { time: "09:36", title: "Kompletna checklista opreme i najava sljedeće lekcije" },
    ],
    actionItems: [
      {
        id: "1.2-a1",
        label: "Provjerio sam svoj ciljani budžet za opremu prema pravilu ≤ 1/60 u kalkulatoru opreme.",
      },
      {
        id: "1.2-a2",
        label: "Provjerio sam imam li pristup barem jednom Intel/AMD (amd64) računalu i USB stickovima za vježbu.",
      },
    ],
    quizzes: [
      {
        id: "1.2-q1",
        question: "Zašto računalo za offline Bitcoin Core Vault uopće ne mora biti snažno ni novo?",
        options: [
          "Zato što Vault preuzima samo zadnja 3 bloka s interneta.",
          "Zato što Vault nikad ne sinkronizira blockchain — on samo u RAM-u otvori Bitcoin Core, kreira novčanik ili potpiše PSBT transakciju.",
          "Zato što potpise umjesto njega računa vanjska CD pržilica.",
        ],
        correctIndex: 1,
        explanation:
          "Sav teret sinkronizacije i čuvanja blokova nosi online Node. Offline Vault radi čiste, trenutne kriptografske operacije koje bez problema izvršava i 10–15 godina star laptop.",
      },
      {
        id: "1.2-q2",
        question: "Što kaže ekonomsko pravilo palca (≤ 1/60) iz Lekcije 1.2?",
        options: [
          "Na mjenjačnici uvijek treba držati točno 1/60 ušteđevine.",
          "Ukupni trošak sve opreme za trezor (laptopi, USB stickovi, pržilica i CD-i) ne bi smio prelaziti jednu šezdesetinu ukupnog iznosa u Bitcoinu.",
          "Lozinku treba mijenjati svakih 60 dana.",
        ],
        correctIndex: 1,
        explanation:
          "Sigurnosna arhitektura mora biti ekonomski razmjerna iznosu koji štiti — dok tek gradiš ušteđevinu, učiš na postojećem hardveru bez nepotrebnog troška.",
      },
    ],
  },

  {
    id: "1.3A",
    week: 1,
    chapterGroup: "II. Hardverski novčanici i zamke BIP39",
    title: "Ekonomska targetiranost, klonovi i AI prijetnje",
    duration: "20:38",
    slidesRange: "Slajdovi S14–S24 (11)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.3A-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=zfCJNupGBm0",
    status: "recorded-week-1",
    pictogramTopic: "radar-target",
    pictogramTone: "alert",
    visualId: "1.3A",
    visualImage: "/images/course/lekcija-1-3a-ciljanost.jpg",
    visualAlt:
      "Police ispunjene stotinama identičnih neoznačenih crnih prijenosnika na dnevnom svjetlu.",
    visualCaption:
      "Anonimnost mase: PC industrija u samo dva tjedna (~10,4 milijuna jedinica) isporuči više običnih računala nego Ledger i Trezor u cijeloj svojoj povijesti.",
    videoPlaceholderBadge: "Video lekcija (20:38) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Ugao napadača: 100 od 100 hardverskih novčanika = Bitcoin meta vs. < 1 od 100 generičkih laptopa",
      "Razmjer tržišta (Gartner/IDC): 2 tjedna globalne isporuke PC-a premašuju sve prodane Ledger i Trezor uređaje u povijesti",
      "Mit otvorenog koda (5 godina Coldcard buga), fizički klonovi, Retirement Attack, curenje kućnih adresa i AI phishing rojevi",
    ],
    hook: "Stavi se u kožu racionalnog napadača s ograničenim budžetom i vremenom: hoćeš li ulagati u kompromitaciju opskrbnog lanca gdje 100 od 100 uređaja čuva kriptovalute, ili nasumičnih laptopa u trgovini od kojih gotovo nijedan nikad neće vidjeti Bitcoin?",
    deepDiveParagraphs: [
      "Temeljni razlog zašto ne preporučujem hardverske novčanike nije pitanje je li pojedini čip danas dobar ili loš, nego ekonomska targetiranost. Od 100 proizvedenih i kupljenih hardverskih novčanika, svih 100 namijenjeno je skrbništvu nad kriptovalutama — to je koncentrirani medeni lonac (honeypot). Nasuprot tome, PC industrija godišnje isporuči oko 270 do 279,5 milijuna računala (~5,2 milijuna tjedno): u samo dva tjedna svijet proizvede više običnih laptopa i računala (~10,4 milijuna) nego što su Ledger (>8 milijuna) i Trezor (>2 milijuna) prodali zajedno u cijeloj svojoj povijesti.",
      "Čest odgovor u zajednici glasi: „ali moj hardverski novčanik je open-source“. Otvoreni kod je nužan uvjet, ali nije čarobno jamstvo — što je 30.07.2026. bolno potvrdio Coldcard, gdje je kritični propust u generatoru nasumičnosti ostao neprimijećen punih pet godina unatoč javno dostupnom kodu. Kada na to dodaš fizičke klonove u opskrbnom lancu, koncept uspavane kompromitacije (Retirement Attack — uređaj godinama radi prividno ispravno dok štednja na njemu ne naraste), te spajanje na proizvođačeve ili javne Electrum servere, vidiš koliko se povjerenja gomila na uskom grlu jednog malog proizvođača.",
      "Konačno, sama kupnja specijaliziranog Bitcoin gadgeta stvara trajni digitalni i fizički trag: ime, email, broj telefona i kućna adresa dostave ulaze u baze proizvođača, web-trgovina i kurirskih službi. U doba autonomnih AI phishing rojeva i glasovne/video impersonacije, javno procurjela lista kupaca hardverskih novčanika postaje savršeni imenik meta — kako za sofisticirani digitalni phishing, tako i za fizičku iznudu ($5 wrench attack). Generički laptop kupljen u običnoj trgovini ne stavlja nikakvu Bitcoin etiketu na tvoja kućna vrata.",
    ],
    summaryBullets: [
      "100 / 100 hardverskih novčanika nosi etiketu „ovdje ima kriptovaluta“, dok se generički laptop utapa u ~270–279,5 milijuna računala godišnje.",
      "Otvoreni kod na nišnom uređaju ima puno manju stvarnu koncentraciju neovisne kriptografske revizije nego sam Bitcoin Core i Linux kernel.",
      "Opskrbni lanac i „Retirement Attack“: napadaču se isplati izraditi savršen klon ili hardverski implant za nišni kripto uređaj, dok je isti napad na nasumični PC ekonomski besmislen.",
      "Kupnja hardverskog novčanika ostavlja dosje o meti (ime, kućna adresa, telefon, email) kod proizvođača, e-commerce platformi i dostavnih službi.",
      "U AI eri rojevi agenata automatiziraju personalizirani phishing nad procurjelim bazama kupaca po cijeni blizu nule.",
    ],
    dataTable: {
      caption: "Usporedba ekonomske targetiranosti: Hardverski novčanik vs. Generički laptop",
      headers: ["Dimenzija rizika", "Hardverski novčanik", "Dedicirani generički laptop"],
      rows: [
        [
          "Vjerojatnost da uređaj drži kripto",
          "100 % (100 od 100 uređaja)",
          "Daleko ispod 1 % (igla u plastu sijena)",
        ],
        [
          "Veličina tržišta",
          "~10–11 mil. kumulativno u povijesti (Ledger + Trezor)",
          "~270–279,5 mil. isporučenih PC-a svake godine (~10,4 mil. u 2 tjedna)",
        ],
        [
          "Trag kupnje i dostave",
          "Stvara trajni zapis „vlasnik Bitcoina“ na tvojoj kućnoj adresi",
          "Obična kupnja opće elektronike u gotovini ili običnoj trgovini",
        ],
        [
          "Očekivani ROI za napadača",
          "Visok (svaki kompromitirani komad je potencijalni plijen)",
          "Ekonomski neisplativ za neselektivni Bitcoin supply-chain napad",
        ],
      ],
    },
    honestCaveat:
      "Generički hardver također ima globalni opskrbni lanac i nije čarobno imun na državne obavještajne napade — zato nikad ne uspoređujemo hardverski novčanik sa svakodnevnim Windows laptopom punim mailova, nego isključivo s offline, stateless Debian trezorom na generičkom računalu.",
    primarySources: [
      {
        label: "Gartner — Worldwide PC Shipments Report",
        url: "https://www.gartner.com/en/newsroom",
        note: "~270+ milijuna isporučenih PC jedinica godišnje",
      },
      {
        label: "IDC — Worldwide Quarterly Personal Computing Device Tracker",
        url: "https://www.idc.com/promo/pcdforecast",
      },
    ],
    chapters: [
      {
        time: "00:00",
        title: "Uvod: ekonomska targetiranost i ugao napadača",
        labTargetId: "lab-roi",
      },
      {
        time: "01:49",
        title: "100 / 100 hardverskih novčanika vs. < 1 / 100 generičkog hardvera",
        labTargetId: "lab-roi",
      },
      { time: "04:16", title: "Igla u plastu sijena vs. Honeypot" },
      { time: "05:26", title: "Razmjer tržišta: dva tjedna PC-a > svi hardverski novčanici ikad" },
      { time: "07:05", title: "Mit otvorenog koda: Coldcard i 5 godina neotkrivenog buga" },
      { time: "08:44", title: "Ekonomska asimetrija laboratorijske revizije" },
      { time: "10:30", title: "Fizički klonovi i opskrbni lanac" },
      { time: "11:37", title: "Retirement Attack: uspavana kompromitacija" },
      { time: "13:12", title: "Privatnost kupnje, Electrum i vendor serveri" },
      { time: "15:08", title: "Dosje o meti i fizički rizik ($5 wrench attack)" },
      { time: "15:48", title: "Phishing u AI eri: rojevi agenata i impersonacija" },
      {
        time: "18:01",
        title: "Zaključak: strukturni problem, ROI računica i najava 1.3B",
        labTargetId: "lab-roi",
      },
    ],
    actionItems: [
      {
        id: "1.3A-a1",
        label: "Isprobao sam ROI simulator napadača (100 HW novčanika vs. 100 generičkih laptopa).",
      },
      {
        id: "1.3A-a2",
        label: "Razumijem zašto kupnja specijaliziranog kripto uređaja ostavlja trajni metapodatkovni signal na kućnoj adresi.",
      },
    ],
    labTargetId: "lab-roi",
    quizzes: [
      {
        id: "1.3A-q1",
        question: "Koliko otprilike treba globalnoj PC industriji da isporuči više računala nego što su Ledger i Trezor zajedno prodali u cijeloj svojoj povijesti (~10–11 milijuna)?",
        options: [
          "Otprilike dva tjedna (~270+ mil. PC-a godišnje ≈ 5,2 mil. tjedno).",
          "Oko pet godina.",
          "Nikad — hardverskih novčanika ima više nego laptopa.",
        ],
        correctIndex: 0,
        explanation:
          "Uz ~270–279,5 milijuna isporučenih PC računala godišnje, dvotjedna globalna proizvodnja (~10,4 mil.) izjednačava cjelokupnu povijesnu prodaju obaju najvećih proizvođača hardverskih novčanika.",
      },
      {
        id: "1.3A-q2",
        question: "Što opisuje koncept „Retirement Attack“ (uspavana kompromitacija)?",
        options: [
          "Zaboravljanje PIN-a nakon odlaska u mirovinu.",
          "Kompromitirani uređaj ili generator ključeva koji godinama radi prividno normalno dok korisnik na njega ne akumulira životnu ušteđevinu.",
          "Gašenje starih Bitcoin rudara nakon halvinga.",
        ],
        correctIndex: 1,
        explanation:
          "Pametan napadač ne mora isprazniti prvih 50 € testne transakcije — suženi prostor entropije ili skriveni propust omogućuje mu da pričeka dok se na adresama ne skupi ozbiljan iznos.",
      },
    ],
  },

  {
    id: "1.3B",
    week: 1,
    chapterGroup: "II. Hardverski novčanici i zamke BIP39",
    title: "Incidenti hardverskih novčanika 2026.",
    duration: "19:59",
    slidesRange: "Slajdovi S25–S35 (11)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.3B-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=08TE98yQsaE",
    status: "recorded-week-1",
    pictogramTopic: "chip-alert",
    pictogramTone: "alert",
    visualId: "1.3B",
    visualImage: "/images/course/lekcija-1-3b-implant.jpg",
    visualAlt:
      "Makro prikaz rastavljenog ručnog elektroničkog uređaja s dodatnom zalemljenom mikro-pločicom ispod kabela zaslona.",
    visualCaption:
      "Fizički opskrbni lanac i baze kupaca: pasivni implant ispod zaslona prolazi softverski Genuine Check, dok narudžba kripto uređaja trajno veže tvoje ime uz kućnu adresu.",
    videoPlaceholderBadge: "Video lekcija (19:59) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Empirijski dosje 2026.: tri klase stvarnih propusta — kriptografija/firmware, fizički implanti u opskrbnom lancu i masovna curenja baza kupaca",
      "Coldcard RNG bug, CryptoBilis LTE/eSIM implanti (~90 mil. $) koji prolaze Genuine Check, Trezor, BitBox, Ledger Taproot nonce bug, Foundation, Bitkey, Keystone, Tangem i Jade",
      "Više od 620.000 javno potvrđenih procurelih zapisa kupaca samo u 2026. godini",
    ],
    hook: "Teorija ekonomske targetiranosti iz prethodne lekcije nije hipoteza — samo tijekom 2026. godine gotovo nijedan poznati proizvođač hardverskih novčanika nije prošao bez ozbiljnog kriptografskog propusta, fizičkog implanta ili curenja kućnih adresa kupaca.",
    deepDiveParagraphs: [
      "Prva kategorija su tihi kriptografski i firmware propusti u samom uređaju. Dana 30.07.2026. Coinkite je objavio kritični propust za Coldcard (Mk2–Mk5 i Q): zbog makroa MICROPY_HW_ENABLE_RNG=0 iz 2021. uređaj je zaobilazio hardverski TRNG i padao na predvidivi softverski PRNG (Yasmarang), što je omogućilo offline rekonstrukciju ključeva i krađu milijuna dolara bez fizičkog pristupa uređaju. Dana 15.12.2026. Ledger je objavio tehnički izvještaj o 6-bitnom biasu u OS RNG-u koji je ugrozio Taproot potpise u Bitcoin aplikaciji (< 2.6.0), dok je BitBox02 17.08.2026. krpao tri propusta u bootloaderu i firmwareu (uključujući CVE-2026-140033). Svako ažuriranje firmwarea pritom stavlja korisnika pred neugodnu dilemu: ako ne ažuriraš, ostaješ izložen starom propustu; ako ažuriraš, iznova vjeruješ novom kodu i kanalu distribucije.",
      "Druga kategorija su fizički napadi na opskrbni lanac. Dana 10.10.2026. otkriven je slučaj CryptoBilis (~86–93 milijuna dolara štete): kriminalna skupina ugradila je minijaturnu pločicu s mikrokontrolerom, antenom i eSIM-om ispod zaslona pravih Ledger (Nano X, Flex) i Trezor Safe 5 uređaja kod ovlaštenog preprodavača. Dok je žrtva zapisivala 24 riječi, implant ih je tiho slao preko mobilne LTE mreže — a uređaji su uredno prolazili službeni Ledgerov „Genuine Check“ jer čip i firmware nisu bili dirani! Iste 2026. godine Keystone je morao fizički uništiti 18.835 neprodanih uređaja nakon proboja tvorničkog WebAuth ključa, a istraživači Ledger Donjona demonstrirali su laserske napade (laser fault injection) na Trezor TROPIC01 čip i Tangem kartice.",
      "Treća kategorija je masovno curenje osobnih podataka kupaca preko proizvođača i njihovih dostavnih/marketinških partnera — čak i za narudžbe za koje se tvrdilo da su odavno obrisane! Samo u 2026. Trezor je pogodio trostruki proboj (ShipMonk >81.000 kupaca uključujući stare „obrisane“ narudžbe iz 2019.–2021., Brevo ~347.149 emailova i Skladon ~114.133 EU narudžbi), Foundation Passport proboj Cloudflare/Mailgun kanala (>23.000 personaliziranih phishing poruka iz stare „obrisane“ WooCommerce baze s ~5.600 kućnih adresa), Bitkey (Block) curenje objavljeno 07.12.2026. preko AfterShip API-ja (8.708 emailova i 1.108 kućnih adresa), uz Ledger (Global-e/Yotpo), SafePal (~39.798+) i Tangem — ukupno preko 620.000 zapisa kupaca u jednoj jedinoj godini. Zaključak je jasan: ne kupuj signal.",
    ],
    summaryBullets: [
      "Coldcard (30.07.2026.): 5 godina skriven build bug (Yasmarang PRNG) omogućio offline krađu sredstava; firmware update ne spašava već stvoreni slabi seed.",
      "CryptoBilis (10.10.2026., ~86–93 mil. $): fizički eSIM/LTE implanti ispod ekrana pravih Ledger i Trezor Safe 5 uređaja prolazili su softverski Genuine Check.",
      "Ledger (15.12.2026. Taproot RNG bias + Global-e/Yotpo curenja) i BitBox02 (17.08.2026. CVE-2026-140033 + bootloader propusti).",
      "Curenje „obrisanih“ baza kupaca u 2026.: Trezor (ShipMonk >81k, Brevo ~347k, Skladon ~114k), Foundation (>23k phishing / ~5,6k adresa), Bitkey AfterShip (8.708 / 1.108 adresa) i SafePal (~39,8k+).",
      "Keystone (uništeno 18.835 uređaja), Tangem (Donjon laser fault injection + logovi) i Jade (v1.0.38 memorijski propusti) — problem nije jedan brend, nego sama kategorija uređaja.",
    ],
    dataTable: {
      caption: "Pregled potvrđenih incidenata hardverskih novčanika (dosje 2026.)",
      headers: ["Proizvođač / slučaj", "Vrsta propusta", "Ključna činjenica iz izvještaja"],
      rows: [
        [
          "Coldcard (Mk2–Mk5, Q)",
          "RNG / Firmware · 30.07.2026.",
          "MICROPY_HW_ENABLE_RNG=0 → Yasmarang PRNG; offline krađa >1.700 BTC",
        ],
        [
          "CryptoBilis (Ledger & Trezor Safe 5)",
          "Opskrbni lanac · 10.10.2026.",
          "Fizički PCB + eSIM/LTE implant ispod ekrana; prolazi Genuine Check (~86–93 mil. $)",
        ],
        [
          "Trezor (ShipMonk, Brevo, Skladon, TROPIC01)",
          "Podaci + čip · 2026. (i 17.01.2024.)",
          ">81k ShipMonk + ~347k Brevo + ~114k Skladon kupaca + TROPIC01 laser bypass",
        ],
        [
          "Ledger (2020., Global-e, Taproot RNG)",
          "Podaci + potpis · 15.12.2026.",
          "272k kućnih adresa (2020.), lažni Nano X poštom, Global-e/Yotpo i 6-bitni Taproot RNG bug",
        ],
        [
          "BitBox02 / BitBox02 Nova",
          "Bootloader / FW · 17.08.2026.",
          "3 propusta u Dixence v9.26.5 uključujući USB HID CVE-2026-140033 i Silent Payments bug",
        ],
        [
          "Foundation Passport",
          "Phishing / Baza · 2026.",
          "Cloudflare/Mailgun proboj: >23.000 phishing mailova i ~5.600 adresa iz „obrisane“ baze",
        ],
        [
          "Bitkey (Block) & SafePal",
          "Dostavni API · 07.12.2026.",
          "Bitkey AfterShip (8.708 emailova, 1.108 adresa) + SafePal (~39.798+ narudžbi)",
        ],
        [
          "Keystone, Tangem & Jade",
          "Ključ / Laser / FW · 2024.–2026.",
          "Keystone uništio 18.835 uređaja; Tangem logovi + Donjon laser; Jade DARKNAVY v1.0.38",
        ],
      ],
    },
    honestCaveat:
      "Poštena tehnička ograda: kod Coldcard propusta korisnici koji su dodali najmanje 50 vlastitih bacanja kockice ili snažan passphrase nisu bili pogođeni, a laserski napadi na čipove traže fizički posjed uređaja u laboratoriju. No širina svih ovih incidenata zajedno dokazuje strukturnu poantu: cijeli ekosustav hardverskih novčanika je trajna, visoko isplativa meta.",
    primarySources: [
      {
        label: "Coinkite Security Blog — Coldcard RNG Advisory (30.07.2026.)",
        url: "https://blog.coinkite.com/",
      },
      {
        label: "Ledger — Response to CryptoBilis Hardware Implant Attack (10.10.2026.)",
        url: "https://www.ledger.com/blog-response-hardware-implant-attack",
      },
      {
        label: "Trezor — Implant Reported in Device Sold by CryptoBilis",
        url: "https://trezor.io/blog/news/implant-reported-in-a-trezor-sold-by-cryptobilis",
      },
      {
        label: "Trezor — ShipMonk, Brevo & Skladon Incident Reports (2026.)",
        url: "https://trezor.io/blog/news/recent-customer-data-exposed-in-shipping-provider-incident",
      },
      {
        label: "Trezor — Brevo Security Incident (~347k emailova)",
        url: "https://trezor.io/blog/news/security-incident-at-brevo-our-third-party-email-provider",
      },
      {
        label: "Trezor — Skladon Shipping Partner Breach (~114k zapisa)",
        url: "https://trezor.io/blog/news/data-breach-at-trezor-shipping-partner-skladon",
      },
      {
        label: "Trezor — TROPIC01 Laser Fault Injection Disclosure",
        url: "https://trezor.io/learn/security-privacy/how-trezor-keeps-you-safe/tropic-01-chip-vulnerability-disclosure-what-happened",
      },
      {
        label: "BitBox — Dixence Firmware Update & CVE-2026-140033 (17.08.2026.)",
        url: "https://blog.bitbox.swiss/en/bitbox-08-2026-dixence-update/",
      },
      {
        label: "Ledger — OS Randomness & Taproot Signatures Report (15.12.2026.)",
        url: "https://www.ledger.com/blog-os-randomness-signatures-technical-report",
      },
      {
        label: "Ledger Support — Global-e Order Data Incident (2026.)",
        url: "https://support.ledger.com/article/Global-e-Incident-to-Order-Data---January-2026",
      },
      {
        label: "Foundation Devices — Security Page (2026.)",
        url: "https://foundation.xyz/security",
      },
      {
        label: "Bitkey (Block) — AfterShip Data Incident Update (07.12.2026.)",
        url: "https://bitkey.world/blog/aftership-update",
      },
      {
        label: "Ledger Donjon — Bypassing Tangem Card Security with Laser Attack",
        url: "https://donjon.ledger.com/blog/bypassing-tangem-card-security-with-laser-attack/",
      },
      {
        label: "Blockstream — Important Jade Security Update (v1.0.38)",
        url: "https://blog.blockstream.com/important-jade-security-update",
      },
      {
        label: "SafePal — Order Tracking Plugin Security Update",
        url: "https://www.safepal.com/en/blog/security-update",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: tri kategorije propusta u 2026." },
      { time: "01:36", title: "Coldcard: reputacija, zahvaćeni modeli i slaba entropija" },
      { time: "04:47", title: "CryptoBilis (~90 mil. $): fizički eSIM/LTE implanti prolaze Genuine Check" },
      { time: "06:59", title: "Trezor: Brevo, Skladon i ShipMonk („obrisane” narudžbe)" },
      { time: "09:03", title: "BitBox i dilema svakog firmware updatea" },
      { time: "10:27", title: "Ledger: curenja adresa, lažni uređaji, implanti i Taproot RNG bug" },
      { time: "11:51", title: "Foundation Passport: Mailgun, Cloudflare i „obrisana” WooCommerce baza" },
      { time: "12:57", title: "Bitkey (Block) i AfterShip API curenje" },
      { time: "14:27", title: "Keystone, Tangem (Donjon laser) i Jade" },
      { time: "15:58", title: "Više od 620.000 procurelih zapisa kupaca u 2026." },
      {
        time: "17:38",
        title: "Zaključak: ne kupuj signal (>100× povrat za napadača)",
        labTargetId: "lab-roi",
      },
      { time: "19:05", title: "Najava Lekcije 1.4: zamka BIP39 standarda" },
    ],
    actionItems: [
      {
        id: "1.3B-a1",
        label: "Otvorio sam barem dva primarna sigurnosna izvještaja iz popisa izvora (npr. CryptoBilis implanti i Coldcard/Trezor izvještaj).",
      },
      {
        id: "1.3B-a2",
        label: "Razumijem zašto softverski „Genuine Check“ ne može otkriti pasivni fizički implant zalemljen na vodove zaslona.",
      },
    ],
    labTargetId: "lab-roi",
    quizzes: [
      {
        id: "1.3B-q1",
        question: "Zašto su modificirani Ledger uređaji u napadu CryptoBilis (~86–93 mil. $ štete) bez problema prolazili službeni Ledgerov „Genuine Check“?",
        options: [
          "Zato što su napadači hakirali Ledgerove centralne servere u Parizu.",
          "Zato što glavni sigurnosni čip i firmware nisu bili mijenjani — dodatna mikro-pločica s eSIM-om bila je zalemljena ispod zaslona i pasivno je očitavala prikazanih 24 riječi.",
          "Zato što korisnici nisu uključili Bluetooth.",
        ],
        correctIndex: 1,
        explanation:
          "Kriptografska provjera autentičnosti čipa provjerava samo komunicira li aplikacija s originalnim secure elementom — ona ne vidi dodatni implant koji promatra zaslon dok korisnik prepisuje BIP39 riječi.",
      },
      {
        id: "1.3B-q2",
        question: "Što su pokazala curenja podataka kod Trezora (ShipMonk) i Foundationa (WooCommerce) u 2026. vezano uz politike „brisanja starih narudžbi“?",
        options: [
          "Svi podaci kupaca automatski nestaju iz svih sustava nakon 30 dana.",
          "Stare narudžbe za koje se vjerovalo ili tvrdilo da su obrisane ostale su godinama sačuvane u bazama trećih logističkih i e-commerce partnera te iscurile u javnost.",
          "Procurili su samo podaci ljudi koji su plaćali kreditnom karticom.",
        ],
        correctIndex: 1,
        explanation:
          "Jednom kad podatak o kupnji kripto-specifičnog uređaja uđe u lanac web-trgovina, skladišta i kurira, korisnik više nema stvaru kontrolu nad time gdje sve kopija njegove kućne adrese ostaje pohranjena.",
      },
    ],
  },

  {
    id: "1.4A",
    week: 1,
    chapterGroup: "II. Hardverski novčanici i zamke BIP39",
    title: "Zamka BIP39 standarda (Gole riječi, informacija i phishing)",
    duration: "11:38",
    slidesRange: "Slajdovi S36–S40 (5)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.4A-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=QfOiU-uuCyI",
    status: "recorded-week-1",
    pictogramTopic: "file-warning",
    pictogramTone: "amber",
    visualId: "1.4A",
    visualImage: "/images/course/lekcija-1-4a-arheologija.jpg",
    visualAlt:
      "Pogled odozgo na hrastov stol s više USB stickova, kabela, omotnica i bilježnicom.",
    visualCaption:
      "Gole riječi na donositelja traže skrivanje svake kopije, dok šifrirani .gpg novčanik i odvojena lozinka razbijaju sukob gubitka i krađe.",
    videoPlaceholderBadge: "Video lekcija (11:38) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Prvi dio trilogije o BIP39: zašto je 12 ili 24 nešifrirane riječi arhitektonski pogrešno mjesto za ljudsku čitljivost",
      "Nerješiva tenzija golih riječi: svaka nova kopija smanjuje rizik gubitka, ali izravno povećava rizik krađe",
      "Bitcoin je čista informacija, a ne zlatna poluga: tiha kompromitacija jednom fotografijom i ogromna phishing površina",
    ],
    hook: "Gotovo cijela industrija naučila je bitcoinere da sigurnosna kopija novčanika znači 12 ili 24 engleske riječi na papiru ili metalu. U prvom dijelu Lekcije 1.4 razlažemo zašto gole riječi stvaraju nerješiv sukob između gubitka i krađe.",
    deepDiveParagraphs: [
      "Papir ili čelična pločica s 12 ili 24 BIP39 riječi je nešifrirani instrument na donositelja (bearer secret). Ako napraviš samo jednu kopiju i sakriješ je duboko, izložen si katastrofalnom riziku gubitka (požar, poplava, selidba, zaborav). Ako pak napraviš tri ili četiri kopije na različitim lokacijama da smanjiš rizik gubitka, svaka nova kopija umnožava rizik krađe — jer svatko tko ikad baci pogled na bilo koju od tih lista ima potpun pristup tvom Bitcoinu.",
      "Ljudi često podsvjesno tretiraju čeličnu pločicu kao fizičku zlatnu polugu u sefu, zaboravljajući da je Bitcoin čista informacija. Ako ti netko ukrade zlato iz sefa, odmah vidiš da zlata više nema. Ako spremačica, majstor, carinik ili član šire obitelji na dvije sekunde mobitelom fotografira tvojih 12/24 riječi i vrati papir točno kako je stajao, ti nemaš nikakav dokaz da si kompromitiran — napadač može čekati godinama prije nego što povuče sredstva. Uz to, lista od 12/24 riječi je univerzalno prepoznatljiva: svatko tko je vidi odmah zna da gleda kripto ključ.",
      "Treća golema posljedica BIP39 kulture je phishing površina. Tisuće lažnih stranica, lažnih proširenja preglednika i lažnih mailova tehničke podrške dizajnirano je oko jednog jedinog obrasca: dvanaest ili dvadeset i četiri kućice u koje žrtva sama utipka svoje riječi. Kod šifrirane Bitcoin Core wallet.dat.gpg datoteke taj obrazac napada propada već u korijenu — ne postoji dvanaest golih riječi koje možeš pročitati preko telefona ili upisati u lažni web-obrazac.",
    ],
    summaryBullets: [
      "Nešifrirane 12/24 riječi drže rizik gubitka i rizik krađe u trajnom sukobu: više kopija = manji rizik gubitka, ali veći rizik krađe.",
      "Lista od 12 ili 24 engleske riječi nema nikakvu privatnost ni prikrivenost (plausible deniability) — odmah signalizira kripto imovinu.",
      "Za razliku od fizičkog zlata, informacija se kopira tiho i bez traga: jedna sekunda pred kamerom mobitela trajno kompromitira ključ.",
      "Kultura „upiši svojih 12/24 riječi za oporavak“ stvorila je najprofitabilniju phishing površinu u povijesti kriptovaluta.",
      "Rješenje koje uvodimo kroz 1.4 i 1.5: šifrirana Bitcoin Core datoteka + vanjski GPG omotač + odvojeni nasumični passphrase.",
    ],
    honestCaveat:
      "BIP39 je 2013. nastao iz razumljive želje da se korisniku s malim ekranom ranog hardverskog novčanika olakša prepisivanje sirovog binarnog broja na papir. No pretvaranje nešifriranog korijenskog ključa u „čitljive riječi“ pokazalo se kao skupa arhitektonska pogreška za dugoročni trezor.",
    primarySources: [
      {
        label: "BIP39 specifikacija (bitcoin/bips GitHub)",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki",
      },
      {
        label: "Bitcoin Optech — Tehnički pregled novčanika i backup standarda",
        url: "https://bitcoinops.org/en/topics/",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: Zamka BIP39 standarda (1. dio)" },
      { time: "01:05", title: "Tri sloja problema BIP39 i Bitcoin Core + GPG rješenje" },
      {
        time: "02:40",
        title: "Gole riječi (bearer secret): rizik gubitka naspram krađe",
        labTargetId: "lab-bip39-budget",
      },
      { time: "04:52", title: "Prepoznatljiv backup i nemogućnost čuvanja kod treće strane" },
      { time: "05:26", title: "Bitcoin je informacija — ne zlato (tiha kompromitacija)" },
      { time: "08:45", title: "Phishing površina naspram Bitcoin Core wallet.dat" },
      { time: "10:20", title: "Uvod u tehničke zamke: entropija i checksum (nastavak u 1.4B)" },
    ],
    actionItems: [
      {
        id: "1.4A-a1",
        label: "Pomaknuo sam klizač broja kopija (1–5) u BIP39 simulatoru (tab „1. Gubitak vs. krađa“) i usporedio gole riječi sa šifriranim .gpg kopijama.",
      },
      {
        id: "1.4A-a2",
        label: "Razumijem razliku između krađe fizičkog predmeta i tihe kompromitacije nešifrirane informacije.",
      },
    ],
    labTargetId: "lab-bip39-budget",
    quizzes: [
      {
        id: "1.4A-q1",
        question: "Što se događa s profilom rizika kada nešifriranu listu od 12 ili 24 BIP39 riječi kopiraš na četiri različite fizičke lokacije?",
        options: [
          "Smanjuješ i rizik gubitka i rizik krađe na nulu.",
          "Smanjuješ rizik gubitka (npr. od požara), ali izravno učetverostručuješ površinu izloženosti tihoj krađi.",
          "Novčanik automatski zahtijeva 3 od 4 kopije za otključavanje.",
        ],
        correctIndex: 1,
        explanation:
          "Budući da je svaka nešifrirana kopija samostalno dovoljna za pražnjenje novčanika, umnožavanje golih riječi rješava gubitak isključivo na štetu sigurnosti od krađe.",
      },
      {
        id: "1.4A-q2",
        question: "Zašto je usporedba čelične BIP39 pločice sa zlatnom polugom u sefu opasno pogrešna?",
        options: [
          "Zato što je čelik teži od zlata.",
          "Zato što je Bitcoin čista informacija: netko može u dvije sekunde fotografirati riječi i ostaviti pločicu netaknutu u sefu, bez ikakvog vidljivog traga kompromitacije.",
          "Zato što čelik ometa Wi-Fi signal.",
        ],
        correctIndex: 1,
        explanation:
          "Kod fizičkog zlata posjed je isključiv (ili je u sefu ili je ukradeno). Kod nešifrirane informacije napadač dobiva kopiju ključa, a vlasnik godinama misli da je sve sigurno jer pločica i dalje stoji na mjestu.",
      },
    ],
  },

  {
    id: "1.4B",
    week: 1,
    chapterGroup: "II. Hardverski novčanici i zamke BIP39",
    title: "Entropija i arheologija novčanika (Sparrow demo 1)",
    duration: "14:04",
    slidesRange: "Slajdovi S41–S46 (6)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.4B-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=2IgwO7XHVaU",
    status: "recorded-week-1",
    pictogramTopic: "dice-entropy",
    pictogramTone: "teal",
    visualId: "1.4B",
    visualImage: "/images/course/lekcija-1-4b-entropija.jpg",
    visualAlt:
      "Pet tamnih kockica za entropiju pokraj prozirnog kućišta s elektroničkom pločicom.",
    visualCaption:
      "BIP39 4-bitni checksum pušta svaku 16. kombinaciju bez mjerenja stvarne nasumičnosti — dok Bitcoin Core miješa tri neovisna izvora entropije u src/random.cpp.",
    videoPlaceholderBadge: "Video lekcija (14:04 · Sparrow demo #1) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Demonstracija uživo u Sparrow Walletu #1: unos 11 × „abandon“ + „about“ prolazi BIP39 checksum bez ijednog upozorenja!",
      "Kako Bitcoin Core stvara entropiju („kitchen sink“ u src/random.cpp + trenutno gašenje uz RandFailure ako OS izvor zakaže)",
      "Arheologija novčanika (putanje, multisig, Taproot s 3 grane / timelock) vs. BIP380 descriptor wallet u Bitcoin Coreu (Create · Backup · Restore)",
    ],
    hook: "Mnogi misle da zelena kvačica „Valid checksum“ pri unosu 12 ili 24 riječi znači da je ključ kriptografski siguran — i da su te riječi uvijek dovoljne za oporavak novčanika. U Sparrow Walletu uživo pokazujemo zašto su obje pretpostavke opasne.",
    deepDiveParagraphs: [
      "Prva tehnička zamka BIP39 standarda je brkanje checksuma s entropijom. Kod 12 riječi (128 bita) BIP39 dodaje samo 4-bitni checksum (svaka 16. nasumična zadnja riječ prolazi!), a kod 24 riječi 8-bitni checksum (1 od 256). Checksum služi isključivo za hvatanje tipfelera pri prepisivanju — on uopće ne provjerava je li ključ nastao pravom nasumičnošću. U demonstraciji uživo otvaramo Sparrow Wallet, unosimo 11 puta riječ „abandon“ i kao dvanaestu riječ „about“: Sparrow potvrđuje valjan checksum i bez upozorenja stvara novčanik čija je stvarna sigurnost nula (upravo zato ni Coldcardov pokvareni PRNG nije bio zaustavljen BIP39 checksumom!).",
      "U Bitcoin Coreu korisnik nikad ne bira riječi niti brine o entropiji: klikom na Create New Wallet pokreće se konzervativni „kitchen sink“ generator (src/random.cpp) koji istovremeno miješa kriptografski generator operativnog sustava (OS CSPRNG / getrandom), hardverske instrukcije i precizne vremenske oznake procesora te interni state čvora. Ako kritični OS izvor nasumičnosti iz bilo kojeg razloga zakaže, Bitcoin Core ne pada tiho na slabi generator nego izaziva RandFailure i odmah se gasi.",
      "Druga tehnička zamka je arheologija novčanika (Wallet Archaeology). Same 12 ili 24 riječi nisu potpuni backup čim izađeš iz najjednostavnijeg standardnog slučaja: ako promijeniš softver, koristiš nestandardni derivation path, multisig ili napredni Taproot novčanik s npr. tri grane trošenja (glavni ključ + 2-od-2 kombinacija + timelockani ključ oporavka za obitelj nakon godinu dana), gole riječi ne sadrže skriptna pravila, xpubove supotpisnika ni visinu timelocka! Što pametniji i otporniji novčanik gradiš u BIP39 svijetu, to ti backup postaje teži i krhkiji. U Bitcoin Coreu (BIP380 descriptor wallet) cijeli opis svih ključeva, skripti i uvjeta trošenja uvijek je zapakiran u jednu samoopisujuću datoteku — pa bez obzira na složenost novčanika postupak ostaje identičan: jedan klik Backup Wallet i jedan klik Restore Wallet.",
    ],
    summaryBullets: [
      "BIP39 checksum (4 bita za 12 riječi = 1/16; 8 bita za 24 riječi = 1/256) provjerava samo zapis, a ne stvarnu entropiju ključa.",
      "Uživo u Sparrowu: „abandon × 11 + about“ prolazi kao potpuno valjan BIP39 seed iako ga automatizirani botovi prazne u sekundi.",
      "Bitcoin Core („kitchen sink“ entropija): miješa OS CSPRNG + procesorske vremenske izvore + interni state; u slučaju kvara okida RandFailure umjesto stvaranja slabog ključa.",
      "Arheologija novčanika: kod multisiga, prilagođenih putanja i Taproot/timelock uvjeta, samih 12/24 riječi nije dovoljno za oporavak sredstava.",
      "BIP380 descriptor novčanik u Bitcoin Coreu drži složenost backupa konstantnom: uvijek samo Create Wallet → Backup Wallet → Restore Wallet.",
    ],
    dataTable: {
      caption: "Skaliranje složenosti backupa: BIP39 riječi vs. Bitcoin Core (BIP380)",
      headers: ["Vrsta novčanika", "Što sve moraš sačuvati uz BIP39", "Što čuvaš u Bitcoin Coreu"],
      rows: [
        [
          "Jednostavni single-sig",
          "12/24 riječi + znati tip skripte i putanju derivacije",
          "1 datoteka (File → Backup Wallet)",
        ],
        [
          "Višepotpisni (Multisig)",
          "Svoj seed + SVI javni ključevi (xpubovi) svih supotpisnika + točan kvorum/putanje",
          "1 datoteka (kompletan BIP380 deskriptor unutra)",
        ],
        [
          "Taproot / Miniscript s timelock oporavkom",
          "Seed + kompletno stablo skripti + točni broj blokova timelocka + javni ključevi svih grana",
          "1 datoteka — isti 1 klik Backup i 1 klik Restore!",
        ],
      ],
    },
    honestCaveat:
      "Za obični single-sig novčanik na standardnoj BIP84 (bc1q) ili BIP86 (bc1p) putanji većina će današnjih novčanika pogoditi putanju iz samih 12/24 riječi. Problem arheologije postaje kritičan na horizontu od 10–30 godina, kod promjene standarda ili čim uvedeš timelock nasljeđivanje i napredne uvjete.",
    primarySources: [
      {
        label: "BIP380 — Output Script Descriptors General Operation",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0380.mediawiki",
        note: "Standard samoopisujućih deskriptor novčanika u Bitcoin Coreu",
      },
      {
        label: "Bitcoin Core src/random.cpp — Kitchen-Sink Entropija",
        url: "https://github.com/bitcoin/bitcoin/blob/master/src/random.cpp",
      },
      {
        label: "Wallets Recovery — Dokumentacija putanja derivacije raznih novčanika",
        url: "https://walletsrecovery.org/",
        note: "Zoran prikaz problema arheologije novčanika u praksi",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: Checksum nije entropija" },
      {
        time: "00:57",
        title: "Sparrow Wallet demo uživo: 11 × abandon + about",
        labTargetId: "lab-bip39-budget",
      },
      { time: "02:47", title: "Zašto je Coldcard propust prolazio BIP39 checksum" },
      {
        time: "03:11",
        title: "Kako Bitcoin Core stvara entropiju (kitchen sink i RandFailure)",
        labTargetId: "lab-core-defense",
      },
      { time: "05:34", title: "Zamka #2: Arheologija novčanika (12/24 riječi nisu cijeli backup)" },
      { time: "08:48", title: "Taproot s 3 grane trošenja: BIP39 vs. Bitcoin Core (BIP380)" },
      { time: "11:23", title: "Sažetak: dvije zamke riješene u Bitcoin Coreu" },
      { time: "13:13", title: "Najava Lekcije 1.4C: zamka BIP39 passphrasea" },
    ],
    actionItems: [
      {
        id: "1.4B-a1",
        label: "Testirao sam „11 × abandon + about“ u BIP39 simulatoru (tab „2. Checksum ≠ Entropija“).",
      },
      {
        id: "1.4B-a2",
        label: "Isprobao sam gašenje pojedinih izvora nasumičnosti u Bitcoin Core random.cpp simulatoru.",
      },
    ],
    labTargetId: "lab-bip39-budget",
    quizzes: [
      {
        id: "1.4B-q1",
        question: "Zašto Sparrow Wallet bez greške prihvaća niz od jedanaest riječi „abandon“ i dvanaeste riječi „about“?",
        options: [
          "Zato što je to tajna administratorska lozinka u Sparrowu.",
          "Zato što taj niz zadovoljava 4-bitni BIP39 checksum (1 od 16 kombinacija prolazi), a BIP39 uopće ne mjeri stvarnu entropiju ključa.",
          "Zato što Sparrow ne provjerava BIP39 listu riječi.",
        ],
        correctIndex: 1,
        explanation:
          "Checksum provjerava samo matematičku konzistentnost zapisa, ne i nepredvidivost broja. Svaki predvidivi niz s ispravna zadnja 4 bita prolazi kao „valjan“.",
      },
      {
        id: "1.4B-q2",
        question: "Što se u Bitcoin Coreu mijenja u postupku izrade i oporavka sigurnosne kopije kada s običnog novčanika prijeđeš na složeni novčanik s timelock ključem oporavka?",
        options: [
          "Moraš uz 24 riječi ručno prepisati i čuvati tri odvojena papira s putanjama i brojem blokova.",
          "Ništa — zahvaljujući BIP380 deskriptorima sve ostaje u jednoj datoteci: jedan klik Backup Wallet i jedan klik Restore Wallet.",
          "Bitcoin Core ne podržava skriptne uvjete trošenja.",
        ],
        correctIndex: 1,
        explanation:
          "Deskriptor novčanik sprema i ključeve i kompletna pravila trošenja u istu datoteku, čime u potpunosti eliminira arheologiju novčanika.",
      },
    ],
  },

  {
    id: "1.4C",
    week: 1,
    chapterGroup: "II. Hardverski novčanici i zamke BIP39",
    title: "Zamka passphrasea i slab KDF (Sparrow demo 2)",
    duration: "19:14",
    slidesRange: "Slajdovi S47–S55 (9)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.4C-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=357WTjgfJMw",
    status: "recorded-week-1",
    pictogramTopic: "key-kdf",
    pictogramTone: "amber",
    visualId: "1.4C",
    visualImage: "/images/course/lekcija-1-4c-kdf.jpg",
    visualAlt:
      "Optički laboratorijski stol s mikroskopom iznad silicijskog mikročipa.",
    visualCaption:
      "Matematička brava ispod lozinke: BIP39 vrti samo 2.048 iteracija bez RAM kočnice, dok Bitcoin Core, GPG i KeePassXC Argon2id grade zid protiv paralelnih GPU napada.",
    videoPlaceholderBadge: "Video lekcija (19:14 · Sparrow demo #2) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Demonstracija uživo u Sparrow Walletu #2: „tajna123“ (393d6c01) vs. „Tajna123“ (fdc4ac08) — jedno veliko slovo bez greške otvara prazan duh-novčanik!",
      "KDF objašnjen laički u 5 koraka: matematički „mlin“ za lozinku, samo 2.048 iteracija, 10.000 GPU bravara bez RAM kočnice i fiksni salt „mnemonic“",
      "Usporedba 4 KDF-a (BIP39 vs. Bitcoin Core, GPG i KeePassXC Argon2id) te zašto Bitcoin Core nikad nije uveo BIP39",
    ],
    hook: "Kada shvate da golih 12 ili 24 riječi nisu sigurne, ljudi problem pokušaju „zakrpati“ dodavanjem BIP39 passphrasea (13. ili 25. riječi) misleći da time šifriraju novčanik. No BIP39 passphrase uopće ne šifrira — a matematička brava iza njega dramatično je slabija od pravog šifriranja.",
    deepDiveParagraphs: [
      "U drugoj demonstraciji uživo u Sparrow Walletu na naših 12 riječi dodajemo passphrase „tajna123“ (s malim slovom t) i dobivamo novčanik s otiskom (Master Fingerprint) 393d6c01. Zatim simuliramo oporavak nakon više godina i upisujemo iste riječi, ali slučajno s velikim početnim slovom: „Tajna123“. Umjesto poruke „Pogrešna lozinka“, Sparrow bez ikakve greške otvara potpuno drugi, prazan novčanik s otiskom fdc4ac08! Korisnik ili njegov nasljednik u panici ne zna je li pogriješio jedno slovo, veliko/malo slovo, razmak ili je Bitcoin ukraden.",
      "Još dublji kriptografski problem — i glavni razlog zašto razvojni tim Bitcoin Corea nikada nije prihvatio BIP39 (kojeg su za prvi Trezor napisali Marek Palatinus i Pavol Rusnak) — leži u slabom KDF-u (Key Derivation Function), odnosno matematičkom „mlinu“ za lozinku. Dobar mlin mora biti namjerno spor i memorijski težak: tebi kao vlasniku pola sekunde čekanja pri otključavanju ne znači ništa, ali lopovu koji je pronašao tvojih 12/24 riječi svako pogađanje passphrasea mora biti presporo i preskupo. BIP39 iz 2013. koristi PBKDF2-HMAC-SHA512 sa samo 2.048 iteracija, nula memorijske (RAM) kočnice i zauvijek zabetoniranim fiksnim saltom (riječju „mnemonic“). Na modernim GPU grafičkim karticama s tisućama paralelnih jezgri to je kao da napadač dovede 10.000 bravara koji u istoj sekundi isprobavaju milijune kombinacija — pa svaki passphrase smišljen iz glave (ime, citat, godina, kratka fraza) pada puno brže nego što ljudi misle.",
      "U našem preporučenom sustavu spajamo tri alata s neusporedivo jačom kriptografijom i jasnim odgovorom na pogrešnu šifru: (1) Bitcoin Core wallet.dat koristi AES-256-CBC uz unikatni 64-bitni nasumični salt i dinamički kalibrirani SHA-512 KDF (~100 ms, minimalno 25.000, a na modernom računalu često preko 100.000–200.000 rundi) uz jasan PASS ili FAIL; (2) vanjski GPG omotač koristi Iterated & Salted S2K + AES-256 sa 64-bitnim nasumičnim saltom i obradom do 65 milijuna bajtova po pokušaju uz jasnu poruku „Decryption Failed“; a (3) KeePassXC (KDBX4) koristi moderni memory-hard Argon2id (>64 MB RAM-a po pokušaju, ~1 sekunda) koji izravno blokira masovnu GPU i ASIC paralelizaciju.",
    ],
    summaryBullets: [
      "Sparrow demo #2: „tajna123“ → fingerprint 393d6c01; „Tajna123“ → fingerprint fdc4ac08 (tiho otvara prazan novčanik bez greške).",
      "1/5 KDF mlin: pretvara lozinku u ključ — mora biti neprimjetan vlasniku (~0,5 s jednom), a ekonomski preskup napadaču (milijuni pokušaja).",
      "2/5 Samo 2.048 iteracija (PBKDF2-HMAC-SHA512): za današnji hardver djelić mikrosekunde po provjeri.",
      "3/5 i 4/5 Nula RAM kočnice + fiksni salt „mnemonic“: GPU kartice vrte „10.000 bravara odjednom“, zbog čega lozinke iz glave brzo padaju čim lopov ima 12/24 riječi.",
      "Pravo šifriranje (Bitcoin Core + GPG + KeePassXC Argon2id): jaki KDF-ovi, unikatni 64-bitni nasumični salt, BIP380 jedna datoteka i trenutan „Decryption Failed“ na tipfeler.",
    ],
    dataTable: {
      caption: "Usporedba 4 KDF-a: BIP39 passphrase protiv preporučenog sustava",
      headers: ["Sustav", "KDF i enkripcija", "Salt i težina po pokušaju", "Reakcija na krivu šifru"],
      rows: [
        [
          "BIP39 passphrase (13./25. riječ)",
          "PBKDF2-HMAC-SHA512 (bez RAM kočnice — idealno za GPU)",
          "Fiksni salt \"mnemonic\" · samo 2.048 iteracija",
          "OPASNO: tiho otvara prazan „duh-novčanik“ bez greške",
        ],
        [
          "Bitcoin Core (wallet.dat)",
          "AES-256-CBC + dinamički SHA-512 KDF",
          "Unikatni 64-bitni nasumični salt · ~100 ms (min. 25k, često >100k–200k rundi)",
          "Jasan PASS ili FAIL (odbija otključavanje)",
        ],
        [
          "GPG (OpenPGP vanjski omotač)",
          "Iterated & Salted S2K + AES-256",
          "Unikatni 64-bitni nasumični salt · S2K count do 65 mil. bajtova",
          "Jasan „Decryption Failed“",
        ],
        [
          "KeePassXC (KDBX4 baza šifri)",
          "Argon2id (memory-hard KDF — blokira GPU/ASIC)",
          "Nasumični salt · >64 MB RAM-a po pokušaju (~1 s)",
          "Jasan PASS ili FAIL",
        ],
      ],
    },
    honestCaveat:
      "Ako bi netko i u BIP39 passphrase unio kriptografski generiranih 6–8 nasumičnih Diceware riječi iz KeePassXC-a, visoka ulazna entropija kompenzirala bi slabih 2.048 iteracija PBKDF2-a — ali bi i dalje ostali neriješeni tihi „duh-novčanik“ pri tipfeleru i arheologija novčanika.",
    primarySources: [
      {
        label: "BIP39 specifikacija — odjeljak „From mnemonic to seed“ (PBKDF2 2048)",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki#from-mnemonic-to-seed",
      },
      {
        label: "RFC 9106 — Argon2 Memory-Hard Function for Password Hashing",
        url: "https://datatracker.ietf.org/doc/html/rfc9106",
        note: "Standard koji koristi KeePassXC KDBX4 za blokiranje GPU paralelizacije",
      },
      {
        label: "RFC 4880 — OpenPGP Iterated and Salted S2K",
        url: "https://datatracker.ietf.org/doc/html/rfc4880#section-3.7.1.3",
      },
      {
        label: "KeePassXC — Open-Source Password Manager",
        url: "https://keepassxc.org/",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: BIP39 passphrase nije šifriranje" },
      {
        time: "00:59",
        title: "Sparrow demo uživo: tajna123 vs. Tajna123 (tihi drugi novčanik)",
        labTargetId: "lab-bip39-budget",
      },
      { time: "04:29", title: "Rezultat demoa i prijelaz na matematičku bravu (KDF)" },
      { time: "05:25", title: "Što je KDF — matematički „mlin” za lozinku" },
      { time: "07:08", title: "Zašto su samo 2.048 iteracija problem (PBKDF2-HMAC-SHA512)" },
      { time: "07:58", title: "GPU paralelizacija: 10.000 bravara odjednom vs. Argon2 u KeePassXC-u" },
      { time: "09:30", title: "Fiksni salt „mnemonic”" },
      { time: "10:33", title: "Praktična posljedica za passphrase smišljen iz glave" },
      { time: "12:34", title: "Usporedba 4 KDF-a: BIP39 vs. Bitcoin Core, GPG i KeePassXC" },
      { time: "16:08", title: "Zašto su autori Trezora napisali BIP39 i zašto ga Bitcoin Core nikad nije uveo" },
      { time: "16:50", title: "Zaključak Lekcije 1.4: BIP380, pravo šifriranje i bez arheologije novčanika" },
      { time: "18:25", title: "Najava Lekcije 1.5: GPG omotač, brute-force matematika i CD/DVD vs. čelik" },
    ],
    actionItems: [
      {
        id: "1.4C-a1",
        label: "Kliknuo sam simulaciju 1 pogrešnog slova (`tajna123` → `Tajna123`) u BIP39 simulatoru i usporedio tihi prazan novčanik s GPG porukom `Decryption Failed`.",
      },
      {
        id: "1.4C-a2",
        label: "Prošao sam tablicu usporedbe 4 KDF-a (BIP39, Bitcoin Core, GPG i KeePassXC Argon2id).",
      },
    ],
    labTargetId: "lab-bip39-budget",
    quizzes: [
      {
        id: "1.4C-q1",
        question: "Zašto moderni KDF poput Argon2id u KeePassXC-u namjerno zahtijeva puno radne memorije (npr. >64 MB RAM-a) za svaki pojedini pokušaj otključavanja?",
        options: [
          "Kako bi datoteka novčanika bila veća na CD-u.",
          "Kako grafičke kartice (GPU) s tisućama malih jezgri ne bi mogle paralelno isprobavati tisuće ili milijune lozinki u istoj sekundi.",
          "Zato što radi samo na serverima u oblaku.",
        ],
        correctIndex: 1,
        explanation:
          "GPU kartice imaju ogroman broj računskih jezgri, ali ograničen RAM po jezgri. Memorijska kočnica (memory-hard KDF) zaustavlja „10.000 bravara odjednom“ — zaštitu koju BIP39 PBKDF2 uopće nema.",
      },
      {
        id: "1.4C-q2",
        question: "Što se dogodilo u našoj Sparrow demonstraciji kada smo pri oporavku umjesto „tajna123“ upisali „Tajna123“?",
        options: [
          "Sparrow je ispisao „Decryption Failed“ i zatražio ponovni unos.",
          "Sparrow je bez ijedne greške otvorio potpuno drugi, prazan novčanik s novim Master Fingerprintom (fdc4ac08 umjesto 393d6c01).",
          "Sparrow je automatski pretvorio veliko T u malo t.",
        ],
        correctIndex: 1,
        explanation:
          "U BIP39 standardu svaka promjena znaka u passphraseu samo mijenja ulaz u PBKDF2 funkciju i tiho stvara sasvim drugi skup ključeva, bez ikakve obavijesti o tipfeleru.",
      },
    ],
  },

  {
    id: "1.5",
    week: 1,
    chapterGroup: "III. Šifrirane datoteke i dedicirani Linux",
    title: "Datoteke pobjeđuju čelik",
    duration: "40:00",
    slidesRange: "Slajdovi S56–S67 (12)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.5-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=xD2lp23UnF0",
    status: "recorded-week-1",
    pictogramTopic: "optical-gpg",
    pictogramTone: "teal",
    visualId: "1.5",
    visualImage: "/images/course/lekcija-1-5-celik-datoteke.jpg",
    visualAlt:
      "Prazna brušena čelična pločica uz metalne žigove za slova i čekić na drvenom radnom stolu.",
    visualCaption:
      "Čelična pločica čuva golu tajnu koju jedna fotografija trajno kompromitira — neprozirna .gpg datoteka (5–6 KB) na CD/DVD-u uz odvojeni 6-riječni passphrase spaja trajnost i tajnost.",
    videoPlaceholderBadge: "Video lekcija (40:00 · 4 demoa uživo) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "4 demonstracije uživo: (1) Bitcoin Core + GPG šifriranje i Decryption Failed, (2) KeePassXC generator, (3) dvoslojni .gpg (Dokumentix2.gpg) i (4) Restore Wallet u 3 klika",
      "Točna brute-force ekonomija za 10.000 × NVIDIA RTX 4090 ($8.900/h, Hashcat 7.0.0) za 4, 5 i 6 riječi te slojevito GPG šifriranje (aditivna zaštita 3–4 odvojene komponente)",
      "Usporedba medija pohrane (USB/SSD bit-rot vs. HDD udarci/korozija vs. CD/DVD 2–20 god. i M-DISC 100+ god.), cloud kopija, zašto ne 2-of-3 multisig i Bitcoin formula backupa",
    ],
    hook: "Umjesto čekića i graviranja golih riječi u čelične pločice, u ovoj ključnoj lekciji gradimo i uživo demonstriramo cijeli model digitalnog backupa: šifrirani Bitcoin Core novčanik unutar neprozirnog GPG omotača, odvojene KeePassXC šifre i čista ekonomska matematika brute-force napada.",
    deepDiveParagraphs: [
      "Zašto koristimo dva sloja šifriranja? Prvi sloj — samo šifriranje unutar Bitcoin Corea — zaključava privatne ključeve, ali ako netko dođe do same wallet.dat datoteke, još uvijek može vidjeti javne adrese, povijest transakcija i točno stanje tvog novčanika. Zato dodajemo drugi, vanjski sloj pomoću GPG-a (GNU Privacy Guard, OpenPGP standard): cijeli wallet.dat pretvara se u neprozirnu datoteku od svega 5–6 kilobajta koju možeš nazvati npr. Dokumenti.gpg. Izvana nitko ne može znati koliki je iznos unutra, koje su adrese, pa čak ni ima li ta datoteka ikakve veze s Bitcoinom — a pri pogrešnoj lozinki odmah dobivaš čist odgovor „Decryption Failed“.",
      "Kada razdvojiš takvu šifriranu .gpg datoteku na jednu skupinu lokacija, a nasumičnu lozinku generiranu u open-source alatu KeePassXC na drugu skupinu lokacija, rizik gubitka i rizik krađe više nisu u sukobu! Koliko riječi odabrati u KeePassXC-u? Uz realistično-ekstremni model napadača koji unajmi 10.000 grafičkih kartica NVIDIA RTX 4090 (~0,89 $/h po kartici = 8.900 $/h; Hashcat 7.0.0, mode 11300 s 200.459 iteracija → 32.888 pokušaja/s na Bitcoin Coreu, odnosno ~15.000/s na GPG-u): 4 riječi (~51,7 bita) traže prosječno ~141 dan i ~30 milijuna dolara najma na samom Coreu (odnosno ~282 dana i ~60 milijuna dolara s GPG-om); 5 riječi (~64,6 bita) skaču na preko 3.000 godina i ~234 milijarde dolara (~6.006 godina i ~469 milijardi dolara s GPG-om); dok naš preporučeni standard od 6 riječi (~77,5 bita) traži preko dvadeset i tri milijuna godina i oko 1,82 bilijarde dolara (više od ukupnog bogatstva svijeta!). Pritom razlikujemo ulogu slojeva i riječi: slojevito šifriranje (Bitcoin Core + jedan ili dva GPG sloja, npr. Dokumentix2.gpg) daje aditivni zbroj troškova i 3 do 4 fizički odvojene komponente po lokacijama, dok svaka dodatna riječ u KeePassXC generatoru (provjeri u kalkulatoru ispod) eksponencijalno množi prostor pretrage.",
      "Gdje čuvati .gpg datoteku godinama? USB stickovi i SSD diskovi (NAND flash memorija) drže podatke kao električni naboj koji bez napajanja s godinama hlapi (bit-rot) — izvrsni su za prijenos, ali loši za desetljetnu hladnu arhivu. Mehanički HDD je bolji od flash memorije, ali ima pokretne dijelove i osjetljiv je na fizičke udarce i koroziju. Optički mediji (CD/DVD s trajnošću 2–20 godina uz zaštitu od UV svjetla i vlage, te arhivski M-DISC s anorganskim kamenim slojem trajnosti 100+ godina) imaju fizički upisan zapis bez struje, a vanjska USB pržilica košta svega 20–30 €. Budući da je .gpg datoteka malena (5–6 KB), maskirana i kriptografski neprobojna, možeš bez straha držati i dodatnu geografsku kopiju u cloudu, dok passphrase čuvaš redundantno i odvojeno (password menadžer, papir, knjiga, koverta, uz oporuku ili kod osobe od povjerenja). Za razliku od 2-of-3 multisiga kod kojeg treća strana vidi tvoj Bitcoin, iznose i transakcije (uz rizik koluzije 2-of-3 su-potpisnika), s odvojenom neprozirnom GPG datotekom i Bitcoin Coreom bez tuđih servera privatnost postaje izravan dio sigurnosti — a oporavak ostaje 3 klika: Create Wallet, Backup Wallet, Restore Wallet.",
    ],
    summaryBullets: [
      "Dva sloja: Bitcoin Core šifrira privatne ključeve, a vanjski GPG omotač (Dokumenti.gpg, 5–6 KB) skriva sve javne adrese, stanje i samu činjenicu da je riječ o Bitcoinu.",
      "Matematika za 10.000 × RTX 4090 (8.900 $/h): 4 riječi ≈ 30–60 mil. $; 5 riječi ≈ 234–469 mlrd. $; 6 riječi (naš standard, ~77,5 bita) > 23 mil. godina / > 1,82 bilijarde $.",
      "Slojevito GPG šifriranje (Dokumentix2.gpg) razdvaja pristup na 3 do 4 neovisne komponente s aditivnim zbrojem troškova, dok dodatne riječi u KeePassXC-u eksponencijalno dižu cijenu napada.",
      "Mediji pohrane: optički CD/DVD (2–20 god., čuvati od UV i vlage) i M-DISC (100+ god., anorganski kameni sloj) pobjeđuju NAND flash (bit-rot) i HDD (udarci/korozija), uz maskiranu kopiju u cloudu.",
      "Privatnost je dio sigurnosti: za razliku od 2-of-3 multisiga (gubitak privatnosti i rizik koluzije), Bitcoin formula backupa spaja redundantne .gpg kopije, odvojene šifre i ekonomski kalkulator.",
    ],
    dataTable: {
      caption: "Ekonomija brute-force napada: 10.000 × NVIDIA RTX 4090 u najmu (8.900 $/h · Hashcat 7.0.0)",
      headers: [
        "KeePassXC passphrase",
        "Samo Bitcoin Core (32.888/s)",
        "Uz GPG omotač (~15.000/s)",
        "Sigurnosna uloga",
      ],
      rows: [
        [
          "4 riječi (~51,7 bita)",
          "~141 dan · ~$30 milijuna",
          "~282 dana · ~$60 milijuna",
          "Donji prag za manje iznose / pojedinačni sloj",
        ],
        [
          "5 riječi (~64,6 bita)",
          ">3.000 godina · ~$234 milijarde",
          "~6.006 godina · ~$469 milijardi",
          "Ekonomski potpuno neisplativo za bilo kojeg napadača",
        ],
        [
          "6 riječi (~77,5 bita · standard)",
          ">23 mil. godina · ~$1,82 bilijarde",
          ">46 mil. godina · ~$3,6+ bilijardi",
          "Preporučeni standard tečaja (lako za upis, nedostižno za napad)",
        ],
        [
          "8 riječi (~103,4 bita)",
          "×60,4 mil. teže od 6 riječi",
          "Astronomski izvan dosega",
          "Maksimalna dugoročna margina za generacijski trezor",
        ],
      ],
    },
    honestCaveat:
      "Demonstracije na MacBooku u ovoj lekciji služe za kristalni prikaz principa i sučelja (Create / Backup / GPG / Restore). Pravi novčanik za životnu ušteđevinu nikad ne kreiramo niti dešifriramo na svakodnevnom računalu — to radimo isključivo u offline RAM-only Linux Vaultu.",
    primarySources: [
      {
        label: "GnuPG (GNU Privacy Guard) — službena stranica",
        url: "https://gnupg.org/",
      },
      {
        label: "KeePassXC — Diceware Passphrase Generator",
        url: "https://keepassxc.org/",
      },
      {
        label: "EFF Large Wordlist za Diceware passphraseove",
        url: "https://www.eff.org/dice",
      },
      {
        label: "Hashcat — Open-Source Password Recovery Benchmark Tool",
        url: "https://hashcat.net/hashcat/",
      },
      {
        label: "Eksterna referenca: KeePassXC Passphrase & Brute-Force Calculator",
        url: "https://btcpavao.com/",
        note: "Referentni izračun s Hashcat 7.0.0 (mode 11300) i RTX 4090 cijenama najma",
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: Zašto datoteke pobjeđuju čelik" },
      { time: "00:14", title: "Pregled lekcije: Što je GPG i Bitcoin Core slojevito šifriranje" },
      { time: "01:21", title: "Demo uživo #1: Bitcoin Core backup, GPG šifriranje i Decryption Failed" },
      { time: "09:52", title: "Odvoji šifriranu datoteku od tajne (SSD, USB, CD i Cloud)" },
      { time: "11:46", title: "Demo uživo #2: KeePassXC generator nasumičnih fraza" },
      { time: "13:17", title: "Parametri brute-forcea: 10.000 × NVIDIA RTX 4090 i Hashcat 7.0.0" },
      {
        time: "15:43",
        title: "Matematika brute-forcea: 4, 5 i 6 riječi (Bitcoin Core vs. GPG)",
        labTargetId: "lab-bip39-budget",
      },
      { time: "18:45", title: "Ekonomija napada: Zašto ne trebamo opsesiju čelikom" },
      { time: "19:56", title: "Slojevi šifriranja: Bitcoin Core + GPG (aditivna zaštita)" },
      { time: "21:21", title: "Demo uživo #3: Slojevito GPG šifriranje (Dokumentix2.gpg)" },
      { time: "23:10", title: "Sažetak slojevitog GPG-a (4 odvojene komponente)" },
      { time: "24:53", title: "Mediji za pohranu: USB/SSD NAND flash (bit-rot) vs. HDD" },
      { time: "26:59", title: "Optički mediji za dugoročnu arhivu: CD/DVD, M-DISC i USB pržilica" },
      { time: "28:55", title: "Maskirana .gpg kopija u cloudu i pohrana passphrasea" },
      { time: "31:24", title: "Zašto ne 2-of-3 Multisig (privatnost i rizik koluzije)" },
      { time: "33:21", title: "GPG redundancija: Privatnost je dio sigurnosti" },
      { time: "35:34", title: "Demo uživo #4: Bitcoin Core Restore Wallet u 3 klika" },
      { time: "36:32", title: "Jednostavnost je sigurnosna prednost, a kompleksnost trošak" },
      { time: "37:46", title: "Zaključak: Bitcoin formula backupa" },
      { time: "39:02", title: "Najava Lekcije 1.6: Dedicirani Linux" },
    ],
    actionItems: [
      {
        id: "1.5-a1",
        label: "Usporedio sam 4, 5, 6 i 8 riječi te 2×4 aditivna sloja u KeePassXC kalkulatoru sigurnosnog budžeta (tab „3. KeePassXC ×7.772“).",
      },
      {
        id: "1.5-a2",
        label: "Razumijem zašto vanjski GPG omotač skriva čak i javne adrese/stanje iz wallet.dat datoteke te zašto optički CD/DVD nema problem NAND bit-rota.",
      },
      {
        id: "1.5-a3",
        label: "Usvojio sam pravilo razdvajanja: šifrirane .gpg datoteke nikad se ne čuvaju na istoj lokaciji sa zapisanim passphraseom.",
      },
    ],
    labTargetId: "lab-bip39-budget",
    quizzes: [
      {
        id: "1.5-q1",
        question: "Zašto sama ugrađena enkripcija unutar Bitcoin Corea (wallet.dat) nije dovoljna ako tu datoteku želiš pohraniti na više lokacija ili u oblak?",
        options: [
          "Zato što Bitcoin Core koristi samo 4-znamenkasti PIN.",
          "Zato što Bitcoin Core šifrira privatne ključeve, ali javne adrese, transakcije i stanje novčanika unutar .dat datoteke ostaju čitljivi bez vanjskog GPG omotača.",
          "Zato što se wallet.dat ne može kopirati na CD.",
        ],
        correctIndex: 1,
        explanation:
          "Vanjski GPG omotač pretvara cijeli wallet.dat u potpuno neprozirnu binarnu datoteku (npr. Dokumenti.gpg od 5–6 KB) iz koje nitko ne vidi ni iznos, ni adrese, ni da je unutra Bitcoin.",
      },
      {
        id: "1.5-q2",
        question: "Koja je razlika između dodavanja drugog neovisnog GPG sloja (.gpg.gpg) i dodavanja samo jedne dodatne nasumične riječi u KeePassXC passphraseu?",
        options: [
          "Drugi GPG sloj množi cijenu napada milijun puta, a nova riječ samo dvaput.",
          "Drugi GPG sloj zbraja trošak napada (2×, aditivno — korisno za fizičko razdvajanje tajni po lokacijama), dok samo +1 riječ množi prostor pretrage gotovo osam tisuća puta (×7.772).",
          "Nema nikakve razlike u matematici.",
        ],
        correctIndex: 1,
        explanation:
          "Slojevi služe za operativno i fizičko razdvajanje (npr. protiv prisile ili kompromitacije jedne lokacije), dok dodatne riječi unutar sloja eksponencijalno dižu kriptografsku cijenu brute-force napada.",
      },
    ],
  },

  {
    id: "1.6",
    week: 1,
    chapterGroup: "III. Šifrirane datoteke i dedicirani Linux",
    title: "Dedicirani Linux",
    duration: "18:29",
    slidesRange: "Slajdovi S68–S73 (6)",
    slidesPdfUrl:
      "/files/bitcoin-core-tecaj/tjedan-1/dvadesetjedan-lekcija-1.6-slajdovi.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=ptH6cxJfNMc",
    status: "recorded-week-1",
    pictogramTopic: "terminal-linux",
    pictogramTone: "teal",
    visualId: "1.6",
    visualImage: "/images/course/lekcija-1-6-linux-vault.jpg",
    visualAlt:
      "Mirni radni stol uz prozor s generičkim prijenosnikom i bilježnicom bez suvišne opreme.",
    visualCaption:
      "Isti generički hardver, potpuno drukčiji svijet: minimalni Debian bez preglednika i mrežnih drivera u kojem Vault radi isključivo u RAM-u i ne ostavlja nijedan zapis na laptopu.",
    videoPlaceholderBadge: "Video lekcija (18:29 · Finale Tjedna 1) · DvadesetJedan YouTube",
    videoPlaceholderHighlights: [
      "Isti hardver, drugi svijet: zašto ni savršeni GPG backup ne pomaže na svakodnevnom računalu punom preglednika, mailova i AI phishinga",
      "Global StatCounter (2026.): 94 % ljudi nikad nije instaliralo OS — zašto kritična svjetska infrastruktura radi na Linuxu (Free = Freedom)",
      "Arhitektura naša dva čista Debian sustava (Vault v1.0.1 offline RAM-only + Node v1.0.2 online izoliran) i 3-koračni PSBT air-gap tijek",
    ],
    hook: "Ni najjača lozinka na svijetu ne vrijedi ako je utipkaš na svakodnevnom računalu na kojem čitaš mailove, otvaraš web-preglednik i primaš pozive. U završnoj lekciji Tjedna 1 zaokružujemo cijelu arhitekturu: zašto i kako generički laptop pomoću čistog Debian Linuxa pretvaramo u beskompromisni Bitcoin trezor.",
    deepDiveParagraphs: [
      "Na svakodnevnom ili poslovnom računalu — čak i kada ljudi na njega USB kabelom spajaju hardverski novčanik — postoje bezbrojna otvorena vrata: web preglednik, proširenja, email klijent, video pozivi i svakodnevni programi stalna su meta virusa, keyloggera, malwarea i sofisticiranog AI phishinga. Zato uzimamo generičko Intel/AMD računalo, namijenimo (dediciramo) ga isključivo za Bitcoin i pomoću Linuxa uklanjamo doslovno sve što ne služi svrsi: nema web preglednika, nema emaila, nema viška servisa — ostaje samo Bitcoin Core, GPG i rad s optičkim CD medijima.",
      "Zašto ljudi imaju otpor prema Linuxu? Prema podacima Global StatCountera s kraja 2026., oko 76 % desktop računala vrti Microsoft Windows, oko 16–16,8 % Apple macOS, oko 2 % Chrome OS, a tek 4,5–6,1 % desktop Linux — što znači da oko 94 % ljudi u životu nikad nije samostalno instaliralo nijedan operativni sustav nego koristi ono što je došlo tvornički predinstalirano. No u pozadini gotovo cijela kritična infrastruktura svijeta (serveri, cloud, burze, bankovne i telekomunikacijske mreže) počiva na Linuxu! Riječ „Free“ kod Linuxa ne znači samo besplatno, nego slobodno (Freedom): otvoreno, modularno, stabilno, bez korporativne telemetrije i bez prisilnih ažuriranja nad kojima nemaš kontrolu (Don't trust, verify).",
      "Na temelju čistog, minimalnog Debian Linuxa u tečaju koristimo dva namjenska sustava: (1) Bitcoin Core Vault (v1.0.1) koji je potpuno offline (uopće nema drivere za Wi-Fi čip ni mrežni kabel!) i radi isključivo u radnoj memoriji (stateless / RAM-only) — čim ugasiš računalo, svaki trag iz RAM-a nestaje bez rizika forenzičkog povrata obrisanih datoteka sa SSD ili HDD diska; te (2) Bitcoin Core Node (v1.0.2) koji je online radi sinkronizacije blokova i chainstatea na disku (uz vlastitu stateless mapu u RAM-u), ali također nema preglednik ni email. Njihova komunikacija ide u 3 čista koraka: online Node kreira nepotpisanu PSBT transakciju → USB stickom je preneseš na offline RAM-only Vault, potpišeš i ugasiš Vault → potpisanu transakciju vratiš USB-om na online Node koji je šalje (broadcast) u mempool. U Tjednu 2 prvo instaliramo jednostavni Linux Mint da razbijemo led, a zatim ulazimo u punu praksu s arhitekturom koja će trajati kroz sva preostala desetljeća i halvinge Bitcoina.",
    ],
    summaryBullets: [
      "Svakodnevno računalo je minsko polje (preglednik, email, keyloggeri, AI phishing) — dedicirani Linux uklanja sve programe koji ne služe trezoru.",
      "Global StatCounter (kraj 2026.): Windows ~76 %, macOS ~16–16,8 %, Linux 4,5–6,1 %, Chrome OS ~2 % — otpor 94 % korisnika je samo navika predinstaliranog sustava.",
      "Free = Freedom + Don't trust, verify: za razliku od Windowsa i macOS-a, čisti minimalni Debian nema telemetriju, cloud račune ni prisilna ažuriranja.",
      "Bitcoin Core Vault v1.0.1 = 100 % offline (bez mrežnih drivera) + stateless RAM-only (gašenjem nestaje svaki trag, nula zapisa na disku).",
      "Bitcoin Core Node v1.0.2 = strogo izolirani online čvor bez browsera/emaila; transakcije putuju putem 3-koračnog USB PSBT air-gap ciklusa.",
    ],
    dataTable: {
      caption: "Arhitektura dvaju namjenskih Debian sustava i PSBT tijek (Lekcija 1.6)",
      headers: ["Sustav", "Mreža i disk", "Točna uloga u PSBT tijeku"],
      rows: [
        [
          "Bitcoin Core Vault (v1.0.1)",
          "100 % Offline (bez Wi-Fi / LAN drivera) · Stateless (samo u RAM-u, 0 tragova na disku)",
          "Kreira novčanik i ključeve, radi GPG šifriranje/dešifriranje te offline potpisuje PSBT prije gašenja",
        ],
        [
          "Bitcoin Core Node (v1.0.2)",
          "Online (bez browsera i emaila) · Disk za blokove/chainstate + stateless RAM mapa",
          "Neovisno verificira blockchain, priprema nepotpisani PSBT i emitira potpisanu transakciju u mempool",
        ],
        [
          "USB PSBT prijenos",
          "Fizički prijenos samo nepotpisanih/potpisanih PSBT datoteka",
          "Privatni ključevi nikad ne napuštaju RAM offline Vaulta niti ikad dodiruju internet",
        ],
      ],
    },
    honestCaveat:
      "Važna ograda iz lekcije: računalo nije sigurno samo zato što na njemu piše „Linux“. Da na Ubuntu ili Mint instaliraš web-preglednik i svakodnevno otvaraš mailove, opet bi imao sličan rizik. Sigurnost dolazi iz čiste, minimalne, namjenske i provjerljive Debian konfiguracije.",
    primarySources: [
      {
        label: "StatCounter GlobalStats — Desktop OS Market Share Worldwide",
        url: "https://gs.statcounter.com/os-market-share/desktop/worldwide",
        note: "Windows ~76 %, macOS ~16–16,8 %, Linux ~4,5–6,1 %, Chrome OS ~2 %",
      },
      {
        label: "Debian — The Universal Operating System",
        url: "https://www.debian.org/",
      },
      {
        label: "BIP174 — Partially Signed Bitcoin Transaction Format (PSBT)",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0174.mediawiki",
      },
      {
        label: "Linux Mint — službena stranica distribucije za vježbu",
        url: "https://linuxmint.com/",
      },
      {
        label: "Eksterna referenca: Bitcoin Core Vault v1.0.1 ISO (GitHub)",
        url: VAULT_ISO_EXTERNAL_REF_URL,
      },
      {
        label: "Eksterna referenca: Bitcoin Core Node v1.0.2 ISO (GitHub)",
        url: NODE_ISO_EXTERNAL_REF_URL,
      },
    ],
    chapters: [
      { time: "00:00", title: "Uvod: Generičko računalo i dedicirani Linux" },
      { time: "01:00", title: "Isti hardver, drugi svijet: svakodnevno računalo vs. dedicirani Linux" },
      { time: "03:04", title: "Otpor prema Linuxu i 94 % korisnika (StatCounter 2026.)" },
      { time: "05:05", title: "Kritična svjetska infrastruktura i što znači Free (Freedom)" },
      { time: "06:34", title: "Ne vjeruj, provjeri: Windows/macOS vs. čisti minimalni Debian" },
      { time: "08:24", title: "Bitcoin Core Vault: offline i stateless (RAM-only)" },
      { time: "10:44", title: "Bitcoin Core Node: online, ali strogo izoliran" },
      { time: "11:58", title: "PSBT air-gap tijek: Node → USB → Offline Vault → Mempool" },
      { time: "13:40", title: "Plan za Tjedan 2: Linux Mint i praktični rad" },
      { time: "14:52", title: "Prava uloga multisiga: politika autorizacije trošenja" },
      { time: "15:40", title: "Endgame arhitektura: Bitcoin Core, Linux i generički hardver" },
      { time: "17:22", title: "Mirno spavanje, Q&A seminar Tjedna 1 i najava Tjedna 2" },
    ],
    actionItems: [
      {
        id: "1.6-a1",
        label: "Razumijem zašto stateless RAM-only način rada rješava problem zaostalih izbrisanih datoteka na SSD/HDD disku.",
      },
      {
        id: "1.6-a2",
        label: "Zapisao sam svoja pitanja iz Tjedna 1 u Q&A obrazac na dnu stranice za tjedni seminar.",
      },
    ],
    quizzes: [
      {
        id: "1.6-q1",
        question: "Zašto je stateless (RAM-only) način rada u Bitcoin Core Vaultu sigurniji od običnog brisanja nešifriranog novčanika s tvrdog diska ili SSD-a?",
        options: [
          "Zato što RAM automatski šalje kopiju u oblak.",
          "Zato što obično obrisane datoteke na SSD/HDD disku ostavljaju fizičke tragove koje forenzika može vratiti, dok se radna memorija (RAM) gašenjem računala prazni bez ijednog zapisa na disku.",
          "Zato što računalo bez diska troši manje struje.",
        ],
        correctIndex: 1,
        explanation:
          "U stateless RAM-only sustavu disk se uopće ne koristi za rad novčanika — gašenjem napajanja sav radni sadržaj sesije nepovratno nestaje.",
      },
      {
        id: "1.6-q2",
        question: "Što se događa ako netko u računalo na kojem je pokrenut Bitcoin Core Vault v1.0.1 ušteka mrežni (Ethernet) kabel ili to računalo ima ugrađen Wi-Fi čip?",
        options: [
          "Vault se automatski spoji samo na bitcoincore.org radi provjere verzije.",
          "Ništa — Vault sustav namjerno nema ugrađene mrežne ni Wi-Fi drivere, pa fizički ni softverski uopće ne prepoznaje mrežni hardver.",
          "Prikazuje upozorenje u web-pregledniku.",
        ],
        correctIndex: 1,
        explanation:
          "Uklanjanjem samih mrežnih drivera i preglednika iz minimalne Debian slike, offline izolacija ne ovisi o tome hoćeš li slučajno kliknuti pogrešnu ikonu.",
      },
    ],
  },

  // ==========================================================================
  // TJEDNI 2 – 6 (ZAKLJUČANI PO DRIP RASPOREDU — PUBLISHED_MAX_WEEK = 1)
  // ==========================================================================
  {
    id: "2.1",
    week: 2,
    title: "Linux u 10 minuta: obitelji Linuxa, ISO i flešanje Live USB-a",
    duration: "Planirano · S74–S79",
    slidesRange: "Slajdovi S74–S79 (6)",
    status: "ready-week-2",
    hook: "Više od 90 % ljudi nikad nije pokrenulo Linux jer misle da će obrisati svoje računalo. U ovoj lekciji pokrećemo Linux Mint s običnog USB sticka bez ikakvog diranja postojećeg diska.",
    summaryBullets: [
      "Tri velike obitelji Linuxa: Debian (konzervativna stabilnost — korijen Ubuntua, Linux Minta te našeg Vaulta v1.0.1 i Nodea v1.0.2), Fedora i Arch.",
      "Za prvu vježbu razbijanja otpora koristimo Linux Mint jer je odmah intuitivan korisnicima Windowsa i pripada Debian obitelji.",
      "Preuzimanje ISO slike + Balena Etcher: flešanje zapisuje sustav isključivo na odabrani USB stick, dok Live USB boot podiže Linux u RAM bez mijenjanja tvrdog diska.",
    ],
    honestCaveat:
      "Pri flešanju u Balena Etcheru uvijek dvaput provjeri da si odabrao prazan USB stick (16/32 GB), a ne vanjski disk s osobnim datotekama.",
    primarySources: [
      { label: "Linux Mint službena stranica", url: "https://linuxmint.com/" },
      { label: "Debian službena stranica", url: "https://www.debian.org/" },
      { label: "Balena Etcher", url: "https://etcher.balena.io/" },
    ],
    chapters: [
      { time: "00:00", title: "Tri velike obitelji Linuxa: Debian, Fedora i Arch" },
      { time: "02:30", title: "Što je ISO slika i kako radi Live USB bez diranja diska" },
      { time: "04:30", title: "Flešanje putem Balena Etchera korak po korak" },
    ],
    quizzes: [
      {
        id: "2.1-q1",
        question: "Mijenja li pokretanje (boot) Linux Mint Live USB-a tvoje postojeće Windows datoteke na internom disku?",
        options: [
          "Da, automatski formatira disk pri paljenju.",
          "Ne — Live način rada podiže sustav u RAM s USB sticka i ne dira interni disk sve dok sam ne pokreneš instalaciju.",
          "Briše samo dokumente na radnoj površini.",
        ],
        correctIndex: 1,
        explanation:
          "Live USB pruža potpuno siguran poligon za vježbu: gašenjem i vađenjem USB-a računalo se normalno vraća u stari sustav.",
      },
    ],
  },
  {
    id: "2.2",
    week: 2,
    title: "AI kao osobni Linux mentor (uz strogu crvenu liniju)",
    duration: "Planirano · S80–S84",
    slidesRange: "Slajdovi S80–S84 (5)",
    status: "ready-week-2",
    hook: "Danas više ne moraš biti sistem-administrator niti zvati prijatelja za svaku Linux postavku — AI asistent ti može objasniti svaku naredbu u sekundi, pod uvjetom da nikad ne prijeđeš crvenu liniju privatnosti.",
    summaryBullets: [
      "Prvi koraci u Linux radnoj površini: tipkovnica, zaslon, datoteke i osnovno razumijevanje terminala.",
      "Kako pitati AI asistenta da ti riječ po riječ objasni terminal naredbu na testnom računalu.",
      "Apsolutna crvena linija: u AI nikad ne unosiš passphraseove, ključeve, javne adrese, xpubove ni iznose, niti ga ikad koristiš za generiranje lozinki.",
    ],
    honestCaveat:
      "AI ponekad izmisli zastarjelu zastavicu naredbe — nikad ne izvršavaj naredbu koju ti AI nije razložio i koju ne razumiješ.",
    quizzes: [
      {
        id: "2.2-q1",
        question: "Koja je jedina ispravna uloga AI alata u Bitcoin self-custody praksi?",
        options: [
          "Generiranje „nasumične“ lozinke od 6 riječi u chatu.",
          "Učenje Linux naredbi na testnom sustavu i revizija javnog, otvorenog izvornog koda — bez ikakvih tajni, adresa ili ključeva.",
          "Provjera valjanosti tvog stvarnog wallet.dat zapisa uploadom u chat.",
        ],
        correctIndex: 1,
        explanation:
          "AI je izvrstan tumač javnog koda i Linuxa, ali katastrofalan izvor entropije i neprihvatljiv kanal za bilo kakve privatne podatke novčanika.",
      },
    ],
  },
  {
    id: "2.3",
    week: 2,
    title: "Zašto Bitcoin Core: Guix, AJ Towns (>131.700 BTC) i libsecp256k1",
    duration: "Planirano · S85–S91",
    slidesRange: "Slajdovi S85–S91 (7)",
    status: "ready-week-2",
    hook: "Nijedan satoshi nikad nije izgubljen zato što je probijen SHA-256 ili secp256k1 — ali preko 131.700 BTC već je ukradeno jer su alternativni novčanici pali ispod kriptografskih standarda koje Bitcoin Core rigorozno provodi.",
    summaryBullets: [
      "Referentni klijent i puni čvor u jednom, uz najveću razinu otvorenog peer reviewa u Bitcoin ekosustavu.",
      "Guix ponovljivi buildovi (Reproducible Builds): neovisni graditelji diljem svijeta iz izvornog koda dobivaju bit-za-bit identičan binarni paket.",
      "Kompilacija AJ Townsa (Delving Bitcoin #3789/143): >131.700 BTC izgubljeno zbog lošeg PRNG-a i noncea u drugim novčanicima (Lubian, Coldcard, Ill Bloom, Milk Sad, Ledger Taproot).",
      "Strukturni štit Bitcoin Corea: src/random.cpp + libsecp256k1 (RFC 6979 za ECDSA + BIP-340 sintetički nonceovi i verifikacija potpisa prije slanja za Taproot).",
    ],
    primarySources: [
      {
        label: "AJ Towns — Delving Bitcoin #3789/143 (>131.700 BTC kompilacija)",
        url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/143",
      },
      {
        label: "Bitcoin Core Guix Reproducible Builds",
        url: "https://github.com/bitcoin/bitcoin/tree/master/contrib/guix",
      },
      {
        label: "Bitcoin Core src/random.cpp",
        url: "https://github.com/bitcoin/bitcoin/blob/master/src/random.cpp",
      },
    ],
    labTargetId: "lab-core-defense",
    quizzes: [
      {
        id: "2.3-q1",
        question: "Što jamče Guix ponovljivi buildovi (Reproducible Builds) kod Bitcoin Corea?",
        options: [
          "Da se blockchain sinkronizira bez interneta.",
          "Da neovisni inženjeri diljem svijeta iz javnog izvornog koda dobiju u bit identičnu izvršnu datoteku, dokazujući da pri kompajliranju nije ubačen skriveni zlonamjerni kod.",
          "Da korisnik ne treba čuvati lozinku.",
        ],
        correctIndex: 1,
        explanation:
          "Guix eliminira potrebu da slijepo vjeruješ jednom računalu na kojem je izgrađen službeni binarni paket.",
      },
    ],
  },
  {
    id: "2.4",
    week: 2,
    title: "Zašto ne lagani novčanici (Electrum RBF zamka GHSA-6jp4-8v48-cc5v)",
    duration: "Planirano · S92–S95",
    slidesRange: "Slajdovi S92–S95 (4)",
    status: "ready-week-2",
    hook: "Lagani SPV novčanici preskaču preuzimanje blockchaina tako što između tebe i Bitcoin mreže ubacuju tuđi indeksni server — a stvarni napad iz 2026. zorno je pokazao cijenu tog kompromisa.",
    summaryBullets: [
      "U napadu GHSA-6jp4-8v48-cc5v (Electrum ≤ 4.8.2) zlonamjerni javni server progutao bi korisnikovu tx1 i podmetnuo lažnu nepotvrđenu tx2 s nevažećim potpisima.",
      "Kada bi korisnik kliknuo „Increase Fee“ (RBF) da ubrza zaglavljenu transakciju, vlastitim bi ključem potpisao isplatu napadaču.",
      "Bitcoin Core puni čvor lokalno provjerava svaki potpis u P2P mreži i odbacuje cijelu ovu klasu posredničkih napada.",
    ],
    honestCaveat:
      "Propust je zakrpan u Electrumu 4.8.3, a spajanje na vlastiti Electrum server iznad vlastitog Bitcoin Corea štitilo je od javnih servera — no izravni rad u Bitcoin Coreu uklanja nepotrebni dodatni softverski sloj.",
    primarySources: [
      {
        label: "Electrum Security Advisory GHSA-6jp4-8v48-cc5v",
        url: "https://github.com/spesmilo/electrum/security/advisories/GHSA-6jp4-8v48-cc5v",
      },
    ],
    labTargetId: "lab-core-defense",
    quizzes: [
      {
        id: "2.4-q1",
        question: "Kako je zlonamjerni javni server u napadu GHSA-6jp4-8v48-cc5v naveo korisnika da sam potpiše krađu?",
        options: [
          "Pogodio je 24 riječi brute-force napadom.",
          "Podmetnuo je nepotvrđenu lažnu transakciju s nevažećim potpisom u povijest, koju je korisnik potpisao klikom na „Increase Fee“ (RBF).",
          "Promijenio je pravila konsenzusa rudara.",
        ],
        correctIndex: 1,
        explanation:
          "SPV klijent nije provjeravao potpise nepotvrđenih mempool transakcija pristiglih s posredničkog servera.",
      },
    ],
  },
  {
    id: "3.1",
    week: 3,
    title: "Što su SHA-256 sažetak i OpenPGP potpis",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Kako u dvije terminal naredbe provjeravamo da preuzeta ISO slika od 1,7 GB nije promijenjena ni za jedan jedini bit i da doista dolazi od autora.",
    summaryBullets: [
      "SHA-256 efekt lavine (integritet datoteke) naspram OpenPGP potpisa (autentičnost izdavača).",
      "Zašto provjeravamo i SHA256SUMS.asc i izravni *.iso.asc potpis.",
    ],
  },
  {
    id: "3.2",
    week: 3,
    title: "Arhitektura Bitcoin Core Vault v1.0.1 i Node v1.0.2 ISO slika",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Pregled onoga što je uključeno — i svega što je namjerno izbačeno — iz minimalnih Debian slika za Vault i Node.",
    summaryBullets: [
      "Vault v1.0.1 (1,12 GB): čisti Debian, stateless RAM-only boot, uklonjeni mrežni driveri, Bitcoin Core, GPG i KeePassXC.",
      "Node v1.0.2 (1,69 GB, Bitcoin Core 32.1): izolirani online čvor s trajnom pohranom blokova i stateless radnom mapom.",
    ],
    primarySources: [
      { label: "Vault v1.0.1 GitHub Release", url: VAULT_ISO_EXTERNAL_REF_URL },
      { label: "Node v1.0.2 GitHub Release", url: NODE_ISO_EXTERNAL_REF_URL },
    ],
  },
  {
    id: "3.3",
    week: 3,
    title: "„Ne vjeruj ni meni“: PGP verifikacija i AI revizija otvorenog koda",
    duration: "U pripremi · S96",
    slidesRange: "Slajd S96",
    status: "upcoming",
    hook: "Nikad ne vjeruj ni autoru tečaja na riječ: provjeri PGP potpise, BUILD-PROVENANCE.json i usmjeri svoj AI alat da revidira otvoreni kod build skripti.",
    summaryBullets: [
      "Korak-po-korak PGP provjera potpisa, SHA256SUMS.asc i *.iso.asc datoteka.",
      "Jednim klikom kopiraj gotovi sigurnosni prompt ispod i daj neovisnom AI modelu da pregleda javni repozitorij.",
    ],
    primarySources: [
      {
        label: "Vault v1.0.1 + BUILD-PROVENANCE.json",
        url: VAULT_ISO_EXTERNAL_REF_URL,
      },
      {
        label: "Node v1.0.2 + SOURCE-PROVENANCE.json",
        url: NODE_ISO_EXTERNAL_REF_URL,
      },
    ],
    hasAiAuditPrompt: true,
  },
  {
    id: "4.1",
    week: 4,
    title: "Podizanje Bitcoin Core Vaulta v1.0.1 (offline RAM-only)",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Prvo pravo pokretanje našeg offline potpisnika s USB sticka u radnu memoriju generičkog amd64 laptopa.",
    summaryBullets: [
      "Flešanje verificirane Vault v1.0.1 ISO slike i boot u RAM-only sesiju.",
      "Potvrda potpune odsutnosti mrežnih sučelja i tragova na internom disku.",
    ],
  },
  {
    id: "4.2",
    week: 4,
    title: "Instalacija Bitcoin Core Nodea v1.0.2 (Bitcoin Core 32.1, IBD i pruning)",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Podizanje vlastitog izoliranog online čvora koji neovisno verificira pravila protokola od Genesis bloka 2009. do danas.",
    summaryBullets: [
      "Instalacija Node v1.0.2 i pokretanje početne sinkronizacije (IBD) ili backupa blockchaina.",
      "Odabir punog arhivskog čvora (1 TB+ SSD) ili Pruned načina rada na manjem disku.",
    ],
  },
  {
    id: "4.3",
    week: 4,
    title: "Offline kreiranje i šifriranje novčanika uz KeePassXC (6 ili 8 riječi)",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Kreiranje BIP380 descriptor novčanika u offline Vaultu i šifriranje snažnom nasumičnom frazom iz KeePassXC-a.",
    summaryBullets: [
      "File → Create Wallet u RAM-only Vaultu.",
      "Generiranje 6-riječnog (~77,5 bita) ili 8-riječnog (~103,4 bita) passphrasea i Encrypt Wallet.",
    ],
    labTargetId: "lab-bip39-budget",
  },
  {
    id: "5.1",
    week: 5,
    title: "Izrada slojevitog GPG backupa i prženje na optičke CD/DVD medije",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Praktična izvedba formule iz Lekcije 1.5 na samom offline Linux Vaultu — od Backup Walleta do gotovih CD/DVD kopija.",
    summaryBullets: [
      "Izvoz wallet.dat i simetrično GPG šifriranje isključivo unutar offline RAM-only sesije.",
      "Zapisivanje na više optičkih CD/DVD ili M-DISC medija i testni Restore Wallet prije gašenja.",
    ],
  },
  {
    id: "5.2",
    week: 5,
    title: "Geografsko razdvajanje datoteka, passphrasea i plan protiv prisile",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Kako rasporediti kopije datoteka i lozinki na više lokacija tako da nijedan pojedinačni događaj ili provala ne ugrozi ni dostupnost ni sigurnost.",
    summaryBullets: [
      "Praktična matrica lokacija za .gpg medije, cloud kopiju i zapisane KeePassXC šifre.",
      "Higijena dešifriranja: .gpg backup novčanika nikad se ne otključava izvan offline RAM-only Vaulta.",
    ],
  },
  {
    id: "6.1",
    week: 6,
    title: "Izvoz watch-only deskriptora na online Node i Mainnet test (~15 €)",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Spajamo cijeli sustav u praksi na pravom Bitcoin Mainnetu s malim iznosom (~15 €) — praćenje stanja, primanje uplate i razumijevanje UTXO kusura (change).",
    summaryBullets: [
      "Izvoz javnih BIP380 deskriptora iz offline Vaulta u online Node (watch-only novčanik).",
      "Primanje prve testne uplate i pregled UTXO modela u Bitcoin Coreu.",
    ],
  },
  {
    id: "6.2",
    week: 6,
    title: "Kompletni USB PSBT ciklus uživo i brisanje → oporavak iz GPG backupa",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Prije nego što trezoru povjeriš ozbiljnu štednju, samostalno prolaziš cijeli krug: gašenje, čisti oporavak s CD-a i potpisivanje povratne PSBT transakcije.",
    summaryBullets: [
      "Node kreira PSBT → USB prijenos → offline RAM-only Vault verificira i potpisuje → gašenje Vaulta → Node šalje transakciju u mempool.",
      "Zlatno pravilo: ozbiljna sredstva idu na trezor tek nakon što si vlastitim rukama odradio oporavak i PSBT isplatu testnog iznosa.",
    ],
  },
  {
    id: "6.3",
    week: 6,
    title: "Slijepi test nasljednika (Blind Heir Drill) i godišnja rutina održavanja",
    duration: "U pripremi",
    status: "upcoming",
    hook: "Tvoj plan obiteljskog nasljeđivanja ne vrijedi dok član obitelji ne oporavi testni novčanik samo uz tvoje napisane upute — dok ti sjediš sa strane i šutiš.",
    summaryBullets: [
      "Pisanje jasnih, ne-tehničkih uputa za obitelj i provođenje slijepog testa na testnom novčaniku.",
      "Mirna godišnja 30-minutna provjera čitljivosti medija i jednostavna zamjena generičkog laptopa kroz desetljeća.",
    ],
  },
]

export const ajTownsCases: readonly AjTownsFailureCase[] = [
  {
    category: "1. Slabi PRNG (ključevi)",
    incident: "Lubian.com",
    date: "28.12.2020.",
    loss: "~130.000 BTC",
    failureMechanism:
      "Vlastiti softver generirao ključeve preko slabog 32-bitnog PRNG-a s pomacima.",
    sourceLabel: "milksad.info/research-update-14",
    sourceUrl: "https://milksad.info/posts/research-update-14/",
  },
  {
    category: "1. Slabi PRNG (ključevi)",
    incident: "Coldcard (Mk2–Mk5 / Q)",
    date: "30.07.2026.",
    loss: "~1.700+ BTC",
    failureMechanism:
      "Greška build makroa (MICROPY_HW_ENABLE_RNG=0) isključila hardverski TRNG i pala na Yasmarang PRNG.",
    sourceLabel: "Coldcard exploit pregled",
    sourceUrl:
      "https://news.bitcoin.com/featured/the-coldcard-exploit-explained-who-lost-bitcoin-and-whos-at-risk/",
  },
  {
    category: "1. Slabi PRNG (ključevi)",
    incident: "Ill Bloom (CryptoJS)",
    date: "07.08.2026.",
    loss: "~33 BTC",
    failureMechanism:
      "CVE-2026-71851 — više novčanika generiralo BIP39 seedove preko neispravne CryptoJS nasumičnosti.",
    sourceLabel: "illbloom.org",
    sourceUrl: "https://illbloom.org/",
  },
  {
    category: "1. Slabi PRNG (ključevi)",
    incident: "Libbitcoin bx seed (Milk Sad)",
    date: "08.08.2023.",
    loss: "~30 BTC (+ ostali lanci)",
    failureMechanism:
      "CVE-2023-39910 — Mersenne Twister (mt19937) inicijaliziran samo 32-bitnim sistemskim vremenom.",
    sourceLabel: "milksad.info",
    sourceUrl: "https://milksad.info/",
  },
  {
    category: "2. Slabi nonce (potpis)",
    incident: "Ledger OS Taproot",
    date: "15.12.2026.",
    loss: "~1–10 BTC",
    failureMechanism:
      "6 najnižih bitova OS RNG-a bilo je fiksno; Bitcoin app < 2.6.0 potpisivala Schnorr/Taproot u raw random-nonce modu bez BIP-340 sintetičkih noncea.",
    sourceLabel: "Ledger Technical Report",
    sourceUrl:
      "https://www.ledger.com/blog-os-randomness-signatures-technical-report",
  },
  {
    category: "3. Ponovljeni nonce",
    incident: "Mempool botovi (Liège)",
    date: "20.11.2026.",
    loss: "Pražnjenje u sekundama",
    failureMechanism:
      "Istraživanje Sveučilišta u Liègeu potvrdilo da automatizirani botovi u sekundama/minutama izvuku privatni ključ nakon ponovljenog noncea.",
    sourceLabel: "CoinDesk izvještaj",
    sourceUrl:
      "https://www.coindesk.com/tech/2026/11/20/bitcoin-bots-pounced-within-seconds-when-researchers-exposed-their-keys",
  },
]

export const troubleshootingItems: readonly TroubleshootingItem[] = [
  {
    question: "Koju tipku pritisnuti pri paljenju laptopa za USB Boot izbornik?",
    answer:
      "Najčešće tipke odmah nakon paljenja (dok je ekran još crn): Lenovo ThinkPad = F12 (BIOS: F1 / Enter), Dell Latitude = F12 (BIOS: F2), HP EliteBook = F9 (BIOS: F10 / Esc), Asus = Esc / F8, Acer = F12 (ako je uključen F12 Boot Menu u BIOS-u).",
    pictogramTopic: "usb-stick",
  },
  {
    question:
      "Imam MacBook s Apple Silicon čipom (M1, M2, M3, M4) — mogu li pratiti tečaj?",
    answer:
      "Da za cjelokupni Tjedan 1, laboratorije, provjere i AI audit koda, a za samo pokretanje Vault v1.0.1 i Node v1.0.2 ISO slika treba ti obično Intel ili AMD (amd64) računalo. Stariji rabljeni poslovni laptop (npr. ThinkPad) košta ~80–180 € i upravo potvrđuje poantu tečaja: jeftin, generički i zamjenjiv hardver.",
    pictogramTopic: "laptop-vault",
  },
  {
    question: "Laptop odbija pokrenuti Live USB i javlja „Secure Boot Violation“.",
    answer:
      "Uđi u BIOS/UEFI postavke (obično F1, F2 ili F10), pronađi opciju „Secure Boot“ u sekciji Security ili Boot i postavi je na Disabled. Spremi postavke (F10) i ponovno pokreni računalo s USB sticka.",
    pictogramTopic: "shield-caveat",
  },
  {
    question: "Hoće li mi Linux Live USB ili Vault USB izbrisati postojeći sustav na disku?",
    answer:
      "Ne. Live USB i Bitcoin Core Vault v1.0.1 podižu se isključivo u radnu memoriju (RAM) i ne zapisuju ništa na interni disk računala. Jedino pazi pri samom flešanju u Balena Etcheru da odabereš ciljani USB stick (16+ GB), jer Etcher prebrisuje taj USB stick.",
    pictogramTopic: "ram-chip",
  },
  {
    question:
      "Koliko prostora treba Bitcoin Core Node v1.0.2 i moram li kupiti 1 TB SSD?",
    answer:
      "Za puni arhivski čvor preporuka je 1 TB SSD. Ako na rabljenom laptopu već imaš manji SSD (256–500 GB), u Bitcoin Coreu možeš uključiti Pruned način rada: čvor i dalje kriptografski verificira svaki blok i svaku transakciju od 2009. godine, ali na disku zadržava samo zadnjih nekoliko gigabajta blokova.",
    pictogramTopic: "hard-drive",
  },
]
