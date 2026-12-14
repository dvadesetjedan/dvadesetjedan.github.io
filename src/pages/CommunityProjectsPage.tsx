import { ArrowUpRight, CheckCircle2, Send } from "lucide-react"
import { useMemo, useState } from "react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import { Section } from "@/components/Section"
import { Badge } from "@/components/ui/badge"
import {
  communityProjectCategoryLabels,
  publishedCommunityProjects,
  type CommunityProject,
  type CommunityProjectCategory,
} from "@/data/communityProjects"
import { COMMUNITY_PROJECT_ISSUE_URL } from "@/data/site"
import { communityProjectHref } from "@/lib/content"
import { usePageMeta } from "@/lib/usePageMeta"

const projectFilters: ReadonlyArray<{
  label: string
  categories?: readonly CommunityProjectCategory[]
  archiveOnly?: boolean
}> = [
  { label: "Svi" },
  { label: "Edukacija i prijevodi", categories: ["education", "translation"] },
  { label: "Video, audio i pisanje", categories: ["video", "audio", "writing"] },
  { label: "Događaji", categories: ["event"] },
  { label: "Regionalne poveznice", categories: ["regional-community"] },
  { label: "Arhiva", archiveOnly: true },
] as const

const projectOrder = new Map(
  [
    "bitchamler",
    "bitcoin-diploma-na-nasem-jeziku",
    "lux-bitcoin-clanci-i-prijevodi",
    "croatianhodl",
  ].map((slug, index) => [slug, index]),
)

function sortProjects(projects: CommunityProject[]) {
  return [...projects].sort((left, right) => {
    const leftOrder = projectOrder.get(left.slug) ?? Number.MAX_SAFE_INTEGER
    const rightOrder = projectOrder.get(right.slug) ?? Number.MAX_SAFE_INTEGER

    return leftOrder - rightOrder
  })
}

function downloadName(link: CommunityProject["links"][number]) {
  if (link.type !== "pdf") return undefined

  return link.href.split("/").filter(Boolean).pop()
}

function belongsToCategories(
  project: CommunityProject,
  categories: readonly CommunityProjectCategory[],
) {
  return (
    categories.includes(project.category) ||
    Boolean(
      project.secondaryCategories?.some((category) =>
        categories.includes(category),
      ),
    )
  )
}

