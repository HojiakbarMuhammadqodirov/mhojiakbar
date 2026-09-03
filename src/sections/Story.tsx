import { Reveal, RevealWords } from '../components/Reveal'
import { Portrait3D } from '../three/Lazy'
import { profile } from '../data/profile'

/**
 * Where and when, and nothing more. This section used to carry four
 * autobiographical chapters; it is now a plain record, so the work above it
 * does the talking.
 */
export function Story() {
  const now = profile.path[profile.path.length - 1]

  return (
    <section id="story" className="relative py-30 sm:py-42">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.09),transparent)' }}
        aria-hidden
      />

      <div className="bay">
        {/* ------------------------------------------------------- header */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="h-1 w-1 rounded-full bg-clay" />
                <span className="eyebrow">03 — Path</span>
              </span>
            </Reveal>

            <h2 className="mt-7 font-display text-d2 font-light text-balance">
              <RevealWords text="Namangan, Tashkent," delay={60} />
              <br />
              <span className="text-clay">
                <RevealWords text="Fergana, Tashkent." delay={220} />
              </span>
            </h2>
          </div>

          <div className="flex items-end lg:col-span-5">
            <Reveal delay={280}>
              <p className="max-w-[40ch] text-pretty text-lede font-light text-muted">
                Four cities and four schools, ending at a desk in Tashkent. The dates are the
                whole of it.
              </p>
            </Reveal>
          </div>
        </div>

        {/* --------------------------------------------------- main body */}
        <div className="mt-20 grid grid-cols-1 gap-14 lg:mt-30 lg:grid-cols-12 lg:gap-16">
          {/* Portrait */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <div className="shell">
                  <div className="plate aspect-[4/5] w-full">
                    <div className="well-clay absolute inset-0 opacity-60" aria-hidden />
                    <Portrait3D className="absolute inset-0" />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                      <div>
                        <div className="font-mono text-micro uppercase text-dim">Currently</div>
                        <div className="mt-1.5 font-mono text-[0.82rem] text-muted">
                          {profile.university.short} · {now.place}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-micro uppercase text-dim">Since</div>
                        <div className="mt-1.5 font-display text-[1.35rem] leading-none text-ink">
                          {profile.university.from}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={140}>
                <div className="mt-4 flex items-center gap-3 px-1">
                  <span className="h-px flex-1 bg-white/[0.07]" />
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim">
                    Move your cursor across
                  </span>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Timeline */}
          <div className="lg:col-span-7">
            <ol>
              {profile.path.map((p, i) => (
                <li key={`${p.year}-${p.place}`}>
                  <Reveal y={16} delay={i * 60}>
                    <div className="grid grid-cols-[3.4rem_1fr] gap-x-5 border-t border-white/[0.055] py-5 sm:grid-cols-[4.5rem_7.5rem_1fr] sm:gap-x-7">
                      <span className="font-mono text-micro tabular-nums text-clay">{p.year}</span>
                      <span className="font-mono text-micro uppercase text-muted">{p.place}</span>
                      <span className="text-pretty leading-relaxed text-muted/90 max-sm:col-span-2 max-sm:mt-2">
                        {p.line}
                      </span>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <div className="h-px bg-white/[0.055]" aria-hidden />

            {/* Current study, given its own weight. */}
            <Reveal y={18} delay={120}>
              <div className="mt-10 shell">
                <div className="plate p-6 sm:p-8">
                  <div className="flex items-baseline gap-3">
                    <span className="eyebrow">Reading now</span>
                    <span className="h-px flex-1 bg-white/[0.06]" />
                    <span className="font-mono text-micro tabular-nums text-clay">
                      {profile.university.from}—
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-d3 font-light leading-tight text-ink">
                    {profile.university.name}
                  </h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
                    {profile.university.major}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
