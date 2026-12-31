/**
 * Builds public/og.png — the 1200x630 card that appears when the site is
 * pasted into a message. Rendered once at build time, so the fonts are baked
 * in and nothing has to load at share time.
 */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const W = 1200
const H = 630

const INK = '#F4F3EF'
const MUTED = '#9AA0AC'
const DIM = '#5F6675'
const CLAY = '#E5A063'

const stats = [
  ['1510', 'SAT'],
  ['7.0', 'IELTS'],
  ['4.58', 'GPA / 5'],
  ['10', 'OFFERS'],
]

const statBlocks = stats
  .map(([value, label], i) => {
    const x = 72 + i * 150
    return `
      <text x="${x}" y="512" font-family="Georgia, serif" font-size="52" fill="${INK}">${value}</text>
      <text x="${x}" y="544" font-family="Consolas, Menlo, monospace" font-size="15" letter-spacing="2.6" fill="${DIM}">${label}</text>`
  })
  .join('')

// A scatter of dots standing in for the globe, seeded so the card is identical
// on every rebuild.
let seed = 20260827
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
let dots = ''
for (let i = 0; i < 900; i++) {
  const a = rand() * Math.PI * 2
  const r = Math.sqrt(rand()) * 250
  const x = 960 + Math.cos(a) * r
  const y = 315 + Math.sin(a) * r
  const o = (0.12 + rand() * 0.5).toFixed(2)
  dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rand() * 1.3).toFixed(1)}" fill="#C4D0DB" opacity="${o}"/>`
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="well" cx="80%" cy="50%" r="58%">
      <stop offset="0%" stop-color="#1B4E5C" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="#0D2A33" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#05060A" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="orb"><circle cx="960" cy="315" r="252"/></clipPath>
  </defs>

  <rect width="${W}" height="${H}" fill="#05060A"/>
  <rect width="${W}" height="${H}" fill="url(#well)"/>

  <g clip-path="url(#orb)">${dots}</g>
  <circle cx="960" cy="315" r="252" fill="none" stroke="#4E93A8" stroke-opacity="0.28" stroke-width="1"/>
  <circle cx="884" cy="228" r="5" fill="${CLAY}"/>

  <text x="72" y="120" font-family="Consolas, Menlo, monospace" font-size="16" letter-spacing="3.4" fill="${DIM}">TASHKENT, UZBEKISTAN — 41.30°N 69.24°E</text>

  <text x="72" y="248" font-family="Georgia, serif" font-size="86" fill="${INK}" letter-spacing="-2">Hojiakbar</text>
  <text x="72" y="330" font-family="Georgia, serif" font-size="62" fill="${INK}" fill-opacity="0.86" letter-spacing="-1.5">Muhammadkodirov</text>

  <text x="72" y="392" font-family="Georgia, serif" font-size="25" font-style="italic" fill="${MUTED}">I build systems that survive contact with the real world.</text>

  <rect x="72" y="436" width="600" height="1" fill="#FFFFFF" fill-opacity="0.10"/>
  ${statBlocks}

  <text x="72" y="590" font-family="Consolas, Menlo, monospace" font-size="15" letter-spacing="2.4" fill="${DIM}">PAYLEZ CTO · RESEARCH ASSISTANT</text>
</svg>`

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(join(root, 'public', 'og.png'))

const meta = await sharp(join(root, 'public', 'og.png')).metadata()
console.log(`og.png  ${meta.width}x${meta.height}  ${((meta.size ?? 0) / 1024).toFixed(0)} KB`)
