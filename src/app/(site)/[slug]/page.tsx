import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { sanityFetch } from '@/sanity/lib/live'
import { POLICY_QUERY } from '@/sanity/lib/queries'
import { Portable } from '@/components/portable'

// Shipping, returns, care, terms, privacy and any other info page made in the editor.
type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { data } = await sanityFetch({ query: POLICY_QUERY, params: { slug }, stega: false })
  return data ? { title: data.seo?.title ?? data.title ?? undefined, description: data.seo?.description ?? undefined } : {}
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { slug } = await params
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound()
  const { data } = await sanityFetch({ query: POLICY_QUERY, params: { slug } })
  if (!data) notFound()
  return (
    <article className="mx-auto max-w-3xl px-6 py-12 md:px-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{data.title}</h1>
      <Portable value={data.body} className="mt-8" />
    </article>
  )
}
