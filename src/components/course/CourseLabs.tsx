import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"
import { useMemo, useState, type CSSProperties } from "react"

import { CoursePictogram } from "@/components/course/CourseVisuals"
import { PUBLISHED_MAX_WEEK, ajTownsCases } from "@/data/bitcoinCoreCourse"

const KEEPASS_WORDS = 7772
const BITS_PER_WORD = Math.log2(KEEPASS_WORDS)

function formatUsdCompact(value: number) {
  if (value >= 1_000_000) {
    const millions = (value / 1_000_000).toFixed(1)
    return `${millions} mil. $`
  }
  return `${Math.round(value).toLocaleString("hr-HR")} $`
}

export type CourseLabId = "lab-roi" | "lab-bip39-budget" | "lab-core-defense"

function LabCompletionCheckbox({
  checked,
  onToggle,
}: {
  checked: boolean
  onToggle?: () => void
}) {
  if (!onToggle) return null
  return (
    <label
      className={`inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-sm ${
        checked
          ? "bg-chart-2/15 text-foreground"
          : "bg-background text-foreground hover:bg-muted/60"
      }`}
    >
      <input
        checked={checked}
        className="course-checkbox"
        onChange={onToggle}
        type="checkbox"
      />
      <span>{checked ? "Simulator isproban" : "Označi simulator isprobanim"}</span>
    </label>
  )
}

