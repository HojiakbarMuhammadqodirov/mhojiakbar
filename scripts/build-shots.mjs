import sharp from 'sharp';
import fs from 'node:fs';

// Home-page screenshots of each live deployment, taken by Hojiakbar himself.
// The originals sit in assets-source/screenshots (gitignored); the page only
// ever sees the webp copies written to public/shots.
const SRC = 'D:/Other files/Projects/hojiakbar/assets-source/screenshots';
const OUT = 'D:/Other files/Projects/hojiakbar/public/shots';
fs.mkdirSync(OUT, { recursive: true });

// Every shot is cut to exactly 2:1 from the top, matching the aspect-[2/1]
// plate in Work.tsx, so the browser never has to crop the nav off either side.
// The captures are within a few pixels of 2:1 already, except Lumea's, which
// loses 26px of empty background below its subtitle.
const RATIO = 2;
const MAX_W = 1600;

const jobs = [
  { src: 'paylez.png', out: 'paylez.webp' },
  { src: 'lumea.png', out: 'lumea.webp' },
  { src: 'framespace.png', out: 'framespace.webp' },
  { src: 'aisnackhub.png', out: 'aisnackhub.webp' },
];

for (const j of jobs) {
  const path = `${SRC}/${j.src}`;
  const meta = await sharp(path).metadata();

  const width = Math.min(meta.width, Math.floor(meta.height * RATIO / 2) * 2);
  const height = Math.round(width / RATIO);
  let p = sharp(path).extract({ left: Math.floor((meta.width - width) / 2), top: 0, width, height });

  // Downscale only — the Lumea capture is 1240 wide and upscaling it would
  // just blur the type.
  if (width > MAX_W) p = p.resize({ width: MAX_W, kernel: 'lanczos3' });

  await p.webp({ quality: 82, effort: 6 }).toFile(`${OUT}/${j.out}`);

  const m = await sharp(`${OUT}/${j.out}`).metadata();
  const sz = fs.statSync(`${OUT}/${j.out}`).size;
  console.log(`${j.out.padEnd(18)} ${(m.width + 'x' + m.height).padEnd(10)} ${String(sz).padStart(7)} B   <- ${meta.width}x${meta.height}`);
}
