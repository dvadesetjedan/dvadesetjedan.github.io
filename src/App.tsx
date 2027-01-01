import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react"

import {
  RouteTransitionBar,
  type RouteTransitionState,
} from "@/components/RouteTransitionBar"
import { loadArticleContent } from "@/data/articleContent/loaders"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import { events } from "@/data/events"
import { HomePage } from "@/pages/HomePage"
import { LoadingPage } from "@/pages/LoadingPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { RouteContext } from "@/lib/routeContext"
import { getCachedRoute, preloadRoute } from "@/lib/routePreload"
import {
  cleanPathFromLegacyHash,
  normalizePath,
  parseRouteFromPath,
  withBasePath,
  type Route,
} from "@/lib/routes"

const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((module) => ({
    default: module.AboutPage,
  })),
)

const TopicsPage = lazy(() =>
  import("@/pages/TopicsPage").then((module) => ({
    default: module.TopicsPage,
  })),
)

const FaqPage = lazy(() =>
  import("@/pages/FaqPage").then((module) => ({
    default: module.FaqPage,
  })),
)

const ResourcesPage = lazy(() =>
  import("@/pages/ResourcesPage").then((module) => ({
    default: module.ResourcesPage,
  })),
)

const SafetyPage = lazy(() =>
  import("@/pages/SafetyPage").then((module) => ({
    default: module.SafetyPage,
  })),
)

const BitcoinCoreCoursePage = lazy(() =>
  import("@/pages/BitcoinCoreCoursePage").then((module) => ({
    default: module.BitcoinCoreCoursePage,
  })),
)

const LivestreamPage = lazy(() =>
  import("@/pages/LivestreamPage").then((module) => ({
    default: module.LivestreamPage,
  })),
)

const LivestreamEpisodePage = lazy(() =>
  import("@/pages/LivestreamEpisodePage").then((module) => ({
    default: module.LivestreamEpisodePage,
  })),
)

const ArticlesPage = lazy(() =>
  import("@/pages/ArticlesPage").then((module) => ({
    default: module.ArticlesPage,
  })),
)

const ArticlePage = lazy(() =>
  import("@/pages/ArticlePage").then((module) => ({
    default: module.ArticlePage,
  })),
)

const BeginnersPage = lazy(() =>
  import("@/pages/BeginnersPage").then((module) => ({
    default: module.BeginnersPage,
  })),
)

const ContributePage = lazy(() =>
  import("@/pages/ContributePage").then((module) => ({
    default: module.ContributePage,
  })),
)

const CommunityPage = lazy(() =>
  import("@/pages/CommunityPage").then((module) => ({
    default: module.CommunityPage,
  })),
)

const CommunityProjectsPage = lazy(() =>
  import("@/pages/CommunityProjectsPage").then((module) => ({
    default: module.CommunityProjectsPage,
  })),
)

const CommunityProjectPage = lazy(() =>
  import("@/pages/CommunityProjectPage").then((module) => ({
    default: module.CommunityProjectPage,
  })),
)

const EventsPage = lazy(() =>
  import("@/pages/EventsPage").then((module) => ({
    default: module.EventsPage,
  })),
)

const EventPage = lazy(() =>
  import("@/pages/EventPage").then((module) => ({
    default: module.EventPage,
  })),
)

const CitiesPage = lazy(() =>
  import("@/pages/CitiesPage").then((module) => ({
    default: module.CitiesPage,
  })),
)

const CityPage = lazy(() =>
  import("@/pages/CityPage").then((module) => ({
    default: module.CityPage,
  })),
)

const StartMeetupPage = lazy(() =>
  import("@/pages/StartMeetupPage").then((module) => ({
    default: module.StartMeetupPage,
  })),
)

const InternalConceptPage = lazy(() =>
  import("@/pages/InternalConceptPage").then((module) => ({
    default: module.InternalConceptPage,
  })),
)

