import { NextResponse, type NextRequest } from 'next/server'
import type Stripe from 'stripe'
import { getStripe, hasOpenCheckout } from '@/lib/server/stripe'
import { freshClient } from '@/lib/server/sanity-write'
import { SHIPPING_QUERY, WORK_CHECKOUT_QUERY } from '@/sanity/lib/queries'

const HOLD_MINUTES = 30

/**
 * Starts a Stripe Checkout for one piece. The price, availability and shipping
 * always come from Sanity on the server; nothing the browser sends can change them.
 */
export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin
  const form = await request.formData()
  const workId = String(form.get('workId') ?? '')
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(workId) || workId.startsWith('drafts.')) {
    return NextResponse.redirect(new URL('/shop', origin), 303)
  }

  const [work, shipping] = await Promise.all([
    freshClient.fetch(WORK_CHECKOUT_QUERY, { id: workId }),
    freshClient.fetch(SHIPPING_QUERY),
  ])
  if (!work?.slug) return NextResponse.redirect(new URL('/shop', origin), 303)
  const back = (q: string) => NextResponse.redirect(new URL(`/work/${work.slug}?${q}`, origin), 303)

  const quantity = typeof work.quantity === 'number' ? work.quantity : 1
  const sellable =
    !work.hidden &&
    work.availability === 'available' &&
    !work.priceOnRequest &&
    typeof work.price === 'number' &&
    work.price > 0 &&
    ((work.kind !== 'repeatable' && work.kind !== 'edition') || quantity > 0)
  if (!sellable) return back('error=1')

  const stripe = getStripe()
  if (!stripe) return back('error=1')

  const oneOfAKind = work.kind === 'original' || work.kind === 'madeToOrder' || !work.kind
  if (oneOfAKind && (await hasOpenCheckout(stripe, work._id))) return back('reserved=1')

  // Flat charge per parcel size, plus free local pickup if it is switched on.
  const band = work.shippingBand ?? 'small'
  const shippingOptions: Stripe.Checkout.SessionCreateParams.ShippingOption[] = []
  if (band !== 'pickupOnly') {
    const amount = shipping?.[band as 'small' | 'medium' | 'large']
    if (typeof amount !== 'number') return back('error=1') // shipping charge not set yet
    shippingOptions.push({
      shipping_rate_data: {
        type: 'fixed_amount',
        display_name: 'Shipping',
        fixed_amount: { amount: Math.round(amount * 100), currency: 'usd' },
      },
    })
  }
  if (shipping?.pickupEnabled || band === 'pickupOnly') {
    shippingOptions.push({
      shipping_rate_data: {
        type: 'fixed_amount',
        display_name: (shipping?.pickupText ?? 'Local pickup').slice(0, 100),
        fixed_amount: { amount: 0, currency: 'usd' },
      },
    })
  }

  const countries = (shipping?.shipsTo ?? ['US']).filter((c): c is string => typeof c === 'string' && /^[A-Z]{2}$/.test(c))

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(work.price! * 100),
            product_data: { name: work.title ?? 'Artwork', images: work.image ? [`${work.image}?w=800`] : undefined },
          },
        },
      ],
      shipping_address_collection: {
        allowed_countries: (countries.length ? countries : ['US']) as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
      },
      shipping_options: shippingOptions,
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === '1' },
      expires_at: Math.floor(Date.now() / 1000) + HOLD_MINUTES * 60,
      metadata: { workId: work._id, slug: work.slug, kind: work.kind ?? 'original' },
      payment_intent_data: { metadata: { workId: work._id, slug: work.slug, kind: work.kind ?? 'original' } },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled?work=${encodeURIComponent(work.slug)}`,
    })
    if (!session.url) return back('error=1')
    return NextResponse.redirect(session.url, 303)
  } catch (err) {
    console.error('checkout failed', err instanceof Error ? err.message : err)
    return back('error=1')
  }
}
