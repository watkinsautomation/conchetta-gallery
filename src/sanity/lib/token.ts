import 'server-only'

// Server-only Viewer token. Never import this from a client component.
export const readToken = process.env.SANITY_API_READ_TOKEN || undefined
