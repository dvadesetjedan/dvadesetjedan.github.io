import {
  ABOUT_URL,
  ARTICLES_URL,
  BEGINNERS_URL,
  BITCOIN_CORE_COURSE_URL,
  BITCOIN_CORE_URL,
  CITIES_URL,
  COMMUNITY_PAGE_URL,
  COMMUNITY_PROJECTS_URL,
  COMMUNITY_URL,
  CONTRIBUTE_URL,
  EVENTS_URL,
  FAQ_URL,
  GITHUB_URL,
  LIVESTREAM_URL,
  MEMPOOL_URL,
  RESOURCES_URL,
  SAFETY_URL,
  START_MEETUP_URL,
  TELEGRAM_ANNOUNCEMENTS_URL,
  TOPICS_URL,
  WHITEPAPER_URL,
  X_URL,
  YOUTUBE_URL,
  media,
} from "@/data/site"
import { useCurrentRoute } from "@/lib/routeContext"
import type { Route } from "@/lib/routes"

function isActiveFooterLink(route: Route, href: string) {
  if (href.startsWith("http")) return false

  if (href === "/clanci/") {
    return route.type === "articles" || route.type === "article"
  }

  if (href === "/dogadaji/") {
    return route.type === "events" || route.type === "event"
  }

  if (href === "/livestream/") {
    return route.type === "livestream" || route.type === "livestreamEpisode"
  }

  if (href === "/gradovi/") {
    return route.type === "cities" || route.type === "city"
  }

  if (href === "/iz-zajednice/") {
    return (
      route.type === "communityProjects" || route.type === "communityProject"
    )
  }

  const routeByHref: Record<string, Route["type"]> = {
    "/o-projektu/": "about",
    "/teme/": "topics",
    "/faq/": "faq",
    "/resursi/": "resources",
    "/sigurnost/": "safety",
    "/bitcoin-core-tecaj/": "bitcoinCoreCourse",
    "/pocni-ovdje/": "beginners",
    "/zajednica/": "community",
    "/doprinesi/": "contribute",
    "/pokreni-meetup/": "startMeetup",
  }

  return routeByHref[href] === route.type
}

type FooterColumnItem = {
  label: string
  href: string
  external?: boolean
}

const footerColumns: ReadonlyArray<{
  title: string
  items: readonly FooterColumnItem[]
}> = [
  {
    title: "Učenje",
    items: [
      { label: "Počni ovdje", href: BEGINNERS_URL },
      { label: "Sigurnost", href: SAFETY_URL },
      { label: "Bitcoin Core tečaj", href: BITCOIN_CORE_COURSE_URL },
      { label: "Članci", href: ARTICLES_URL },
      { label: "Teme", href: TOPICS_URL },
      { label: "Resursi", href: RESOURCES_URL },
      { label: "FAQ", href: FAQ_URL },
    ],
  },
  {
    title: "Uživo i mreža",
    items: [
      { label: "Livestream", href: LIVESTREAM_URL },
      { label: "Događaji", href: EVENTS_URL },
      { label: "Gradovi", href: CITIES_URL },
      { label: "Pokreni meetup", href: START_MEETUP_URL },
      { label: "Iz zajednice", href: COMMUNITY_PROJECTS_URL },
      { label: "O projektu", href: ABOUT_URL },
      { label: "Doprinesi", href: CONTRIBUTE_URL },
    ],
  },
  {
    title: "Zajednica i izvori",
    items: [
      { label: "Telegram grupa", href: COMMUNITY_URL, external: true },
      {
        label: "Telegram najave",
        href: TELEGRAM_ANNOUNCEMENTS_URL,
        external: true,
      },
      { label: "YouTube kanal", href: YOUTUBE_URL, external: true },
      { label: "X (Twitter)", href: X_URL, external: true },
      { label: "TwentyOne.World", href: media.twentyOneUrl, external: true },
      { label: "Whitepaper", href: WHITEPAPER_URL, external: true },
      { label: "Bitcoin Core", href: BITCOIN_CORE_URL, external: true },
      { label: "Mempool", href: MEMPOOL_URL, external: true },
    ],
  },
] as const

export function Footer() {
  const route = useCurrentRoute()

  return (
    <footer className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8">
      <hr className="mb-10 border-0 border-t border-border/80" />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full bg-primary" />
            <h2 className="text-lg font-semibold tracking-[-0.03em] text-foreground">
              DvadesetJedan
            </h2>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Bitcoin signal, otvorena zajednica i druženja uživo za ljude koji
            govore našim jezicima.
          </p>
          <p className="mt-4 max-w-sm text-xs leading-6 text-muted-foreground/90">
            Sadržaj je obrazovne naravi i ne predstavlja financijsko, porezno ni
            pravno savjetovanje.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
            <a className="py-1 hover:text-foreground" href="/rss.xml">
              RSS feed
            </a>
            <a
              className="py-1 hover:text-foreground"
              download="dvadesetjedan-svi-dogadaji.ics"
              href="/calendars/dvadesetjedan-svi-dogadaji.ics"
            >
              Kalendar (.ics)
            </a>
            <a
              className="py-1 hover:text-foreground"
              href={GITHUB_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
            </a>
            <a
              className="py-1 hover:text-foreground"
              href={COMMUNITY_PAGE_URL}
            >
              Zajednica
            </a>
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                {column.title}
              </h3>
              <ul className="mt-3.5 space-y-1.5 text-sm text-muted-foreground">
                {column.items.map((item) => {
                  const isActive = isActiveFooterLink(route, item.href)

                  return (
                    <li key={item.label}>
                      <a
                        aria-current={isActive ? "page" : undefined}
                        className={`inline-flex min-h-9 w-fit items-center border-b transition-colors ${
                          isActive
                            ? "border-primary font-medium text-foreground"
                            : "border-transparent hover:border-primary/50 hover:text-foreground"
                        }`}
                        href={item.href}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        target={item.external ? "_blank" : undefined}
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
