import Lenis from 'lenis'

/**
 * Smooth scrolling, and the one place that knows where the page is.
 *
 * This used to run Lenis off GSAP's ticker with ScrollTrigger registered
 * alongside it. Nothing in the project ever created a ScrollTrigger, so that
 * was ~70 KB of library doing nothing but call `lenis.raf` — which a plain
 * requestAnimationFrame loop does just as well.
 */

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scroll position, readable from a render loop without causing a re-render. */
export const scrollState = { y: 0, progress: 0, velocity: 0 }

let lenis: Lenis | null = null
let frame = 0

export function initSmoothScroll() {
  if (prefersReducedMotion()) {
    // Native scrolling, but the shared state still has to be kept current.
    const onScroll = () => {
      scrollState.y = window.scrollY
      scrollState.progress =
        window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }

  lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.6,
  })

  lenis.on('scroll', (e: { scroll: number; progress: number; velocity: number }) => {
    scrollState.y = e.scroll
    scrollState.progress = e.progress
    scrollState.velocity = e.velocity
  })

  const tick = (time: number) => {
    lenis?.raf(time)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(frame)
    frame = 0
    lenis?.destroy()
    lenis = null
  }
}

export function scrollTo(target: string | HTMLElement, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Freeze the page behind a full-screen overlay, and let it go again. */
export function stopScroll() {
  lenis?.stop()
  document.documentElement.style.overflow = 'hidden'
}

export function startScroll() {
  lenis?.start()
  document.documentElement.style.overflow = ''
}
