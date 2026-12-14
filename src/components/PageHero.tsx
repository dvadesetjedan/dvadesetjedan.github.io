import type { ReactNode } from "react"

export function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  aside,
}: {
  eyebrow?: string
  title: string
  intro: ReactNode
  actions?: ReactNode
  aside?: ReactNode
}) {
  return (
    <section
      className={`rounded-[1.75rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-11 ${
        aside
          ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center"
          : ""
      }`}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-strong">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>{eyebrow}</span>
          </p>
        ) : null}
        <h1 className="safe-heading mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.038em] text-foreground sm:text-5xl lg:text-[3.5rem]">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
          {intro}
        </p>
        {actions ? (
          <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
        ) : null}
      </div>

      {aside ? <div className="min-w-0">{aside}</div> : null}
    </section>
  )
}
