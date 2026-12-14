export type RouteTransitionState = "idle" | "loading" | "finishing"

/**
 * Sleek top-edge progress indicator shown only while an uncached route chunk
 * is fetching, keeping the current page mounted cleanly until ready.
 */
export function RouteTransitionBar({ state }: { state: RouteTransitionState }) {
  if (state === "idle") {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="route-transition-bar"
      data-route-progress={state}
    >
      <div className="route-transition-bar-fill" />
    </div>
  )
}
