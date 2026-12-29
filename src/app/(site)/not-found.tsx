import Link from 'next/link'
import { sanityFetch } from '@/sanity/lib/live'
import { SITE_CHROME_QUERY } from '@/sanity/lib/queries'

export default async function NotFound() {
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY })
  const text = data?.text
  return (
    <section className="mx-auto max-w-2xl px-6 py-32 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{text?.notFoundTitle}</h1>
      <p className="mt-4 text-[var(--ink-soft)]">{text?.notFoundBody}</p>
      <p className="mt-8">
        <Link href="/" className="underline underline-offset-4">
          {text?.notFoundLink}
        </Link>
      </p>
    </section>
  )
}
