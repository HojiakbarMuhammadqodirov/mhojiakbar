/**
 * Builds public/shots/*.webp from the full-size captures in Projects/, which is
 * gitignored. Shots are only downscaled, never cropped: Work.tsx uses the
 * captures' own ratio.
 */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(root, 'public', 'shots')
mkdirSync(OUT, { recursive: true })

const PROJECTS = { Paylez: 'paylez', Framespace: 'framespace', 'Ai-Snack-hub': 'aisnackhub' }

await Promise.all(
  Object.entries(PROJECTS).flatMap(([from, to]) =>
    [1, 2, 3].map(async (n) => {
      const { width, height, size } = await sharp(join(root, 'Projects', `${from}-${n}.png`))
        .resize({ width: 1600, kernel: 'lanczos3', withoutEnlargement: true })
        .webp({ quality: 82, effort: 6 })
        .toFile(join(OUT, `${to}-${n}.webp`))
      console.log(`${to}-${n}.webp  ${width}x${height}  ${(size / 1024).toFixed(0)} KB`)
    }),
  ),
)
