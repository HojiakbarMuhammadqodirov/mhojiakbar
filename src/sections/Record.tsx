import { Reveal, RevealWords, useInView } from '../components/Reveal'
import { honours, offers, scores, type Honour, type Offer } from '../data/credentials'

/* ------------------------------------------------------------------ atoms */

/**
 * A hairline meter. Width is never touched — it draws with scaleX from a left
 * origin so a screen full of these costs one composite and zero layout.
 * `seen` is owned by the enclosing row so the observer watches a real box.
 */
function Bar({
  ratio,
  seen,
  tone,
  delay = 0,
  tall = false,
}: {
  ratio: number
  seen: boolean
  tone: 'clay' | 'water' | 'ink'
  delay?: number
  tall?: boolean
}) {
  const fill =
    tone === 'clay' ? 'bg-clay' : tone === 'water' ? 'bg-water' : 'bg-ink/70'

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-white/[0.055] ${tall ? 'h-[5px]' : 'h-[3px]'}`}
      aria-hidden
    >
      <div
        className={`h-full w-full rounded-full ${fill}`}
        style={{
          transform: `scaleX(${seen ? ratio : 0})`,
          transformOrigin: 'left center',
          transition: `transform 1500ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
          willChange: seen ? 'auto' : 'transform',
        }}
      />
    </div>
  )
}

/** One labelled section score: name, figure, meter, footnote. */
function ScoreLine({
  label,
  value,
  outOf,
  ratio,
  note,
  tone,
  delay = 0,
}: {
  label: string
  value: string
  outOf: string
  ratio: number
  note?: string
  tone: 'clay' | 'water' | 'ink'
  delay?: number
}) {
  const [ref, seen] = useInView<HTMLDivElement>()

  return (
    <div ref={ref}>
      <div className="flex items-baseline justify-between gap-5">
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          {label}
        </span>
        <span className="font-mono text-[0.8rem] tabular-nums text-ink">
          {value}
          <span className="text-dim"> / {outOf}</span>
        </span>
      </div>
      <div className="mt-2.5">
        <Bar ratio={ratio} seen={seen} tone={tone} delay={delay} />
      </div>
      {note ? (
        <div className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
          {note}
        </div>
      ) : null}
    </div>
  )
}

