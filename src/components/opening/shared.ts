// Shared live values for the opening mockups. Written by the page on scroll
// and pointer move, read by the scenes every frame. No React renders.
export type OpeningState = {
  /** Scroll progress through the opening, 0 to 1. */
  p: number
  /** Pointer position, -1 to 1 on each axis. */
  mx: number
  my: number
}

export type OpeningImage = { url: string; width: number; height: number }

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** The three openings George can switch between in the editor (Arrival room → Opening). */
export type OpeningEffect = 'powder' | 'molten' | 'room'
export const OPENING_EFFECTS: OpeningEffect[] = ['powder', 'molten', 'room']
