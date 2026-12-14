import { ArrowUpRight, Compass, PlayCircle } from "lucide-react"

import type { ArticleMeta } from "@/data/articlesIndex"
import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import {
  ARTICLES_URL,
  LIVESTREAM_URL,
  SAFETY_URL,
  beginnerHighlights,
  beginnerTopics,
  readingOrder,
} from "@/data/site"
import { beginnerSafetyWarnings, onboardingSteps } from "@/data/onboarding"
import { articleHref, formatArticleDate } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const stepSections = [
  {
    eyebrow: "01 – 07",
    title: "Temelji i razumijevanje novca",
    start: 0,
    end: 7,
  },
  {
    eyebrow: "08 – 14",
    title: "Sigurnost, ključevi i vlastito skrbništvo",
    start: 7,
    end: 14,
  },
  {
    eyebrow: "15 – 21",
    title: "Smirena praksa i dugoročni horizont",
    start: 14,
    end: 21,
  },
] as const

export function BeginnersPage({ articles }: { articles: ArticleMeta[] }) {
  usePageMeta(
    "Počni ovdje | DvadesetJedan",
    "Početni put za ljude koji žele razumjeti Bitcoin bez žurbe, hypea i početničkih sigurnosnih grešaka.",
  )

  const beginnerLinks = readingOrder
    .map((item) => articles.find((article) => article.slug === item.slug))
    .filter(Boolean) as ArticleMeta[]

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Početni plan
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {onboardingSteps.length}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    kratkih koraka
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    3
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    tematske cjeline
                  </p>
                </div>
              </div>
              <p className="mt-4 border-t border-border/60 pt-3.5 text-xs leading-5 text-muted-foreground">
                Nema ispita ni obveze kupnje — otvori samo ono što ti je sada
                korisno.
              </p>
            </div>
          }
          eyebrow="Početnici"
          intro="Prvo razumij osnove i sigurnost. Ovo je početni put kroz najvažnije Bitcoin teme bez žurbe, hypea i početničkih sigurnosnih grešaka."
          title="Ne moraš ništa kupiti."
        />

        <section className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
            <ul className="grid gap-3 text-base leading-8 text-foreground sm:grid-cols-2">
              {beginnerTopics.map((topic, topicIndex) => (
                <li
                  className="flex items-start gap-3"
                  key={`${topic}-${topicIndex}`}
                >
                  <span className="mt-3 size-2 shrink-0 rounded-full bg-primary" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <ActionButton
                href={
                  beginnerLinks[0]
                    ? articleHref(beginnerLinks[0].slug)
                    : ARTICLES_URL
                }
                icon={<Compass className="size-4" />}
                primary
              >
                Prvi preporučeni članak
              </ActionButton>
              <ActionButton
                href={SAFETY_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Sigurnosni vodič
              </ActionButton>
              <ActionButton
                href={LIVESTREAM_URL}
                icon={<PlayCircle className="size-4" />}
              >
                Prati livestream
              </ActionButton>
            </div>
          </div>

          <div className="grid gap-4">
            {beginnerHighlights.map((item) => (
              <div
                className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] sm:px-6"
                key={item.title}
              >
                <h3 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            21 korak za smiren početak
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
            Svaki korak je mali razgovor, ne test. Otvori ono što ti je trenutno
            važno i pitaj zajednicu kad zapneš.
          </p>

          <div className="mt-8 space-y-10">
            {stepSections.map((group) => {
              const slice = onboardingSteps.slice(group.start, group.end)
              if (!slice.length) return null

              return (
                <div key={group.title}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-3">
                    <h3 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">
                      {group.title}
                    </h3>
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong tabular-nums">
                      {group.eyebrow}
                    </span>
                  </div>

                  <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
                    {slice.map((step, localIndex) => {
                      const stepNumber = group.start + localIndex + 1

                      return (
                        <details
                          className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6"
                          key={step.title}
                        >
                          <summary className="disclosure-summary cursor-pointer list-none text-lg font-semibold tracking-[-0.025em] text-foreground sm:text-xl">
                            <span>
                              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong tabular-nums">
                                Korak {String(stepNumber).padStart(2, "0")}
                              </span>
                              {step.title}
                            </span>
                          </summary>
                          <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            {step.shortText}
                          </p>
                          <div className="mt-4 space-y-4 border-t border-border/70 pt-4">
                            <p className="text-sm leading-7 text-foreground">
                              {step.explanation}
                            </p>
                            {step.doNotDo?.length ? (
                              <div className="rounded-[1rem] bg-primary/8 px-4 py-4 shadow-[var(--shadow-border)] sm:px-5">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
                                  Nemoj
                                </p>
                                <ul className="mt-3 space-y-2 text-sm leading-7 text-foreground">
                                  {step.doNotDo.map((item) => (
                                    <li className="flex gap-3" key={item}>
                                      <span className="mt-2.5 size-2 shrink-0 rounded-full bg-primary" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                            {step.questionForCommunity ? (
                              <p className="rounded-[1rem] bg-card px-4 py-3 text-sm leading-7 text-muted-foreground shadow-[var(--shadow-border)] sm:px-5">
                                Pitanje za zajednicu:{" "}
                                {step.questionForCommunity}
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
                                      className="inline-flex min-h-10 items-center rounded-full bg-card px-3.5 py-1 text-xs font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)]"
                                      href={articleHref(article.slug)}
                                      key={slug}
                                    >
                                      {article.title}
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
          </div>
        </section>

        <section className="mt-10 rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            Sigurnosni podsjetnik
          </h2>
          <ul className="mt-5 grid gap-3 text-base leading-8 text-muted-foreground md:grid-cols-2">
            {beginnerSafetyWarnings.map((warning) => (
              <li className="flex gap-3" key={warning}>
                <span className="mt-3 size-2 shrink-0 rounded-full bg-primary" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </section>

        {beginnerLinks.length ? (
          <section className="mt-10 rounded-[1.75rem] bg-card px-6 py-7 shadow-[var(--shadow-border)] sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Preporučeni prvi tekstovi
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {beginnerLinks.map((article) => (
                <a
                  className="rounded-[1.25rem] bg-background/80 px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] motion-reduce:transition-none sm:px-6"
                  href={articleHref(article.slug)}
                  key={article.slug}
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground tabular-nums">
                    {formatArticleDate(article.date)}
                    {article.readingTimeMinutes
                      ? ` · ${article.readingTimeMinutes} min čitanja`
                      : ""}
                  </p>
                  <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.03em] text-foreground">
                    {article.title}
                  </h3>
                  <div
                    className="mt-2.5 text-sm leading-7 text-muted-foreground"
                    dangerouslySetInnerHTML={{ __html: article.excerpt }}
                  />
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </Layout>
  )
}
