import type { ComponentPropsWithoutRef } from "react"

import {
  encodeLocalAssetUrl,
  getLocalResponsiveWebpSrcSet,
  getLocalWebpSrc,
} from "@/lib/images"

type OptimizedImageProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  src?: string
  webpSrc?: string
  webpSrcSet?: string
  pictureClassName?: string
}

export function OptimizedImage({
  src,
  webpSrc,
  webpSrcSet,
  pictureClassName,
  ...imageProps
}: OptimizedImageProps) {
  if (!src) return null

  const resolvedWebpSrc = webpSrc
    ? encodeLocalAssetUrl(webpSrc)
    : getLocalWebpSrc(src)
  const resolvedSourceSrcSet =
    webpSrcSet ??
    (webpSrc
      ? resolvedWebpSrc
      : (getLocalResponsiveWebpSrcSet(src) ?? resolvedWebpSrc))

  if (!resolvedSourceSrcSet) {
    return <img {...imageProps} src={src} />
  }

  return (
    <picture className={pictureClassName}>
      <source
        sizes={imageProps.sizes}
        srcSet={resolvedSourceSrcSet}
        type="image/webp"
      />
      <img {...imageProps} src={src} />
    </picture>
  )
}
