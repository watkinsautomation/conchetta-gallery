import { NextResponse, type NextRequest } from 'next/server'
import type Stripe from 'stripe'
import { getStripe } from '@/lib/server/stripe'
import { getWriteClient } from '@/lib/server/sanity-write'

/**
 * Stripe tells us about payments here. A paid one-of-a-kind piece becomes Sold;
 * a repeatable piece loses one from its stock. Order and customer details stay in Stripe.
 * A refund does not put a piece back on sale by itself (George decides).
 */
export async function POST(request: NextRequest) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get('stripe-signature')
  if (!stripe || !secret || !signature) return new NextResponse('Not configured', { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret)
  } catch {
    return new NextResponse('Bad signature', { status: 400 })
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object
    if (session.payment_status !== 'paid') return NextResponse.json({ ok: true, skipped: 'not paid yet' })
    const workId = session.metadata?.workId
    const piId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id
    if (!workId || !piId) return NextResponse.json({ ok: true, skipped: 'no work' })

    // Idempotency: Stripe may send the same event more than once.
    const pi = await stripe.paymentIntents.retrieve(piId)
    if (pi.metadata?.availabilityUpdated === '1') return NextResponse.json({ ok: true, skipped: 'already done' })

    const sanity = getWriteClient()
    if (!sanity) return new NextResponse('Sanity write token missing', { status: 500 })

    const kind = session.metadata?.kind
    const repeatable = kind === 'repeatable' || kind === 'edition'
    const ids = [workId, `drafts.${workId}`]
    const existing = await sanity.fetch<{ _id: string; quantity?: number }[]>(`*[_id in $ids]{ _id, quantity }`, { ids })
    const tx = sanity.transaction()
    for (const doc of existing) {
      if (repeatable) {
        const left = Math.max(0, (doc.quantity ?? 1) - 1)
        tx.patch(doc._id, (p) => p.set(left === 0 ? { quantity: 0, availability: 'sold' } : { quantity: left }))
      } else {
        tx.patch(doc._id, (p) => p.set({ availability: 'sold' }))
      }
    }
    await tx.commit({ visibility: 'sync' })
    await stripe.paymentIntents.update(piId, { metadata: { availabilityUpdated: '1' } })
    return NextResponse.json({ ok: true })
  }

  if (event.type === 'charge.refunded') {
    // Left for George to decide in the editor; logged for the operations check.
    console.info('refund received', event.data.object.payment_intent)
  }

  return NextResponse.json({ ok: true })
}
