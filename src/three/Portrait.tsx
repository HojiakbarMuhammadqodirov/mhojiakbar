import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { shouldRender3D } from './webgl'

/**
 * A point cloud sampled from a grayscale portrait mask.
 *
 * The mask is luminance-keyed: bright pixels become particles, dark ones are
 * skipped. Points fly in from a scattered cloud on first view and scatter away
 * from the cursor, so the likeness is suggested rather than stated — which is
 * the intent: the person is present, but the page isn't a headshot.
 */

type Sampled = {
  targets: Float32Array
  scatter: Float32Array
  lum: Float32Array
  count: number
  aspect: number
}

const SAMPLE_W = 190
const LUM_CUTOFF = 0.30

function sample(img: HTMLImageElement): Sampled {
  const w = SAMPLE_W
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w)

  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data

  const targets: number[] = []
  const scatter: number[] = []
  const lum: number[] = []

  const aspect = w / h
  const planeH = 2.6
  const planeW = planeH * aspect

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255
      if (l < LUM_CUTOFF) continue
      // Thin the darker regions so the bright structure of the face carries the detail.
      if (l < 0.62 && Math.random() > l * 1.25) continue

      const px = (x / (w - 1) - 0.5) * planeW
      const py = -(y / (h - 1) - 0.5) * planeH
      // Brighter pixels sit slightly forward, giving the cloud relief.
      const pz = (l - 0.5) * 0.30 + (Math.random() - 0.5) * 0.05

      targets.push(px, py, pz)

      const a = Math.random() * Math.PI * 2
      const r = 2.4 + Math.random() * 3.6
      scatter.push(Math.cos(a) * r, Math.sin(a) * r * 0.7, (Math.random() - 0.5) * 3.4)

      lum.push(l)
    }
  }

  return {
    targets: new Float32Array(targets),
    scatter: new Float32Array(scatter),
    lum: new Float32Array(lum),
    count: lum.length,
    aspect,
  }
}

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec2  uMouse;
  uniform float uScale;
  uniform float uSize;
  attribute vec3  aScatter;
  attribute float aLum;
  varying float vLum;
  varying float vPush;

  void main() {
    vLum = aLum;

    // Ease each point in on its own schedule, keyed off brightness so the
    // face resolves before the shoulders do.
    float stagger = clamp(uReveal * 1.45 - (1.0 - aLum) * 0.42, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - stagger, 3.0);
    vec3 p = mix(aScatter, position, e);

    // Cursor repulsion. Kept tight — a wide radius scoops the face out
    // entirely instead of rippling the surface.
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float push = smoothstep(0.38, 0.0, dist) * 0.17 * e;
    p.xy += normalize(d + 0.0001) * push;
    p.z  += push * 0.30;
    vPush = push;

    // A slow drift so the cloud never looks frozen.
    p.x += sin(uTime * 0.55 + position.y * 3.1) * 0.006;
    p.y += cos(uTime * 0.48 + position.x * 2.7) * 0.006;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.0, uSize * uScale * (0.42 + aLum * 0.85) * e / -mv.z);
  }
`

const frag = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying float vLum;
  varying float vPush;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = dot(d, d);
    if (r > 0.25) discard;
    float alpha = smoothstep(0.25, 0.02, r);

    vec3 cool = vec3(0.72, 0.76, 0.82);
    vec3 warm = vec3(0.96, 0.86, 0.74);
    vec3 col  = mix(cool, warm, vLum * 0.85);

    // Displaced points glow clay, so the cursor leaves a warm wake.
    col = mix(col, vec3(1.0, 0.68, 0.38), clamp(vPush * 2.6, 0.0, 1.0));

    gl_FragColor = vec4(col, alpha * uOpacity * (0.30 + vLum * 0.78));
  }
`

function Cloud({
  src,
  onFail,
  hovering,
}: {
  src: string
  onFail: () => void
  hovering: React.MutableRefObject<boolean>
}) {
  const [data, setData] = useState<Sampled | null>(null)
  const mat = useRef<THREE.ShaderMaterial>(null)
  const reveal = useRef(0)
  const mouse = useRef(new THREE.Vector2(99, 99))
  const size = useThree((s) => s.size)
  const gl = useThree((s) => s.gl)

  // `onFail` arrives as a fresh arrow on every parent render, and the parent
  // re-renders each time its IntersectionObserver toggles. Held in a ref it can
  // stay out of the effect's dependencies below without ever going stale.
  const failRef = useRef(onFail)
  useEffect(() => {
    failRef.current = onFail
  })

  // Sampling walks ~47,000 pixels, allocates three Float32Arrays and re-uploads
  // all of them to the GPU, so it must happen exactly once per mounted Cloud —
  // hence `src` alone as the dependency.
  useEffect(() => {
    let alive = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!alive) return
      try {
        setData(sample(img))
      } catch {
        failRef.current()
      }
    }
    img.onerror = () => {
      if (alive) failRef.current()
    }
    img.src = src
    return () => {
      alive = false
    }
  }, [src])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uScale: { value: 400 },
      uSize: { value: 0.030 },
      uOpacity: { value: 1 },
    }),
    [],
  )

  useEffect(() => {
    if (mat.current) mat.current.uniforms.uScale.value = size.height * gl.getPixelRatio() * 0.5
  }, [size.height, gl, data])

  useFrame((state, dt) => {
    if (!mat.current) return
    reveal.current = Math.min(1, reveal.current + dt * 0.5)
    mat.current.uniforms.uTime.value += dt
    mat.current.uniforms.uReveal.value = reveal.current

    // Pointer in world units on the z=0 plane. R3F holds the last position
    // after the cursor leaves, so park it far away instead of leaving a
    // permanent dent in the portrait.
    if (!hovering.current) {
      mouse.current.set(99, 99)
    } else {
      const fov = (state.camera as THREE.PerspectiveCamera).fov * (Math.PI / 180)
      const dz = state.camera.position.z
      const hh = Math.tan(fov / 2) * dz
      const hw = hh * (size.width / size.height)
      mouse.current.set(state.pointer.x * hw, state.pointer.y * hh)
    }
    ;(mat.current.uniforms.uMouse.value as THREE.Vector2).lerp(mouse.current, Math.min(1, dt * 6))
  })

  if (!data) return null

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.targets, 3]} />
        <bufferAttribute attach="attributes-aScatter" args={[data.scatter, 3]} />
        <bufferAttribute attach="attributes-aLum" args={[data.lum, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function PortraitCloud({ className = '' }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const hovering = useRef(false)
  const [ready, setReady] = useState<boolean | null>(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    setReady(shouldRender3D())
  }, [])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // No WebGL, reduced motion, or a missing mask: show the photograph plainly.
  if (ready === false || failed) {
    return (
      <div ref={wrap} className={className}>
        <img
          src="./portrait.webp"
          alt="Hojiakbar Muhammadkodirov"
          className="h-full w-full object-cover opacity-90 grayscale-[0.35]"
          loading="lazy"
          decoding="async"
        />
      </div>
    )
  }

  return (
    <div
      ref={wrap}
      className={className}
      onPointerEnter={() => { hovering.current = true }}
      onPointerLeave={() => { hovering.current = false }}
    >
      {ready && (
        <Canvas
          aria-hidden
          frameloop={active ? 'always' : 'never'}
          dpr={[1, 1.7]}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', depth: false }}
          camera={{ position: [0, 0, 3.4], fov: 42 }}
          style={{ background: 'transparent' }}
        >
          <Cloud src="./portrait-mask.png" onFail={() => setFailed(true)} hovering={hovering} />
        </Canvas>
      )}
    </div>
  )
}
