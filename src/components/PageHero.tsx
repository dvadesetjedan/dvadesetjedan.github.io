import type { ReactNode } from "react"

import { withBasePath } from "@/lib/routes"

export type PageHeroVisual = {
  src: string
  alt: string
  caption?: string
  objectPosition?: string
  aspect?: "16/10" | "16/9"
}

export function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  aside,
  visual,
  compact = false,
}: {
  eyebrow?: string
  title: string
  intro?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
  visual?: PageHeroVisual
  compact?: boolean
}) {
  if (visual) {
    return (
      <section className="grid gap-6 overflow-hidden rounded-[1.5rem] bg-card/85 px-6 py-7 shadow-[var(--shadow-border)] sm:px-9 sm:py-8 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-center">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>{eyebrow}</span>
            </p>
          ) : null}
          <h1 className="safe-heading mt-2 max-w-3xl text-3xl font-semibold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h1>
          {intro ? (
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              {intro}
            </p>
          ) : null}
          {actions ? (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {actions}
            </div>
          ) : null}
        </div>

        <figure className="relative overflow-hidden rounded-[1.15rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
          <img
            alt={visual.alt}
            className={`w-full object-cover ${
              visual.aspect === "16/9" ? "aspect-[16/9]" : "aspect-[16/10]"
            } ${visual.objectPosition ?? "object-center"}`}
            decoding="async"
            fetchPriority="high"
            height={450}
            loading="eager"
            src={withBasePath(visual.src)}
            width={720}
          />
          {visual.caption ? (
            <figcaption className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex max-w-[calc(100%-1.25rem)] items-center rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[0.7rem] font-medium text-white/90 backdrop-blur">
              <span className="truncate">{visual.caption}</span>
            </figcaption>
          ) : null}
        </figure>
      </section>
    )
  }

  if (compact) {
    return (
      <section className="flex flex-col gap-5 border-b border-border/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>{eyebrow}</span>
            </p>
          ) : null}
          <h1 className="safe-heading mt-1.5 text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-foreground sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h1>
          {intro ? (
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {intro}
            </p>
          ) : null}
        </div>

        {actions || aside ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {actions}
            {aside}
          </div>
        ) : null}
      </section>
    )
  }

  return (
    <section
      className={`rounded-[1.5rem] bg-card/85 px-6 py-7 shadow-[var(--shadow-border)] sm:px-9 sm:py-9 ${
        aside
          ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-center"
          : ""
      }`}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>{eyebrow}</span>
          </p>
        ) : null}
        <h1 className="safe-heading mt-3 max-w-3xl text-3xl font-semibold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-5xl">
          {title}
        </h1>
        {intro ? (
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {intro}
          </p>
        ) : null}
        {actions ? (
          <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
        ) : null}
      </div>

      {aside ? <div className="min-w-0">{aside}</div> : null}
    </section>
  )
}
