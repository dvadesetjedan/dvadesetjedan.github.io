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

import { loadArticleContent } from "@/data/articleContent/loaders"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import { events } from "@/data/events"
import { HomePage } from "@/pages/HomePage"
import { LoadingPage } from "@/pages/LoadingPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { RouteContext } from "@/lib/routeContext"
import {
  cleanPathFromLegacyHash,
  parseRouteFromPath,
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

function resolveInitialRoute(): Route {
  if (typeof window === "undefined") return { type: "home" }

  const legacyPath = cleanPathFromLegacyHash(window.location.hash)
  if (legacyPath) {
    window.history.replaceState(null, "", legacyPath)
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
    const onPopState = () => {
      navigationKind.current = "pop"
      setRoute(parseRouteFromPath(window.location.pathname))
      window.dispatchEvent(new Event("dvadesetjedan:navigation"))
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

      const target = event.target
      if (!(target instanceof Element)) return

      const anchor = target.closest<HTMLAnchorElement>("a[href]")
      if (!anchor) return
      if (anchor.hasAttribute("download")) return
      if (anchor.target && anchor.target !== "_self") return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (/\/[^/]+\.[a-z0-9]{2,8}$/i.test(url.pathname)) return

      event.preventDefault()
      navigationKind.current = "push"
      window.history.pushState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      )
      setRoute(parseRouteFromPath(url.pathname))
      window.dispatchEvent(new Event("dvadesetjedan:navigation"))
    }

    window.history.scrollRestoration = "auto"
    window.addEventListener("popstate", onPopState)
    document.addEventListener("click", onClick)
    return () => {
      window.removeEventListener("popstate", onPopState)
      document.removeEventListener("click", onClick)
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

  switch (route.type) {
    case "home":
      page = <HomePage />
      break
    case "about": {
      const Page = usePreloadedComponent ? initialPageComponent! : AboutPage
      page = <Page />
      break
    }
    case "topics": {
      const Page = usePreloadedComponent ? initialPageComponent! : TopicsPage
      page = <Page />
      break
    }
    case "faq": {
      const Page = usePreloadedComponent ? initialPageComponent! : FaqPage
      page = <Page />
      break
    }
    case "resources": {
      const Page = usePreloadedComponent ? initialPageComponent! : ResourcesPage
      page = <Page />
      break
    }
    case "safety": {
      const Page = usePreloadedComponent ? initialPageComponent! : SafetyPage
      page = <Page />
      break
    }
    case "livestream": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : LivestreamPage
      page = <Page />
      break
    }
    case "livestreamEpisode": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : LivestreamEpisodePage
      page = <Page slug={route.slug} />
      break
    }
    case "articles": {
      const Page = usePreloadedComponent ? initialPageComponent! : ArticlesPage
      page = <Page articles={articleMetas} />
      break
    }
    case "article": {
      if (!selectedArticleMeta) {
        page = <NotFoundPage />
        break
      }

      const contentHtml = articleContents[selectedArticleMeta.slug]
      const Page = usePreloadedComponent ? initialPageComponent! : ArticlePage
      page =
        contentHtml !== undefined ? (
          <Page
            article={{ ...selectedArticleMeta, contentHtml }}
            articles={articleMetas}
          />
        ) : (
          <LoadingPage
            eyebrow="Članci"
            message="Pripremamo odabrani članak."
            title="Učitavamo članak."
          />
        )
      break
    }
    case "beginners": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : BeginnersPage
      page = <Page articles={articleMetas} />
      break
    }
    case "contribute": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : ContributePage
      page = <Page />
      break
    }
    case "community": {
      const Page = usePreloadedComponent ? initialPageComponent! : CommunityPage
      page = <Page />
      break
    }
    case "communityProjects": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : CommunityProjectsPage
      page = <Page />
      break
    }
    case "communityProject": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : CommunityProjectPage
      page = <Page slug={route.slug} />
      break
    }
    case "events": {
      const Page = usePreloadedComponent ? initialPageComponent! : EventsPage
      page = <Page cities={cities} events={events} />
      break
    }
    case "event": {
      const Page = usePreloadedComponent ? initialPageComponent! : EventPage
      page = selectedEvent ? <Page event={selectedEvent} /> : <NotFoundPage />
      break
    }
    case "cities": {
      const Page = usePreloadedComponent ? initialPageComponent! : CitiesPage
      page = <Page cities={cities} events={events} />
      break
    }
    case "city": {
      const Page = usePreloadedComponent ? initialPageComponent! : CityPage
      page = selectedCity ? (
        <Page city={selectedCity} events={events} />
      ) : (
        <NotFoundPage />
      )
      break
    }
    case "startMeetup": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : StartMeetupPage
      page = <Page />
      break
    }
    case "internalConcept": {
      const Page = usePreloadedComponent
        ? initialPageComponent!
        : InternalConceptPage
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
      {route.type === "home" ||
      route.type === "notFound" ||
      usePreloadedComponent ? (
        page
      ) : (
        <Suspense
          fallback={
            <LoadingPage
              eyebrow="DvadesetJedan"
              message="Pripremamo traženu stranicu."
              title="Učitavamo sadržaj."
            />
          }
        >
          {page}
        </Suspense>
      )}
    </RouteContext.Provider>
  )
}

export default App
