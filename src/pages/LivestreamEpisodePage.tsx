import { ArrowUpRight, PlayCircle } from "lucide-react"
import { useState } from "react"

import { episodes, type EpisodeEntry } from "@/data/episodes"
import { articleMetas } from "@/data/articlesIndex"
import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { SafeImage } from "@/components/SafeImage"
import { events } from "@/data/events"
import { CONTRIBUTE_URL, LIVESTREAM_URL } from "@/data/site"
import { articleHref, eventHref, formatEpisodeDate } from "@/lib/content"
import { getYoutubeThumbnail } from "@/lib/images"
import { usePageMeta } from "@/lib/usePageMeta"
import { NotFoundPage } from "@/pages/NotFoundPage"

function youtubeEmbedUrl(url: string, autoplay = false) {
  const match = url.match(/(?:live\/|v=|youtu\.be\/)([A-Za-z0-9_-]+)/)
  if (!match) return null
  return `https://www.youtube.com/embed/${match[1]}${autoplay ? "?autoplay=1" : ""}`
}

function chapterUrl(url: string, time: string) {
  const seconds = time
    .split(":")
    .reduce((total, part) => total * 60 + Number(part), 0)
  const target = new URL(url)
  target.searchParams.set("t", `${seconds}s`)
  return target.href
}

function DescriptionText({ text }: { text: string }) {
  // Chapter lines appear once, as timestamp links in the chapters panel.
  const paragraphs = text
    .split("\n")
    .filter((line) => !/^\s*\d{1,2}:\d{2}(?::\d{2})?\s+/.test(line))
    .join("\n")
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim())

  return (
    <div className="mt-8 space-y-4 text-base leading-8 text-muted-foreground">
      {paragraphs.map((paragraph, index) => (
        <p className="whitespace-pre-line break-words" key={index}>
          {paragraph.split(/(https?:\/\/[^\s]+)/).map((part, partIndex) =>
            /^https?:\/\//.test(part) ? (
              <a
                className="[overflow-wrap:anywhere] underline underline-offset-4 hover:text-primary-strong"
                href={part}
                key={partIndex}
                rel="noopener noreferrer"
                target="_blank"
              >
                {part}
              </a>
            ) : (
              part
            ),
          )}
        </p>
      ))}
    </div>
  )
}

export function LivestreamEpisodePage({
  episode: providedEpisode,
  slug,
}: {
  episode?: EpisodeEntry
  slug?: string
}) {
  const episode =
    providedEpisode ?? episodes.find((entry) => entry.slug === slug)

  if (!episode) {
    return <NotFoundPage />
  }

  return <LivestreamEpisodeView episode={episode} />
}

