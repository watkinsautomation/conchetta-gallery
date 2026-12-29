import Link from 'next/link'
import { draftMode } from 'next/headers'
import { sanityFetch } from '@/sanity/lib/live'
import { SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { textAttr } from '@/components/text-attr'
import { getStripe } from '@/lib/server/stripe'
import { money, orderFacts, type OrderFacts } from '@/lib/server/orders'

export const metadata = { robots: { index: false } }

/** Reads the order back from Stripe by its session id. Shows no address or contact details. */
async function receipt(sessionId: string | undefined): Promise<OrderFacts | null> {
  const stripe = getStripe()
  if (!stripe || !sessionId || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId)) return null
  try {
    const facts = await orderFacts(stripe, sessionId)
    return facts.session.status === 'complete' ? facts : null
  } catch {
    return null
  }
}

export default async function CheckoutSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { isEnabled: editing } = await draftMode()
  const { session_id } = await searchParams
  const [{ data }, order] = await Promise.all([sanityFetch({ query: SITE_CHROME_QUERY }), receipt(session_id)])
  const text = data?.text
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{text?.successTitle}</h1>
      <p className="mt-4 text-[var(--ink-soft)]">{text?.successBody}</p>
      {order ? (
        <dl className="mx-auto mt-10 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-sm" data-testid="order-summary">
          <dt className="label" data-sanity={textAttr(editing, 'successPieceLabel')}>
            {text?.successPieceLabel}
          </dt>
          <dd>
            {order.piece} <span className="tabular-nums text-[var(--ink-soft)]">{money(order.session.amount_subtotal)}</span>
          </dd>
          <dt className="label" data-sanity={textAttr(editing, 'successDeliveryLabel')}>
            {text?.successDeliveryLabel}
          </dt>
          <dd>
            {order.delivery} <span className="tabular-nums text-[var(--ink-soft)]">{money(order.session.shipping_cost?.amount_total)}</span>
          </dd>
          <dt className="label" data-sanity={textAttr(editing, 'successTotalLabel')}>
            {text?.successTotalLabel}
          </dt>
          <dd className="tabular-nums">{money(order.session.amount_total)}</dd>
        </dl>
      ) : null}
      <p className="mt-10">
        <Link href="/shop" className="underline underline-offset-4" data-sanity={textAttr(editing, 'backToShop')}>
          {text?.backToShop}
        </Link>
      </p>
    </section>
  )
}
