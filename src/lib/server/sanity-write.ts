import 'server-only'
import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '@/sanity/env'

/**
 * Server-only client that can change availability after a sale.
 * Needs SANITY_API_WRITE_TOKEN. Never import from a client component.
 */
export function getWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!token) return null
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' })
}

/**
 * Private previews with PREVIEW_SHOW_DRAFTS=1 sell the draft placeholder pieces in Stripe
 * test mode, so checkout can be tried end to end without publishing anything.
 * Production never reads drafts: VERCEL_ENV is "production" there.
 */
const previewToken = process.env.SANITY_API_READ_TOKEN
const previewSellsDrafts =
  process.env.PREVIEW_SHOW_DRAFTS === '1' &&
  process.env.VERCEL_ENV === 'preview' &&
  Boolean(previewToken) &&
  !process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_')

/** Fresh read for prices and availability (never the CDN, never stega). Published only, except on a private preview. */
export const freshClient = previewSellsDrafts
  ? createClient({ projectId, dataset, apiVersion, token: previewToken, useCdn: false, perspective: 'drafts', stega: false })
  : createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: 'published', stega: false })