function ProjectCard({ project }: { project: CommunityProject }) {
  const publicLinks = project.links
    .filter((link) => link.public)
    .filter((link) => link.href.startsWith("http") || link.href.startsWith("/"))
    .slice(0, 2)

  return (
    <article
      className={`flex h-full flex-col rounded-[1.5rem] px-5 py-6 shadow-[var(--shadow-border)] sm:px-6 ${
        project.status === "archive" ? "bg-primary/8" : "bg-card"
      }`}
    >
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">
          {communityProjectCategoryLabels[project.category]}
        </Badge>
        {project.featured ? (
          <Badge variant="secondary">Izdvojeno</Badge>
        ) : null}
        {project.status === "archive" ? (
          <Badge variant="outline">Arhiva</Badge>
        ) : null}
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-foreground">
        {project.title}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">
        {project.summary}
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.slice(0, 3).map((tag) => (
          <span
            className="rounded-full bg-background/85 px-2.5 py-0.5 text-xs text-muted-foreground shadow-[var(--shadow-border)]"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <ActionButton
          href={communityProjectHref(project.slug)}
          icon={<ArrowUpRight className="size-4" />}
          primary
        >
          Pogledaj projekt
        </ActionButton>
        {publicLinks.map((link) => (
          <ActionButton
            download={downloadName(link)}
            external={link.href.startsWith("http")}
            href={link.href}
            icon={<ArrowUpRight className="size-4" />}
            key={link.label}
          >
            {link.label}
          </ActionButton>
        ))}
      </div>
    </article>
  )
}

export function CommunityProjectsPage() {
  usePageMeta(
    "Iz zajednice | DvadesetJedan",
    "Projekti, prijevodi, događaji i edukacijske inicijative ljudi iz DvadesetJedan kruga.",
  )

  const [selectedFilter, setSelectedFilter] = useState<string>("Svi")

  const orderedProjects = useMemo(
    () => sortProjects(publishedCommunityProjects),
    [],
  )

  const filteredProjects = useMemo(() => {
    const activeFilter = projectFilters.find(
      (entry) => entry.label === selectedFilter,
    )
    if (!activeFilter) return orderedProjects

    if (activeFilter.archiveOnly) {
      return orderedProjects.filter((project) => project.status === "archive")
    }

    if (activeFilter.categories) {
      return orderedProjects.filter((project) =>
        belongsToCategories(project, activeFilter.categories!),
      )
    }

    return orderedProjects
  }, [orderedProjects, selectedFilter])

  const archiveProjects = orderedProjects.filter(
    (project) => project.status === "archive",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>

        <PageHero
          aside={
            <div className="rounded-[1.25rem] bg-background/85 p-5 shadow-[var(--shadow-border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Katalog zajednice
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                {orderedProjects.length} projekata
              </p>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                Nezavisne Bitcoin-only inicijative, prijevodi, videa i događaji
                ljudi iz regije.
              </p>
            </div>
          }
          eyebrow="Iz zajednice"
          intro="Projekti, prijevodi, događaji i edukacijske inicijative ljudi iz DvadesetJedan kruga. Svaki unos vodi autor ili tim naveden uz projekt."
          title="Iz zajednice"
        />

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-5 shadow-[var(--shadow-border)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              aria-label="Filteri projekata"
              className="flex flex-wrap gap-2"
              role="group"
            >
              {projectFilters.map((filter) => {
                const active = selectedFilter === filter.label

                return (
                  <button
                    aria-pressed={active}
                    className={`inline-flex min-h-10 items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)]"
                        : "bg-background/80 text-muted-foreground shadow-[var(--shadow-border)] hover:text-foreground hover:shadow-[var(--shadow-border-hover)]"
                    }`}
                    key={filter.label}
                    onClick={() => setSelectedFilter(filter.label)}
                    type="button"
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
            <p className="text-xs font-medium text-muted-foreground tabular-nums">
              Prikazano {filteredProjects.length} od {orderedProjects.length}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>

        {archiveProjects.length ? (
          <section className="mt-10 scroll-mt-32" id="arhiva-zajednice">
            <p className="text-xs leading-6 text-muted-foreground">
              Arhivski zapisi ranih razgovora i serijala dostupni su pod
              filtrom <span className="font-medium text-foreground">Arhiva</span>.
            </p>
          </section>
        ) : null}

        <Section
          id="predlozi-projekt"
          intro="Ako radiš Bitcoin-only projekt, prijevod, edukaciju, meetup, video kanal, alat ili korisne upute, možeš predložiti unos. Cilj je prikazati koristan rad iz zajednice, ne napraviti oglasnik."
          title="Kako dodati svoj projekt"
        >
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
              <ul className="grid gap-3 text-base leading-8 text-muted-foreground">
                {[
                  "Projekt mora biti Bitcoin-only ili jasno relevantan za Bitcoin edukaciju.",
                  "Ne objavljujemo trading signale, tokene, leverage, affiliate-first projekte ni obećanja zarade.",
                  "Objavljujemo samo podatke koje autor ili tim žele javno prikazati.",
                ].map((item) => (
                  <li className="flex gap-3" key={item}>
                    <CheckCircle2 className="mt-1.5 size-4 shrink-0 text-primary-strong" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <ActionButton
                external
                href={COMMUNITY_PROJECT_ISSUE_URL}
                icon={<Send className="size-4" />}
                primary
              >
                Predloži projekt
              </ActionButton>
            </div>
          </div>
        </Section>
      </main>
    </Layout>
  )
}
