import { ArrowUpRight, Coffee, Send } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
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
    text: "Prijavi grešku, predloži članak, dodaj bilješke za podcast, predloži lokalni susret, pošalji prijevod ili pomozi oko koda.",
  },
  {
    title: "2. Otvori GitHub issue",
    text: "Izaberi predložak koji najbolje odgovara doprinosu. Dodaj link, kratki opis i izvor.",
  },
  {
    title: "3. Za veće izmjene pošalji pull request",
    text: "Napravi malu i jasnu promjenu i napiši što si promijenio i provjerio.",
  },
] as const

export function ContributePage() {
  usePageMeta(
    "Doprinesi | DvadesetJedan",
    "Načini kako doprinijeti DvadesetJedan zajednici kroz članke, prijevode, susrete, kod i Bitcoin resurse.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
                primary
              >
                Telegram grupa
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
          intro="Članci, prijevodi, susreti, bilješke za podcast, ispravci grešaka i kod — sve nastaje kroz zajednicu."
          title="Doprinesi"
          visual={{
            src: "/images/pages/doprinesi.webp",
            alt: "Radni stol s nalivperom, uvezanim stranicama i kamenim lukom",
          }}
        />

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] sm:px-8">
          <ul className="grid gap-3 text-sm leading-7 text-foreground md:grid-cols-2 sm:text-base">
            {contributionItems.map((item) => (
              <li className="flex items-center gap-3" key={item}>
                <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              external
              href={communityHref()}
              icon={<Send className="size-4" />}
            >
              Javi se u Telegramu
            </ActionButton>
            <ActionButton external href={GITHUB_URL} icon={<GitHubIcon />}>
              GitHub repozitorij
            </ActionButton>
          </div>
        </section>

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
            GitHub
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-foreground">
            Kako doprinijeti preko GitHuba
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {githubContributionSteps.map((step) => (
              <article
                className="rounded-[1.2rem] bg-background/80 px-5 py-4 shadow-[var(--shadow-border)]"
                key={step.title}
              >
                <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
            >
              Otvori issue
            </ActionButton>
            <ActionButton
              external
              href={GITHUB_PULLS_URL}
              icon={<GitHubIcon />}
            >
              Pull requestovi
            </ActionButton>
          </div>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                Pokreni lokalno druženje
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                Dvoje ljudi na kavi već je meetup. Pokreni druženje u svom gradu
                i javi se u Telegramu.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <ActionButton
                href={START_MEETUP_URL}
                icon={<Coffee className="size-4" />}
              >
                Pokreni susret
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Telegram grupa
              </ActionButton>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                Predloži projekt iz zajednice
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                Bitcoin-only projekt, prijevod, edukacija ili alat iz regije.
              </p>
            </div>
            <div className="mt-5">
              <ActionButton
                external
                href={COMMUNITY_PROJECT_ISSUE_URL}
                icon={<ArrowUpRight className="size-4" />}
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
