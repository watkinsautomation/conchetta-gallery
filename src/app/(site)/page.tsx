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
import type { GalleryRoom, GalleryWork, Text } from '@/components/gallery/types'
import { Opening } from '@/components/opening/opening'
import { OPENING_EFFECTS, type OpeningEffect, type OpeningImage } from '@/components/opening/shared'
import { WorkLabel } from '@/components/gallery/work-label'
import { urlFor } from '@/sanity/lib/image'

function toImage(work: GalleryWork | null | undefined, width: number): OpeningImage | null {
  const img = work?.mainImage
  if (!img?.asset) return null
  return {
    url: urlFor(img as Parameters<typeof urlFor>[0]).width(width).auto('format').url(),
    width: img.dimensions?.width ?? 1200,
    height: img.dimensions?.height ?? 1500,
  }
}

const isEffect = (v: string | null | undefined): v is OpeningEffect => OPENING_EFFECTS.includes(v as OpeningEffect)

export default async function HomePage({ searchParams }: { searchParams: Promise<{ opening?: string }> }) {
  const { opening: tryOpening } = await searchParams
  const { isEnabled: editing } = await draftMode()
  const [{ data }, { data: chrome }] = await Promise.all([sanityFetch({ query: HOME_QUERY }), sanityFetch({ query: SITE_CHROME_QUERY })])
  const gallery = data?.gallery
  if (!gallery) notFound()
  const text = (chrome?.text ?? {}) as Text
  const settings = chrome?.settings
  // Hidden rooms stay reachable in the editor, never for visitors.
  const rooms = ((gallery.rooms ?? []) as GalleryRoom[]).filter((r) => editing || !stegaClean(r.hidden))
  const common = { galleryId: gallery._id, text, editing }
  const s = (path: string) => editAttr(editing, { id: 'siteSettings', type: 'siteSettings', path })
  const selected = rooms.find((r) => stegaClean(r._type) === 'selectedWorksRoom')
  const wallWorks = (selected?.works ?? [])
    .map((w) => toImage(w, 900))
    .filter((x): x is OpeningImage => Boolean(x))

  return (
    <>
      <GalleryWalk>
        {rooms.map((room, index) => {
          const props = { ...common, room, index }
          switch (stegaClean(room._type)) {
            case 'arrivalRoom': {
              const still = <ArrivalRoom {...props} settings={settings} />
              // On a private preview, ?opening=powder|molten|room tries another opening without saving.
              const chosen = process.env.VERCEL_ENV !== 'production' && isEffect(tryOpening) ? tryOpening : stegaClean(room.opening) ?? 'powder'
              if (!isEffect(chosen)) return <div key={room._key}>{still}</div>
              const work = room.featuredWork
              return (
                <Opening
                  key={`${room._key}-${chosen}`}
                  effect={chosen}
                  featured={toImage(work, 1400)}
                  works={wallWorks}
                  still={still}
                  title={
                    <>
                      <p className="label text-[var(--ink-soft)]">
                        <span data-sanity={s('artistName')}>{settings?.artistName}</span>
                        {settings?.artistName && settings?.city && <span aria-hidden> · </span>}
                        <span data-sanity={s('city')}>{settings?.city}</span>
                      </p>
                      <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,8vw,8.5rem)] leading-[0.9] font-light text-[var(--ink)] [text-shadow:0_2px_30px_rgba(0,0,0,0.6)]">
                        {settings?.siteName}
                      </h1>
                      {settings?.positioning && (
                        <p className="font-[family-name:var(--font-display)] text-xl text-[var(--ink-soft)] italic md:text-2xl">{settings.positioning}</p>
                      )}
                      {work && (
                        <div className="mt-4 [text-shadow:0_1px_16px_rgba(0,0,0,0.7)]">
                          <WorkLabel work={work} text={text} editing={editing} align="center" />
                        </div>
                      )}
                    </>
                  }
                />
              )
            }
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
