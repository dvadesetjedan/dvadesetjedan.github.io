import { useEffect, useState, useSyncExternalStore } from "react"
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Coffee,
  Copy,
  Download,
  Printer,
  Send,
  ShieldCheck,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import {
  CITIES_URL,
  CITY_MEETUP_ISSUE_URL,
  EVENTS_URL,
  MEETUPS_TELEGRAM_URL,
} from "@/data/site"
import { usePageMeta } from "@/lib/usePageMeta"

const meetupSteps = [
  {
    title: "Odaberi jednostavno javno mjesto",
    text: "Kafić, pivnica ili mirniji kutak s dovoljno svjetla i prostora za razgovor. Ne trebaš unajmljivati dvoranu.",
  },
  {
    title: "Odredi jasan datum i vrijeme",
    text: "Radni dan navečer ili subota ujutro najlakše se uklope u raspored. Drži prvi termin na 60 do 90 minuta.",
  },
  {
    title: "Objavi kratku najavu u Telegramu",
    text: "Napiši grad, datum, vrijeme i javnu lokaciju u Telegram temi za susrete.",
  },
  {
    title: "Ponesi stolnu karticu ili oznaku",
    text: "Isprintaj DvadesetJedan stolnu karticu s QR kodom ili napiši po čemu će te ljudi prepoznati za stolom.",
  },
  {
    title: "Dođi bez pritiska",
    text: "Nema potrebe za prezentacijama ni programom. Razgovor o Bitcoinu i iskustvima kreće sam od sebe.",
  },
] as const

const cultureRules = [
  "Dvoje ljudi na kavi već je potpuno legitiman Bitcoin meetup.",
  "100 % Bitcoin-only — bez altcoina, tokena, prodaje projekata i investicijskih savjeta.",
  "Privatnost na prvom mjestu — bez fotografiranja lica bez izričitog pristanka svake osobe za stolom.",
  "Svatko plaća svoje piće — bez ulaznica, bez sponzora i bez skrivenih obveza.",
  "Početnici su uvijek dobrodošli — nema glupih pitanja i nitko ne mora već imati bitcoin.",
  "Ne dijeli kućne adrese, seed phraseove, iznose ni osjetljive osobne podatke.",
] as const

function formatCroatianDate(isoDate: string) {
  if (!isoDate) return ""
  const [y, m, d] = isoDate.split("-").map(Number)
  if (!y || !m || !d) return isoDate
  return `${d}. ${m}. ${y}.`
}

