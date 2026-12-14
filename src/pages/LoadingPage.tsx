import { Layout } from "@/components/Layout"

/**
 * Quiet defensive Suspense fallback without jarring text flashes.
 */
export function LoadingPage({
  title = "Učitavanje stranice",
}: {
  eyebrow?: string
  title?: string
  message?: string
}) {
  return (
    <Layout>
      <main
        className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16"
        data-route-loading="true"
      >
        <span className="sr-only">{title}</span>
        <div
          aria-hidden="true"
          className="flex min-h-[42vh] flex-col justify-center rounded-[1.75rem] bg-card/65 px-6 py-10 shadow-[var(--shadow-border)] sm:px-10"
        >
          <div className="flex items-center gap-3">
            <span className="route-loading-dot size-2.5 rounded-full bg-primary" />
            <span className="route-loading-bar h-2.5 w-28 rounded-full bg-muted-foreground/18" />
          </div>
          <div className="mt-6 max-w-2xl space-y-3">
            <div className="route-loading-bar h-5 w-4/5 rounded-full bg-muted-foreground/14" />
            <div className="route-loading-bar h-5 w-3/5 rounded-full bg-muted-foreground/10" />
          </div>
        </div>
      </main>
    </Layout>
  )
}
