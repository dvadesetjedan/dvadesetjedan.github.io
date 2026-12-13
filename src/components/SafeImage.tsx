import { useState, type ComponentPropsWithoutRef } from "react"

import { OptimizedImage } from "@/components/OptimizedImage"
import { getLocalResponsiveWebpSrcSet } from "@/lib/images"
import { cn } from "@/lib/utils"

type SafeImageProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  src?: string
  webpSrc?: string
  fallbackClassName?: string
  pictureClassName?: string
}

export function SafeImage({
  src,
  webpSrc,
  alt,
  className,
  fallbackClassName,
  pictureClassName,
  loading = "lazy",
  decoding = "async",
  width = 1600,
  height = 900,
  sizes = "(min-width: 768px) 50vw, 100vw",
  ...imageProps
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = Boolean(src) && failedSrc === src
  const { onError, ...forwardedImageProps } = imageProps
  const imageClassName = cn("image-depth", className)
  const fallbackImageClassName = cn(
    "image-depth",
    fallbackClassName ?? className,
    "object-cover",
  )

  if (!src || failed) {
    return (
      <OptimizedImage
        alt={alt}
        className={fallbackImageClassName}
        decoding={decoding}
        height={630}
        loading={loading}
        pictureClassName={cn("block", pictureClassName)}
        sizes={sizes}
        src="/social-preview.png"
        width={1200}
        {...forwardedImageProps}
        onError={onError}
      />
    )
  }

  return (
    <OptimizedImage
      alt={alt}
      className={imageClassName}
      decoding={decoding}
      height={height}
      loading={loading}
      {...forwardedImageProps}
      onError={(event) => {
        setFailedSrc(src)
        onError?.(event)
      }}
      pictureClassName={cn("block", pictureClassName)}
      sizes={sizes}
      src={src}
      webpSrc={webpSrc}
      webpSrcSet={webpSrc ? undefined : getLocalResponsiveWebpSrcSet(src)}
      width={width}
    />
  )
}
