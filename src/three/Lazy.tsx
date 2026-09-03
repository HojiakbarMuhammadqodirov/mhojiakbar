import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { shouldRender3D } from './webgl'

/**
 * three.js is 176 KB gzipped. Nothing above the fold needs it, so both scenes
 * are code-split behind a capability check and an IntersectionObserver: the
 * page paints its type first, and the shader only loads on a machine that
 * asked for it and only when it is about to be looked at.
 */

const GlobeScene = lazy(() =>
  import('./GlobeStage').then((m) => ({ default: m.GlobeStage })),
)
const PortraitScene = lazy(() =>
  import('./Portrait').then((m) => ({ default: m.PortraitCloud })),
)

/** True once the element has been within `margin` of the viewport. */
function useNear(margin: string) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Measure once up front. A backgrounded tab doesn't run rAF, so its
    // IntersectionObserver callbacks never fire — open the page in a new tab
    // and switch to it later and the scene would otherwise sit unloaded until
    // the first scroll.
    const px = parseFloat(margin) || 0
    const r = el.getBoundingClientRect()
    if (r.top - px < window.innerHeight && r.bottom + px > 0) {
      setNear(true)
      return
    }

    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])

  return [ref, near] as const
}

/* ------------------------------------------------------------------ globe */

function GlobeStandIn() {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden>
      <div className="relative h-[62vmin] w-[62vmin] max-h-[560px] max-w-[560px]">
        <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
        <div className="absolute inset-[13%] rounded-full border border-white/[0.05]" />
        <div className="absolute inset-[28%] rounded-full border border-white/[0.04]" />
        <div className="well-water absolute inset-[-28%]" />
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay shadow-[0_0_26px_7px_rgba(229,160,99,0.42)]" />
      </div>
    </div>
  )
}

export function Globe3D() {
  const [ref, near] = useNear('220px')
  const [ok, setOk] = useState<boolean | null>(null)

  useEffect(() => { setOk(shouldRender3D()) }, [])

  return (
    <div ref={ref} className="absolute inset-0">
      {ok && near ? (
        <Suspense fallback={<GlobeStandIn />}>
          <GlobeScene />
        </Suspense>
      ) : (
        <GlobeStandIn />
      )}
    </div>
  )
}

/* --------------------------------------------------------------- portrait */

function PortraitStandIn() {
  return (
    <img
      src="./portrait.webp"
      srcSet="./portrait.webp 900w, ./portrait@2x.webp 1400w"
      sizes="(max-width: 1024px) 92vw, 40vw"
      alt="Hojiakbar Muhammadkodirov"
      className="h-full w-full object-cover object-top opacity-85 grayscale-[0.4]"
      loading="lazy"
      decoding="async"
    />
  )
}

export function Portrait3D({ className = '' }: { className?: string }) {
  const [ref, near] = useNear('320px')
  const [ok, setOk] = useState<boolean | null>(null)

  useEffect(() => { setOk(shouldRender3D()) }, [])

  return (
    <div ref={ref} className={className}>
      {ok && near ? (
        <Suspense fallback={null}>
          <PortraitScene className="absolute inset-0" />
        </Suspense>
      ) : (
        ok === false && <PortraitStandIn />
      )}
    </div>
  )
}
