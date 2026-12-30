'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useMotion } from '../motion'
import { smooth, type OpeningImage, type OpeningState } from './shared'

// Three.js code loads after first paint, and only for the effect shown.
const PowderScene = dynamic(() => import('./scene-frit'), { ssr: false })
const MoltenScene = dynamic(() => import('./scene-molten'), { ssr: false })
const RoomScene = dynamic(() => import('./scene-kiln'), { ssr: false })

/** The three openings George can switch between in the editor (Arrival room → Opening). */
export type OpeningEffect = 'powder' | 'molten' | 'room'
export const OPENING_EFFECTS: OpeningEffect[] = ['powder', 'molten', 'room']

const noSubscribe = () => () => {}

let webglCache: boolean | undefined
function webglAvailable() {
  if (webglCache !== undefined) return webglCache
  try {
    const c = document.createElement('canvas')
    webglCache = Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    webglCache = false
  }
  return webglCache
}

/** When the shop name fades in and out, per effect. */
const titleTiming: Record<OpeningEffect, [number, number, number, number]> = {
  powder: [0.3, 0.46, 0.66, 0.78],
  molten: [0.0, 0.08, 0.3, 0.42],
  room: [0.12, 0.26, 0.42, 0.52],
}

/**
 * The scroll-driven WebGL opening of the gallery walk.
 * `still` is the normal Arrival room. It shows in the editor (so every word stays
 * click-to-edit), with reduced motion, without WebGL, and before the page hydrates.
 * `title` is the shop name block laid over the scene; it is server-rendered and editable.
 */
export function Opening({
  effect,
  featured,
  works,
  title,
  still,
}: {
  effect: OpeningEffect
  featured: OpeningImage | null
  works: OpeningImage[]
  title: ReactNode
  still: ReactNode
}) {
  const motion = useMotion()
  const gl = useSyncExternalStore(noSubscribe, webglAvailable, () => null)
  const [visible, setVisible] = useState(true)
  const track = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLDivElement>(null)
  const state = useRef<OpeningState>({ p: 0, mx: 0, my: 0 })
  const live = motion.moving && gl === true && Boolean(featured)

  useEffect(() => {
    const el = track.current
    if (!live || !el) return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { rootMargin: '200px' })
    io.observe(el)
    let raf = 0
    const [a, b, c, d] = titleTiming[effect]
    const tick = () => {
      const r = el.getBoundingClientRect()
      const span = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / span))
      state.current.p = p
      const o = smooth(a, b, p) * (1 - smooth(c, d, p))
      const t = titleRef.current
      if (t) {
        const shown = effect === 'molten' ? Math.max(o, p < 0.02 ? 1 : 0) : o
        t.style.opacity = String(shown)
        t.style.pointerEvents = shown > 0.5 ? 'auto' : 'none'
        t.style.transform = `translate3d(0, ${(1 - smooth(a, b, p)) * 24 - smooth(c, d, p) * 40}px, 0)`
        t.style.letterSpacing = `${-0.015 + (1 - smooth(a, b, p)) * 0.12}em`
      }
      if (cue.current) cue.current.style.opacity = String(1 - smooth(0.0, 0.06, p))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const onMove = (e: PointerEvent) => {
      state.current.mx = (e.clientX / window.innerWidth) * 2 - 1
      state.current.my = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [effect, live])

  if (!live || !featured) return <>{still}</>

  return (
    <section ref={track} className="relative h-[420vh]" data-opening={effect}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="absolute inset-0">
          {effect === 'powder' && <PowderScene image={featured} state={state} active={visible} />}
          {effect === 'molten' && <MoltenScene image={featured} state={state} active={visible} />}
          {effect === 'room' && <RoomScene featured={featured} works={works} state={state} active={visible} />}
        </div>
        <div
          ref={titleRef}
          className="pointer-events-none absolute inset-x-0 bottom-[10vh] flex flex-col items-center gap-4 px-6 text-center will-change-transform"
          style={{ opacity: 0 }}
        >
          {title}
        </div>
        <div ref={cue} aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-14 w-px -translate-x-1/2 overflow-hidden bg-[var(--line)]">
          <div className="h-1/2 w-full animate-[cue_1.8s_ease-in-out_infinite] bg-[var(--ink)]" />
        </div>
      </div>
    </section>
  )
}
