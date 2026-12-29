import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { SHOP_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { WorkCard } from '@/components/work-card'
import { textAttr } from '@/components/text-attr'
import type { GalleryWork as RoomWork } from '@/components/gallery/types'

type Search = Promise<{ category?: string; status?: string; sort?: string }>

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY, stega: false })
  return { title: data?.text?.shopHeading ?? undefined, description: data?.text?.shopIntro ?? undefined }
}

const sorts = ['newest', 'priceLow', 'priceHigh'] as const

export default async function ShopPage({ searchParams }: { searchParams: Search }) {
  const { isEnabled: editing } = await draftMode()
  const sp = await searchParams
  const category = sp.category && /^[a-z0-9-]{1,80}$/.test(sp.category) ? sp.category : null
  const status = sp.status === 'available' ? 'available' : null
  const sort = (sorts as readonly string[]).includes(sp.sort ?? '') ? sp.sort : 'newest'

  const [{ data }, { data: chrome }] = await Promise.all([
    sanityFetch({ query: SHOP_QUERY, params: { category, status } }),
    sanityFetch({ query: SITE_CHROME_QUERY }),
  ])
  const text = (chrome?.text ?? {}) as Record<string, string | null | undefined>
  const t = (path: string) => textAttr(editing, path)

  const works = [...((data?.works ?? []) as RoomWork[])]
  if (sort !== 'newest') {
    const price = (w: RoomWork) => (w.priceOnRequest || typeof w.price !== 'number' ? null : w.price)
    works.sort((a, b) => {
      const pa = price(a)
      const pb = price(b)
      if (pa === null) return 1
      if (pb === null) return -1
      return sort === 'priceLow' ? pa - pb : pb - pa
    })
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:px-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl">{text.shopHeading}</h1>
      {text.shopIntro && <p className="mt-4 max-w-2xl text-lg text-[var(--ink-soft)]">{text.shopIntro}</p>}

      <form method="get" className="mt-10 flex flex-wrap items-end gap-4 text-sm" role="search">
        <label className="flex flex-col gap-1" data-sanity={t('filterCategory')}>
          <span>{text.filterCategory}</span>
          <select name="category" defaultValue={category ?? ''} className="rounded border border-[var(--wall-shadow)] bg-transparent px-3 py-2">
            <option value="">{stegaClean(text.filterAllCategories)}</option>
            {(data?.categories ?? []).map((c) => (
              <option key={c._id} value={stegaClean(c.slug) ?? ''}>
                {stegaClean(c.title)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1" data-sanity={t('filterAvailability')}>
          <span>{text.filterAvailability}</span>
          <select name="status" defaultValue={status ?? ''} className="rounded border border-[var(--wall-shadow)] bg-transparent px-3 py-2">
            <option value="">{stegaClean(text.filterAnyAvailability)}</option>
            <option value="available">{stegaClean(text.filterAvailableOnly)}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1" data-sanity={t('sortLabel')}>
          <span>{text.sortLabel}</span>
          <select name="sort" defaultValue={sort} className="rounded border border-[var(--wall-shadow)] bg-transparent px-3 py-2">
            <option value="newest">{stegaClean(text.sortNewest)}</option>
            <option value="priceLow">{stegaClean(text.sortPriceLow)}</option>
            <option value="priceHigh">{stegaClean(text.sortPriceHigh)}</option>
          </select>
        </label>
        <button type="submit" className="rounded-full bg-[var(--ink)] px-5 py-2 text-[var(--wall)]">
          {text.applyFilters}
        </button>
      </form>

      {works.length ? (
        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((work) => (
            <WorkCard key={work._id} work={work} text={text} editing={editing} />
          ))}
        </ul>
      ) : (
        <p className="mt-12 text-[var(--ink-soft)]" data-sanity={t('shopEmpty')}>
          {text.shopEmpty}
        </p>
      )}
    </section>
  )
}
