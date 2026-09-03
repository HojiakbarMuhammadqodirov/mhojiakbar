import { useEffect, useMemo, useRef, useState } from 'react'
import { Reveal, RevealWords, useInView } from '../components/Reveal'
import { research, experience } from '../data/projects'

/* ------------------------------------------------------------------ atoms */

const CLAY = '#E5A063'
const WATER = '#63D3DE'
const INK = '#F4F3EF'
const MUTED = '#9AA0AC'

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

/** Hermite smoothstep — gives the trapezoids soft shoulders instead of corners. */
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Smooth trapezoidal membership: rises a→b, sits at 1 across b→c, falls c→d. */
const trapezoid = (x: number, a: number, b: number, c: number, d: number) =>
  x <= a || x >= d ? 0 : x < b ? smoothstep(a, b, x) : x <= c ? 1 : 1 - smoothstep(c, d, x)

/**
 * A — the value. "About 4 tonnes a hectare", over a 0–8 t/ha domain.
 * B — the confidence in that value. "Likely", over a 0–1 certainty domain.
 * Both are read at the same normalised probe position, which is the point:
 * one probe, two independent readings.
 */
const muA = (p: number) => trapezoid(p * 8, 2.5, 3.7, 4.35, 5.7)
const muB = (p: number) => trapezoid(p, 0.42, 0.68, 0.85, 1)

const grade = (m: number) =>
  m >= 0.985 ? 'full' : m >= 0.6 ? 'strong' : m >= 0.25 ? 'partial' : m > 0.01 ? 'edge' : 'none'

/** Enter/exit visibility — used to park the animation loop when off screen. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => setOn(entries[0].isIntersecting), {
      threshold: 0.12,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return [ref, on] as const
}

function useMedia(query: string, fallback = false) {
  const [match, setMatch] = useState(fallback)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setMatch(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])
  return match
}

/* ------------------------------------------------------ curve geometry */

/*
 * The chart draws with preserveAspectRatio="none" over a fixed CSS height, so
 * the viewBox is a pure coordinate space: every stroke carries
 * vector-effect="non-scaling-stroke" and stays a true hairline at any width.
 * Nothing inside is a circle or a glyph, so nothing can be squashed.
 */
const VB_W = 1000
const VB_H = 400
const PX0 = 10
const PX1 = 990
const A_TOP = 34
const A_BASE = 186
const B_TOP = 238
const B_BASE = 390

const px = (p: number) => PX0 + p * (PX1 - PX0)
const py = (m: number, base: number, top: number) => base - m * (base - top)

/** Samples a membership function and joins it with Catmull-Rom cubics. */
function curve(mu: (p: number) => number, base: number, top: number) {
  const N = 48
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= N; i++) {
    const p = i / N
    pts.push([px(p), py(mu(p), base, top)])
  }

  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/* ------------------------------------------------------------- readout */

