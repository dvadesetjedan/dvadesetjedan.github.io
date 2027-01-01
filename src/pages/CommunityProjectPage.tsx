import { useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
} from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { Badge } from "@/components/ui/badge"
import {
  communityProjectCategoryLabels,
  communityProjectRelationshipLabels,
  communityProjectStatusLabels,
  publishedCommunityProjects,
  type CommunityProject,
} from "@/data/communityProjects"
import { COMMUNITY_PROJECTS_URL, LIVESTREAM_URL } from "@/data/site"
import { withBasePath } from "@/lib/routes"
import { truncateText } from "@/lib/text"
import { usePageMeta } from "@/lib/usePageMeta"
import { NotFoundPage } from "@/pages/NotFoundPage"

const projectVisualBySlug: Record<string, { src: string; alt: string }> = {
  "bitcoin-drustvo-slovenije": {
    src: "/images/cities/ljubljana-960.webp",
    alt: "Ljubljana — sjedište Bitcoin Društva Slovenije",
  },
  "villa-btc": {
    src: "/events/villa-btc-split-podstrana.jpg",
    alt: "Villa BTC događaj u Splitu",
  },
  "bitcoin-diploma-na-nasem-jeziku": {
    src: "/images/pages/resursi.webp",
    alt: "Uredno složene knjige i edukativni materijali",
  },
  "lux-bitcoin-clanci-i-prijevodi": {
    src: "/images/pages/resursi.webp",
    alt: "Uredno složene knjige i prijevodi",
  },
  bitchamler: {
    src: "/images/pages/iz-zajednice.webp",
    alt: "Kreativni studio s mikrofonom i knjigom",
  },
  croatianhodl: {
    src: "/images/pages/iz-zajednice.webp",
    alt: "Kreativni studio s mikrofonom i knjigom",
  },
  "bitcoin-filozofija-2022": {
    src: "/images/pages/iz-zajednice.webp",
    alt: "Kreativni studio s mikrofonom i knjigom",
  },
}

const helpBySlug: Record<string, string[]> = {
  bitchamler: [
    "pogledaj i podijeli njihove videe",
    "podrži projekt preko Geysera",
    "doniraj putem Lightninga",
    "prati ih na Nostr-u i Instagramu",
  ],
  croatianhodl: [
    "pogledaj edukativne videe",
    "podijeli kanal s ljudima kojima bi mogao pomoći",
    "predloži temu za budući video",
  ],
  "lux-bitcoin-clanci-i-prijevodi": [
    "otvori Luxov Substack",
    "podijeli korisne tekstove s ljudima kojima bi mogli pomoći",
  ],
  "villa-btc": [
    "otvori službenu Villa BTC stranicu",
    "pogledaj stranicu susreta iz 2026. na DvadesetJedan",
    "podijeli događaj s bitcoinerima kojima bi mogao biti koristan",
  ],
  "bitcoin-drustvo-slovenije": ["otvori službenu stranicu"],
  "bitcoin-filozofija-2022": [
    "pogledaj playlistu ako te zanima filozofski sloj Bitcoina",
    "koristi epizode kao ulaz u teme poput slobode, odgovornosti, privatnosti, energije i duga",
    "podijeli serijal s ljudima kojima više odgovaraju dugi razgovori nego kratki uvodi",
    "predloži u zajednici koje bi teme vrijedilo ponovno otvoriti u novim epizodama podcasta",
  ],
}

function isNavigableHref(href: string) {
  return href.startsWith("http") || href.startsWith("/")
}

function downloadName(link: CommunityProject["links"][number]) {
  if (link.type !== "pdf") return undefined

  return link.href.split("/").filter(Boolean).pop()
}

