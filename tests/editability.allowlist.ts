/**
 * Visible things that are allowed not to resolve to a Sanity field.
 * Every entry needs a reason. Keep this list short.
 */
export const allowlist: { match: RegExp; reason: string }[] = [
  {
    match: /^(1|2|3) · (Enamel powder|Molten enamel|The lit room)$/,
    reason: 'Mockup-only direction switcher on /mockup/opening (preview only, 404 on Production). Removed once George picks a direction.',
  },
  {
    match: /^Mockup note: /,
    reason: 'Mockup-only note on /mockup/opening explaining why the still version shows.',
  },
]