function Readout({
  tag,
  tone,
  value,
  unit,
  quality,
  membership,
}: {
  tag: string
  tone: 'clay' | 'water'
  value: string
  unit: string
  quality: string
  membership: number
}) {
  const clay = tone === 'clay'
  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
      <div className={`eyebrow ${clay ? 'text-clay/75' : 'text-water/75'}`}>{tag}</div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-[1.7rem] leading-none tracking-tight text-ink tabular-nums sm:text-[2rem]">
          {value}
        </span>
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-dim">{unit}</span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="font-mono text-[0.7rem] tabular-nums text-muted">
          μ {membership.toFixed(2)}
        </span>
        <span className="relative block h-[2px] flex-1 overflow-hidden rounded-full bg-white/[0.08]">
          <span
            className={`absolute inset-0 origin-left rounded-full ${clay ? 'bg-clay' : 'bg-water'}`}
            style={{ transform: `scaleX(${clamp(membership, 0, 1)})` }}
          />
        </span>
        <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
          {quality}
        </span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Z diagram */

function ZDiagram() {
  const [plateRef, plateSeen] = useInView<HTMLDivElement>()
  const [slider, onScreen] = useOnScreen<HTMLDivElement>()

  const fine = useMedia('(hover: hover) and (pointer: fine)', true)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')

  const [probe, setProbe] = useState(0.5)
  const [engaged, setEngaged] = useState(false)
  const dragging = useRef(false)

  /* A fine pointer fires far faster than the screen refreshes, and every event
     would otherwise re-render two Catmull-Rom paths and ~20 SVG nodes. Keep the
     latest x in a ref and let one frame do the work. */
  const pendingX = useRef<number | null>(null)
  const moveRaf = useRef(0)

  const pathA = useMemo(() => curve(muA, A_BASE, A_TOP), [])
  const pathB = useMemo(() => curve(muB, B_BASE, B_TOP), [])

  const sweeping = onScreen && !reduced && !fine && !engaged

  /* Slow automatic sweep for touch, throttled to ~25 updates a second and
     parked entirely whenever the chart is off screen. */
  useEffect(() => {
    if (!sweeping) return
    let raf = 0
    let last = 0
    const t0 = performance.now()
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 40) return
      last = t
      setProbe(0.5 + 0.4 * Math.sin(((t - t0) / 7200) * Math.PI * 2))
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [sweeping])

  const track = (clientX: number) => {
    const el = slider.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.width <= 0) return
    const frac = (clientX - r.left) / r.width
    const lo = PX0 / VB_W
    const hi = PX1 / VB_W
    setProbe(clamp((frac - lo) / (hi - lo), 0, 1))
  }

  const cancelQueued = () => {
    if (moveRaf.current) cancelAnimationFrame(moveRaf.current)
    moveRaf.current = 0
    pendingX.current = null
  }

  /** Coalesces a burst of pointer events down to one state write per frame. */
  const queueTrack = (clientX: number) => {
    pendingX.current = clientX
    if (moveRaf.current) return
    moveRaf.current = requestAnimationFrame(() => {
      moveRaf.current = 0
      const x = pendingX.current
      pendingX.current = null
      if (x !== null) track(x)
    })
  }

  useEffect(
    () => () => {
      if (moveRaf.current) cancelAnimationFrame(moveRaf.current)
    },
    [],
  )

  /* Keyboard stays immediate: one key, one discrete step, no frame to wait for. */
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.05 : 0.0125
    let next: number | null = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = probe - step
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = probe + step
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = 1
    if (next === null) return
    e.preventDefault()
    setEngaged(true)
    setProbe(clamp(next, 0, 1))
  }

  const yieldValue = probe * 8
  const mA = muA(probe)
  const mB = muB(probe)
  const cx = px(probe)
  const yA = py(mA, A_BASE, A_TOP)
  const yB = py(mB, B_BASE, B_TOP)

  return (
    <div className="shell h-full">
      <div ref={plateRef} className="plate flex h-full flex-col">
        {/* --------------------------------------------------- header strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="font-mono text-[0.78rem] tracking-[0.06em] text-muted">
            Z <span className="text-dim">=</span> ( <span className="text-clay">A</span>
            <span className="text-dim">,</span> <span className="text-water">B</span> )
          </div>
          <div className="font-mono text-micro uppercase text-dim">
            {reduced || fine ? 'Hover or use ← →' : 'Sweeping'}
            <span className="mx-2 text-white/15">/</span>
            <span className="tabular-nums text-muted">p {probe.toFixed(2)}</span>
          </div>
        </div>

        {/* -------------------------------------------------------- the plot */}
        <div
          ref={slider}
          role="slider"
          tabIndex={0}
          aria-orientation="horizontal"
          aria-label="Z-number probe. Move across the domain to read the value curve A and the confidence curve B."
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(probe * 100)}
          aria-valuetext={`A, value ${yieldValue.toFixed(2)} tonnes per hectare at membership ${mA.toFixed(2)}. B, confidence ${probe.toFixed(2)} at membership ${mB.toFixed(2)}.`}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            dragging.current = true
            setEngaged(true)
            e.currentTarget.setPointerCapture(e.pointerId)
            cancelQueued()
            track(e.clientX)
          }}
          onPointerMove={(e) => {
            if (fine || dragging.current) queueTrack(e.clientX)
          }}
          onPointerUp={(e) => {
            dragging.current = false
            e.currentTarget.releasePointerCapture(e.pointerId)
          }}
          onPointerCancel={() => {
            dragging.current = false
          }}
          className="relative select-none px-0 md:cursor-ew-resize"
          style={{ touchAction: 'pan-y' }}
        >
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            preserveAspectRatio="none"
            className="block h-[220px] w-full sm:h-[262px] lg:h-[292px]"
            aria-hidden
          >
            <defs>
              <linearGradient id="rz-fill-a" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CLAY} stopOpacity="0.30" />
                <stop offset="58%" stopColor={CLAY} stopOpacity="0.075" />
                <stop offset="100%" stopColor={CLAY} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="rz-fill-b" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={WATER} stopOpacity="0.26" />
                <stop offset="58%" stopColor={WATER} stopOpacity="0.065" />
                <stop offset="100%" stopColor={WATER} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* quartile hairlines */}
            <g stroke={INK} strokeOpacity="0.05" vectorEffect="non-scaling-stroke">
              {[0.25, 0.5, 0.75].map((q) => (
                <line key={q} x1={px(q)} y1={A_TOP} x2={px(q)} y2={B_BASE} vectorEffect="non-scaling-stroke" />
              ))}
            </g>

            {/* μ = 1 ceilings */}
            <g stroke={INK} strokeOpacity="0.07" strokeDasharray="2 6" vectorEffect="non-scaling-stroke">
              <line x1={PX0} y1={A_TOP} x2={PX1} y2={A_TOP} vectorEffect="non-scaling-stroke" />
              <line x1={PX0} y1={B_TOP} x2={PX1} y2={B_TOP} vectorEffect="non-scaling-stroke" />
            </g>

            {/* baselines */}
            <g stroke={INK} strokeOpacity="0.14" vectorEffect="non-scaling-stroke">
              <line x1={PX0} y1={A_BASE} x2={PX1} y2={A_BASE} vectorEffect="non-scaling-stroke" />
              <line x1={PX0} y1={B_BASE} x2={PX1} y2={B_BASE} vectorEffect="non-scaling-stroke" />
            </g>

            {/* curves */}
            <g
              style={{
                opacity: plateSeen ? 1 : 0,
                transition: 'opacity 1100ms cubic-bezier(0.16,1,0.3,1) 140ms',
              }}
            >
              <path d={`${pathA} Z`} fill="url(#rz-fill-a)" />
              <path
                d={pathA}
                fill="none"
                stroke={CLAY}
                strokeOpacity="0.9"
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path d={`${pathB} Z`} fill="url(#rz-fill-b)" />
              <path
                d={pathB}
                fill="none"
                stroke={WATER}
                strokeOpacity="0.9"
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>

            {/* membership tie-lines back to the axis */}
            <g strokeDasharray="2 4" vectorEffect="non-scaling-stroke">
              <line
                x1={PX0}
                y1={yA}
                x2={cx}
                y2={yA}
                stroke={CLAY}
                strokeOpacity="0.45"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={PX0}
                y1={yB}
                x2={cx}
                y2={yB}
                stroke={WATER}
                strokeOpacity="0.45"
                vectorEffect="non-scaling-stroke"
              />
            </g>

            {/* the readout line — one probe crossing both panels */}
            <g transform={`translate(${cx} 0)`}>
              <line
                x1="0"
                y1="16"
                x2="0"
                y2={B_BASE + 4}
                stroke={INK}
                strokeOpacity="0.3"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1={yA - 7}
                x2="0"
                y2={yA + 7}
                stroke={CLAY}
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1={yB - 7}
                x2="0"
                y2={yB + 7}
                stroke={WATER}
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          {/* Panel captions live in HTML so the type never scales with the box. */}
          <span className="pointer-events-none absolute left-5 top-1 font-mono text-micro uppercase text-clay/70 sm:left-6">
            A · value
          </span>
          <span className="pointer-events-none absolute left-5 top-[53%] font-mono text-micro uppercase text-water/70 sm:left-6">
            B · confidence
          </span>
          <span className="pointer-events-none absolute right-5 top-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim sm:right-6">
            about 4 t/ha
          </span>
          <span className="pointer-events-none absolute right-5 top-[53%] font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim sm:right-6">
            likely
          </span>
        </div>

        {/* ----------------------------------------------------- live readout */}
        <div className="mt-2 grid grid-cols-1 gap-px border-t border-white/[0.055] bg-white/[0.045] sm:grid-cols-2">
          <div className="bg-surface/95">
            <Readout
              tag="A · the value"
              tone="clay"
              value={yieldValue.toFixed(2)}
              unit="t / ha"
              quality={grade(mA)}
              membership={mA}
            />
          </div>
          <div className="bg-surface/95">
            <Readout
              tag="B · the confidence"
              tone="water"
              value={probe.toFixed(2)}
              unit="certainty"
              quality={grade(mB)}
              membership={mB}
            />
          </div>
        </div>

        {/* --------------------------------------------------------- caption */}
        <div className="mt-auto px-5 pb-6 pt-6 sm:px-6 sm:pb-7">
          <div className="rule" />
          <p className="mt-5 max-w-[62ch] text-pretty text-[0.94rem] font-light leading-relaxed text-muted">
            <span className="text-clay">A</span> is what the number is —{' '}
            <span className="text-ink">about four tonnes a hectare</span>.{' '}
            <span className="text-water">B</span> is how far you should trust it —{' '}
            <span className="text-ink">likely</span>. Move the probe and the two readings change
            independently, because they are measuring different things. A single figure quietly
            throws the second one away; a Z-number makes you carry it.
          </p>
          <p className="mt-3.5 max-w-[62ch] text-pretty text-[0.9rem] font-light leading-relaxed text-dim">
            It is the habit I kept: wherever a system has to report a number it is not sure of,
            show the confidence beside it rather than folding both into one fabricated percentage.
          </p>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------- the divergence chart */

