import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Globe } from './Globe'

/**
 * The WebGL globe.
 *
 * Whether this scene should run at all is settled before the module is ever
 * fetched: `Globe3D` in `Lazy.tsx` checks `shouldRender3D()` and renders its
 * static `GlobeStandIn` instead. So there is no capability check and no local
 * fallback here — a second copy of the stand-in would only drift out of sync
 * with the real one, and gating the canvas behind another piece of state left a
 * one-frame hole right after Suspense swapped the stand-in away. The canvas
 * mounts immediately.
 */
export function GlobeStage() {
  const pointer = useRef({ x: 0, y: 0 })
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    // Stop rendering entirely once the hero has left the screen.
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.01,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        aria-hidden
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.8]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        camera={{ position: [0, 0.04, 6.9], fov: 30, near: 0.1, far: 30 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Globe pointer={pointer} />
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.62}
              luminanceThreshold={0.10}
              luminanceSmoothing={0.42}
              mipmapBlur
            />
            <Vignette offset={0.28} darkness={0.62} eskil={false} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}
