import type { CSSProperties } from "react"
import {
  ArrowDownUp,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CheckSquare,
  Clock3,
  Compass,
  Cpu,
  Crosshair,
  Dices,
  Disc,
  Disc3,
  FileLock2,
  FileWarning,
  Globe,
  HardDrive,
  HelpCircle,
  KeyRound,
  Laptop,
  Layers,
  ListChecks,
  Lock,
  MessageSquare,
  Radio,
  Scale,
  Server,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Table2,
  Terminal,
  Usb,
  Wifi,
  WifiOff,
  type LucideIcon,
} from "lucide-react"
import { useId, useState } from "react"

import { OptimizedImage } from "@/components/OptimizedImage"
import type {
  CoursePictogramTone,
  CoursePictogramTopic,
  LessonVisualId,
} from "@/data/bitcoinCoreCourse"

const PICTOGRAM_ICON_MAP: Record<CoursePictogramTopic, LucideIcon> = {
  "laptop-vault": Laptop,
  "laptop-offline": WifiOff,
  "layers-stack": Layers,
  "optical-gpg": Disc3,
  "optical-disc": Disc,
  "mobile-spv": Smartphone,
  "exchange-swap": ArrowLeftRight,
  "usb-stick": Usb,
  "server-node": Server,
  "scale-budget": Scale,
  "radar-target": Crosshair,
  "chip-alert": Cpu,
  "file-warning": FileWarning,
  "dice-entropy": Dices,
  "key-kdf": KeyRound,
  "terminal-linux": Terminal,
  "qa-mic": MessageSquare,
  "radio-live": Radio,
  "compass-idea": Compass,
  "book-open": BookOpen,
  "list-checks": ListChecks,
  "table-grid": Table2,
  "shield-caveat": ShieldAlert,
  "clock-chapters": Clock3,
  "external-refs": Globe,
  "check-task": CheckSquare,
  "quiz-brain": HelpCircle,
  "award-mission": Award,
  "ram-chip": Cpu,
  "hard-drive": HardDrive,
  "calendar-lock": Lock,
}

const PICTOGRAM_TONE_CLASSES: Record<CoursePictogramTone, string> = {
  amber: "bg-secondary text-primary-strong ring-1 ring-primary/30",
  teal: "bg-chart-2/15 text-chart-2",
  espresso: "bg-secondary text-foreground",
  alert: "bg-destructive/13 text-destructive",
}

const PICTOGRAM_SIZE_CLASSES: Record<
  "xs" | "sm" | "md" | "lg",
  { box: string; icon: string }
> = {
  xs: {
    box: "size-7 rounded-[0.55rem]",
    icon: "size-3.5",
  },
  sm: {
    box: "size-8 rounded-[0.65rem]",
    icon: "size-4",
  },
  md: {
    box: "size-10 rounded-[0.82rem]",
    icon: "size-[1.15rem]",
  },
  lg: {
    box: "size-11 rounded-[0.92rem]",
    icon: "size-5",
  },
}

