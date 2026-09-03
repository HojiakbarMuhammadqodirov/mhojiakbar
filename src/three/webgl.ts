/**
 * Capability checks live here rather than beside the scenes, so a module can
 * ask "should I even load three.js?" without pulling three.js in to find out.
 */

let cached: boolean | null = null

export function hasWebGL(): boolean {
  if (cached !== null) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!(
      window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl'))
    )
  } catch {
    cached = false
  }
  return cached
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Whether this device should be asked to run a shader at all. A machine
 * reporting two cores is almost certainly going to stutter, and a phone on a
 * saver-mode connection shouldn't spend 176 KB on a decoration.
 */
export function shouldRender3D(): boolean {
  if (!hasWebGL() || prefersReducedMotion()) return false
  if (typeof navigator !== 'undefined') {
    if ((navigator.hardwareConcurrency ?? 8) <= 2) return false
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection
    if (conn?.saveData) return false
  }
  return true
}
