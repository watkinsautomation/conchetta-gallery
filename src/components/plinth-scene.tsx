'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { useMotion } from './motion'

export type PlinthPreset = 'stone' | 'oak' | 'black'
export type LightPreset = 'gallery' | 'evening' | 'spotlight'

const materials: Record<PlinthPreset, { color: string; roughness: number; clearcoat: number }> = {
  stone: { color: '#d8d2c8', roughness: 0.85, clearcoat: 0 },
  oak: { color: '#9b6a3f', roughness: 0.6, clearcoat: 0.2 },
  black: { color: '#141414', roughness: 0.25, clearcoat: 1 },
}

const lights: Record<LightPreset, { key: number; fill: number; color: string }> = {
  gallery: { key: 2.2, fill: 0.9, color: '#ffffff' },
  evening: { key: 1.6, fill: 0.5, color: '#ffd9a8' },
  spotlight: { key: 3.2, fill: 0.2, color: '#fff3e0' },
}

/**
 * Projects the plinth's bounding box to screen space every frame and moves the
 * DOM hit target to cover it, so Sanity's overlay can find the 3D object.
 * Writes styles directly: no React render per frame.
 */
function HitTargetTracker({ mesh, target }: { mesh: RefObject<THREE.Mesh | null>; target: RefObject<HTMLElement | null> }) {
  const { camera, size } = useThree()
  const box = useMemo(() => new THREE.Box3(), [])
  const corner = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const m = mesh.current
    const el = target.current
    if (!m || !el) return
    box.setFromObject(m)
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      corner.project(camera)
      const x = ((corner.x + 1) / 2) * size.width
      const y = ((1 - corner.y) / 2) * size.height
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    }
    // eslint-disable-next-line react-hooks/immutability -- per-frame DOM write is the point: no React render per frame.
    el.style.transform = `translate(${minX}px, ${minY}px)`
    el.style.width = `${Math.max(0, maxX - minX)}px`
    el.style.height = `${Math.max(0, maxY - minY)}px`
  })
  return null
}

function Plinth({ preset, mesh }: { preset: PlinthPreset; mesh: RefObject<THREE.Mesh | null> }) {
  const { moving } = useMotion()
  const invalidate = useThree((s) => s.invalidate)
  const m = materials[preset]
  useEffect(() => invalidate(), [preset, invalidate])
  useFrame((_, delta) => {
    // eslint-disable-next-line react-hooks/immutability -- three.js objects are mutated each frame by design.
    if (moving && mesh.current) mesh.current.rotation.y += delta * 0.25
  })
  return (
    <mesh ref={mesh} position={[0, -0.35, 0]} rotation={[0, Math.PI / 6, 0]} castShadow receiveShadow>
      <boxGeometry args={[1, 1.3, 1]} />
      <meshPhysicalMaterial color={m.color} roughness={m.roughness} clearcoat={m.clearcoat} clearcoatRoughness={0.15} />
    </mesh>
  )
}

export default function PlinthScene({
  plinth,
  lighting,
  target,
  onFallback,
}: {
  plinth: PlinthPreset
  lighting: LightPreset
  target: RefObject<HTMLElement | null>
  onFallback: () => void
}) {
  const mesh = useRef<THREE.Mesh>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const { moving } = useMotion()
  const [visible, setVisible] = useState(true)
  const l = lights[lighting]

  // Stop drawing when the plinth is off screen or the tab is hidden.
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)))
    io.observe(el)
    const onVis = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        aria-hidden="true"
        frameloop={!visible ? 'never' : moving ? 'always' : 'demand'}
        dpr={[1, 2]}
        shadows
        camera={{ position: [2.2, 1.4, 3.2], fov: 32 }}
        onCreated={({ camera }) => camera.lookAt(0, -0.2, 0)}
        fallback={<FallbackSignal onFallback={onFallback} />}
      >
        <ambientLight intensity={l.fill} />
        <directionalLight position={[3, 5, 2]} intensity={l.key} color={l.color} castShadow />
        <directionalLight position={[-4, 2, -2]} intensity={l.fill * 0.6} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <shadowMaterial opacity={0.18} />
        </mesh>
        <Plinth preset={plinth} mesh={mesh} />
        <HitTargetTracker mesh={mesh} target={target} />
      </Canvas>
    </div>
  )
}

function FallbackSignal({ onFallback }: { onFallback: () => void }) {
  useEffect(() => onFallback(), [onFallback])
  return null
}
