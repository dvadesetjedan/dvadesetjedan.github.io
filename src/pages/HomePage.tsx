import { useState, type ReactNode } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Coffee,
  Compass,
  MapPinned,
  Radio,
  ShieldCheck,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { HomepageCommunityProof } from "@/components/HomepageCommunityProof"
import { OptimizedImage } from "@/components/OptimizedImage"
import { Layout } from "@/components/Layout"
import { SafeImage } from "@/components/SafeImage"
import { Section } from "@/components/Section"
import { TelegramIcon } from "@/components/Icons"
import { TwentyOneWorldNetwork } from "@/components/TwentyOneWorldNetwork"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import { latestEpisode } from "@/data/latestEpisode"
import {
  eventSortTime,
  getEventStatus,
  isScheduledEvent,
  events,
  type EventEntry,
} from "@/data/events"
import {
  ARTICLES_URL,
  BEGINNERS_URL,
  LIVESTREAM_URL,
  SAFETY_URL,
  START_MEETUP_URL,
  media,
} from "@/data/site"
import {
  articleHref,
  communityHref,
  episodeHref,
  eventHref,
  formatEpisodeDate,
  formatEventDate,
  getArticleCuration,
} from "@/lib/content"
import { getYoutubeThumbnail } from "@/lib/images"
import { usePageMeta } from "@/lib/usePageMeta"

function eventCityName(event: EventEntry) {
  return event.citySlug
    ? (cities.find((city) => city.slug === event.citySlug)?.name ?? event.city)
    : event.city
}

function LiveCard({
  eyebrow,
  title,
  meta,
  href,
  cta,
  icon,
  imageSrc,
  webpSrc,
  fallbackImageSrc,
  fallbackWebpSrc,
  imageAlt,
}: {
  eyebrow: string
  title: string
  meta: string
  href: string
  cta: string
  icon: ReactNode
  imageSrc: string
  webpSrc?: string
  fallbackImageSrc?: string
  fallbackWebpSrc?: string
  imageAlt: string
}) {
  const [failedPrimarySrc, setFailedPrimarySrc] = useState<string | null>(null)
  const useFallbackImage =
    Boolean(fallbackImageSrc) && failedPrimarySrc === imageSrc
  const resolvedImageSrc =
    useFallbackImage && fallbackImageSrc ? fallbackImageSrc : imageSrc
  const resolvedWebpSrc = useFallbackImage ? fallbackWebpSrc : webpSrc

  return (
    <a
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-card shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
      href={href}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted/50">
        <SafeImage
          key={resolvedImageSrc ?? "fallback"}
          alt={imageAlt}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          fallbackClassName="h-full w-full object-cover"
          height={720}
          loading="lazy"
          onError={() => {
            if (!useFallbackImage && fallbackImageSrc) {
              setFailedPrimarySrc(imageSrc)
            }
          }}
          pictureClassName="block h-full w-full"
          sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 95vw"
          src={resolvedImageSrc}
          webpSrc={resolvedWebpSrc}
          width={1280}
        />
      </div>
      <div className="flex flex-1 flex-col px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary-strong">
            {icon}
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
            {eyebrow}
          </span>
        </div>
        <span className="mt-3.5 line-clamp-2 block text-balance text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
          {title}
        </span>
        <span className="mt-2 block text-sm leading-6 text-muted-foreground tabular-nums">
          {meta}
        </span>
        <span className="mt-auto inline-flex items-center justify-between gap-2 border-t border-border/50 pt-4 text-sm font-medium text-primary-strong">
          <span>{cta}</span>
          <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </div>
    </a>
  )
}

