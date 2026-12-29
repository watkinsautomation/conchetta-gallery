import 'server-only'
import { defineLive } from 'next-sanity/live'
import { client } from './client'
import { readToken } from './token'

// The token stays on the server. Draft updates reach the browser through
// /api/live as a bare "changed" signal (see components/LiveDraftRefresh).
const live = defineLive({
  client: readToken ? client.withConfig({ token: readToken }) : client,
  serverToken: readToken ?? false,
  browserToken: false,
})

export const SanityLive = live.SanityLive

/**
 * Private Vercel previews can show draft content to everyone who can open the
 * preview (it sits behind the Vercel login), so placeholder seed data can be
 * looked at without signing in to the Studio. Never on Production: the check on
 * VERCEL_ENV keeps the published site on published content only.
 */
const previewShowsDrafts =
  process.env.PREVIEW_SHOW_DRAFTS === '1' && process.env.VERCEL_ENV === 'preview' && Boolean(readToken)

export const sanityFetch: typeof live.sanityFetch = previewShowsDrafts
  ? (options) => live.sanityFetch({ perspective: 'drafts', ...options } as Parameters<typeof live.sanityFetch>[0])
  : live.sanityFetch
