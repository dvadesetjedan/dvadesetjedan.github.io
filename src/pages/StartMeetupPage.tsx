import { useEffect, useState } from "react"
import {
  ArrowUpRight,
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
} from "@/data/site"
import { communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const meetupSteps = [
  {
    title: "Odaberi jednostavno javno mjesto",
    text: "Kafić, pivnica ili mirniji kutak s dovoljno svjetla i prostora za razgovor. Ne trebaš unajmljivati dvoranu.",
  },
  {
    title: "Odredi jasan datum i vrijeme",
    text: "Radni dan navečer ili subota ujutro najlakše se uklope ljudima u tjedan. Drži prvi termin na 60 do 90 minuta.",
  },
  {
    title: "Objavi kratku najavu u Telegram grupi",
    text: "Napiši grad, datum, vrijeme i javnu lokaciju. Ako želiš da najava stoji i na stranici, pošalji prijedlog preko GitHub predloška.",
  },
  {
    title: "Ponesi stolnu karticu ili oznaku",
    text: "Isprintaj DvadesetJedan stolnu karticu s QR kodom ili unaprijed napiši po čemu će te ljudi prepoznati za stolom.",
  },
  {
    title: "Dođi bez pritiska",
    text: "Nema potrebe za prezentacijama ni programom. Razgovor o Bitcoinu, sigurnosti i iskustvima kreće sam od sebe.",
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

export function StartMeetupPage() {
  usePageMeta(
    "Pokreni meetup | DvadesetJedan",
    "Praktični vodič kako pokrenuti Bitcoin kavu u svom gradu: 5 koraka, pravila zajednice, predložak najave i stolna kartica za ispis.",
  )

  const [cityName, setCityName] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const displayCity = cityName.trim() || "[Grad]"
  const announcementText = `Pozdrav ekipa! U gradu ${displayCity} organiziram malu Bitcoin-only kavu [dan/datum] u [vrijeme] na lokaciji [kafić]. Svi su dobrodošli, posebno početnici. Svatko plaća svoje piće, bez fotkanja bez pristanka i bez crypto hypea. Javite se u komentar ako dolazite!`

  const githubPrefillUrl = cityName.trim()
    ? `${CITY_MEETUP_ISSUE_URL}&title=${encodeURIComponent(`[${cityName.trim()}]: Prva Bitcoin kava`)}&city=${encodeURIComponent(cityName.trim())}`
    : CITY_MEETUP_ISSUE_URL

  const copyAnnouncement = async () => {
    try {
      await navigator.clipboard.writeText(announcementText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Layout>
      <main className="meetup-print-scope mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href={EVENTS_URL}>Događaji</BackLink>

        <PageHero
          actions={
            <>
              <ActionButton
                external
                href={githubPrefillUrl}
                icon={<ArrowUpRight className="size-4" />}
                primary
              >
                Predloži grad na GitHubu
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Javi se u Telegram
              </ActionButton>
            </>
          }
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Brzi pregled
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-foreground">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Format</span>
                  <span className="font-semibold tabular-nums">5 koraka</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Minimum</span>
                  <span className="font-semibold tabular-nums">
                    2 osobe = meetup
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Materijal</span>
                  <span className="font-semibold">A4/A5 QR kartica</span>
                </li>
              </ul>
            </div>
          }
          eyebrow="Meetup Starter Kit"
          intro="Ne trebaš dvoranu, sponzore ni predavanje. Dvoje ljudi na kavi već je pravi Bitcoin meetup. Evo konkretnog načina kako krenuti mirno, javno i bez komplikacija."
          title="Pokreni Bitcoin kavu u svom gradu."
        />

        <section className="mt-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
              Korak po korak
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              5 koraka do prvog druženja
            </h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {meetupSteps.map((step, index) => (
              <article
                className={`rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] ${
                  index < 2 ? "lg:col-span-3" : "lg:col-span-2"
                }`}
                key={step.title}
              >
                <span className="inline-flex h-8 items-center rounded-full bg-primary/14 px-3 text-xs font-semibold tracking-[0.12em] text-primary-strong tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-6 shrink-0 text-primary-strong" />
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Kultura DvadesetJedan druženja
            </h2>
          </div>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
            Jednostavna pravila štite i domaćina i nove ljude koji dolaze prvi
            put.
          </p>
          <ul className="mt-6 grid gap-3 text-base leading-8 text-foreground md:grid-cols-2">
            {cultureRules.map((rule) => (
              <li
                className="flex gap-3 rounded-[1.125rem] bg-background/75 px-4 py-3.5 text-sm leading-7 shadow-[var(--shadow-border)]"
                key={rule}
              >
                <Coffee className="mt-1.5 size-4 shrink-0 text-primary-strong" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
              Gotov tekst za Telegram
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Predložak najave
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Upiši naziv svog grada, kopiraj poruku i pošalji je u Telegram
              grupu.
            </p>

            <label
              className="mt-5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
              htmlFor="meetup-city-input"
            >
              Tvoj grad (opcionalno)
            </label>
            <input
              className="mt-2 min-h-11 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              id="meetup-city-input"
              onChange={(event) => setCityName(event.target.value)}
              placeholder="npr. Zagreb, Split, Novi Sad, Ljubljana…"
              type="text"
              value={cityName}
            />

            <blockquote className="mt-5 rounded-[1.125rem] bg-background px-5 py-4 text-sm leading-7 text-foreground shadow-[var(--shadow-border)]">
              {announcementText}
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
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
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Otvori Telegram grupu
              </ActionButton>
            </div>
          </div>

          <div className="meetup-print-sheet rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8">
            <div className="meetup-print-hide">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                Prepoznatljiv stol
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.04em] text-foreground">
                Stolna kartica za ispis
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Preuzmi i ispiši na običan A4 ili A5 papir, presavij po
                središnjoj liniji i postavi na stol. QR kod vodi izravno na
                početnički vodič{" "}
                <span className="font-medium text-foreground">
                  dvadesetjedan.com/pocni-ovdje/
                </span>
                .
              </p>
            </div>

            <figure className="meetup-print-card mt-6 flex items-center justify-center rounded-[1.25rem] bg-[#ebe2d5] p-5 dark:bg-[#14100d] sm:p-7">
              <img
                alt="DvadesetJedan stolna kartica za ispis — 21 Bitcoin kava sa skenabilnim QR kodom za početni vodič"
                className="max-h-[25rem] w-auto rounded-lg bg-white object-contain shadow-[0_14px_34px_rgba(30,20,10,0.16)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
                height={1188}
                src="/files/dvadesetjedan-stolna-kartica.svg"
                width={840}
              />
            </figure>

            <div className="meetup-print-hide mt-6 flex flex-wrap gap-3">
              <a
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none"
                download="dvadesetjedan-stolna-kartica.svg"
                href="/files/dvadesetjedan-stolna-kartica.svg"
              >
                <Download className="size-4" />
                <span>Preuzmi stolnu karticu (SVG)</span>
              </a>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none"
                onClick={() => window.print()}
                type="button"
              >
                <Printer className="size-4" />
                <span>Ispiši stolnu karticu</span>
              </button>
              <ActionButton
                href={CITIES_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Pregledaj gradove
              </ActionButton>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  )
}
