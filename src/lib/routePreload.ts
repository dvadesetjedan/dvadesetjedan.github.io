import type { ComponentType } from "react"

import { loadArticleContent } from "@/data/articleContent/loaders"
import type { Route } from "@/lib/routes"

export type PreloadedRoute = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  PageComponent?: ComponentType<any>
  articleContent?: string
}

export async function preloadInitialRoute(
  route: Route,
): Promise<PreloadedRoute> {
  switch (route.type) {
    case "home":
      return {}
    case "about": {
      const m = await import("@/pages/AboutPage")
      return { PageComponent: m.AboutPage }
    }
    case "topics": {
      const m = await import("@/pages/TopicsPage")
      return { PageComponent: m.TopicsPage }
    }
    case "faq": {
      const m = await import("@/pages/FaqPage")
      return { PageComponent: m.FaqPage }
    }
    case "resources": {
      const m = await import("@/pages/ResourcesPage")
      return { PageComponent: m.ResourcesPage }
    }
    case "safety": {
      const m = await import("@/pages/SafetyPage")
      return { PageComponent: m.SafetyPage }
    }
    case "livestream": {
      const m = await import("@/pages/LivestreamPage")
      return { PageComponent: m.LivestreamPage }
    }
    case "livestreamEpisode": {
      const m = await import("@/pages/LivestreamEpisodePage")
      return { PageComponent: m.LivestreamEpisodePage }
    }
    case "articles": {
      const m = await import("@/pages/ArticlesPage")
      return { PageComponent: m.ArticlesPage }
    }
    case "article": {
      const [m, articleContent] = await Promise.all([
        import("@/pages/ArticlePage"),
        loadArticleContent(route.slug),
      ])
      return { PageComponent: m.ArticlePage, articleContent }
    }
    case "beginners": {
      const m = await import("@/pages/BeginnersPage")
      return { PageComponent: m.BeginnersPage }
    }
    case "contribute": {
      const m = await import("@/pages/ContributePage")
      return { PageComponent: m.ContributePage }
    }
    case "community": {
      const m = await import("@/pages/CommunityPage")
      return { PageComponent: m.CommunityPage }
    }
    case "communityProjects": {
      const m = await import("@/pages/CommunityProjectsPage")
      return { PageComponent: m.CommunityProjectsPage }
    }
    case "communityProject": {
      const m = await import("@/pages/CommunityProjectPage")
      return { PageComponent: m.CommunityProjectPage }
    }
    case "events": {
      const m = await import("@/pages/EventsPage")
      return { PageComponent: m.EventsPage }
    }
    case "event": {
      const m = await import("@/pages/EventPage")
      return { PageComponent: m.EventPage }
    }
    case "cities": {
      const m = await import("@/pages/CitiesPage")
      return { PageComponent: m.CitiesPage }
    }
    case "city": {
      const m = await import("@/pages/CityPage")
      return { PageComponent: m.CityPage }
    }
    case "startMeetup": {
      const m = await import("@/pages/StartMeetupPage")
      return { PageComponent: m.StartMeetupPage }
    }
    case "internalConcept": {
      const m = await import("@/pages/InternalConceptPage")
      return { PageComponent: m.InternalConceptPage }
    }
    case "notFound":
    default:
      return {}
  }
}
