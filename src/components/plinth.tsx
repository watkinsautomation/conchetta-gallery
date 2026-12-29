'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { LightPreset, PlinthPreset } from './plinth-scene'

// 3D code loads only after first paint, and only on pages that show a plinth.
const PlinthScene = dynamic(() => import('./plinth-scene'), { ssr: false })

const cssPlinth: Record<PlinthPreset, string> = {
  stone: '#d8d2c8',
  oak: '#9b6a3f',
  black: '#141414',
}

/**
 * A 3D plinth with a DOM hit target that follows it, so the editor can click
 * the plinth and open its "Plinth style" field. Falls back to a drawn plinth
 * if WebGL is unavailable; the hit target stays either way.
 */
export function Plinth({
  plinth,
  lighting,
  attr,
  description,
}: {
  plinth: PlinthPreset
  lighting: LightPreset
  attr?: string
  description?: string | null
}) {
  const target = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [fallback, setFallback] = useState(false)
  const onFallback = useCallback(() => setFallback(true), [])

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const show3d = ready && !fallback
  return (
    <div className="relative aspect-[4/3] w-full" role="img" aria-label={description ?? undefined}>
      {show3d ? (
        <PlinthScene plinth={plinth} lighting={lighting} target={target} onFallback={onFallback} />
      ) : (
        <div
          className="absolute bottom-[12%] left-1/2 h-[55%] w-[30%] -translate-x-1/2 rounded-sm shadow-xl"
          style={{ background: cssPlinth[plinth] }}
        />
      )}
      <div
        ref={target}
        data-sanity={attr}
        data-hit-target="plinth"
        className={show3d ? 'absolute top-0 left-0' : 'absolute bottom-[12%] left-1/2 h-[55%] w-[30%] -translate-x-1/2'}
      />
    </div>
  )
}
