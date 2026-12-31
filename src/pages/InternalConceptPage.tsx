import {
  Award,
  CalendarDays,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Hammer,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  QrCode,
  Send,
  ShieldCheck,
  Target,
  Users,
  Video,
  Zap,
} from "lucide-react"
import { useMemo, useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { TelegramIcon } from "@/components/Icons"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { Section } from "@/components/Section"
import { Badge } from "@/components/ui/badge"
import { regionalMapCountries } from "@/data/regionalMapPaths"
import { COMMUNITY_URL } from "@/data/site"
import { usePageMeta } from "@/lib/usePageMeta"
import { cn } from "@/lib/utils"

type TabId = "akademija" | "profil" | "gamifikacija" | "radar" | "trokut"
type AcademyFilter = "signal" | "v4v" | "video" | "bounty"
type MemberKey = "pavao" | "toni" | "marko"
type LocationMode = "hidden" | "city" | "beacon"
type PayMode = "webln" | "prism"

type SplitRecipient = {
  handle: string
  ln: string
  pct: number
}

type CourseItem = {
  id: string
  title: string
  format: string
  kind: "video" | "course" | "animation"
  duration: string
  isVideo: boolean
  summary: string
  signalScore: number
  votes: number
  sats: number
  splits: SplitRecipient[]
}

type ZapTarget = {
  type: "course" | "member"
  id: string
  title: string
  splits: SplitRecipient[]
}

const BITCOIN_ICON_PATH =
  "M46.11 27.44c.63-4.26-2.61-6.55-7.04-8.07l1.44-5.77-3.51-.88-1.4 5.62c-.92-.23-1.87-.45-2.82-.67l1.41-5.66-3.51-.87-1.44 5.77c-.76-.17-1.51-.35-2.24-.53v-.02l-4.85-1.21-.94 3.76s2.61.6 2.55.63c1.42.36 1.68 1.3 1.64 2.04l-1.64 6.59c.1.02.23.06.37.12l-.37-.09-2.3 9.23c-.17.43-.62 1.08-1.62.83.04.05-2.56-.64-2.56-.64l-1.75 4.03 4.58 1.14c.85.21 1.69.44 2.51.65l-1.45 5.84 3.51.87 1.44-5.77c.96.26 1.89.5 2.8.73l-1.43 5.74 3.51.88 1.45-5.83c5.99 1.13 10.49.68 12.39-4.74 1.53-4.37-.08-6.89-3.23-8.53 2.3-.53 4.03-2.04 4.49-5.16Zm-8.04 11.27c-1.09 4.37-8.44 2.01-10.82 1.41l1.93-7.74c2.38.6 10.02 1.77 8.89 6.33Zm1.09-11.33c-.99 3.97-7.11 1.95-9.09 1.46l1.75-7.02c1.98.49 8.38 1.42 7.34 5.56Z"

function OfficialBitcoinLogo({ className }: { className?: string }) {
  return (
    <svg
      aria-label="Bitcoin"
      className={cn("shrink-0", className)}
      role="img"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" fill="#f7931a" r="32" />
      <path d={BITCOIN_ICON_PATH} fill="#fff" />
    </svg>
  )
}

function QrSvg({ className }: { className?: string }) {
  return (
    <svg
      aria-label="Lightning QR kod"
      className={cn("rounded-xl bg-white p-1.5", className)}
      role="img"
      viewBox="0 0 100 100"
    >
      <rect
        fill="none"
        height="24"
        stroke="#19130f"
        strokeWidth="4"
        width="24"
        x="6"
        y="6"
      />
      <rect fill="#19130f" height="10" width="10" x="13" y="13" />
      <rect
        fill="none"
        height="24"
        stroke="#19130f"
        strokeWidth="4"
        width="24"
        x="70"
        y="6"
      />
      <rect fill="#19130f" height="10" width="10" x="77" y="13" />
      <rect
        fill="none"
        height="24"
        stroke="#19130f"
        strokeWidth="4"
        width="24"
        x="6"
        y="70"
      />
      <rect fill="#19130f" height="10" width="10" x="13" y="77" />
      <rect fill="#19130f" height="8" width="8" x="40" y="10" />
      <rect fill="#19130f" height="8" width="8" x="52" y="18" />
      <rect fill="#19130f" height="10" width="10" x="10" y="42" />
      <rect fill="#19130f" height="8" width="12" x="68" y="44" />
      <rect fill="#19130f" height="10" width="10" x="44" y="68" />
      <rect fill="#19130f" height="12" width="12" x="64" y="66" />
      <rect fill="#19130f" height="10" width="10" x="82" y="80" />
      <g transform="translate(36 36) scale(0.4375)">
        <circle cx="32" cy="32" fill="#f7931a" r="32" />
        <path d={BITCOIN_ICON_PATH} fill="#fff" />
      </g>
    </svg>
  )
}

const initialCourses: CourseItem[] = [
  {
    id: "budzet-split",
    title: "Kako voditi osobni budžet, razduživati se i davati",
    format: "Video tečaj · YouTube playlista",
    kind: "video",
    duration: "8 lekcija · 2h 15m",
    isVideo: true,
    summary:
      "Praktični sustav osobnih financija na Bitcoin standardu: od izlaska iz duga do dugoročne štednje i darežljivosti.",
    signalScore: 94,
    votes: 42,
    sats: 48300,
    splits: [
      { handle: "@pavao", ln: "pavao@dvadesetjedan.com", pct: 50 },
      { handle: "@suautor_zajednice", ln: "suautor@getalby.com", pct: 50 },
    ],
  },
  {
    id: "bitcoin-core",
    title: "Bitcoin Core u self-custodyju: Vlastiti čvor i privatnost",
    format: "Tehnički tečaj · Tekst + Video + CLI",
    kind: "course",
    duration: "6 modula · Praksa",
    isVideo: true,
    summary:
      "Korak-po-korak vodič za pokretanje vlastitog Bitcoin Core čvora, provjeru potpisa i povezivanje novčanika bez curenja privatnosti.",
    signalScore: 91,
    votes: 38,
    sats: 36900,
    splits: [{ handle: "@pavao", ln: "pavao@dvadesetjedan.com", pct: 100 }],
  },
  {
    id: "utxo-anim",
    title: "Kako funkcioniraju UTXO-i, konsolidacija i naknade u mempoolu",
    format: "Interaktivna animacija",
    kind: "animation",
    duration: "7 min · Vizualno",
    isVideo: false,
    summary:
      "Vizualno objašnjenje zašto 10 malih uplata nije isto što i jedan UTXO te kako izbjeći skupe naknade u budućnosti.",
    signalScore: 86,
    votes: 29,
    sats: 19400,
    splits: [{ handle: "@marko_node", ln: "marko@coinos.io", pct: 100 }],
  },
  {
    id: "bitchamler-serijal",
    title: "Od otpada do Bitcoina: Terenska edukacija i praksa",
    format: "Video serijal · 12 epizoda",
    kind: "video",
    duration: "12 epizoda · Teren",
    isVideo: true,
    summary:
      "Čišćenje rijeka, pretvaranje starog željeza u bitcoin i praktični primjeri plaćanja Lightningom na terenu.",
    signalScore: 83,
    votes: 31,
    sats: 54200,
    splits: [{ handle: "@toni_bitchamler", ln: "bitchamler@coinos.io", pct: 100 }],
  },
]

const initialBounties = [
  {
    id: "bounty-sparrow",
    title: "Traži se: Vodič za Sparrow Wallet + Multisig na hrvatskom jeziku",
    desc: "Kompletan video i pisani priručnik (2-of-3 multisig s različitim hardverskim novčanicima i testnim oporavkom).",
    fundSats: 125000,
    backers: 14,
    format: "Video + Tekst · Napredna razina",
  },
  {
    id: "bounty-nodes",
    title:
      "Traži se: Usporedba kućnih čvorova (Umbrel vs. Start9 vs. čisti Linux)",
    desc: "Objektivna tehnička analiza potrošnje, sigurnosti, nadogradnji i Tor/Tailscale pristupa.",
    fundSats: 64000,
    backers: 9,
    format: "Tekst + Tablica · Srednja razina",
  },
]

type MemberProfile = {
  initials: string
  name: string
  handle: string
  nip05: string
  role: string
  city: string
  followers: number
  ln: string
  bio: string
  projects: string[]
  contacts: string[]
  pol: number
  poc: number
  pop: number
  badges: string[]
  works: { title: string; split: string }[]
}

const membersData: Record<MemberKey, MemberProfile> = {
  pavao: {
    initials: "PV",
    name: "Pavao",
    handle: "@pavao",
    nip05: "pavao@dvadesetjedan.com",
    role: "Čuvar Signala · Blok 19/21",
    city: "Zagreb (Matični grad)",
    followers: 34,
    ln: "pavao@dvadesetjedan.com",
    bio: "Graditelj i edukator u DvadesetJedan zajednici. Fokus na Bitcoin Core, suvereni self-custody, osobni budžet i dugoročno obrazovanje.",
    projects: [
      "DvadesetJedan Web & Akademija",
      "Tečaj: Bitcoin Core Self-Custody",
      "Serijal osobnog budžetiranja",
    ],
    contacts: [
      "Telegram: @pavao_21 (Članovi)",
      "Nostr: npub1pavao...21",
      "GitHub: github.com/pavao",
      "YouTube: @dvadesetjedan",
    ],
    pol: 1900,
    poc: 2450,
    pop: 7,
    badges: [
      "Pionir Akademije",
      "Autor Tečaja",
      "Zagreb Meetup Pečat x4",
      "Lightning Graditelj",
    ],
    works: [
      {
        title: "Bitcoin Core u self-custodyju",
        split: "100% Samostalni autor",
      },
      {
        title: "Kako voditi osobni budžet, razduživati se i davati",
        split: "50% Koautor (@suautor_zajednice 50%)",
      },
    ],
  },
  toni: {
    initials: "TB",
    name: "Toni (BitChamler)",
    handle: "@toni_bitchamler",
    nip05: "toni@dvadesetjedan.com",
    role: "Graditelj na terenu · Blok 16/21",
    city: "Srbija (Matični grad)",
    followers: 28,
    ln: "bitchamler@coinos.io",
    bio: "Spajamo ekologiju, čišćenje rijeka i Bitcoin edukaciju. Snimamo serijal Od otpada do Bitcoina i audio priče.",
    projects: [
      "BitChamler YouTube & Ekologija",
      "Audio knjige i edukativni isječci",
      "Geyser crowdfunding inicijativa",
    ],
    contacts: [
      "YouTube: @bitchamler",
      "Nostr: npub197dv...mk00",
      "Geyser: geyser.fund/project/bitchamler",
    ],
    pol: 1600,
    poc: 1980,
    pop: 5,
    badges: [
      "Terenski Signal",
      "Video Edukator",
      "Beograd Meetup Pečat x3",
    ],
    works: [
      {
        title: "Od otpada do Bitcoina: Terenska edukacija",
        split: "100% Samostalni autor",
      },
    ],
  },
  marko: {
    initials: "MN",
    name: "Marko",
    handle: "@marko_node",
    nip05: "marko@dvadesetjedan.com",
    role: "Tehnički mentor · Blok 17/21",
    city: "Split (Matični grad)",
    followers: 19,
    ln: "marko@coinos.io",
    bio: "Pomažem članovima oko kućnih čvorova, UTXO menadžmenta i vizualnih objašnjenja Bitcoin protokola.",
    projects: ["Vizualne animacije mempoola", "Split Bitcoin kava"],
    contacts: ["Telegram: @marko_node", "Forum: @marko_node"],
    pol: 1700,
    poc: 1120,
    pop: 4,
    badges: [
      "Majstor Animacije",
      "Forum Rješavač x11",
      "Split Meetup Pečat x4",
    ],
    works: [
      {
        title: "Kako funkcioniraju UTXO-i i naknade u mempoolu",
        split: "100% Samostalni autor",
      },
    ],
  },
}

const blockNames = [
  "Što je novac",
  "Zašto Bitcoin",
  "Nije crypto",
  "21 milijun",
  "Privatni ključ",
  "Seed phrase",
  "Self-custody",
  "Prepoznaj scam",
  "Hardware wallet",
  "Lightning",
  "UTXO osnove",
  "Mempool i naknade",
  "Backup test",
  "Bitcoin Core čvor",
  "Provjera potpisa",
  "Coin Control",
  "Multisig 2-of-3",
  "Nasljeđivanje",
  "Privatnost P2P",
  "Nostr & Web",
  "Čuvar Signala",
]

const epochWeeks = [
  { label: "T1", score: 65 },
  { label: "T2", score: 85 },
  { label: "T3", score: 50 },
  { label: "T4", score: 92 },
  { label: "T5", score: 78 },
  { label: "T6", score: 100 },
  { label: "T7", score: 84 },
  { label: "T8", score: 96 },
]

const radarPins = [
  { slug: "ljubljana", name: "Ljubljana", count: 5, x: 165.7, y: 127 },
  { slug: "zagreb", name: "Zagreb", count: 14, x: 229.4, y: 139.6 },
  { slug: "rijeka", name: "Rijeka", count: 4, x: 163, y: 165.1 },
  { slug: "split", name: "Split", count: 7, x: 249.2, y: 260 },
  { slug: "sarajevo", name: "Sarajevo", count: 6, x: 334.3, y: 241.9 },
  { slug: "novi-sad", name: "Novi Sad", count: 8, x: 395.6, y: 168.2 },
  { slug: "beograd", name: "Beograd", count: 16, x: 422.1, y: 193.3 },
  { slug: "podgorica", name: "Podgorica", count: 3, x: 370.8, y: 316.3 },
]

const nearbyByMode: Record<
  LocationMode,
  { handle: string; city: string; status: string }[]
> = {
  hidden: [],
  city: [
    {
      handle: "@pavao",
      city: "Zagreb",
      status: "Matični grad · Aktivan na tečaju Bitcoin Core",
    },
    {
      handle: "@ana_lightning",
      city: "Zagreb",
      status: "Matični grad · Dolazi na Zagrebačku Bitcoin Kavu",
    },
    {
      handle: "@luka_hodl",
      city: "Zagreb",
      status: "Matični grad · Član 2 godine",
    },
  ],
  beacon: [
    {
      handle: "@ti (Putni Beacon 48h)",
      city: "Beograd",
      status: "Otvoren za Bitcoin kavu za vikend",
    },
    {
      handle: "@toni_bitchamler",
      city: "Beograd",
      status: "Matični grad · Snima novu epizodu",
    },
    {
      handle: "@milica_21",
      city: "Beograd",
      status: "Matični grad · Organizatorica meetupa",
    },
  ],
}

const initialEvents = [
  {
    id: "zg-kava",
    day: "18",
    month: "PRO",
    title: "Zagreb Bitcoin Kava & Core Radionica",
    time: "Petak · 18:30",
    city: "Zagreb",
    rsvpCount: 19,
    going: true,
    friends: ["@pavao", "@ana_lightning"],
  },
  {
    id: "bg-meetup",
    day: "22",
    month: "PRO",
    title: "Beograd Bitcoin Meetup #29",
    time: "Utorak · 19:00",
    city: "Beograd",
    rsvpCount: 31,
    going: false,
    friends: ["@toni_bitchamler"],
  },
  {
    id: "st-pivo",
    day: "26",
    month: "PRO",
    title: "Split: Uvod u Self-Custody za početnike",
    time: "Subota · 17:00",
    city: "Split",
    rsvpCount: 11,
    going: false,
    friends: ["@marko_node"],
  },
]

const roadmapPhases = [
  {
    num: "01",
    title: "Identitet, Profili & Discourse SSO",
    text: "Migracija na Cloudflare Pages + D1 bazu, Telegram prijava s provjerom članstva, javni profili po zadanom i forum s jednim klikom.",
  },
  {
    num: "02",
    title: "Akademija 21 & V4V Split",
    text: "Hub za video playliste, tekst i animacije, višeautorski Lightning split bez skrbništva, samostalni udio za Fond 21 i Bounty ploča.",
  },
  {
    num: "03",
    title: "Gamifikacija 21 Blok",
    text: "Interaktivni lanac blokova s provjerom prakse, 3 stupa reputacije (PoL, PoC, PoP), tjedni epohalni niz i Misije zajednice.",
  },
  {
    num: "04",
    title: "Kalendar, PoP Pečati & Radar",
    text: "Osobni RSVP i .ics feed, rotirajući QR kodovi na meetupima uživo te 3-stupanjski Privacy-First radar blizine.",
  },
]

const brainstormingQuestions = [
  "Tko smije potvrditi i otključati isplatu Bounty nagrade kad član izradi traženi vodič (glasanje donatora ili vijeće graditelja)?",
  "Koji prag reputacije daje pravo izravne objave u Akademiji 21 bez čekanja na kratki peer-review na forumu (npr. 14/21 blokova)?",
  "Kako najprirodnije usmjeravati duža tehnička pitanja iz Telegram chata na Discourse teme da znanje ostane trajno pretraživo?",
  "Kako ćemo upravljati Zajedničkim fondom 21 (npr. 2-of-3 multisig skrbnika zajednice uz javni mjesečni pregled troškova)?",
]

const tabItems: { id: TabId; label: string; icon: typeof GraduationCap }[] = [
  { id: "akademija", label: "1. Akademija 21 & V4V", icon: GraduationCap },
  { id: "profil", label: "2. Profil Člana", icon: Users },
  { id: "gamifikacija", label: "3. Moj 21 & Gamifikacija", icon: Hammer },
  { id: "radar", label: "4. Kalendar & Radar Blizine", icon: MapPin },
  { id: "trokut", label: "5. Telegram ↔ Web ↔ Discourse", icon: Layers },
]

export function InternalConceptPage() {
  usePageMeta(
    "Interni koncept 2.0 | DvadesetJedan",
    "Interni interaktivni prototip DvadesetJedan 2.0 za raspravu zajednice.",
    { noindex: true, nofollow: true },
  )

  const [activeTab, setActiveTab] = useState<TabId>("akademija")
  const [academyFilter, setAcademyFilter] = useState<AcademyFilter>("signal")
  const [courses, setCourses] = useState<CourseItem[]>(initialCourses)
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({})
  const [bounties, setBounties] = useState(initialBounties)
  const [focusedCourseTitle, setFocusedCourseTitle] = useState(
    initialCourses[0].title,
  )

  const [activeMember, setActiveMember] = useState<MemberKey>("pavao")
  const [visibilityMap, setVisibilityMap] = useState<
    Record<MemberKey, boolean>
  >({
    pavao: true,
    toni: true,
    marko: true,
  })
  const [followingMap, setFollowingMap] = useState<Record<MemberKey, boolean>>({
    pavao: false,
    toni: false,
    marko: false,
  })

  const [minedCount, setMinedCount] = useState(13)
  const [block14Solved, setBlock14Solved] = useState(false)
  const [quizFeedback, setQuizFeedback] = useState<{
    ok: boolean
    text: string
  } | null>(null)

  const [locMode, setLocMode] = useState<LocationMode>("city")
  const [eventsList, setEventsList] = useState(initialEvents)

  const [ssoSimulated, setSsoSimulated] = useState(false)

  const [zapTarget, setZapTarget] = useState<ZapTarget | null>(null)
  const [zapAmount, setZapAmount] = useState(2100)
  const [payMode, setPayMode] = useState<PayMode>("webln")
  const [fundPct, setFundPct] = useState(0)

  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const visibleCourses = useMemo(() => {
    const list = [...courses]
    if (academyFilter === "video") {
      return list.filter((item) => item.isVideo)
    }
    if (academyFilter === "v4v") {
      return list.sort((a, b) => b.sats - a.sats)
    }
    return list.sort((a, b) => b.signalScore - a.signalScore)
  }, [academyFilter, courses])

  const splitBreakdown = useMemo(() => {
    if (!zapTarget) return []
    const total = Math.max(21, zapAmount || 2100)
    const fundShare = fundPct > 0 ? Math.round((total * fundPct) / 100) : 0
    const authorsPool = total - fundShare
    let allocated = 0
    const rows = zapTarget.splits.map((split, index) => {
      const share =
        index === zapTarget.splits.length - 1
          ? authorsPool - allocated
          : Math.floor((authorsPool * split.pct) / 100)
      allocated += share
      const effectivePct = ((split.pct * (100 - fundPct)) / 100).toFixed(
        fundPct % 2 === 0 ? 0 : 1,
      )
      return {
        label: split.handle,
        ln: split.ln,
        pct: Number(effectivePct),
        sats: share,
        color: index === 0 ? "#f7931a" : "#2a7e78",
      }
    })
    if (fundShare > 0) {
      rows.push({
        label: "Zajednički fond 21",
        ln: "fond@dvadesetjedan.com",
        pct: fundPct,
        sats: fundShare,
        color: "#d7ad6c",
      })
    }
    return rows
  }, [fundPct, zapAmount, zapTarget])

  const member = membersData[activeMember]
  const memberFollowers =
    member.followers + (followingMap[activeMember] ? 1 : 0)
  const progressPct = Math.round((minedCount / 21) * 100)
  const activeTabNumber =
    tabItems.findIndex((item) => item.id === activeTab) + 1

  const handleToggleVote = (courseId: string) => {
    const wasVoted = Boolean(votedIds[courseId])
    setVotedIds((prev) => ({ ...prev, [courseId]: !wasVoted }))
    setCourses((prev) =>
      prev.map((course) =>
        course.id === courseId
          ? {
              ...course,
              votes: course.votes + (wasVoted ? -1 : 1),
              signalScore: course.signalScore + (wasVoted ? -2 : 2),
            }
          : course,
      ),
    )
  }

  const handleConfirmZap = () => {
    if (!zapTarget) return
    const total = Math.max(21, zapAmount || 2100)
    if (zapTarget.type === "course") {
      setCourses((prev) =>
        prev.map((course) =>
          course.id === zapTarget.id
            ? {
                ...course,
                sats: course.sats + total,
                signalScore: course.signalScore + 1,
              }
            : course,
        ),
      )
    }
    setZapTarget(null)
    const fundNote =
      fundPct > 0 ? ` · uključeno ${fundPct}% za Zajednički fond 21` : ""
    setToastMsg(
      `Simulirano: Poslano ${total.toLocaleString("hr-HR")} sats izravno autorima (${payMode === "webln" ? "WebLN Split" : "Prism QR"}${fundNote}).`,
    )
  }

  const handleFundBounty = (bountyId: string, title: string) => {
    setBounties((prev) =>
      prev.map((item) =>
        item.id === bountyId
          ? {
              ...item,
              fundSats: item.fundSats + 2100,
              backers: item.backers + 1,
            }
          : item,
      ),
    )
    setToastMsg(
      `Simulirano: dodano 2.100 sats u zajednički Bounty fond za "${title}".`,
    )
  }

  const handleToggleRsvp = (eventId: string) => {
    setEventsList((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              going: !ev.going,
              rsvpCount: ev.rsvpCount + (ev.going ? -1 : 1),
            }
          : ev,
      ),
    )
  }

  const radarFocusSlug =
    locMode === "city" ? "zagreb" : locMode === "beacon" ? "beograd" : null

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        {/* IDENTIČNI PAGEHERO OKVIR KAO /pocni-ovdje/ I /iz-zajednice/ */}
        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Koncept 2.0
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                  <Lock className="size-3 text-primary-strong" />
                  noindex
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <OfficialBitcoinLogo className="size-10" />
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-numeric">
                    {minedCount}/21 blokova
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Demo sesija · @ti ({progressPct}%)
                  </p>
                </div>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-3.5 text-xs">
                <div>
                  <div className="font-mono font-semibold text-foreground tabular-numeric">
                    {block14Solved ? "1.400" : "1.300"}
                  </div>
                  <div className="text-muted-foreground">PoL</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-foreground tabular-numeric">
                    840
                  </div>
                  <div className="text-muted-foreground">PoC</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-foreground tabular-numeric">
                    4
                  </div>
                  <div className="text-muted-foreground">PoP</div>
                </div>
              </div>
            </div>
          }
          eyebrow="Interni koncept 2.0"
          intro="Interaktivni prijedlog za sljedeću fazu DvadesetJedan: javni profili članova, Akademija 21 s koautorskim Lightning splitovima, gamifikacija kroz 21 Blok, Discourse forum povezan Telegramom i Privacy-First radar susreta uživo."
          title="Živa mreža signala."
        />

        {/* TOAST OBAVIJEST */}
        {toastMsg ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] bg-primary/8 px-5 py-3.5 text-sm text-foreground shadow-[var(--shadow-border)]">
            <div className="flex items-center gap-2.5">
              <Zap className="size-4 shrink-0 text-primary-strong" />
              <span className="font-medium">{toastMsg}</span>
            </div>
            <button
              className="inline-flex min-h-9 items-center rounded-full bg-card px-3.5 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:bg-background"
              onClick={() => setToastMsg(null)}
              type="button"
            >
              Zatvori
            </button>
          </div>
        ) : null}

        {/* OKVIR NAVIGACIJE PROTOTIPA (identičan filter baru na /iz-zajednice/) */}
        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              aria-label="Ekrani interaktivnog prototipa"
              className="flex flex-wrap gap-2"
              role="tablist"
            >
              {tabItems.map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    aria-selected={active}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                        : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground hover:shadow-[var(--shadow-border-hover)]",
                    )}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    role="tab"
                    type="button"
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-xs font-medium text-muted-foreground tabular-nums">
              Ekran {activeTabNumber} od {tabItems.length}
            </p>
          </div>
        </section>

        {/* EKRAN 1: AKADEMIJA 21 & V4V */}
        {activeTab === "akademija" ? (
          <section className="mt-8 space-y-6">
            <div className="rounded-[1.5rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  aria-label="Filteri Akademije 21"
                  className="flex flex-wrap gap-2"
                  role="group"
                >
                  {(
                    [
                      { id: "signal", label: "Aktualni Signal", icon: Flame },
                      { id: "v4v", label: "Najviše podržano (V4V)", icon: Zap },
                      { id: "video", label: "Video tečajevi", icon: Video },
                      {
                        id: "bounty",
                        label: "Traženi materijali (Bounty)",
                        icon: Target,
                      },
                    ] as const
                  ).map((filter) => {
                    const Icon = filter.icon
                    const active = academyFilter === filter.id
                    return (
                      <button
                        aria-pressed={active}
                        className={cn(
                          "inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                          active
                            ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                            : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground hover:shadow-[var(--shadow-border-hover)]",
                        )}
                        key={filter.id}
                        onClick={() => setAcademyFilter(filter.id)}
                        type="button"
                      >
                        <Icon className="size-3.5" />
                        <span>{filter.label}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs font-medium text-muted-foreground tabular-nums">
                  {academyFilter === "bounty"
                    ? `Bounty misija: ${bounties.length}`
                    : `Prikazano ${visibleCourses.length} od ${courses.length}`}
                </p>
              </div>
            </div>

            {academyFilter === "bounty" ? (
              <div className="grid gap-5 md:grid-cols-2">
                {bounties.map((bounty) => (
                  <article
                    className="flex h-full flex-col justify-between rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6"
                    key={bounty.id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="outline">Bounty Misija</Badge>
                        <Badge variant="secondary">
                          {bounty.fundSats.toLocaleString("hr-HR")} sats fond
                        </Badge>
                      </div>
                      <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                        {bounty.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {bounty.desc}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>{bounty.format}</span>
                        <span className="font-mono font-medium text-foreground">
                          {bounty.backers} članova sufinancira
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <button
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
                        onClick={() =>
                          handleFundBounty(bounty.id, bounty.title)
                        }
                        type="button"
                      >
                        <Zap className="size-3.5" />
                        +2.100 sats u fond
                      </button>
                      <button
                        className="inline-flex min-h-10 items-center rounded-full bg-background/85 px-4 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
                        onClick={() =>
                          setToastMsg(
                            "Prijava za izradu Bounty vodiča zabilježena (otvara nacrt teme na Discourse forumu).",
                          )
                        }
                        type="button"
                      >
                        Preuzmi izradu
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {visibleCourses.map((course) => {
                  const isSplit = course.splits.length > 1
                  const voted = Boolean(votedIds[course.id])
                  return (
                    <article
                      className="flex h-full flex-col justify-between rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] sm:px-6"
                      key={course.id}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{course.format}</Badge>
                            <Badge variant="secondary">{course.duration}</Badge>
                          </div>
                          <span className="rounded-full bg-primary/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary-strong tabular-numeric">
                            Signal {course.signalScore}
                          </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                          <button
                            className="text-left hover:text-primary-strong"
                            onClick={() => {
                              setFocusedCourseTitle(course.title)
                              setToastMsg(
                                `Prebačena Discourse rasprava na: ${course.title}`,
                              )
                            }}
                            type="button"
                          >
                            {course.title}
                          </button>
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                          {course.summary}
                        </p>

                        {isSplit ? (
                          <div className="mt-4 space-y-2 rounded-[1.125rem] bg-primary/8 p-3.5 shadow-[var(--shadow-border)]">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-foreground">
                              <span className="inline-flex items-center gap-2">
                                <OfficialBitcoinLogo className="size-4" />
                                Koautorski V4V Split
                              </span>
                              <span className="font-mono text-muted-foreground">
                                @pavao 50% · @suautor_zajednice 50%
                              </span>
                            </div>
                            <div className="flex h-2 w-full overflow-hidden rounded-full">
                              <div className="w-1/2 bg-[#f7931a]" />
                              <div className="w-1/2 bg-[#2a7e78]" />
                            </div>
                          </div>
                        ) : (
                          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-background/85 px-3 py-1 text-xs text-muted-foreground shadow-[var(--shadow-border)]">
                            <OfficialBitcoinLogo className="size-4" />
                            <span>
                              Autor: {course.splits[0].handle} (100%)
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-border/60 pt-4 text-xs">
                        <div className="flex items-center gap-2.5">
                          <button
                            className={cn(
                              "inline-flex min-h-9 items-center rounded-full px-3.5 py-1.5 font-medium transition-colors",
                              voted
                                ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                                : "bg-background/85 text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]",
                            )}
                            onClick={() => handleToggleVote(course.id)}
                            type="button"
                          >
                            ▲ Provjereno ({course.votes})
                          </button>
                          <span className="font-mono font-medium text-muted-foreground tabular-numeric">
                            {course.sats.toLocaleString("hr-HR")} sats
                          </span>
                        </div>

                        <button
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-1.5 font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
                          onClick={() => {
                            setZapTarget({
                              type: "course",
                              id: course.id,
                              title: course.title,
                              splits: course.splits,
                            })
                            setZapAmount(2100)
                          }}
                          type="button"
                        >
                          <Zap className="size-3.5" />
                          <span>
                            {isSplit ? "Podrži (50/50 Split)" : "Tip autora"}
                          </span>
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* UGRAĐENA DISCOURSE RASPRAVA */}
            <div className="rounded-[1.5rem] bg-card p-6 shadow-[var(--shadow-border)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    <MessageSquare className="size-3.5" />
                    forum.dvadesetjedan.com · Discourse rasprava
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-foreground">
                    Rasprava uz tečaj: {focusedCourseTitle}
                  </h3>
                </div>
                <Badge variant="outline">14 komentara · SSO povezano</Badge>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.25rem] bg-background/80 p-4 shadow-[var(--shadow-border)]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      @marko_node · Blok 17/21
                    </span>
                    <span className="text-muted-foreground">prije 2 dana</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                    Lekcija 4 o odvajanju rezerve za hitne slučajeve prije prvog
                    većeg DCA ulaza spasila me od prisilne prodaje prošle
                    jeseni. Predlažem dodati PDF tablicu budžeta u opis!
                  </p>
                </div>

                <div className="rounded-[1.25rem] bg-background/80 p-4 shadow-[var(--shadow-border)]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      @pavao · Koautor
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-strong">
                      <CheckCircle2 className="size-3.5" />
                      Rješenje označeno
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                    Odličan prijedlog! Upravo smo dodali otvorenu
                    predložak-tablicu u 4. lekciju i označili verziju za ispis
                    bez makronaredbi.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* EKRAN 2: PROFIL ČLANA */}
        {activeTab === "profil" ? (
          <section className="mt-8 space-y-6">
            <div className="rounded-[1.5rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {(["pavao", "toni", "marko"] as const).map((key) => {
                    const active = activeMember === key
                    const label =
                      key === "pavao"
                        ? "@pavao"
                        : key === "toni"
                          ? "@toni_bitchamler"
                          : "@marko_node"
                    return (
                      <button
                        className={cn(
                          "inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                          active
                            ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                            : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground hover:shadow-[var(--shadow-border-hover)]",
                        )}
                        key={key}
                        onClick={() => setActiveMember(key)}
                        type="button"
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  /clanovi/{member.handle}
                </p>
              </div>
            </div>

            <div className="rounded-[1.75rem] bg-card p-6 shadow-[var(--shadow-border)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-6">
                <div className="flex items-center gap-4">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/14 font-semibold text-xl text-primary-strong shadow-[var(--shadow-border)]">
                    {member.initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                        {member.name}
                      </h2>
                      <span className="font-mono text-xs text-muted-foreground">
                        {member.handle}
                      </span>
                      <Badge variant="outline">NIP-05: {member.nip05}</Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <OfficialBitcoinLogo className="size-4" />
                      <span>
                        {member.role} · {member.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    className="inline-flex min-h-10 items-center rounded-full bg-background/85 px-4 py-1.5 font-medium text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
                    onClick={() => {
                      const next = !visibilityMap[activeMember]
                      setVisibilityMap((prev) => ({
                        ...prev,
                        [activeMember]: next,
                      }))
                      setToastMsg(
                        next
                          ? `Profil ${member.handle} je javan po zadanom (kontakti i lokacija i dalje su opt-in).`
                          : `Profil ${member.handle} je privremeno sužen samo na prijavljene članove.`,
                      )
                    }}
                    type="button"
                  >
                    {visibilityMap[activeMember]
                      ? "🌐 Javni profil (Zadano)"
                      : "🔒 Samo za članove"}
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center rounded-full bg-background/85 px-4 py-1.5 font-medium text-foreground shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]"
                    onClick={() =>
                      setFollowingMap((prev) => ({
                        ...prev,
                        [activeMember]: !prev[activeMember],
                      }))
                    }
                    type="button"
                  >
                    {followingMap[activeMember]
                      ? `Pratiš (${memberFollowers})`
                      : `+ Prati člana (${memberFollowers})`}
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-1.5 font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
                    onClick={() => {
                      setZapTarget({
                        type: "member",
                        id: activeMember,
                        title: `Izravni Tip za člana ${member.handle}`,
                        splits: [
                          { handle: member.handle, ln: member.ln, pct: 100 },
                        ],
                      })
                      setZapAmount(2100)
                    }}
                    type="button"
                  >
                    <Zap className="size-3.5" />
                    Izravni Tip ({member.handle})
                  </button>
                </div>
              </div>

              <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
                {member.bio}
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Čime se bavim &amp; Projekti
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-foreground">
                    {member.projects.map((proj) => (
                      <li className="flex items-start gap-2.5" key={proj}>
                        <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                        <span>{proj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Opt-in Kontakti
                  </p>
                  <ul className="mt-3 space-y-2 font-mono text-xs text-muted-foreground">
                    {member.contacts.map((contact) => (
                      <li key={contact}>{contact}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                      Izravna V4V Podrška
                    </p>
                    <QrCode className="size-4 text-primary-strong" />
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <QrSvg className="size-16 shrink-0 shadow-[var(--shadow-border)]" />
                    <div className="min-w-0 space-y-1 text-xs">
                      <div className="truncate font-mono font-semibold text-foreground">
                        {member.ln}
                      </div>
                      <div className="text-muted-foreground">
                        Skeniraj Lightning novčanikom — 0% posrednika.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.3fr]">
                <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-[0.18em] text-primary-strong">
                      Reputacija &amp; Značke
                    </span>
                    <span className="font-mono font-semibold text-foreground">
                      PoL {member.pol} · PoC {member.poc} · PoP {member.pop}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {member.badges.map((badge) => (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 text-xs font-medium text-primary-strong"
                        key={badge}
                      >
                        <Award className="size-3.5" />
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    Autorizirani sadržaj na DvadesetJedan
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {member.works.map((work) => (
                      <div
                        className="flex flex-col justify-between gap-2 rounded-2xl bg-card p-3.5 text-xs shadow-[var(--shadow-border)]"
                        key={work.title}
                      >
                        <span className="font-semibold text-foreground">
                          {work.title}
                        </span>
                        <span className="w-fit rounded-full bg-foreground/6 px-2.5 py-0.5 text-muted-foreground">
                          {work.split}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* EKRAN 3: MOJ 21 & GAMIFIKACIJA */}
        {activeTab === "gamifikacija" ? (
          <section className="mt-8 space-y-6">
            <div className="rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
                    Lanac od 21 Bloka
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                    Evolucija postojećeg 21 koraka za smiren početak: napreduješ
                    rješavanjem stvarnih vježbi, doprinosom zajednici i dolaskom
                    na meetupe.
                  </p>
                </div>

                <div className="rounded-[1.25rem] bg-background/85 px-4 py-3 text-right shadow-[var(--shadow-border)]">
                  <div className="font-mono text-sm font-semibold text-foreground tabular-numeric">
                    Izrudareno: {minedCount} / 21 blokova ({progressPct}%)
                  </div>
                  <div className="mt-0.5 text-xs text-primary-strong">
                    Tjedni epohalni niz: 6 uzastopnih tjedana
                  </div>
                </div>
              </div>

              <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-7">
                {blockNames.map((name, index) => {
                  const num = index + 1
                  const done = num <= minedCount
                  const active = num === minedCount + 1
                  return (
                    <div
                      className={cn(
                        "rounded-[1.125rem] p-2.5 text-xs transition-all",
                        done &&
                          "bg-primary/12 text-foreground shadow-[var(--shadow-border)]",
                        active &&
                          "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]",
                        !done &&
                          !active &&
                          "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)]",
                      )}
                      key={name}
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span>Korak {String(num).padStart(2, "0")}</span>
                        {active ? (
                          <OfficialBitcoinLogo className="size-4" />
                        ) : (
                          <span>{done ? "✓" : "🔒"}</span>
                        )}
                      </div>
                      <div className="mt-1 truncate">{name}</div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 rounded-[1.25rem] bg-primary/8 p-5 shadow-[var(--shadow-border)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                    <OfficialBitcoinLogo className="size-4" />
                    Aktivni Blok 14 · Proof-of-Practice
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    Nagrada: +100 PoL · Otključava Blok 15
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold tracking-[-0.025em] text-foreground">
                  Bitcoin Core i vlastita verifikacija: Zašto nikad ne
                  prihvaćamo transakciju bez provjere?
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Odaberi točan razlog zašto pokretanje vlastitog Bitcoin Core
                  čvora štiti tvoj self-custody:
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      label:
                        "A) Čvor automatski rudari bitcoin i vraća naknade korisniku.",
                      correct: false,
                    },
                    {
                      label:
                        "B) Samostalno provjeravaš pravila konsenzusa i stanje svojih UTXO-a bez curenja adresa tuđim serverima.",
                      correct: true,
                    },
                    {
                      label:
                        "C) Čvor služi za brže dnevno trgovanje na mjenjačnicama.",
                      correct: false,
                    },
                  ].map((opt) => (
                    <button
                      className="rounded-2xl bg-card p-4 text-left text-xs leading-relaxed text-foreground shadow-[var(--shadow-border)] transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)]"
                      key={opt.label}
                      onClick={() => {
                        if (opt.correct) {
                          if (!block14Solved) {
                            setBlock14Solved(true)
                            setMinedCount(14)
                          }
                          setQuizFeedback({
                            ok: true,
                            text: "Točno! Blok 14 je izrudaren (+100 PoL). Blok 15 (Provjera potpisa) je sada otključan.",
                          })
                        } else {
                          setQuizFeedback({
                            ok: false,
                            text: "Nije točno — Bitcoin Core čvor ne služi rudarenju niti trgovanju, već neovisnoj verifikaciji pravila i vlastitih UTXO-a.",
                          })
                        }
                      }}
                      type="button"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {quizFeedback ? (
                  <div
                    className={cn(
                      "mt-3.5 text-xs font-semibold",
                      quizFeedback.ok
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-destructive",
                    )}
                  >
                    {quizFeedback.text}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-[1.5rem] bg-card p-6 shadow-[var(--shadow-border)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                    Tjedni Epohalni Niz &amp; 3 Stupa
                  </h3>
                  <Badge variant="outline">8 tjedana</Badge>
                </div>

                <div className="mt-4 rounded-2xl bg-background/80 p-4 shadow-[var(--shadow-border)]">
                  <div className="flex h-24 items-end gap-2">
                    {epochWeeks.map((week) => (
                      <div
                        className="flex flex-1 flex-col items-center gap-1.5"
                        key={week.label}
                      >
                        <div className="flex h-16 w-full items-end rounded-md bg-secondary/70 p-0.5">
                          <div
                            className="w-full rounded bg-primary"
                            style={{ height: `${week.score}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {week.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-background/80 p-3.5 shadow-[var(--shadow-border)]">
                    <div className="text-xs text-muted-foreground">
                      PoL · Učenje
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-primary-strong tabular-numeric">
                      {block14Solved ? "1.400" : "1.300"}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-background/80 p-3.5 shadow-[var(--shadow-border)]">
                    <div className="text-xs text-muted-foreground">
                      PoC · Doprinos
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-numeric">
                      840
                    </div>
                  </div>
                  <div className="rounded-2xl bg-background/80 p-3.5 shadow-[var(--shadow-border)]">
                    <div className="text-xs text-muted-foreground">
                      PoP · Uživo
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-numeric">
                      4
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] bg-card p-6 shadow-[var(--shadow-border)]">
                <h3 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                  Aktivne Misije Zajednice (Quests)
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Postojeće `needsShownotes` oznake i lokalni susreti postaju
                  mjerljiv doprinos zajednici.
                </p>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      title: "Napiši shownotes za Livestream 42",
                      desc: "Sažetak, vremenske oznake poglavlja i linkovi",
                      reward: "+210 PoC",
                    },
                    {
                      title: "Potvrdi dolazak na regionalni meetup",
                      desc: "Skeniraj rotirajući QR kod organizatora uživo",
                      reward: "+1 PoP pečat",
                    },
                    {
                      title: "Označi riješen tehnički odgovor na forumu",
                      desc: "Pomozi početniku oko prvog hardware wallet backupa",
                      reward: "+150 PoC",
                    },
                  ].map((quest) => (
                    <div
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background/80 p-4 text-xs shadow-[var(--shadow-border)]"
                      key={quest.title}
                    >
                      <div>
                        <div className="font-semibold text-foreground">
                          {quest.title}
                        </div>
                        <div className="mt-0.5 text-muted-foreground">
                          {quest.desc}
                        </div>
                      </div>
                      <span className="rounded-full bg-primary/12 px-3 py-1 font-mono font-semibold text-primary-strong">
                        {quest.reward}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* EKRAN 4: KALENDAR & RADAR BLIZINE (autentični tamni blok kao na naslovnici) */}
        {activeTab === "radar" ? (
          <section className="mt-8 rounded-[1.75rem] bg-[#17120e] px-6 py-8 text-[#fff8ef] shadow-soft sm:px-10">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#ffd35f]">
                Gdje se družimo · Privacy-First
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                Lokalni radar i moj meetup kalendar.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#dbc8b3]">
                OPSEC standard: nikada ne spremamo točnu GPS lokaciju doma. Sam
                biraš jedan od 3 suverena režima vidljivosti na razini grada.
              </p>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: "hidden",
                        title: "Skriveno (Zadano)",
                        sub: "0 podataka · Nevidljiv",
                      },
                      {
                        id: "city",
                        title: "Matični grad",
                        sub: "Zagreb · Samo za članove",
                      },
                      {
                        id: "beacon",
                        title: "Putni Beacon 48h",
                        sub: "Beograd · Otvoren za kavu",
                      },
                    ] as const
                  ).map((mode) => {
                    const active = locMode === mode.id
                    return (
                      <button
                        className={cn(
                          "rounded-2xl border p-3.5 text-left text-xs transition-colors",
                          active
                            ? "border-[#f7931a]/60 bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                            : "border-white/10 bg-white/5 text-[#fff8ef] hover:border-white/25",
                        )}
                        key={mode.id}
                        onClick={() => setLocMode(mode.id)}
                        type="button"
                      >
                        <div className="font-semibold">{mode.title}</div>
                        <div
                          className={cn(
                            "mt-0.5",
                            active ? "text-[#fffaf4]/85" : "text-[#c9b197]",
                          )}
                        >
                          {mode.sub}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#070707] p-2">
                  <svg
                    aria-label="Regionalna karta DvadesetJedan gradova i radara"
                    className="aspect-[1.35] w-full"
                    role="img"
                    viewBox="100 72 455 330"
                  >
                    <defs>
                      <radialGradient
                        cx="50%"
                        cy="54%"
                        id="concept-region-glow"
                        r="55%"
                      >
                        <stop
                          offset="0%"
                          stopColor="#f7931a"
                          stopOpacity="0.26"
                        />
                        <stop
                          offset="100%"
                          stopColor="#f7931a"
                          stopOpacity="0"
                        />
                      </radialGradient>
                    </defs>
                    <rect fill="#050505" height="500" width="620" x="0" y="0" />
                    <circle
                      cx="305"
                      cy="230"
                      fill="url(#concept-region-glow)"
                      r="235"
                    />

                    <g strokeLinejoin="round" strokeWidth="1.25">
                      {regionalMapCountries.map((country) => (
                        <path
                          d={country.d}
                          fill={country.focus ? "#1a1510" : "#0e0c0a"}
                          key={country.code}
                          stroke={country.focus ? "#f7931a" : "#2d2620"}
                          strokeOpacity={country.focus ? 0.36 : 0.85}
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                    </g>

                    {radarPins.map((pin) => {
                      const isFocused = radarFocusSlug === pin.slug
                      return (
                        <g key={pin.slug}>
                          {isFocused ? (
                            <>
                              <circle
                                cx={pin.x}
                                cy={pin.y}
                                fill="none"
                                r="28"
                                stroke="#f7931a"
                                strokeOpacity="0.35"
                                strokeWidth="1.5"
                              />
                              <circle
                                cx={pin.x}
                                cy={pin.y}
                                fill="#f7931a"
                                fillOpacity="0.16"
                                r="17"
                              />
                            </>
                          ) : null}
                          <circle
                            cx={pin.x}
                            cy={pin.y}
                            fill={isFocused ? "#f7931a" : "#2a7e78"}
                            r={isFocused ? 7.5 : 5}
                            stroke="#070707"
                            strokeWidth="1.5"
                          />
                          <text
                            fill={isFocused ? "#ffd7a6" : "#e5d5c3"}
                            fontSize="12"
                            fontWeight={isFocused ? "700" : "500"}
                            textAnchor="middle"
                            x={pin.x}
                            y={pin.y - 12}
                          >
                            {pin.name} ({pin.count})
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>

                <div className="space-y-2.5 text-xs">
                  {locMode === "hidden" ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-[#c9b197]">
                      Tvoja lokacija je skrivena (0 podataka na serveru).
                      Uključi Matični grad ili Putni Beacon ako želiš vidjeti
                      tko je u blizini.
                    </div>
                  ) : (
                    nearbyByMode[locMode].map((person) => (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-3.5"
                        key={person.handle}
                      >
                        <div>
                          <span className="font-semibold text-[#fff8ef]">
                            {person.handle}
                          </span>
                          <span className="text-[#c9b197]">
                            {" "}
                            · {person.city}
                          </span>
                          <div className="text-[#c9b197]">{person.status}</div>
                        </div>
                        <span className="rounded-full border border-[#f7931a]/35 bg-[#f7931a]/15 px-3 py-1 font-medium text-[#ffd7a6]">
                          Pratiš
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-[#211a14] p-5 sm:p-6 lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="size-4 text-[#ffd35f]" />
                      <h3 className="text-lg font-semibold text-[#fff8ef]">
                        Sljedeća druženja
                      </h3>
                    </div>
                    <p className="text-xs text-[#c9b197]">
                      Prati tko od poznanika dolazi uživo.
                    </p>
                  </div>
                  <button
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#fff8ef] hover:border-[#f7931a]/50"
                    onClick={() =>
                      setToastMsg(
                        "Personalizirani webcal://dvadesetjedan.com/u/@ti/calendar.ics spreman za Google/Apple Kalendar.",
                      )
                    }
                    type="button"
                  >
                    Pretplati (.ics)
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {eventsList.map((ev) => (
                    <div
                      className="rounded-2xl border border-[#f7931a]/25 bg-[#17120e] p-4 text-xs"
                      key={ev.id}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-[#f7931a]/30 bg-[#f7931a]/12 py-1.5 text-center">
                          <span className="font-mono text-base font-bold leading-none text-[#ffd35f]">
                            {ev.day}
                          </span>
                          <span className="mt-0.5 text-[10px] font-semibold text-[#fff8ef]">
                            {ev.month}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold text-[#fff8ef]">
                              {ev.title}
                            </div>
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[#fff8ef] tabular-numeric">
                              {ev.rsvpCount}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[#c9b197]">
                            {ev.time} · {ev.city}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                        <span className="text-[#c9b197]">
                          Dolaze: {ev.friends.join(", ")}
                          {ev.going ? ", @ti" : ""}
                        </span>
                        <button
                          className={cn(
                            "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                            ev.going
                              ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                              : "border border-white/15 bg-white/5 text-[#fff8ef] hover:border-[#f7931a]/50",
                          )}
                          onClick={() => handleToggleRsvp(ev.id)}
                          type="button"
                        >
                          {ev.going ? "Dolazim ✓" : "Dolazim (RSVP)"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* EKRAN 5: TROKUT TELEGRAM - WEB - DISCOURSE */}
        {activeTab === "trokut" ? (
          <section className="mt-8 rounded-[1.75rem] bg-card p-6 shadow-[var(--shadow-border)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                  Jedan Identitet · Tri Povezana Kanala
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Telegram služi za brzi razgovor i obavijesti, Web za trajni
                  profil i Akademiju 21, a Discourse za duboke rasprave koje ne
                  nestaju u chatu.
                </p>
              </div>
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-xs font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
                onClick={() => setSsoSimulated(true)}
                type="button"
              >
                <Send className="size-3.5" />
                Simuliraj 1-klik Telegram SSO prijavu
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary/14 font-mono text-xs font-bold text-primary-strong">
                    1
                  </span>
                  Telegram Grupa &amp; Bot
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Živa svakodnevna komunikacija i ulaznica u zajednicu.
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-foreground">
                  <li>• Prijava jednim klikom (Telegram Login)</li>
                  <li>• Automatska provjera članstva (`getChatMember`)</li>
                  <li>• Bot dojave za nove lekcije i lokalne meetupe</li>
                </ul>
              </div>

              <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary/14 font-mono text-xs font-bold text-primary-strong">
                    2
                  </span>
                  DvadesetJedan Web Hub
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Glavno sidro za identitet, učenje, V4V i događaje.
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-foreground">
                  <li>• Javni profil `/clanovi/@handle`</li>
                  <li>• Napredak kroz 21 Blok &amp; Akademija 21</li>
                  <li>• Opcionalno povezivanje Nostr / LNURL-Auth ključa</li>
                </ul>
              </div>

              <div className="rounded-[1.25rem] bg-background/80 p-5 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary/14 font-mono text-xs font-bold text-primary-strong">
                    3
                  </span>
                  Discourse Forum
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Trajna baza tehničkih pitanja i peer-review komentara.
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-foreground">
                  <li>• Automatski račun preko DiscourseConnect SSO</li>
                  <li>• Sinkronizirani avatar, nadimak i značke</li>
                  <li>• Rasprave ugrađene izravno ispod svake lekcije</li>
                </ul>
              </div>
            </div>

            <div className="mt-5 rounded-[1.25rem] bg-background/80 p-4 text-xs shadow-[var(--shadow-border)]">
              <div className="font-semibold text-foreground">
                Status SSO toka:
              </div>
              {ssoSimulated ? (
                <div className="mt-2 space-y-1.5 font-mono">
                  <div className="text-foreground">
                    1. Korisnik kliknuo &quot;Prijava putem Telegrama&quot; →
                    Telegram HMAC potpis potvrđen.
                  </div>
                  <div className="text-foreground">
                    2. Worker provjerio Telegram Bot API (`getChatMember`) →
                    Članstvo u grupi DvadesetJedan potvrđeno ✓
                  </div>
                  <div className="text-foreground">
                    3. Kreirana sesija na dvadesetjedan.com (@ti, Blok{" "}
                    {minedCount}/21, PoL/PoC/PoP sinkronizirano).
                  </div>
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                    4. DiscourseConnect SSO potpis proslijeđen na
                    forum.dvadesetjedan.com → Račun na forumu aktivan bez nove
                    lozinke!
                  </div>
                </div>
              ) : (
                <div className="mt-1.5 font-mono text-muted-foreground">
                  Klikni &quot;Simuliraj 1-klik Telegram SSO prijavu&quot; iznad
                  za prikaz koraka povezivanja.
                </div>
              )}
            </div>
          </section>
        ) : null}

        {/* DONJA SEKCIJA U STILU SECTION KOMPONENTE DVADESETJEDAN.COM */}
        <Section
          intro="Postojeći Vite + React + SSG sloj ostaje jezgra; nadograđujemo ga u 4 faze bez gubitka SEO-a ili brzine."
          title="Plan izvedbe i pitanja za ekipu"
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-[1.5rem] bg-card p-6 shadow-[var(--shadow-border)] lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                <Compass className="size-4" />
                Faze implementacije
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {roadmapPhases.map((phase) => (
                  <div
                    className="rounded-[1.125rem] bg-background/80 p-4 shadow-[var(--shadow-border)]"
                    key={phase.num}
                  >
                    <div className="font-mono text-base font-bold text-primary-strong">
                      {phase.num}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-foreground">
                      {phase.title}
                    </div>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                      {phase.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[1.5rem] bg-card p-6 shadow-[var(--shadow-border)] lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                  <ShieldCheck className="size-4" />
                  Za brainstorming u grupi
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                  {brainstormingQuestions.map((question, idx) => (
                    <li className="flex items-start gap-2.5" key={question}>
                      <span className="mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/14 font-mono text-xs font-bold text-primary-strong">
                        {idx + 1}
                      </span>
                      <span>{question}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-border/60 pt-5">
                <ActionButton
                  className="w-full justify-center"
                  external
                  href={COMMUNITY_URL}
                  icon={<TelegramIcon />}
                  primary
                >
                  Otvori Telegram grupu za raspravu
                </ActionButton>
              </div>
            </div>
          </div>
        </Section>
      </main>

      {/* V4V SPLIT MODAL */}
      {zapTarget ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
        >
          <div className="w-full max-w-md space-y-4 rounded-[1.75rem] bg-card p-6 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary-strong">
                  <OfficialBitcoinLogo className="size-4" />
                  VALUE-4-VALUE · 0% SKRBNIŠTVA
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-foreground">
                  {zapTarget.title}
                </h3>
              </div>
              <button
                className="rounded-full bg-background/85 px-3 py-1 text-xs font-medium text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground"
                onClick={() => setZapTarget(null)}
                type="button"
              >
                Zatvori
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                className={cn(
                  "min-h-10 rounded-full px-3 py-2 font-medium transition-colors",
                  payMode === "webln"
                    ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                    : "bg-background/85 text-foreground shadow-[var(--shadow-border)]",
                )}
                onClick={() => setPayMode("webln")}
                type="button"
              >
                1-Klik WebLN / NWC
              </button>
              <button
                className={cn(
                  "min-h-10 rounded-full px-3 py-2 font-medium transition-colors",
                  payMode === "prism"
                    ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                    : "bg-background/85 text-foreground shadow-[var(--shadow-border)]",
                )}
                onClick={() => setPayMode("prism")}
                type="button"
              >
                Jedan QR (Prism)
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">
                Odaberi iznos (satoshi):
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {[210, 1000, 2100, 21000].map((preset) => (
                  <button
                    className={cn(
                      "rounded-full py-1.5 font-mono transition-colors",
                      zapAmount === preset
                        ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                        : "bg-background/85 text-foreground shadow-[var(--shadow-border)]",
                    )}
                    key={preset}
                    onClick={() => setZapAmount(preset)}
                    type="button"
                  >
                    {preset.toLocaleString("hr-HR")}
                  </button>
                ))}
              </div>
              <input
                aria-label="Vlastiti iznos u satoshijima"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs text-foreground"
                min={21}
                onChange={(e) => setZapAmount(Number(e.target.value) || 2100)}
                step={21}
                type="number"
                value={zapAmount}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">
                  Zajednički fond 21 (postavka autora):
                </span>
                <span className="font-mono font-medium text-foreground">
                  {fundPct === 0
                    ? "0% (100% autorima)"
                    : `${fundPct}% za meetupe & Bounty`}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    className={cn(
                      "rounded-full py-1 font-mono transition-colors",
                      fundPct === pct
                        ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                        : "bg-background/85 text-foreground shadow-[var(--shadow-border)]",
                    )}
                    key={pct}
                    onClick={() => setFundPct(pct)}
                    type="button"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-2xl bg-background/85 p-3.5 text-xs shadow-[var(--shadow-border)]">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full">
                {splitBreakdown.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      width: `${item.pct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                ))}
              </div>

              <div className="space-y-1 pt-1 font-mono">
                {splitBreakdown.map((item) => (
                  <div
                    className="flex items-center justify-between gap-2"
                    key={item.label}
                  >
                    <span className="flex items-center gap-1.5 text-foreground">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label} ({item.pct}%)
                    </span>
                    <span className="font-semibold text-foreground tabular-numeric">
                      {item.sats.toLocaleString("hr-HR")} sats → {item.ln}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-background/85 p-3.5 shadow-[var(--shadow-border)]">
              <QrSvg className="size-20 shrink-0 shadow-[var(--shadow-border)]" />
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-foreground">
                  {payMode === "webln"
                    ? "WebLN / NWC paralelni split"
                    : "Jedan QR kod (Lightning Prism)"}
                </div>
                <div className="text-muted-foreground">
                  Sredstva idu izravno na Lightning adrese primatelja.
                  DvadesetJedan nikada ne drži novac.
                </div>
              </div>
            </div>

            <button
              className="min-h-11 w-full rounded-full bg-[var(--cta-bg)] py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
              onClick={handleConfirmZap}
              type="button"
            >
              Pošalji Zap (Simulacija)
            </button>
          </div>
        </div>
      ) : null}
    </Layout>
  )
}