/** 1px stroke tick. Used only where a document actually backs the claim. */
function Tick() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M2 6.4 4.7 9 10 3"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Drawer pull. Slides out with the row it belongs to. */
function Pull() {
  return (
    <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M2.6 6h6.8M6.6 3.1 9.5 6l-2.9 2.9"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ------------------------------------------------------------ beat 1 rows */

/** A single unfunded offer. Reads as a card being pulled from a drawer. */
function OfferRow({ offer }: { offer: Offer }) {
  const us = offer.country === 'US'

  return (
    <div className="group relative overflow-hidden bg-surface/95">
      <div className="px-5 py-5 transition-transform duration-700 ease-out-expo group-hover:translate-x-[7px] sm:px-7 sm:py-6 md:grid md:grid-cols-12 md:items-center md:gap-6">
        <div className="md:col-span-1">
          <span
            className={`font-mono text-micro uppercase text-dim transition-colors duration-500 ease-swift ${
              us ? 'group-hover:text-clay' : 'group-hover:text-water'
            }`}
          >
            {offer.country}
          </span>
        </div>

        <div className="mt-3 md:col-span-4 md:mt-0">
          <h4 className="font-display text-[1.08rem] leading-snug tracking-[-0.015em] text-ink">
            {offer.university}
          </h4>
          <div className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
            {offer.city}
          </div>
        </div>

        <div className="mt-3 md:col-span-4 md:mt-0">
          <div className="text-[0.92rem] font-light leading-snug text-muted">
            {offer.degree}
          </div>
          <div className="mt-1.5 text-[0.78rem] font-light leading-snug text-dim">
            {offer.route}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 md:col-span-3 md:mt-0 md:justify-end">
          <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] tabular-nums text-muted">
            {offer.intake}
          </span>
          <span
            className={`hidden opacity-0 transition-all duration-700 ease-out-expo group-hover:translate-x-1 group-hover:opacity-100 md:block ${
              us ? 'text-clay' : 'text-water'
            }`}
          >
            <Pull />
          </span>
        </div>
      </div>

      {/* Hairline that draws in under the row on hover. */}
      <span
        aria-hidden
        className={`absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-[900ms] ease-out-expo group-hover:scale-x-100 ${
          us ? 'bg-clay/55' : 'bg-water/55'
        }`}
      />
    </div>
  )
}

/** A funded offer below the lead. Same language, half the volume. */
function FundedCard({ offer }: { offer: Offer }) {
  const s = offer.scholarship
  if (!s) return null

  return (
    <div className="shell h-full ring-clay/[0.13]">
      <div className="plate relative h-full overflow-hidden px-6 py-7 sm:px-7">
        <div aria-hidden className="well-clay pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="h-1 w-1 rounded-full bg-clay" />
            <span className="font-mono text-micro uppercase text-clay">Funded offer</span>
            <span className="hidden h-px w-8 bg-white/10 sm:block" />
            <span className="font-mono text-micro uppercase text-dim">{offer.country}</span>
          </div>

          <div className="mt-5 gradient-clay font-display text-[2.4rem] leading-none tracking-[-0.04em] tabular-nums sm:text-[2.7rem]">
            {s.amount}
          </div>

          <h4 className="mt-5 font-display text-[1.3rem] leading-tight tracking-[-0.02em] text-ink">
            {offer.university}
          </h4>
          <div className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim">
            {offer.city} · {offer.route}
          </div>

          <div className="rule mt-6" />
          <p className="mt-4 text-[0.875rem] font-light leading-relaxed text-muted">{s.detail}</p>

          {offer.verified ? (
            <div className="mt-5 inline-flex items-center gap-2 text-clay">
              <Tick />
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em]">On file</span>
            </div>
          ) : (
            <div className="mt-5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-dim">
              Letter not yet on file
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** The largest funded offer. Given the weight of a full card, not a row. */
function FundedOffer({ offer }: { offer: Offer }) {
  const s = offer.scholarship
  if (!s) return null

  return (
    <div className="shell ring-clay/[0.16]">
      <div className="plate grid gap-px bg-white/[0.05] lg:grid-cols-12">
        {/* ------------------------------------------------- the offer */}
        <div className="relative bg-surface/95 px-6 py-8 sm:px-9 sm:py-10 lg:col-span-7">
          <div className="flex items-center gap-3">
            <span className="h-1 w-1 rounded-full bg-clay" />
            <span className="font-mono text-micro uppercase text-clay">Funded offer</span>
            <span className="hidden h-px w-10 bg-white/10 sm:block" />
            <span className="font-mono text-micro uppercase text-dim">{offer.country}</span>
          </div>

          <h4 className="mt-6 font-display text-[1.9rem] leading-[1.06] tracking-[-0.03em] text-ink sm:text-[2.4rem]">
            {offer.university}
          </h4>
          <div className="mt-2.5 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">
            {offer.city}
          </div>

          <div className="rule mt-7" />

          <dl className="mt-6 space-y-4">
            {[
              { k: 'Degree', v: offer.degree },
              { k: 'Route', v: offer.route },
              { k: 'Intake', v: offer.intake },
            ].map((r) => (
              <div key={r.k} className="sm:flex sm:items-baseline sm:gap-6">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim sm:w-20 sm:shrink-0">
                  {r.k}
                </dt>
                <dd className="mt-1 text-[0.95rem] font-light leading-snug text-muted sm:mt-0">
                  {r.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* -------------------------------------------- the scholarship */}
        <div className="relative overflow-hidden bg-surface/95 px-6 py-8 sm:px-9 sm:py-10 lg:col-span-5">
          <div
            aria-hidden
            className="well-clay pointer-events-none absolute inset-0 opacity-90"
          />
          <div className="relative">
            <span className="font-mono text-micro uppercase text-dim">Awarded</span>

            <div className="mt-5 gradient-clay font-display text-[3.1rem] leading-none tracking-[-0.04em] tabular-nums sm:text-[3.8rem]">
              {s.amount}
            </div>

            <div className="mt-4 font-display text-[1.02rem] leading-snug tracking-[-0.015em] text-ink">
              {s.label}
            </div>

            <p className="mt-3 max-w-[34ch] text-pretty text-[0.88rem] font-light leading-relaxed text-muted">
              {s.detail}
            </p>

            <div className="rule mt-7" />
            {offer.verified ? (
              <div className="mt-4 inline-flex items-center gap-2 text-clay">
                <Tick />
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em]">
                  On file
                </span>
              </div>
            ) : (
              <div className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim">
                Letter not yet on file
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- beat 3 row */

function HonourRow({ item }: { item: Honour }) {
  return (
    <article className="group relative overflow-hidden bg-surface/95">
      <div className="px-5 py-6 transition-transform duration-700 ease-out-expo group-hover:translate-x-[5px] sm:px-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {/* What the certificate itself says — never more than that. */}
          <span className="rounded-full px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted ring-1 ring-white/[0.09]">
            {item.kind}
          </span>
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] tabular-nums text-dim">
            {item.year}
          </span>
          {item.verified ? (
            <span className="ml-auto inline-flex items-center gap-1.5 text-dim transition-colors duration-500 ease-swift group-hover:text-water">
              <Tick />
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em]">
                On file
              </span>
            </span>
          ) : null}
        </div>

        <h4 className="mt-4 font-display text-[1.12rem] leading-snug tracking-[-0.02em] text-ink">
          {item.title}
        </h4>
        <div className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
          {item.issuer}
        </div>
        <p className="mt-3 max-w-[62ch] text-pretty text-[0.9rem] font-light leading-relaxed text-muted">
          {item.detail}
        </p>
      </div>
    </article>
  )
}

/* ---------------------------------------------------------------- section */

export function Record() {
  const money = (a: string) => Number(a.replace(/[^0-9]/g, '')) || 0

  // Largest award leads; the other funded offers sit beneath it, and only the
  // unfunded ones fall through to the compact list.
  const funded = offers
    .filter((o) => o.scholarship)
    .sort((a, b) => money(b.scholarship!.amount) - money(a.scholarship!.amount))
  const lead = funded[0]
  const alsoFunded = funded.slice(1)
  const rest = offers.filter((o) => !o.scholarship)

  const uk = offers.filter((o) => o.country === 'UK').length
  const us = offers.filter((o) => o.country === 'US').length
  const total = funded.reduce((n, o) => n + money(o.scholarship!.amount), 0)

  const counters = [
    { value: offers.length.toString(), label: 'Offers' },
    { value: uk.toString(), label: 'United Kingdom' },
    { value: us.toString(), label: 'United States' },
    { value: `$${total.toLocaleString('en-US')}`, label: `Awarded · ${funded.length} offers` },
  ]

  const [satRef, satSeen] = useInView<HTMLDivElement>()
  const [gpaRef, gpaSeen] = useInView<HTMLDivElement>()

  // A sections list shorter than two entries must not throw. Index access
  // is not width-checked, so widen to `| undefined` and let the guards in
  // the markup drop the block — the `if (!s) return null` shape used above.
  type SatSection = (typeof scores.sat.sections)[number]
  const math: SatSection | undefined = scores.sat.sections[0]
  const verbal: SatSection | undefined = scores.sat.sections[1]

  return (
    <section id="record" className="relative isolate overflow-hidden py-30 sm:py-42">
      <div className="graticule pointer-events-none absolute inset-0 -z-20" aria-hidden />
      <div
        aria-hidden
        className="well-clay pointer-events-none absolute inset-x-0 top-[6%] -z-10 h-[58vmin] opacity-50"
      />
      <div
        aria-hidden
        className="well-water pointer-events-none absolute inset-x-0 bottom-[4%] -z-10 h-[52vmin] opacity-40"
      />

      <div className="bay">
        {/* ================================================== section head */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <Reveal y={16}>
              <div className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <span className="h-1 w-1 rounded-full bg-clay" />
                <span className="eyebrow">04 — The record</span>
              </div>
            </Reveal>

            <h2 className="mt-7 font-display text-d2 font-light text-ink">
              <RevealWords text="Ten offers." className="block text-ink" delay={80} />
              <RevealWords
                text="Every figure on file."
                className="block text-ink/[0.86]"
                delay={220}
              />
            </h2>
          </div>

          <Reveal delay={180} y={18} className="lg:col-span-4">
            <p className="max-w-[42ch] text-pretty text-[0.98rem] font-light leading-relaxed text-muted">
              Nothing below is overstated and nothing is claimed that a document doesn’t
              already state. The routes are printed exactly as the universities wrote them.
            </p>
          </Reveal>
        </div>

        {/* ======================================================= beat 01 */}
        <div className="mt-24 sm:mt-42">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <Reveal y={16}>
                <span className="eyebrow">Offers</span>
                <h3 className="mt-4 font-display text-d3 font-light text-ink">
                  Ten letters, two countries.
                </h3>
                <p className="mt-4 max-w-[54ch] text-pretty text-[0.95rem] font-light leading-relaxed text-muted">
                  Six of the ten are foundation-year entry routes — a preparatory year
                  before the degree begins, stated on every line below. Three arrived
                  funded, and those three are set out first.
                </p>
              </Reveal>
            </div>

            {/* -------------------------------------------- counter strip */}
            <Reveal delay={120} y={16} className="lg:col-span-5">
              <div className="shell">
                <div className="plate flex flex-col gap-px bg-white/[0.045] md:flex-row">
                  {counters.map((c) => (
                    <div
                      key={c.label}
                      className="flex flex-1 items-baseline justify-between gap-3 bg-surface/95 px-5 py-3.5 md:block md:px-4 md:py-4"
                    >
                      <div className="font-display text-[1.5rem] leading-none tracking-[-0.02em] tabular-nums text-ink">
                        {c.value}
                      </div>
                      <div className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-dim md:mt-2.5">
                        {c.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* ----------------------------------------------- funded offers */}
          {lead ? (
            <Reveal delay={60} y={22} className="mt-10 block">
              <FundedOffer offer={lead} />
            </Reveal>
          ) : null}

          {alsoFunded.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {alsoFunded.map((o, i) => (
                <Reveal key={o.id} delay={80 + i * 90} y={18} className="block">
                  <FundedCard offer={o} />
                </Reveal>
              ))}
            </div>
          )}

          {/* ---------------------------------------------- the other seven */}
          <div className="mt-6">
            <div className="shell">
              <div className="plate">
                <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-7">
                  <span className="font-mono text-micro uppercase text-dim">
                    Remaining offers
                  </span>
                  <span className="font-mono text-micro uppercase tabular-nums text-dim">
                    {rest.length.toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="rule" />
                <div className="flex flex-col gap-px bg-white/[0.045]">
                  {rest.map((o, i) => (
                    <Reveal
                      key={o.id}
                      delay={i * 55}
                      y={14}
                      blur={false}
                      className="bg-surface/95"
                    >
                      <OfferRow offer={o} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================= beat 02 */}
        <div className="mt-24 sm:mt-42">
          <Reveal y={16}>
            <span className="eyebrow">Examinations</span>
            <h3 className="mt-4 max-w-[16ch] font-display text-d3 font-light text-ink">
              Sat once. Read as data.
            </h3>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
            {/* --------------------------------------------------- SAT */}
            <Reveal y={20} className="lg:col-span-7">
              <div className="shell h-full">
                <div className="plate flex h-full flex-col px-6 py-8 sm:px-9 sm:py-10">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-5">
                    <div>
                      <span className="eyebrow">SAT</span>
                      <div className="mt-4 flex items-baseline gap-3">
                        <span className="font-display text-[3.4rem] leading-none tracking-[-0.04em] tabular-nums text-ink sm:text-[4.2rem]">
                          {scores.sat.total}
                        </span>
                        <span className="font-mono text-[0.9rem] tabular-nums text-dim">
                          / {scores.sat.outOf}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] tabular-nums text-muted ring-1 ring-white/[0.09]">
                        {scores.sat.percentile} percentile
                      </div>
                      <div className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                        {scores.sat.date}
                      </div>
                    </div>
                  </div>

                  <div className="rule mt-8" />

                  {/* ---------------------------- the perfect Math score */}
                  {math ? (
                    <div
                      ref={satRef}
                      className="relative mt-8 overflow-hidden rounded-xl2 px-5 py-6 ring-1 ring-clay/20 sm:px-6"
                    >
                      <div
                        aria-hidden
                        className="well-clay pointer-events-none absolute inset-0 opacity-70"
                      />
                      <div className="relative">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-clay">
                            {math.label}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-clay ring-1 ring-clay/25">
                            <Tick />
                            <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em]">
                              Perfect score
                            </span>
                          </span>
                        </div>

                        <div className="mt-5 flex items-baseline gap-3">
                          <span className="gradient-clay font-display text-[3rem] leading-none tracking-[-0.04em] tabular-nums sm:text-[3.4rem]">
                            {math.score}
                          </span>
                          <span className="font-mono text-[0.85rem] tabular-nums text-dim">
                            / {math.outOf}
                          </span>
                        </div>

                        <div className="mt-5">
                          <Bar ratio={1} seen={satSeen} tone="clay" delay={140} tall />
                        </div>
                        <div className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] tabular-nums text-muted">
                          {math.percentile} percentile · nothing left on the table
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* ------------------------------ reading & writing */}
                  {verbal ? (
                    <div className="mt-8">
                      <ScoreLine
                        label={verbal.label}
                        value={verbal.score.toString()}
                        outOf={verbal.outOf.toString()}
                        ratio={verbal.score / verbal.outOf}
                        note={`${verbal.percentile} percentile`}
                        tone="ink"
                        delay={220}
                      />
                    </div>
                  ) : null}

                  {/* Anchored to the bottom so the card doesn't end in a
                      dead panel when the column beside it runs longer. */}
                  <div className="mt-auto pt-10">
                    <div className="rule" />
                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                      <span>College Board · digital SAT</span>
                      <span className="text-muted">Score report on file</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* ------------------------------------------- IELTS + GPA */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <Reveal delay={110} y={20}>
                <div className="shell">
                  <div className="plate px-6 py-8 sm:px-8 sm:py-9">
                    <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-4">
                      <div>
                        <span className="eyebrow">IELTS</span>
                        <div className="mt-4 flex items-baseline gap-3">
                          <span className="font-display text-[2.6rem] leading-none tracking-[-0.035em] tabular-nums text-ink">
                            {scores.ielts.overall.toFixed(1)}
                          </span>
                          <span className="font-mono text-[0.85rem] tabular-nums text-dim">
                            / {scores.ielts.outOf.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="rounded-full px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-water ring-1 ring-water/20">
                          CEFR {scores.ielts.cefr}
                        </div>
                        <div className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                          {scores.ielts.date}
                        </div>
                      </div>
                    </div>

                    <div className="rule mt-7" />

                    <div className="mt-7 space-y-5">
                      {scores.ielts.sections.map((s, i) => (
                        <ScoreLine
                          key={s.label}
                          label={s.label}
                          value={s.score.toFixed(1)}
                          outOf={scores.ielts.outOf.toFixed(1)}
                          ratio={s.score / scores.ielts.outOf}
                          tone="water"
                          delay={120 + i * 110}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* ----------------------------------------------- GPA */}
              <Reveal delay={180} y={20}>
                <div className="shell">
                  <div className="plate px-6 py-8 sm:px-8 sm:py-9" ref={gpaRef}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="eyebrow">School GPA</span>
                      <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] tabular-nums text-dim">
                        {scores.gpa.outOf.toFixed(2)}-point scale
                      </span>
                    </div>

                    <div className="mt-5 flex items-baseline gap-3">
                      <span className="font-display text-[2.6rem] leading-none tracking-[-0.035em] tabular-nums text-ink">
                        {scores.gpa.display}
                      </span>
                      <span className="font-mono text-[0.9rem] tabular-nums text-dim">
                        / {scores.gpa.outOf.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-5">
                      <Bar
                        ratio={scores.gpa.value / scores.gpa.outOf}
                        seen={gpaSeen}
                        tone="ink"
                        delay={160}
                      />
                    </div>

                    <div className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] tabular-nums text-muted">
                      {scores.gpa.value.toFixed(3)} out of {scores.gpa.outOf.toFixed(3)}
                    </div>

                    <div className="rule mt-6" />

                    <div className="mt-5 text-[0.9rem] font-light leading-snug text-muted">
                      {scores.gpa.school}
                    </div>
                    <div className="mt-2 text-[0.8rem] font-light leading-snug text-dim">
                      {scores.gpa.note}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        {/* ======================================================= beat 03 */}
        <div className="mt-24 sm:mt-42">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <Reveal y={16}>
                <span className="eyebrow">Honours</span>
                <h3 className="mt-4 max-w-[14ch] font-display text-d3 font-light text-ink">
                  Worded as the paper words it.
                </h3>
                <p className="mt-5 max-w-[38ch] text-pretty text-[0.95rem] font-light leading-relaxed text-muted">
                  Each entry carries the word its certificate uses — participation,
                  contribution, appreciation, selection — so nothing here reads bigger than
                  it was.
                </p>

                <div className="rule mt-8" />

                <div className="mt-6 flex items-center gap-2.5 text-dim">
                  <Tick />
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em]">
                    On file — document held
                  </span>
                </div>
                <p className="mt-3 max-w-[36ch] text-[0.82rem] font-light leading-relaxed text-dim">
                  Entries without that mark are listed all the same; they simply have no
                  scan attached.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-8">
              <Reveal y={20} className="block">
                <div className="shell">
                  <div className="plate">
                    <div className="flex flex-col gap-px bg-white/[0.045]">
                      {honours.map((h, i) => (
                        <Reveal
                          key={h.title}
                          delay={i * 55}
                          y={14}
                          blur={false}
                          className="bg-surface/95"
                        >
                          <HonourRow item={h} />
                        </Reveal>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
