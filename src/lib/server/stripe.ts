import 'server-only'
import Stripe from 'stripe'

let stripe: Stripe | null = null

/** Stripe client from STRIPE_SECRET_KEY (test key until George goes live). */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  stripe ??= new Stripe(key)
  return stripe
}

/** One-of-a-kind pieces are held while someone is in checkout (30 minutes). */
export async function hasOpenCheckout(stripeClient: Stripe, workId: string): Promise<boolean> {
  const since = Math.floor(Date.now() / 1000) - 31 * 60
  for await (const session of stripeClient.checkout.sessions.list({ status: 'open', created: { gte: since }, limit: 100 })) {
    if (session.metadata?.workId === workId) return true
  }
  return false
}
