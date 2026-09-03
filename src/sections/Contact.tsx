import { useEffect, useRef, useState } from 'react'
import { Reveal, RevealWords, useInView } from '../components/Reveal'
import { Action } from '../components/Chrome'
import { profile } from '../data/profile'
import { scrollTo } from '../lib/motion'

/* ------------------------------------------------------------------ types */

type Row = { label: string; value: string; href?: string }

const ROWS: Row[] = [
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s+/g, '')}` },
  { label: 'Location', value: profile.location },
  ...profile.socials.map((s) => ({ label: s.label, value: s.handle, href: s.href })),
]

/* ------------------------------------------------------------------- rows */

/** Hairline stays put, the content slides. Transform only. */
function ContactRow({ label, value, href }: Row) {
  const body = (
    <>
      <span className="font-mono text-micro uppercase text-dim transition-colors duration-700 ease-swift group-hover:text-clay">
        {label}
      </span>
      <span
        className="text-[0.95rem] font-light text-muted transition-colors duration-700 ease-swift group-hover:text-ink"
        style={{ overflowWrap: 'anywhere' }}
      >
        {value}
      </span>
    </>
  )

  const inner =
    'flex flex-col gap-1 py-3.5 transition-transform duration-700 ease-swift group-hover:translate-x-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6'

  return (
    <li className="group relative">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-white/[0.065] transition-colors duration-700 ease-swift group-hover:bg-clay/55"
      />
      {href ? (
        <a
          href={href}
          className={inner}
          {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {body}
        </a>
      ) : (
        <div className={inner}>{body}</div>
      )}
    </li>
  )
}

/* -------------------------------------------------------------- languages */

/** Thin meters that draw in from the left on first sight. scaleX, never width. */
function Languages() {
  const [ref, seen] = useInView<HTMLUListElement>()

  return (
    <ul ref={ref} className="flex flex-col gap-7">
      {profile.languages.map((l, i) => (
        <li key={l.name}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-display text-[1.15rem] leading-none text-ink">{l.name}</span>
            <span className="font-mono text-micro uppercase text-dim">{l.level}</span>
          </div>

          <div className="relative mt-3.5 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.07]">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-full rounded-full bg-clay"
              style={{
                transformOrigin: 'left',
                transform: `scaleX(${seen ? l.pct / 100 : 0})`,
                transition: `transform 1300ms cubic-bezier(0.16,1,0.3,1) ${200 + i * 130}ms`,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ---------------------------------------------------------------- marquee */

function Diamond() {
  return (
    <svg
      width="7"
      height="7"
      viewBox="0 0 7 7"
      fill="none"
      aria-hidden
      className="mx-7 shrink-0 text-clay/75 sm:mx-10"
    >
      <path d="M3.5 0.5 6.5 3.5 3.5 6.5 0.5 3.5Z" fill="currentColor" />
    </svg>
  )
}

/** The list is rendered twice back to back — the keyframe travels -50%. */
function Creed() {
  const band = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center">
      {profile.creed.map((line, i) => (
        <span key={`${copy}-${i}`} className="flex shrink-0 items-center">
          <span className="whitespace-nowrap font-display text-[1.05rem] font-light tracking-[-0.02em] text-ink/55 sm:text-[1.35rem]">
            {line}
          </span>
          <Diamond />
        </span>
      ))}
    </div>
  )

  return (
    <div
      aria-hidden
      className="relative overflow-hidden"
      style={{
        maskImage: 'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%)',
      }}
    >
      <div className="flex w-max animate-marquee items-center will-change-transform motion-reduce:animate-none">
        {[0, 1].map((copy) => band(copy))}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- section */

export function Contact() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)
  const year = new Date().getFullYear()

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* Blocked in insecure contexts and some in-app browsers — the mailto still works. */
    }
  }

  return (
    <section id="contact" className="relative isolate w-full overflow-hidden pb-12 pt-30 sm:pb-20 sm:pt-42">
      {/* Ambient warmth under the closing statement. */}
      <div
        aria-hidden
        className="well-clay pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62vmin] opacity-80"
      />

      <div className="bay">
        {/* ------------------------------------------------- beat 1 · close */}
        <Reveal y={14} blur={false}>
          <span className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
            <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-clay" />
            <span className="eyebrow">05 — Contact</span>
          </span>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="max-w-[16ch] text-balance font-display text-d2 font-light text-ink">
              <RevealWords text="I’m still playing the same game I started at nine. Only now the board is real." />
            </h2>

            <Reveal y={16} blur={false} delay={220}>
              <p className="mt-8 font-mono text-micro text-dim">— from my personal statement</p>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:self-end">
            <Reveal y={20} delay={140}>
              <p className="max-w-[42ch] text-pretty text-[1rem] font-light leading-relaxed text-muted">
                Write to me. I read every message myself and I usually answer the same day —
                admissions questions, research, or a build that has to hold up outside a demo.
              </p>
            </Reveal>
          </div>
        </div>

        {/* --------------------------------------- beat 2+3 · block & meters */}
        <div className="mt-16 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-12">
          {/* the contact block */}
          <Reveal className="lg:col-span-7" y={22}>
            <div className="shell h-full">
              <div className="plate h-full px-5 py-8 sm:px-9 sm:py-10">
                <span className="eyebrow">Write to me</span>

                <div className="mt-5">
                  <a
                    href={`mailto:${profile.email}`}
                    className="group relative inline-block max-w-full font-display font-light leading-[1.06] tracking-[-0.03em] text-ink transition-colors duration-700 ease-swift hover:text-white"
                    style={{ fontSize: 'clamp(1.15rem, 5.2vw, 2.6rem)', overflowWrap: 'anywhere' }}
                  >
                    {profile.email}
                    <span
                      aria-hidden
                      className="absolute -bottom-1.5 left-0 h-px w-full scale-x-0 bg-clay transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
                      style={{ transformOrigin: 'left' }}
                    />
                  </a>
                </div>

                <div className="mt-7 flex items-center gap-3">
                  {/* The announcement lives in its own region rather than on the
                      button, whose accessible name changes on click — screen
                      readers announce a renamed focused element inconsistently. */}
                  <span role="status" aria-live="polite" className="sr-only">
                    {copied ? 'Email address copied to clipboard' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-micro uppercase text-dim ring-1 ring-white/[0.07] transition-all duration-700 ease-swift hover:text-ink hover:ring-white/20 active:scale-[0.97]"
                  >
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                      {copied ? (
                        <path
                          d="M2.2 6.3 4.8 8.9 9.8 3.3"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : (
                        <>
                          <rect
                            x="4.3"
                            y="1.3"
                            width="6.4"
                            height="6.4"
                            rx="1.4"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                          <path
                            d="M7.7 10.7H2.8a1.5 1.5 0 0 1-1.5-1.5V4.3"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      )}
                    </svg>
                    {copied ? 'Copied' : 'Copy address'}
                  </button>
                </div>

                <ul className="mt-10 flex flex-col">
                  {ROWS.map((r) => (
                    <ContactRow key={`${r.label}-${r.value}`} {...r} />
                  ))}
                </ul>

                <div className="relative mt-10">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/[0.065]" />
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-4 pt-8">
                    <Action tone="solid" href={profile.cvUrl} download>
                      Download CV
                    </Action>
                    <span className="font-mono text-micro uppercase text-dim">
                      PDF · one page
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* the languages strip */}
          <Reveal className="lg:col-span-5" y={22} delay={120}>
            <div className="shell h-full">
              <div className="plate flex h-full flex-col px-5 py-8 sm:px-9 sm:py-10">
                <span className="eyebrow">Languages</span>

                <div className="mt-9">
                  <Languages />
                </div>

                <p className="mt-auto max-w-[34ch] pt-10 text-[0.9rem] font-light leading-relaxed text-dim">
                  {profile.tagline}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ----------------------------------------------- beat 4 · marquee */}
        <div className="mt-20 sm:mt-24">
          <Creed />
        </div>

        {/* ------------------------------------------------ beat 5 · footer */}
        <div className="mt-20 sm:mt-24">
          <div className="rule" />

          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <img
                src="./signature.png"
                alt=""
                className="h-10 w-auto opacity-70"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
              <p className="mt-5 font-mono text-micro uppercase text-dim">
                © {year} {profile.name}
              </p>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5 lg:items-end">
              <button
                type="button"
                onClick={() => scrollTo(document.body, 0)}
                className="group inline-flex w-max items-center gap-3 font-mono text-micro uppercase text-muted transition-colors duration-700 ease-swift hover:text-ink"
              >
                Back to top
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.045] ring-1 ring-white/[0.07] transition-transform duration-700 ease-swift group-hover:-translate-y-[3px]">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path
                      d="M6 9.6V2.4M6 2.4 2.7 5.7M6 2.4 9.3 5.7"
                      stroke="currentColor"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>

              <p className="font-mono text-micro uppercase text-dim">
                Built from scratch — React · Three.js · GLSL
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
