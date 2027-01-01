import { ArrowUpRight, BookOpen, ShieldCheck } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { ARTICLES_URL, SAFETY_URL, readingOrder } from "@/data/site"
import { beginnerSafetyWarnings, onboardingSteps } from "@/data/onboarding"
import { articleHref, formatArticleDate } from "@/lib/content"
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
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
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
          compact
          intro="21 kratki korak od nule — ne moraš kupiti bitcoin da bi razumio kako radi."
          title="Bitcoin za početnike"
        />

        {/* Step 1 starts immediately above the fold */}
        <section className="mt-7 space-y-9">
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

                <div className="mt-4 grid items-start gap-3.5 md:grid-cols-2">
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
                        <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                          {step.shortText}
                        </p>
                        <div className="mt-3.5 space-y-3.5 border-t border-border/70 pt-3.5">
                          <p className="text-sm leading-7 text-foreground">
                            {step.explanation}
                          </p>
                          {step.doNotDo?.length ? (
                            <div className="rounded-[1rem] bg-primary/8 px-4 py-3.5 shadow-[var(--shadow-border)]">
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
                            <p className="rounded-[1rem] bg-background/80 px-4 py-3 text-sm leading-6 text-muted-foreground shadow-[var(--shadow-border)]">
                              Pitaj u grupi: {step.questionForCommunity}
                            </p>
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

        <section className="mt-10 rounded-[1.35rem] bg-card px-6 py-6 shadow-[var(--shadow-border)] sm:px-8">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
            Sigurnosni podsjetnik
          </h2>
          <ul className="mt-4 grid gap-2.5 text-sm leading-7 text-muted-foreground md:grid-cols-2">
            {beginnerSafetyWarnings.map((warning) => (
              <li className="flex gap-2.5" key={warning}>
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </section>

        {beginnerLinks.length ? (
          <section className="mt-10">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Preporučeni prvi tekstovi
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {beginnerLinks.map((article) => (
                <a
                  className="group rounded-[1.25rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none"
                  href={articleHref(article.slug)}
                  key={article.slug}
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground tabular-nums">
                    {formatArticleDate(article.date)}
                    {article.readingTimeMinutes
                      ? ` · ${article.readingTimeMinutes} min`
                      : ""}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-foreground group-hover:text-primary-strong">
                    {article.title}
                  </h3>
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </Layout>
  )
}
