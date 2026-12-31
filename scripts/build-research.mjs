/**
 * Builds the four images in the Research section -> public/research/*.webp
 *
 *   code-znumber, code-salinity   excerpts cut from scripts/research/salinity.cpp
 *   soil-layers, yield-surface    3D views of the grid that program prints
 *
 * The program is compiled and run here, so the pictures always match the code.
 * The field is synthetic: these illustrate the method and are captioned that way.
 * Needs a C++17 compiler on PATH as `c++`.
 */
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const SRC = join(here, 'research', 'salinity.cpp')
const OUT = join(here, '..', 'public', 'research')
mkdirSync(OUT, { recursive: true })

const W = 1600
const H = 1200
const INK = '#F4F3EF'
const MUTED = '#9AA0AC'
const DIM = '#7E8595'
const CLAY = '#E5A063'
const WATER = '#63D3DE'
const MONO = "Menlo, 'DejaVu Sans Mono', Consolas, monospace"

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const save = async (name, body) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="#0A0C12"/>${body}</svg>`
  const { size } = await sharp(Buffer.from(svg), { unlimited: true })
    .webp({ quality: 86, effort: 6 })
    .toFile(join(OUT, `${name}.webp`))
  console.log(`${name}.webp  ${(size / 1024).toFixed(0)} KB`)
}

/* ------------------------------------------------------------------- code */

const source = readFileSync(SRC, 'utf8')
const KEYWORDS = /^(struct|const|constexpr|double|return|if|for|auto|int)$/
const TYPES = /^(Trap|ZNumber|std|size_t|array|clamp|sqrt)$/

/** Just enough C++ highlighting for the excerpts in salinity.cpp. */
function highlight(line) {
  const at = line.indexOf('//')
  const code = at < 0 ? line : line.slice(0, at)
  const out = code.split(/([A-Za-z_]\w*|\d+(?:\.\d+)?)/).map((t) => {
    const fill = KEYWORDS.test(t) ? CLAY : TYPES.test(t) ? WATER : /^\d/.test(t) ? '#FFD6A8' : INK
    return t ? `<tspan fill="${fill}">${esc(t)}</tspan>` : ''
  })
  if (at >= 0) out.push(`<tspan fill="${DIM}">${esc(line.slice(at))}</tspan>`)
  return out.join('')
}

async function code(name, tag) {
  const block = source.match(new RegExp(`// \\[excerpt:${tag}\\]\\n([\\s\\S]*?)// \\[/excerpt\\]`))
  if (!block) throw new Error(`no excerpt "${tag}" in salinity.cpp`)
  const first = source.slice(0, block.index).split('\n').length + 1
  const lines = block[1].trimEnd().split('\n')

  const top = 128
  const step = Math.min(58, (H - top - 40) / lines.length)
  const cols = Math.max(...lines.map((l) => l.length))
  const size = Math.min(step * 0.66, (W - 190) / (cols * 0.602))

  const rows = lines.map((l, i) => {
    const y = top + (i + 0.72) * step
    return `<text x="96" y="${y}" text-anchor="end" fill="${DIM}" fill-opacity="0.6">${first + i}</text>
      <text x="136" y="${y}" xml:space="preserve">${highlight(l)}</text>`
  })
  await save(
    name,
    `<rect width="${W}" height="84" fill="#141821"/>
     <text x="48" y="53" font-family="${MONO}" font-size="28" fill="${MUTED}">salinity.cpp</text>
     <g font-family="${MONO}" font-size="${size.toFixed(1)}">${rows.join('')}</g>`,
  )
}

/* --------------------------------------------------------------------- 3D */

