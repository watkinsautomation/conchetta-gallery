import { NextResponse, type NextRequest } from 'next/server'
import type Stripe from 'stripe'
import { getStripe } from '@/lib/server/stripe'
import { getWriteClient } from '@/lib/server/sanity-write'
import { sendMail } from '@/lib/server/email'
import { buyerConfirmation, money, orderFacts, orderMailSettings, shopNotice } from '@/lib/server/orders'

/**
 * Stripe tells us about payments here.
 * - Paid: a one-of-a-kind piece becomes Sold, a repeatable piece loses one from stock,
 *   the shop gets an order email, and the buyer gets a confirmation if that is switched on.
 * - Refunded: the shop gets an email. The piece is not put back on sale by itself (George decides).
 * Order and customer details stay in Stripe and the shop's inbox, never in Sanity.
 * Each step is recorded on the payment in Stripe, so a repeated event does nothing twice.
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

  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      return await paid(stripe, event.data.object)
    }
    if (event.type === 'charge.refunded') return await refunded(stripe, event.data.object)
  } catch (err) {
    // A 500 makes Stripe send the event again later, so nothing is lost.
    console.error('webhook failed', event.type, err instanceof Error ? err.message : err)
    return new NextResponse('Failed', { status: 500 })
  }
  return NextResponse.json({ ok: true })
}

async function paid(stripe: Stripe, session: Stripe.Checkout.Session) {
  if (session.payment_status !== 'paid') return NextResponse.json({ ok: true, skipped: 'not paid yet' })
  const workId = session.metadata?.workId
  const piId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id
  if (!workId || !piId) return NextResponse.json({ ok: true, skipped: 'no work' })

  const pi = await stripe.paymentIntents.retrieve(piId)
  const done = pi.metadata ?? {}

  if (done.availabilityUpdated !== '1') {
    const sanity = getWriteClient()
    if (!sanity) throw new Error('Sanity write token missing')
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
  }

  // Emails are best effort: a missing email setup never undoes the sale.
  const facts = await orderFacts(stripe, session.id)
  const settings = await orderMailSettings()
  if (done.shopNotified !== '1') {
    const notice = shopNotice(facts)
    const sent = await sendMail({ to: settings.to, replyTo: facts.session.customer_details?.email ?? undefined, ...notice })
    if (sent.ok) await stripe.paymentIntents.update(piId, { metadata: { shopNotified: '1' } })
    else console.warn('order email to shop not sent', sent.reason)
  }
  const buyer = facts.session.customer_details?.email
  if (process.env.ORDER_EMAILS_TO_BUYERS === '1' && buyer && done.buyerNotified !== '1') {
    const mail = buyerConfirmation(facts, settings)
    if (mail) {
      const sent = await sendMail({ to: buyer, replyTo: settings.to, ...mail })
      if (sent.ok) await stripe.paymentIntents.update(piId, { metadata: { buyerNotified: '1' } })
      else console.warn('order email to buyer not sent', sent.reason)
    }
  }
  return NextResponse.json({ ok: true })
}

async function refunded(stripe: Stripe, charge: Stripe.Charge) {
  const piId = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id
  if (!piId) return NextResponse.json({ ok: true, skipped: 'no payment' })
  const pi = await stripe.paymentIntents.retrieve(piId)
  const key = `refundNotified_${charge.amount_refunded}`
  if (pi.metadata?.[key] === '1') return NextResponse.json({ ok: true, skipped: 'already told' })

  const sessions = await stripe.checkout.sessions.list({ payment_intent: piId, limit: 1, expand: ['data.line_items'] })
  const piece = sessions.data[0]?.line_items?.data[0]?.description ?? pi.metadata?.slug ?? 'a piece'
  const settings = await orderMailSettings()
  const whole = charge.amount_refunded >= charge.amount
  const text = [
    `A refund went through in Stripe for ${piece}.`,
    '',
    `Refunded: ${money(charge.amount_refunded)} of ${money(charge.amount)}${whole ? ' (the whole order)' : ''}`,
    '',
    'The piece is still marked sold on the website. If it is coming back for sale,',
    'change it to Available in the editor and publish.',
    '',
    `Payment in Stripe: https://dashboard.stripe.com/${charge.livemode ? '' : 'test/'}payments/${piId}`,
  ].join('\n')
  const sent = await sendMail({ to: settings.to, subject: `Refund: ${piece}`, text })
  if (sent.ok) await stripe.paymentIntents.update(piId, { metadata: { [key]: '1' } })
  else console.warn('refund email to shop not sent', sent.reason)
  return NextResponse.json({ ok: true })
}
