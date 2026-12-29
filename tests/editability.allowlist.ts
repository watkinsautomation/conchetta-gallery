/**
 * Visible things that are allowed not to resolve to a Sanity field.
 * Every entry needs a reason. Keep this list short. It is empty in stage 1.
 */
export const allowlist: { match: RegExp; reason: string }[] = []