const tmp = mkdtempSync(join(tmpdir(), 'salinity-'))
let grid
try {
  const bin = join(tmp, 'salinity')
  execFileSync('c++', ['-std=c++17', '-O2', '-Wall', '-Wextra', SRC, '-o', bin], { stdio: 'inherit' })
  grid = execFileSync(bin, { encoding: 'utf8' })
    .trim()
    .split('\n')
    .slice(1)
    .map((r) => r.split(',').map(Number))
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
const N = Math.sqrt(grid.length)
const at = (i, j, k) => grid[j * N + i][k]
const EC = [2, 3, 4]
const YIELD = 5
const EC_MAX = 14

/** Low salinity is deep teal, high is pale clay; lightness rises throughout. */
const STOPS = [
  [0, [20, 58, 70]],
  [0.32, [46, 140, 163]],
  [0.62, [229, 160, 99]],
  [1, [255, 226, 190]],
]
function ramp(t) {
  t = Math.max(0, Math.min(1, t))
  const n = STOPS.findIndex(([p]) => p >= t)
  if (n <= 0) return STOPS[0][1]
  const [p0, c0] = STOPS[n - 1]
  const [p1, c1] = STOPS[n]
  return c0.map((v, i) => v + ((c1[i] - v) * (t - p0)) / (p1 - p0))
}
const rgb = (c, k = 1) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(',')})`

/** Isometric projection: x runs down-right, y down-left, z up. */
const projector = (cx, cy, s) => (x, y, z) => [cx + (x - y) * s * 0.866, cy + (x + y - 1) * s * 0.42 - z]
const pts = (list) => list.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')

const LINE = 10
const line = (a, b) =>
  `<polyline points="${pts([a, b])}" fill="none" stroke="#05060A" stroke-opacity="0.34" stroke-width="1.4"/>`

/** One lit surface with a skirt on its two near edges, drawn back to front. */
function surface(P, height, tint, scale, base) {
  const u = (i) => i / (N - 1)
  const V = (i, j) => P(u(i), u(j), height(i, j))
  let out = ''
  for (let d = 0; d <= 2 * (N - 2); d++) {
    for (let i = Math.max(0, d - N + 2); i <= Math.min(d, N - 2); i++) {
      const j = d - i
      const gx = ((height(i + 1, j) - height(i, j)) * (N - 1)) / scale
      const gy = ((height(i, j + 1) - height(i, j)) * (N - 1)) / scale
      const light = (0.95 + 0.55 * gx - 0.25 * gy) / Math.sqrt(1 + gx * gx + gy * gy)
      const fill = rgb(ramp(tint(i, j)), Math.max(0.5, Math.min(1.3, light)))
      out += `<polygon points="${pts([V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)])}" fill="${fill}" stroke="${fill}" stroke-width="0.8"/>`
      // Survey lines go down with their own cell, so nearer ground hides them.
      if (j % LINE === 0) out += line(V(i, j), V(i + 1, j))
      if (i % LINE === 0) out += line(V(i, j), V(i, j + 1))
    }
  }
  for (const [edge, shade] of [[(k) => [k, N - 1], 0.5], [(k) => [N - 1, k], 0.36]]) {
    for (let k = 0; k < N - 1; k++) {
      const [a, b] = [edge(k), edge(k + 1)]
      const fill = rgb(ramp(tint(...a)), shade)
      out += `<polygon points="${pts([V(...a), V(...b), P(u(b[0]), u(b[1]), base), P(u(a[0]), u(a[1]), base)])}" fill="${fill}" stroke="${fill}" stroke-width="0.8"/>`
    }
  }
  return out
}

const legend = () => {
  const w = 420
  const x = W - 72 - w
  const stops = [...Array(21).keys()]
    .map((i) => `<stop offset="${i * 5}%" stop-color="${rgb(ramp(i / 20))}"/>`)
    .join('')
  return `<defs><linearGradient id="ec">${stops}</linearGradient></defs>
    <g font-family="${MONO}" font-size="27" fill="${MUTED}">
      <text x="${x}" y="84">Salinity, dS/m</text>
      <rect x="${x}" y="106" width="${w}" height="14" rx="7" fill="url(#ec)"/>
      <text x="${x}" y="158">0</text>
      <text x="${x + w / 2}" y="158" text-anchor="middle">${EC_MAX / 2}</text>
      <text x="${x + w}" y="158" text-anchor="end">${EC_MAX}</text>
    </g>`
}

async function soilLayers() {
  const s = 570
  const names = ['0–30 cm', '30–60 cm', '60–90 cm']
  let body = ''
  for (const l of [2, 1, 0]) {
    const P = projector(870, 405 + l * 256, s)
    const h = (i, j) => 26 + at(i, j, EC[l]) * 7
    body += surface(P, h, (i, j) => at(i, j, EC[l]) / EC_MAX, s, 0)
    const [x, y] = P(0, 1, 26)
    body += `<text x="${x - 34}" y="${y + 8}" text-anchor="end" font-family="${MONO}" font-size="30" fill="${INK}">${names[l]}</text>`
  }
  await save('soil-layers', body + legend())
}

async function yieldSurface() {
  const Z = 72 // px per t/ha
  const s = 800
  const P = projector(800, 730, s)
  const h = (i, j) => at(i, j, YIELD) * Z
  const top = Math.max(...grid.map((r) => r[YIELD]))
  let body = surface(P, h, (i, j) => at(i, j, EC[0]) / EC_MAX, s, 0)

  // Height scale on the left corner.
  const [x] = P(0, 1, 0)
  for (let t = 0; t <= Math.floor(top); t++) {
    const [, y] = P(0, 1, t * Z)
    body += `<line x1="${x - 30}" x2="${x - 14}" y1="${y}" y2="${y}" stroke="${MUTED}" stroke-width="2"/>
      <text x="${x - 42}" y="${y + 9}" text-anchor="end" font-family="${MONO}" font-size="27" fill="${MUTED}">${t}</text>`
  }
  body += `<text x="48" y="84" font-family="${MONO}" font-size="27" fill="${MUTED}">Height: yield, t/ha</text>`
  await save('yield-surface', body + legend())
}

await code('code-salinity', 'salinity')
await code('code-znumber', 'znumber')
await soilLayers()
await yieldSurface()
