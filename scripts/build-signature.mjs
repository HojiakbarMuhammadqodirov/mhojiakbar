import sharp from 'sharp';

const SRC = 'D:/Other files/Projects/hojiakbar/assets-source/imzo-signature.jpg';
const OUT = 'D:/Other files/Projects/hojiakbar/public/signature.png';

const TARGET_W = 600;
const THRESH = Number(process.env.THRESH ?? 62); // % of the paper<->ink range
const PAD = 6;

const meta = await sharp(SRC).metadata();
console.log(`source ${meta.width}x${meta.height}`);

// Work at source resolution, greyscale + normalised so paper -> ~255, ink -> ~0.
// Blue ballpoint on grey paper: the RED channel gives the best ink separation
// (blue ink absorbs red), so use it instead of a luma mix.
const { data: red, info } = await sharp(SRC)
  .extractChannel('red')
  .normalise()
  .raw()
  .toBuffer({ resolveWithObject: true });

const W = info.width, H = info.height, N = W * H;

const hist = new Array(256).fill(0);
for (let i = 0; i < N; i++) hist[red[i]]++;
// paper = the dominant bright mode; ink = the dark tail
let paper = 0, best = -1;
for (let v = 128; v < 256; v++) if (hist[v] > best) { best = hist[v]; paper = v; }
const sorted = [];
for (let i = 0; i < N; i += 7) sorted.push(red[i]);
sorted.sort((a, b) => a - b);
const inkLevel = sorted[Math.round(0.002 * (sorted.length - 1))];
console.log(`paper mode=${paper}  ink p0.2=${inkLevel}`);

const cut = inkLevel + (paper - inkLevel) * (THRESH / 100);
console.log(`threshold cut=${cut.toFixed(1)} (THRESH=${THRESH}%)`);

// Soft threshold -> alpha. A narrow ramp around the cut keeps the strokes
// anti-aliased instead of jagged, while the paper texture lands hard on 0.
const RAMP = 26;
const alpha = Buffer.alloc(N);
let inkPx = 0;
for (let i = 0; i < N; i++) {
  let a = (cut + RAMP / 2 - red[i]) / RAMP;   // dark (ink) -> 1, light (paper) -> 0
  a = a < 0 ? 0 : a > 1 ? 1 : a;
  // pull the low end fully to zero so faint paper grain disappears
  a = a < 0.12 ? 0 : (a - 0.12) / 0.88;
  alpha[i] = Math.round(a * 255);
  if (alpha[i] > 40) inkPx++;
}
console.log(`ink coverage: ${(100 * inkPx / N).toFixed(2)}%`);

// bounding box of the ink
let x0 = W, y0 = H, x1 = -1, y1 = -1;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (alpha[y * W + x] > 60) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
}
console.log(`bbox ${x0},${y0} -> ${x1},${y1}  (${x1 - x0 + 1}x${y1 - y0 + 1})`);

x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD);
x1 = Math.min(W - 1, x1 + PAD); y1 = Math.min(H - 1, y1 + PAD);
const bw = x1 - x0 + 1, bh = y1 - y0 + 1;

// pure white RGB, thresholded ink as the alpha channel
const white = Buffer.alloc(N * 3, 255);
const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  rgba[i * 4] = 255; rgba[i * 4 + 1] = 255; rgba[i * 4 + 2] = 255;
  rgba[i * 4 + 3] = alpha[i];
}

await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .extract({ left: x0, top: y0, width: bw, height: bh })
  .resize({ width: TARGET_W, kernel: 'lanczos3' })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

const m = await sharp(OUT).metadata();
console.log(`wrote ${m.width}x${m.height} ch=${m.channels} alpha=${m.hasAlpha}`);

// ASCII check of the alpha channel
const { data: pv, info: pi } = await sharp(OUT)
  .ensureAlpha().extractChannel(3).toColourspace('b-w')
  .resize({ width: 100 }).raw().toBuffer({ resolveWithObject: true });
const ramp = ' .:-=+*#%@';
let art = '';
for (let y = 0; y < pi.height; y++) {
  for (let x = 0; x < pi.width; x++) art += ramp[Math.min(9, Math.floor(pv[(y * pi.width + x) * pi.channels] / 25.6))];
  art += '\n';
}
console.log(art);
