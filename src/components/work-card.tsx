import Link from 'next/link'
import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { SanityImage } from './sanity-image'
import { PriceLine } from './price'
import type { GalleryWork as RoomWork } from './gallery/types'

export function WorkCard({ work, text, editing }: { work: RoomWork; text: Record<string, string | null | undefined>; editing: boolean }) {
  const w = (path: string) => editAttr(editing, { id: work._id, type: 'work', path })
  const slug = stegaClean(work.slug)
  return (
    <li>
      <Link href={`/work/${slug}`} className="group block" data-sanity={w('slug')}>
        <SanityImage
          image={work.mainImage}
          attr={w('mainImage')}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          className="aspect-[4/5] h-auto w-full bg-[var(--wall-shadow)] object-cover transition-opacity group-hover:opacity-90"
        />
        <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl">{work.title}</h2>
      </Link>
      <PriceLine work={work} text={text} priceAttr={w(work.priceOnRequest ? 'priceOnRequest' : 'price')} statusAttr={w('availability')} />
    </li>
  )
}
