import { ArrowUpRight, Coffee, Send } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import {
  COMMUNITY_PROJECT_ISSUE_URL,
  GITHUB_URL,
  START_MEETUP_URL,
  contributionItems,
} from "@/data/site"
import { communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const GITHUB_ISSUES_URL = `${GITHUB_URL}/issues/new/choose`
const GITHUB_PULLS_URL = `${GITHUB_URL}/pulls`

const githubContributionSteps = [
  {
    title: "1. Odaberi što želiš doprinijeti",
    text: "Možeš prijaviti grešku, predložiti članak, dodati shownotes, predložiti lokalni susret, poslati prijevod ili pomoći oko koda.",
  },
  {
    title: "2. Otvori GitHub issue",
    text: "Izaberi predložak koji najbolje odgovara doprinosu. Upiši samo javne i provjerene podatke: link, kontekst, izvor i što predlažeš.",
  },
  {
    title: "3. Za veće izmjene pošalji pull request",
    text: "Ako mijenjaš datoteke, napravi malu i jasnu promjenu. U opisu napiši što je promijenjeno i koje si provjere pokrenuo.",
  },
  {
    title: "4. Ostani blizu Bitcoin-only smjera",
    text: "Ne dodaj trading signale, tokene, privatne kontakte, neprovjerene datume, lokacije ili tvrdnje koje zajednica ne može provjeriti.",
  },
] as const

export function ContributePage() {
  usePageMeta(
    "Doprinesi | DvadesetJedan",
    "Načini kako doprinijeti DvadesetJedan zajednici kroz članke, prijevode, događaje, kod i kvalitetne Bitcoin resurse.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          actions={
            <>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
                primary
              >
                Javi se u Telegram grupi
              </ActionButton>
              <ActionButton
                external
                href={GITHUB_ISSUES_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Otvori GitHub issue
              </ActionButton>
            </>
          }
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Otvoreni doprinos
              </p>
              <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                Bez koda ili kroz PR
              </p>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                Svaki prijedlog ide na javnu provjeru kroz Telegram ili GitHub
                predloške.
              </p>
            </div>
          }
          eyebrow="Doprinesi"
          intro="DvadesetJedan raste kroz doprinos zajednice. Možeš pomoći pisanjem članaka, prijevodima, organizacijom lokalnih druženja, prijavom grešaka, dizajnom, tehničkim poboljšanjima ili dijeljenjem kvalitetnih Bitcoin resursa."
          title="Doprinesi DvadesetJedan"
        />

        <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
          <ul className="grid gap-3 text-base leading-8 text-muted-foreground md:grid-cols-2">
            {contributionItems.map((item) => (
              <li className="flex gap-3" key={item}>
                <ArrowUpRight className="mt-1.5 size-4 shrink-0 text-primary-strong" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              external
              href={communityHref()}
              icon={<Send className="size-4" />}
              primary
            >
              Javi se u Telegram grupi
            </ActionButton>
            <ActionButton external href={GITHUB_URL} icon={<GitHubIcon />}>
              Otvori GitHub repozitorij
            </ActionButton>
          </div>
        </section>

        <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
              GitHub
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Kako doprinijeti preko GitHuba
            </h2>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              Ne moraš biti programer. GitHub može služiti kao uredno mjesto za
              prijavu greške, prijedlog teme, dodavanje izvora, shownotesa,
              prijevoda ili lokalnog događaja. Najvažnije je da doprinos bude
              konkretan, provjerljiv i Bitcoin-only.
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {githubContributionSteps.map((step) => (
              <article
                className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6"
                key={step.title}
              >
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              external
              href={GITHUB_ISSUES_URL}
              icon={<ArrowUpRight className="size-4" />}
              primary
            >
              Otvori GitHub issue
            </ActionButton>
            <ActionButton
              external
              href={GITHUB_PULLS_URL}
              icon={<GitHubIcon />}
            >
              Pogledaj pull requestove
            </ActionButton>
          </div>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                Pokreni lokalno druženje
              </h2>
              <p className="mt-3 text-base leading-8 text-muted-foreground">
                Ako u tvom gradu postoji nekoliko ljudi koji žele mirno
                razgovarati o Bitcoinu, to je dovoljno za početak. Preuzmi
                stolnu karticu i javi se u Telegram grupi.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ActionButton
                href={START_MEETUP_URL}
                icon={<Coffee className="size-4" />}
                primary
              >
                Otvori Meetup Starter Kit
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Predloži događaj
              </ActionButton>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                Predloži projekt iz zajednice
              </h2>
              <p className="mt-3 text-base leading-8 text-muted-foreground">
                Projekt mora biti Bitcoin-only ili jasno koristan za Bitcoin
                edukaciju, lokalnu zajednicu ili otvoreni Bitcoin signal.
                Objavljujemo samo javne podatke za koje autor ili tim daju
                pristanak.
              </p>
            </div>
            <div className="mt-6">
              <ActionButton
                external
                href={COMMUNITY_PROJECT_ISSUE_URL}
                icon={<ArrowUpRight className="size-4" />}
                primary
              >
                Predloži projekt
              </ActionButton>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  )
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 .5A12 12 0 0 0 8.21 23.9c.6.11.82-.26.82-.58v-2.05c-3.34.73-4.04-1.42-4.04-1.42-.55-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.72.08-.72 1.2.09 1.83 1.2 1.83 1.2 1.07 1.8 2.8 1.28 3.48.98.11-.76.42-1.28.76-1.57-2.67-.3-5.48-1.31-5.48-5.85 0-1.29.47-2.34 1.24-3.16-.12-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.2a11.6 11.6 0 0 1 6 0c2.28-1.52 3.29-1.2 3.29-1.2.67 1.65.25 2.88.13 3.18.78.82 1.24 1.87 1.24 3.16 0 4.55-2.82 5.54-5.5 5.84.43.36.82 1.08.82 2.18v3.23c0 .32.21.69.83.58A12 12 0 0 0 12 .5" />
    </svg>
  )
}
