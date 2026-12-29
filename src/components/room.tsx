import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { AddTarget } from './add-target'
import { SanityImage } from './sanity-image'
import { PriceLine } from './price'
import { Plinth } from './plinth'
import type { LightPreset, PlinthPreset } from './plinth-scene'

type ImageValue = Parameters<typeof SanityImage>[0]['image']

export type RoomWork = {
  _id: string
  _type: string
  title?: string | null
  slug?: string | null
  availability?: string | null
  priceOnRequest?: boolean | null
  price?: number | null
  mainImage?: ImageValue
}

export type RoomData = {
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
  featuredWork?: RoomWork | null
  works?: (RoomWork | null)[] | null
}

type Text = Record<string, string | null | undefined> | null | undefined

const plinthPresets = ['stone', 'oak', 'black'] as const
const lightPresets = ['gallery', 'evening', 'spotlight'] as const

function pick<T extends string>(value: string | null | undefined, allowed: readonly T[], fallback: T): T {
  const v = stegaClean(value)
  return (allowed as readonly string[]).includes(v ?? '') ? (v as T) : fallback
}

/** Stage 1: one plain room. Text, a photo, a price and a 3D plinth, all editable. */
export function Room({ room, galleryId, text, editing }: { room: RoomData; galleryId: string; text: Text; editing: boolean }) {
  const base = `rooms[_key=="${room._key}"]`
  const g = (path: string) => editAttr(editing, { id: galleryId, type: 'gallery', path: `${base}${path}` })
  const works = (room.works ?? (room.featuredWork ? [room.featuredWork] : [])).filter((w): w is RoomWork => Boolean(w))
  const plinth = pick(room.plinth, plinthPresets, 'stone')
  const lighting = pick(room.lighting, lightPresets, 'gallery')
  const layout = stegaClean(room.layout) ?? 'single'

  return (
    <section
      id={stegaClean(room.anchor) ?? room._key}
      aria-labelledby={`room-${room._key}`}
      data-wall={stegaClean(room.wallTone) ?? undefined}
      data-accent={stegaClean(room.accent) ?? undefined}
      data-light={lighting}
      data-sanity={g('')}
      className="bg-[var(--wall)] px-6 py-16 text-[var(--ink)] md:px-12 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2 id={`room-${room._key}`} className="font-[family-name:var(--font-display)] text-3xl md:text-5xl">
          {room.title}
        </h2>
        {room.intro ? (
          <p className="mt-4 max-w-2xl text-lg text-[var(--ink-soft)]">{room.intro}</p>
        ) : (
          <AddTarget label={text?.editAddPrompt} attr={g('.intro')} className="mt-4 max-w-2xl" />
        )}

        <ul
          data-sanity={g('.works')}
          className={`mt-12 grid gap-16 ${layout === 'pair' ? 'md:grid-cols-2' : layout === 'row' ? 'md:grid-cols-3' : 'grid-cols-1'}`}
        >
          {works.map((work) => {
            const w = (path: string) => editAttr(editing, { id: work._id, type: 'work', path })
            return (
              <li key={work._id} className="grid items-end gap-8 md:grid-cols-[3fr_2fr]">
                <figure className="m-0">
                  <SanityImage
                    image={work.mainImage}
                    attr={w('mainImage')}
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="h-auto w-full bg-[var(--wall-shadow)] object-cover shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
                    priority
                  />
                  {!work.mainImage?.asset && <AddTarget label={text?.editAddPrompt} attr={w('mainImage')} />}
                  <figcaption className="mt-5">
                    <h3 className="font-[family-name:var(--font-display)] text-2xl">{work.title}</h3>
                    <PriceLine work={work} text={text ?? {}} priceAttr={w(work.priceOnRequest ? 'priceOnRequest' : 'price')} statusAttr={w('availability')} />
                  </figcaption>
                </figure>
                <Plinth plinth={plinth} lighting={lighting} attr={g('.plinth')} description={text?.plinthDescription} />
              </li>
            )
          })}
        </ul>
        {works.length === 0 && <AddTarget label={text?.editAddPrompt} attr={g('.works')} className="mt-12" />}
      </div>
    </section>
  )
}
