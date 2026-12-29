import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { HOME_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { urlFor } from '@/sanity/lib/image'
import { SelectedWorksRoom } from '@/components/gallery/selected-works-room'
import { GalleryWalk } from '@/components/gallery/gallery-walk'
import { OpeningMockup, type Direction } from '@/components/mockup/opening-mockup'
import type { GalleryRoom, GalleryWork, Text } from '@/components/gallery/types'
import type { OpeningImage } from '@/components/mockup/shared'

export const metadata: Metadata = { title: 'Opening mockup', robots: { index: false, follow: false } }

function toImage(work: GalleryWork | null | undefined, width: number): OpeningImage | null {
  const img = work?.mainImage
  if (!img?.asset) return null
  const w = img.dimensions?.width ?? 1200
  const h = img.dimensions?.height ?? 1500
  return { url: urlFor(img as Parameters<typeof urlFor>[0]).width(width).auto('format').url(), width: w, height: h }
}

/**
 * A mockup page for choosing the opening of the gallery walk. Three directions
 * share the same placeholder content; the chosen one replaces the Arrival room.
 * Private previews only: this route returns 404 on Production.
 */
export default async function OpeningMockupPage({ searchParams }: { searchParams: Promise<{ d?: string; motion?: string }> }) {
  if (process.env.VERCEL_ENV === 'production') notFound()
  const { isEnabled: editing } = await draftMode()
  const { d, motion } = await searchParams
  const direction: Direction = d === 'molten' || d === 'kiln' ? d : 'frit'
  const [{ data }, { data: chrome }] = await Promise.all([sanityFetch({ query: HOME_QUERY, stega: false }), sanityFetch({ query: SITE_CHROME_QUERY, stega: false })])
  const gallery = data?.gallery
  if (!gallery) notFound()
  const rooms = (gallery.rooms ?? []) as GalleryRoom[]
  const arrival = rooms.find((r) => stegaClean(r._type) === 'arrivalRoom')
  const selected = rooms.find((r) => stegaClean(r._type) === 'selectedWorksRoom')
  const works = (selected?.works ?? []).filter((w): w is GalleryWork => Boolean(w))
  const settings = chrome?.settings
  const kicker = [settings?.artistName, settings?.city].filter(Boolean).join(' · ')

  return (
    <>
      <OpeningMockup
        key={direction}
        forceMotion={motion === 'on'}
        direction={direction}
        siteName={settings?.siteName}
        positioning={settings?.positioning}
        kicker={kicker}
        featured={toImage(arrival?.featuredWork, 1400)}
        works={works.map((w) => toImage(w, 900)).filter((x): x is OpeningImage => Boolean(x))}
      />
      {selected && (
        <GalleryWalk>
          <SelectedWorksRoom room={selected} galleryId={gallery._id} text={(chrome?.text ?? {}) as Text} editing={editing} index={1} />
        </GalleryWalk>
      )}
    </>
  )
}
