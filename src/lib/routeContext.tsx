import { createContext, useContext } from "react"

import type { Route } from "@/lib/routes"

export const RouteContext = createContext<Route>({ type: "home" })

export function useCurrentRoute() {
  return useContext(RouteContext)
}
