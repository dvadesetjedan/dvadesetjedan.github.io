import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { preloadInitialRoute } from "@/lib/routePreload"
import { cleanPathFromLegacyHash, parseRouteFromPath } from "@/lib/routes"
import { applyTheme, getInitialTheme } from "@/lib/theme"

applyTheme(getInitialTheme())

async function mount() {
  const legacyPath = cleanPathFromLegacyHash(window.location.hash)
  if (legacyPath) {
    window.history.replaceState(null, "", legacyPath)
  }

  const initialRoute = parseRouteFromPath(window.location.pathname)
  const preloaded = await preloadInitialRoute(initialRoute)
  const rootElement = document.getElementById("root")!
  const app = (
    <StrictMode>
      <App
        initialArticleContent={preloaded.articleContent}
        initialPageComponent={preloaded.PageComponent}
        initialRoute={initialRoute}
      />
    </StrictMode>
  )

  if (rootElement.hasChildNodes() && !legacyPath) {
    hydrateRoot(rootElement, app)
    return
  }

  createRoot(rootElement).render(app)
}

void mount()
