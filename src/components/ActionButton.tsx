import type { ReactNode } from "react"

import { withBasePath } from "@/lib/routes"

type ActionButtonProps = {
  href: string
  icon: ReactNode
  children: ReactNode
  external?: boolean
  primary?: boolean
  className?: string
  download?: boolean | string
}

export function ActionButton({
  href,
  icon,
  children,
  external = false,
  primary = false,
  className = "",
  download,
}: ActionButtonProps) {
  return (
    <a
      className={`inline-flex w-fit max-w-full min-w-0 items-center justify-center justify-self-start gap-2 rounded-full py-3 pl-[1.125rem] pr-5 text-sm leading-snug transition-[translate,scale,box-shadow,background-color,color] duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.96] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:pr-6 ${
        primary
          ? "font-semibold bg-[var(--cta-bg)] text-[var(--cta-fg)] shadow-[var(--cta-shadow)] hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)]"
          : "font-medium bg-card text-foreground shadow-[var(--shadow-border)] hover:bg-background hover:shadow-[var(--shadow-border-hover)]"
      } ${className}`.trim()}
      download={download}
      href={external ? href : withBasePath(href)}
      rel={external ? "noopener noreferrer" : undefined}
      target={external ? "_blank" : undefined}
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </a>
  )
}
