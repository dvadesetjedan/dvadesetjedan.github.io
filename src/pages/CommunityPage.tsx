import {
  ArrowUpRight,
  Calendar,
  Coffee,
  Megaphone,
  PlayCircle,
  Rss,
  Send,
  ShieldCheck,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import {
  COMMUNITY_PROJECT_ISSUE_URL,
  COMMUNITY_PROJECTS_URL,
  GITHUB_URL,
  LIVESTREAM_URL,
  START_MEETUP_URL,
  TELEGRAM_ANNOUNCEMENTS_URL,
  X_URL,
  YOUTUBE_URL,
} from "@/data/site"
import { communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const principles = [
  "Bitcoin-only: bez altcoina, tokena i trading signala.",
  "Obrazovanje prije akcije: prvo razumij osnove i sigurnost.",
  "Početnici su dobrodošli, ali scamovi i obećanja zarade nisu.",
  "Ne dijeli seed phrase, iznose, privatne podatke ni osjetljive planove.",
  "Pitanja su dobrodošla kada su konkretna, strpljiva i dobronamjerna.",
] as const

export function CommunityPage() {
  usePageMeta(
    "Zajednica | DvadesetJedan",
    "Ulaz u DvadesetJedan zajednicu: Telegram grupa i kanal za najave, YouTube, X, RSS, kalendar događaja i Bitcoin-only pravila.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Kamo prvo ući
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Razgovor</span>
                  <span className="font-semibold text-foreground">
                    Telegram grupa
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Samo najave</span>
                  <span className="font-semibold text-foreground">
                    Telegram kanal
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Uživo</span>
                  <span className="font-semibold text-foreground">
                    YouTube & gradovi
                  </span>
                </li>
              </ul>
            </div>
          }
          eyebrow="Zajednica"
          intro="Odaberi ritam koji ti odgovara: otvoreni razgovor u Telegram grupi, tihi kanal samo za najave, nedjeljni livestreamovi na YouTubeu ili kratke objave na X-u. Fokus ostaje strogo Bitcoin-only."
          title="Otvoreni Bitcoin prostor za regiju."
        />

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                Chat i dogovori
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                Telegram grupa — Otvoreni razgovor
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Glavni prostor za pitanja početnika, svakodnevnu razmjenu
                iskustava i spontane dogovore za druženja po gradovima.
              </p>
            </div>
            <div className="mt-6">
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
                primary
              >
                Uđi u Telegram grupu
              </ActionButton>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Tiho · bez chata
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                Telegram kanal — Samo najave
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Ako želiš pratiti samo obavijesti o novim livestreamovima,
                člancima i potvrđenim druženjima bez praćenja grupnog chata.
              </p>
            </div>
            <div className="mt-6">
              <ActionButton
                external
                href={TELEGRAM_ANNOUNCEMENTS_URL}
                icon={<Megaphone className="size-4" />}
              >
                Otvori kanal za najave
              </ActionButton>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Video i arhiva
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                YouTube livestream i arhiva
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Redovni razgovori o Bitcoinu, vijestima tjedna i pitanjima iz
                zajednice. Sve epizode s bilješkama dostupne su i na stranici.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ActionButton
                external
                href={YOUTUBE_URL}
                icon={<PlayCircle className="size-4" />}
              >
                YouTube kanal
              </ActionButton>
              <ActionButton
                href={LIVESTREAM_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Arhiva na webu
              </ActionButton>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Javne objave
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                X (@dvadesetjedan21)
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Kratke objave, podsjetnici za livestream, najave lokalnih
                okupljanja i dijeljenje tekstova na našem jeziku.
              </p>
            </div>
            <div className="mt-6">
              <ActionButton
                external
                href={X_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Prati @dvadesetjedan21
              </ActionButton>
            </div>
          </article>
        </section>

        <section className="mt-6 rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] sm:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                Pretplati se bez algoritma
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Izravni RSS za čitače, zajednički kalendar događaja i vodič za
                pokretanje prve Bitcoin kave.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ActionButton href="/rss.xml" icon={<Rss className="size-4" />}>
                RSS feed
              </ActionButton>
              <ActionButton
                download="dvadesetjedan-svi-dogadaji.ics"
                href="/calendars/dvadesetjedan-svi-dogadaji.ics"
                icon={<Calendar className="size-4" />}
              >
                Kalendar događaja (.ics)
              </ActionButton>
              <ActionButton
                href={START_MEETUP_URL}
                icon={<Coffee className="size-4" />}
              >
                Pokreni meetup
              </ActionButton>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            Načela zajednice
          </h2>
          <ul className="mt-6 grid gap-3 text-base leading-8 text-muted-foreground md:grid-cols-2">
            {principles.map((principle) => (
              <li className="flex gap-3" key={principle}>
                <ShieldCheck className="mt-1.5 size-4 shrink-0 text-primary-strong" />
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            Kako postaviti dobro pitanje
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
            Napiši što pokušavaš razumjeti, što si već pročitao ili probao i
            gdje je zapelo. Ne šalji privatne ključeve, seed phrase, screenshot
            stanja računa ili osobne dokumente.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              external
              href={communityHref()}
              icon={<Send className="size-4" />}
              primary
            >
              Pitaj u Telegramu
            </ActionButton>
            <ActionButton
              external
              href={GITHUB_URL}
              icon={<ArrowUpRight className="size-4" />}
            >
              GitHub
            </ActionButton>
          </div>
        </section>

        <section className="mt-8 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            Imaš projekt koji treba biti ovdje?
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
            Ako radiš Bitcoin-only projekt, prijevod, edukaciju, meetup, video
            kanal ili korisne upute, možeš ga predložiti za stranicu Iz
            zajednice.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              external
              href={COMMUNITY_PROJECT_ISSUE_URL}
              icon={<ArrowUpRight className="size-4" />}
              primary
            >
              Predloži projekt
            </ActionButton>
            <ActionButton
              href={COMMUNITY_PROJECTS_URL}
              icon={<ArrowUpRight className="size-4" />}
            >
              Pogledaj projekte
            </ActionButton>
          </div>
        </section>
      </main>
    </Layout>
  )
}
