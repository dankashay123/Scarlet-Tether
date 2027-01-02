// The app icon. Round 280: the Saint face on, an empty hood with two green lights in it, a gold ring burning over it, the broken rose window
// of Vael alight behind. Drawn for this alone on a 128 x 128 palette grid and mirrored like every icon.
//   node tools/icon.mjs            writes assets/icons/ (home screen, favicon, manifest sizes)
//   node tools/icon.mjs out.png 6  writes one preview of the whole picture at that scale
// Each size shows the middle of it at a whole-number scale: 512 (all 128, x4), 192 (96, x2), 180 (90, x2); favicon 32 is a picture of its own.
import { writeFileSync, mkdirSync } from 'node:fs';
import { png } from './png.mjs';
import { icm } from './models/icons.mjs';
import { mir } from './mirror.mjs';
import { setInk } from './sdf.mjs';
import { ramp } from './palette.mjs';
import { join, cut, chain, ell, poly, smooth, rect, ring, C, mat, sin, cos, PI } from './models/kit.mjs';
setInk(true);
const N = 128, c0 = 64, hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
// ------------------------------------------------------------------ the window ---
const WY = 54; // its middle, behind the head
function window_() {
  const px = new Int16Array(N * N), set = (x, y, r, s) => { const R = ramp(r); px[y * N + x] = R[Math.max(0, Math.min(8, Math.round(s)))]; };
  const outer = ['violet', 'crimson', 'violet', 'crimson', 'violet', 'crimson', 'violet', 'crimson'], inner = ['rose', 'violet', 'rose', 'crimson', 'violet', 'rose'];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x + 0.5 - c0, Y = y + 0.5 - WY, d = Math.hypot(X, Y), a = Math.atan2(Math.abs(X), -Y); // 0 at the top, PI at the foot
    if (d > 62) { const row = Math.floor(y / 13), u = (x < 64 ? x : 127 - x) + (row % 2) * 9, k = Math.floor(u / 18), jt = y % 13 === 0 || u % 18 === 0; set(x, y, 'stone', jt ? 8 : 6.6 + hash(k, row) * 1.1 - (y % 13 === 1 ? 0.8 : 0)); continue; }
    if (d > 55) { const q = a * 8, off = Math.abs(q - Math.round(q)) * d / 8; set(x, y, 'stone', d > 61 || d < 56 || off < 0.7 ? 8 : 4 + hash(Math.floor(q + 0.5), 5) * 1.3 + (d - 55) * 0.25); continue; }
    const rn = d < 24 ? 0 : d < 40 ? 1 : 2, n = [1, 6, 8][rn], q = a / PI * n, k = Math.floor(q), off = q - k, w = PI / n * d, e = Math.min(off, 1 - off) * w, pet = rn === 2 ? 52.6 - Math.pow(Math.abs(off - 0.5) * 2, 2.4) * 7 : 0;
    const lead = (rn && e < 1) || Math.abs(d - 24) < 1 || Math.abs(d - 40) < 1, arc = rn === 2 && Math.abs(d - pet) < 0.9;
    if (lead || arc) { set(x, y, 'ink', 1); continue; }
    const ray = ((a * 11) % 1 + 1) % 1 < 0.4 ? 0.8 : 0, edge = e < 2.4 || (rn === 2 && Math.abs(d - pet) < 2.4) ? 0.9 : 0;
    if (rn === 2 && d > pet) { set(x, y, 'ember', 4.6 + edge + (Y > 0 ? 1 : 0)); continue; }
    set(x, y, rn ? (rn === 1 ? inner : outer)[k % 8] : 'gold', (rn === 0 ? 0.4 + d * 0.05 : rn === 1 ? ((inner[k % 8] === 'rose' ? 3.2 : 2.2) + (d - 24) * 0.07) : 4.4 + (d - 40) * 0.1) - ray + edge + (Y > 24 ? 1.2 : 0));
  }
  return { w: N, h: N, px };
}
// ------------------------------------------------------------------- the Saint ---
const two = (f) => { f(-1); f(1); }, X = (s, d) => 64 + s * d, N0 = { cast: 0 }, SOFT = { cast: 0, line: false };
const RED = mat('crimson', 2, 3, 4, 5, 6, 7), REDD = mat('crimson', 5, 5, 6, 7, 8), GOLD = mat('gold', 0, 1, 2, 4, 6, 7, { shiny: 1 }), STEEL = mat('iron', 1, 2, 4, 5, 7, 8, { shiny: 1 }), NIGHT = mat('ink', 1, 1, 1, 1);
const red = (k) => mat('crimson', k, k, k, k);
// a long soft fold: a tapering stroke of one tone
const fold = (F, L, r, k) => { const Q = smooth(L, 6); F.piece(chain(Q.map(([x, y], i) => [x, y, r * sin((i + 0.6) / (Q.length + 0.2) * PI) + 0.25])), red(k), SOFT); };
function saint(F) {
  F.piece(poly([[36, 92], [18, 104], [8, 130], [120, 130], [110, 104], [92, 92]]), REDD, { bev: 6 });
  F.piece(poly([[44, 98], [84, 98], [90, 130], [38, 130]]), mat('slate', 4, 5, 7, 8)); F.piece(poly([[56, 102], [72, 102], [74, 130], [54, 130]]), C.crimsonD); two((s) => F.line([[X(s, 7), 108], [X(s, 8.4), 129]], 'gold3'));
  two((s) => { F.piece(poly([[X(s, 32), 112], [X(s, 44), 115], [X(s, 57), 120], [X(s, 56), 130], [X(s, 34), 130]]), STEEL, { bev: 3, shift: 1 }); const id = F.piece(poly([[X(s, 22), 92], [X(s, 42), 93], [X(s, 55), 103], [X(s, 59), 117], [X(s, 42), 114], [X(s, 24), 108]]), STEEL, { bev: 5 }); F.piece(chain([[X(s, 26), 107, 1.6], [X(s, 42), 112.4, 1.7], [X(s, 58), 116.4, 1.6]]), GOLD, N0); F.fold([[X(s, 30), 95], [X(s, 43), 97], [X(s, 52), 104]], -1, id); F.fold([[X(s, 27), 102], [X(s, 42), 106]], 1, id); });
  // the hood: a high peak, the cloth hanging from it in long folds
  F.piece(poly([[64, 17], [56, 21], [45, 30], [36, 43], [31.6, 58], [32, 74], [28, 87], [20, 97], [32, 102], [41, 109], [51, 105], [64, 112], [77, 105], [87, 109], [96, 102], [108, 97], [100, 87], [96, 74], [96.4, 58], [92, 43], [83, 30], [72, 21]]), RED, { bev: 11 });
  fold(F, [[60, 21], [48, 33], [40, 48], [37, 66], [38, 82]], 2.1, 3); fold(F, [[63, 24], [53, 32], [45, 45]], 1.5, 6); fold(F, [[52, 26], [41, 41], [36, 56]], 1.1, 6); fold(F, [[35, 60], [34.6, 76], [30, 90]], 1.5, 3); fold(F, [[37.6, 74], [35, 88], [32, 99]], 1.6, 7); fold(F, [[41, 86], [41, 96], [42, 105]], 1.5, 4); fold(F, [[46, 92], [47, 99], [50, 103]], 1.4, 7); fold(F, [[28, 91], [25, 96]], 1, 3); fold(F, [[55, 97], [56, 104], [59, 108]], 1.3, 5);
  F.piece(poly([[64, 26], [55, 31], [46, 42], [41, 56], [41, 72], [46, 84], [54, 92], [64, 96], [74, 92], [82, 84], [87, 72], [87, 56], [82, 42], [73, 31]]), GOLD, { bev: 2 });
  F.piece(poly([[64, 30], [56.4, 35], [49, 45], [44.6, 57], [44.6, 71], [49, 82], [56, 89], [64, 92.4], [72, 89], [79, 82], [83.4, 71], [83.4, 57], [79, 45], [71.6, 35]]), red(8), { ...N0, line: 'ink0' });
  F.piece(poly([[64, 37], [57.4, 41], [51, 49], [47.6, 59], [47.8, 71], [52, 81], [58, 87], [64, 89.6], [70, 87], [76, 81], [80.2, 71], [80.4, 59], [77, 49], [70.6, 41]]), NIGHT, { flat: true, line: false, cast: 0 });
  for (const [x, y] of [[59, 30], [54, 34.6], [49.4, 40], [45.8, 47], [43.6, 54.6], [42.8, 62], [43.2, 69.6], [45.6, 77], [49.8, 84]]) F.dot(x, y, 'gold6');
  // the collar and its stone
  F.piece(poly([[40, 84], [50, 92], [64, 97], [78, 92], [88, 84], [92, 93], [80, 102], [64, 107], [48, 102], [36, 93]]), mat('crimson', 4, 5, 6, 7, 8), { bev: 3 }); fold(F, [[43, 90], [52, 97], [62, 101]], 1.2, 7);
  F.piece(ell([64, 101], 7.4, 7), GOLD, { bev: 2 }); F.piece(poly([[64, 96], [68.6, 101], [64, 106], [59.4, 101]]), mat('flame', 0, 1, 3, 5, 6, { shiny: 1 }), N0);
  // the ring over it
  F.piece(ring([64, 13.4], 30, 8.2, 3.6), GOLD, { ...N0, bev: 1.4 });
}
const S = icm(saint, N, N), W = window_(), art = { w: N, h: N, px: W.px };
// the dark of the Saint laid on the window round it, then the Saint
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (S.px[i] >= 0) art.px[i] = S.px[i]; }
const dot = (x, y, r, s) => { for (const X0 of [x, 127 - x]) if (x >= 0 && x < N && y >= 0 && y < N) art.px[y * N + X0] = ramp(r)[s]; };
// the two lights in the hood: slashes in three hard tones, a faint green on the dark round them
const slash = (x, y) => { const u = (x - 49) * 0.9 + (y - 57.6) * 0.44, v = -(x - 49) * 0.44 + (y - 57.6) * 0.9; return [u, v]; };
for (let y = 50; y < 80; y++) for (let x = 46; x < 64; x++) { const [u, v] = slash(x + 0.5, y + 0.5), t = u / 13, w = t > -0.02 && t < 1 ? 2.3 * Math.pow(sin(Math.min(1, t * 0.72 + 0.1) * PI), 0.8) : 0; if (Math.abs(v) < w * 0.45) dot(x, y, 'flame', 0); else if (Math.abs(v) < w * 0.8) dot(x, y, 'flame', 1); else if (Math.abs(v) < w * 1.15) dot(x, y, 'flame', 3); else if (t > -0.06 && t < 1.06 && Math.abs(v) < w + 1.3 && x > 48) dot(x, y, 'flame', 8); }
// the light of the window along the hood's edge
const isRed = (v) => ramp('crimson').includes(v);
for (let y = 20; y < 92; y++) for (let x = 24; x < 63; x++) { const i = y * N + x; if (!isRed(S.px[i])) continue; const o = S.px[i - 1], p = S.px[i - 2]; if (!isRed(o) && (p < 0 || o < 0)) dot(x, y, 'ember', y < 60 ? 0 : 1); else if (!isRed(S.px[i - 2]) && S.px[i - 3] < 0) dot(x, y, 'crimson', 1); }
const crop = (A, w, dy = 0) => { const x0 = (A.w - w) >> 1, y0 = x0 + dy, px = new Int16Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) px[y * w + x] = A.px[(y + y0) * A.w + x + x0]; return { w, h: w, px }; };
// the browser tab: hood, ring and lights on 32 pixels
const fav = () => { const A = icm((F) => { F.piece(poly([[16, 6], [10, 8], [6, 14], [5.4, 21], [7, 25], [3, 32.6], [29, 32.6], [25, 25], [26.6, 21], [26, 14], [22, 8]]), RED, { bev: 3 }); F.piece(ell([16, 19], 7.4, 8.6), GOLD); F.piece(ell([16, 19.4], 5.8, 7), NIGHT, { flat: true, line: 'ink0', cast: 0 }); F.piece(ring([16, 5], 9, 3.4, 1.8), GOLD, N0); }, 32, 32); const B = { w: 32, h: 32, px: new Int16Array(1024) }; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 13); B.px[y * 32 + x] = A.px[y * 32 + x] >= 0 ? A.px[y * 32 + x] : ramp('violet')[d < 11 ? 4 : d < 15 ? 5 : 7]; } for (const [x, y, s] of [[11, 18, 1], [12, 18, 0], [12, 19, 1], [13, 19, 0], [14, 20, 2], [13, 20, 2]]) for (const X0 of [x, 31 - x]) B.px[y * 32 + X0] = ramp('flame')[s]; return B; };
const [out, sc] = process.argv.slice(2);
if (out) { writeFileSync(out, png(art, +(sc || 6))); writeFileSync(out.replace('.png', '-fav.png'), png(fav(), 8)); }
else {
  mkdirSync('assets/icons', { recursive: true });
  writeFileSync('assets/icons/icon-180.png', png(crop(art, 90, -17), 2)); // apple-touch-icon
  writeFileSync('assets/icons/icon-192.png', png(crop(art, 96, -14), 2));
  writeFileSync('assets/icons/icon-512.png', png(art, 4));
  writeFileSync('assets/icons/favicon-32.png', png(fav(), 1));
  console.log('wrote assets/icons: icon-180, icon-192, icon-512, favicon-32');
}
