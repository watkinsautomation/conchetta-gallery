'use client'
/* eslint-disable react-hooks/immutability -- three.js objects, textures and shader uniforms are mutated every frame by design. */

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import type { OpeningImage, OpeningState } from './shared'

/**
 * Direction 1, "Enamel powder". Enamel starts as coloured glass powder.
 * Thousands of grains, each taking its colour from a pixel of the piece's
 * photograph, drift in the dark and settle into the piece as you scroll, a
 * light sweeps across the fused surface, then the grains blow past the camera
 * into the next room.
 */
const vertex = /* glsl */ `
  uniform float uP;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSize;
  attribute vec3 aStart;
  attribute vec3 aColor;
  attribute float aRand;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;

  vec3 rotY(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }

  void main() {
    float a = smoothstep(0.02 + aRand * 0.18, 0.46 + aRand * 0.14, uP);
    float e = 1.0 - pow(1.0 - a, 3.0);
    float d = smoothstep(0.74, 1.0, uP);

    vec3 cloud = rotY(aStart, uTime * (0.05 + aRand * 0.08) + (1.0 - e) * aRand * 5.0);
    cloud += 0.18 * vec3(sin(uTime * 0.6 + aRand * 40.0), cos(uTime * 0.5 + aRand * 31.0), sin(uTime * 0.4 + aRand * 17.0));
    vec3 pos = mix(cloud, position, e);

    vec2 dm = pos.xy - uMouse;
    float r = length(dm);
    pos.xy += normalize(dm + 1e-5) * 0.035 * smoothstep(0.16, 0.0, r) * e * (1.0 - d);

    pos += d * vec3(aStart.xy * (1.0 + aRand), 3.0 + aRand * 3.0);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (1.0 + (1.0 - e) * 0.8 + d * 2.0) / -mv.z;

    float sweep = mix(-2.2, 2.2, fract(uTime * 0.09));
    vSpark = smoothstep(0.22, 0.0, abs(pos.x - sweep + pos.y * 0.45)) * e * (1.0 - d);
    vColor = mix(aColor * 1.25 + 0.08, aColor, e);
    vAlpha = (0.35 + 0.65 * e) * (1.0 - d * 0.9);
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpark;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, r);
    vec3 col = vColor + vec3(1.0, 0.93, 0.85) * vSpark * 0.6;
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`

type Grains = {
  positions: Float32Array
  starts: Float32Array
  colors: Float32Array
  rands: Float32Array
  count: number
}

function sample(img: HTMLImageElement, aspect: number): Grains {
  const w = 230
  const h = Math.round(w / aspect)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const pos: number[] = []
  const col: number[] = []
  const height = 2.4
  const width = height * aspect
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const r = data[i]! / 255,
        g = data[i + 1]! / 255,
        b = data[i + 2]! / 255
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
      if (lum < 0.11) continue
      // Feather the edges, so a photo with a full background dissolves into the dark
      // instead of ending in a hard rectangle.
      const edge = Math.min(x / w, 1 - x / w, y / h, 1 - y / h) / 0.14
      if (edge < 1 && Math.random() > edge * edge) continue
      pos.push((x / w - 0.5) * width + (Math.random() - 0.5) * 0.006, (0.5 - y / h) * height + (Math.random() - 0.5) * 0.006, (Math.random() - 0.5) * 0.02)
      col.push(r, g, b)
    }
  }
  const count = pos.length / 3
  const starts = new Float32Array(count * 3)
  const rands = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const rr = 1.4 + Math.random() * 2.6
    const th = Math.random() * Math.PI * 2
    const ph = Math.acos(2 * Math.random() - 1)
    starts[i * 3] = rr * Math.sin(ph) * Math.cos(th)
    starts[i * 3 + 1] = rr * Math.cos(ph) * 0.7
    starts[i * 3 + 2] = rr * Math.sin(ph) * Math.sin(th) - 0.5
    rands[i] = Math.random()
  }
  return {
    positions: new Float32Array(pos),
    starts,
    colors: new Float32Array(col),
    rands,
    count,
  }
}

function Powder({ image, state }: { image: OpeningImage; state: RefObject<OpeningState> }) {
  const [grains, setGrains] = useState<Grains | null>(null)
  const material = useRef<THREE.ShaderMaterial>(null)
  const dpr = useThree((s) => s.viewport.dpr)
  const uniforms = useMemo(
    () => ({
      uP: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uSize: { value: 10 },
    }),
    [],
  )

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => setGrains(sample(img, image.width / image.height))
    img.src = image.url
  }, [image])

  useFrame((s, delta) => {
    // Portrait screens: step back so the whole piece fits the width.
    const aspect = s.size.width / s.size.height
    s.camera.position.z = aspect < 1 ? 3.4 + (1 - aspect) * 4.2 : 3.4
    const m = material.current
    if (!m) return
    const st = state.current
    m.uniforms.uTime!.value += delta
    m.uniforms.uP!.value += ((st?.p ?? 0) - m.uniforms.uP!.value) * Math.min(1, delta * 6)
    ;(m.uniforms.uMouse!.value as THREE.Vector2).lerp(new THREE.Vector2((st?.mx ?? 0) * 1.6, (st?.my ?? 0) * 1.1), Math.min(1, delta * 4))
    m.uniforms.uSize!.value = 10 * dpr * (s.size.width < 700 ? 0.8 : 1)
  })

  if (!grains) return null
  return (
    <>
      <Fused image={image} state={state} />
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[grains.positions, 3]} />
          <bufferAttribute attach="attributes-aStart" args={[grains.starts, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[grains.colors, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[grains.rands, 1]} />
        </bufferGeometry>
        <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
      </points>
    </>
  )
}

/** Once the grains have settled, the photograph itself fades up underneath: the powder has fused. */
/** A soft-edged white rectangle: the fused photo fades out toward its borders. */
function featherMask() {
  const n = 256
  const c = document.createElement('canvas')
  c.width = c.height = n
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, n, n)
  ctx.filter = `blur(${n * 0.06}px)`
  ctx.fillStyle = '#fff'
  ctx.fillRect(n * 0.1, n * 0.1, n * 0.8, n * 0.8)
  return new THREE.CanvasTexture(c)
}

function Fused({ image, state }: { image: OpeningImage; state: RefObject<OpeningState> }) {
  const tex = useLoader(THREE.TextureLoader, image.url)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const shown = useRef(0)
  const feather = useMemo(() => featherMask(), [])
  useFrame((_, delta) => {
    const p = state.current?.p ?? 0
    const target = Math.min(1, Math.max(0, (p - 0.5) / 0.12)) * (1 - Math.min(1, Math.max(0, (p - 0.72) / 0.08)))
    shown.current += (target - shown.current) * Math.min(1, delta * 6)
    if (mat.current) mat.current.opacity = shown.current
  })
  const h = 2.4
  return (
    <mesh position={[0, 0, -0.02]}>
      <planeGeometry args={[h * (image.width / image.height), h]} />
      <meshBasicMaterial ref={mat} map={tex} alphaMap={feather} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export default function FritScene({ image, state, active }: { image: OpeningImage; state: RefObject<OpeningState>; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 3.4], fov: 42 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      }}
    >
      <Suspense fallback={null}>
        <Powder image={image} state={state} />
      </Suspense>
    </Canvas>
  )
}
