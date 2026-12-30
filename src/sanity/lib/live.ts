import 'server-only'
import { draftMode } from 'next/headers'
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

type FetchOptions = Parameters<typeof live.sanityFetch>[0]

/**
 * On such a preview, a visitor outside Draft Mode reads drafts straight from Sanity
 * with no cache, so an edit to the seed content shows on the next page load (Vercel's
 * data cache outlives deployments and draft changes don't revalidate it).
 * In Draft Mode, Sanity Live does the work as usual.
 */
const previewDraftsClient = previewShowsDrafts
  ? client.withConfig({ token: readToken, perspective: 'drafts', useCdn: false, stega: false })
  : null

export const sanityFetch: typeof live.sanityFetch = previewDraftsClient
  ? (async (options: FetchOptions) => {
      if ((await draftMode()).isEnabled) return live.sanityFetch({ perspective: 'drafts', ...options } as FetchOptions)
      const data = await previewDraftsClient.fetch(options.query, options.params ?? {}, { cache: 'no-store' })
      return { data, sourceMap: null, tags: [] }
    }) as typeof live.sanityFetch
  : live.sanityFetch