export function CoursePictogram({
  topic,
  tone = "amber",
  size = "md",
  className = "",
}: {
  topic: CoursePictogramTopic
  tone?: CoursePictogramTone
  size?: "xs" | "sm" | "md" | "lg"
  className?: string
}) {
  const Icon = PICTOGRAM_ICON_MAP[topic]
  const sizeStyles = PICTOGRAM_SIZE_CLASSES[size]

  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center shadow-[var(--shadow-border)] ${PICTOGRAM_TONE_CLASSES[tone]} ${sizeStyles.box} ${className}`}
    >
      <Icon className={sizeStyles.icon} strokeWidth={1.9} />
    </span>
  )
}

type XrayZone = {
  id: "entropy" | "gpg" | "vault" | "node"
  tag: string
  shortTitle: string
  sub1: string
  sub2: string
  fullTitle: string
  livesHere: string
  excludedHere: string
  lessonId: string
  lessonCta: string
  pictogramTopic: CoursePictogramTopic
  pictogramTone: CoursePictogramTone
}

const XRAY_ZONES: readonly XrayZone[] = [
  {
    id: "entropy",
    tag: "1. ENTROPIJA · CORE",
    shortTitle: "Stvaranje ključeva",
    sub1: "src/random.cpp mikser",
    sub2: "BIP380 deskriptor",
    fullTitle: "1. Izvorna strojna entropija i BIP380 deskriptor novčanik",
    livesHere:
      "Bitcoin Core miješa tri neovisna izvora nasumičnosti (Linux kernel + procesor + tajming) i pakira sve ključeve i pravila trošenja u jednu samoopisujuću wallet.dat datoteku.",
    excludedHere:
      "Ljudsko biranje riječi, 4-bitni BIP39 checksum bez mjerenja entropije, arheologija putanja derivacije i web-alati.",
    lessonId: "1.4B",
    lessonCta: "Otvori Lekciju 1.4B (Entropija i BIP380)",
    pictogramTopic: "dice-entropy",
    pictogramTone: "amber",
  },
  {
    id: "gpg",
    tag: "2. CD/DVD · .GPG",
    shortTitle: "Šifrirani novčanik",
    sub1: "wallet.dat u GPG-u",
    sub2: "Odvojeni KeePassXC",
    fullTitle:
      "2. Šifrirani GPG arhiv na optičkim medijima (ovdje se zapravo čuva Bitcoin!)",
    livesHere:
      "Na samom laptopu ne čuvamo ništa! Tvoj novčanik miruje kao neprozirna GPG-šifrirana datoteka (5–6 KB) na optičkim CD/DVD medijima, fizički odvojeno od 6–8 nasumičnih KeePassXC riječi.",
    excludedHere:
      "Nešifrirane 12/24 riječi na papiru ili čeliku, čuvanje lozinke u istoj sobi s CD-om i oslanjanje na USB flash memoriju bez napajanja.",
    lessonId: "1.5",
    lessonCta: "Otvori Lekciju 1.5 (Datoteke pobjeđuju čelik)",
    pictogramTopic: "optical-gpg",
    pictogramTone: "teal",
  },
  {
    id: "vault",
    tag: "3. OFFLINE · VAULT",
    shortTitle: "Privremeni potpisnik",
    sub1: "0 zapisa na laptopu",
    sub2: "Samo kreira i potpisuje",
    fullTitle:
      "3. Offline RAM-only Vault na generičkom laptopu (samo kreiranje i potpis)",
    livesHere:
      "Čisti Debian bez mrežnih i Wi-Fi drivera podignut isključivo u radnu memoriju (RAM). Koristimo ga samo za kreiranje novčanika i offline potpisivanje PSBT-a — gašenjem laptopa sve iz RAM-a nestaje.",
    excludedHere:
      "Trajno čuvanje ključeva na disku laptopa, internet, web-preglednik, email klijenti i specijalizirani hardverski novčanici.",
    lessonId: "1.6",
    lessonCta: "Otvori Lekciju 1.6 (Dedicirani Linux)",
    pictogramTopic: "laptop-offline",
    pictogramTone: "teal",
  },
  {
    id: "node",
    tag: "4. ONLINE · NODE",
    shortTitle: "Puni čvor i USB most",
    sub1: "Verificira sve blokove",
    sub2: "0 privatnih ključeva",
    fullTitle: "4. Izolirani online Bitcoin Core Node i USB PSBT prijenos",
    livesHere:
      "Drugo generičko računalo (Node v1.0.2, Core 32.1) neovisno verificira cijeli blockchain, prati javne watch-only adrese, priprema nepotpisani PSBT na USB stick i šalje potpisanu transakciju u mempool.",
    excludedHere:
      "Privatni ključevi, lozinke za otključavanje novčanika ili GPG-a, javni Electrum serveri trećih strana i svakodnevno surfanje.",
    lessonId: "1.2",
    lessonCta: "Otvori Lekciju 1.2 (Tri razine i oprema)",
    pictogramTopic: "server-node",
    pictogramTone: "espresso",
  },
]

function renderSvgZoneGlyph(
  zoneId: XrayZone["id"],
  cx: number,
  cy: number,
  selected: boolean,
) {
  const stroke = selected ? "var(--primary-strong)" : "var(--muted-foreground)"
  return (
    <g aria-hidden="true">
      <circle
        cx={cx}
        cy={cy}
        fill={selected ? "var(--secondary)" : "var(--card)"}
        r="12"
      />
      {zoneId === "entropy" ? (
        <>
          <rect
            fill="none"
            height="11"
            rx="2.5"
            stroke={stroke}
            strokeWidth="1.5"
            width="11"
            x={cx - 5.5}
            y={cy - 5.5}
          />
          <circle cx={cx - 2.3} cy={cy - 2.3} fill={stroke} r="1" />
          <circle cx={cx} cy={cy} fill={stroke} r="1" />
          <circle cx={cx + 2.3} cy={cy + 2.3} fill={stroke} r="1" />
        </>
      ) : null}
      {zoneId === "gpg" ? (
        <>
          <circle
            cx={cx}
            cy={cy}
            fill="none"
            r="6.2"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle
            cx={cx}
            cy={cy}
            fill="none"
            r="2.1"
            stroke={stroke}
            strokeWidth="1.4"
          />
        </>
      ) : null}
      {zoneId === "vault" ? (
        <>
          <rect
            fill="none"
            height="8.5"
            rx="1.8"
            stroke={stroke}
            strokeWidth="1.5"
            width="11"
            x={cx - 5.5}
            y={cy - 4.25}
          />
          <line
            stroke={stroke}
            strokeWidth="1.4"
            x1={cx - 3}
            x2={cx - 3}
            y1={cy - 6.5}
            y2={cy - 4.3}
          />
          <line
            stroke={stroke}
            strokeWidth="1.4"
            x1={cx + 3}
            x2={cx + 3}
            y1={cy - 6.5}
            y2={cy - 4.3}
          />
          <line
            stroke={stroke}
            strokeWidth="1.4"
            x1={cx - 3}
            x2={cx - 3}
            y1={cy + 4.3}
            y2={cy + 6.5}
          />
          <line
            stroke={stroke}
            strokeWidth="1.4"
            x1={cx + 3}
            x2={cx + 3}
            y1={cy + 4.3}
            y2={cy + 6.5}
          />
        </>
      ) : null}
      {zoneId === "node" ? (
        <>
          <line
            stroke={stroke}
            strokeWidth="1.35"
            x1={cx - 4}
            x2={cx + 4}
            y1={cy + 3.2}
            y2={cy + 3.2}
          />
          <line
            stroke={stroke}
            strokeWidth="1.35"
            x1={cx - 4}
            x2={cx}
            y1={cy + 3.2}
            y2={cy - 3.8}
          />
          <line
            stroke={stroke}
            strokeWidth="1.35"
            x1={cx + 4}
            x2={cx}
            y1={cy + 3.2}
            y2={cy - 3.8}
          />
          <circle cx={cx} cy={cy - 3.8} fill={stroke} r="1.9" />
          <circle cx={cx - 4} cy={cy + 3.2} fill={stroke} r="1.9" />
          <circle cx={cx + 4} cy={cy + 3.2} fill={stroke} r="1.9" />
        </>
      ) : null}
    </g>
  )
}

export function CourseSystemXray({
  onSelectLessonId,
}: {
  onSelectLessonId: (lessonId: string) => void
}) {
  const [activeId, setActiveId] = useState<XrayZone["id"]>("gpg")
  const active =
    XRAY_ZONES.find((zone) => zone.id === activeId) ?? XRAY_ZONES[1]

  const desktopBoxes = [
    { zone: XRAY_ZONES[0], x: 12, w: 196 },
    { zone: XRAY_ZONES[1], x: 236, w: 196 },
    { zone: XRAY_ZONES[2], x: 460, w: 196 },
    { zone: XRAY_ZONES[3], x: 684, w: 196 },
  ]

  const mobileBoxes = [
    { zone: XRAY_ZONES[0], x: 10, y: 10 },
    { zone: XRAY_ZONES[1], x: 196, y: 10 },
    { zone: XRAY_ZONES[2], x: 10, y: 150 },
    { zone: XRAY_ZONES[3], x: 196, y: 150 },
  ]

  return (
    <section
      aria-label="Rentgen sustava: kako četiri zone odvajaju povjerenje"
      className="rounded-[1.75rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8 sm:py-9"
    >
      <div className="flex items-start gap-3.5">
        <CoursePictogram
          className="mt-0.5"
          size="lg"
          tone="amber"
          topic="layers-stack"
        />
        <div className="min-w-0 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
            Rentgen sustava · Arhitektura na jednom ekranu
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
            Gdje živi novčanik, a čemu služi laptop
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
            Klikni bilo koju od četiri zone ispod i pogledaj što se u njoj
            odvija, a što joj nikad ne smije prići.
          </p>
        </div>
      </div>

      {/* Desktop 4-zone interactive SVG */}
      <div className="mt-6">
        <svg
          aria-label="Četiri povezane zone: Stvaranje ključeva, Šifrirani GPG arhiv na CD-u, Offline RAM Vault i Online Node s PSBT mostom"
          className="hidden h-auto w-full md:block"
          role="img"
          viewBox="0 0 892 196"
        >
          <defs>
            <marker
              id="dv21-xray-arrow"
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="6"
              refY="4"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="var(--primary)" />
            </marker>
          </defs>

          <line
            markerEnd="url(#dv21-xray-arrow)"
            stroke="var(--primary)"
            strokeDasharray="4 4"
            strokeWidth="2"
            x1="208"
            x2="232"
            y1="98"
            y2="98"
          />
          <line
            markerEnd="url(#dv21-xray-arrow)"
            stroke="var(--primary)"
            strokeWidth="2"
            x1="432"
            x2="456"
            y1="98"
            y2="98"
          />
          <line
            markerEnd="url(#dv21-xray-arrow)"
            stroke="var(--primary)"
            strokeWidth="2"
            x1="656"
            x2="680"
            y1="98"
            y2="98"
          />

          {desktopBoxes.map(({ zone, x, w }) => {
            const selected = zone.id === activeId
            return (
              <g
                aria-pressed={selected}
                className="cursor-pointer"
                key={zone.id}
                onClick={() => setActiveId(zone.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setActiveId(zone.id)
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <rect
                  fill={selected ? "var(--background)" : "var(--card)"}
                  height="168"
                  rx="18"
                  stroke={selected ? "var(--primary)" : "var(--border)"}
                  strokeWidth={selected ? "2.5" : "1.25"}
                  width={w}
                  x={x}
                  y="14"
                />
                {renderSvgZoneGlyph(zone.id, x + w - 22, 38, selected)}
                <text
                  fill="var(--primary-strong)"
                  fontSize="12"
                  fontWeight="700"
                  letterSpacing="0.04em"
                  x={x + 15}
                  y="42"
                >
                  {zone.tag}
                </text>
                <text
                  fill="var(--foreground)"
                  fontSize="15.5"
                  fontWeight="700"
                  x={x + 15}
                  y="72"
                >
                  {zone.shortTitle}
                </text>
                <text
                  fill="var(--muted-foreground)"
                  fontSize="12.5"
                  x={x + 15}
                  y="100"
                >
                  • {zone.sub1}
                </text>
                <text
                  fill="var(--muted-foreground)"
                  fontSize="12.5"
                  x={x + 15}
                  y="122"
                >
                  • {zone.sub2}
                </text>
                <text
                  fill={
                    selected
                      ? "var(--primary-strong)"
                      : "var(--muted-foreground)"
                  }
                  fontSize="12"
                  fontWeight="600"
                  x={x + 15}
                  y="158"
                >
                  {selected ? "● Prikazano ispod" : "Klikni za detalje →"}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Mobile 2x2 interactive SVG */}
        <svg
          aria-label="Mobilni 2x2 rentgen sustava: Entropija, GPG arhiv, Offline RAM Vault i Online Node"
          className="block h-auto w-full md:hidden"
          role="img"
          viewBox="0 0 380 284"
        >
          <line
            stroke="var(--primary)"
            strokeDasharray="3 3"
            strokeWidth="2"
            x1="184"
            x2="196"
            y1="72"
            y2="72"
          />
          <line
            stroke="var(--primary)"
            strokeWidth="2"
            x1="283"
            x2="283"
            y1="134"
            y2="150"
          />
          <line
            stroke="var(--primary)"
            strokeWidth="2"
            x1="184"
            x2="196"
            y1="212"
            y2="212"
          />

          {mobileBoxes.map(({ zone, x, y }) => {
            const selected = zone.id === activeId
            return (
              <g
                aria-pressed={selected}
                className="cursor-pointer"
                key={zone.id}
                onClick={() => setActiveId(zone.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setActiveId(zone.id)
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <rect
                  fill={selected ? "var(--background)" : "var(--card)"}
                  height="124"
                  rx="14"
                  stroke={selected ? "var(--primary)" : "var(--border)"}
                  strokeWidth={selected ? "2.5" : "1.25"}
                  width="174"
                  x={x}
                  y={y}
                />
                {renderSvgZoneGlyph(zone.id, x + 154, y + 22, selected)}
                <text
                  fill="var(--primary-strong)"
                  fontSize="12"
                  fontWeight="700"
                  letterSpacing="0.02em"
                  x={x + 11}
                  y={y + 24}
                >
                  {zone.tag}
                </text>
                <text
                  fill="var(--foreground)"
                  fontSize="13.5"
                  fontWeight="700"
                  x={x + 11}
                  y={y + 48}
                >
                  {zone.shortTitle}
                </text>
                <text
                  fill="var(--muted-foreground)"
                  fontSize="12"
                  x={x + 11}
                  y={y + 74}
                >
                  • {zone.sub1}
                </text>
                <text
                  fill="var(--muted-foreground)"
                  fontSize="12"
                  x={x + 11}
                  y={y + 94}
                >
                  • {zone.sub2}
                </text>
                <text
                  fill={
                    selected
                      ? "var(--primary-strong)"
                      : "var(--muted-foreground)"
                  }
                  fontSize="12"
                  fontWeight="600"
                  x={x + 11}
                  y={y + 114}
                >
                  {selected ? "● Aktivno" : "Odaberi"}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Active Zone Detail Panel */}
      <div className="mt-5 rounded-[1.5rem] bg-background/85 px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CoursePictogram
              size="md"
              tone={active.pictogramTone}
              topic={active.pictogramTopic}
            />
            <h3 className="min-w-0 text-lg font-semibold text-foreground sm:text-xl">
              {active.fullTitle}
            </h3>
          </div>
          <button
            className="inline-flex min-h-10 max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-left text-xs font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[background-color,scale] duration-150 hover:bg-[var(--cta-bg-hover)] active:scale-[0.96] motion-reduce:transition-none"
            onClick={() => onSelectLessonId(active.lessonId)}
            type="button"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {active.lessonCta}
            </span>
            <ArrowRight className="size-3.5 shrink-0" />
          </button>
        </div>

        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-card px-4 py-4 shadow-[var(--shadow-border)]">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-chart-2">
              <ShieldCheck className="size-4 shrink-0" />
              <span>Što djeluje u ovoj zoni</span>
            </dt>
            <dd className="mt-2 text-xs leading-6 text-foreground sm:text-sm">
              {active.livesHere}
            </dd>
          </div>

          <div className="rounded-xl bg-card px-4 py-4 shadow-[var(--shadow-border)]">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-destructive">
              <WifiOff className="size-4 shrink-0" />
              <span>Strogo isključeno iz ove zone</span>
            </dt>
            <dd className="mt-2 text-xs leading-6 text-muted-foreground sm:text-sm">
              {active.excludedHere}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

export function InteractiveGpgLayersDiagram() {
  const [layerCount, setLayerCount] = useState<1 | 2>(1)
  const uid = useId()

  const layers =
    layerCount === 1
      ? [
          {
            badge: "A",
            radius: 112,
            stroke: "var(--primary)",
            fill: "var(--secondary)",
            title: "Vanjski GPG sloj A (Dokumenti.gpg · 5–6 KB)",
            desc: "Skriva javne adrese, povijest transakcija i samu činjenicu da je unutra Bitcoin. Otključava se KeePassXC šifrom A.",
          },
        ]
      : [
          {
            badge: "A",
            radius: 98,
            stroke: "var(--primary)",
            fill: "var(--secondary)",
            title: "Prvi GPG sloj A (.gpg)",
            desc: "Omotava wallet.dat i skriva sve metapodatke. Otključava se šifrom A.",
          },
          {
            badge: "B",
            radius: 142,
            stroke: "var(--chart-2)",
            fill: "rgba(42, 126, 120, 0.11)",
            title: "Drugi GPG sloj B (Dokumentix2.gpg)",
            desc: "Omotava sloj A neovisnom šifrom B — za razdvajanje tajni na dvije različite lokacije (zbraja trošak napada 2×).",
          },
        ]

  return (
    <figure
      aria-labelledby={`${uid}-gpg-heading`}
      className="rounded-[1.5rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <figcaption className="flex max-w-2xl items-start gap-3">
          <CoursePictogram
            className="mt-0.5"
            size="md"
            tone="teal"
            topic="optical-gpg"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
              Interaktivni presjek datoteke · Lekcija 1.5
            </p>
            <h4
              className="mt-1 text-lg font-semibold text-foreground sm:text-xl"
              id={`${uid}-gpg-heading`}
            >
              Jedan Bitcoin Core novčanik i neprozirni GPG slojevi oko njega
            </h4>
            <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">
              Prebaci između 1 i 2 vanjska GPG sloja da vidiš kako izgleda
              datoteka koju pržiš na CD/DVD i kojim redoslijedom se otvara u
              RAM-only Vaultu.
            </p>
          </div>
        </figcaption>

        <div
          aria-label="Broj vanjskih GPG slojeva"
          className="flex flex-wrap gap-1 rounded-2xl bg-background p-1 shadow-[var(--shadow-border)] sm:inline-flex sm:rounded-full"
          role="group"
        >
          {([1, 2] as const).map((num) => (
            <button
              aria-pressed={layerCount === num}
              className={`min-h-10 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                layerCount === num
                  ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              key={num}
              onClick={() => setLayerCount(num)}
              type="button"
            >
              {num === 1 ? "1 GPG sloj (standard)" : "2 GPG sloja (2× lokacije)"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
        <div className="mx-auto min-w-0 w-full max-w-[19.5rem] lg:col-span-5">
          <svg
            aria-label={`Koncentrični prikaz: wallet.dat u središtu i ${layerCount} GPG omotač oko njega`}
            className="h-auto w-full"
            role="img"
            viewBox="0 0 340 340"
          >
            {[...layers].reverse().map((layer) => (
              <g key={layer.badge}>
                <circle
                  cx="170"
                  cy="170"
                  fill={layer.fill}
                  r={layer.radius}
                  stroke={layer.stroke}
                  strokeDasharray={layer.badge === "B" ? "6 4" : undefined}
                  strokeWidth="2.5"
                />
                <circle
                  cx="170"
                  cy={170 - layer.radius}
                  fill={layer.stroke}
                  r="14"
                />
                <text
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                  x="170"
                  y={174 - layer.radius}
                >
                  {layer.badge}
                </text>
              </g>
            ))}

            <circle
              cx="170"
              cy="170"
              fill="var(--background)"
              r="58"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <text
              fill="var(--foreground)"
              fontSize="13.5"
              fontWeight="700"
              textAnchor="middle"
              x="170"
              y="165"
            >
              wallet.dat
            </text>
            <text
              fill="var(--muted-foreground)"
              fontSize="12"
              fontWeight="600"
              textAnchor="middle"
              x="170"
              y="184"
            >
              Core AES-256
            </text>
          </svg>
        </div>

        <div className="min-w-0 space-y-3.5 lg:col-span-7">
          {layers.map((layer) => (
            <div
              className="flex items-start gap-3 rounded-xl bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)]"
              key={layer.badge}
            >
              <span
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${
                  layer.badge === "A" ? "bg-primary-strong" : "bg-chart-2"
                }`}
              >
                {layer.badge}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {layer.title}
                </p>
                <p className="mt-0.5 text-xs leading-6 text-muted-foreground">
                  {layer.desc}
                </p>
              </div>
            </div>
          ))}

          <div className="flex items-start gap-3 rounded-xl bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)]">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-background">
              <KeyRound className="size-3.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Unutarnja Bitcoin Core šifra (wallet.dat)
              </p>
              <p className="mt-0.5 text-xs leading-6 text-muted-foreground">
                Zaključava same privatne ključeve — unosiš je u offline RAM
                Vaultu tek u trenutku potpisivanja PSBT transakcije.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-primary/25 bg-secondary px-4 py-3.5 text-xs leading-6 text-foreground">
            <div className="flex flex-wrap items-center gap-2 font-semibold">
              <FileLock2 className="size-4 text-primary-strong" />
              <span>
                Što čuvaš na odvojenim lokacijama: 1 završnu .gpg datoteku (na
                više CD/DVD-a + oblak) i {layerCount + 1} odvojene KeePassXC
                šifre (svaka po 6–8 riječi).
              </span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

function SvgTwoCardComparison({
  caption,
  pictogramTopic = "layers-stack",
  leftKicker,
  leftTitle,
  leftLines,
  leftFooter,
  leftTone,
  rightKicker,
  rightTitle,
  rightLines,
  rightFooter,
  rightTone,
}: {
  caption: string
  pictogramTopic?: CoursePictogramTopic
  leftKicker: string
  leftTitle: string
  leftLines: readonly [string, string, string]
  leftFooter: string
  leftTone: "warn" | "ok" | "neutral"
  rightKicker: string
  rightTitle: string
  rightLines: readonly [string, string, string]
  rightFooter: string
  rightTone: "warn" | "ok" | "neutral"
}) {
  const strokeFor = (tone: "warn" | "ok" | "neutral") =>
    tone === "warn"
      ? "var(--destructive)"
      : tone === "ok"
        ? "var(--chart-2)"
        : "var(--border)"
  const kickerFor = (tone: "warn" | "ok" | "neutral") =>
    tone === "warn"
      ? "var(--destructive)"
      : tone === "ok"
        ? "var(--chart-2)"
        : "var(--primary-strong)"

  const renderBox = (
    x: number,
    y: number,
    w: number,
    kicker: string,
    title: string,
    lines: readonly [string, string, string],
    footer: string,
    tone: "warn" | "ok" | "neutral",
  ) => (
    <g>
      <rect
        fill="var(--background)"
        height="184"
        rx="16"
        stroke={strokeFor(tone)}
        strokeWidth="1.75"
        width={w}
        x={x}
        y={y}
      />
      <circle
        cx={x + w - 24}
        cy={y + 24}
        fill={
          tone === "warn"
            ? "rgba(159, 45, 34, 0.14)"
            : "rgba(42, 126, 120, 0.15)"
        }
        r="11"
      />
      <text
        fill={kickerFor(tone)}
        fontSize="12"
        fontWeight="800"
        textAnchor="middle"
        x={x + w - 24}
        y={y + 28}
      >
        {tone === "warn" ? "!" : "✓"}
      </text>
      <text
        fill={kickerFor(tone)}
        fontSize="12"
        fontWeight="700"
        letterSpacing="0.04em"
        x={x + 18}
        y={y + 28}
      >
        {kicker}
      </text>
      <text
        fill="var(--foreground)"
        fontSize="15"
        fontWeight="700"
        x={x + 18}
        y={y + 54}
      >
        {title}
      </text>
      <text
        fill="var(--muted-foreground)"
        fontSize="12.5"
        x={x + 18}
        y={y + 84}
      >
        • {lines[0]}
      </text>
      <text
        fill="var(--muted-foreground)"
        fontSize="12.5"
        x={x + 18}
        y={y + 108}
      >
        • {lines[1]}
      </text>
      <text
        fill="var(--muted-foreground)"
        fontSize="12.5"
        x={x + 18}
        y={y + 132}
      >
        • {lines[2]}
      </text>
      <text
        fill={kickerFor(tone)}
        fontSize="12"
        fontWeight="600"
        x={x + 18}
        y={y + 164}
      >
        {footer}
      </text>
    </g>
  )

  return (
    <figure className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
      <figcaption className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
        <CoursePictogram size="xs" tone="amber" topic={pictogramTopic} />
        <span>Vizualna shema · {caption}</span>
      </figcaption>

      <svg
        aria-label={caption}
        className="mt-3 hidden h-auto w-full md:block"
        role="img"
        viewBox="0 0 820 204"
      >
        {renderBox(
          10,
          10,
          390,
          leftKicker,
          leftTitle,
          leftLines,
          leftFooter,
          leftTone,
        )}
        {renderBox(
          420,
          10,
          390,
          rightKicker,
          rightTitle,
          rightLines,
          rightFooter,
          rightTone,
        )}
      </svg>

      <svg
        aria-label={caption}
        className="mt-3 block h-auto w-full md:hidden"
        role="img"
        viewBox="0 0 380 404"
      >
        {renderBox(
          8,
          8,
          364,
          leftKicker,
          leftTitle,
          leftLines,
          leftFooter,
          leftTone,
        )}
        {renderBox(
          8,
          208,
          364,
          rightKicker,
          rightTitle,
          rightLines,
          rightFooter,
          rightTone,
        )}
      </svg>
    </figure>
  )
}

export function LessonArchitectureVisual({
  visualId,
  visualImage,
  visualAlt,
  visualCaption,
}: {
  visualId?: LessonVisualId
  visualImage?: string
  visualAlt?: string
  visualCaption?: string
}) {
  if (!visualId) return null

  return (
    <div className="space-y-5">
      {/* Custom Architecture Diagram per Lesson */}
      {visualId === "1.1" ? (
        <SvgTwoCardComparison
          caption="Od tuđeg obećanja i složenih gadgeta do čistog protokola"
          leftFooter="Gomilanje posrednika, uređaja i točaka kvara"
          leftKicker="TIPIČNI PUT U INDUSTRIJI"
          leftLines={[
            "Mjenjačnica = obećanje treće strane (Mt. Gox, FTX)",
            "SPV novčanik + 12/24 gole BIP39 riječi na papiru",
            "Hardverski gadgeti i 2-od-3 multisig korišten kao backup",
          ]}
          leftTitle="Vjerovanje posrednicima i proizvođačima"
          leftTone="warn"
          pictogramTopic="laptop-vault"
          rightFooter="Jedini trade-off: jednokratni Initial Block Download (IBD)"
          rightKicker="NAŠ SUSTAV (3 SASTOJKA)"
          rightLines={[
            "Generički hardver bez ikakve kripto etikete",
            "Čisti, minimalni Linux (Don't trust, verify)",
            "Referentni Bitcoin Core + šifrirani .gpg backup",
          ]}
          rightTitle="Arhitektura za sljedećih 29 halvinga"
          rightTone="ok"
        />
      ) : null}

      {visualId === "1.2" ? (
        <div className="rounded-[1.5rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
          <div className="flex items-center gap-2.5">
            <CoursePictogram size="xs" tone="teal" topic="layers-stack" />
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
              Vizualni tok 3 razine skrbništva · Pravilo opreme ≤ 1/60
            </p>
          </div>
          <div className="mt-4 grid gap-3.5 md:grid-cols-3">
            <div className="callout-accent callout-accent-teal rounded-xl bg-background/85 px-5 py-4 shadow-[var(--shadow-border)]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-chart-2">
                <Disc className="size-4 shrink-0" />
                <span>1. Hladni trezor (.gpg)</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Bitcoin Core novčanik u GPG-u
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Na laptopu se ništa ne čuva! Datoteka miruje na CD/DVD-u, a RAM
                Vault služi samo za kreiranje i potpis.
              </p>
            </div>

            <div className="callout-accent rounded-xl bg-background/85 px-5 py-4 shadow-[var(--shadow-border)]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-primary-strong">
                <Smartphone className="size-4 shrink-0" />
                <span>2. Tekuća potrošnja</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Mobilni self-custodial SPV
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Manji operativni iznos u džepu za brza plaćanja, nadopunjen po
                potrebi bez izlaganja glavne štednje.
              </p>
            </div>

            <div
              className="callout-accent rounded-xl bg-background/85 px-5 py-4 shadow-[var(--shadow-border)]"
              style={{ "--callout-accent-color": "var(--destructive)" } as CSSProperties}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--destructive-text)]">
                <ArrowLeftRight className="size-4 shrink-0" />
                <span>3. Prolazna konverzija</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Mjenjačnica (kratkotrajno)
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Samo za ulaz/izlaz euro ↔ Bitcoin. Odmah nakon kupnje povlačiš
                sredstva u vlastito skrbništvo.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {visualId === "1.3A" ? (
        <SvgTwoCardComparison
          caption="Ekonomska ciljanost iz kuta napadača"
          leftFooter="Visok očekivani povrat (ROI) za napad na opskrbni lanac"
          leftKicker="100 HARDVERSKIH NOVČANIKA"
          leftLines={[
            "100 od 100 uređaja kupljeno isključivo za kripto",
            "~10–11 mil. prodanih uređaja u cijeloj povijesti",
            "Baza kupaca veže tvoje ime i kućnu adresu uz Bitcoin",
          ]}
          leftTitle="100% koncentrirani medeni lonac"
          leftTone="warn"
          pictogramTopic="radar-target"
          rightFooter="Neselektivni Bitcoin supply-chain napad je neisplativ"
          rightKicker="100 GENERIČKIH LAPTOPA"
          rightLines={[
            "99+ služi za posao, školu i običnu uredsku upotrebu",
            "~270–279,5 mil. PC-a godišnje (~10,4 mil. svaka 2 tjedna)",
            "Kupnja u običnoj trgovini ne stvara kripto bazu kupaca",
          ]}
          rightTitle="Igla u globalnom plastu sijena"
          rightTone="ok"
        />
      ) : null}

      {visualId === "1.3B" ? (
        <div className="space-y-4">
          <div className="rounded-[1.5rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
            <div className="flex items-center gap-2.5">
              <CoursePictogram size="xs" tone="alert" topic="chip-alert" />
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
                Dosje 2026. · Tri potvrđena vektora kompromitacije
              </p>
            </div>
            <div className="mt-4 grid gap-3.5 md:grid-cols-3">
              <div className="rounded-xl bg-background/85 px-4 py-4 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2">
                  <CoursePictogram size="xs" tone="alert" topic="dice-entropy" />
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-destructive">
                    1. Kriptografija &amp; FW
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  Coldcard · Ledger · BitBox02
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  30.07.2026. Coldcard Yasmarang PRNG; 17.08.2026. BitBox02
                  Dixence; 15.12.2026. Ledger 6-bitni Taproot RNG bias.
                </p>
              </div>
              <div className="rounded-xl bg-background/85 px-4 py-4 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2">
                  <CoursePictogram size="xs" tone="alert" topic="chip-alert" />
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-destructive">
                    2. eSIM/LTE implanti
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  CryptoBilis (~86–93 mil. $)
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  10.10.2026.: pločica ispod ekrana pravih Ledger i Trezor Safe
                  5 uređaja šalje 24 riječi i prolazi Genuine Check.
                </p>
              </div>
              <div className="rounded-xl bg-background/85 px-4 py-4 shadow-[var(--shadow-border)]">
                <div className="flex items-center gap-2">
                  <CoursePictogram size="xs" tone="alert" topic="file-warning" />
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-destructive">
                    3. &gt;620.000 kupaca
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  Trezor · Foundation · Bitkey
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Curenja kućnih adresa i „obrisanih” narudžbi preko ShipMonka,
                  Breva, Skladona, Mailguna i AfterShipa (07.12.2026.).
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-[1.25rem] bg-card shadow-[var(--shadow-border)]">
              <div className="aspect-video w-full overflow-hidden bg-muted/40">
                <OptimizedImage
                  alt={visualAlt ?? "Fizički implant ispod zaslona"}
                  className="image-depth h-full w-full object-cover"
                  decoding="async"
                  height={756}
                  loading="lazy"
                  pictureClassName="block h-full w-full"
                  src="/images/course/lekcija-1-3b-implant.jpg"
                  width={1344}
                />
              </div>
              <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">
                Pasivni hardverski implant ispod kabela zaslona: sigurnosni čip
                ostaje netaknut, pa softverski Genuine Check prolazi.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[1.25rem] bg-card shadow-[var(--shadow-border)]">
              <div className="aspect-video w-full overflow-hidden bg-muted/40">
                <OptimizedImage
                  alt="Kurirske omotnice za dostavu na drvenom stolu"
                  className="image-depth h-full w-full object-cover"
                  decoding="async"
                  height={756}
                  loading="lazy"
                  pictureClassName="block h-full w-full"
                  src="/images/course/lekcija-1-3b-dostava.jpg"
                  width={1344}
                />
              </div>
              <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">
                Dostavni i marketinški partneri: preko 620.000 procurjelih
                zapisa kupaca u 2026. pretvara kućne adrese u trajnu metu.
              </figcaption>
            </figure>
          </div>
        </div>
      ) : null}

      {visualId === "1.4A" ? (
        <SvgTwoCardComparison
          caption="Zašto gole BIP39 riječi drže gubitak i krađu u trajnom sukobu"
          leftFooter="Jedna sekunda pred kamerom mobitela = tiha kompromitacija"
          leftKicker="NEŠIFRIRANE 12/24 RIJEČI (PAPIR / ČELIK)"
          leftLines={[
            "1 kopija = visok rizik požara i trajnog gubitka",
            "4 kopije = 4× veća izloženost tihoj krađi bez traga",
            "Prepoznatljiv format za tisuće phishing stranica",
          ]}
          leftTitle="Instrument na donositelja (0 privatnosti)"
          leftTone="warn"
          pictogramTopic="file-warning"
          rightFooter="Više geografskih kopija = manji gubitak UZ nisku krađu"
          rightKicker="ŠIFRIRANI .GPG + ODVOJENA ŠIFRA"
          rightLines={[
            "Neprozirna binarna datoteka (5–6 KB) na više CD/DVD-a",
            "Bez odvojene KeePassXC šifre napadaču je beskorisna",
            "Nema 12 riječi koje bi žrtva upisala u phishing obrazac",
          ]}
          rightTitle="Informacija zaključana kriptografijom"
          rightTone="ok"
        />
      ) : null}

      {visualId === "1.4B" ? (
        <SvgTwoCardComparison
          caption="4-bitni checksum i arheologija vs. Bitcoin Core BIP380"
          leftFooter="Što pametniji novčanik gradiš, to je BIP39 backup krhkiji"
          leftKicker="BIP39 CHECKSUM & ARHEOLOGIJA"
          leftLines={[
            "4-bitni checksum (1/16) pušta 11× abandon + about",
            "Ne mjeri stvarnu entropiju (Coldcard PRNG je prolazio)",
            "Kod multisiga i timelocka 12/24 riječi nisu dovoljne",
          ]}
          leftTitle="Zelena kvačica ≠ siguran ili potpun backup"
          leftTone="warn"
          pictogramTopic="dice-entropy"
          rightFooter="Konstantna jednostavnost: 1 klik Backup → 1 klik Restore"
          rightKicker="BITCOIN CORE (random.cpp + BIP380)"
          rightLines={[
            "Miješa OS kernel + CPU + tajming (ili gasi uz RandFailure)",
            "BIP380 deskriptor sprema i ključeve i sva skriptna pravila",
            "Isti postupak za single-sig, multisig i Taproot timelock",
          ]}
          rightTitle="Samoopisujuća datoteka novčanika"
          rightTone="ok"
        />
      ) : null}

      {visualId === "1.4C" ? (
        <div className="rounded-[1.5rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
          <div className="flex items-center gap-2.5">
            <CoursePictogram size="xs" tone="amber" topic="key-kdf" />
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
              Vizualna usporedba 4 KDF „mlina za lozinku” · Zašto 2.048
              iteracija nije šifriranje
            </p>
          </div>
          <div className="mt-4 space-y-3">
            {[
              {
                name: "BIP39 Passphrase (PBKDF2-HMAC-SHA512)",
                detail:
                  "Samo 2.048 iteracija · 0 MB RAM kočnice · fiksni salt „mnemonic” · TIHO otvara prazan duh-novčanik (fdc4ac08)",
                width: "8%",
                tone: "bg-destructive",
              },
              {
                name: "Bitcoin Core wallet.dat (Dinamički SHA-512 KDF + AES-256)",
                detail:
                  "~100.000–200.000+ rundi (~100 ms) · unikatni 64-bitni salt · jasan PASS ili FAIL",
                width: "58%",
                tone: "bg-primary",
              },
              {
                name: "Vanjski GPG omotač (Iterated & Salted S2K + AES-256)",
                detail:
                  "Obrada do 65 milijuna bajtova po pokušaju · unikatni 64-bitni salt · jasan „Decryption Failed”",
                width: "74%",
                tone: "bg-primary-strong",
              },
              {
                name: "KeePassXC KDBX4 baza šifri (Argon2id memory-hard KDF)",
                detail:
                  ">64 MB RAM-a po pokušaju (~1 s) · memorijski zid zaustavlja 10.000 paralelnih GPU bravara",
                width: "100%",
                tone: "bg-chart-2",
              },
            ].map((row) => (
              <div
                className="rounded-xl bg-background/85 px-4 py-3.5 shadow-[var(--shadow-border)]"
                key={row.name}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground sm:text-sm">
                    {row.name}
                  </p>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${row.tone}`}
                    style={{ width: row.width }}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {visualId === "1.5" ? <InteractiveGpgLayersDiagram /> : null}

      {visualId === "1.6" ? (
        <figure className="rounded-[1.5rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
          <figcaption className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary-strong">
            <CoursePictogram size="xs" tone="teal" topic="terminal-linux" />
            <span>
              Referentna arhitektura · Dva namjenska Debian stroja i USB PSBT
              most
            </span>
          </figcaption>
          <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-xl bg-background/85 px-5 py-5 shadow-[var(--shadow-border)]">
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.1em] text-primary-strong">
                <CoursePictogram size="xs" tone="amber" topic="server-node" />
                <Wifi className="size-4 shrink-0" />
                <span>Online · Bitcoin Core Node v1.0.2</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs leading-6 text-foreground sm:text-sm">
                <li>• Generičko računalo bez web-preglednika i emaila</li>
                <li>• Verificira sve blokove i pravila od 2009. (Core 32.1)</li>
                <li>• Watch-only deskriptori: prati uplate i priprema PSBT</li>
                <li>• 0 privatnih ključeva na ovom računalu</li>
              </ul>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-primary/25 bg-secondary px-4 py-3 text-center">
              <CoursePictogram size="sm" tone="amber" topic="usb-stick" />
              <ArrowDownUp className="mt-1.5 size-4 text-primary-strong lg:rotate-90" />
              <p className="mt-1 font-mono text-xs font-semibold text-foreground">
                USB .psbt most
              </p>
              <p className="mt-0.5 max-w-[11rem] text-xs leading-4 text-muted-foreground">
                Putuju samo nepotpisane i potpisane PSBT datoteke
              </p>
            </div>

            <div className="rounded-xl border border-chart-2/40 bg-background/85 px-5 py-5 shadow-[var(--shadow-border)]">
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.1em] text-chart-2">
                <CoursePictogram size="xs" tone="teal" topic="laptop-offline" />
                <span>Offline · Bitcoin Core Vault v1.0.1</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs leading-6 text-foreground sm:text-sm">
                <li>• Uklonjeni Wi-Fi i Ethernet mrežni driveri</li>
                <li>• Podignut isključivo u RAM-u (stateless Live sesija)</li>
                <li>• Otvara .gpg s CD-a samo za kreiranje ili PSBT potpis</li>
                <li>• Gašenjem laptopa na njemu ne ostaje NIŠTA</li>
              </ul>
            </div>
          </div>
        </figure>
      ) : null}

      {/* Documentary Photo Card (for lessons other than 1.3B which renders dual cards above) */}
      {visualImage && visualId !== "1.3B" ? (
        <figure className="overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)]">
          <div className="aspect-[21/9] w-full overflow-hidden bg-muted/40">
            <OptimizedImage
              alt={visualAlt ?? ""}
              className="image-depth h-full w-full object-cover"
              decoding="async"
              height={756}
              loading="lazy"
              pictureClassName="block h-full w-full"
              src={visualImage}
              width={1344}
            />
          </div>
          {visualCaption ? (
            <figcaption className="px-5 py-3.5 text-xs leading-6 text-muted-foreground sm:px-6">
              {visualCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </div>
  )
}
