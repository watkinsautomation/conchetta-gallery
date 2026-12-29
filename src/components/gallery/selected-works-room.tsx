import { editAttr } from '@/sanity/lib/edit'
import { AddTarget } from '../add-target'
import { SanityImage } from '../sanity-image'
import { WorkLabel } from './work-label'
import { RoomShell, roomAttr } from './room-shell'
import type { GalleryWork, RoomProps } from './types'

/**
 * A long wall of works. Visitors walk along it sideways: on wide screens the
 * vertical scroll moves the wall, on phones they swipe. Each piece gets its own
 * bay and pool of light.
 */
export function SelectedWorksRoom({ room, galleryId, text, editing }: RoomProps) {
  const g = roomAttr(editing, galleryId, room)
  const works = (room.works ?? []).filter((x): x is GalleryWork => Boolean(x))

  return (
    <RoomShell room={room} attr={g()} data-hscroll data-room="selected" className="min-h-[100svh]">
      {/* Two wall panels that slide apart as the room arrives. Hidden unless the scroll timeline runs. */}
      <div aria-hidden className="door pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 border-r border-[var(--line)] bg-[var(--wall-raised)]" data-door="left" />
      <div aria-hidden className="door pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 border-l border-[var(--line)] bg-[var(--wall-raised)]" data-door="right" />

      <div className="flex min-h-[100svh] flex-col justify-center gap-8 py-16 lg:h-[100svh] lg:gap-10 lg:py-12">
        <header className="px-6 md:px-12 lg:px-[7vw]">
          <h2 id={`room-${room._key}`} className="font-[family-name:var(--font-display)] text-5xl leading-none font-light md:text-6xl">
            {room.title}
          </h2>
          {room.intro ? (
            <p className="mt-4 max-w-lg text-[var(--ink-soft)]">{room.intro}</p>
          ) : (
            <AddTarget label={text.editAddPrompt} attr={g('.intro')} className="mt-5 max-w-lg" />
          )}
        </header>

        <ul data-sanity={g('.works')} data-track className="hscroll-track flex snap-x snap-mandatory gap-[8vw] overflow-x-auto px-6 md:px-12 lg:gap-[6vw] lg:px-[7vw]">
          {works.map((work, i) => {
            const w = (path: string) => editAttr(editing, { id: work._id, type: 'work', path })
            return (
              <li key={work._id} className="relative flex w-[82vw] shrink-0 snap-center flex-col gap-6 pt-6 sm:w-[60vw] md:w-[44vw] lg:w-[30vw]" data-light={i % 2 ? 'evening' : 'spotlight'}>
                <div aria-hidden className="pointer-events-none absolute -top-16 left-1/2 h-[85%] w-[160%] -translate-x-1/2" style={{ background: 'radial-gradient(ellipse 34% 58% at 50% 0%, var(--spot), transparent 72%)' , maskImage: 'linear-gradient(to bottom, transparent, black 35%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 35%)' }} />
                <div className="relative flex h-[48svh] items-end justify-center lg:h-[50vh]">
                  {work.mainImage?.asset ? (
                    <SanityImage
                      image={work.mainImage}
                      attr={w('mainImage')}
                      sizes="(min-width: 1024px) 34vw, (min-width: 768px) 44vw, 82vw"
                      className="max-h-full w-auto max-w-full object-contain"
                    />
                  ) : (
                    <AddTarget label={text.editAddPrompt} attr={w('mainImage')} className="w-full" />
                  )}
                </div>
                <div className="relative">
                  <WorkLabel work={work} text={text} editing={editing} />
                </div>
              </li>
            )
          })}
          <li aria-hidden className="w-px shrink-0" />
        </ul>
        {works.length === 0 && <AddTarget label={text.editAddPrompt} attr={g('.works')} className="mx-6 md:mx-12" />}
      </div>
    </RoomShell>
  )
}
