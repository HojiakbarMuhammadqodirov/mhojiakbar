import sharp from 'sharp';

const SRC = 'D:/Other files/Projects/hojiakbar/assets-source/3x4-Photo-Hojiakbar-Muhammadkodirov.png';
const OUT = 'D:/Other files/Projects/hojiakbar/public/portrait-mask.png';

// ---- tunables -------------------------------------------------------------
const WORK = 1024;      // segment at 2x then downsample -> smoother silhouette
const FINAL = 512;

// Background flood fill. FILL_FLOOR is the luminance threshold; FILL_STEP is the
// neighbour tolerance, which lets the fill follow the soft shadow the subject
// casts on the wall without stepping across the hard edge of hair / skin / suit.
const FILL_FLOOR = 158;
const FILL_STEP = 7;

// Tone: keep the subject's NATURAL greys, just give the flat lighting some range.
const FLOOR = 0.18;     // every subject pixel emits at least this much
const CONTRAST = 0.60;  // non-clipping S-curve strength (0 = linear)
const HP_SIGMA = 3.0;
const HP_AMOUNT = 0.35; // gentle local contrast for facial structure
const HP_CLAMP = 0.10;
const FEATHER = 2.0;    // at WORK scale => ~1px at FINAL
// ---------------------------------------------------------------------------

const { data: gray, info } = await sharp(SRC)
  .flatten({ background: '#ffffff' })
  .resize({ width: WORK, kernel: 'lanczos3' })
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });

const W = info.width, H = info.height, N = W * H;

// sharp promotes 1-channel raw buffers to 3-channel on blur; force 1ch back
const blur1 = async (buf, sigma) => {
  const b = await sharp(buf, { raw: { width: W, height: H, channels: 1 } })
    .blur(sigma).toColourspace('b-w').raw().toBuffer();
  if (b.length === N) return b;
  const c = b.length / N;
  const o = Buffer.alloc(N);
  for (let i = 0; i < N; i++) o[i] = b[i * c];
  return o;
};

// denoised copy used ONLY for segmentation; tone mapping uses the crisp original
const seg = await blur1(gray, 0.8);

const samples = [];
for (let y = 0; y < 12; y++) for (let x = 0; x < W; x += 4) samples.push(seg[y * W + x]);
samples.sort((a, b) => a - b);
const wall = samples[samples.length >> 1];
console.log(`work ${W}x${H}   wall=${wall}   FILL_FLOOR=${FILL_FLOOR} FILL_STEP=${FILL_STEP}`);

// --- flood fill the wall from the border -----------------------------------
const bg = new Uint8Array(N);
const stack = new Int32Array(N);
let sp = 0;
const seed = (i) => { if (!bg[i] && seg[i] >= FILL_FLOOR) { bg[i] = 1; stack[sp++] = i; } };
const grow = (from, i) => {
  if (bg[i]) return;
  const v = seg[i];
  if (v < FILL_FLOOR) return;
  if (Math.abs(v - seg[from]) > FILL_STEP) return;
  bg[i] = 1; stack[sp++] = i;
};
for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x); }
for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
while (sp > 0) {
  const i = stack[--sp];
  const x = i % W, y = (i / W) | 0;
  if (x > 0) grow(i, i - 1);
  if (x < W - 1) grow(i, i + 1);
  if (y > 0) grow(i, i - W);
  if (y < H - 1) grow(i, i + W);
}
let bgCount = 0; for (let i = 0; i < N; i++) bgCount += bg[i];
console.log(`background: ${(100 * bgCount / N).toFixed(1)}%`);

// --- mask, closed then feathered -------------------------------------------
const mask = Buffer.alloc(N);
for (let i = 0; i < N; i++) mask[i] = bg[i] ? 0 : 255;

const morph = async (buf, sigma, thr) => {
  const b = await blur1(buf, sigma);
  const o = Buffer.alloc(N);
  for (let i = 0; i < N; i++) o[i] = b[i] > thr ? 255 : 0;
  return o;
};
let m2 = await morph(mask, 3.0, 90);   // dilate  -> seal pinholes in the hair
m2 = await morph(m2, 3.0, 165);        // erode back to the true silhouette
console.log(`subject: ${(100 * m2.reduce((a, v) => a + (v ? 1 : 0), 0) / N).toFixed(1)}%`);