function getInternalNavigationUrl(target: EventTarget | null): URL | null {
  if (!(target instanceof Element)) return null

  const anchor = target.closest<HTMLAnchorElement>("a[href]")
  if (!anchor) return null
  if (anchor.hasAttribute("download")) return null
  if (anchor.target && anchor.target !== "_self") return null

  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return null
  if (/\/[^/]+\.[a-z0-9]{2,8}$/i.test(url.pathname)) return null

  return url
}

function shouldPreloadOnIntent(): boolean {
  if (typeof navigator === "undefined") return true

  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection

  return !connection?.saveData
}

function resolveInitialRoute(): Route {
  if (typeof window === "undefined") return { type: "home" }

  const legacyPath = cleanPathFromLegacyHash(window.location.hash)
  if (legacyPath) {
    window.history.replaceState(null, "", withBasePath(legacyPath))
    return parseRouteFromPath(legacyPath)
  }

  return parseRouteFromPath(window.location.pathname)
}

function App({
  initialRoute,
  initialPageComponent,
  initialArticleContent,
}: {
  initialRoute?: Route
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialPageComponent?: ComponentType<any>
  initialArticleContent?: string
} = {}) {
  const navigationKind = useRef<"initial" | "push" | "pop">("initial")
  const navRequestIdRef = useRef(0)
  const finishTimerRef = useRef<number | null>(null)
  const [navBarState, setNavBarState] = useState<RouteTransitionState>("idle")
  const [route, setRoute] = useState<Route>(
    () => initialRoute ?? resolveInitialRoute(),
  )
  const [articleContents, setArticleContents] = useState<
    Record<string, string>
  >(() =>
    initialRoute?.type === "article" && initialArticleContent !== undefined
      ? { [initialRoute.slug]: initialArticleContent }
      : {},
  )

  useEffect(() => {
    const clearFinishTimer = () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current)
        finishTimerRef.current = null
      }
    }

    const commitRoute = (
      nextRoute: Route,
      kind: "push" | "pop",
      pushUrl?: string,
      loadedArticleContent?: string,
    ) => {
      document.documentElement.dataset.navigated = "true"

      if (kind === "push" && pushUrl) {
        window.history.pushState(null, "", pushUrl)
      }

      if (
        nextRoute.type === "article" &&
        loadedArticleContent !== undefined
      ) {
        setArticleContents((prev) =>
          prev[nextRoute.slug] !== undefined
            ? prev
            : { ...prev, [nextRoute.slug]: loadedArticleContent },
        )
      }

      navigationKind.current = kind
      setRoute(nextRoute)
      window.dispatchEvent(new Event("dvadesetjedan:navigation"))
    }

    const finishProgressBar = () => {
      clearFinishTimer()
      setNavBarState("finishing")
      finishTimerRef.current = window.setTimeout(() => {
        finishTimerRef.current = null
        setNavBarState("idle")
      }, 240)
    }

    const navigateTo = (
      nextRoute: Route,
      kind: "push" | "pop",
      url?: URL,
    ) => {
      const requestId = ++navRequestIdRef.current
      const pushUrl = url
        ? `${withBasePath(normalizePath(url.pathname))}${url.search}${url.hash}`
        : undefined
      const cached = getCachedRoute(nextRoute)

      if (cached !== null) {
        clearFinishTimer()
        setNavBarState("idle")
        commitRoute(nextRoute, kind, pushUrl, cached.articleContent)
        return
      }

      clearFinishTimer()
      setNavBarState("loading")

      void preloadRoute(nextRoute)
        .then((loaded) => {
          if (requestId !== navRequestIdRef.current) return
          commitRoute(nextRoute, kind, pushUrl, loaded.articleContent)
          finishProgressBar()
        })
        .catch(() => {
          if (requestId !== navRequestIdRef.current) return
          setNavBarState("idle")
          if (url) {
            window.location.assign(url.href)
          } else {
            window.location.reload()
          }
        })
    }

    const onPopState = () => {
      navigateTo(parseRouteFromPath(window.location.pathname), "pop")
    }

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const url = getInternalNavigationUrl(event.target)
      if (!url) return

      event.preventDefault()
      navigateTo(parseRouteFromPath(url.pathname), "push", url)
    }

    const onIntent = (event: Event) => {
      if (!shouldPreloadOnIntent()) return
      if (event instanceof PointerEvent && event.pointerType === "touch") return

      const url = getInternalNavigationUrl(event.target)
      if (!url) return
      if (url.pathname === window.location.pathname) return

      const nextRoute = parseRouteFromPath(url.pathname)
      if (getCachedRoute(nextRoute) === null) {
        void preloadRoute(nextRoute).catch(() => {})
      }
    }

    window.history.scrollRestoration = "auto"
    window.addEventListener("popstate", onPopState)
    document.addEventListener("click", onClick)
    document.addEventListener("pointerover", onIntent, { passive: true })
    document.addEventListener("focusin", onIntent, { passive: true })
    document.addEventListener("touchstart", onIntent, { passive: true })

    return () => {
      clearFinishTimer()
      window.removeEventListener("popstate", onPopState)
      document.removeEventListener("click", onClick)
      document.removeEventListener("pointerover", onIntent)
      document.removeEventListener("focusin", onIntent)
      document.removeEventListener("touchstart", onIntent)
    }
  }, [])

  useEffect(() => {
    let frame = 0
    let attempts = 0
    let cancelled = false

    const settleNavigation = () => {
      if (cancelled) return

      const rawHash = window.location.hash.slice(1)
      const hashTarget = rawHash
        ? document.getElementById(decodeURIComponent(rawHash))
        : null

      if (rawHash && !hashTarget && attempts < 120) {
        attempts += 1
        frame = window.requestAnimationFrame(settleNavigation)
        return
      }

      if (
        !rawHash &&
        navigationKind.current !== "initial" &&
        document.querySelector('[data-route-loading="true"]') &&
        attempts < 120
      ) {
        attempts += 1
        frame = window.requestAnimationFrame(settleNavigation)
        return
      }

      if (hashTarget) {
        hashTarget.scrollIntoView({ block: "start" })
        hashTarget.setAttribute("tabindex", "-1")
        hashTarget.focus({ preventScroll: true })
      } else {
        if (navigationKind.current === "push") {
          window.scrollTo({ top: 0, behavior: "auto" })
        }

        if (navigationKind.current !== "initial") {
          document
            .getElementById("main-content")
            ?.focus({ preventScroll: true })
        }
      }

      navigationKind.current = "initial"
    }

    frame = window.requestAnimationFrame(settleNavigation)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [route])

  useEffect(() => {
    if (route.type !== "article") return
    const { slug } = route
    if (articleContents[slug] !== undefined) return
    if (!articleMetas.some((entry) => entry.slug === slug)) return

    let cancelled = false
    loadArticleContent(slug).then((contentHtml) => {
      if (cancelled || contentHtml === undefined) return
      setArticleContents((prev) =>
        prev[slug] !== undefined ? prev : { ...prev, [slug]: contentHtml },
      )
    })

    return () => {
      cancelled = true
    }
  }, [articleContents, route])

  const selectedEvent = useMemo(() => {
    if (route.type !== "event") return undefined
    return events.find((event) => event.slug === route.slug)
  }, [route])

  const selectedCity = useMemo(() => {
    if (route.type !== "city") return undefined
    return cities.find((city) => city.slug === route.slug)
  }, [route])

  const selectedArticleMeta = useMemo(() => {
    if (route.type !== "article") return undefined
    return articleMetas.find((article) => article.slug === route.slug)
  }, [route])

  let page: ReactNode
  const usePreloadedComponent = Boolean(
    initialPageComponent && initialRoute && route === initialRoute,
  )
  const cachedRoute = getCachedRoute(route)
  const ResolvedPage = usePreloadedComponent
    ? initialPageComponent
    : cachedRoute?.PageComponent

  switch (route.type) {
    case "home":
      page = <HomePage />
      break
    case "about": {
      const Page = ResolvedPage ?? AboutPage
      page = <Page />
      break
    }
    case "topics": {
      const Page = ResolvedPage ?? TopicsPage
      page = <Page />
      break
    }
    case "faq": {
      const Page = ResolvedPage ?? FaqPage
      page = <Page />
      break
    }
    case "resources": {
      const Page = ResolvedPage ?? ResourcesPage
      page = <Page />
      break
    }
    case "safety": {
      const Page = ResolvedPage ?? SafetyPage
      page = <Page />
      break
    }
    case "bitcoinCoreCourse": {
      const Page = ResolvedPage ?? BitcoinCoreCoursePage
      page = <Page />
      break
    }
    case "livestream": {
      const Page = ResolvedPage ?? LivestreamPage
      page = <Page />
      break
    }
    case "livestreamEpisode": {
      const Page = ResolvedPage ?? LivestreamEpisodePage
      page = <Page slug={route.slug} />
      break
    }
    case "articles": {
      const Page = ResolvedPage ?? ArticlesPage
      page = <Page articles={articleMetas} />
      break
    }
    case "article": {
      if (!selectedArticleMeta) {
        page = <NotFoundPage />
        break
      }

      const contentHtml =
        articleContents[selectedArticleMeta.slug] ?? cachedRoute?.articleContent
      const Page = ResolvedPage ?? ArticlePage
      page =
        contentHtml !== undefined ? (
          <Page
            article={{ ...selectedArticleMeta, contentHtml }}
            articles={articleMetas}
          />
        ) : (
          <LoadingPage title="Učitavanje članka" />
        )
      break
    }
    case "beginners": {
      const Page = ResolvedPage ?? BeginnersPage
      page = <Page articles={articleMetas} />
      break
    }
    case "contribute": {
      const Page = ResolvedPage ?? ContributePage
      page = <Page />
      break
    }
    case "community": {
      const Page = ResolvedPage ?? CommunityPage
      page = <Page />
      break
    }
    case "communityProjects": {
      const Page = ResolvedPage ?? CommunityProjectsPage
      page = <Page />
      break
    }
    case "communityProject": {
      const Page = ResolvedPage ?? CommunityProjectPage
      page = <Page slug={route.slug} />
      break
    }
    case "events": {
      const Page = ResolvedPage ?? EventsPage
      page = <Page cities={cities} events={events} />
      break
    }
    case "event": {
      const Page = ResolvedPage ?? EventPage
      page = selectedEvent ? <Page event={selectedEvent} /> : <NotFoundPage />
      break
    }
    case "cities": {
      const Page = ResolvedPage ?? CitiesPage
      page = <Page cities={cities} events={events} />
      break
    }
    case "city": {
      const Page = ResolvedPage ?? CityPage
      page = selectedCity ? (
        <Page city={selectedCity} events={events} />
      ) : (
        <NotFoundPage />
      )
      break
    }
    case "startMeetup": {
      const Page = ResolvedPage ?? StartMeetupPage
      page = <Page />
      break
    }
    case "internalConcept": {
      const Page = ResolvedPage ?? InternalConceptPage
      page = <Page />
      break
    }
    case "notFound":
      page = <NotFoundPage />
      break
    default:
      page = <NotFoundPage />
  }

  return (
    <RouteContext.Provider value={route}>
      <RouteTransitionBar state={navBarState} />
      {route.type === "home" ||
      route.type === "notFound" ||
      Boolean(ResolvedPage) ? (
        page
      ) : (
        <Suspense fallback={<LoadingPage title="Učitavanje stranice" />}>
          {page}
        </Suspense>
      )}
    </RouteContext.Provider>
  )
}

export default App
