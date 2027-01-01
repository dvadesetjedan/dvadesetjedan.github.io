import type { ReactNode } from "react"

import { withBasePath } from "@/lib/routes"

type BackLinkProps = {
  href: string
  children: ReactNode
}

export function BackLink({ href, children }: BackLinkProps) {
  return (
    <a
      className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      href={withBasePath(href)}
    >
      <span aria-hidden="true">←</span>
      {children}
    </a>
  )
}
