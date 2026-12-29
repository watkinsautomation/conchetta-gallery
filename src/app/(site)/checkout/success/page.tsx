import Link from 'next/link'
import { draftMode } from 'next/headers'
import { sanityFetch } from '@/sanity/lib/live'
import { SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { textAttr } from '@/components/text-attr'

export const metadata = { robots: { index: false } }

export default async function CheckoutSuccess() {
  const { isEnabled: editing } = await draftMode()
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY })
  const text = data?.text
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{text?.successTitle}</h1>
      <p className="mt-4 text-[var(--ink-soft)]">{text?.successBody}</p>
      <p className="mt-8">
        <Link href="/shop" className="underline underline-offset-4" data-sanity={textAttr(editing, 'backToShop')}>
          {text?.backToShop}
        </Link>
      </p>
    </section>
  )
}
