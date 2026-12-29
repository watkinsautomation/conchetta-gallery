import Link from 'next/link'
import { draftMode } from 'next/headers'
import { sanityFetch } from '@/sanity/lib/live'
import { SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { textAttr } from '@/components/text-attr'

export const metadata = { robots: { index: false } }

export default async function CheckoutCancelled({ searchParams }: { searchParams: Promise<{ work?: string }> }) {
  const { isEnabled: editing } = await draftMode()
  const { work } = await searchParams
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY })
  const text = data?.text
  const back = work && /^[a-z0-9-]{1,80}$/.test(work) ? `/work/${work}` : '/shop'
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{text?.cancelledTitle}</h1>
      <p className="mt-4 text-[var(--ink-soft)]">{text?.cancelledBody}</p>
      <p className="mt-8">
        <Link href={back} className="underline underline-offset-4" data-sanity={textAttr(editing, 'backToShop')}>
          {text?.backToShop}
        </Link>
      </p>
    </section>
  )
}
