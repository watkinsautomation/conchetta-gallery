import { NextResponse, type NextRequest } from 'next/server'
import type Stripe from 'stripe'
import { getStripe, hasOpenCheckout } from '@/lib/server/stripe'
import { STRIPE_SHIPPING_COUNTRIES } from '@/lib/server/countries'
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

  // Insured flat charge per parcel size, plus local pickup or drop-off if switched on.
  // Abroad: the same parcel charge plus the international extra, to any other country.
  // The buyer picks home, abroad or local on the piece page; Stripe then accepts only
  // addresses that fit that choice (none for local). Every name and amount comes from the Shipping document.
  type Country = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry
  const band = work.shippingBand ?? 'small'
  const shipsByPost = band !== 'pickupOnly'
  const home = (shipping?.shipsTo ?? ['US']).filter((c): c is Country => typeof c === 'string' && /^[A-Z]{2}$/.test(c))
  const homeCountries: Country[] = home.length ? home : ['US']
  const choice = String(form.get('destination') ?? '')
  const abroad = choice === 'world'
  const localOnly = choice === 'local' || !shipsByPost
  if (abroad && (!shipsByPost || !shipping?.shipsWorldwide)) return back('error=1')
  if (localOnly && !shipping?.pickupEnabled && shipsByPost) return back('error=1')

  const parcel = shipping?.[band as 'small' | 'medium' | 'large']
  const shippingOptions: Stripe.Checkout.SessionCreateParams.ShippingOption[] = []
  let allowed: Country[] | null = null

  if (abroad) {
    const extra = shipping?.internationalSurcharge
    const label = shipping?.internationalLabel?.trim()
    if (typeof parcel !== 'number' || typeof extra !== 'number' || !label) return back('error=1')
    allowed = STRIPE_SHIPPING_COUNTRIES.filter((c) => !homeCountries.includes(c))
    shippingOptions.push({
      shipping_rate_data: {
        type: 'fixed_amount',
        display_name: label.slice(0, 100),
        fixed_amount: { amount: Math.round((parcel + extra) * 100), currency: 'usd' },
        metadata: { band, region: 'world' },
      },
    })
  } else {
    if (!localOnly) {
      const label = shipping?.shippingLabel?.trim()
      if (typeof parcel !== 'number' || !label) return back('error=1') // shipping not set up yet
      allowed = homeCountries
      shippingOptions.push({
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: label.slice(0, 100),
          fixed_amount: { amount: Math.round(parcel * 100), currency: 'usd' },
          metadata: { band, region: 'home' },
        },
      })
    }
    // Local pickup is open to anyone, so a local choice never asks for an address.
    if (localOnly) {
      const label = shipping?.pickupText?.trim()
      if (!label) return back('error=1')
      const local = typeof shipping?.localPrice === 'number' ? shipping.localPrice : 0
      shippingOptions.push({
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: label.slice(0, 100),
          fixed_amount: { amount: Math.round(local * 100), currency: 'usd' },
          metadata: { band: 'local' },
        },
      })
    }
  }
  const offersLocal = shippingOptions.some((o) => o.shipping_rate_data?.metadata?.band === 'local')
  const note = shipping?.checkoutNote?.trim()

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
      // An address is only asked for when the piece can be posted.
      shipping_address_collection: allowed ? { allowed_countries: allowed } : undefined,
      shipping_options: shippingOptions,
      phone_number_collection: { enabled: offersLocal },
      custom_text: note ? { submit: { message: note.slice(0, 1200) } } : undefined,
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === '1' },
      expires_at: Math.floor(Date.now() / 1000) + HOLD_MINUTES * 60,
      metadata: { workId: work._id, slug: work.slug, kind: work.kind ?? 'original', band, region: abroad ? 'world' : 'home' },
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
