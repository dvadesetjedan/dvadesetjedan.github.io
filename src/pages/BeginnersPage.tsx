import { ArrowUpRight, BookOpen, Send, ShieldCheck } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { ARTICLES_URL, SAFETY_URL, readingOrder } from "@/data/site"
import { onboardingSteps } from "@/data/onboarding"
import { articleHref, communityHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const stepSections = [
  {
    eyebrow: "01 – 07",
    title: "Osnove novca i Bitcoina",
    start: 0,
    end: 7,
  },
  {
    eyebrow: "08 – 14",
    title: "Čuvanje bitcoina i ključevi",
    start: 7,
    end: 14,
  },
  {
    eyebrow: "15 – 21",
    title: "Zajednica i praksa",
    start: 14,
    end: 21,
  },
] as const

export function BeginnersPage({ articles }: { articles: ArticleMeta[] }) {
  usePageMeta(
    "Bitcoin za početnike | DvadesetJedan",
    "21 kratki korak od nule: kako novac radi, zašto postoji Bitcoin i kako čuvati svoj bitcoin.",
  )

  const beginnerLinks = readingOrder
    .map((item) => articles.find((article) => article.slug === item.slug))
    .filter(Boolean) as ArticleMeta[]

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                href={SAFETY_URL}
                icon={<ShieldCheck className="size-4" />}
                primary
              >
                Čuvanje bitcoina
              </ActionButton>
              <ActionButton
                href={ARTICLES_URL}
                icon={<BookOpen className="size-4" />}
              >
                Članci
              </ActionButton>
            </>
          }
          intro="21 kratki korak od nule: kako novac radi, zašto postoji Bitcoin i kako ga čuvati."
          title="Bitcoin za početnike"
          visual={{
            src: "/images/pages/pocni-ovdje.webp",
            alt: "Kompas na obalnoj stazi okrenutoj prema izlasku sunca",
          }}
        />

        {/* Single-column accordion stack: no empty side holes or orphan cards */}
        <section className="mt-8 space-y-10">
          {stepSections.map((group) => {
            const slice = onboardingSteps.slice(group.start, group.end)
            if (!slice.length) return null

            return (
              <div key={group.title}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-2.5">
                  <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
                    {group.title}
                  </h2>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong tabular-nums">
                    {group.eyebrow}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {slice.map((step, localIndex) => {
                    const stepNumber = group.start + localIndex + 1

                    return (
                      <details
                        className="rounded-[1.2rem] bg-card px-5 py-4 shadow-[var(--shadow-border)] sm:px-6"
                        key={step.title}
                      >
                        <summary className="disclosure-summary cursor-pointer list-none text-base font-semibold tracking-[-0.02em] text-foreground sm:text-lg">
                          <span>
                            <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-primary-strong tabular-nums">
                              Korak {String(stepNumber).padStart(2, "0")}
                            </span>
                            {step.title}
                          </span>
                        </summary>
                        <p className="mt-2.5 max-w-[68ch] text-sm leading-6 text-muted-foreground">
                          {step.shortText}
                        </p>
                        <div className="mt-3.5 max-w-[68ch] space-y-3.5 border-t border-border/70 pt-3.5">
                          <p className="text-sm leading-7 text-foreground">
                            {step.explanation}
                          </p>
                          {step.doNotDo?.length ? (
                            <div className="callout-accent rounded-[1rem] bg-secondary/75 px-4 py-3.5 pl-5 shadow-[var(--shadow-border)]">
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong">
                                Nemoj
                              </p>
                              <ul className="mt-2 space-y-1.5 text-sm leading-6 text-foreground">
                                {step.doNotDo.map((item) => (
                                  <li className="flex gap-2.5" key={item}>
                                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {step.questionForCommunity ? (
                            <a
                              className="group flex items-center justify-between gap-3 rounded-[1rem] bg-background/80 px-4 py-3 text-sm leading-6 text-muted-foreground shadow-[var(--shadow-border)] transition-colors hover:text-foreground hover:shadow-[var(--shadow-border-hover)]"
                              href={communityHref()}
                              rel="noopener noreferrer"
                              target="_blank"
                            >
                              <span>
                                <span className="font-semibold text-primary-strong">
                                  Pitaj u Telegramu:{" "}
                                </span>
                                {step.questionForCommunity}
                              </span>
                              <Send className="size-3.5 shrink-0 text-primary-strong transition-transform group-hover:translate-x-0.5" />
                            </a>
                          ) : null}
                          {step.recommendedArticleSlugs?.length ? (
                            <div className="flex flex-wrap gap-2">
                              {step.recommendedArticleSlugs.map((slug) => {
                                const article = articles.find(
                                  (entry) => entry.slug === slug,
                                )

                                return article ? (
                                  <a
                                    className="inline-flex min-h-9 items-center gap-1 rounded-full bg-background/80 px-3.5 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                                    href={articleHref(article.slug)}
                                    key={slug}
                                  >
                                    {article.title}
                                    <ArrowUpRight className="size-3" />
                                  </a>
                                ) : null
                              })}
                            </div>
                          ) : null}
                        </div>
                      </details>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </section>

        {beginnerLinks.length ? (
          <section className="mt-10">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Preporučeni prvi tekstovi
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {beginnerLinks.map((article, index) => (
                <a
                  className="group rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                  href={articleHref(article.slug)}
                  key={article.slug}
                >
                  <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-strong tabular-nums">
                    <span>
                      #{index + 1}
                      {article.readingTimeMinutes
                        ? ` · ${article.readingTimeMinutes} min`
                        : ""}
                    </span>
                    {article.languageVariant === "hr" ||
                    article.languageVariant === "sr-latn" ||
                    article.languageVariant === "bs" ||
                    article.languageVariant === "me" ? (
                      <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.08em] text-foreground">
                        {article.languageVariant === "sr-latn"
                          ? "SR"
                          : article.languageVariant.toUpperCase()}
                      </span>
                    ) : null}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-foreground group-hover:text-primary-strong">
                    {article.title}
                  </h3>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-10 flex flex-col gap-4 rounded-[1.5rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              Sljedeći korak
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Praktično čuvanje bitcoina
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prvi novčanik, sigurnosna kopija, testna transakcija i zaštita od
              prevara u pet koraka.
            </p>
          </div>
          <ActionButton
            className="shrink-0"
            href={SAFETY_URL}
            icon={<ShieldCheck className="size-4" />}
            primary
          >
            Čuvanje bitcoina
          </ActionButton>
        </section>
      </main>
    </Layout>
  )
}
