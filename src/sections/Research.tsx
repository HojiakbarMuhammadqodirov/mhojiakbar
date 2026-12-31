import { Reveal, RevealWords } from '../components/Reveal'
import { conference, experience, papers, research, researchShots } from '../data/projects'

/* The author list prints his name as the papers spell it. */
const SELF = 'Hojiakbar Muhammadqodirov'

export function Research() {
  return (
    <section id="research" className="relative isolate overflow-hidden py-30 sm:py-42">
      <div className="graticule pointer-events-none absolute inset-0 -z-20" aria-hidden />
      <div
        className="well-clay pointer-events-none absolute -right-[8%] top-[6%] -z-10 h-[62vmin] w-[62vmin] opacity-60"
        aria-hidden
      />

      <div className="bay">
        {/* ------------------------------------------------------------ head */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <Reveal y={16}>
              <span className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="h-1 w-1 rounded-full bg-water" />
                <span className="eyebrow">02 — Research</span>
              </span>
            </Reveal>

            <h2 className="mt-7 font-display text-d2 font-light text-ink">
              <RevealWords text="Research assistant." delay={80} />
            </h2>
          </div>

          <div className="lg:col-span-6 lg:self-end">
            {research.map((r, i) => (
              <Reveal key={r.org} delay={160 + i * 90} y={18}>
                <div className="rule" />
                <div className="py-6">
                  <h3 className="font-display text-[1.2rem] leading-snug tracking-tight text-ink">
                    {r.org}
                  </h3>
                  <div className="mt-2 font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] text-dim">
                    {r.role} · {r.orgShort}
                  </div>
                  <p className="mt-3 max-w-[56ch] text-pretty text-[0.95rem] font-light leading-relaxed text-muted">
                    {r.topic}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* --------------------------------------------------------- gallery */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-20 lg:gap-7">
          {researchShots.map((shot, i) => (
            <Reveal key={shot.src} delay={(i % 2) * 110} y={26}>
              <figure>
                <div className="shell">
                  <div className="plate aspect-[4/3] w-full">
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      width={1600}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-3.5 px-2 text-[0.9rem] font-light text-muted">
                  {shot.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        {/* These are not lab photographs, and a reader has to be told so. */}
        <p className="mt-6 px-2 text-[0.85rem] font-light leading-relaxed text-dim">
          Illustrations of the method on a synthetic field, not the laboratory&rsquo;s code or
          measurements.
        </p>

        {/* ---------------------------------------------------------- papers */}
        <div className="mt-24 grid grid-cols-1 gap-10 sm:mt-30 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Reveal y={16}>
              <span className="inline-flex items-center rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="eyebrow">Papers</span>
              </span>
              <h3 className="mt-6 max-w-[14ch] text-balance font-display text-d3 leading-[1.14] tracking-tight text-ink">
                Co-author of three papers
              </h3>
              <p className="mt-5 max-w-[38ch] text-pretty text-[0.92rem] font-light leading-relaxed text-muted">
                Presented at the national conference “{conference.name}”.
              </p>
              <p className="mt-4 max-w-[38ch] text-[0.85rem] font-light leading-relaxed text-dim">
                {conference.host}, {conference.place}, {conference.date}. Published in Uzbek; a
                certificate is on file for each.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="rule" />
            {papers.map((p, i) => (
              <Reveal key={p.doi} delay={i * 70} y={18}>
                <article className="py-8">
                  <h4 className="max-w-[44ch] text-balance font-display text-[1.3rem] leading-[1.28] tracking-tight text-ink sm:text-[1.45rem]">
                    {p.title}
                  </h4>
                  <p lang="uz" className="mt-3 max-w-[68ch] text-pretty text-[0.88rem] font-light leading-relaxed text-dim">
                    {p.original}
                  </p>
                  <p className="mt-4 text-[0.92rem] font-light leading-relaxed text-muted">
                    {p.authors.map((a, n) => (
                      <span key={a}>
                        {n > 0 && ', '}
                        <span className={a === SELF ? 'text-clay' : undefined}>{a}</span>
                      </span>
                    ))}
                  </p>
                  <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2 font-mono text-[0.72rem] text-dim">
                    <span>pp. {p.pages}</span>
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-muted underline decoration-white/20 underline-offset-4 transition-colors duration-500 ease-swift hover:text-clay hover:decoration-clay/60"
                    >
                      doi.org/{p.doi}
                    </a>
                  </div>
                </article>
                <div className="rule" />
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------------- ledger */}
        <div className="mt-24 grid grid-cols-1 gap-10 sm:mt-30 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Reveal y={16}>
              <span className="inline-flex items-center rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="eyebrow">Experience</span>
              </span>
              <h3 className="mt-6 max-w-[14ch] text-balance font-display text-d3 leading-[1.14] tracking-tight text-ink">
                Alongside the research
              </h3>
              <p className="mt-4 max-w-[26ch] text-[0.88rem] font-light leading-relaxed text-dim">
                Five other posts, most recent first.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-9">
            <div className="rule" />
            {experience.map((e, i) => (
              <Reveal key={e.role} delay={i * 70} y={18}>
                <div className="grid grid-cols-1 gap-x-8 gap-y-3 py-7 sm:grid-cols-12 sm:py-8">
                  <div className="font-mono text-micro uppercase tabular-nums text-dim sm:col-span-2 sm:pt-1.5">
                    {e.period}
                  </div>

                  <div className="sm:col-span-4">
                    <div className="max-w-[22ch] text-balance font-display text-[1.12rem] leading-[1.26] tracking-tight text-ink">
                      {e.role}
                    </div>
                    <div className="mt-1.5 max-w-[28ch] text-[0.85rem] font-light leading-snug text-dim">
                      {e.org}
                    </div>
                  </div>

                  <p className="max-w-[58ch] text-pretty text-[0.94rem] font-light leading-relaxed text-muted sm:col-span-6">
                    {e.body}
                  </p>
                </div>
                <div className="rule" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
