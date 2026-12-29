'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useMotion } from '../motion'
import { smooth, type OpeningImage, type OpeningState } from './shared'

// Three.js code loads after first paint, and only for the direction shown.
const FritScene = dynamic(() => import('./scene-frit'), { ssr: false })
const MoltenScene = dynamic(() => import('./scene-molten'), { ssr: false })
const KilnScene = dynamic(() => import('./scene-kiln'), { ssr: false })

export type Direction = 'frit' | 'molten' | 'kiln'

// Mockup-only labels for comparing directions. Not part of the site; listed in
// the editability allowlist and removed once a direction is chosen.
const directions: { id: Direction; label: string }[] = [
  { id: 'frit', label: '1 · Enamel powder' },
  { id: 'molten', label: '2 · Molten enamel' },
  { id: 'kiln', label: '3 · The lit room' },
]

const noSubscribe = () => () => {}

let webglCache: boolean | undefined
function webglAvailable() {
  if (webglCache !== undefined) return webglCache
  webglCache = detectWebgl()
  return webglCache
}

function detectWebgl() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Title timing per direction: when the name fades in and out. */
const titleTiming: Record<Direction, [number, number, number, number]> = {
  frit: [0.3, 0.46, 0.66, 0.78],
  molten: [0.0, 0.08, 0.3, 0.42],
  kiln: [0.12, 0.26, 0.42, 0.52],
}

export function OpeningMockup({
  direction,
  siteName,
  positioning,
  kicker,
  featured,
  works,
  forceMotion = false,
}: {
  forceMotion?: boolean
  direction: Direction
  siteName?: string | null
  positioning?: string | null
  kicker?: string | null
  featured: OpeningImage | null
  works: OpeningImage[]
}) {
  const motion = useMotion()
  // ?motion=on lets a reviewer see the moving version even with reduced motion set.
  const moving = motion.moving || (forceMotion && !motion.editing)
  const gl = useSyncExternalStore(noSubscribe, webglAvailable, () => null)
  const [visible, setVisible] = useState(true)
  const track = useRef<HTMLElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLDivElement>(null)
  const state = useRef<OpeningState>({ p: 0, mx: 0, my: 0 })

  useEffect(() => {
    const el = track.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { rootMargin: '200px' })
    io.observe(el)
    let raf = 0
    const [a, b, c, d] = titleTiming[direction]
    const tick = () => {
      const r = el.getBoundingClientRect()
      const span = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / span))
      state.current.p = p
      const o = smooth(a, b, p) * (1 - smooth(c, d, p))
      if (title.current) {
        title.current.style.opacity = String(direction === 'molten' ? Math.max(o, p < 0.02 ? 1 : 0) : o)
        title.current.style.transform = `translate3d(0, ${(1 - smooth(a, b, p)) * 24 - smooth(c, d, p) * 40}px, 0)`
        title.current.style.letterSpacing = `${-0.015 + (1 - smooth(a, b, p)) * 0.12}em`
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
  }, [direction])

  const switcher = (
    <nav aria-label="Mockup directions" data-mockup className="fixed top-20 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full border border-[var(--line)] bg-[var(--wall)]/80 p-1 backdrop-blur">
      {directions.map((d) => (
        <Link
          key={d.id}
          href={`/mockup/opening?d=${d.id}${forceMotion ? '&motion=on' : ''}`}
          scroll
          aria-current={d.id === direction ? 'page' : undefined}
          className={`label rounded-full px-3 py-2 whitespace-nowrap transition-colors md:px-4 ${d.id === direction ? 'bg-[var(--ink)] text-[var(--wall)]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`}
        >
          {d.label}
        </Link>
      ))}
    </nav>
  )

  // Reduced motion, or no WebGL: a designed still opening, no camera travel.
  if (!moving || gl === false || !featured) {
    return (
      <>
        {switcher}
        <section className="relative flex min-h-[100svh] flex-col items-center justify-center gap-8 px-6 py-24 text-center">
          <p data-mockup className="label text-[var(--ink-soft)]">
            {gl === false ? 'Mockup note: still version, this browser has no WebGL' : 'Mockup note: still version, reduced motion is on. Add ?motion=on to the address to see it move.'}
          </p>
          {featured && (
            // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN image, sized by the CDN.
            <img src={featured.url} alt="" className="max-h-[52svh] w-auto" />
          )}
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,7vw,7rem)] leading-none font-light">{siteName}</h1>
          {positioning && <p className="font-[family-name:var(--font-display)] text-xl text-[var(--ink-soft)] italic">{positioning}</p>}
        </section>
      </>
    )
  }

  return (
    <>
      {switcher}
      <section ref={track} className="relative h-[420vh]" data-opening={direction}>
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          <div className="absolute inset-0">
            {gl && direction === 'frit' && <FritScene image={featured} state={state} active={visible} />}
            {gl && direction === 'molten' && <MoltenScene image={featured} state={state} active={visible} />}
            {gl && direction === 'kiln' && <KilnScene featured={featured} works={works} state={state} active={visible} />}
          </div>
          <div ref={title} className="pointer-events-none absolute inset-x-0 bottom-[12vh] flex flex-col items-center gap-4 px-6 text-center will-change-transform" style={{ opacity: 0 }}>
            {kicker && <p className="label text-[var(--ink-soft)]">{kicker}</p>}
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,8vw,8.5rem)] leading-[0.9] font-light text-[var(--ink)] [text-shadow:0_2px_30px_rgba(0,0,0,0.6)]">{siteName}</h1>
            {positioning && <p className="font-[family-name:var(--font-display)] text-xl text-[var(--ink-soft)] italic md:text-2xl">{positioning}</p>}
          </div>
          <div ref={cue} aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 h-14 w-px -translate-x-1/2 overflow-hidden bg-[var(--line)]">
            <div className="h-1/2 w-full animate-[cue_1.8s_ease-in-out_infinite] bg-[var(--ink)]" />
          </div>
        </div>
      </section>
    </>
  )
}
