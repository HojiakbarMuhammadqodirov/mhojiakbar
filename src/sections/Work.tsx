import { useEffect, useState } from 'react'
import { Reveal, RevealWords, useInView } from '../components/Reveal'
import { Action } from '../components/Chrome'
import { projects, sideWork, type Project } from '../data/projects'

/** Tracks a breakpoint in JS, for motion that only makes sense at width. */
function useMinWidth(px: number) {
  const [match, setMatch] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [px])
  return match
}

const STATUS_TONE: Record<Project['status'], string> = {
  Live: 'text-water ring-water/25 bg-water/[0.07]',
  'In build': 'text-clay ring-clay/25 bg-clay/[0.07]',
  'Client work': 'text-clay ring-clay/25 bg-clay/[0.07]',
  Prototype: 'text-muted ring-white/10 bg-white/[0.035]',
  Shipped: 'text-muted ring-white/10 bg-white/[0.035]',
}

/** Typographic stand-in for projects with no screenshot worth showing. */
function Placard({ p }: { p: Project }) {
  const warm = p.accent === 'clay'
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden" aria-hidden="true">
      <div className={`absolute inset-0 ${warm ? 'well-clay' : 'well-water'} opacity-80`} aria-hidden />
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.03) 1px,transparent 1px)',
          backgroundSize: '46px 46px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 76%)',
        }}
        aria-hidden
      />
      <div className="relative px-8 text-center">
        <div
          className="font-display font-light leading-none tracking-[-0.04em] text-ink/[0.14]"
          style={{ fontSize: 'clamp(2.6rem, 8vw, 5.4rem)' }}
        >
          {p.name}
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {p.stack.slice(0, 5).map((s) => (
            <span
              key={s}
              className="rounded-full bg-white/[0.05] px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function Dossier({ p, index }: { p: Project; index: number }) {
  const flip = index % 2 === 1
  const [ref, seen] = useInView<HTMLDivElement>()
  const [hot, setHot] = useState(false)
  const [pick, setPick] = useState(0)
  // A 404 or a decode failure falls through to the typographic Placard
  // instead of leaving a bare plate.
  const [broken, setBroken] = useState<string[]>([])
  const shots = p.shots ?? []
  const shot = shots[pick]
  const wide = useMinWidth(1024)
  const warm = p.accent === 'clay'

  return (
    <article ref={ref} className="relative">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
        {/* ------------------------------------------------------ visual */}
        <div
          className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}
          onPointerEnter={() => setHot(true)}
          onPointerLeave={() => setHot(false)}
        >
          <div
            className="shell transition-all duration-[1100ms] ease-swift"
            style={{
              opacity: seen ? 1 : 0,
              // Only slide sideways in the two-column layout — on a phone it
              // would start the card past the edge of the screen.
              transform: seen
                ? 'translate3d(0,0,0)'
                : `translate3d(${wide ? (flip ? 34 : -34) : 0}px,26px,0)`,
            }}
          >
            {/* The ratio of the captures themselves, so nothing gets cropped. */}
            <div className="plate aspect-[2940/1602] w-full">
              {shot && !broken.includes(shot.src) ? (
                <>
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-[1400ms] ease-swift"
                    style={{ transform: hot ? 'scale(1.045)' : 'scale(1)' }}
                    onError={() => setBroken((b) => [...b, shot.src])}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-swift"
                    style={{
                      opacity: hot ? 0.16 : 0.42,
                      background:
                        'linear-gradient(180deg, rgba(5,6,10,0.15) 0%, rgba(5,6,10,0.72) 100%)',
                    }}
                    aria-hidden
                  />
                </>
              ) : (
                <Placard p={p} />
              )}

              {/* Index plate. Sits low, where the overlay is darkest — at the
                  top it collided with the interface inside the screenshot. */}
              <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-void/80 px-2.5 py-1 ring-1 ring-white/[0.09]">
                <span className="font-mono text-[0.62rem] tabular-nums text-dim">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {/* On a phone the plate is ~175px tall and the full label
                    covers half of it, so only the number stays. */}
                <span className="hidden h-2.5 w-px bg-white/12 sm:block" />
                <span className="hidden font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted sm:inline">
                  {p.kind}
                </span>
              </div>

              {/* Accent hairline that draws across on hover. */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-[1200ms] ease-swift"
                style={{
                  background: warm ? '#E5A063' : '#63D3DE',
                  transform: `scaleX(${hot ? 1 : 0})`,
                  boxShadow: `0 0 18px 1px ${warm ? 'rgba(229,160,99,0.6)' : 'rgba(99,211,222,0.55)'}`,
                }}
                aria-hidden
              />
            </div>
          </div>

          {shots.length > 1 && (
            <div
              className="mt-3 grid grid-cols-3 gap-3 transition-opacity duration-[1100ms] ease-swift"
              style={{ opacity: seen ? 1 : 0 }}
            >
              {shots.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setPick(i)}
                  aria-label={`Show screenshot ${i + 1} of ${shots.length}: ${s.alt}`}
                  aria-pressed={i === pick}
                  className={`aspect-[2940/1602] overflow-hidden rounded-xl ring-1 transition-all duration-500 ease-swift ${
                    i === pick
                      ? `opacity-100 ${warm ? 'ring-clay/70' : 'ring-water/70'}`
                      : 'opacity-60 ring-white/10 hover:opacity-100'
                  }`}
                >
                  <img
                    src={s.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ------------------------------------------------------ content */}
        <div className={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
          <Reveal y={22} delay={90}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-full px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] ring-1 ${STATUS_TONE[p.status]}`}
              >
                {p.status}
              </span>
              <span className="font-mono text-micro uppercase text-dim">{p.year}</span>
            </div>

            <h3 className="mt-5 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-light leading-none tracking-[-0.03em] text-ink">
              {p.name}
            </h3>
            <p className="mt-3 text-[0.9rem] text-muted">{p.sub}</p>

            <p className="mt-6 max-w-[46ch] text-pretty leading-relaxed text-muted/90">{p.blurb}</p>

            {/* The engineering beat — the reason this project is here. */}
            <div className="mt-8 shell">
              <div className="plate p-5 sm:p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim">
                    Problem
                  </span>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <p className="mt-2.5 text-[0.895rem] leading-relaxed text-ink/75">{p.problem}</p>

                <div className="mt-6 flex items-baseline gap-3">
                  <span
                    className="font-mono text-[0.62rem] uppercase tracking-[0.16em]"
                    style={{ color: warm ? '#E5A063' : '#63D3DE' }}
                  >
                    What I did
                  </span>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <p className="mt-2.5 text-[0.895rem] leading-relaxed text-muted">{p.solution}</p>
              </div>
            </div>

            {p.metrics && (
              <div className="mt-6 flex flex-wrap gap-x-9 gap-y-4">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <div
                      className="font-display text-[1.7rem] leading-none tabular-nums"
                      style={{ color: warm ? '#E5A063' : '#63D3DE' }}
                    >
                      {m.value}
                    </div>
                    <div className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ul className="mt-7 space-y-3">
              {p.highlights.slice(0, 3).map((h, i) => (
                <li key={i} className="flex gap-3 text-[0.85rem] leading-relaxed text-muted/85">
                  <span
                    className="mt-[0.6em] h-px w-3.5 shrink-0"
                    style={{ background: warm ? 'rgba(229,160,99,0.6)' : 'rgba(99,211,222,0.6)' }}
                    aria-hidden
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-1.5">
              {p.stack.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-white/[0.04] px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-dim ring-1 ring-white/[0.055] transition-colors duration-500 ease-swift hover:text-muted hover:ring-white/12"
                >
                  {s}
                </span>
              ))}
            </div>

            {p.href && (
              <div className="mt-8">
                <Action href={p.href}>Visit {p.name.toLowerCase()}</Action>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </article>
  )
}

export function Work() {
  return (
    <section id="work" className="relative py-30 sm:py-42">
      <div className="bay">
        {/* ------------------------------------------------------- header */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="h-1 w-1 rounded-full bg-water" />
                <span className="eyebrow">01 — Built</span>
              </span>
            </Reveal>
            <h2 className="mt-7 font-display text-d2 font-light text-balance">
              <RevealWords text="Things that had to work" delay={60} />{' '}
              <span className="text-clay">
                <RevealWords text="on somebody’s worst day." delay={260} />
              </span>
            </h2>
          </div>
          <div className="flex items-end lg:col-span-4">
            <Reveal delay={280}>
              <p className="max-w-[38ch] text-pretty leading-relaxed text-muted">
                A rewards app launched in Tashkent, an AI room furnisher and a nutrition app. Each
                one is here for a single engineering decision.
              </p>
            </Reveal>
          </div>
        </div>

        {/* ------------------------------------------------------ dossiers */}
        <div className="mt-20 space-y-28 sm:mt-30 sm:space-y-42">
          {projects.map((p, i) => (
            <Dossier key={p.id} p={p} index={i} />
          ))}
        </div>

        {/* ------------------------------------------------------ ledger */}
        <div className="mt-28 sm:mt-42">
          <Reveal>
            <div className="flex items-baseline gap-4">
              <h3 className="eyebrow">Also built</h3>
              <span className="h-px flex-1 bg-white/[0.07]" />
              <span className="font-mono text-micro tabular-nums text-dim">
                {String(sideWork.length).padStart(2, '0')}
              </span>
            </div>
          </Reveal>

          <div className="mt-9">
            {sideWork.map((s, i) => (
              <Reveal key={s.name} y={16} delay={i * 55}>
                {/* A whole row is the link when the thing is live, so the hit
                    target matches what the hover state implies. */}
                {(() => {
                  const Row = s.href ? 'a' : 'div'
                  return (
                    <Row
                      {...(s.href
                        ? { href: s.href, target: '_blank', rel: 'noreferrer' }
                        : {})}
                      className={`group relative grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6 ${
                        s.href ? 'cursor-pointer' : ''
                      }`}
                    >
                      <span className="absolute inset-x-0 top-0 h-px bg-white/[0.055]" aria-hidden />
                      <span
                        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-clay/60 transition-transform duration-[900ms] ease-swift group-hover:scale-x-100"
                        aria-hidden
                      />

                      <div className="sm:col-span-3">
                        <h4 className="flex items-center gap-2 font-display text-[1.15rem] font-light text-ink/90 transition-colors duration-500 ease-swift group-hover:text-clay">
                          {s.name}
                          {s.href && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 12 12"
                              fill="none"
                              aria-hidden
                              className="shrink-0 opacity-0 transition-all duration-500 ease-swift group-hover:translate-x-[2px] group-hover:-translate-y-[1px] group-hover:opacity-100"
                            >
                              <path
                                d="M2.5 9.5 9.5 2.5M9.5 2.5H4M9.5 2.5V8"
                                stroke="currentColor"
                                strokeWidth="1.1"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </h4>
                        <div className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                          {s.year}
                        </div>
                      </div>
                      <p className="text-[0.875rem] leading-relaxed text-muted sm:col-span-7">
                        {s.note}
                      </p>
                      <div className="font-mono text-[0.68rem] text-dim sm:col-span-2 sm:text-right">
                        {s.stack}
                      </div>
                    </Row>
                  )
                })()}
              </Reveal>
            ))}
            <div className="h-px bg-white/[0.055]" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  )
}
