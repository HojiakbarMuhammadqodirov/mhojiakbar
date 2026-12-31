/**
 * Removes the loose strand of hair from the top of public/portrait-mask.png.
 *
 * At the size the particle sampler reads the mask, the strand became a short
 * spike of bright points standing off the head. Everything above the hairline
 * below is faded to black, over about a pixel so the edge stays soft.
 *
 * Works in place and is safe to run twice. Run it after build-mask.mjs, which
 * would otherwise bring the strand back.
 */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'portrait-mask.png')

// The hairline either side of the strand, in mask pixels (512 wide).
const HAIRLINE = [
  [262, 52], [272, 55], [280, 60], [287, 67], [293, 75], [299, 82], [306, 81], [313, 78],
]
const FEATHER = 1.4

const { data, info } = await sharp(FILE).greyscale().raw().toBuffer({ resolveWithObject: true })
const { width, channels } = info
if (width !== 512) throw new Error(`expected a 512px-wide mask, got ${width}`)

let touched = 0
for (let s = 0; s < HAIRLINE.length - 1; s++) {
  const [x0, y0] = HAIRLINE[s]
  const [x1, y1] = HAIRLINE[s + 1]
  for (let x = x0; x < x1; x++) {
    const edge = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    for (let y = 0; y < edge + FEATHER; y++) {
      const keep = Math.max(0, Math.min(1, (y - edge) / FEATHER))
      for (let c = 0; c < channels; c++) {
        const i = (y * width + x) * channels + c
        const v = Math.round(data[i] * keep)
        if (v !== data[i]) touched++
        data[i] = v
      }
    }
  }
}

await sharp(data, { raw: info })
  .toColourspace('b-w')
  .png({ compressionLevel: 9, palette: false })
  .toFile(FILE)

console.log(`portrait-mask.png  ${touched} pixels trimmed`)
