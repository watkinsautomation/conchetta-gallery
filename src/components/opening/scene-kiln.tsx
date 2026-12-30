'use client'
/* eslint-disable react-hooks/immutability -- three.js objects, lights and shader uniforms are mutated every frame by design. */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, Sparkles, SpotLight, useTexture } from '@react-three/drei'
import { Suspense, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { smooth, type OpeningImage, type OpeningState } from './shared'

/**
 * Direction 3, "The lit room". A real 3D gallery. It opens in darkness with
 * the orange glow of a kiln, the light warms to white on one piece standing on
 * a black lacquer plinth, the camera walks in close enough to see the gloss,
 * circles it, then turns to the wall where the selected works hang under their
 * own lights. The photographs are shown as they are, lit in the scene.
 */

const posPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.35, 7.5),
  new THREE.Vector3(0, 0.32, 3.4),
  new THREE.Vector3(0.1, 0.32, 2.1),
  new THREE.Vector3(1.6, 0.4, 2.2),
  new THREE.Vector3(3.6, 0.35, 3.4),
  new THREE.Vector3(6.2, 0.3, 3.6),
])
const lookPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.2, 0),
  new THREE.Vector3(0, 0.2, 0),
  new THREE.Vector3(0, 0.22, 0),
  new THREE.Vector3(0.4, 0.3, 0),
  new THREE.Vector3(4.2, 0.35, -2.2),
  new THREE.Vector3(6.6, 0.35, -2.2),
])

/**
 * The photograph with its dark backdrop cut away, so the piece stands in the
 * room instead of a photo panel. Only for photos shot on a dark backdrop (the
 * corners are checked); any other photo hangs whole, like a framed print.
 */
function useCutout(tex: THREE.Texture) {
  return useMemo(() => {
    const img = tex.image as HTMLImageElement
    const w = 512
    const h = Math.round((w * img.height) / img.width)
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0, w, h)
    const d = ctx.getImageData(0, 0, w, h)
    const lumAt = (x: number, y: number) => {
      const i = (y * w + x) * 4
      return (0.2126 * d.data[i]! + 0.7152 * d.data[i + 1]! + 0.0722 * d.data[i + 2]!) / 255
    }
    const corners = [lumAt(2, 2), lumAt(w - 3, 2), lumAt(2, Math.floor(h * 0.85)), lumAt(w - 3, Math.floor(h * 0.85))]
    if (Math.max(...corners) > 0.12) return null
    for (let i = 0; i < d.data.length; i += 4) {
      const lum = (0.2126 * d.data[i]! + 0.7152 * d.data[i + 1]! + 0.0722 * d.data[i + 2]!) / 255
      const a = Math.min(1, Math.max(0, (lum - 0.09) / 0.05))
      d.data[i] = d.data[i + 1] = d.data[i + 2] = a * 255
      d.data[i + 3] = 255
    }
    // Keep the label text out: clear the bottom strip where the placeholder stamp sits.
    ctx.putImageData(d, 0, 0)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, h * 0.9, w, h * 0.1)
    return new THREE.CanvasTexture(c)
  }, [tex])
}

function Piece({ url, aspect, position, height, gloss = 1 }: { url: string; aspect: number; position: [number, number, number]; height: number; gloss?: number }) {
  const tex = useTexture(url)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const alpha = useCutout(tex)
  return (
    <mesh position={position} castShadow>
      <planeGeometry args={[height * aspect, height]} />
      <meshPhysicalMaterial map={tex} alphaMap={alpha ?? undefined} alphaTest={alpha ? 0.5 : 0} roughness={0.3} clearcoat={gloss} clearcoatRoughness={0.05} bumpMap={tex} bumpScale={0.25} side={THREE.DoubleSide} />
    </mesh>
  )
}

function WallLight({ x }: { x: number }) {
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(x, 0.45, -2.45)
    return o
  }, [x])
  return (
    <>
      <primitive object={target} />
      <spotLight position={[x, 3.2, -1.0]} target={target} angle={0.27} penumbra={0.75} intensity={65} distance={7} decay={1.5} color="#fff0da" />
    </>
  )
}

