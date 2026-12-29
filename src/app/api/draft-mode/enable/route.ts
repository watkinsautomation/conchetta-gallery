import { defineEnableDraftMode } from 'next-sanity/draft-mode'
import { client } from '@/sanity/lib/client'
import { readToken } from '@/sanity/lib/token'

// Called by the Presentation tool. It checks the Studio's secret before turning on Draft Mode.
export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token: readToken }),
})
