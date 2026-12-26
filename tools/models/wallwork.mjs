// Round 204: the back walls, built like the floors: big dressed stones, each its own tone, under a coping on corbels, with
// a ledge that runs the whole wall and a stepped foot. `wallface` is 192 px wide and comes round without a seam. What is
// let into the wall or stands out of it: buttresses, niches, the wall graves, and what people left on the ledge.
import { Art, rect, pg, oval, arch, but, hash as hh, noise as nz, sin, PI, abs, round, floor } from './build.mjs';
import { block } from './masonry.mjs';
import { skull } from './chapel.mjs';

const mod = (a, n) => ((a % n) + n) % n, P = 192;
const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
export const LEDGE = 47; // the ledge's top, counted from the top of the 64 px wall

// Round 224: four sorts of wall, laid by what a room is for. 0 the dressed stone everything had; 1 rough: rubble with a slack
// ledge, black with damp (stores, cells, cisterns, the Gaol); 2 a blind arcade in pale stone (halls, chapels, Those Before
// You); 3 brick, limewashed once (where people lived).
function face(v = 0) {
  const A = new Art(P, 64), put = (x, y, r, s) => A.set(mod(round(x), P), y, r, s);
  // Courses of long stones, laid breaking joint; [y, h, count across].
  const course = (y0, h, n, ramp, base, seed, vary = 1.3) => { const W = P / n; for (let i = 0; i < n; i++) { const a = round((i + (seed % 2 ? 0.5 : 0) + (hh(i, seed, 1) - 0.5) * 0.36) * W), b = round((i + 1 + (seed % 2 ? 0.5 : 0) + (hh(mod(i + 1, n), seed, 1) - 0.5) * 0.36) * W), t = base + (hh(i, seed, 2) - 0.5) * vary, crack = hh(i, seed, 3) > 0.8, cx = a + 5 + hh(i, seed, 4) * (b - a - 10), chip = hh(i, seed, 5);
    for (let v = 0; v < h; v++) for (let x = a; x < b; x++) { const u = x - a, U = b - 1 - x; let s = t; if (v === h - 1 || U === 0) s = base + 2.7; else { if (v === 0) s -= 1; else if (u === 0) s -= 0.6; if (v === h - 2) s += 0.8; else if (U === 1) s += 0.6; if ((u < 2 && v < 2 - u && chip > 0.6) || (U < 4 && v > h - 6 + U && chip < 0.3)) s = base + 2.4; if (crack && abs(x - cx - floor(v * 0.6) * (i % 2 ? 1 : -1)) < 1) s = base + 2.4; else if (hh(x >> 1, (y0 + v) >> 1, seed + 6) > 0.95) s += 0.9; } put(x, y0 + v, ramp, s); } } };
  // the top of the wall, seen from above, and the coping's front edge
  course(0, 11, 6, 'teal', 5.3, 11, 0.7); for (let x = 0; x < P; x++) { const j = mod(x, 24); for (let y = 11; y < 16; y++) put(x, y, 'stone', j === 23 ? 6.8 : [1.8, 2.8, 3.6, 4.2, 6.6][y - 11] + (j === 0 ? -0.6 : 0) + (hh(floor(x / 24), 7) - 0.5) * 0.8); if (hh(x >> 2, 9) > 0.9) put(x, 11, 'stone', 4.4); }
  if (!v) { course(16, 10, 7, 'teal', 5.6, 21); course(26, 11, 5, 'teal', 5, 22); course(37, 10, 6, 'teal', 4.8, 23); course(47, 13, 5, 'teal', 5.2, 24); }
  if (v === 1) { let y0 = 16; [[7, 13], [9, 10], [6, 15], [9, 11], [8, 13], [6, 15]].forEach(([h, n], j) => { course(y0, h, n, 'teal', j % 2 ? 5.9 : 6.4, 131 + j, 2.2); y0 += h; }); for (let k = 0; k < 26; k++) { const x = round(hh(k, 141) * P), y = 22 + round(hh(k, 142) * 24), w = 2 + floor(hh(k, 143) * 4); for (let q = 0; q < w; q++) for (let j = 0; j < 2 + (k % 2); j++) put(x + q, y + j, 'ink', 1 + j); } }
  if (v === 2) { course(16, 31, 4, 'stone', 4.9, 151, 0.5); for (let k = 0; k < 8; k++) { const cx = k * 24 + 12, o = arch(cx, 47, 9, 27, true), i = arch(cx, 47, 7, 24.5, true); for (let y = 18; y < 47; y++) for (let x = cx - 12; x < cx + 12; x++) { if (i(x, y)) put(x, y, 'teal', 6.2 + (!i(x - 2, y) || !i(x, y - 3) ? 1.6 : 0) + (y > 38 ? 0.4 : 0)); else if (o(x, y)) put(x, y, 'stone', x < cx ? 3 : 4.4); else if (abs(x - cx) > 10 && y > 26) put(x, y, 'stone', x > cx ? 3 : 5.4); } for (const x of [cx - 12, cx + 11]) for (const y of [27, 28]) put(x, y, 'stone', 2.4 + (y - 27) * 3); } course(47, 13, 8, 'stone', 5, 152, 0.6); }
  if (v === 3) for (let y = 16; y < 60; y++) for (let x = 0; x < P; x++) { const j = floor(y / 5), X = x + (j % 2) * 6, n = mod(floor(X / 12), 16), u = X % 12, q = y % 5, U = x / P, wn = (s, k) => nz(x / s, y / s, k) * (1 - U) + nz((x - P) / s, y / s, k) * U, lime = wn(24, 4) * 0.7 + wn(7, 5) * 0.3; if (lime > 0.44) put(x, y, 'sand', 6 + (hh(n, j, 3) - 0.5) * 0.7 + (q === 4 || u === 11 ? 0.8 : 0) + (lime < 0.47 ? 1.4 : 0)); else put(x, y, 'earth', 5.6 + (hh(n, j, 8) - 0.5) * 1.6 + (q === 4 || u === 11 ? 1.8 : q === 0 ? -0.8 : 0)); }
  // under the coping the wall is in its shadow; corbels carry it
  for (let x = 0; x < P; x++) for (let y = 16; y < 21; y++) { const i = y * P + x; A.s[i] += [2.4, 1.8, 1.3, 0.7, 0.3][y - 16]; }
  if (v !== 2) for (let k = 0; k < 16; k += v === 1 ? 2 : 1) { const x0 = k * 12 + 4; for (let y = 16; y < 22; y++) for (let x = -1; x < 6; x++) { const w = y > 19 ? 1 : 0; if (x < w - 1 || x > 5 - w) continue; put(x0 + x, y, x === w - 1 || x === 5 - w || y === 21 ? 'ink' : 'stone', x === w - 1 || x === 5 - w || y === 21 ? 2 : 3.6 + x * 0.35 + (y - 16) * 0.5); } }
  // the ledge: its top catches the light, a dark line of shadow under it
  for (let x = 0; x < P; x++) { const j = mod(x + 9, 32), q = (hh(floor((x + 9) / 32), 31) - 0.5) * 0.8, worn = hh(x >> 1, 32) > 0.93; for (let y = 0; y < 7; y++) put(x, LEDGE + y, y > 5 ? 'teal' : 'stone', y > 5 ? 7.4 : j === 31 ? 6.6 : [1.6, 2.4, 3.8, 4.8, 6.8, 7.6][y] + q + (worn && y < 3 ? 1.6 : 0)); }
  // the foot: two steps
  for (let x = 0; x < P; x++) { const j = mod(x + 3, 28); for (let y = 58; y < 64; y++) put(x, y, 'stone', j === 27 && y > 59 ? 6.8 : [2.2, 3.2, 4.8, 5.4, 6, 7.4][y - 58] + (hh(floor((x + 3) / 28), 41) - 0.5) * 0.9); }
  // damp has run down from the coping here and there, and moss sits on the ledge
  for (let k = 0; k < 9; k++) { const x = hh(k, 51) * P, l = 8 + hh(k, 52) * 20, w = 1 + floor(hh(k, 53) * 3); for (let y = 0; y < l; y++) for (let i = 0; i < w; i++) { const X = mod(round(x + i + sin(y * 0.3 + k) * 0.7), P), Y = 21 + y; if (Y > 45) break; A.s[Y * P + X] += 0.8; } }
  for (let k = 0; k < 7; k++) { const c = hh(k, 61) * P, r = 5 + hh(k, 62) * 9; for (let x = -r; x <= r; x++) { const d = 1 - abs(x) / r, n = floor(d * 4 + hh(k, x + 30, 63) * 3); for (let y = 0; y < n; y++) put(c + x, LEDGE + y - (d > 0.6 && y === 0 ? 1 : 0), 'moss', 4.4 + y * 0.8); } }
  for (let k = 0; k < 6; k++) { const c = hh(k, 71) * P, r = 6 + hh(k, 72) * 12; for (let x = -r; x <= r; x++) { const n = floor((1 - abs(x) / r) * 6 + hh(k, x + 40, 73) * 3); for (let y = 0; y < n; y++) put(c + x, 63 - y, 'moss', 5.4 - y * 0.25 + hh(x, y, k) * 1.2); } }
  return A.frame({ line: false });
}
// A buttress: a stack of blocks stepping out of the wall, each step weathered to a slope; its foot stands on the floor.
function buttress(v) {
  const A = new Art(24, 74), cx = 11; block(A, 0, 22, 60, 6, 8, { base: 4.6, seed: v + 1, j: 0, chip: 1 }); block(A, 2, 20, 32, 9, 22, { base: 4.4, seed: v + 4, j: 0, chip: 0.6 }); block(A, 4, 18, 6, 8, 20, { base: 4.3, seed: v + 7, j: 0, chip: 0.4 }); block(A, 3, 19, 0, 4, 4, { base: 3.8, seed: v + 2, chip: 0 });
  for (const [x0, x1, Y] of [[2, 20, 48], [2, 20, 55], [4, 18, 21], [4, 18, 27]]) for (let x = x0; x <= x1; x++) { A.set(x, Y, 'stone', 7.2); A.set(x, Y + 1, 'stone', 3.6); }
  for (const [x, y0, y1] of [[13, 42, 47], [7, 50, 54], [14, 57, 59], [9, 15, 20], [13, 23, 26]]) for (let y = y0; y <= y1; y++) A.set(x, y, 'stone', 7);
  if (v) { const rg = but(oval(cx, 46, 3.4, 4), oval(cx, 46, 2, 2.6)); A.rim(rg); A.fill(rg, 'iron', 4.4, (x, y) => (x - cx + y - 46) * 0.4); A.fill(rect(cx - 1, 41, cx + 1, 43), 'iron', 4); for (let k = 0; k < 5; k++) { A.set(cx + (k % 2), 51 + k * 2, 'iron', 4.4); A.set(cx + (k % 2), 52 + k * 2, 'iron', 6.4); } }
  A.moss(rect(0, 34, 23, 73), { h: 26, seed: v + 3, amt: 0.3, ramp: 'moss' }); return A.frame({ line: false });
}
const pot = (A, cx, g, r, h) => { const f = (x, y) => { const t = (y - (g - h)) / h; return y <= g && y > g - h && abs(x - cx) <= (t < 0.14 ? r * 0.72 : t < 0.3 ? r * 0.5 : r * (0.72 + 0.3 * sin((t - 0.3) / 0.7 * PI * 0.86))); }; f.bb = [floor(cx - r), g - h, Math.ceil(cx + r), g]; A.rim(f); A.fill(f, 'pot', 4.6, (x, y) => (x - cx) / r * 1.7 + (y === g ? 1 : 0) + (y === g - h + 1 ? -1.4 : 0)); };
// The wall's top beside a room: the same stones, flat, 192 x 32 and seamless both ways.
function topTile() { const A = new Art(P, 32); let y0 = 0; [[11, 6], [10, 7], [11, 5]].forEach(([h, n], j) => { const W = P / n; for (let i = 0; i < n; i++) { const o = j % 2 ? 0.5 : 0, a = round((i + o + (hh(i, j, 81) - 0.5) * 0.36) * W), b = round((i + 1 + o + (hh(mod(i + 1, n), j, 81) - 0.5) * 0.36) * W), t = 5.3 + (hh(i, j, 82) - 0.5) * 1.1, cr = hh(i, j, 83) > 0.75, cx = a + 6 + hh(i, j, 84) * (b - a - 12); for (let v = 0; v < h; v++) for (let x = a; x < b; x++) A.set(mod(x, P), y0 + v, 'teal', v === h - 1 || x === b - 1 ? 7.8 : t + (v === 0 ? -0.9 : x === a ? -0.5 : v === h - 2 ? 0.6 : 0) + (cr && abs(x - cx - v * 0.7) < 0.8 ? 1.8 : hh(x >> 1, (y0 + v) >> 1, 85) > 0.95 ? 0.8 : 0)); } y0 += h; }); return A.frame({ line: false }); }
// A niche on the ledge: a stone surround, dark inside, and what was put there: a candle, an urn, a skull, a little hooded
// figure turned to the wall, a stack of bones, nothing.
function niche(v) {
  const W = 22, H = 32, A = new Art(W, H), cx = 10.5, g = 30, o = arch(cx, g, 10, 30, true), i = arch(cx, g - 1, 6.6, 25, true);
  A.fill(o, 'stone', 4, (x, y) => (x - cx) * 0.12 + (y < 10 ? -0.6 : 0)); A.each(but(o, i), (x, y) => { const a = y < 11 ? round(Math.atan2(y - 11, x - cx) * 4) : y >> 3, b = y < 11 ? round(Math.atan2(y - 11, x + 1 - cx) * 4) : (y + 1) >> 3; if (a !== b) A.set(x, y, 'stone', 6.8); }); A.each(o, (x, y) => { if (!o(x - 1, y) || !o(x, y - 1)) A.set(x, y, 'stone', 2.4); else if (!o(x + 1, y)) A.set(x, y, 'stone', 6.4); });
  A.each(i, (x, y) => A.set(x, y, 'ink', !i(x - 2, y) || !i(x, y - 2) ? 0.6 : 2 + (y - 8) * -0.03)); A.each(rect(4, g - 3, 17, g - 1), (x, y) => { if (i(x, y)) A.set(x, y, 'stone', 4.6 + (y - g + 3)); });
  const lit = (x, y) => A.each(i, (X, Y) => { const d = Math.hypot(X - x, (Y - y) * 0.8), k = Y * W + X; if (A.r[k] === 'ink' && d < 9) A.set(X, Y, d < 5 ? 'ember' : 'roof', d < 5 ? 6.6 : 7); });
  const flame = (x, y) => { A.wick(x, y - 1); A.set(x, y - 1, 'gold', 0); A.set(x, y - 2, 'gold', 1); A.set(x, y - 3, 'ember', 2); };
  if (v === 0) { lit(cx, 17); for (const [x, h] of [[8, 5], [11, 8], [13, 4]]) { A.fill(rect(x - 1, g - 2 - h, x, g - 2), 'bone', 4, (X) => (X === x ? 1.6 : 0)); flame(x - (h > 6 ? 1 : 0), g - 2 - h); } for (const x of [6, 9, 12, 14]) A.set(x, g - 2, 'bone', 5); }
  if (v === 1) { pot(A, 10.5, g - 2, 5, 11); A.each(rect(6, g - 9, 15, g - 8), (x, y) => { if (A.r[y * W + x] === 'pot') A.set(x, y, 'gold', 4.4 + (x - 10) * 0.3); }); }
  if (v === 2) { skull(A, 10.5, g - 6, 4.4, { seed: 3 }); A.fill(rect(6, g - 2, 15, g - 2), 'ink', 1); }
  if (v === 3) { const c = pg([[6, g - 1], [7, g - 11], [9, g - 17], [11, g - 18], [13, g - 16], [15, g - 9], [16, g - 1]]); A.rim(c); A.each(c, (x, y) => A.set(x, y, 'bone', 5 + (x - 11) * 0.28 + (sin(x * 1.5) > 0.5 ? 0.9 : 0) + (y > g - 4 ? 0.8 : 0))); A.fill(pg([[9, g - 12], [9, g - 15], [11, g - 16], [12, g - 14], [12, g - 11]]), 'ink', 1); }
  if (v === 4) { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = 5.6 + k * 3.2 + (r % 2) * 1.2, y = g - 3 - r * 3; if (!i(round(x) + 1, y)) continue; A.fill(oval(x, y, 1.9, 1.7), 'bone', 4.8 + r * -0.3, (X, Y) => (X - x + Y - y) * 0.8); A.set(x, y, 'bone', 8); } A.fill(rect(5, g - 16, 15, g - 16), 'bone', 4); A.fill(rect(6, g - 15, 14, g - 15), 'bone', 6.4); }
  if (v === 5) { for (let k = 0; k < 9; k++) A.set(5 + k * 1.3, g - 2 - (k % 3 === 0 ? 1 : 0), 'stone', 5.6); for (const [x0, y0, s] of [[5, 12, 1], [15, 9, -1]]) for (let k = 0; k < 5; k++) A.set(x0 + k * s, y0 - k * 0.7, 'cloth', 5); }
  return A.frame({ line: false });
}
// A grave cut into the wall: somebody wrapped and laid on the shelf; one sealed with a slab, one broken open and empty.
function loculus(v) {
  const W = 48, H = 21, A = new Art(W, H), o = rect(0, 0, 46, 19), i = rect(3, 3, 43, 17);
  A.fill(o, 'stone', 4.2, (x, y) => (y === 0 || x === 0 ? -1.8 : y === 19 || x === 46 ? 2 : 0) + ((x === 15 || x === 31) && (y < 3 || y > 17) ? 2.4 : 0)); A.fill(i, 'ink', 2, (x, y) => (y < 6 ? -1.4 : 0));
  if (v === 0 || v === 3) { const X = (x) => (v ? 46 - x : x), hd = oval(X(10), 13.4, 4.4, 4.2), b = pg([[13, 17.6], [14, 13], [17, 10.4], [24, 10.6], [33, 12.4], [37, 12.6], [39, 10.8], [41, 11.4], [41.4, 17.6]].map(([x, y]) => [X(x), y])), f = (x, y) => y <= 17 && (hd(x, y) || b(x, y)); f.bb = [4, 8, 43, 17]; A.rim(f);
    A.each(f, (x, y) => { const k = X(x); A.set(x, y, 'bone', 4.6 + (y - 12) * 0.34 + (f(x, y - 1) ? 0 : -1.4) + (k > 14 && floor(k + (y - 10) * 0.7) % 4 === 0 ? 1 : 0) + (k < 14 && y > 11 && k % 3 === 0 ? 0.8 : 0)); }); for (const c of [14, 21, 29, 37]) for (let y = 8; y < 18; y++) { const x = X(c); if (f(x, y)) { A.set(x, y, 'wood', 5.6); } } for (let k = 0; k < 6; k++) A.set(X(19 + k), 13 + (k % 3), 'crimson', 5.4); }
  if (v === 1) { A.fill(i, 'stone', 4.8, (x, y) => (y === 3 || x === 3 ? -1.6 : y === 17 || x === 43 ? 2 : 0)); for (let y = 6; y < 15; y += 3) for (let x = 9; x < 38; x++) if (hh(x >> 1, y, 5) > 0.3 && abs(x - 23) > 4) { A.set(x, y, 'stone', 7.2); A.set(x, y + 1, 'stone', 3.4); } for (let y = 5; y < 16; y++) { A.set(23, y, 'stone', 7.4); A.set(24, y, 'stone', 3.4); } for (let x = 20; x < 27; x++) A.set(x, 8, 'stone', 7.4); }
  if (v === 2) { const s = pg([[3, 3], [17, 3], [14, 9], [18, 12], [13, 17], [3, 17]]); A.rim(s); A.fill(s, 'stone', 4.8, (x, y) => (y === 3 ? -1.4 : 0) + (hh(x >> 1, y >> 1, 8) > 0.9 ? 1 : 0)); for (const [x, y] of [[24, 16], [31, 15], [37, 16]]) A.rock(x, y, 3, 2, { ramp: 'stone', base: 5, seed: x }); for (let k = 0; k < 9; k++) A.set(22 + k, 17, 'bone', 5 + (k % 2)); }
  return A.frame({ line: false });
}
// Left on the ledge: candle ends, a row of cups, a skull, two books, a folded cloth with a flower.
function shelf(v) {
  const A = new Art(28, 18), g = 15, flame = (x, y) => { A.wick(x, y - 1); A.set(x, y - 1, 'gold', 0); A.set(x, y - 2, 'gold', 1); A.set(x, y - 3, 'ember', 2); };
  if (v === 0) { for (const [x, h] of [[4, 4], [8, 8], [13, 5], [18, 9], [23, 3]]) { const q = rect(x - 1, g - h, x + 1, g); A.rim(q); A.fill(q, 'bone', 4, (X) => (X - x) * 1.1); if (h !== 3) flame(x, g - h); A.set(x - 1, g + 1, 'bone', 5); if (h > 5) { A.set(x + 1, g + 1, 'bone', 6); A.set(x + 1, g + 2, 'bone', 6); } } }
  if (v === 1) { pot(A, 5, g + 1, 4, 9); pot(A, 13, g + 1, 3, 6); pot(A, 21, g + 1, 4, 10); }
  if (v === 2) { skull(A, 9, g - 4, 4, { seed: 6 }); skull(A, 19, g - 3.4, 3.6, { seed: 9 }); }
  if (v === 3) for (const [x0, x1, y, c] of [[5, 21, g - 2, 'crimson'], [7, 22, g - 5, 'cloth'], [6, 19, g - 8, 'moss']]) { const q = rect(x0, y, x1, y + 2); A.rim(q); A.fill(q, c, 5, (x, Y) => (Y === y ? -1.2 : 0)); A.fill(rect(x1 - 1, y + 1, x1, y + 2), 'bone', 4.4); }
  if (v === 4) { const c = pg([[4, g], [6, g - 4], [20, g - 5], [24, g], [23, g + 3], [18, g + 1], [12, g + 3], [6, g + 1]]); A.rim(c); A.fill(c, 'shroud', 4.6, (x) => sin(x * 0.9) * 0.8); A.beam([10, g - 4], [18, g - 7], 1.4, { ramp: 'moss', base: 5, rim: false }); A.fill(oval(19, g - 7, 1.8, 1.8), 'crimson', 4); }
  return A.frame({ line: false });
}
export default { hall: { wallface: () => [face(0), face(1), face(2), face(3)], walltop: () => [topTile()], buttress: K(2, buttress), niche: K(6, niche), loculus: K(4, loculus), shelf: K(5, shelf) } };
