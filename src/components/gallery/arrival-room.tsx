import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { AddTarget } from '../add-target'
import { SanityImage } from '../sanity-image'
import { Plinth } from '../plinth'
import { WorkLabel } from './work-label'
import { RoomShell, roomAttr } from './room-shell'
import type { RoomProps } from './types'

type Settings = { siteName?: string | null; artistName?: string | null; positioning?: string | null; city?: string | null } | null | undefined

const plinths = ['stone', 'oak', 'black'] as const
const lights = ['gallery', 'evening', 'spotlight'] as const
const pick = <T extends string>(v: string | null | undefined, list: readonly T[], d: T): T => {
  const c = stegaClean(v)
  return (list as readonly string[]).includes(c ?? '') ? (c as T) : d
}

/** One decisive piece under a single light, the shop name, and one line about the work. */
export function ArrivalRoom({ room, galleryId, text, editing, settings }: RoomProps & { settings: Settings }) {
  const g = roomAttr(editing, galleryId, room)
  const s = (path: string) => editAttr(editing, { id: 'siteSettings', type: 'siteSettings', path })
  const work = room.featuredWork
  const w = (path: string) => (work ? editAttr(editing, { id: work._id, type: 'work', path }) : undefined)

  return (
    <RoomShell room={room} attr={g()} data-room="arrival" className="min-h-[calc(100svh-80px)]">
      <h2 id={`room-${room._key}`} className="sr-only">
        {room.title}
      </h2>
      <div className="mx-auto grid min-h-[calc(100svh-80px)] max-w-[1600px] grid-rows-[auto_1fr_auto] px-6 pt-4 pb-12 md:px-12 lg:px-[7vw] lg:grid-cols-[1fr_minmax(0,1.15fr)] lg:grid-rows-1 lg:gap-16 lg:pt-0">
        <div className="flex flex-col justify-end gap-6 lg:pb-[12vh]" data-arrival-text>
          <p className="label text-[var(--ink-soft)]">
            <span data-sanity={s('artistName')}>{settings?.artistName}</span>
            {settings?.artistName && settings?.city && <span aria-hidden> · </span>}
            <span data-sanity={s('city')}>{settings?.city}</span>
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3.4rem,10vw,9.5rem)] leading-[0.88] font-light tracking-[-0.02em]">
            {settings?.siteName}
          </h1>
          {settings?.positioning ? (
            <p className="max-w-md font-[family-name:var(--font-display)] text-xl text-[var(--ink-soft)] italic md:text-2xl">
              {settings.positioning}
            </p>
          ) : (
            <AddTarget label={text.editAddPrompt} attr={s('positioning')} className="max-w-md" />
          )}
          {room.intro && <p className="max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">{room.intro}</p>}
        </div>

        <figure className="relative m-0 flex flex-col items-center justify-end pt-10 lg:pt-0" data-arrival-piece>
          {work?.mainImage?.asset ? (
            <SanityImage
              image={work.mainImage}
              attr={w('mainImage')}
              sizes="(min-width: 1024px) 50vw, 92vw"
              priority
              className="relative z-10 max-h-[58svh] w-auto max-w-full object-contain shadow-[0_60px_80px_-40px_rgba(0,0,0,0.85)] lg:max-h-[70vh]"
            />
          ) : (
            <AddTarget label={text.editAddPrompt} attr={work ? w('mainImage') : g('.featuredWork')} className="w-full" />
          )}
          <div className="-mt-6 w-[min(320px,60%)]">
            <Plinth
              plinth={pick(room.plinth, plinths, 'black')}
              lighting={pick(room.lighting, lights, 'spotlight')}
              attr={g('.plinth')}
              description={text.plinthDescription}
            />
          </div>
          {work && (
            <figcaption className="mt-2 self-stretch lg:self-end">
              <WorkLabel work={work} text={text} editing={editing} />
            </figcaption>
          )}
        </figure>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-12 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-[var(--ink-soft)]" />
    </RoomShell>
  )
}
