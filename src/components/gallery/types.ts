import type { SanityImage } from '../sanity-image'

export type ImageValue = Parameters<typeof SanityImage>[0]['image']
export type Text = Record<string, string | null | undefined>

export type GalleryWork = {
  _id: string
  _type: string
  title?: string | null
  slug?: string | null
  availability?: string | null
  priceOnRequest?: boolean | null
  price?: number | null
  kind?: string | null
  year?: number | null
  materials?: (string | null)[] | null
  dimensions?: { width?: number | null; height?: number | null; depth?: number | null; unit?: string | null; note?: string | null } | null
  mainImage?: ImageValue
}

export type Story = { _id: string; _type: string; title?: string | null; text?: unknown[] | null; image?: ImageValue }

export type GalleryRoom = {
  _key: string
  _type: string
  title?: string | null
  anchor?: string | null
  hidden?: boolean | null
  intro?: string | null
  wallTone?: string | null
  lighting?: string | null
  layout?: string | null
  plinth?: string | null
  accent?: string | null
  opening?: string | null
  featuredWork?: GalleryWork | null
  works?: (GalleryWork | null)[] | null
  stories?: (Story | null)[] | null
}

export type RoomProps = {
  room: GalleryRoom
  galleryId: string
  text: Text
  editing: boolean
  index: number
}
