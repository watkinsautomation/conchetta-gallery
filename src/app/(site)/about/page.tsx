import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { sanityFetch } from '@/sanity/lib/live'
import { ABOUT_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { Portable } from '@/components/portable'
import { SanityImage } from '@/components/sanity-image'

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await sanityFetch({ query: ABOUT_QUERY, stega: false })
  return { title: data?.heading ?? undefined }
}

export default async function AboutPage() {
  const { isEnabled: editing } = await draftMode()
  const { data } = await sanityFetch({ query: ABOUT_QUERY })
  if (!data) notFound()
  const a = (path: string) => editAttr(editing, { id: data._id, type: 'about', path })
  return (
    <article className="mx-auto max-w-4xl px-6 py-12 md:px-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{data.heading}</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-[2fr_1fr]">
        <div>
          <Portable value={data.statement} className="text-lg" />
          <Portable value={data.bio} className="mt-8 text-[var(--ink-soft)]" />
        </div>
        <SanityImage image={data.portrait} attr={a('portrait')} sizes="(min-width: 768px) 30vw, 100vw" className="h-auto w-full object-cover" />
      </div>
      {data.studioPhotos && data.studioPhotos.length > 0 && (
        <ul className="mt-12 grid gap-6 sm:grid-cols-2" data-sanity={a('studioPhotos')}>
          {data.studioPhotos.map((p) => (
            <li key={p._key}>
              <SanityImage image={p} attr={a(`studioPhotos[_key=="${p._key}"]`)} sizes="(min-width: 640px) 45vw, 100vw" className="h-auto w-full object-cover" />
            </li>
          ))}
        </ul>
      )}
      {/* Only CV entries marked "confirmed" are queried, so unconfirmed claims never show. */}
      {data.cv && data.cv.length > 0 && (
        <ul className="mt-12 grid gap-2 text-sm" data-sanity={a('cv')}>
          {data.cv.map((e) => (
            <li key={e._key}>
              <span data-sanity={a(`cv[_key=="${e._key}"].year`)}>{e.year}</span> {e.title}
              {e.place ? `, ${e.place}` : ''}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
