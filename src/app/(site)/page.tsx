import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { HOME_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { Room, type RoomData } from '@/components/room'

export default async function HomePage() {
  const { isEnabled: editing } = await draftMode()
  const [{ data: gallery }, { data: chrome }] = await Promise.all([
    sanityFetch({ query: HOME_QUERY }),
    sanityFetch({ query: SITE_CHROME_QUERY }),
  ])
  if (!gallery) notFound()
  // Hidden rooms stay reachable in the editor, never for visitors.
  const rooms = ((gallery.rooms ?? []) as RoomData[]).filter((r) => editing || !stegaClean(r.hidden))
  return (
    <>
      {rooms.map((room) => (
        <Room key={room._key} room={room} galleryId={gallery._id} text={chrome?.text as Record<string, string | null>} editing={editing} />
      ))}
    </>
  )
}
