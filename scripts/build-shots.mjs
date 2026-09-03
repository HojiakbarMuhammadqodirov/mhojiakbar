import sharp from 'sharp';
import fs from 'node:fs';

const OUT = 'D:/Other files/Projects/hojiakbar/public/shots';
fs.mkdirSync(OUT, { recursive: true });

const G = 'D:/Other files/Projects/Globe';
const L = 'D:/Other files/Projects/Lumea';
const C = 'D:/Other files/Projects/Cadrien';

// The "Активация Windows" watermark tops out at ~86% of the frame height, so
// 13% leaves a sliver; 17% clears it with margin (also kills the PWA toast).
const CROP_BOTTOM = 0.18;
// admin-analytics1 also carries an "Install Paylez" PWA toast whose top edge sits
// at y=697 of 921, so it needs a deeper crop than the watermark alone requires.
const CROP_TOAST = 0.26;

const jobs = [
  { src: `${G}/landing/screenshots/admin-b2b1.png`,       out: 'paylez-b2b.webp',       w: 1600, crop: CROP_BOTTOM },
  { src: `${G}/landing/screenshots/admin-analytics8.png`, out: 'paylez-vouchers.webp',  w: 1600, crop: CROP_BOTTOM },
  { src: `${G}/landing/screenshots/admin-analytics4.png`, out: 'paylez-deals.webp',     w: 1600, crop: CROP_BOTTOM },
  { src: `${G}/landing/screenshots/admin-analytics1.png`, out: 'paylez-analytics.webp', w: 1600, crop: CROP_TOAST },
  { src: `${G}/landing/screenshots/learn1.png`,           out: 'paylez-learn.webp',     w: 1600, crop: CROP_BOTTOM },

  { src: `${G}/public/logo/logo-light.png`,               out: 'paylez-mark.webp',      w: 512, square: true },
  { src: `${L}/.codex-pdf/renders-satoplam/p1.png`,       out: 'lumea-satophlam.webp',  w: 1000 },
  { src: `${L}/client/public/images/screenshots/chat.png`,out: 'lumea-chat.webp',       w: 1600 },
  { src: `${C}/assets/still-dial.jpg`,                    out: 'cadrien-dial.webp',     w: 1600 },
  { src: `${C}/assets/still-gears.jpg`,                   out: 'cadrien-gears.webp',    w: 1600 },
  { src: 'D:/Other files/Projects/FlexCamp/flexcamp/public/photos/highlight1.jpg', out: 'flexcamp.webp', w: 1600 },
  { src: 'D:/Other files/Projects/Meat Business/ofarm-web/static/products/black-angus-rib-eye-steak.jpg', out: 'ofarm.webp', w: 1600 },
  { src: 'D:/Other files/Projects/FrameSpace/frontend/public/logo.png', out: 'framespace-logo.webp', w: 512 },
];

const missing = [];
for (const j of jobs) {
  if (!fs.existsSync(j.src)) { missing.push(j.src); console.log(`MISSING  ${j.src}`); continue; }

  const meta = await sharp(j.src).metadata();
  let p = sharp(j.src);

  if (j.crop) {
    const keep = Math.round(meta.height * (1 - j.crop));
    p = p.extract({ left: 0, top: 0, width: meta.width, height: keep });
  }

  if (j.square) {
    p = p.resize({ width: j.w, height: j.w, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' });
  } else if (meta.width > j.w) {
    p = p.resize({ width: j.w, kernel: 'lanczos3' });
  } else {
    p = p.resize({ width: j.w, kernel: 'lanczos3' }); // upscale small logos to the requested width
  }

  await p.webp({ quality: 80, effort: 6, alphaQuality: 100 }).toFile(`${OUT}/${j.out}`);

  const m = await sharp(`${OUT}/${j.out}`).metadata();
  const sz = fs.statSync(`${OUT}/${j.out}`).size;
  console.log(`${j.out.padEnd(24)} ${(m.width + 'x' + m.height).padEnd(11)} ${String(sz).padStart(8)} B   <- ${meta.width}x${meta.height}${j.crop ? ` (cropped ${Math.round(j.crop * 100)}% off bottom)` : ''}`);
}

if (missing.length) console.log('\nMISSING SOURCES:\n' + missing.join('\n'));
else console.log('\nall sources present');
