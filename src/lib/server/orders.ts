import 'server-only'
import type Stripe from 'stripe'
import { freshClient } from './sanity-write'

export const money = (cents: number | null | undefined) =>
  typeof cents === 'number' ? `$${(cents / 100).toFixed(2).replace(/\.00$/, '')}` : ''

type ShopMailWords = { email?: string; orderEmailSubject?: string; orderEmailBody?: string }

/** Where shop notices go, and the editable words of the buyer's confirmation. */
export async function orderMailSettings(): Promise<ShopMailWords & { to?: string }> {
  const s = await freshClient.fetch<ShopMailWords | null>(
    `{
      "email": *[_type == "siteSettings" && _id == "siteSettings"][0].email,
      "orderEmailSubject": *[_type == "interfaceText" && _id == "interfaceText"][0].orderEmailSubject,
      "orderEmailBody": *[_type == "interfaceText" && _id == "interfaceText"][0].orderEmailBody
    }`,
  )
  return { ...(s ?? {}), to: process.env.ORDERS_TO || process.env.INQUIRY_TO || s?.email }
}

export type OrderFacts = {
  session: Stripe.Checkout.Session
  piece: string
  delivery: string
  local: boolean
}

/** The facts of one checkout, read back from Stripe (never from the browser). */
export async function orderFacts(stripe: Stripe, sessionId: string): Promise<OrderFacts> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['line_items', 'shipping_cost.shipping_rate'],
  })
  const rate = session.shipping_cost?.shipping_rate
  const full = rate && typeof rate !== 'string' ? rate : null
  return {
    session,
    piece: session.line_items?.data[0]?.description ?? 'Artwork',
    delivery: full?.display_name ?? '',
    local: full?.metadata?.band === 'local',
  }
}

/** Plain-text notice for the shop: what was bought and how it leaves the studio. */
export function shopNotice({ session, piece, delivery, local }: OrderFacts) {
  const details = session.collected_information?.shipping_details ?? null
  const a = details?.address
  const buyer = session.customer_details
  const lines: string[] = [
    `New order on the website: ${piece}`,
    '',
    `Paid: ${money(session.amount_total)} (piece ${money(session.amount_subtotal)}, delivery ${money(session.shipping_cost?.amount_total)})`,
    `Delivery: ${delivery}${local ? ' (arrange pickup or drop-off with the buyer)' : ''}`,
    `Buyer: ${[buyer?.name, buyer?.email, buyer?.phone].filter(Boolean).join(', ')}`,
  ]
  if (a && !local) {
    lines.push(
      'Ship to:',
      ...[details?.name, a.line1, a.line2, `${a.city ?? ''}, ${a.state ?? ''} ${a.postal_code ?? ''}`.trim(), a.country].filter(
        (l): l is string => Boolean(l),
      ),
    )
  }
  const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id
  if (pi) lines.push('', `Payment in Stripe: https://dashboard.stripe.com/${session.livemode ? '' : 'test/'}payments/${pi}`)
  lines.push('', 'The piece is now marked sold on the website.')
  return { subject: `New order: ${piece}`, text: lines.join('\n') }
}

/** Plain-text confirmation for the buyer, in the shop's own words from the editor. */
export function buyerConfirmation(facts: OrderFacts, words: ShopMailWords) {
  const subject = words.orderEmailSubject?.trim()
  const body = words.orderEmailBody?.trim()
  if (!subject || !body) return null
  const fill = (t: string) => t.replaceAll('{piece}', facts.piece)
  const text = [
    fill(body),
    '',
    `${facts.piece}: ${money(facts.session.amount_subtotal)}`,
    `${facts.delivery || 'Delivery'}: ${money(facts.session.shipping_cost?.amount_total)}`,
    `Total: ${money(facts.session.amount_total)}`,
  ].join('\n')
  return { subject: fill(subject), text }
}
