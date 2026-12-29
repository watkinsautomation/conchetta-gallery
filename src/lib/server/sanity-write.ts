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

/** Fresh, published read for prices and availability (never the CDN, never stega). */
export const freshClient = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: 'published', stega: false })
