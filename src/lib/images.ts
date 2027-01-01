const localRasterImageExtension = /\.(png|jpe?g)(?=([?#]|$))/i

export function encodeLocalAssetUrl(url: string) {
  if (!url.startsWith("/") || url.startsWith("//")) return url

  try {
    return encodeURI(decodeURI(url)).replace(/,/g, "%2C")
  } catch {
    return encodeURI(url).replace(/,/g, "%2C")
  }
}

export function getLocalWebpSrc(src?: string) {
  if (!src || !src.startsWith("/") || src.startsWith("//")) return undefined
  if (!localRasterImageExtension.test(src)) return undefined

  return encodeLocalAssetUrl(src.replace(localRasterImageExtension, ".webp"))
}

export function getLocalResponsiveWebpSrcSet(src?: string) {
  const webpSrc = getLocalWebpSrc(src)

  if (
    !webpSrc ||
    (!webpSrc.startsWith("/events/") &&
      !webpSrc.startsWith("/images/cities/") &&
      !webpSrc.startsWith("/images/events/") &&
      !webpSrc.startsWith("/images/livestream/"))
  ) {
    return undefined
  }

  const base = webpSrc.replace(/\.webp(?=([?#]|$))/i, "")
  return `${base}-480.webp 480w, ${base}-960.webp 960w, ${base}-1440.webp 1440w`
}

export function getLightboxPreloadSrc(src: string) {
  const responsiveSrcSet = getLocalResponsiveWebpSrcSet(src)
  if (responsiveSrcSet) {
    const webp1440 = responsiveSrcSet
      .split(",")
      .map((candidate) => candidate.trim().split(/\s+/)[0])
      .find((candidate) => candidate.endsWith("-1440.webp"))
    if (webp1440) return webp1440
  }

  return getLocalWebpSrc(src) ?? encodeLocalAssetUrl(src)
}

export function getYoutubeId(url?: string) {
  return url?.match(/(?:youtu\.be\/|live\/|v=)([A-Za-z0-9_-]+)/)?.[1]
}

export function getYoutubeThumbnail(
  url?: string,
  quality: "card" | "hero" = "card",
) {
  const id = getYoutubeId(url)
  if (!id) return undefined

  if (quality === "hero") {
    return {
      webp: `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`,
      jpg: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      fallbackWebp: `https://i.ytimg.com/vi_webp/${id}/hqdefault.webp`,
      fallbackJpg: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    }
  }

  return {
    webp: `https://i.ytimg.com/vi_webp/${id}/hqdefault.webp`,
    jpg: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    fallbackWebp: `https://i.ytimg.com/vi_webp/${id}/mqdefault.webp`,
    fallbackJpg: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
  }
}
