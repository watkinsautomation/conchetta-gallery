import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { HOME_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { ArrivalRoom } from '@/components/gallery/arrival-room'
import { SelectedWorksRoom } from '@/components/gallery/selected-works-room'
import { AvailableRoom, CommissionsRoom, ContactRoom, ProcessRoom, StudioRoom } from '@/components/gallery/other-rooms'
import { GalleryWalk } from '@/components/gallery/gallery-walk'
import { RoomIndex } from '@/components/gallery/room-index'
import { roomId } from '@/components/gallery/room-shell'
import type { GalleryRoom, Text } from '@/components/gallery/types'

export default async function HomePage() {
  const { isEnabled: editing } = await draftMode()
  const [{ data }, { data: chrome }] = await Promise.all([sanityFetch({ query: HOME_QUERY }), sanityFetch({ query: SITE_CHROME_QUERY })])
  const gallery = data?.gallery
  if (!gallery) notFound()
  const text = (chrome?.text ?? {}) as Text
  const settings = chrome?.settings
  // Hidden rooms stay reachable in the editor, never for visitors.
  const rooms = ((gallery.rooms ?? []) as GalleryRoom[]).filter((r) => editing || !stegaClean(r.hidden))
  const common = { galleryId: gallery._id, text, editing }

  return (
    <>
      <GalleryWalk>
        {rooms.map((room, index) => {
          const props = { ...common, room, index }
          switch (stegaClean(room._type)) {
            case 'arrivalRoom':
              return <ArrivalRoom key={room._key} {...props} settings={settings} />
            case 'selectedWorksRoom':
              return <SelectedWorksRoom key={room._key} {...props} />
            case 'processRoom':
              return <ProcessRoom key={room._key} {...props} />
            case 'studioRoom':
              return <StudioRoom key={room._key} {...props} about={data?.about} />
            case 'availableRoom':
              return <AvailableRoom key={room._key} {...props} />
            case 'commissionsRoom':
              return <CommissionsRoom key={room._key} {...props} commissions={data?.commissions} />
            case 'contactRoom':
              return <ContactRoom key={room._key} {...props} settings={settings} events={data?.events ?? []} />
            default:
              return null
          }
        })}
      </GalleryWalk>
      <RoomIndex
        heading={text.roomIndexLabel}
        headingAttr={editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path: 'roomIndexLabel' })}
        rooms={rooms.map((r) => ({ id: roomId(r), label: r.title }))}
      />
    </>
  )
}
