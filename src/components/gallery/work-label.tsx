import Link from 'next/link'
import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { PriceLine } from '../price'
import type { GalleryWork, Text } from './types'

function sizeLine(d: GalleryWork['dimensions']) {
  if (!d) return null
  const parts = [d.width, d.height, d.depth].filter((n): n is number => typeof n === 'number')
  const unit = stegaClean(d.unit) ?? ''
  if (parts.length) return `${parts.join(' × ')} ${unit}`.trim()
  return d.note ?? null
}

/** A museum label: title, year and materials, size, price and status, and a link. */
export function WorkLabel({ work, text, editing, align = 'left' }: { work: GalleryWork; text: Text; editing: boolean; align?: 'left' | 'center' }) {
  const w = (path: string) => editAttr(editing, { id: work._id, type: 'work', path })
  const materials = (work.materials ?? []).filter(Boolean)
  const size = sizeLine(work.dimensions)
  const slug = stegaClean(work.slug)
  return (
    <div className={`max-w-sm ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      <h3 className="font-[family-name:var(--font-display)] text-2xl leading-tight font-normal md:text-3xl">{work.title}</h3>
      <p className="mt-2 text-sm text-[var(--ink-soft)]">
        {typeof work.year === 'number' && (
          <span data-sanity={w('year')}>
            {work.year}
          </span>
        )}
        {typeof work.year === 'number' && materials.length > 0 && <span aria-hidden> · </span>}
        {materials.map((m, i) => (
          <span key={i}>
            {i > 0 && ', '}
            {m}
          </span>
        ))}
      </p>
      {size && (
        <p className="mt-1 text-sm text-[var(--ink-soft)]" data-sanity={w('dimensions')}>
          {size}
        </p>
      )}
      <div className={`mt-4 flex items-center gap-5 ${align === 'center' ? 'justify-center' : ''}`}>
        <PriceLine work={work} text={text} priceAttr={w(work.priceOnRequest ? 'priceOnRequest' : 'price')} statusAttr={w('availability')} />
        {slug && (
          <Link
            href={`/work/${slug}`}
            className="label border-b border-[var(--accent)] pb-0.5 text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
            data-sanity={editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path: 'viewWorkLink' })}
          >
            {text.viewWorkLink}
          </Link>
        )}
      </div>
    </div>
  )
}
