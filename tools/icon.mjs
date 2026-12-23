// The app icon: the Saint under a gold halo in a violet-lit arch (round 193: the game's own bust, `bust` in
// tools/models/hero.mjs, on a wall from the building kit).
//   node tools/icon.mjs            writes assets/icons/ (home screen, favicon, manifest sizes)
//   node tools/icon.mjs out.png 8  writes one preview of the whole 64x64 picture at that scale
// Drawn on a 64x64 palette grid; each size shows the middle of it at a whole-number scale: 512 (all 64, x8),
// 192 (48, x4), 180 (45, x4), favicon 32 (32, x1).
import { writeFileSync, mkdirSync } from 'node:fs';
import { png } from './png.mjs';
import { bust } from './models/hero.mjs';
import { Art, rect, arch, but, hash as hh, hypot, floor } from './models/build.mjs';

const N = 64, cx = 32;
function backdrop() {
  const A = new Art(N, N); A.stones(rect(0, 0, N - 1, N - 1), { base: 5.6, bw: 12, bh: 8, seed: 5, worn: 0.14, vary: 1.6, k: (x, y) => hypot(x - cx, y - 30) * 0.03 });
  const out = arch(cx, N + 4, 25, 66), inn = arch(cx, N + 4, 20, 59); const vo = but(out, inn);
  A.rim(out); A.each(vo, (x, y) => { const a = Math.atan2(y - 34, x - cx), k = y > 34 ? floor(y / 7) : floor(a * 6), j = y > 34 ? y % 7 === 0 : Math.abs(a * 6 - Math.round(a * 6)) < 0.13; A.set(x, y, 'stone', j ? 7 : 3 + (hh(k, x > cx ? 1 : 0, 3) - 0.5) * 1.4 + (x > cx ? 1 : -0.6)); }); A.rim(inn);
  A.each(inn, (x, y) => { const d = hypot(x - cx, (y - 20) * 0.9); A.set(x, y, 'violet', d < 12 ? 4 : d < 17 ? 5 : d < 23 ? 6 : d < 30 ? 7 : 8); });
  for (let k = 0; k < 14; k++) { const x = cx - 18 + floor(hh(k, 1) * 36), y = 10 + floor(hh(k, 2) * 26); if (inn(x, y)) A.set(x, y, 'violet', 2); }
  return A.frame({ line: false });
}
const art = backdrop(), b = bust(null, null, 46, 50), ox = cx - 24, oy = N - 50;
for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const v = b.px[y * b.w + x]; if (v >= 0 && y + oy < N) art.px[(y + oy) * N + x + ox] = v; }
const crop = (w, dx = 0, dy = 0) => { const x0 = floor((N - w) / 2) + dx, y0 = floor((N - w) / 2) + dy, px = new Int16Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) px[y * w + x] = art.px[(y + y0) * N + x + x0]; return { w, h: w, px }; };

const [out, sc] = process.argv.slice(2);
if (out) writeFileSync(out, png(art, +(sc || 8)));
else {
  mkdirSync('assets/icons', { recursive: true });
  writeFileSync('assets/icons/icon-180.png', png(crop(45, 0, 0), 4)); // apple-touch-icon
  writeFileSync('assets/icons/icon-192.png', png(crop(48, 0, 0), 4));
  writeFileSync('assets/icons/icon-512.png', png(art, 8));
  writeFileSync('assets/icons/favicon-32.png', png(crop(32, 1, 2), 1));
  console.log('wrote assets/icons: icon-180, icon-192, icon-512, favicon-32');
}
