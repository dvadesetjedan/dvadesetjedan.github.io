import type { ReactNode } from "react"
import { renderToString } from "react-dom/server"

import { articleContentBySlug } from "@/data/articleContent/all"
import { articleMetas } from "@/data/articlesIndex"
import { cities } from "@/data/cities"
import { publishedCommunityProjects } from "@/data/communityProjects"
import { episodes } from "@/data/episodes"
import { events } from "@/data/events"
import { RouteContext } from "@/lib/routeContext"
import { parseRouteFromPath } from "@/lib/routes"
import { AboutPage } from "@/pages/AboutPage"
import { ArticlePage } from "@/pages/ArticlePage"
import { ArticlesPage } from "@/pages/ArticlesPage"
import { BeginnersPage } from "@/pages/BeginnersPage"
import { BitcoinCoreCoursePage } from "@/pages/BitcoinCoreCoursePage"
import { CitiesPage } from "@/pages/CitiesPage"
import { CityPage } from "@/pages/CityPage"
import { CommunityPage } from "@/pages/CommunityPage"
import { CommunityProjectPage } from "@/pages/CommunityProjectPage"
import { CommunityProjectsPage } from "@/pages/CommunityProjectsPage"
import { ContributePage } from "@/pages/ContributePage"
import { EventPage } from "@/pages/EventPage"
import { EventsPage } from "@/pages/EventsPage"
import { FaqPage } from "@/pages/FaqPage"
import { HomePage } from "@/pages/HomePage"
import { InternalConceptPage } from "@/pages/InternalConceptPage"
import { LivestreamEpisodePage } from "@/pages/LivestreamEpisodePage"
import { LivestreamPage } from "@/pages/LivestreamPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { ResourcesPage } from "@/pages/ResourcesPage"
import { SafetyPage } from "@/pages/SafetyPage"
import { StartMeetupPage } from "@/pages/StartMeetupPage"
import { TopicsPage } from "@/pages/TopicsPage"

export function renderRoute(pathname: string): string {
  const route = parseRouteFromPath(pathname)
  let page: ReactNode

  switch (route.type) {
    case "home":
      page = <HomePage />
      break
    case "about":
      page = <AboutPage />
      break
    case "topics":
      page = <TopicsPage />
      break
    case "faq":
      page = <FaqPage />
      break
    case "resources":
      page = <ResourcesPage />
      break
    case "safety":
      page = <SafetyPage />
      break
    case "bitcoinCoreCourse":
      page = <BitcoinCoreCoursePage />
      break
    case "livestream":
      page = <LivestreamPage />
      break
    case "livestreamEpisode": {
      const episode = episodes.find((entry) => entry.slug === route.slug)
      page = episode ? (
        <LivestreamEpisodePage episode={episode} />
      ) : (
        <NotFoundPage />
      )
      break
    }
    case "articles":
      page = <ArticlesPage articles={articleMetas} />
      break
    case "article": {
      const meta = articleMetas.find((entry) => entry.slug === route.slug)
      const contentHtml = meta ? articleContentBySlug[meta.slug] : undefined
      page =
        meta && contentHtml !== undefined ? (
          <ArticlePage
            article={{ ...meta, contentHtml }}
            articles={articleMetas}
          />
        ) : (
          <NotFoundPage />
        )
      break
    }
    case "beginners":
      page = <BeginnersPage articles={articleMetas} />
      break
    case "contribute":
      page = <ContributePage />
      break
    case "community":
      page = <CommunityPage />
      break
    case "communityProjects":
      page = <CommunityProjectsPage />
      break
    case "communityProject": {
      const project = publishedCommunityProjects.find(
        (entry) => entry.slug === route.slug,
      )
      page = project ? (
        <CommunityProjectPage project={project} />
      ) : (
        <NotFoundPage />
      )
      break
    }
    case "events":
      page = <EventsPage cities={cities} events={events} />
      break
    case "event": {
      const event = events.find((entry) => entry.slug === route.slug)
      page = event ? <EventPage event={event} /> : <NotFoundPage />
      break
    }
    case "cities":
      page = <CitiesPage cities={cities} events={events} />
      break
    case "city": {
      const city = cities.find((entry) => entry.slug === route.slug)
      page = city ? (
        <CityPage city={city} events={events} />
      ) : (
        <NotFoundPage />
      )
      break
    }
    case "startMeetup":
      page = <StartMeetupPage />
      break
    case "internalConcept":
      page = <InternalConceptPage />
      break
    case "notFound":
    default:
      page = <NotFoundPage />
      break
  }

  return renderToString(
    <RouteContext.Provider value={route}>{page}</RouteContext.Provider>,
  )
}
