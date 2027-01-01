import { BookOpen, Send } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { safetySections } from "@/data/safety"
import { BEGINNERS_URL, BITCOIN_CORE_COURSE_URL } from "@/data/site"
import { articleHref, communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

export function SafetyPage() {
  usePageMeta(
    "Čuvanje bitcoina | DvadesetJedan",
    "Praktičan vodič u 5 koraka: prvi novčanik, sigurnosna kopija, testna transakcija, zaštita od prevara i put do dugoročnog čuvanja.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                href={BEGINNERS_URL}
                icon={<BookOpen className="size-4" />}
                primary
              >
                Kreni od koraka 1
              </ActionButton>
              <ActionButton
                href={articleHref("bitcoin-privatnost-najbolje-prakse")}
                icon={<BookOpen className="size-4" />}
              >
                Privatnost u praksi
              </ActionButton>
            </>
          }
          intro="Pet praktičnih koraka za sigurno čuvanje vlastitog bitcoina."
          title="Čuvanje bitcoina"
          visual={{
            src: "/images/pages/sigurnost.webp",
            alt: "Mehanizam trezora od tamnog čelika i kovani ključ",
          }}
        />

        <section className="mt-8 space-y-4">
          {safetySections.map((section) => (
            <article
              className="rounded-[1.35rem] bg-card px-5 py-6 shadow-[var(--shadow-border)] sm:px-7"
              key={section.title}
            >
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                {section.title}
              </h2>
              <p className="mt-2.5 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
                {section.summary}
              </p>
              <ul className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm leading-7 text-foreground">
                {section.points.map((point) => (
                  <li className="flex gap-3" key={point}>
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="mt-10 rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
            Sljedeći korak
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
            Spreman za naprednije samostalno skrbništvo?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            Bitcoin Core Tečaj namijenjen je onima koji žele samostalno
            održavati odvojeno računalo i šifrirane sigurnosne kopije novčanika
            bez hardverskog uređaja i BIP39 riječi. Ako već koristiš hardverski
            novčanik i znaš ga sigurno obnoviti, zbog tečaja ne moraš
            premještati sredstva.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionButton
              href={BITCOIN_CORE_COURSE_URL}
              icon={<BookOpen className="size-4" />}
              primary
            >
              Otvori Bitcoin Core Tečaj
            </ActionButton>
            <ActionButton
              href={articleHref("bitcoin-privatnost-najbolje-prakse")}
              icon={<BookOpen className="size-4" />}
            >
              Bitcoin privatnost najbolje prakse
            </ActionButton>
            <ActionButton
              external
              href={communityHref()}
              icon={<Send className="size-4" />}
            >
              Pitaj u Telegramu
            </ActionButton>
          </div>
        </section>
      </main>
    </Layout>
  )
}
