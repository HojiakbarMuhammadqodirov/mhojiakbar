import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, scrollTo, startScroll, stopScroll } from '../lib/motion'

/* ------------------------------------------------------------------ grain */

/** Fixed film grain. Never attached to a scrolling container. */
export function Grain() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] opacity-[0.035] mix-blend-overlay"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }}
    />
  )
}

/* --------------------------------------------------------------- magnetic */

/**
 * Pulls toward the cursor, springs back on leave. Transform only,
 * and it opts out entirely on coarse pointers where there is no hover.
 */
export function Magnetic({
  children,
  strength = 0.32,
  className = '',
}: {
  children: React.ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    // A requestAnimationFrame transform loop ignores prefers-reduced-motion
    // unless it is asked to.
    if (prefersReducedMotion()) return

    let raf = 0
    const target = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }

    const tick = () => {
      now.x += (target.x - now.x) * 0.18
      now.y += (target.y - now.y) * 0.18
      el.style.transform = `translate3d(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px, 0)`
      if (Math.abs(target.x - now.x) > 0.05 || Math.abs(target.y - now.y) > 0.05) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(tick) }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.x = (e.clientX - (r.left + r.width / 2)) * strength
      target.y = (e.clientY - (r.top + r.height / 2)) * strength
      start()
    }
    const onLeave = () => { target.x = 0; target.y = 0; start() }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [strength])

  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  )
}

/* ----------------------------------------------------------------- button */

export function Action({
  href,
  children,
  tone = 'ghost',
  download,
  onClick,
}: {
  href?: string
  children: React.ReactNode
  tone?: 'solid' | 'ghost'
  download?: boolean
  onClick?: () => void
}) {
  const solid = tone === 'solid'
  const Tag = href ? 'a' : 'button'

  return (
    <Magnetic strength={0.24}>
      <Tag
        href={href}
        onClick={onClick}
        {...(href ? {} : { type: 'button' as const })}
        {...(download ? { download: '' } : {})}
        {...(href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
        className={`group inline-flex items-center gap-3 rounded-full py-2.5 pl-6 pr-2.5 text-[0.9rem]
          transition-all duration-700 ease-swift active:scale-[0.975]
          ${
            solid
              ? 'bg-ink text-void hover:bg-white'
              : 'bg-white/[0.045] text-ink ring-1 ring-white/10 hover:bg-white/[0.085] hover:ring-white/20'
          }`}
      >
        <span className="font-normal">{children}</span>
        <span
          className={`grid h-8 w-8 place-items-center rounded-full transition-all duration-700 ease-swift
            group-hover:translate-x-[3px] group-hover:-translate-y-[2px] group-hover:scale-105
            ${solid ? 'bg-void/10' : 'bg-white/[0.08]'}`}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path
              d="M2.5 9.5 9.5 2.5M9.5 2.5H4M9.5 2.5V8"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </Tag>
    </Magnetic>
  )
}

/* -------------------------------------------------------------------- nav */

const LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Research', href: '#research' },
  { label: 'Path', href: '#story' },
  { label: 'Record', href: '#record' },
  { label: 'Contact', href: '#contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [lifted, setLifted] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const jump = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(jump.current), [])

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen((wasOpen) => {
        if (wasOpen) burgerRef.current?.focus()
        return false
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Freeze the page behind the full-screen menu, and restore focus on close.
  useEffect(() => {
    if (open) {
      stopScroll()
      const first = menuRef.current?.querySelector<HTMLElement>('button, a')
      first?.focus()
    } else {
      startScroll()
    }
    return () => startScroll()
  }, [open])

  const go = (href: string) => {
    setOpen(false)
    // Let the overlay start closing before the scroll begins.
    window.clearTimeout(jump.current)
    jump.current = window.setTimeout(() => scrollTo(href, -20), 90)
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center px-4 pt-5 sm:pt-7">
        <nav
          className={`pointer-events-auto flex items-center gap-1 rounded-full p-1.5 pl-2 ring-1 transition-all duration-700 ease-swift
            ${
              lifted
                ? 'bg-void/72 ring-white/[0.09] backdrop-blur-2xl shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)]'
                : 'bg-white/[0.025] ring-white/[0.055] backdrop-blur-xl'
            }`}
        >
          <button
            type="button"
            onClick={() => scrollTo(document.body, 0)}
            className="grid h-9 w-9 place-items-center rounded-full font-display text-[1.05rem] leading-none text-clay transition-colors duration-500 hover:bg-white/[0.06]"
            aria-label="Back to top"
          >
            H
          </button>

          <span className="mx-1 hidden h-4 w-px bg-white/10 sm:block" />

          <ul className="hidden items-center sm:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <button
                  type="button"
                  onClick={() => go(l.href)}
                  className="rounded-full px-4 py-2 text-[0.855rem] text-muted transition-all duration-500 ease-swift hover:bg-white/[0.06] hover:text-ink"
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>

          <a
            href="./Hojiakbar-Muhammadkodirov-CV.pdf"
            download
            className="ml-1 hidden rounded-full bg-ink/95 px-4 py-2 text-[0.855rem] text-void transition-all duration-500 ease-swift hover:bg-white sm:block"
          >
            CV
          </a>

          {/* Hamburger that morphs into an X. */}
          <button
            type="button"
            ref={burgerRef}
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative grid h-9 w-9 place-items-center rounded-full transition-colors duration-500 hover:bg-white/[0.06] sm:hidden"
          >
            <span
              className="absolute h-px w-4 bg-ink transition-all duration-500 ease-swift"
              style={{ transform: open ? 'rotate(45deg)' : 'translateY(-3.5px)' }}
            />
            <span
              className="absolute h-px w-4 bg-ink transition-all duration-500 ease-swift"
              style={{ transform: open ? 'rotate(-45deg)' : 'translateY(3.5px)' }}
            />
          </button>
        </nav>
      </header>

      {/* Full-screen menu, staggered out of a mask. `inert` matters: without it
          the six controls stay focusable and exposed to assistive tech while the
          overlay is invisible, so tabbing past the hamburger falls into them. */}
      <div
        ref={menuRef}
        id="mobile-menu"
        {...(open ? {} : { inert: '' })}
        className={`fixed inset-0 z-[65] bg-void/92 backdrop-blur-3xl transition-all duration-700 ease-swift sm:hidden
          ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <div className="flex h-full flex-col justify-center px-8">
          {LINKS.map((l, i) => (
            <div key={l.href} className="mask-line overflow-hidden">
              <button
                type="button"
                onClick={() => go(l.href)}
                className="block w-full py-3 text-left font-display text-[2.6rem] leading-none tracking-tight text-ink"
                style={{
                  transform: open ? 'translate3d(0,0,0)' : 'translate3d(0,110%,0)',
                  opacity: open ? 1 : 0,
                  transition: `transform 800ms cubic-bezier(0.16,1,0.3,1) ${90 + i * 70}ms,
                               opacity 600ms cubic-bezier(0.16,1,0.3,1) ${90 + i * 70}ms`,
                }}
              >
                {l.label}
              </button>
            </div>
          ))}
          <a
            href="./Hojiakbar-Muhammadkodirov-CV.pdf"
            download
            className="mt-10 w-max rounded-full bg-ink px-6 py-3 text-void"
            style={{
              opacity: open ? 1 : 0,
              transition: 'opacity 600ms cubic-bezier(0.16,1,0.3,1) 460ms',
            }}
          >
            Download CV
          </a>
        </div>
      </div>
    </>
  )
}