const BF_W = 600
const BF_H = 250
const BF_TOP = 26
const BF_BASE = 216
const SALINITY = ['0 – 2', '2 – 4', '4 – 8', '8 +']
const MODEL = [92, 90, 88, 86]
const FIELD = [90, 79, 58, 41]

const bfx = (i: number) => ((i + 0.5) / 4) * BF_W
const bfy = (v: number) => BF_BASE - (v / 100) * (BF_BASE - BF_TOP)

function Divergence() {
  const [ref, seen] = useInView<HTMLDivElement>()

  const modelLine = MODEL.map((v, i) => `${bfx(i).toFixed(1)} ${bfy(v).toFixed(1)}`).join(' L')
  const fieldLine = FIELD.map((v, i) => `${bfx(i).toFixed(1)} ${bfy(v).toFixed(1)}`).join(' L')
  const band =
    `M${modelLine} ` +
    `L${[...FIELD].reverse().map((v, i) => `${bfx(3 - i).toFixed(1)} ${bfy(v).toFixed(1)}`).join(' L')} Z`

  return (
    <div className="shell h-full">
      <div ref={ref} className="plate flex h-full flex-col">
        <div className="px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
          <div className="eyebrow">What the field returned</div>
          <h3 className="mt-3 font-display text-d3 leading-tight tracking-tight text-ink">
            Fergana Valley, saline soil
          </h3>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-2.5">
              <span className="h-px w-5 bg-clay" />
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                model, as implemented
              </span>
            </span>
            <span className="flex items-center gap-2.5">
              <span className="h-px w-5 bg-muted" />
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                field return
              </span>
            </span>
          </div>
        </div>

        <div className="px-5 sm:px-6">
          {/* Stated before the chart, not after it: the numbers below are a shape,
              not the study's figures, and a reader has to know that going in. */}
          <p className="mb-3.5 font-mono text-[0.68rem] uppercase leading-relaxed tracking-[0.16em] text-muted">
            Illustrative — the shape of the gap, not the study&rsquo;s figures.
          </p>

          <svg
            viewBox={`0 0 ${BF_W} ${BF_H}`}
            preserveAspectRatio="none"
            className="block h-[152px] w-full sm:h-[178px]"
            aria-hidden
          >
            <line
              x1="0"
              y1={BF_BASE}
              x2={BF_W}
              y2={BF_BASE}
              stroke={INK}
              strokeOpacity="0.14"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1={BF_TOP}
              x2={BF_W}
              y2={BF_TOP}
              stroke={INK}
              strokeOpacity="0.06"
              strokeDasharray="2 6"
              vectorEffect="non-scaling-stroke"
            />

            <g
              style={{
                opacity: seen ? 1 : 0,
                transition: 'opacity 1000ms cubic-bezier(0.16,1,0.3,1) 160ms',
              }}
            >
              <path d={band} fill={CLAY} fillOpacity="0.07" />

              <path
                d={`M${fieldLine}`}
                fill="none"
                stroke={MUTED}
                strokeOpacity="0.85"
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M${modelLine}`}
                fill="none"
                stroke={CLAY}
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              {MODEL.map((v, i) => (
                <line
                  key={`m${i}`}
                  x1={bfx(i)}
                  y1={bfy(v) - 5}
                  x2={bfx(i)}
                  y2={bfy(v) + 5}
                  stroke={CLAY}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {FIELD.map((v, i) => (
                <line
                  key={`f${i}`}
                  x1={bfx(i)}
                  y1={bfy(v) - 5}
                  x2={bfx(i)}
                  y2={bfy(v) + 5}
                  stroke={MUTED}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {/* the gap the algorithm could not explain */}
              <line
                x1={bfx(3)}
                y1={bfy(MODEL[3])}
                x2={bfx(3)}
                y2={bfy(FIELD[3])}
                stroke={CLAY}
                strokeOpacity="0.55"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          <div className="mt-3 grid grid-cols-4">
            {SALINITY.map((s) => (
              <span
                key={s}
                className="text-center font-mono text-[0.62rem] uppercase tracking-[0.12em] text-dim"
              >
                {s}
              </span>
            ))}
          </div>
          <div className="mt-2 text-center font-mono text-[0.6rem] uppercase tracking-[0.16em] text-dim">
            soil salinity · dS / m
          </div>
        </div>

        <div className="mt-auto px-5 pb-6 pt-7 sm:px-6 sm:pb-7">
          <div className="rule" />
          <p className="mt-5 max-w-[52ch] text-pretty text-[0.94rem] font-light leading-relaxed text-muted">
            The formulas were implemented correctly and the outputs were still significantly off.
            The model held its prediction nearly flat across salinity classes. The ground did not.
            I rebuilt the algorithm with regional salinity coefficients embedded in the calculation
            itself, rather than bolted on as a correction afterwards.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- section */

type ResearchEntry = (typeof research)[number]

export function Research() {
  /* The data file owns how many studies exist; this section must not throw if
     it ever ships fewer than two. */
  const zwork: ResearchEntry | undefined = research[0]
  const second: ResearchEntry | undefined = research[1]

  if (!zwork) return null

  return (
    <section id="research" className="relative isolate overflow-hidden py-30 sm:py-42">
      <div className="graticule pointer-events-none absolute inset-0 -z-20" aria-hidden />
      <div
        className="well-clay pointer-events-none absolute -right-[8%] top-[6%] -z-10 h-[62vmin] w-[62vmin] opacity-60"
        aria-hidden
      />

      <div className="bay">
        {/* ------------------------------------------------------------ head */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal y={16}>
              <span className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 ring-1 ring-white/[0.07]">
                <svg width="14" height="8" viewBox="0 0 14 8" fill="none" aria-hidden>
                  <circle cx="3.5" cy="4" r="2.6" stroke={CLAY} strokeWidth="1" />
                  <circle cx="10.5" cy="4" r="2.6" stroke={WATER} strokeWidth="1" />
                </svg>
                <span className="eyebrow">02 — Research</span>
              </span>
            </Reveal>

            <h2 className="mt-7 font-display text-d2 font-light text-ink">
              <RevealWords text="A number, and how much to trust it." delay={80} />
            </h2>

            <Reveal delay={220} y={20}>
              <p className="mt-7 max-w-[54ch] text-pretty text-lede font-light text-muted">
                A PhD project modelling land productivity under uncertainty. The mathematics is
                Z-numbers: every quantity carries a second quantity beside it — how much confidence
                you have in the first. I wrote the C++ that computed both.
              </p>
            </Reveal>
          </div>

          <Reveal delay={280} y={20} className="lg:col-span-5 lg:self-end">
            <div className="rule" />
            <dl className="mt-6 space-y-4">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <dt className="w-20 shrink-0 font-mono text-micro uppercase text-dim">Where</dt>
                <dd className="text-[0.95rem] font-light text-ink">{zwork.org}</dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <dt className="w-20 shrink-0 font-mono text-micro uppercase text-dim">Role</dt>
                <dd className="text-[0.95rem] font-light text-ink">{zwork.role}</dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <dt className="w-20 shrink-0 font-mono text-micro uppercase text-dim">Topic</dt>
                <dd className="max-w-[36ch] text-[0.95rem] font-light text-muted">{zwork.topic}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        {/* ------------------------------------------------- diagram + story */}
        <div className="mt-16 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-12 lg:gap-7">
          <Reveal y={30} className="lg:col-span-7">
            <ZDiagram />
          </Reveal>

          <Reveal delay={120} y={30} className="lg:col-span-5">
            <div className="shell h-full">
              <div className="plate flex h-full flex-col px-5 py-7 sm:px-7 sm:py-8">
                <div className="eyebrow text-clay/70">{zwork.orgShort}</div>

                <p className="mt-6 max-w-[46ch] text-pretty text-[1rem] font-light leading-relaxed text-muted">
                  {zwork.body}
                </p>

                <div className="my-8 rule" />

                <div className="flex items-start gap-4">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-clay" />
                  <p className="max-w-[30ch] text-balance font-display text-[1.28rem] leading-[1.32] tracking-tight text-ink sm:text-[1.45rem]">
                    {zwork.lesson}
                  </p>
                </div>

                <div className="mt-auto pt-9">
                  <div className="rule" />
                  <div className="mt-5 flex flex-wrap gap-2">
                    {['C++', 'Z-numbers', 'Fuzzy sets', 'Soil salinity'].map((t) => (
                      <span
                        key={t}
                        className="rounded-full px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim ring-1 ring-white/[0.07] transition-colors duration-500 ease-swift hover:text-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* --------------------------------------------- divergence + second */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          <Reveal y={30} className={second ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <Divergence />
          </Reveal>

          {second && (
            <Reveal delay={120} y={30} className="lg:col-span-7">
              <div className="shell h-full">
                <div className="plate flex h-full flex-col px-5 py-7 sm:px-7 sm:py-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <div className="eyebrow text-water/70">Second study</div>
                    <div className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                      {second.orgShort}
                    </div>
                  </div>

                  <h3 className="mt-6 max-w-[26ch] text-balance font-display text-d3 leading-[1.2] tracking-tight text-ink">
                    {second.topic}
                  </h3>

                  <div className="mt-5 flex flex-wrap items-baseline gap-x-3 text-[0.9rem] font-light text-muted">
                    <span className="text-ink">{second.role}</span>
                    <span className="text-white/15">/</span>
                    <span>{second.org}</span>
                  </div>

                  <p className="mt-6 max-w-[54ch] text-pretty text-[0.98rem] font-light leading-relaxed text-muted">
                    {second.body}
                  </p>

                  <div className="mt-auto pt-9">
                    <div className="rule" />
                    <div className="mt-5 flex items-start gap-4">
                      <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-water" />
                      <p className="max-w-[34ch] text-balance font-display text-[1.15rem] leading-[1.34] tracking-tight text-ink sm:text-[1.3rem]">
                        {second.lesson}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          )}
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
                Four posts held while studying, in the order they happened.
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
