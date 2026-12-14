import { ArrowUpRight, PlayCircle, Radio, Send } from "lucide-react"
import { useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { SafeImage } from "@/components/SafeImage"
import { YOUTUBE_URL } from "@/data/site"
import { episodes, type EpisodeEntry } from "@/data/episodes"
import { communityHref, episodeHref, formatEpisodeDate } from "@/lib/content"
import { getYoutubeThumbnail } from "@/lib/images"
import { usePageMeta } from "@/lib/usePageMeta"

function EpisodeCard({
  episode,
  featured = false,
}: {
  episode: EpisodeEntry
  featured?: boolean
}) {
  const thumbs = getYoutubeThumbnail(episode.youtubeUrl)
  const [failedPrimary, setFailedPrimary] = useState(false)
  const imageSrc = failedPrimary
    ? (thumbs?.fallbackJpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
    : (thumbs?.jpg ?? "/images/livestream/dvadesetjedan-signal-uzivo.png")
  const webpSrc = failedPrimary ? thumbs?.fallbackWebp : thumbs?.webp

  return (
    <a
      className={`group overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none ${
        featured
          ? "grid md:grid-cols-[1.15fr_1fr]"
          : "flex h-full flex-col"
      }`}
      href={episodeHref(episode.slug)}
    >
      <div
        className={`relative overflow-hidden bg-muted/50 ${
          featured
            ? "aspect-video md:aspect-auto md:min-h-[19rem]"
            : "aspect-video w-full"
        }`}
      >
        <SafeImage
          alt={`Thumbnail epizode: ${episode.title}`}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
          fallbackClassName="h-full w-full object-cover"
          height={720}
          loading={featured ? "eager" : "lazy"}
          onError={() => setFailedPrimary(true)}
          pictureClassName="block h-full w-full"
          sizes={
            featured
              ? "(min-width: 1280px) 660px, (min-width: 768px) 52vw, 95vw"
              : "(min-width: 1024px) 380px, (min-width: 768px) 48vw, 95vw"
          }
          src={imageSrc}
          webpSrc={webpSrc}
          width={1280}
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
          <PlayCircle className="size-3.5 text-[#f7a53c]" />
          {featured ? "Najnovija epizoda" : "Epizoda"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {episode.publishedAt ? (
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground tabular-nums">
            {formatEpisodeDate(episode.publishedAt)}
          </p>
        ) : null}
        <h3
          className={`safe-heading mt-2.5 font-semibold tracking-[-0.03em] text-foreground ${
            featured ? "text-2xl sm:text-3xl" : "line-clamp-2 text-lg sm:text-xl"
          }`}
        >
          {episode.title}
        </h3>
        {episode.needsShownotes ? (
          <span className="mt-3 inline-flex w-fit rounded-full bg-primary/12 px-3 py-1 text-xs font-medium text-primary-strong">
            Sažetak treba dodati
          </span>
        ) : null}
        <p
          className={`mt-3 text-sm leading-7 text-muted-foreground ${
            featured ? "" : "line-clamp-3"
          }`}
        >
          {episode.summary}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-4 text-sm">
          <span className="text-xs text-muted-foreground">
            {episode.chapters?.length
              ? `${episode.chapters.length} poglavlja`
              : "Video i bilješke"}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-primary-strong">
            Pogledaj
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </a>
  )
}

export function LivestreamPage() {
  usePageMeta(
    "Livestream | DvadesetJedan",
    "Bitcoin livestream DvadesetJedan zajednice: vijesti, komentari, razgovori, pitanja uživo i regionalna perspektiva.",
  )

  const [latestEpisode, ...archive] = episodes

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          actions={
            <>
              <ActionButton
                external={Boolean(YOUTUBE_URL)}
                href={YOUTUBE_URL}
                icon={<PlayCircle className="size-4" />}
                primary
              >
                Otvori YouTube kanal
              </ActionButton>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
              >
                Postavi pitanje u Telegram grupi
              </ActionButton>
            </>
          }
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Signal uživo
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                    {episodes.length}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    dokumentiranih emisija
                  </p>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-2xl font-semibold tracking-[-0.04em] text-foreground">
                    <Radio className="size-4 text-primary-strong" />
                    Nedjelja
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    uobičajeni termin
                  </p>
                </div>
              </div>
              {latestEpisode?.publishedAt ? (
                <p className="mt-4 border-t border-border/60 pt-3.5 text-xs text-muted-foreground tabular-nums">
                  Zadnja epizoda: {formatEpisodeDate(latestEpisode.publishedAt)}
                </p>
              ) : null}
            </div>
          }
          eyebrow="Livestream"
          intro="DvadesetJedan okuplja zajednicu kroz Bitcoin livestream: vijesti, komentare, razgovore, pitanja uživo i regionalnu perspektivu."
          title="Livestream"
        />

        {latestEpisode ? (
          <section className="mt-10">
            <h2 className="mb-5 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
              Najnovija epizoda
            </h2>
            <EpisodeCard episode={latestEpisode} featured />
          </section>
        ) : null}

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Arhiva epizoda
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {archive.length} ranijih emisija
            </p>
          </div>
          {archive.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {archive.map((episode) => (
                <EpisodeCard episode={episode} key={episode.slug} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)]">
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                Trenutno nema dodatnih epizoda u arhivi. Sve prijenose možeš
                pratiti na YouTube kanalu DvadesetJedan.
              </p>
            </div>
          )}
        </section>
      </main>
    </Layout>
  )
}