function Rig({ state, kiln }: { state: RefObject<OpeningState>; kiln: RefObject<THREE.SpotLight | null> }) {
  const { camera } = useThree()
  const p = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  const warm = useMemo(() => new THREE.Color('#ff6a24'), [])
  const white = useMemo(() => new THREE.Color('#fff1dc'), [])
  useFrame((s, delta) => {
    // Portrait screens: a wider lens, so the piece and the wall still fit.
    const cam = s.camera as THREE.PerspectiveCamera
    const fov = s.size.width / s.size.height < 1 ? 52 : 34
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    const st = state.current
    p.current += ((st?.p ?? 0) - p.current) * Math.min(1, delta * 4)
    const t = p.current
    const pos = posPath.getPoint(Math.min(0.999, t))
    pos.x += (st?.mx ?? 0) * 0.12
    pos.y += (st?.my ?? 0) * 0.06
    camera.position.copy(pos)
    lookPath.getPoint(Math.min(0.999, t), look)
    camera.lookAt(look)
    const k = kiln.current
    if (k) {
      k.intensity = 30 + 140 * smooth(0.02, 0.28, t)
      k.color.copy(warm).lerp(white, smooth(0.08, 0.32, t))
    }
  })
  return null
}

function Room({ featured, works, state }: { featured: OpeningImage; works: OpeningImage[]; state: RefObject<OpeningState> }) {
  const kiln = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, 0.2, 0)
    return o
  }, [])
  const fa = featured.width / featured.height
  return (
    <>
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 6, 16]} />
      <ambientLight intensity={0.08} />
      <primitive object={target} />
      <SpotLight
        ref={kiln}
        position={[0, 4.2, 1.2]}
        target={target}
        angle={0.36}
        penumbra={0.7}
        distance={9}
        attenuation={6}
        anglePower={4}
        opacity={0.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 2]} scale={[4, 1.2, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1, 1]} scale={[0.4, 4, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} position={[4, 1, 1]} scale={[0.4, 4, 1]} rotation-y={-Math.PI / 2} />
      </Environment>

      {/* The plinth and the piece. */}
      <mesh position={[0, -0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 1.5, 1.05]} />
        <meshPhysicalMaterial color="#0c0c0c" roughness={0.22} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <group rotation-x={-0.08}>
        <Piece url={featured.url} aspect={fa} position={[0, 0.3, 0]} height={1.05} />
      </group>
      <Sparkles count={60} scale={[1.6, 2.6, 1.6]} position={[0, 1.0, 0.6]} size={1.4} speed={0.25} opacity={0.5} color="#ffd9b0" />

      {/* The wall of selected works. */}
      <mesh position={[5, 1, -2.5]} receiveShadow>
        <planeGeometry args={[14, 6]} />
        <meshStandardMaterial color="#151311" roughness={0.95} />
      </mesh>
      {works.slice(0, 5).map((w, i) => {
        const x = 2.6 + i * 1.7
        return (
          <group key={w.url}>
            <Piece url={w.url} aspect={w.width / w.height} position={[x, 0.45, -2.45]} height={1.05} gloss={0.8} />
            <WallLight x={x} />
          </group>
        )
      })}

      <mesh rotation-x={-Math.PI / 2} position={[3, -1.5, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0e0d0c" roughness={0.35} metalness={0.3} />
      </mesh>
      <ContactShadows position={[0, -1.49, 0]} opacity={0.8} scale={6} blur={2.4} far={2} />
      <Rig state={state} kiln={kiln} />
    </>
  )
}

export default function KilnScene({ featured, works, state, active }: { featured: OpeningImage; works: OpeningImage[]; state: RefObject<OpeningState>; active: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} shadows dpr={[1, 1.5]} camera={{ position: [0, 0.35, 8.5], fov: 34 }} gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}>
      <Suspense fallback={null}>
        <Room featured={featured} works={works} state={state} />
      </Suspense>
    </Canvas>
  )
}
