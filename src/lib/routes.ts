export type Route =
  | { type: "home" }
  | { type: "about" }
  | { type: "topics" }
  | { type: "faq" }
  | { type: "resources" }
  | { type: "safety" }
  | { type: "bitcoinCoreCourse" }
  | { type: "livestream" }
  | { type: "livestreamEpisode"; slug: string }
  | { type: "articles" }
  | { type: "article"; slug: string }
  | { type: "beginners" }
  | { type: "community" }
  | { type: "communityProjects" }
  | { type: "communityProject"; slug: string }
  | { type: "contribute" }
  | { type: "events" }
  | { type: "event"; slug: string }
  | { type: "cities" }
  | { type: "city"; slug: string }
  | { type: "startMeetup" }
  | { type: "internalConcept" }
  | { type: "notFound"; path: string }

const routeAliases = new Map([
  ["/pocetnici/", "/pocni-ovdje/"],
  ["/eventi/", "/dogadaji/"],
])

export const BASE_PREFIX = (() => {
  const base =
    typeof import.meta !== "undefined" && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : "/"
  return base === "/" ? "" : base.replace(/\/+$/, "")
})()

export function withBasePath(pathname: string) {
  if (!BASE_PREFIX) return pathname
  if (
    pathname === BASE_PREFIX ||
    pathname.startsWith(`${BASE_PREFIX}/`)
  ) {
    return pathname
  }
  return pathname.startsWith("/") ? `${BASE_PREFIX}${pathname}` : pathname
}

export function normalizePath(pathname: string) {
  const withoutQuery = pathname.split("?")[0]?.split("#")[0] || "/"
  const stripped =
    BASE_PREFIX &&
    (withoutQuery === BASE_PREFIX ||
      withoutQuery.startsWith(`${BASE_PREFIX}/`))
      ? withoutQuery.slice(BASE_PREFIX.length) || "/"
      : withoutQuery
  const leadingSlash = stripped.startsWith("/") ? stripped : `/${stripped}`
  const withTrailingSlash = leadingSlash.endsWith("/")
    ? leadingSlash
    : `${leadingSlash}/`

  return routeAliases.get(withTrailingSlash) ?? withTrailingSlash
}

export function cleanPathFromLegacyHash(hash: string) {
  if (!hash.startsWith("#/")) return null

  const legacyPath = normalizePath(hash.replace(/^#/, ""))

  if (legacyPath.startsWith("/eventi/")) {
    return legacyPath.replace(/^\/eventi\//, "/dogadaji/")
  }

  return normalizePath(legacyPath)
}

export function parseRouteFromPath(pathname: string): Route {
  const cleanPath = normalizePath(pathname)

  if (cleanPath === "/") return { type: "home" }
  if (cleanPath === "/o-projektu/") return { type: "about" }
  if (cleanPath === "/teme/") return { type: "topics" }
  if (cleanPath === "/faq/") return { type: "faq" }
  if (cleanPath === "/resursi/") return { type: "resources" }
  if (cleanPath === "/sigurnost/") return { type: "safety" }
  if (cleanPath === "/bitcoin-core-tecaj/") {
    return { type: "bitcoinCoreCourse" }
  }
  if (cleanPath === "/livestream/") return { type: "livestream" }
  if (cleanPath.startsWith("/livestream/")) {
    const slug = cleanPath.replace(/^\/livestream\//, "").replace(/\/$/, "")

    return slug
      ? { type: "livestreamEpisode", slug }
      : { type: "notFound", path: cleanPath }
  }
  if (cleanPath === "/clanci/") return { type: "articles" }
  if (cleanPath.startsWith("/clanci/")) {
    const slug = cleanPath.replace(/^\/clanci\//, "").replace(/\/$/, "")
    return slug
      ? { type: "article", slug }
      : { type: "notFound", path: cleanPath }
  }
  if (cleanPath === "/pocni-ovdje/") return { type: "beginners" }
  if (cleanPath === "/zajednica/") return { type: "community" }
  if (cleanPath === "/iz-zajednice/") return { type: "communityProjects" }
  if (cleanPath.startsWith("/iz-zajednice/")) {
    const slug = cleanPath.replace(/^\/iz-zajednice\//, "").replace(/\/$/, "")

    return slug
      ? { type: "communityProject", slug }
      : { type: "notFound", path: cleanPath }
  }
  if (cleanPath === "/doprinesi/") return { type: "contribute" }
  if (cleanPath === "/dogadaji/") {
    return { type: "events" }
  }
  if (cleanPath.startsWith("/dogadaji/")) {
    const slug = cleanPath.replace(/^\/dogadaji\//, "").replace(/\/$/, "")
    return slug
      ? { type: "event", slug }
      : { type: "notFound", path: cleanPath }
  }
  if (cleanPath === "/gradovi/") return { type: "cities" }
  if (cleanPath === "/pokreni-meetup/") return { type: "startMeetup" }
  if (cleanPath === "/interni-koncept-21/") return { type: "internalConcept" }
  if (cleanPath.startsWith("/gradovi/")) {
    const slug = cleanPath.replace(/^\/gradovi\//, "").replace(/\/$/, "")

    return slug ? { type: "city", slug } : { type: "notFound", path: cleanPath }
  }

  return { type: "notFound", path: cleanPath }
}

export const parseRoute = parseRouteFromPath