function LivestreamEpisodeView({ episode }: { episode: EpisodeEntry }) {
  usePageMeta(`${episode.title} | DvadesetJedan`, episode.summary)

  const [isPlaying, setIsPlaying] = useState(false)
  const [failedPrimaryThumb, setFailedPrimaryThumb] = useState(false)
  const embedUrl = youtubeEmbedUrl(episode.youtubeUrl, true)
  const thumbs = getYoutubeThumbnail(episode.youtubeUrl)
  const posterSrc = failedPrimaryThumb
    ? (thumbs?.fallbackJpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (thumbs?.jpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const posterWebp = failedPrimaryThumb ? thumbs?.fallbackWebp : thumbs?.webp

  const hasSidebar = Boolean(
    episode.chapters?.length || episode.links?.length || episode.summaryBullets?.length,
  )

  return (
    <Layout>
      <main
        className={`mx-auto px-5 pb-16 pt-12 sm:px-8 sm:pt-16 ${
          hasSidebar ? "max-w-7xl" : "max-w-5xl"
        }`}
      >
        <BackLink href={LIVESTREAM_URL}>Sve epizode</BackLink>

        <div
          className={
            hasSidebar
              ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
              : undefined
          }
        >
          <article className="min-w-0 rounded-[1.75rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-12">
            <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>Livestream</span>
            </p>
            <h1 className="safe-heading mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-5xl">
              {episode.title}
            </h1>
            {episode.publishedAt ? (
              <p className="mt-4 text-sm text-muted-foreground tabular-nums">
                {formatEpisodeDate(episode.publishedAt)}
              </p>
            ) : null}

            {embedUrl ? (
              <div className="relative z-0 mt-8 aspect-video overflow-hidden rounded-[1.25rem] bg-[#14100d] shadow-[var(--shadow-border)]">
                {isPlaying ? (
                  <iframe
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full"
                    referrerPolicy="strict-origin-when-cross-origin"
                    src={embedUrl}
                    title={episode.title}
                  />
                ) : (
                  <button
                    aria-label={`Pokreni video: ${episode.title}`}
                    className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    onClick={() => setIsPlaying(true)}
                    type="button"
                  >
                    <SafeImage
                      alt={`Naslovna slika epizode: ${episode.title}`}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                      fallbackClassName="h-full w-full object-cover"
                      fetchPriority="high"
                      height={720}
                      loading="eager"
                      onError={() => setFailedPrimaryThumb(true)}
                      pictureClassName="block h-full w-full"
                      sizes="(min-width: 1024px) 840px, 100vw"
                      src={posterSrc}
                      webpSrc={posterWebp}
                      width={1280}
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-black/10" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-16 items-center justify-center rounded-full border border-white/30 bg-black/75 text-white shadow-lg backdrop-blur-sm transition-[translate,scale,background-color,color] duration-150 ease-out group-hover:-translate-y-0.5 group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-fg)] group-active:scale-[0.96] motion-reduce:transition-none sm:size-20">
                        <PlayCircle className="size-8 sm:size-10" />
                      </span>
                    </span>
                    <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur sm:bottom-5 sm:left-5">
                      Pokreni epizodu ovdje
                    </span>
                  </button>
                )}
              </div>
            ) : null}

            <DescriptionText
              text={
                episode.description || episode.summary || "Sažetak će biti dodan."
              }
            />

            <div className="mt-6 flex flex-wrap gap-3">
              <ActionButton
                external
                href={episode.youtubeUrl}
                icon={<PlayCircle className="size-4" />}
                primary
              >
                Pogledaj na YouTubeu
              </ActionButton>
              {episode.needsShownotes ? (
                <ActionButton
                  href={CONTRIBUTE_URL}
                  icon={<ArrowUpRight className="size-4" />}
                >
                  Dodaj shownotes
                </ActionButton>
              ) : null}
            </div>

            {episode.needsShownotes ? (
              <section className="mt-8 rounded-[1.25rem] bg-primary/8 px-5 py-5 shadow-[var(--shadow-border)] sm:px-6">
                <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                  Ovoj epizodi još trebaju shownotes.
                </h2>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  Ovoj epizodi još trebaju sažetak, poglavlja i linkovi. Možeš
                  pomoći kroz{" "}
                  <a
                    className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-primary"
                    href="https://github.com/dvadesetjedan/dvadesetjedan.github.io"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    GitHub
                  </a>{" "}
                  ili{" "}
                  <a
                    className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-primary"
                    href="https://t.me/+ud6ARwb7rX5lZjU0"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Telegram
                  </a>
                  .
                </p>
              </section>
            ) : null}

            {episode.terms?.length ? (
              <section className="mt-10 border-t border-border/75 pt-8">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Pojmovi za početnike
                </h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {episode.terms.map((term) => (
                    <div
                      className="rounded-[1.125rem] bg-background/80 px-4 py-4 shadow-[var(--shadow-border)] sm:px-5"
                      key={term.term}
                    >
                      <h3 className="font-semibold text-foreground">
                        {term.term}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">
                        {term.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {episode.clips?.length || episode.transcriptUrl ? (
              <section className="mt-8 border-t border-border/75 pt-8">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Dodatni materijali
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {episode.transcriptUrl ? (
                    <a
                      className="inline-flex min-h-10 items-center rounded-full bg-background/80 px-4 py-2 text-sm font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                      href={episode.transcriptUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Transkript
                    </a>
                  ) : null}
                  {episode.clips?.map((clip) => (
                    <a
                      className="inline-flex min-h-10 items-center rounded-full bg-background/80 px-4 py-2 text-sm font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                      href={clip.href}
                      key={clip.href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {clip.label}
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            {episode.relatedArticleSlugs?.length ? (
              <section className="mt-8 border-t border-border/75 pt-8">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Povezani članci
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {episode.relatedArticleSlugs.map((articleSlug) => {
                    const article = articleMetas.find(
                      (entry) => entry.slug === articleSlug,
                    )

                    return (
                      <a
                        className="inline-flex min-h-11 items-center rounded-full bg-background/80 px-4 py-2 text-sm font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                        href={articleHref(articleSlug)}
                        key={articleSlug}
                      >
                        {article?.title ?? articleSlug}
                      </a>
                    )
                  })}
                </div>
              </section>
            ) : null}

            {episode.relatedEventSlugs?.length ? (
              <section className="mt-8 border-t border-border/75 pt-8">
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
                  Povezani događaji
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {episode.relatedEventSlugs.map((eventSlug) => {
                    const event = events.find((entry) => entry.slug === eventSlug)

                    return event ? (
                      <a
                        className="inline-flex min-h-11 items-center rounded-full bg-background/80 px-4 py-2 text-sm font-medium text-foreground shadow-[var(--shadow-border)] hover:text-primary-strong"
                        href={eventHref(event.slug)}
                        key={eventSlug}
                      >
                        {event.title}
                      </a>
                    ) : null
                  })}
                </div>
              </section>
            ) : null}
          </article>

          {hasSidebar ? (
            <aside className="space-y-5 lg:sticky lg:top-28">
              {episode.summaryBullets?.length ? (
                <div className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)]">
                  <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                    Sažetak
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                    {episode.summaryBullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {episode.chapters?.length || episode.links?.length ? (
                <div className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)]">
                  <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                    Poglavlja i linkovi
                  </h2>
                  {episode.chapters?.length ? (
                    <ul className="mt-4 space-y-2.5 text-sm leading-6 text-muted-foreground">
                      {episode.chapters.map((chapter) => (
                        <li key={`${chapter.time}-${chapter.title}`}>
                          <a
                            className="block break-words rounded-sm transition-colors hover:text-primary-strong"
                            href={chapterUrl(episode.youtubeUrl, chapter.time)}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            <span className="font-semibold tabular-nums text-primary-strong">
                              {chapter.time}
                            </span>{" "}
                            — {chapter.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {episode.links?.length ? (
                    <div className="mt-5 space-y-2 border-t border-border/60 pt-4">
                      {episode.links.map((link) => (
                        <a
                          className="inline-flex items-center gap-2 text-sm font-medium text-primary-strong hover:underline"
                          href={link.href}
                          key={link.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {link.label}
                          <ArrowUpRight className="size-4" />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </aside>
          ) : null}
        </div>
      </main>
    </Layout>
  )
}