const softMask = await blur1(m2, FEATHER);
const statMask = await morph(m2, 6.0, 210);   // eroded, for statistics only

// --- levels: stretch the subject's own tonal range --------------------------
const subj = [];
for (let i = 0; i < N; i += 2) if (statMask[i]) subj.push(gray[i]);
subj.sort((a, b) => a - b);
const q = (t) => subj[Math.round(t * (subj.length - 1))];
const lo = q(0.015), hi = q(0.985);
console.log(`subject grey levels  p1.5=${lo}  p50=${q(0.5)}  p98.5=${hi}`);

// high pass on a background-inpainted copy so there is no ringing on the silhouette
const flat = Buffer.alloc(N);
const midSubj = q(0.5);
for (let i = 0; i < N; i++) flat[i] = m2[i] ? gray[i] : midSubj;
const lowpass = await blur1(flat, HP_SIGMA);

const span = Math.max(1, hi - lo);
const out = Buffer.alloc(N);
for (let i = 0; i < N; i++) {
  let n = (gray[i] - lo) / span;
  n = n < 0 ? 0 : n > 1 ? 1 : n;

  // S-curve that pins 0->0 and 1->1, so neither the hair nor the shirt clips
  let s = n + CONTRAST * n * (1 - n) * (2 * n - 1);

  let hp = HP_AMOUNT * (gray[i] - lowpass[i]) / 255;
  hp = hp < -HP_CLAMP ? -HP_CLAMP : hp > HP_CLAMP ? HP_CLAMP : hp;
  s += hp;
  s = s < 0 ? 0 : s > 1 ? 1 : s;

  // lift onto the floor so dark hair / tie still emit particles
  const v = FLOOR + (1 - FLOOR) * s;
  out[i] = Math.round(v * (softMask[i] / 255) * 255);
}

await sharp(out, { raw: { width: W, height: H, channels: 1 } })
  .resize({ width: FINAL, kernel: 'lanczos3' })
  .toColourspace('b-w')
  .png({ compressionLevel: 9, palette: false })
  .toFile(OUT);

const m = await sharp(OUT).metadata();
const st = await sharp(OUT).stats();
console.log(`wrote ${m.width}x${m.height} ${m.channels}ch ${m.space}  min/max/mean=${st.channels[0].min}/${st.channels[0].max}/${st.channels[0].mean.toFixed(1)}`);

// --- probes: confirm natural (non-inverted) tonality -------------------------
const { data: fv, info: fi } = await sharp(OUT).raw().toBuffer({ resolveWithObject: true });
const FW = fi.width, FH = fi.height;
const patch = (fx, fy, label) => {
  const cx = Math.round(fx * FW), cy = Math.round(fy * FH);
  let sum = 0, n = 0;
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) {
    if (x >= 0 && y >= 0 && x < FW && y < FH) { sum += fv[(y * FW + x) * fi.channels]; n++; }
  }
  console.log(`  ${label.padEnd(14)} ${(sum / n).toFixed(0)}`);
};
console.log('sample values (0-255):');
patch(0.50, 0.13, 'hair');
patch(0.50, 0.24, 'forehead');
patch(0.40, 0.35, 'cheek');
patch(0.50, 0.48, 'chin/jaw');
patch(0.39, 0.80, 'shirt');
patch(0.50, 0.86, 'tie');
patch(0.14, 0.80, 'suit');
patch(0.05, 0.03, 'wall TL');
patch(0.89, 0.21, 'wall shadow R');

const ramp = ' .:-=+*#%@';
const { data: pv, info: pi } = await sharp(OUT).resize({ width: 56 }).raw().toBuffer({ resolveWithObject: true });
let art = '';
for (let y = 0; y < pi.height; y += 2) {
  for (let x = 0; x < pi.width; x++) art += ramp[Math.min(9, Math.floor(pv[(y * pi.width + x) * pi.channels] / 25.6))];
  art += '\n';
}
console.log(art);
