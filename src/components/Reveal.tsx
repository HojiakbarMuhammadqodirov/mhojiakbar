import { useEffect, useRef, useState, type ReactNode, type ElementType } from 'react'

const observed = new WeakMap<Element, (v: boolean) => void>()
let io: IntersectionObserver | null = null

function watcher() {
  if (io) return io
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // Deliberately not unobserving here. Doing so races with React's
        // double-invoked effects in development: a callback queued before a
        // cleanup would unobserve the element the very next effect had just
        // re-observed, and it would never reveal. setSeen(true) is idempotent,
        // so leaving it observed costs nothing.
        if (e.isIntersecting) observed.get(e.target)?.(true)
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.06 },
  )
  return io
}

/** Whether this element has scrolled into view yet — one shared observer for the page. */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    observed.set(el, setSeen)
    watcher().observe(el)

    // An element already on screen at mount — after a reload part-way down the
    // page, or a deep link — must not wait for a scroll that never comes.
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight && r.bottom > 0) setSeen(true)

    return () => {
      watcher().unobserve(el)
      observed.delete(el)
    }
  }, [])

  return [ref, seen] as const
}

type RevealProps = {
  children: ReactNode
  as?: ElementType
  delay?: number
  /** Distance travelled, in px. Smaller for dense UI, larger for display type. */
  y?: number
  blur?: boolean
  className?: string
}

/**
 * Heavy fade-up on entry. Transform and opacity only, plus an optional blur
 * that is dropped the moment the animation lands so nothing keeps compositing.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  delay = 0,
  y = 26,
  blur = true,
  className = '',
}: RevealProps) {
  const [ref, seen] = useInView<HTMLDivElement>()

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? 'translate3d(0,0,0)' : `translate3d(0,${y}px,0)`,
        // Not blur(0px): a no-op filter still forces a compositing layer and
        // makes the element a containing block for fixed descendants, forever.
        filter: blur && !seen ? 'blur(9px)' : undefined,
        transition: `opacity 900ms cubic-bezier(0.16,1,0.3,1) ${delay}ms,
                     transform 1000ms cubic-bezier(0.16,1,0.3,1) ${delay}ms,
                     filter 800ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
        willChange: seen ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </Tag>
  )
}

/** Splits a string into words and staggers them out of a clipping mask. */
export function RevealWords({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  step = 46,
}: {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  step?: number
}) {
  const [ref, seen] = useInView<HTMLSpanElement>()
  const words = text.split(' ')

  return (
    <span ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} className="mask-line inline-block overflow-hidden align-bottom">
          <span
            className={`inline-block ${wordClassName}`}
            style={{
              transform: seen ? 'translate3d(0,0,0)' : 'translate3d(0,1.05em,0)',
              opacity: seen ? 1 : 0,
              transition: `transform 1050ms cubic-bezier(0.16,1,0.3,1) ${delay + i * step}ms,
                           opacity 700ms cubic-bezier(0.16,1,0.3,1) ${delay + i * step}ms`,
            }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        </span>
      ))}
    </span>
  )
}