function buildClientIcs({
  city,
  dateIso,
  time,
  venue,
}: {
  city: string
  dateIso: string
  time: string
  venue: string
}) {
  const cleanDate = dateIso.replace(/-/g, "")
  const [hh = "19", mm = "00"] = time.split(":")
  const startHour = Number(hh)
  const endHour = (startHour + 2) % 24
  const dtStart = `${cleanDate}T${String(startHour).padStart(2, "0")}${mm}00`
  const dtEnd = `${cleanDate}T${String(endHour).padStart(2, "0")}${mm}00`
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
  const title = `Bitcoin kava — ${city}`
  const loc = venue ? `${venue}, ${city}` : city

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DvadesetJedan//Meetup Starter Kit//HR",
    "BEGIN:VEVENT",
    `UID:dvadesetjedan-${cleanDate}-${city.toLowerCase().replace(/[^a-z0-9]/g, "")}@dvadesetjedan.com`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc}`,
    "DESCRIPTION:Bitcoin-only kava zajednice DvadesetJedan. Svatko plaća svoje piće, početnici dobrodošli.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}

const subscribeEmpty = () => () => {}

export function StartMeetupPage() {
  usePageMeta(
    "Pokreni meetup | DvadesetJedan",
    "Dvoje ljudi na kavi već je meetup. Sastavi najavu za Telegram, preuzmi .ics pozivnicu i ispiši stolnu karticu.",
  )

  const urlCityParam = useSyncExternalStore(
    subscribeEmpty,
    () => new URLSearchParams(window.location.search).get("grad") ?? "",
    () => "",
  )
  const [cityInput, setCityInput] = useState<string | null>(null)
  const cityName = cityInput ?? urlCityParam
  const setCityName = (value: string) => setCityInput(value)
  const [dateIso, setDateIso] = useState("")
  const [time, setTime] = useState("19:00")
  const [venue, setVenue] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const displayCity = cityName.trim() || "[Grad]"
  const displayDate = dateIso ? formatCroatianDate(dateIso) : "[dan/datum]"
  const displayTime = time.trim() || "19:00"
  const displayVenue = venue.trim() || "[kafić]"

  const announcementText = `Pozdrav ekipa! U gradu ${displayCity} organiziram malu Bitcoin-only kavu ${displayDate} u ${displayTime} na lokaciji ${displayVenue}. Svi su dobrodošli, posebno početnici. Svatko plaća svoje piće, bez fotkanja bez pristanka i bez crypto hypea. Javite se ako dolazite!`

  const githubPrefillUrl = cityName.trim()
    ? `${CITY_MEETUP_ISSUE_URL}&title=${encodeURIComponent(`[${cityName.trim()}]: Prva Bitcoin kava`)}&city=${encodeURIComponent(cityName.trim())}`
    : CITY_MEETUP_ISSUE_URL

  const canDownloadIcs = Boolean(cityName.trim() && dateIso)

  const copyAnnouncement = async () => {
    try {
      await navigator.clipboard.writeText(announcementText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const downloadIcs = () => {
    if (!canDownloadIcs) return
    const content = buildClientIcs({
      city: cityName.trim(),
      dateIso,
      time: displayTime,
      venue: venue.trim(),
    })
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bitcoin-kava-${cityName.trim().toLowerCase().replace(/\s+/g, "-")}-${dateIso}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Layout>
      <main className="meetup-print-scope mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <BackLink href={EVENTS_URL}>Zajednica i susreti</BackLink>

        <PageHero
          actions={
            <>
              <ActionButton
                href="#najava"
                icon={<Coffee className="size-4" />}
                primary
              >
                Sastavi najavu
              </ActionButton>
              <ActionButton
                external
                href={MEETUPS_TELEGRAM_URL}
                icon={<Send className="size-4" />}
              >
                Telegram za susrete
              </ActionButton>
            </>
          }
          compact
          intro="Ne trebaš dvoranu, sponzore ni predavanje. Ispuni grad, datum i kafić, kopiraj poruku i ubaci je u Telegram."
          title="Dvoje ljudi na kavi već je meetup."
        />

        {/* Tool First: Live Invitation Builder + Printable Table Card */}
        <section
          className="mt-8 grid scroll-mt-24 gap-6 lg:grid-cols-2"
          id="najava"
        >
          <div className="rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              1. Gotova najava za Telegram
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-foreground">
              Sastavi pozivnicu za 60 sekundi
            </h2>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  htmlFor="meetup-city-input"
                >
                  Grad
                </label>
                <input
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="meetup-city-input"
                  onChange={(event) => setCityName(event.target.value)}
                  placeholder="npr. Zagreb, Rijeka, Novi Sad"
                  type="text"
                  value={cityName}
                />
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  htmlFor="meetup-venue-input"
                >
                  Kafić / lokacija
                </label>
                <input
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="meetup-venue-input"
                  onChange={(event) => setVenue(event.target.value)}
                  placeholder="npr. Caffe Bar XYZ"
                  type="text"
                  value={venue}
                />
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  htmlFor="meetup-date-input"
                >
                  Datum
                </label>
                <input
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="meetup-date-input"
                  onChange={(event) => setDateIso(event.target.value)}
                  type="date"
                  value={dateIso}
                />
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                  htmlFor="meetup-time-input"
                >
                  Vrijeme
                </label>
                <input
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="meetup-time-input"
                  onChange={(event) => setTime(event.target.value)}
                  type="time"
                  value={time}
                />
              </div>
            </div>

            <blockquote className="mt-5 rounded-[1.125rem] bg-background px-5 py-4 text-sm leading-7 text-foreground shadow-[var(--shadow-border)]">
              {announcementText}
            </blockquote>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
                onClick={() => void copyAnnouncement()}
                type="button"
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                <span>{copied ? "Kopirano" : "Kopiraj najavu"}</span>
              </button>

              <ActionButton
                external
                href={MEETUPS_TELEGRAM_URL}
                icon={<Send className="size-4" />}
              >
                Objavi u Telegramu
              </ActionButton>

              <button
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                disabled={!canDownloadIcs}
                onClick={downloadIcs}
                title={
                  canDownloadIcs
                    ? "Preuzmi .ics pozivnicu za kalendar"
                    : "Upiši grad i datum za .ics datoteku"
                }
                type="button"
              >
                <CalendarDays className="size-4" />
                <span>Preuzmi .ics</span>
              </button>
            </div>

            <p className="mt-5 border-t border-border/60 pt-4 text-xs text-muted-foreground">
              Želiš da najava stoji i na webu?{" "}
              <a
                className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-strong"
                href={githubPrefillUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Pošalji prijedlog na GitHubu
              </a>
              .
            </p>
          </div>

          <div className="meetup-print-sheet rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
            <div className="meetup-print-hide">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                2. Prepoznatljiv stol
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                Stolna kartica za ispis
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Ispiši na običan A4 ili A5 papir, presavij po sredini i stavi na
                stol da te ljudi odmah nađu.
              </p>
            </div>

            <figure className="meetup-print-card mt-5 flex items-center justify-center rounded-[1.25rem] bg-secondary p-5 sm:p-6">
              <img
                alt="DvadesetJedan stolna kartica za ispis — 21 Bitcoin kava sa skenabilnim QR kodom"
                className="max-h-[21rem] w-auto rounded-lg bg-white object-contain shadow-[0_14px_34px_rgba(0,0,0,0.2)]"
                height={1188}
                src="/files/dvadesetjedan-stolna-kartica.svg"
                width={840}
              />
            </figure>

            <div className="meetup-print-hide mt-5 flex flex-wrap gap-2.5">
              <a
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
                download="dvadesetjedan-stolna-kartica.svg"
                href="/files/dvadesetjedan-stolna-kartica.svg"
              >
                <Download className="size-4" />
                <span>Preuzmi SVG</span>
              </a>
              <button
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                onClick={() => window.print()}
                type="button"
              >
                <Printer className="size-4" />
                <span>Ispiši</span>
              </button>
              <ActionButton
                href={CITIES_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Gradovi
              </ActionButton>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
            5 koraka do prvog druženja
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {meetupSteps.map((step, index) => (
              <article
                className={`rounded-[1.35rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] ${
                  index < 2 ? "lg:col-span-3" : "lg:col-span-2"
                }`}
                key={step.title}
              >
                <span className="inline-flex h-7 items-center rounded-full bg-primary/14 px-2.5 text-xs font-semibold tracking-[0.12em] text-primary-strong tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-[-0.025em] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="size-5 shrink-0 text-primary-strong" />
            <h2 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">
              Pravila druženja
            </h2>
          </div>
          <ul className="mt-5 grid gap-3 text-sm leading-6 text-foreground md:grid-cols-2">
            {cultureRules.map((rule) => (
              <li
                className="flex gap-2.5 rounded-[1rem] bg-background/75 px-4 py-3 shadow-[var(--shadow-border)]"
                key={rule}
              >
                <Coffee className="mt-1 size-4 shrink-0 text-primary-strong" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  )
}
