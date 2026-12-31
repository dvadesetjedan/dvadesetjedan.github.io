import type { ComponentType } from "react"

import { loadArticleContent } from "@/data/articleContent/loaders"
import type { Route } from "@/lib/routes"

export type PreloadedRoute = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  PageComponent?: ComponentType<any>
  articleContent?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const componentCache = new Map<Route["type"], ComponentType<any>>()
const articleContentCache = new Map<string, string | undefined>()
const pendingRouteLoads = new Map<string, Promise<PreloadedRoute>>()

function getRouteCacheKey(route: Route): string {
  return route.type === "article" ? `article:${route.slug}` : route.type
}

export function getCachedRoute(route: Route): PreloadedRoute | null {
  if (route.type === "home" || route.type === "notFound") {
    return {}
  }

  const PageComponent = componentCache.get(route.type)
  if (!PageComponent) return null

  if (route.type === "article") {
    if (!articleContentCache.has(route.slug)) return null
    return {
      PageComponent,
      articleContent: articleContentCache.get(route.slug),
    }
  }

  return { PageComponent }
}

async function loadUncachedRoute(route: Route): Promise<PreloadedRoute> {
  switch (route.type) {
    case "home":
    case "notFound":
      return {}
    case "about": {
      const m = await import("@/pages/AboutPage")
      componentCache.set(route.type, m.AboutPage)
      return { PageComponent: m.AboutPage }
    }
    case "topics": {
      const m = await import("@/pages/TopicsPage")
      componentCache.set(route.type, m.TopicsPage)
      return { PageComponent: m.TopicsPage }
    }
    case "faq": {
      const m = await import("@/pages/FaqPage")
      componentCache.set(route.type, m.FaqPage)
      return { PageComponent: m.FaqPage }
    }
    case "resources": {
      const m = await import("@/pages/ResourcesPage")
      componentCache.set(route.type, m.ResourcesPage)
      return { PageComponent: m.ResourcesPage }
    }
    case "safety": {
      const m = await import("@/pages/SafetyPage")
      componentCache.set(route.type, m.SafetyPage)
      return { PageComponent: m.SafetyPage }
    }
    case "bitcoinCoreCourse": {
      const m = await import("@/pages/BitcoinCoreCoursePage")
      componentCache.set(route.type, m.BitcoinCoreCoursePage)
      return { PageComponent: m.BitcoinCoreCoursePage }
    }
    case "livestream": {
      const m = await import("@/pages/LivestreamPage")
      componentCache.set(route.type, m.LivestreamPage)
      return { PageComponent: m.LivestreamPage }
    }
    case "livestreamEpisode": {
      const m = await import("@/pages/LivestreamEpisodePage")
      componentCache.set(route.type, m.LivestreamEpisodePage)
      return { PageComponent: m.LivestreamEpisodePage }
    }
    case "articles": {
      const m = await import("@/pages/ArticlesPage")
      componentCache.set(route.type, m.ArticlesPage)
      return { PageComponent: m.ArticlesPage }
    }
    case "article": {
      const [m, articleContent] = await Promise.all([
        import("@/pages/ArticlePage"),
        loadArticleContent(route.slug),
      ])
      componentCache.set(route.type, m.ArticlePage)
      articleContentCache.set(route.slug, articleContent)
      return { PageComponent: m.ArticlePage, articleContent }
    }
    case "beginners": {
      const m = await import("@/pages/BeginnersPage")
      componentCache.set(route.type, m.BeginnersPage)
      return { PageComponent: m.BeginnersPage }
    }
    case "contribute": {
      const m = await import("@/pages/ContributePage")
      componentCache.set(route.type, m.ContributePage)
      return { PageComponent: m.ContributePage }
    }
    case "community": {
      const m = await import("@/pages/CommunityPage")
      componentCache.set(route.type, m.CommunityPage)
      return { PageComponent: m.CommunityPage }
    }
    case "communityProjects": {
      const m = await import("@/pages/CommunityProjectsPage")
      componentCache.set(route.type, m.CommunityProjectsPage)
      return { PageComponent: m.CommunityProjectsPage }
    }
    case "communityProject": {
      const m = await import("@/pages/CommunityProjectPage")
      componentCache.set(route.type, m.CommunityProjectPage)
      return { PageComponent: m.CommunityProjectPage }
    }
    case "events": {
      const m = await import("@/pages/EventsPage")
      componentCache.set(route.type, m.EventsPage)
      return { PageComponent: m.EventsPage }
    }
    case "event": {
      const m = await import("@/pages/EventPage")
      componentCache.set(route.type, m.EventPage)
      return { PageComponent: m.EventPage }
    }
    case "cities": {
      const m = await import("@/pages/CitiesPage")
      componentCache.set(route.type, m.CitiesPage)
      return { PageComponent: m.CitiesPage }
    }
    case "city": {
      const m = await import("@/pages/CityPage")
      componentCache.set(route.type, m.CityPage)
      return { PageComponent: m.CityPage }
    }
    case "startMeetup": {
      const m = await import("@/pages/StartMeetupPage")
      componentCache.set(route.type, m.StartMeetupPage)
      return { PageComponent: m.StartMeetupPage }
    }
    case "internalConcept": {
      const m = await import("@/pages/InternalConceptPage")
      componentCache.set(route.type, m.InternalConceptPage)
      return { PageComponent: m.InternalConceptPage }
    }
    default:
      return {}
  }
}

export async function preloadRoute(route: Route): Promise<PreloadedRoute> {
  const cached = getCachedRoute(route)
  if (cached !== null) {
    return cached
  }

  const key = getRouteCacheKey(route)
  const existing = pendingRouteLoads.get(key)
  if (existing) {
    return existing
  }

  const request = loadUncachedRoute(route).finally(() => {
    pendingRouteLoads.delete(key)
  })
  pendingRouteLoads.set(key, request)

  return request
}

export const preloadInitialRoute = preloadRoute