export function HomePage() {
  usePageMeta(
    "DvadesetJedan | Bitcoin signal i druženja uživo",
    "Bitcoin signal, otvorena zajednica i druženja uživo za ljude koji govore našim jezicima.",
  )

  const now = new Date()
  const latestEpisodeThumbs = getYoutubeThumbnail(latestEpisode?.youtubeUrl)
  const upcomingEvents = events
    .filter(isScheduledEvent)
    .filter((event) => getEventStatus(event, now) === "upcoming")
    .sort((left, right) => eventSortTime(left) - eventSortTime(right))
  const nextEvent = upcomingEvents[0]
  const canonicalSlugs = [
    "niko-ne-moze-zabraniti-bitcoin",
    "btc-scenarij-uspjeha",
    "bitcoin-je-vrijeme",
  ] as const
  const canonicalArticles = canonicalSlugs
    .map((slug) => articleMetas.find((article) => article.slug === slug))
    .filter((article): article is (typeof articleMetas)[number] =>
      Boolean(article),
    )

  const entryPaths = [
    {
      title: "Tek upoznaješ Bitcoin?",
      text: "21 korak bez žurbe i osnove sigurnosti prije prve kupnje.",
      href: BEGINNERS_URL,
      cta: "Kreni od koraka 1",
      icon: <Compass className="size-4" />,
    },
    {
      title: "Pratiš tjedni signal?",
      text: "Nedjeljni livestreamovi i odabrani prijevodi bez tržišne buke.",
      href: "#signal",
      cta: "Pogledaj signal",
      icon: <Radio className="size-4" />,
    },
    {
      title: "Tražiš ljude uživo?",
      text: "Karta gradova, sljedeća druženja ili vodič za prvu kavu.",
      href: "#druzenja",
      cta: "Pronađi grad",
      icon: <MapPinned className="size-4" />,
    },
  ] as const

  return (
    <Layout>
      <main>
        <section className="relative isolate flex min-h-[calc(100svh-8.25rem)] overflow-hidden bg-[#fbf6ef] dark:bg-background min-[1160px]:min-h-[calc(100svh-4.75rem)]">
          <OptimizedImage
            alt={
              nextEvent
                ? `Ljudi za stolovima u ${nextEvent.venue}, lokaciji sljedećeg DvadesetJedan druženja`
                : "DvadesetJedan Bitcoin signal"
            }
            className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-[filter] duration-200 dark:brightness-[0.72] dark:saturate-[0.85] motion-reduce:transition-none sm:object-[64%_center] lg:object-right"
            decoding="async"
            fetchPriority="high"
            height={1080}
            loading="eager"
            pictureClassName="absolute inset-0 block"
            sizes="100vw"
            src={nextEvent?.coverImage ?? media.heroUrl}
            width={1920}
          />
          <div
            aria-hidden="true"
            className="hero-light-fade absolute inset-0"
          />

          <div className="relative mx-auto flex min-h-[calc(100svh-8.25rem)] w-full max-w-7xl flex-col justify-center px-5 py-10 sm:px-8 sm:py-14 min-[1160px]:min-h-[calc(100svh-4.75rem)]">
            <div className="hero-copy w-full max-w-3xl lg:max-w-[43rem]">
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#6d5b4a] dark:text-[#d7bea5]">
                <span className="size-2 rounded-full bg-primary shadow-[0_0_0_5px_rgba(247,147,26,0.13)]" />
                Bitcoin-only / na našim jezicima
              </p>
              <h1 className="safe-heading mt-7 max-w-4xl text-balance text-4xl font-semibold leading-[1.01] tracking-[-0.042em] text-[#1e1811] dark:text-[#fff4e6] sm:text-6xl lg:text-[4.65rem]">
                Bitcoin signal. Lokalna zajednica. Stvarna druženja.
              </h1>
              <p className="mt-7 max-w-2xl text-pretty text-base leading-8 text-[#5f4d3c] dark:text-[#d3bfa8] sm:text-xl">
                Kontinuirani Bitcoin-only signal za ljude koji govore našim
                jezicima. Prati livestream, uđi u otvorenu zajednicu i upoznaj
                bitcoinere uživo.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ActionButton
                  className="w-full sm:w-fit"
                  external
                  href={communityHref()}
                  icon={<TelegramIcon />}
                  primary
                >
                  Uđi u Telegram grupu
                </ActionButton>
                <a
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#fffaf4]/88 px-5 py-3 text-sm font-medium text-[#1e1811] shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_8px_24px_rgba(52,35,14,0.08)] backdrop-blur-sm transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[#fffaf4] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_10px_28px_rgba(52,35,14,0.11)] active:scale-[0.96] dark:bg-[#241b15]/88 dark:text-[#fff4e6] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.22)] dark:hover:bg-[#2d2119] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_10px_28px_rgba(0,0,0,0.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:w-fit"
                  href="#druzenja"
                >
                  <MapPinned className="size-4" />
                  Pronađi druženje
                </a>
              </div>

              <a
                className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-[#5f4d3c] underline decoration-black/20 underline-offset-4 transition-colors duration-150 ease-out hover:text-[#1e1811] hover:decoration-primary dark:text-[#d3bfa8] dark:decoration-white/25 dark:hover:text-[#fff4e6]"
                href={START_MEETUP_URL}
              >
                Već ideš na kavu? Pokreni druženje.
                <ArrowRight className="size-4" />
              </a>
            </div>

            {nextEvent ? (
              <a
                className="group mt-10 flex w-full items-center justify-between gap-4 rounded-[1.25rem] bg-[#fffaf4]/88 px-5 py-4 text-[#1e1811] shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_14px_34px_rgba(52,35,14,0.12)] backdrop-blur-md transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[#fffaf4] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_18px_40px_rgba(52,35,14,0.16)] active:scale-[0.96] dark:bg-[#241b15]/88 dark:text-[#fff4e6] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_16px_38px_rgba(0,0,0,0.34)] dark:hover:bg-[#2d2119] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_18px_42px_rgba(0,0,0,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:max-w-md lg:absolute lg:bottom-7 lg:right-8 lg:mt-0 lg:w-auto lg:min-w-[19rem] lg:max-w-[23rem]"
                href={eventHref(nextEvent.slug)}
              >
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary-strong">
                    Sljedeće druženje
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-[-0.03em]">
                    {eventCityName(nextEvent)}
                  </p>
                  <p className="mt-0.5 text-pretty text-xs leading-5 text-[#6d5b4a] dark:text-[#c9b197] tabular-nums">
                    {formatEventDate(nextEvent)} · {nextEvent.venue}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-primary-strong transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </a>
            ) : null}
          </div>
        </section>

        <section
          aria-label="Odakle krećeš?"
          className="border-b border-border/70 bg-card/65"
        >
          <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Odakle krećeš?
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {entryPaths.map((path) => (
                <a
                  className="group flex flex-col justify-between rounded-[1.5rem] bg-card px-5 py-5 shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-border-hover)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                  href={path.href}
                  key={path.title}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/14 text-primary-strong">
                        {path.icon}
                      </span>
                      <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground">
                        {path.title}
                      </h2>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {path.text}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-strong">
                    {path.cta}
                    <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="sada-heading"
          className="mx-auto max-w-7xl scroll-mt-28 px-5 py-8 sm:px-8 sm:py-10"
          id="signal"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-strong">
                Uživo sada
              </p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl"
                id="sada-heading"
              >
                Što se događa u DvadesetJedan
              </h2>
            </div>
            <a
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
              href={LIVESTREAM_URL}
            >
              Svi livestreamovi
              <ArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {latestEpisode ? (
              <LiveCard
                cta="Poslušaj epizodu"
                eyebrow="Najnoviji signal"
                fallbackImageSrc={
                  latestEpisodeThumbs?.fallbackJpg ??
                  "/images/livestream/dvadesetjedan-signal-uzivo.png"
                }
                fallbackWebpSrc={latestEpisodeThumbs?.fallbackWebp}
                href={episodeHref(latestEpisode.slug)}
                icon={<Radio className="size-4" />}
                imageAlt={`Thumbnail epizode: ${latestEpisode.title}`}
                imageSrc={
                  latestEpisodeThumbs?.jpg ??
                  "/images/livestream/dvadesetjedan-signal-uzivo.png"
                }
                webpSrc={latestEpisodeThumbs?.webp}
                meta={
                  latestEpisode.publishedAt
                    ? formatEpisodeDate(latestEpisode.publishedAt)
                    : "Najnovija epizoda"
                }
                title={latestEpisode.title}
              />
            ) : (
              <LiveCard
                cta="Otvori signal"
                eyebrow="Bitcoin signal"
                href={LIVESTREAM_URL}
                icon={<Radio className="size-4" />}
                imageAlt="DvadesetJedan Bitcoin signal uživo"
                imageSrc="/images/livestream/dvadesetjedan-signal-uzivo.png"
                meta="Redovni Bitcoin-only razgovori"
                title="Signal ne prestaje."
              />
            )}

            {nextEvent ? (
              <LiveCard
                cta="Pogledaj detalje"
                eyebrow="Sljedeće druženje"
                fallbackImageSrc={media.heroUrl}
                href={eventHref(nextEvent.slug)}
                icon={<Coffee className="size-4" />}
                imageAlt={`${nextEvent.venue} — lokacija druženja ${nextEvent.title}`}
                imageSrc={nextEvent.coverImage}
                meta={`${formatEventDate(nextEvent)} · ${nextEvent.venue}`}
                title={nextEvent.title}
              />
            ) : (
              <LiveCard
                cta="Pokreni druženje"
                eyebrow="Tvoj grad"
                href={START_MEETUP_URL}
                icon={<Coffee className="size-4" />}
                imageAlt="DvadesetJedan druženje uživo"
                imageSrc={media.heroUrl}
                meta="Predloži grad, datum i jednostavno javno mjesto."
                title="Trenutno nema potvrđenog druženja."
              />
            )}
          </div>
        </section>

        <HomepageCommunityProof upcomingEvents={upcomingEvents} />

        <section
          aria-labelledby="pisani-signal-heading"
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="flex flex-col justify-between rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8 sm:py-9">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-strong">
                  Počni bez žurbe
                </p>
                <h2
                  className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl"
                  id="pisani-signal-heading"
                >
                  21 korak i sigurnost prije kupnje.
                </h2>
                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  Ako tek istražuješ Bitcoin, najvažnije je razumjeti što je
                  novac, po čemu se Bitcoin razlikuje od altcoina i kako čuvati
                  vlastite ključeve bez žurbe.
                </p>
                <ul className="mt-6 space-y-3 text-sm leading-6 text-foreground">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                    <span>Što je Bitcoin i zašto je ponuda ograničena na 21 milijun</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                    <span>Zašto samostalno skrbništvo i seed phrase dolaze prije iznosa</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                    <span>Kako prepoznati najčešće početničke zamke i phishing</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <ActionButton
                  href={BEGINNERS_URL}
                  icon={<Compass className="size-4" />}
                  primary
                >
                  Počni ovdje (21 korak)
                </ActionButton>
                <ActionButton
                  href={SAFETY_URL}
                  icon={<ShieldCheck className="size-4" />}
                >
                  Vodič za sigurnost
                </ActionButton>
              </div>
            </div>

            <div className="rounded-[1.75rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-8 sm:py-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-strong">
                    Pisani signal
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                    3 temeljna teksta
                  </h3>
                </div>
                <a
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary-strong hover:text-foreground"
                  href={ARTICLES_URL}
                >
                  Svi članci
                  <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="mt-6 space-y-3">
                {canonicalArticles.map((article) => {
                  const curation = getArticleCuration(article.slug)

                  return (
                    <a
                      className="group block rounded-[1.125rem] bg-background/75 px-5 py-4 shadow-[var(--shadow-border)] transition-[translate,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] active:scale-[0.98] motion-reduce:transition-none"
                      href={articleHref(article.slug)}
                      key={article.slug}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold uppercase tracking-[0.18em] text-primary-strong">
                          {curation?.topic ?? "Članak"}
                        </span>
                        {article.readingTimeMinutes ? (
                          <span className="tabular-nums">
                            {article.readingTimeMinutes} min čitanja
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-2 flex items-center justify-between gap-3 text-lg font-semibold tracking-[-0.03em] text-foreground">
                        <span>{article.title}</span>
                        <BookOpen className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary-strong" />
                      </h4>
                      {curation ? (
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                          {curation.blurb}
                        </p>
                      ) : null}
                    </a>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <Section
          title="Jedan lokalni čvor. Dio veće mreže."
          intro="DvadesetJedan je lokalna 21 zajednica za ljude koji govore našim jezicima. Slični Bitcoin-only čvorovi postoje drugdje — pa i na putovanju možeš pronaći lokalne bitcoinere."
        >
          <TwentyOneWorldNetwork href={media.twentyOneUrl} />
        </Section>
      </main>
    </Layout>
  )
}
