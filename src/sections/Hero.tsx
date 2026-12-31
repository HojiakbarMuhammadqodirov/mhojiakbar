import { useEffect, useState } from 'react'
import { Globe3D } from '../three/Lazy'
import { Action } from '../components/Chrome'
import { profile } from '../data/profile'
import { offers, origin, scores } from '../data/credentials'
import { papers } from '../data/projects'
import { scrollTo } from '../lib/motion'

const HEADLINE = [
  { value: scores.sat.total.toString(), label: 'SAT', foot: `${scores.sat.percentile} percentile` },
  { value: scores.ielts.overall.toFixed(1), label: 'IELTS', foot: `CEFR ${scores.ielts.cefr}` },
  { value: scores.gpa.display, label: `GPA / ${scores.gpa.outOf}`, foot: 'Grades 8–11' },
  { value: offers.length.toString(), label: 'Offers', foot: 'Six UK · four US' },
]

/** Types out on load, then holds. Purely decorative, so it's hidden from AT. */
function Coordinates() {
  const [n, setN] = useState(0)
  const text = `${origin.lat.toFixed(2)}°N  ${origin.lon.toFixed(2)}°E`

  useEffect(() => {
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= text.length) window.clearInterval(id)
    }, 42)
    return () => window.clearInterval(id)
  }, [text.length])

  return (
    <span aria-hidden className="tabular-nums">
      {text.slice(0, n)}
      <span className="ml-px inline-block h-[0.9em] w-px translate-y-[0.12em] animate-pulseDot bg-clay align-middle" />
    </span>
  )
}

export function Hero() {
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLit(true), 90)
    return () => clearTimeout(t)
  }, [])

  const line = (delay: number) => ({
    transform: lit ? 'translate3d(0,0,0)' : 'translate3d(0,108%,0)',
    transition: `transform 1400ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
  })

  return (
    <section className="relative isolate min-h-[100dvh] w-full overflow-hidden pb-10 pt-28 sm:pt-32">
      <div className="graticule pointer-events-none absolute inset-0 -z-20" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-[70vmin] -translate-y-1/2 well-water opacity-70" aria-hidden />

      {/* The globe sits behind the name plate and stops rendering once scrolled past. */}
      <div className="absolute inset-0 -z-10">
        <Globe3D />
      </div>

      <div className="bay flex min-h-[calc(100dvh-9.5rem)] flex-col justify-between">
        {/* ---------------------------------------------------- meta row */}
        <div
          className="flex items-start justify-between gap-6 font-mono text-micro uppercase text-dim"
          style={{ opacity: lit ? 1 : 0, transition: 'opacity 1200ms cubic-bezier(0.16,1,0.3,1) 700ms' }}
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-muted">{origin.city}, {origin.country}</span>
            <Coordinates />
          </div>
          <div className="hidden flex-col items-end gap-1.5 sm:flex">
            <span className="text-muted">Co-author</span>
            <span>{papers.length} papers · 2026</span>
          </div>
        </div>

        {/* -------------------------------------------------- name plate */}
        <div className="relative py-8 text-center sm:py-12">
          <h1 className="sr-only">
            {profile.name} — co-founder and CTO of Paylez, research assistant, and co-author of
            three papers
          </h1>

          <div aria-hidden className="mask-line overflow-hidden">
            <div
              className="gradient-ink font-display font-light leading-[0.82] tracking-[-0.045em]"
              style={{ fontSize: 'clamp(2.3rem, min(13.2vw, 19.5vh), 11.5rem)', ...line(160) }}
            >
              HOJIAKBAR
            </div>
          </div>

          {/* Breathing room where the globe reads through. */}
          <div className="h-[min(13vmin,88px)]" />

          <div aria-hidden className="mask-line overflow-hidden">
            <div
              className="font-display font-light leading-[0.82] tracking-[-0.04em] text-ink/[0.93]"
              style={{ fontSize: 'clamp(1.28rem, min(7.82vw, 11.6vh), 6.9rem)', ...line(300) }}
            >
              MUHAMMADKODIROV
            </div>
          </div>

          <div
            className="mx-auto mt-7 flex max-w-full items-center gap-3 rounded-full bg-void/50 px-4 py-2 ring-1 ring-white/[0.07] backdrop-blur-xl sm:w-max"
            style={{ opacity: lit ? 1 : 0, transition: 'opacity 1000ms cubic-bezier(0.16,1,0.3,1) 900ms' }}
          >
            <span className="h-1.5 w-1.5 shrink-0 animate-pulseDot rounded-full bg-clay" />
            <span className="font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.14em] text-muted sm:text-micro">
              Paylez co-founder & CTO · Research assistant · $268,000 awarded
            </span>
          </div>
        </div>

        {/* ------------------------------------------------- bottom deck */}
        <div
          className="grid grid-cols-1 items-end gap-9 lg:grid-cols-12"
          style={{ opacity: lit ? 1 : 0, transition: 'opacity 1200ms cubic-bezier(0.16,1,0.3,1) 1050ms' }}
        >
          <div className="lg:col-span-5">
            <p className="max-w-[46ch] text-pretty text-[0.98rem] leading-relaxed text-muted">
              {profile.intro}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Action tone="solid" href={profile.cvUrl} download>
                Download CV
              </Action>
              <Action onClick={() => scrollTo('#work', -20)}>See the work</Action>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="shell">
              <div className="plate grid grid-cols-2 gap-px bg-white/[0.045] sm:grid-cols-4">
                {HEADLINE.map((s) => (
                  <div key={s.label} className="group bg-surface/95 px-4 py-5 sm:px-5 sm:py-6">
                    <div className="font-display text-[2rem] leading-none tracking-tight text-ink transition-colors duration-700 ease-swift group-hover:text-clay sm:text-[2.35rem]">
                      {s.value}
                    </div>
                    <div className="mt-2.5 font-mono text-micro uppercase text-muted">{s.label}</div>
                    <div className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                      {s.foot}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------- scroll cue */}
      <button
        type="button"
        onClick={() => scrollTo('#story', -20)}
        className="group absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2.5 font-mono text-micro uppercase text-dim transition-colors duration-500 hover:text-muted lg:flex"
        style={{ opacity: lit ? 1 : 0, transition: 'opacity 1000ms cubic-bezier(0.16,1,0.3,1) 1400ms' }}
      >
        <span className="relative h-8 w-px overflow-hidden bg-white/10">
          <span className="absolute inset-x-0 top-0 h-3 animate-[drift_2.6s_cubic-bezier(0.45,0,0.55,1)_infinite] bg-clay" />
        </span>
        Scroll
      </button>
    </section>
  )
}
