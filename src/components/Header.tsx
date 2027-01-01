import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react"

import { TelegramIcon } from "@/components/Icons"
import { OptimizedImage } from "@/components/OptimizedImage"
import {
  ABOUT_URL,
  ARTICLES_URL,
  BEGINNERS_URL,
  BITCOIN_CORE_COURSE_URL,
  CITIES_URL,
  COMMUNITY_PAGE_URL,
  COMMUNITY_PROJECTS_URL,
  CONTRIBUTE_URL,
  EVENTS_URL,
  FAQ_URL,
  LIVESTREAM_URL,
  RESOURCES_URL,
  SAFETY_URL,
  START_MEETUP_URL,
  TOPICS_URL,
  media,
} from "@/data/site"
import { communityHref } from "@/lib/content"
import { useCurrentRoute } from "@/lib/routeContext"
import type { Route } from "@/lib/routes"
import {
  applyTheme,
  getInitialTheme,
  storeTheme,
  type ColorTheme,
} from "@/lib/theme"

function isActiveNavigationItem(route: Route, href: string) {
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

function isLearningRoute(route: Route) {
  return (
    route.type === "beginners" ||
    route.type === "safety" ||
    route.type === "bitcoinCoreCourse" ||
    route.type === "topics" ||
    route.type === "resources" ||
    route.type === "faq"
  )
}

function isEventsRoute(route: Route) {
  return (
    route.type === "events" ||
    route.type === "event" ||
    route.type === "cities" ||
    route.type === "city" ||
    route.type === "startMeetup"
  )
}

const learningMenuItems = [
  {
    label: "Bitcoin za početnike",
    description: "21 kratki korak od nule",
    href: BEGINNERS_URL,
  },
  {
    label: "Čuvanje bitcoina",
    description: "Novčanici, ključevi i backup",
    href: SAFETY_URL,
  },
  {
    label: "Bitcoin Core Self-Custody Tečaj",
    description: "Napredni Linux i Bitcoin Core",
    href: BITCOIN_CORE_COURSE_URL,
  },
] as const

const headerCopy = {
  telegram: "Telegram grupa",
  telegramLong: "Uđi u Telegram grupu",
  light: "Prebaci na svijetli način",
  dark: "Prebaci na tamni način",
  openMenu: "Otvori izbornik",
  closeMenu: "Zatvori izbornik",
  navigationLabel: "Glavna navigacija",
} as const

const drawerSections = [
  {
    title: "Učenje",
    links: [
      { label: "Bitcoin za početnike", href: BEGINNERS_URL },
      { label: "Čuvanje bitcoina", href: SAFETY_URL },
      { label: "Članci", href: ARTICLES_URL },
      { label: "Bitcoin Core Self-Custody Tečaj", href: BITCOIN_CORE_COURSE_URL },
      { label: "Resursi", href: RESOURCES_URL },
      { label: "FAQ", href: FAQ_URL },
    ],
  },
  {
    title: "Podcast i susreti",
    links: [
      { label: "DvadesetJedan Podcast", href: LIVESTREAM_URL },
      { label: "Zajednica i susreti", href: EVENTS_URL },
      { label: "Gradovi", href: CITIES_URL },
      { label: "Pokreni meetup", href: START_MEETUP_URL },
    ],
  },
  {
    title: "Projekt",
    links: [
      { label: "O projektu", href: ABOUT_URL },
      { label: "Zajednica", href: COMMUNITY_PAGE_URL },
      { label: "Iz zajednice", href: COMMUNITY_PROJECTS_URL },
      { label: "Doprinesi", href: CONTRIBUTE_URL },
      { label: "Teme", href: TOPICS_URL },
    ],
  },
] as const

const subscribeTheme = (callback: () => void) => {
  if (typeof window === "undefined") return () => {}
  window.addEventListener("dvadesetjedan:theme", callback)
  return () => window.removeEventListener("dvadesetjedan:theme", callback)
}

const getThemeSnapshot = (): ColorTheme => getInitialTheme()
const getServerThemeSnapshot = (): ColorTheme => "light"

export function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const route = useCurrentRoute()
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  )
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [learnOpen, setLearnOpen] = useState(false)
  const learnMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!learnOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (
        learnMenuRef.current &&
        !learnMenuRef.current.contains(event.target as Node)
      ) {
        setLearnOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLearnOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [learnOpen])

  const openDrawer = useCallback(async () => {
    const drawer = drawerRef.current
    const scroller = scrollerRef.current
    if (!drawer || !scroller || drawer.open) return

    drawer.showModal()

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior })
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
    }

    const maxScroll = scroller.scrollWidth - scroller.clientWidth
    scroller.scrollTo({ left: maxScroll, behavior: "auto" })
    closeBtnRef.current?.focus({ preventScroll: true })
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => {
    const drawer = drawerRef.current
    const scroller = scrollerRef.current
    if (!drawer || !scroller || !drawer.open) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawer.close()
      setDrawerOpen(false)
      return
    }

    scroller.scrollTo({ left: 0, behavior: "auto" })
  }, [])

  useEffect(() => {
    const drawer = drawerRef.current
    const scroller = scrollerRef.current
    const sheet = sheetRef.current
    if (!drawer || !scroller || !sheet) return

    const syncHeaderScroll = () => {
      if (headerRef.current) {
        headerRef.current.dataset.scrolled =
          window.scrollY > 12 ? "true" : "false"
      }
    }
    syncHeaderScroll()
    window.addEventListener("scroll", syncHeaderScroll, { passive: true })

    const visibleThreshold = 1 / Math.max(1, window.innerWidth)
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (!entry || !drawer.open) return

        if (entry.intersectionRatio < visibleThreshold) {
          drawer.close()
          setDrawerOpen(false)
        } else if (entry.intersectionRatio >= 0.99) {
          setDrawerOpen(true)
        }
      },
      { root: drawer, threshold: [visibleThreshold, 0.99] },
    )
    observer.observe(sheet)

    let removeScrollFallback: (() => void) | undefined
    if (!CSS.supports("animation-timeline: scroll()")) {
      const onScroll = () => {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth
        const ratio = maxScroll > 0 ? scroller.scrollLeft / maxScroll : 0
        drawer.style.setProperty("--drawer-backdrop", String(ratio))
      }
      scroller.addEventListener("scroll", onScroll, { passive: true })
      removeScrollFallback = () =>
        scroller.removeEventListener("scroll", onScroll)
    }

    const onCancel = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault()
        closeDrawer()
      }
    }

    const onClose = () => {
      setDrawerOpen(false)
    }

    const mediaQuery = window.matchMedia("(min-width: 768px)")
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches && drawer.open) {
        drawer.close()
        setDrawerOpen(false)
      }
    }

    drawer.addEventListener("cancel", onCancel)
    drawer.addEventListener("close", onClose)
    mediaQuery.addEventListener("change", onMediaChange)

    return () => {
      window.removeEventListener("scroll", syncHeaderScroll)
      observer.disconnect()
      removeScrollFallback?.()
      drawer.removeEventListener("cancel", onCancel)
      drawer.removeEventListener("close", onClose)
      mediaQuery.removeEventListener("change", onMediaChange)
    }
  }, [closeDrawer])

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark"
    storeTheme(nextTheme)
    applyTheme(nextTheme)
    window.dispatchEvent(new Event("dvadesetjedan:theme"))
  }

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-border/70 bg-background/88 backdrop-blur-xl transition-shadow duration-150"
        ref={headerRef}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2.5 sm:gap-4 sm:px-8 sm:py-4">
          <a
            aria-label="DvadesetJedan početna"
            className="inline-flex min-h-11 min-w-0 shrink-0 grow-0 items-center"
            href="/"
          >
            {media.logoUrl ? (
              <>
                <OptimizedImage
                  alt="DvadesetJedan"
                  className="block h-auto w-auto max-h-6 max-w-[10rem] object-contain sm:max-h-8 sm:max-w-[13rem]"
                  decoding="async"
                  height={74}
                  pictureClassName="block dark:hidden"
                  src={media.logoUrl}
                  width={850}
                />
                <OptimizedImage
                  alt="DvadesetJedan"
                  className="block h-auto w-auto max-h-6 max-w-[10rem] object-contain sm:max-h-8 sm:max-w-[13rem]"
                  decoding="async"
                  height={74}
                  pictureClassName="hidden dark:block"
                  src="/images/dvadesetjedan-logo-dark.png"
                  width={850}
                />
              </>
            ) : (
              <span className="text-lg font-semibold tracking-[-0.03em] text-foreground">
                DvadesetJedan
              </span>
            )}
          </a>

          <nav
            aria-label={headerCopy.navigationLabel}
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex lg:gap-8"
          >
            <a
              aria-current={
                isActiveNavigationItem(route, LIVESTREAM_URL)
                  ? "page"
                  : undefined
              }
              className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 transition-colors ${
                isActiveNavigationItem(route, LIVESTREAM_URL)
                  ? "border-primary text-foreground"
                  : "border-transparent hover:text-foreground"
              }`}
              href={LIVESTREAM_URL}
            >
              Podcast
            </a>

            <a
              aria-current={isEventsRoute(route) ? "page" : undefined}
              className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 transition-colors ${
                isEventsRoute(route)
                  ? "border-primary text-foreground"
                  : "border-transparent hover:text-foreground"
              }`}
              href={EVENTS_URL}
            >
              Susreti
            </a>

            <a
              aria-current={
                isActiveNavigationItem(route, ARTICLES_URL) ? "page" : undefined
              }
              className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 transition-colors ${
                isActiveNavigationItem(route, ARTICLES_URL)
                  ? "border-primary text-foreground"
                  : "border-transparent hover:text-foreground"
              }`}
              href={ARTICLES_URL}
            >
              Članci
            </a>

            <div className="relative" ref={learnMenuRef}>
              <button
                aria-expanded={learnOpen}
                aria-haspopup="menu"
                className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 transition-colors ${
                  isLearningRoute(route) || learnOpen
                    ? "border-primary text-foreground"
                    : "border-transparent hover:text-foreground"
                }`}
                onClick={() => setLearnOpen((open) => !open)}
                type="button"
              >
                <span>Učenje</span>
                <ChevronDown
                  className={`size-3.5 transition-transform duration-150 ${
                    learnOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {learnOpen ? (
                <div
                  className="absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 rounded-[1.25rem] bg-popover p-2 shadow-[var(--shadow-border-hover)]"
                  role="menu"
                >
                  {learningMenuItems.map((item) => {
                    const isActive = isActiveNavigationItem(route, item.href)
                    return (
                      <a
                        aria-current={isActive ? "page" : undefined}
                        className={`block rounded-xl px-3.5 py-2.5 transition-colors ${
                          isActive
                            ? "bg-primary/14 text-foreground"
                            : "text-foreground hover:bg-secondary/70"
                        }`}
                        href={item.href}
                        key={item.href}
                        onClick={() => setLearnOpen(false)}
                        role="menuitem"
                      >
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      </a>
                    )
                  })}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              aria-label={
                theme === "dark" ? headerCopy.light : headerCopy.dark
              }
              className="relative inline-flex size-11 items-center justify-center rounded-full bg-card text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              onClick={toggleTheme}
              onMouseDown={(event) => event.preventDefault()}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-0 flex items-center justify-center transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${
                  theme === "dark"
                    ? "scale-100 opacity-100"
                    : "scale-[0.25] opacity-0 blur-[4px]"
                }`}
              >
                <Sun className="size-4" />
              </span>
              <span
                aria-hidden="true"
                className={`absolute inset-0 flex items-center justify-center transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${
                  theme === "light"
                    ? "scale-100 opacity-100"
                    : "scale-[0.25] opacity-0 blur-[4px]"
                }`}
              >
                <Moon className="size-4" />
              </span>
            </button>

            <a
              aria-label={headerCopy.telegram}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-card py-2 pl-3 pr-3 text-sm font-medium text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:gap-2 sm:pl-3.5 sm:pr-6"
              href={communityHref()}
              rel="noopener noreferrer"
              target="_blank"
            >
              <TelegramIcon />
              <span className="hidden sm:inline">{headerCopy.telegram}</span>
            </a>

            <button
              aria-controls="mobile-nav-drawer"
              aria-expanded={drawerOpen}
              aria-label={headerCopy.openMenu}
              className="inline-flex size-11 items-center justify-center rounded-full bg-card text-foreground shadow-[var(--shadow-border)] transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-background hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 md:hidden"
              onClick={() => void openDrawer()}
              type="button"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        aria-label={headerCopy.navigationLabel}
        className="mobile-drawer"
        id="mobile-nav-drawer"
        onClick={(event) => {
          if (sheetRef.current && !sheetRef.current.contains(event.target as Node)) {
            closeDrawer()
          }
        }}
        ref={drawerRef}
      >
        <div className="mobile-drawer-scroller" ref={scrollerRef}>
          <nav
            aria-label={headerCopy.navigationLabel}
            className="mobile-drawer-sheet flex flex-col border-l border-border bg-background px-5 pb-8 pt-4 text-foreground shadow-2xl"
            ref={sheetRef}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
                DvadesetJedan
              </span>
              <button
                aria-label={headerCopy.closeMenu}
                className="inline-flex size-11 items-center justify-center rounded-full bg-card text-foreground shadow-[var(--shadow-border)] transition-transform active:scale-[0.96] motion-reduce:transition-none"
                onClick={closeDrawer}
                ref={closeBtnRef}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-6">
              {drawerSections.map((section) => (
                <div key={section.title}>
                  <p className="px-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {section.title}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {section.links.map((item) => {
                      const isActive = isActiveNavigationItem(route, item.href)

                      return (
                        <li key={item.href}>
                          <a
                            aria-current={isActive ? "page" : undefined}
                            className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-base font-medium transition-colors ${
                              isActive
                                ? "bg-primary/14 text-foreground"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
                            }`}
                            href={item.href}
                            onClick={closeDrawer}
                          >
                            <span>{item.label}</span>
                            {isActive ? (
                              <span className="size-2 rounded-full bg-primary" />
                            ) : null}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-border/70 pt-5">
              <a
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-transform active:scale-[0.96] motion-reduce:transition-none"
                href={communityHref()}
                onClick={closeDrawer}
                rel="noopener noreferrer"
                target="_blank"
              >
                <TelegramIcon />
                <span>{headerCopy.telegramLong}</span>
                <ArrowUpRight className="size-4" />
              </a>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  )
}
