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
    <RoomShell room={room} attr={g()} data-room="arrival" spot={false} className="min-h-[calc(100svh-80px)]">
      <h2 id={`room-${room._key}`} className="sr-only">
        {room.title}
      </h2>
      <div className="mx-auto grid min-h-[calc(100svh-80px)] max-w-[1600px] content-center gap-10 px-6 pt-2 pb-14 md:px-12 lg:grid-cols-[1fr_minmax(0,1fr)] lg:items-center lg:gap-16 lg:px-[7vw]">
        <div className="flex flex-col gap-5" data-arrival-text>
          <p className="label text-[var(--ink-soft)]">
            <span data-sanity={s('artistName')}>{settings?.artistName}</span>
            {settings?.artistName && settings?.city && <span aria-hidden> · </span>}
            <span data-sanity={s('city')}>{settings?.city}</span>
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3.2rem,6.2vw,7rem)] leading-[0.92] font-light tracking-[-0.015em]">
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

        <figure className="relative m-0 flex flex-col items-center" data-arrival-piece>
          <div aria-hidden className="pointer-events-none absolute -top-[18%] left-1/2 h-[120%] w-[150%] -translate-x-1/2" style={{ background: 'radial-gradient(ellipse 38% 55% at 50% 0%, var(--spot), transparent 72%)' , maskImage: 'linear-gradient(to bottom, transparent, black 35%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 35%)' }} />
          {work?.mainImage?.asset ? (
            <SanityImage
              image={work.mainImage}
              attr={w('mainImage')}
              sizes="(min-width: 1024px) 50vw, 92vw"
              priority
              className="relative z-10 max-h-[46svh] w-auto max-w-full object-contain lg:max-h-[52vh]"
            />
          ) : (
            <AddTarget label={text.editAddPrompt} attr={work ? w('mainImage') : g('.featuredWork')} className="w-full" />
          )}
          <div className="relative -mt-3 w-[min(240px,55%)]">
            <Plinth
              plinth={pick(room.plinth, plinths, 'black')}
              lighting={pick(room.lighting, lights, 'spotlight')}
              attr={g('.plinth')}
              description={text.plinthDescription}
            />
          </div>
          {work && (
            <figcaption className="relative mt-1">
              <WorkLabel work={work} text={text} editing={editing} align="center" />
            </figcaption>
          )}
        </figure>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-12 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-[var(--ink-soft)]" />
    </RoomShell>
  )
}
