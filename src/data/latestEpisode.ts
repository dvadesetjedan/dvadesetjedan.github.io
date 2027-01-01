import type { EpisodeEntry } from "@/data/episodes"

export type HomepageEpisodeSummary = Pick<
  EpisodeEntry,
  "slug" | "title" | "youtubeUrl" | "publishedAt"
> & {
  chapterCount: number
}

export const homepageEpisodes: readonly HomepageEpisodeSummary[] = [
  {
    slug: "dvadesetjedan-livestream-2026-12-27",
    title:
      "Spasimo kitove! A tko čuva bitcoin malih štediša? | DvadesetJedan Uživo #232",
    youtubeUrl: "https://www.youtube.com/watch?v=Y4wFx1B4uYk",
    publishedAt: "2026-12-27",
    chapterCount: 22,
  },
  {
    slug: "dvadesetjedan-livestream-2026-12-20",
    title:
      "Kako izgleda cijena bitcoina kad promijenimo mjerilo? | DvadesetJedan Uživo #231",
    youtubeUrl: "https://www.youtube.com/watch?v=QQ7Inwe_Y90",
    publishedAt: "2026-12-20",
    chapterCount: 18,
  },
  {
    slug: "dvadesetjedan-livestream-2026-12-13",
    title:
      "Dvije brave za isti bitcoin? Kako bi radile nove adrese | DvadesetJedan Uživo #230",
    youtubeUrl: "https://www.youtube.com/watch?v=-OPEbdcyLhQ",
    publishedAt: "2026-12-13",
    chapterCount: 22,
  },
  {
    slug: "dvadesetjedan-livestream-2026-12-06",
    title:
      "Tko kupuje dok bitcoin pada? Yugocana o prometu na Bull Bitcoinu | DvadesetJedan Uživo #229",
    youtubeUrl: "https://www.youtube.com/watch?v=EMOXrnHb9Ic",
    publishedAt: "2026-12-06",
    chapterCount: 19,
  },
]

export const latestEpisode: HomepageEpisodeSummary = homepageEpisodes[0]
