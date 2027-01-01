import type { ReactNode } from "react"

export function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  aside,
  compact = false,
}: {
  eyebrow?: string
  title: string
  intro?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
  compact?: boolean
}) {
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
