import {
  ABOUT_URL,
  ARTICLES_URL,
  BEGINNERS_URL,
  BITCOIN_CORE_COURSE_URL,
  COMMUNITY_PAGE_URL,
  COMMUNITY_PROJECTS_URL,
  COMMUNITY_URL,
  EVENTS_URL,
  FAQ_URL,
  GITHUB_URL,
  LIVESTREAM_URL,
  RESOURCES_URL,
  SAFETY_URL,
  X_URL,
  YOUTUBE_URL,
} from "@/data/site"
import { useCurrentRoute } from "@/lib/routeContext"
import { withBasePath, type Route } from "@/lib/routes"

function isActiveFooterLink(route: Route, href: string) {
  if (href.startsWith("http")) return false

  if (href === "/clanci/") {
    return route.type === "articles" || route.type === "article"
  }

  if (href === "/dogadaji/") {
    return (
      route.type === "events" ||
      route.type === "event" ||
      route.type === "cities" ||
      route.type === "city" ||
      route.type === "startMeetup"
    )
  }

  if (href === "/livestream/") {
    return route.type === "livestream" || route.type === "livestreamEpisode"
  }

  if (href === "/iz-zajednice/") {
    return (
      route.type === "communityProjects" || route.type === "communityProject"
    )
  }

  const routeByHref: Record<string, Route["type"]> = {
    "/o-projektu/": "about",
    "/sigurnost/": "safety",
    "/bitcoin-core-tecaj/": "bitcoinCoreCourse",
    "/pocni-ovdje/": "beginners",
    "/faq/": "faq",
    "/resursi/": "resources",
    "/zajednica/": "community",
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
    title: "Sadržaj",
    items: [
      { label: "DvadesetJedan Podcast", href: LIVESTREAM_URL },
      { label: "Susreti", href: EVENTS_URL },
      { label: "Članci", href: ARTICLES_URL },
      { label: "Bitcoin za početnike", href: BEGINNERS_URL },
      { label: "Čuvanje bitcoina", href: SAFETY_URL },
      { label: "Bitcoin Core Tečaj", href: BITCOIN_CORE_COURSE_URL },
      { label: "Resursi", href: RESOURCES_URL },
      { label: "Česta pitanja", href: FAQ_URL },
    ],
  },
  {
    title: "Kanali i projekt",
    items: [
      { label: "Zajednica", href: COMMUNITY_PAGE_URL },
      { label: "Telegram grupa", href: COMMUNITY_URL, external: true },
      { label: "YouTube", href: YOUTUBE_URL, external: true },
      { label: "X", href: X_URL, external: true },
      { label: "GitHub", href: GITHUB_URL, external: true },
      { label: "RSS", href: "/rss.xml", external: true },
      { label: "Iz zajednice", href: COMMUNITY_PROJECTS_URL },
      { label: "O projektu", href: ABOUT_URL },
    ],
  },
] as const

export function Footer() {
  const route = useCurrentRoute()

  return (
    <footer className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8">
      <hr className="mb-10 border-0 border-t border-border/80" />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full bg-primary" />
            <h2 className="text-lg font-semibold tracking-[-0.03em] text-foreground">
              DvadesetJedan
            </h2>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Bitcoin-only zajednica, nedjeljni podcast i druženja uživo na našim
            jezicima.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:col-span-6">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                {column.title}
              </h3>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {column.items.map((item) => {
                  const isActive = isActiveFooterLink(route, item.href)

                  return (
                    <li key={item.label}>
                      <a
                        aria-current={isActive ? "page" : undefined}
                        className={`inline-flex min-h-11 min-w-11 w-fit items-center border-b px-0.5 transition-colors ${
                          isActive
                            ? "border-primary font-medium text-foreground"
                            : "border-transparent hover:border-primary/50 hover:text-foreground"
                        }`}
                        href={item.external ? item.href : withBasePath(item.href)}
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
