// Sanity project settings. These are identifiers, not secrets.
export const apiVersion = '2026-03-01'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '7tso1loi'
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

// Where the embedded Studio lives, used by stega to build "open in Studio" links.
export const studioUrl = '/studio'
