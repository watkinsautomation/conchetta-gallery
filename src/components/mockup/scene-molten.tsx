'use client'
/* eslint-disable react-hooks/immutability -- three.js objects, lights and shader uniforms are mutated every frame by design. */

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { OpeningImage, OpeningState } from './shared'

/**
 * Direction 2, "Molten enamel". The whole screen is a slow, glossy pool of
 * molten enamel in cobalt, verdigris, copper and opal, lit by a light that
 * follows the pointer. As you scroll the flow cools and a glowing kiln door
 * opens in the middle, showing the piece. Everything is one fragment shader.
 */
const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uP;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform sampler2D uTex;
  uniform vec2 uTexSize;
  uniform float uHasTex;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 frag = vUv * uRes;
    vec2 p = (frag - 0.5 * uRes) / uRes.y;
    float cool = smoothstep(0.25, 0.85, uP);
    float t = uTime * 0.05 * (1.0 - 0.75 * cool);

    vec2 q = vec2(fbm(p * 1.5 + vec2(0.0, t)), fbm(p * 1.5 + vec2(5.2, -t)));
    vec2 r = vec2(fbm(p * 1.5 + 2.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 1.5 + 2.2 * q + vec2(8.3, 2.8) - t));
    float h = fbm(p * 1.5 + 2.6 * r);

    vec3 cobalt = vec3(0.02, 0.07, 0.26);
    vec3 verdigris = vec3(0.05, 0.42, 0.40);
    vec3 copper = vec3(0.72, 0.30, 0.11);
    vec3 opal = vec3(0.90, 0.86, 0.78);
    vec3 col = mix(cobalt, verdigris, smoothstep(0.28, 0.62, h));
    col = mix(col, copper, smoothstep(0.52, 0.82, r.x) * 0.9);
    col = mix(col, opal, smoothstep(0.74, 0.96, q.y) * 0.45);

    vec3 n = normalize(vec3(-dFdx(h) * uRes.y * 0.55, -dFdy(h) * uRes.y * 0.55, 1.0));
    vec3 L = normalize(vec3(uMouse - p, 0.9));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 90.0) * 1.6;
    float softbox = smoothstep(0.06, 0.0, abs(n.x * 0.9 + p.y * 0.12 - 0.22)) * 0.28;
    col = col * (0.28 + 0.8 * diff) + spec + softbox;
    col *= 1.0 - 0.55 * dot(p * 0.9, p * 0.9);
    col *= smoothstep(0.0, 0.08, uP + 0.02) * 0.9 + 0.1;

    float R = mix(0.0, 1.25, smoothstep(0.34, 0.96, uP));
    float dist = length(p * vec2(1.0, 1.08));
    float inside = smoothstep(R, R - 0.008, dist);

    vec3 room = vec3(0.071, 0.067, 0.063);
    vec3 piece = room;
    if (uHasTex > 0.5) {
      float ta = uTexSize.x / uTexSize.y;
      float scale = 0.78;
      vec2 tuv = vec2(p.x / (scale * ta), p.y / scale) + 0.5;
      tuv += n.xy * 0.03 * smoothstep(R - 0.2, R, dist);
      if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) piece = texture2D(uTex, tuv).rgb;
      piece *= 0.85 + 0.25 * smoothstep(0.9, 0.0, length(p - vec2(0.0, 0.35)));
    }
    float rim = smoothstep(0.045, 0.0, abs(dist - R)) * step(0.002, R) * (1.0 - smoothstep(0.85, 1.0, uP));
    vec3 glow = mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.85, 0.55), rim) * rim * 1.8;
    float halo = smoothstep(0.25, 0.0, abs(dist - R)) * step(0.002, R) * 0.35 * (1.0 - smoothstep(0.85, 1.0, uP));
    col = mix(col, piece, inside) + glow + vec3(1.0, 0.5, 0.2) * halo * (1.0 - inside);

    gl_FragColor = vec4(col, 1.0);
  }
`

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

function Pool({ image, state }: { image: OpeningImage; state: RefObject<OpeningState> }) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const { size, viewport } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uP: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.3, 0.3) },
      uTex: { value: null as THREE.Texture | null },
      uTexSize: { value: new THREE.Vector2(image.width, image.height) },
      uHasTex: { value: 0 },
    }),
    [image],
  )

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    const tex = loader.load(image.url, () => {
      uniforms.uHasTex.value = 1
    })
    tex.colorSpace = THREE.NoColorSpace // raw values: this shader writes display colour directly
    uniforms.uTex.value = tex
    return () => tex.dispose()
  }, [image, uniforms])

  useFrame((_, delta) => {
    const m = material.current
    if (!m) return
    const st = state.current
    const u = m.uniforms
    u.uTime!.value += delta
    u.uP!.value += ((st?.p ?? 0) - u.uP!.value) * Math.min(1, delta * 5)
    ;(u.uRes!.value as THREE.Vector2).set(size.width * viewport.dpr, size.height * viewport.dpr)
    const aspect = size.width / size.height
    ;(u.uMouse!.value as THREE.Vector2).lerp(new THREE.Vector2((st?.mx ?? 0.3) * 0.5 * aspect, (st?.my ?? 0.3) * 0.5), Math.min(1, delta * 3))
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  )
}

export default function MoltenScene({ image, state, active }: { image: OpeningImage; state: RefObject<OpeningState>; active: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}>
      <Pool image={image} state={state} />
    </Canvas>
  )
}
