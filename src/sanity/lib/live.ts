import 'server-only'
import { defineLive } from 'next-sanity/live'
import { client } from './client'
import { readToken } from './token'

// The token stays on the server. Draft updates reach the browser through
// /api/live as a bare "changed" signal (see components/LiveDraftRefresh).
export const { sanityFetch, SanityLive } = defineLive({
  client: readToken ? client.withConfig({ token: readToken }) : client,
  serverToken: readToken ?? false,
  browserToken: false,
})