function NostrLinkCard({
  link,
}: {
  link: CommunityProject["links"][number]
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copyNpub = async () => {
    try {
      await navigator.clipboard.writeText(link.href)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-[1.25rem] border border-border/80 bg-background px-4 py-4 sm:px-5">
      <p className="text-sm font-medium text-foreground">{link.label}</p>
      <p className="mt-2 break-all font-mono text-xs leading-6 text-muted-foreground">
        {link.href}
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-background"
          onClick={() => void copyNpub()}
          type="button"
        >
          {copied ? (
            <Check className="size-3.5 text-primary-strong" />
          ) : (
            <Copy className="size-3.5" />
          )}
          <span>{copied ? "Kopirano" : "Kopiraj npub"}</span>
        </button>
        <a
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border/80 px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
          href={`https://njump.me/${link.href}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span>Otvori na njump.me</span>
          <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </div>
  )
}

function LinkList({
  title,
  links,
}: {
  title: string
  links: CommunityProject["links"]
}) {
  if (!links.length) return null

  return (
    <section className="rounded-[1.5rem] bg-card px-6 py-6 shadow-[var(--shadow-border)]">
      <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground">
        {title}
      </h2>
      <div className="mt-5 grid gap-3">
        {links.map((link) => {
          if (isNavigableHref(link.href)) {
            const isPdf = link.type === "pdf"
            const isExternal = link.href.startsWith("http")
            return (
              <ActionButton
                download={downloadName(link)}
                external={isExternal}
                href={link.href}
                icon={
                  isPdf ? (
                    <Download className="size-4" />
                  ) : isExternal ? (
                    <ArrowUpRight className="size-4" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )
                }
                key={`${link.label}-${link.href}`}
              >
                {link.label}
              </ActionButton>
            )
          }

          if (link.type === "nostr" && link.href.startsWith("npub1")) {
            return (
              <NostrLinkCard
                key={`${link.label}-${link.href}`}
                link={link}
              />
            )
          }

          return (
            <div
              className="rounded-[1.125rem] bg-background/85 px-4 py-3 text-sm leading-7 text-muted-foreground shadow-[var(--shadow-border)] sm:px-5"
              key={`${link.label}-${link.href}`}
            >
              <span className="font-medium text-foreground">{link.label}:</span>{" "}
              <span className="break-all">{link.href}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function CommunityProjectPage({
  project: providedProject,
  slug,
}: {
  project?: CommunityProject
  slug?: string
}) {
  const project =
    providedProject ??
    publishedCommunityProjects.find((entry) => entry.slug === slug)

  if (!project) {
    return <NotFoundPage />
  }

  return <CommunityProjectView project={project} />
}

function CommunityProjectView({ project }: { project: CommunityProject }) {
  usePageMeta(`${project.title} | DvadesetJedan`, truncateText(project.summary))

  const publicLinks = project.links.filter((link) => link.public)
  const donationLinks = publicLinks.filter((link) => link.type === "donation")
  const regularLinks = publicLinks.filter((link) => link.type !== "donation")
  const helpItems = helpBySlug[project.slug] ?? [
    "otvori javne linkove projekta",
    "podijeli projekt s ljudima kojima bi mogao biti koristan",
  ]
  const visual = projectVisualBySlug[project.slug] ?? {
    src: "/images/pages/iz-zajednice.webp",
    alt: project.title,
  }

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href={COMMUNITY_PROJECTS_URL}>Iz zajednice</BackLink>

        <article className="overflow-hidden rounded-[1.75rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-11">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20.5rem] lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  {communityProjectCategoryLabels[project.category]}
                </Badge>
                <Badge variant="outline">
                  {communityProjectStatusLabels[project.status]}
                </Badge>
                <Badge variant="outline">
                  {communityProjectRelationshipLabels[project.relationship]}
                </Badge>
              </div>

              <h1 className="safe-heading mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.038em] text-foreground sm:text-5xl lg:text-[3.1rem]">
                {project.title}
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
                {project.summary}
              </p>

              <p className="mt-4 text-xs font-medium text-muted-foreground">
                {project.tags.slice(0, 4).join(" · ")}
              </p>
            </div>

            <figure className="overflow-hidden rounded-[1.15rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
              <img
                alt={visual.alt}
                className="aspect-[16/10] w-full object-cover"
                decoding="async"
                fetchPriority="high"
                height={420}
                loading="eager"
                src={withBasePath(visual.src)}
                width={672}
              />
            </figure>
          </div>

          <div className="mt-8 space-y-5 text-base leading-8 text-foreground">
            {project.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </article>

        <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
            Kako možeš pomoći
          </h2>
          <ul className="mt-6 grid gap-3 text-base leading-8 text-muted-foreground md:grid-cols-2">
            {helpItems.map((item) => (
              <li className="flex gap-3" key={item}>
                <CheckCircle2 className="mt-1.5 size-4 shrink-0 text-primary-strong" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {project.topics?.length ? (
          <section className="mt-8 rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
              Teme iz serijala
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {project.topics.map((topic) => (
                <span
                  className="rounded-full bg-background/85 px-3 py-1 text-sm text-muted-foreground shadow-[var(--shadow-border)]"
                  key={topic}
                >
                  {topic}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <div
          className={`mt-8 grid items-start gap-5 ${
            regularLinks.length && donationLinks.length ? "lg:grid-cols-2" : ""
          }`}
        >
          <LinkList links={regularLinks} title="Linkovi projekta" />
          <LinkList links={donationLinks} title="Podrži projekt" />
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ActionButton
            href={COMMUNITY_PROJECTS_URL}
            icon={<ArrowLeft className="size-4" />}
          >
            Natrag na Iz zajednice
          </ActionButton>
          {project.status === "archive" ? (
            <ActionButton
              href={LIVESTREAM_URL}
              icon={<ArrowRight className="size-4" />}
            >
              Otvori arhivu podcasta
            </ActionButton>
          ) : null}
        </div>
      </main>
    </Layout>
  )
}
