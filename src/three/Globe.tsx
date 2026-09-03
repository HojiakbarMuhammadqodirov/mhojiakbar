import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { buildLandPoints, toVec3, type LandPoints } from './land'
import { offers, origin } from '../data/credentials'

const CLAY = new THREE.Color('#E5A063')
const WATER = new THREE.Color('#63D3DE')
const DEEP = new THREE.Color('#1B4E5C')

/** World-space dot diameter at the reference framing distance. */
const DOT_SIZE = 0.043

/* ------------------------------------------------------------------ dots */

const dotVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uScale;
  uniform float uReveal;
  attribute float aSeed;
  varying float aSeedV;
  varying float vFacing;
  varying float vReveal;

  void main() {
    aSeedV = aSeed;

    // Points rise out of the core as the globe assembles on load.
    float appear = smoothstep(aSeed * 0.55, aSeed * 0.55 + 0.45, uReveal);
    vReveal = appear;
    vec3 p = position * mix(0.55, 1.0, appear);

    vec4 world = modelMatrix * vec4(p, 1.0);
    vec3 worldNormal = normalize((modelMatrix * vec4(position, 0.0)).xyz);
    vec3 toCam = normalize(cameraPosition - world.xyz);
    vFacing = dot(worldNormal, toCam);

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    // Gentle asynchronous breathing keeps the surface alive without motion sickness.
    float twinkle = 0.82 + 0.18 * sin(uTime * 0.9 + aSeed * 43.0);
    // uSize is a world-space diameter; uScale converts it to drawing-buffer
    // pixels the same way three.js' own size attenuation does.
    gl_PointSize = max(1.0, uSize * uScale * twinkle * appear / -mv.z);
  }
`

const dotFrag = /* glsl */ `
  precision highp float;
  uniform vec3 uFront;
  uniform vec3 uBack;
  uniform float uOpacity;
  varying float aSeedV;
  varying float vFacing;
  varying float vReveal;

  void main() {
    // Round, softly-edged dot instead of the default square.
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = dot(d, d);
    if (r > 0.25) discard;
    float alpha = smoothstep(0.25, 0.085, r);

    // Points on the far side stay visible but recede, which reads as depth.
    float facing = smoothstep(-0.30, 0.62, vFacing);
    vec3 col = mix(uBack, uFront, facing);

    // A scattered few carry the warm accent — enough to feel deliberate.
    col = mix(col, vec3(0.90, 0.63, 0.39), step(0.972, aSeedV) * facing * 0.85);

    gl_FragColor = vec4(col, alpha * uOpacity * mix(0.055, 1.0, facing) * vReveal);
  }
`

function LandDots({ reveal }: { reveal: React.MutableRefObject<number> }) {
  const [pts, setPts] = useState<LandPoints | null>(null)
  const mat = useRef<THREE.ShaderMaterial>(null)
  const size = useThree((s) => s.size)
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    let alive = true
    // Fewer candidates on small screens: the dots would be sub-pixel anyway.
    const samples = window.innerWidth < 820 ? 34000 : 92000
    buildLandPoints(samples).then((p) => alive && setPts(p))
    return () => { alive = false }
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: DOT_SIZE },
      uScale: { value: 400 },
      uReveal: { value: 0 },
      uOpacity: { value: 1 },
      uFront: { value: new THREE.Color('#B9C6D2') },
      uBack: { value: DEEP },
    }),
    [],
  )

  useFrame((state, dt) => {
    if (!mat.current) return
    const u = mat.current.uniforms
    u.uTime.value += dt
    u.uReveal.value = reveal.current
    u.uScale.value = size.height * gl.getPixelRatio() * 0.5
    // Compensate for the framing distance, so a dot is the same number of
    // pixels on a phone as it is on a desktop.
    u.uSize.value = DOT_SIZE * (state.camera.position.z / REF_DISTANCE)
  })

  if (!pts) return null

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pts.positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[pts.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={dotVert}
        fragmentShader={dotFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ------------------------------------------------------------------ arcs */

function greatCircle(a: THREE.Vector3, b: THREE.Vector3, segments = 72) {
  const angle = a.angleTo(b)
  // Longer hops arc higher, so the eight routes don't collapse into each other.
  const lift = 0.09 + angle * 0.115
  const out: THREE.Vector3[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = new THREE.Vector3().copy(a).lerp(b, t)
    // Spherical interpolation, then push outward on a sine profile.
    if (p.lengthSq() > 1e-8) p.normalize()
    p.multiplyScalar(1 + Math.sin(Math.PI * t) * lift)
    out.push(p)
  }
  return out
}

const arcVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const arcFrag = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uPhase;
  uniform float uSpeed;
  uniform vec3 uColor;
  uniform float uReveal;
  varying vec2 vUv;

  void main() {
    float t = vUv.x;

    // The arc draws itself in, then a packet keeps running along it.
    float drawn = smoothstep(0.0, 0.85, uReveal);
    if (t > drawn) discard;

    float head = fract(uTime * uSpeed + uPhase);
    float d = abs(t - head);
    d = min(d, 1.0 - d);
    float packet = smoothstep(0.085, 0.0, d);

    // Fade both ends so the line doesn't terminate abruptly at the surface.
    float ends = smoothstep(0.0, 0.09, t) * smoothstep(1.0, 0.91, t);

    float base = 0.20 * ends;
    vec3 col = uColor * (base + packet * 1.5);
    gl_FragColor = vec4(col, (base + packet * 0.92) * ends * uReveal);
  }
`

