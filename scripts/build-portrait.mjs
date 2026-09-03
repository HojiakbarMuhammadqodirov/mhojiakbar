import sharp from 'sharp';

const SRC = 'D:/Other files/Projects/hojiakbar/assets-source/3x4-Photo-Hojiakbar-Muhammadkodirov.png';
const OUT = 'D:/Other files/Projects/hojiakbar/public';

const st = await sharp(SRC).stats();
console.log('alpha channel stats:', st.channels[3] ? JSON.stringify({ min: st.channels[3].min, max: st.channels[3].max, mean: st.channels[3].mean.toFixed(1) }) : 'none');

const base = () => sharp(SRC).flatten({ background: '#ffffff' });

await base()
  .resize({ width: 900, kernel: 'lanczos3' })
  .sharpen({ sigma: 0.8, m1: 0.4, m2: 0.6 })
  .webp({ quality: 82, effort: 6 })
  .toFile(`${OUT}/portrait.webp`);

await base()
  .resize({ width: 1400, kernel: 'lanczos3' })
  .sharpen({ sigma: 0.7, m1: 0.35, m2: 0.5 })
  .webp({ quality: 80, effort: 6 })
  .toFile(`${OUT}/portrait@2x.webp`);

for (const f of ['portrait.webp', 'portrait@2x.webp']) {
  const m = await sharp(`${OUT}/${f}`).metadata();
  console.log(f, m.width + 'x' + m.height, m.size + ' bytes');
}
