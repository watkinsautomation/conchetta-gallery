import { urlFor } from '@/sanity/lib/image'
import type { SanityImageSource } from '@sanity/image-url'

type Img = {
  asset?: unknown
  hotspot?: unknown
  crop?: unknown
  alt?: string | null
  lqip?: string | null
  dimensions?: { width?: number | null; height?: number | null; aspectRatio?: number | null } | null
} | null | undefined

const widths = [320, 480, 640, 960, 1280, 1600, 2000]

export function SanityImage({
  image,
  sizes,
  attr,
  className,
  priority = false,
}: {
  image: Img
  sizes: string
  attr?: string
  className?: string
  priority?: boolean
}) {
  if (!image?.asset) return null
  const source = image as SanityImageSource
  const w = image.dimensions?.width ?? 1600
  const h = image.dimensions?.height ?? 1200
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Sanity's CDN does the resizing.
    <img
      src={urlFor(source).width(1280).url()}
      srcSet={widths.map((width) => `${urlFor(source).width(width).url()} ${width}w`).join(', ')}
      sizes={sizes}
      width={w}
      height={h}
      alt={image.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      data-sanity={attr}
      className={className}
      style={image.lqip ? { backgroundImage: `url(${image.lqip})`, backgroundSize: 'cover' } : undefined}
    />
  )
}