function Arc({
  from,
  to,
  phase,
  color,
  reveal,
}: {
  from: THREE.Vector3
  to: THREE.Vector3
  phase: number
  color: THREE.Color
  reveal: React.MutableRefObject<number>
}) {
  const mat = useRef<THREE.ShaderMaterial>(null)

  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(greatCircle(from, to))
    return new THREE.TubeGeometry(curve, 96, 0.0038, 6, false)
  }, [from, to])

  useEffect(() => () => geo.dispose(), [geo])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: phase },
      uSpeed: { value: 0.16 + phase * 0.06 },
      uColor: { value: color },
      uReveal: { value: 0 },
    }),
    [phase, color],
  )

  useFrame((_, dt) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value += dt
    mat.current.uniforms.uReveal.value = reveal.current
  })

  return (
    <mesh geometry={geo}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={arcVert}
        fragmentShader={arcFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* --------------------------------------------------------------- markers */

function Marker({
  at,
  color,
  size = 0.02,
  reveal,
  phase = 0,
}: {
  at: THREE.Vector3
  color: THREE.Color
  size?: number
  reveal: React.MutableRefObject<number>
  phase?: number
}) {
  const group = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const dot = useRef<THREE.Mesh>(null)
  const { camera } = useThree()

  useFrame((state) => {
    if (!group.current || !ring.current) return
    group.current.lookAt(camera.position)
    const t = state.clock.elapsedTime * 0.7 + phase * 6.0
    const beat = (t % 2.4) / 2.4
    const s = 1 + beat * 2.6
    ring.current.scale.setScalar(s)
    const m = ring.current.material as THREE.MeshBasicMaterial
    m.opacity = (1 - beat) * 0.55 * reveal.current
    if (dot.current) dot.current.visible = reveal.current > 0.55
  })

  return (
    <group ref={group} position={at.clone().multiplyScalar(1.006)}>
      <mesh ref={dot}>
        <circleGeometry args={[size * 0.42, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[size * 0.62, size * 0.82, 28]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------ atmosphere */

const atmoVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

const atmoFrag = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    // Rim light: strongest where the surface turns away from the camera.
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(-vPos))), 4.4);
    gl_FragColor = vec4(uColor, fres * uIntensity);
  }
`

function Atmosphere({ reveal }: { reveal: React.MutableRefObject<number> }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color('#4E93A8') }, uIntensity: { value: 0 } }),
    [],
  )
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uIntensity.value = 0.42 * reveal.current
  })
  return (
    <mesh scale={1.055}>
      <sphereGeometry args={[1, 48, 48]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={atmoVert}
        fragmentShader={atmoFrag}
        transparent
        side={THREE.BackSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* ------------------------------------------------------------- framing */

/** The distance the globe is framed from on a wide desktop viewport. */
const REF_DISTANCE = 6.4

/**
 * Pulls the camera back on narrow viewports. A fixed distance frames the globe
 * for a landscape window and then crops it in half on a portrait phone, because
 * the vertical field of view says nothing about how wide the frame is.
 */
function Framing() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)

  useEffect(() => {
    const aspect = Math.max(0.28, size.width / size.height)
    // Enough height for the arcs, and enough width for the sphere plus margin.
    const visibleHeight = Math.max(3.4, 2.45 / aspect)
    const vFov = (camera.fov * Math.PI) / 180
    camera.position.z = Math.min(15, visibleHeight / (2 * Math.tan(vFov / 2)))
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

/* --------------------------------------------------------------- the rig */

export function Globe({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const rig = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const reveal = useRef(0)

  const originVec = useMemo(() => new THREE.Vector3(...toVec3(origin.lat, origin.lon)), [])
  const targets = useMemo(
    () =>
      offers.map((o, i) => ({
        id: o.id,
        vec: new THREE.Vector3(...toVec3(o.lat, o.lon)),
        color: o.country === 'US' ? CLAY : WATER,
        phase: i / offers.length,
      })),
    [],
  )

  useFrame((state, dt) => {
    reveal.current = Math.min(1, reveal.current + dt * 0.42)

    if (spin.current) spin.current.rotation.y += dt * 0.034

    if (rig.current) {
      // Cursor parallax, eased — the globe leans toward the pointer rather than tracking it.
      const tx = pointer.current.y * 0.16
      const ty = pointer.current.x * 0.3
      rig.current.rotation.x += (tx - rig.current.rotation.x) * Math.min(1, dt * 2.4)
      rig.current.rotation.y += (ty - rig.current.rotation.y) * Math.min(1, dt * 2.4)
      const bob = Math.sin(state.clock.elapsedTime * 0.42) * 0.014
      rig.current.position.y = bob
    }
  })

  return (
    <group ref={rig}>
      <Framing />
      {/* Uzbekistan starts facing the camera, then the whole sphere rotates. */}
      <group ref={spin} rotation={[0.52, -2.78, 0.1]}>
        <LandDots reveal={reveal} />
        <Atmosphere reveal={reveal} />

        {targets.map((t) => (
          <Arc
            key={t.id}
            from={originVec}
            to={t.vec}
            phase={t.phase}
            color={t.color}
            reveal={reveal}
          />
        ))}

        <Marker at={originVec} color={CLAY} size={0.026} reveal={reveal} />
        {targets.map((t) => (
          <Marker key={t.id} at={t.vec} color={t.color} size={0.016} reveal={reveal} phase={t.phase} />
        ))}
      </group>
    </group>
  )
}