export function AttackerRoiLab({
  isCompleted = false,
  onToggleComplete,
}: {
  isCompleted?: boolean
  onToggleComplete?: () => void
} = {}) {
  const [avgBalance, setAvgBalance] = useState(50_000)
  const [attackCost, setAttackCost] = useState(250_000)

  const hwExpected = 100 * avgBalance * 0.25
  const pcExpected = 1 * avgBalance * 0.25
  const hwProfitable = hwExpected > attackCost
  const pcProfitable = pcExpected > attackCost

  return (
    <section
      className="scroll-mt-28 rounded-[1.75rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8 sm:py-9"
      id="lab-roi"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <CoursePictogram
            className="mt-0.5"
            size="lg"
            tone="alert"
            topic="radar-target"
          />
          <div className="min-w-0 max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              <span>Interaktivni lab 1/3 · Lekcije 1.3A &amp; 1.3B</span>
            </p>
            <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
              Ekonomska ciljanost &amp; ROI napadača
            </h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
              Usporedi ekonomski poticaj napadača koji ulaže u napad na opskrbni
              lanac 100 hardverskih novčanika naspram 100 nasumičnih generičkih
              računala.
            </p>
          </div>
        </div>
        <LabCompletionCheckbox
          checked={isCompleted}
          onToggle={onToggleComplete}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.25rem] bg-background/85 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CoursePictogram size="sm" tone="alert" topic="chip-alert" />
              <h4 className="font-semibold text-foreground">
                100 hardverskih novčanika
              </h4>
            </div>
            <span className="rounded-full bg-destructive/12 px-3 py-1 text-xs font-semibold text-destructive">
              100% Bitcoin meta
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            100 / 100 kupljeno isključivo za kripto skrbništvo
          </p>
          <div aria-hidden="true" className="mt-4 grid grid-cols-10 gap-1.5">
            {Array.from({ length: 100 }).map((_, index) => (
              <span
                className="aspect-square rounded-[4px] bg-primary"
                key={index}
              />
            ))}
          </div>
        </div>

        <div className="rounded-[1.25rem] bg-background/85 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CoursePictogram size="sm" tone="teal" topic="laptop-vault" />
              <h4 className="font-semibold text-foreground">
                100 generičkih laptopa
              </h4>
            </div>
            <span className="rounded-full bg-chart-2/15 px-3 py-1 text-xs font-semibold text-chart-2">
              ≤ 1% Bitcoin meta
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            ≤ 1 / 100 ikad vidi Bitcoin (u stvarnosti tisuće puta manje)
          </p>
          <div aria-hidden="true" className="mt-4 grid grid-cols-10 gap-1.5">
            {Array.from({ length: 100 }).map((_, index) => (
              <span
                className={`aspect-square rounded-[4px] ${
                  index === 44 ? "bg-primary" : "bg-muted"
                }`}
                key={index}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 rounded-[1.25rem] bg-background/70 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6 lg:grid-cols-2">
        <div>
          <label
            className="flex items-center justify-between gap-3 text-sm font-medium text-foreground"
            htmlFor="roi-avg-balance"
          >
            <span>Prosječna meta u novčaniku</span>
            <span className="font-mono text-primary-strong tabular-nums">
              {formatUsdCompact(avgBalance)}
            </span>
          </label>
          <input
            className="mt-2.5 min-h-11 w-full cursor-pointer accent-[var(--primary)]"
            id="roi-avg-balance"
            max={250000}
            min={5000}
            onChange={(event) => setAvgBalance(Number(event.target.value))}
            step={5000}
            type="range"
            value={avgBalance}
          />
        </div>

        <div>
          <label
            className="flex items-center justify-between gap-3 text-sm font-medium text-foreground"
            htmlFor="roi-attack-cost"
          >
            <span>Pretpostavljeni trošak napada na opskrbni lanac</span>
            <span className="font-mono text-foreground tabular-nums">
              {formatUsdCompact(attackCost)}
            </span>
          </label>
          <input
            className="mt-2.5 min-h-11 w-full cursor-pointer accent-[var(--primary)]"
            id="roi-attack-cost"
            max={1000000}
            min={50000}
            onChange={(event) => setAttackCost(Number(event.target.value))}
            step={25000}
            type="range"
            value={attackCost}
          />
        </div>

        <div className="rounded-xl bg-card px-4 py-4 shadow-[var(--shadow-border)]">
          <p className="text-xs font-medium text-muted-foreground">
            Očekivani plijen na 100 HW novčanika
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {formatUsdCompact(hwExpected)}
          </p>
          <p
            className={`mt-1.5 text-xs font-semibold ${
              hwProfitable ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {hwProfitable
              ? `Visoko isplativo napadaču (${(hwExpected / attackCost).toFixed(1)}× troška napada)`
              : "Ispod praga isplativosti uz ovaj trošak"}
          </p>
        </div>

        <div className="rounded-xl bg-card px-4 py-4 shadow-[var(--shadow-border)]">
          <p className="text-xs font-medium text-muted-foreground">
            Očekivani plijen na 100 generičkih laptopa
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
            {formatUsdCompact(pcExpected)}
          </p>
          <p
            className={`mt-1.5 text-xs font-semibold ${
              pcProfitable ? "text-destructive" : "text-chart-2"
            }`}
          >
            {pcProfitable
              ? "Iznad praga (uz pretpostavku 1/100)"
              : `Ekonomski neisplativo (${Math.round(attackCost / Math.max(pcExpected, 1))}× manji povrat od troška)`}
          </p>
        </div>
      </div>

      <p className="mt-5 rounded-xl border-l-2 border-primary bg-secondary/75 px-4 py-3.5 text-xs leading-6 text-foreground sm:px-5 sm:text-sm">
        Gartner/IDC (2025.): ~270–279,5 milijuna PC-a godišnje (~5,2 milijuna
        tjedno). Industrija računala isporuči više jedinica u 2 tjedna (~10,4
        milijuna) nego Ledger (&gt;8 milijuna) i Trezor (&gt;2 milijuna) u
        cijeloj svojoj povijesti.
      </p>
    </section>
  )
}

export function Bip39AndBudgetLab({
  isCompleted = false,
  onToggleComplete,
}: {
  isCompleted?: boolean
  onToggleComplete?: () => void
} = {}) {
  const [activeTab, setActiveTab] = useState<"copies" | "checksum" | "budget">(
    "copies",
  )
  const [copies, setCopies] = useState(3)
  const [hasTypo, setHasTypo] = useState(false)
  const [budgetPreset, setBudgetPreset] = useState<
    "four" | "additive" | "five" | "six" | "eight"
  >("six")

  const lossRisk = Math.max(4, Math.round(92 / Math.pow(copies, 1.45)))
  const plaintextTheftRisk = Math.min(96, copies * 19)
  const gpgTheftRisk = Math.min(18, 4 + copies * 2)

  const budgetDetails = useMemo(() => {
    const fourBits = 4 * BITS_PER_WORD
    const fiveBits = 5 * BITS_PER_WORD
    const sixBits = 6 * BITS_PER_WORD
    const eightBits = 8 * BITS_PER_WORD

    const map = {
      four: {
        bitsLabel: `${fourBits.toFixed(1)} bita (4 riječi)`,
        coreTime: "~141 dan · ~30 milijuna $",
        gpgTime: "~282 dana · ~60 milijuna $",
        multiplier: "3,65 bilijuna kombinacija",
        verdict:
          "Granični test iz Lekcije 1.5 (10.000 × RTX 4090 po 8.900 $/h): 4 nasumične KeePassXC riječi već zaustavljaju obične napadače, ali ~30–60 milijuna dolara još je unutar budžeta države ili kartela — zato ne stajemo na 4 riječi.",
        barPercent: 22,
      },
      additive: {
        bitsLabel: `${fourBits.toFixed(1)} + ${fourBits.toFixed(1)} bita (zbrojeno)`,
        coreTime: "Vanjski GPG (~282 d) + unutarnji Core (~141 d)",
        gpgTime: "Ukupno ~423 dana · ~90 milijuna $",
        multiplier: "Zbrajanje (aditivno), NE množenje!",
        verdict:
          "Ključna lekcija slojevitog šifriranja: dva uzastopna sloja po 4 riječi se ZBRAJAJU (~60 mil. $ + ~30 mil. $ = ~90 mil. $), ne množe u 8 riječi! Dva sloja koristimo radi fizičkog razdvajanja lokacija i higijene pristupa, dok svaki sloj zasebno dižemo na 6–8 riječi.",
        barPercent: 34,
      },
      five: {
        bitsLabel: `${fiveBits.toFixed(2)} bita (5 riječi)`,
        coreTime: "> 3.000 godina · ~234 milijarde $",
        gpgTime: "~6.006 godina · ~469 milijardi $",
        multiplier: "×7.772 skok za samo 1 riječ više",
        verdict:
          "Samo jedna dodatna riječ u ISTOM sloju množi cijeli prostor pretrage s 7.772 puta (~28,4 kvadrilijuna kombinacija): trošak pogađanja skače s desetaka milijuna na stotine milijardi dolara i tisuće godina rada 10.000 grafičkih kartica.",
        barPercent: 62,
      },
      six: {
        bitsLabel: `${sixBits.toFixed(2)} bita (6 riječi)`,
        coreTime: "> 23 milijuna godina · ~1,82 bilijarde $",
        gpgTime: "> 46 milijuna godina · ~3,65 bilijardi $",
        multiplier: "×60.403.984 u odnosu na 4 riječi",
        verdict:
          "Osnovna preporuka tečaja: 6 nasumičnih riječi iz KeePassXC rječnika (7.772 riječi) nosi ~220,7 kvintilijuna kombinacija. Trošak od ~1,82 do ~3,65 bilijardi dolara (tisuća bilijuna dolara) višestruko premašuje cjelokupni svjetski BDP.",
        barPercent: 84,
      },
      eight: {
        bitsLabel: `${eightBits.toFixed(2)} bita (8 riječi)`,
        coreTime: "> 1,4 bilijuna godina (izvan starosti svemira)",
        gpgTime: "> 2,8 bilijuna godina (100× starost svemira)",
        multiplier: "×60.403.984 čak i u odnosu na 6 riječi",
        verdict:
          "Maksimalna dugoročna margina (usklađena s ugrađenom preporukom u sučelju Bitcoin Corea): 8 nasumičnih riječi daje ~103,4 bita čiste strojne entropije, ostaje čitljivo za upis i štiti desetljećima unaprijed.",
        barPercent: 100,
      },
    }
    return map[budgetPreset]
  }, [budgetPreset])

  return (
    <section
      className="scroll-mt-28 rounded-[1.75rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8 sm:py-9"
      id="lab-bip39-budget"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <CoursePictogram
            className="mt-0.5"
            size="lg"
            tone="amber"
            topic="key-kdf"
          />
          <div className="min-w-0 max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              <span>Interaktivni lab 2/3 · Lekcije 1.4A–1.4C &amp; 1.5</span>
            </p>
            <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
              Sparrow BIP39 zamke &amp; 10.000× RTX 4090 kalkulator
            </h3>
          </div>
        </div>
        <LabCompletionCheckbox
          checked={isCompleted}
          onToggle={onToggleComplete}
        />
      </div>

      <div
        aria-label="Sparrow BIP39 zamke i kalkulator sigurnosnog budžeta"
        className="course-tablist mt-5 gap-1"
        role="tablist"
      >
        {(
          [
            ["copies", "bip-tab-copies", "1. Gubitak vs. krađa"],
            ["checksum", "bip-tab-checksum", "2. Sparrow: Checksum & tipfeler"],
            ["budget", "bip-tab-budget", "3. KeePassXC ×7.772 & RTX 4090"],
          ] as const
        ).map(([key, tabId, label]) => (
          <button
            aria-selected={activeTab === key}
            className="course-tab"
            id={tabId}
            key={key}
            onClick={() => setActiveTab(key)}
            role="tab"
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "copies" ? (
        <div
          aria-labelledby="bip-tab-copies"
          className="mt-6 space-y-5"
          role="tabpanel"
        >
          <div className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
            <label
              className="flex items-center justify-between gap-3 text-sm font-medium text-foreground"
              htmlFor="bip-copies-slider"
            >
              <span>Broj pohranjenih kopija na različitim lokacijama</span>
              <span className="rounded-full border border-primary/35 bg-secondary px-3 py-0.5 font-mono text-sm font-semibold text-primary-strong tabular-nums">
                {copies}
              </span>
            </label>
            <input
              className="mt-3 min-h-11 w-full cursor-pointer accent-[var(--primary)]"
              id="bip-copies-slider"
              max={5}
              min={1}
              onChange={(event) => setCopies(Number(event.target.value))}
              step={1}
              type="range"
              value={copies}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <h4 className="flex items-center gap-2 font-semibold text-foreground">
                <AlertTriangle className="size-4 shrink-0 text-destructive" />
                <span>Nešifrirane 12/24 riječi (papir ili čelik)</span>
              </h4>
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Rizik trajnog gubitka (požar / oštećenje)</span>
                    <span className="font-mono tabular-nums">{lossRisk}%</span>
                  </div>
                  <progress
                    aria-label="Nešifrirane riječi — rizik trajnog gubitka"
                    className="course-progress mt-1.5"
                    max={100}
                    style={
                      {
                        "--progress-bar-fill": "var(--chart-4)",
                      } as CSSProperties
                    }
                    value={lossRisk}
                  />
                </div>
                <div>
                  <div className="flex justify-between text-destructive">
                    <span>Rizik krađe (jedna fotografija = kraj)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {plaintextTheftRisk}%
                    </span>
                  </div>
                  <progress
                    aria-label="Nešifrirane riječi — rizik krađe"
                    className="course-progress mt-1.5"
                    max={100}
                    style={
                      {
                        "--progress-bar-fill": "var(--destructive)",
                      } as CSSProperties
                    }
                    value={plaintextTheftRisk}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
              <h4 className="flex items-center gap-2 font-semibold text-foreground">
                <ShieldCheck className="size-4 shrink-0 text-chart-2" />
                <span>Slojeviti .gpg na CD/DVD-u + odvojeni passphrase</span>
              </h4>
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Rizik trajnog gubitka (požar / oštećenje)</span>
                    <span className="font-mono tabular-nums">{lossRisk}%</span>
                  </div>
                  <progress
                    aria-label="Šifrirani GPG novčanik — rizik trajnog gubitka"
                    className="course-progress mt-1.5"
                    max={100}
                    style={
                      {
                        "--progress-bar-fill": "var(--chart-2)",
                      } as CSSProperties
                    }
                    value={lossRisk}
                  />
                </div>
                <div>
                  <div className="flex justify-between text-chart-2">
                    <span>Rizik krađe (datoteka bez šifre je neprozirna)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {gpgTheftRisk}%
                    </span>
                  </div>
                  <progress
                    aria-label="Šifrirani GPG novčanik — rizik krađe"
                    className="course-progress mt-1.5"
                    max={100}
                    style={
                      {
                        "--progress-bar-fill": "var(--chart-2)",
                      } as CSSProperties
                    }
                    value={gpgTheftRisk}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "checksum" ? (
        <div
          aria-labelledby="bip-tab-checksum"
          className="mt-6 grid gap-5 lg:grid-cols-2"
          role="tabpanel"
        >
          <div className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
            <p className="text-xs leading-6 text-muted-foreground">
              Sparrow demo 1 (Lekcija 1.4B): 4-bitni BIP39 checksum provjerava
              samo zadnja 4 bita SHA-256 sažetka (prolazi svaka 16. riječ),
              uopće ne mjereći stvarnu nasumičnost.
            </p>
            <div className="mt-4 rounded-xl bg-card px-4 py-3.5 font-mono text-xs leading-6 text-foreground shadow-[var(--shadow-border)]">
              1–11: abandon abandon abandon abandon abandon abandon abandon
              abandon abandon abandon abandon
              <br />
              12: <strong className="text-primary-strong">about</strong>
            </div>
            <div className="mt-4 rounded-xl bg-destructive/10 px-4 py-3.5 text-xs leading-6 text-foreground">
              <p className="font-semibold text-destructive">
                BIP39 4-bitni checksum: PROLAZI (1 od 16 riječi)
              </p>
              <p className="mt-1 text-muted-foreground">
                Sparrow bez ijednog upozorenja otvara valjani novčanik za 11×
                abandon + about — iako je stvarna entropija NULA bita i mempool
                botovi prazne takve adrese u sekundama.
              </p>
            </div>
          </div>

          <div className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
            <h4 className="font-semibold text-foreground">
              Sparrow demo 2 (Lekcija 1.4C): 1 pogrešno slovo u passphraseu
            </h4>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                className="inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-full bg-[var(--cta-bg)] px-4 py-2 text-left text-xs font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[background-color,box-shadow,scale] duration-150 hover:bg-[var(--cta-bg-hover)] active:scale-[0.96] motion-reduce:transition-none"
                onClick={() => setHasTypo((prev) => !prev)}
                type="button"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {hasTypo
                    ? "Vrati izvorni passphrase (tajna123)"
                    : "Simuliraj 1 pogrešno veliko slovo (T umjesto t)"}
                </span>
              </button>
              <code className="rounded-lg bg-card px-3 py-2 font-mono text-xs font-semibold text-foreground shadow-[var(--shadow-border)]">
                {hasTypo ? "Tajna123" : "tajna123"}
              </code>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">
                    Sparrow BIP39 Passphrase
                  </p>
                  <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                    Master Fingerprint: {hasTypo ? "fdc4ac08" : "393d6c01"}
                  </span>
                </div>
                <p
                  className={`mt-1.5 font-mono leading-5 ${
                    hasTypo ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {hasTypo
                    ? "Potpuno drugi novčanik (fdc4ac08) → Stanje: 0,00000000 BTC (TIHO otvoren prazan novčanik bez upozorenja!)"
                    : "Izvorni novčanik (393d6c01) → Stanje: 1,42000000 BTC"}
                </p>
              </div>
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <p className="font-semibold text-foreground">
                  GPG + Bitcoin Core (wallet.dat.gpg)
                </p>
                <p
                  className={`mt-1.5 font-mono leading-5 ${
                    hasTypo ? "font-semibold text-destructive" : "text-chart-2"
                  }`}
                >
                  {hasTypo
                    ? "gpg: decryption failed: Bad session key (ODMAH znaš da je tipfeler — nema lažnog praznog novčanika!)"
                    : "wallet.dat privremeno dešifriran u RAM-only Vaultu za potpis ✓"}
                </p>
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-6 text-muted-foreground">
              Zašto je ljudski passphrase poput „tajna123” ujedno i preslab?
              BIP39 KDF vrti PBKDF2-HMAC-SHA512 samo 2.048 puta uz fiksni salt
              „mnemonic” bez memorijske kočnice — GPU farma pogađa milijune
              ljudskih lozinki u sekundi.
            </p>
          </div>
        </div>
      ) : null}

      {activeTab === "budget" ? (
        <div
          aria-labelledby="bip-tab-budget"
          className="mt-6 space-y-5"
          role="tabpanel"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["four", "4 riječi (Granični test)"],
                ["additive", "2 sloja × 4 riječi (Aditivno)"],
                ["five", "5 riječi (×7.772 skok)"],
                ["six", "6 riječi (Osnovna preporuka)"],
                ["eight", "8 riječi (Maksimalna margina)"],
              ] as const
            ).map(([key, label]) => (
              <button
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-xs font-medium transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-sm ${
                  budgetPreset === key
                    ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                    : "bg-background text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                }`}
                key={key}
                onClick={() => setBudgetPreset(key)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-[1.25rem] bg-background/80 px-5 py-6 shadow-[var(--shadow-border)] sm:px-6">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Hashcat 7.0.0 benchmark · 10.000 × NVIDIA RTX 4090 (8.900 $/h)
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <p className="text-xs text-muted-foreground">Entropija</p>
                <p className="mt-1 text-lg font-semibold text-foreground tabular-nums">
                  {budgetDetails.bitsLabel}
                </p>
              </div>
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <p className="text-xs text-muted-foreground">Prostor pretrage</p>
                <p className="mt-1 text-base font-semibold text-primary-strong tabular-nums">
                  {budgetDetails.multiplier}
                </p>
              </div>
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <p className="text-xs text-muted-foreground">
                  Bitcoin Core (~32.888/s)
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {budgetDetails.coreTime}
                </p>
              </div>
              <div className="rounded-xl bg-card px-4 py-3.5 shadow-[var(--shadow-border)]">
                <p className="text-xs text-muted-foreground">
                  GPG simetrični (~15.000/s)
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {budgetDetails.gpgTime}
                </p>
              </div>
            </div>

            <progress
              aria-label="Relativna kriptografska margina"
              className="course-progress mt-5"
              max={100}
              value={budgetDetails.barPercent}
            />

            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {budgetDetails.verdict}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export function CoreDefenseAndRbfLab({
  isCompleted = false,
  onToggleComplete,
}: {
  isCompleted?: boolean
  onToggleComplete?: () => void
} = {}) {
  const showRbfTab = PUBLISHED_MAX_WEEK >= 2
  const [activeTab, setActiveTab] = useState<"entropy" | "rbf">("entropy")
  const [sources, setSources] = useState({
    os: true,
    cpu: true,
    timers: true,
  })
  const [rbfMode, setRbfMode] = useState<"electrum" | "core">("electrum")
  const [rbfStep, setRbfStep] = useState(1)

  const aliveCount =
    Number(sources.os) + Number(sources.cpu) + Number(sources.timers)
  const coreSafe = aliveCount >= 1

  const rbfSteps =
    rbfMode === "electrum"
      ? [
          {
            step: 1,
            title: "1. Korisnik šalje ispravnu transakciju (tx1)",
            body: "Korisnik šalje 0,5 BTC na svoju adresu preko javnog Electrum servera. Zlonamjerni server prima tx1, ali je potiho proguta i NE proslijedi u Bitcoin P2P mrežu.",
          },
          {
            step: 2,
            title: "2. Server ubacuje krivotvorenu tx2 u lokalnu povijest",
            body: "Server vraća sukobljenu nepotvrđenu transakciju tx2 s nevažećim potpisima, gdje je primatelj zamijenjen napadačevom adresom. Lagani SPV klijent ne provjerava potpise u mempoolu.",
          },
          {
            step: 3,
            title: "3. Korisnik vidi da tx stoji i klika „Increase Fee“ (RBF)",
            body: "Transakcija se naravno nikad ne potvrđuje. Korisnik želi ubrzati potvrdu, klika RBF nad podmetnutom tx2 i unosi lozinku za potpis.",
          },
          {
            step: 4,
            title: "4. Korisnik vlastoručno potpisuje krađu sredstava",
            body: "Novčanik uredno potpisuje novu verziju tx2 s napadačevom adresom i server je odmah prosljeđuje rudarima. Cijeli napad zabilježen je u GHSA-6jp4-8v48-cc5v.",
          },
        ]
      : [
          {
            step: 1,
            title: "1. Bitcoin Core šalje tx1 izravno u P2P mrežu",
            body: "Nema posredničkog Electrum indeksnog servera. Tvoj čvor komunicira s više neovisnih P2P čvorova u mreži.",
          },
          {
            step: 2,
            title: "2. Lokalna verifikacija svakog potpisa (libsecp256k1)",
            body: "Kad bi bilo koji čvor pokušao ubaciti tx2 s nevažećim potpisima, Bitcoin Core je trenutno odbacuje i prekida vezu s takvim peerom.",
          },
          {
            step: 3,
            title: "3. RBF mijenja samo tvoju vlastitu valjanu transakciju",
            body: "Ako povećaš naknadu (bumpfee), Bitcoin Core radi isključivo nad vlastitim lokalno verificiranim zapisom u tvojoj bazi.",
          },
          {
            step: 4,
            title: "4. Cijela klasa napada treće strane ne postoji",
            body: "Jednokratni Initial Block Download (IBD) uklanja čitavu kategoriju posredničkog rizika — zauvijek.",
          },
        ]

  return (
    <section
      className="scroll-mt-28 rounded-[1.75rem] bg-card px-5 py-7 shadow-[var(--shadow-border)] sm:px-8 sm:py-9"
      id="lab-core-defense"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <CoursePictogram
            className="mt-0.5"
            size="lg"
            tone="teal"
            topic="dice-entropy"
          />
          <div className="min-w-0 max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              <span>
                {showRbfTab
                  ? "Interaktivni lab 3/3 · Lekcije 1.4B, 2.3 & 2.4"
                  : "Interaktivni lab 3/3 · Lekcija 1.4B"}
              </span>
            </p>
            <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
              {showRbfTab
                ? "Bitcoin Core štit (src/random.cpp) & Electrum RBF zamka"
                : "Bitcoin Core trostruki štit entropije (src/random.cpp)"}
            </h3>
          </div>
        </div>
        <LabCompletionCheckbox
          checked={isCompleted}
          onToggle={onToggleComplete}
        />
      </div>

      {showRbfTab ? (
        <div
          aria-label="Bitcoin Core štit i Electrum RBF simulator"
          className="course-tablist mt-5 gap-1"
          role="tablist"
        >
          {(
            [
              [
                "entropy",
                "core-tab-entropy",
                "1. Kitchen-Sink & AJ Towns (>131.700 BTC)",
              ],
              ["rbf", "core-tab-rbf", "2. Electrum GHSA-6jp4-8v48-cc5v (RBF)"],
            ] as const
          ).map(([key, tabId, label]) => (
            <button
              aria-selected={activeTab === key}
              className="course-tab"
              id={tabId}
              key={key}
              onClick={() => setActiveTab(key)}
              role="tab"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {activeTab === "entropy" || !showRbfTab ? (
        <div
          aria-labelledby={showRbfTab ? "core-tab-entropy" : undefined}
          className="mt-6 space-y-6"
          role={showRbfTab ? "tabpanel" : undefined}
        >
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
            Klikni bilo koji izvor entropije da simuliraš njegov tihi kvar
            (poput Coldcard Yasmarang buga). Bitcoin Coreov SHA-512 / ChaCha20
            mikser ostaje nepredvidiv sve dok radi barem jedan neovisni izvor.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {(
              [
                [
                  "os",
                  "OS CSPRNG (/dev/urandom)",
                  "Entropija Linux kernela",
                  <Lock className="size-4" key="os" />,
                ],
                [
                  "cpu",
                  "CPU RDRAND / RDSEED",
                  "Hardverski šum procesora",
                  <Cpu className="size-4" key="cpu" />,
                ],
                [
                  "timers",
                  "RandAddEvent() Timers",
                  "Visokorezolucijski vremenski šum",
                  <KeyRound className="size-4" key="timers" />,
                ],
              ] as const
            ).map(([key, title, desc, icon]) => {
              const active = sources[key]
              return (
                <button
                  className={`cursor-pointer rounded-[1.25rem] px-5 py-4 text-left shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none ${
                    active
                      ? "bg-background text-foreground"
                      : "bg-destructive/10 text-foreground"
                  }`}
                  key={key}
                  onClick={() =>
                    setSources((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  type="button"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      {icon}
                      <span>{title}</span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-chart-2/15 text-chart-2"
                          : "bg-destructive/15 text-destructive"
                      }`}
                    >
                      {active ? "AKTIVNO" : "KVAR"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{desc}</p>
                </button>
              )
            })}
          </div>

          <div
            className={`rounded-[1.25rem] px-5 py-4 shadow-[var(--shadow-border)] sm:px-6 ${
              coreSafe ? "bg-chart-2/10" : "bg-destructive/12"
            }`}
          >
            <div className="flex items-start gap-3">
              {coreSafe ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-chart-2" />
              ) : (
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-destructive" />
              )}
              <div className="text-sm leading-7 text-foreground">
                <p className="font-semibold">
                  {coreSafe
                    ? `Bitcoin Core src/random.cpp (SHA-512 + ChaCha20): SIGURAN (${aliveCount}/3 izvora aktivno)`
                    : "Sva 3 izvora isključena — nijedan sustav ne može stvoriti entropiju ni iz čega."}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {coreSafe
                    ? "Za razliku od novčanika koji ovise o jednoj funkciji (Yasmarang, CryptoJS ili Mersenne Twister), kvar jednog izvora ne razbija izlaznu entropiju. Uz to, libsecp256k1 koristi RFC 6979 i BIP-340 sintetičke nonceove."
                    : "U stvarnosti na Linuxu na generičkom hardveru neovisna kombinacija kernela, procesora i tajminga sprječava pojedinačnu točku kvara."}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.25rem] bg-background/85 shadow-[var(--shadow-border)]">
            <div
              className="flex items-center gap-2.5 border-b border-border/70 bg-card/80 px-4 py-3"
              id="aj-towns-caption"
            >
              <CoursePictogram size="xs" tone="espresso" topic="table-grid" />
              <p className="text-xs font-semibold leading-5 text-foreground">
                Dokumentirani propusti PRNG-a i noncea u novčanicima
                (kompilacija AJ Townsa — Delving Bitcoin, 22.12.2026.)
              </p>
            </div>
            <div
              aria-labelledby="aj-towns-caption"
              className="course-table-region"
              role="region"
              tabIndex={0}
            >
              <table
                aria-labelledby="aj-towns-caption"
                className="w-full min-w-[38rem] border-collapse text-left text-xs sm:text-sm"
              >
                <thead>
                  <tr className="border-b border-border/80 bg-muted/65 text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Slučaj (AJ Towns)
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Šteta
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Što je zakazalo u novčaniku
                    </th>
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Izvor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ajTownsCases.map((item) => (
                    <tr
                      className="border-b border-border/50 last:border-b-0"
                      key={item.incident}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        <div>{item.incident}</div>
                        <div className="text-xs text-muted-foreground tabular-nums">
                          {item.date} · {item.category}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-destructive tabular-nums">
                        {item.loss}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {item.failureMechanism}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          className="font-medium text-primary-strong underline underline-offset-4 hover:text-foreground"
                          href={item.sourceUrl}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {item.sourceLabel}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {showRbfTab && activeTab === "rbf" ? (
        <div
          aria-labelledby="core-tab-rbf"
          className="mt-6 space-y-5"
          role="tabpanel"
        >
          <div className="flex flex-wrap gap-2">
            <button
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-xs font-medium transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-sm ${
                rbfMode === "electrum"
                  ? "bg-destructive text-white"
                  : "bg-background text-foreground shadow-[var(--shadow-border)]"
              }`}
              onClick={() => {
                setRbfMode("electrum")
                setRbfStep(1)
              }}
              type="button"
            >
              Lagani novčanik (Electrum ≤ 4.8.2 + javni server)
            </button>
            <button
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-xs font-medium transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none sm:text-sm ${
                rbfMode === "core"
                  ? "bg-chart-2 text-white"
                  : "bg-background text-foreground shadow-[var(--shadow-border)]"
              }`}
              onClick={() => {
                setRbfMode("core")
                setRbfStep(1)
              }}
              type="button"
            >
              Bitcoin Core Full Node (Izravna P2P provjera)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {rbfSteps.map((item) => {
              const active = rbfStep === item.step
              return (
                <button
                  className={`min-h-11 cursor-pointer rounded-xl px-4 py-3 text-left text-xs font-semibold shadow-[var(--shadow-border)] transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:transition-none ${
                    active
                      ? rbfMode === "electrum"
                        ? "bg-destructive/15 text-foreground"
                        : "bg-chart-2/15 text-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground"
                  }`}
                  key={item.step}
                  onClick={() => setRbfStep(item.step)}
                  type="button"
                >
                  Korak {item.step} / 4
                </button>
              )
            })}
          </div>

          {rbfSteps
            .filter((item) => item.step === rbfStep)
            .map((current) => (
              <div
                className="rounded-[1.25rem] bg-background/85 px-5 py-6 shadow-[var(--shadow-border)] sm:px-6"
                key={current.step}
              >
                <h4 className="text-lg font-semibold text-foreground">
                  {current.title}
                </h4>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  {current.body}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-card px-4 py-2 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-transform active:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none"
                      disabled={rbfStep <= 1}
                      onClick={() =>
                        setRbfStep((prev) => Math.max(1, prev - 1))
                      }
                      type="button"
                    >
                      ← Prethodni
                    </button>
                    <button
                      className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-[var(--cta-bg)] px-4 py-2 text-xs font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-transform active:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none"
                      disabled={rbfStep >= 4}
                      onClick={() =>
                        setRbfStep((prev) => Math.min(4, prev + 1))
                      }
                      type="button"
                    >
                      Sljedeći korak →
                    </button>
                  </div>
                  <a
                    className="text-xs font-medium text-primary-strong underline underline-offset-4 hover:text-foreground"
                    href="https://github.com/spesmilo/electrum/security/advisories/GHSA-6jp4-8v48-cc5v"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Primarni izvor: GHSA-6jp4-8v48-cc5v
                  </a>
                </div>
              </div>
            ))}
        </div>
      ) : null}
    </section>
  )
}
