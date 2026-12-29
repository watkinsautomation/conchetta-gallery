import type { Metadata } from 'next'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { SHIPPING_QUERY, SITE_CHROME_QUERY, WORK_QUERY, WORK_SLUGS_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { urlFor } from '@/sanity/lib/image'
import { SanityImage } from '@/components/sanity-image'
import { PriceLine } from '@/components/price'
import { Portable } from '@/components/portable'
import { textAttr } from '@/components/text-attr'

type Params = Promise<{ slug: string }>
type Search = Promise<{ reserved?: string; error?: string }>

export async function generateStaticParams() {
  const { data } = await sanityFetch({ query: WORK_SLUGS_QUERY, perspective: 'published', stega: false })
  return (data ?? []).filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { data } = await sanityFetch({ query: WORK_QUERY, params: { slug }, stega: false })
  if (!data) return {}
  const image = data.mainImage?.asset ? urlFor(data.mainImage).width(1200).height(630).fit('crop').url() : undefined
  return {
    title: data.seo?.title ?? data.title ?? undefined,
    description: data.seo?.description ?? undefined,
    openGraph: image ? { images: [{ url: image, width: 1200, height: 630 }] } : undefined,
  }
}

function sizeText(d?: { width?: number | null; height?: number | null; depth?: number | null; unit?: string | null } | null) {
  if (!d) return null
  const parts = [d.width, d.height, d.depth].filter((n): n is number => typeof n === 'number')
  return parts.length ? `${parts.join(' × ')} ${stegaClean(d.unit) ?? ''}`.trim() : null
}

export default async function WorkPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { isEnabled: editing } = await draftMode()
  const { slug } = await params
  const sp = await searchParams
  const [{ data: work }, { data: chrome }, { data: shipping }] = await Promise.all([
    sanityFetch({ query: WORK_QUERY, params: { slug } }),
    sanityFetch({ query: SITE_CHROME_QUERY }),
    sanityFetch({ query: SHIPPING_QUERY }),
  ])
  if (!work) notFound()
  const text = (chrome?.text ?? {}) as Record<string, string | null | undefined>
  const t = (path: string) => textAttr(editing, path)
  const w = (path: string) => editAttr(editing, { id: work._id, type: 'work', path })

  const availability = stegaClean(work.availability)
  const canBuy = availability === 'available' && !work.priceOnRequest && typeof work.price === 'number' && work.price > 0
  const size = sizeText(work.dimensions)
  // Where the piece can go: home country, abroad, or local pickup or drop-off (open to anyone).
  const postable = stegaClean(work.shippingBand) !== 'pickupOnly'
  const choices = [
    postable && { value: 'home', text: 'shipToHome' },
    postable && shipping?.shipsWorldwide && { value: 'world', text: 'shipToWorld' },
    (shipping?.pickupEnabled || !postable) && { value: 'local', text: 'shipToLocal' },
  ].filter((c): c is { value: string; text: string } => Boolean(c))
  const materials = (work.materials ?? []).filter(Boolean)

  return (
    <article className="mx-auto max-w-6xl px-6 py-12 md:px-12">
      <p className="text-sm">
        <Link href="/shop" className="underline underline-offset-4" data-sanity={t('backToShop')}>
          {text.backToShop}
        </Link>
      </p>
      <div className="mt-8 grid gap-12 md:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <SanityImage
            image={work.mainImage}
            attr={w('mainImage')}
            sizes="(min-width: 768px) 60vw, 100vw"
            className="h-auto w-full bg-[var(--wall-shadow)] object-cover"
            priority
          />
          {(work.images ?? []).map((img) => (
            <figure key={img._key} className="m-0">
              <SanityImage image={img} attr={w(`images[_key=="${img._key}"]`)} sizes="(min-width: 768px) 60vw, 100vw" className="h-auto w-full object-cover" />
              {img.caption && <figcaption className="mt-2 text-sm text-[var(--ink-soft)]">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>

        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl">{work.title}</h1>
          <div className="mt-4">
            <PriceLine work={work} text={text} priceAttr={w(work.priceOnRequest ? 'priceOnRequest' : 'price')} statusAttr={w('availability')} />
          </div>

          {sp.reserved && (
            <p role="status" className="mt-4 rounded border border-[var(--wall-shadow)] p-3 text-sm" data-sanity={t('reservedNotice')}>
              {text.reservedNotice}
            </p>
          )}
          {sp.error && (
            <p role="alert" className="mt-4 rounded border border-[var(--accent)] p-3 text-sm" data-sanity={t('checkoutError')}>
              {text.checkoutError}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {canBuy && (
              <form method="post" action="/api/checkout" className="flex flex-col gap-4">
                <input type="hidden" name="workId" value={stegaClean(work._id)} />
                {choices.length > 1 && (
                  <fieldset className="flex flex-col gap-2 text-sm" data-testid="ship-to">
                    <legend className="label mb-2" data-sanity={t('shipToLabel')}>
                      {text.shipToLabel}
                    </legend>
                    {choices.map((c, i) => (
                      <label key={c.value} className="flex items-center gap-3">
                        <input type="radio" name="destination" value={c.value} defaultChecked={i === 0} required className="accent-[var(--accent)]" />
                        <span data-sanity={t(c.text)}>{text[c.text]}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
                {choices.length === 1 && <input type="hidden" name="destination" value={choices[0]!.value} />}
                <button type="submit" className="self-start rounded-full bg-[var(--ink)] px-6 py-3 text-[var(--wall)]" data-sanity={t('buyButton')}>
                  {text.buyButton}
                </button>
              </form>
            )}
            <Link
              href={`/contact?work=${encodeURIComponent(stegaClean(work.slug) ?? '')}`}
              className="rounded-full border border-[var(--ink)] px-6 py-3"
              data-sanity={t('askButton')}
            >
              {text.askButton}
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            {materials.length > 0 && (
              <>
                <dt className="text-[var(--ink-soft)]">{text.labelMaterials}</dt>
                <dd>{materials.join(', ')}</dd>
              </>
            )}
            {(size || work.dimensions?.note) && (
              <>
                <dt className="text-[var(--ink-soft)]">{text.labelSize}</dt>
                <dd data-sanity={w('dimensions')}>
                  {size}
                  {size && work.dimensions?.note ? '. ' : ''}
                  {work.dimensions?.note}
                </dd>
              </>
            )}
            {typeof work.year === 'number' && (
              <>
                <dt className="text-[var(--ink-soft)]">{text.labelYear}</dt>
                <dd data-sanity={w('year')}>{work.year}</dd>
              </>
            )}
          </dl>

          {work.howMade && work.howMade.length > 0 && (
            <section className="mt-10">
              <h2 className="font-[family-name:var(--font-display)] text-xl">{text.labelHowMade}</h2>
              <Portable value={work.howMade} className="mt-3 text-[var(--ink-soft)]" />
            </section>
          )}

          {shipping?.handlingTime && (
            <p className="mt-10 text-sm text-[var(--ink-soft)]">
              <span>{text.labelShipping}</span> <span>{shipping.handlingTime}</span>
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
