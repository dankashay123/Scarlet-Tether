// Round 213: what a companion's own story is about (sheet `kin`; COMP and SIDE.comp_* in index.html).
//   Odo:    `muffled` a station bell tied up in cloth (0) and bare (1), `roster` the ringers' board, `hour` the great bell (0 still, 1 to the left, 2 to the right)
//   Merrin: `lectern` a reading stand (0 dark, 1 lit), `book` the reader's book, `spent` the one who held the light before (0 burning, 1 out)
//   Tamsin: `opened` a grave from the inside out (0) and filled again (1), `cross` a marker made from a spade (0 bare, 1 with flowers), `sexton` who lies in the last one (0, 1 covered)
import { Art, rect, pg, oval, but, noise as nz, hash as hh, sin, abs } from './build.mjs';
import { candle } from './chapel.mjs';
const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));

// A bell hung at (x, y), h high, leaning by q.
function bell(A, x, y, h, w, q = 0) {
  const c = (Y) => x + q * (Y - y) / h * w * 0.55, r = (Y) => { const u = (Y - y) / h; return w * (u < 0.14 ? 0.24 + u * 2 : u < 0.72 ? 0.5 + (u - 0.14) * 0.36 : 0.71 + ((u - 0.72) / 0.28) ** 2 * 0.29); };
  const f = (X, Y) => Y >= y && Y <= y + h && abs(X - c(Y)) <= r(Y); f.bb = [x - w * 1.7 | 0, y, x + w * 1.7 + 1 | 0, y + h]; A.rim(f);
  A.fill(f, 'gold', 4.6, (X, Y) => { const u = (X - c(Y)) / r(Y), v = (Y - y) / h; return (u < -0.75 ? 0.9 : u < -0.3 ? -2 : u < 0.2 ? -0.5 : u < 0.62 ? 1.1 : 2.4) + (abs(v - 0.2) < 0.03 || abs(v - 0.68) < 0.03 ? 1.4 : 0) + (v > 0.94 ? -0.9 : 0) + (nz(X * 0.3, Y * 0.3, 6) > 0.7 ? 1 : 0); });
  A.fill(oval(c(y + h), y + h, r(y + h) - 1, 1.6), 'ink', 0); A.fill(oval(c(y + h) + q * 4, y + h + 2, 2, 2.4), 'iron', 4);
}
function muffled(v) {
  const A = new Art(56, 84), g = 80; for (const x of [9, 46]) { A.beam([x, 10], [x, g], 6, { base: 5, seed: x }); A.beam([x + (x < 20 ? 3 : -3), 28], [x + (x < 20 ? 12 : -12), 15], 3, { base: 5.6, seed: 2 }); A.rock(x, g, 6, 3.6, { seed: x, base: 4.8 }); } A.beam([3, 12], [52, 12], 7, { base: 4.4, seed: 5 }); for (const x of [6, 49]) A.set(x, 12, 'iron', 2);
  A.fill(rect(26, 16, 29, 20), 'iron', 4);
  if (v) { bell(A, 27.5, 20, 25, 13); // the cloth, on the floor
    const c = pg([[15, g - 1], [18, g - 6], [25, g - 8], [32, g - 5], [40, g - 6], [42, g - 1]]); A.rim(c); A.fill(c, 'cloth', 4.6, (x, y) => sin(x * 0.9 + y * 0.6) * 1.1); }
  else { const c = pg([[21, 20], [34, 20], [37, 27], [42, 41], [40, 50], [36, 47], [31, 53], [26, 48], [20, 52], [15, 47], [14, 40], [18, 27]]); A.rim(c); A.fill(c, 'cloth', 4.4, (x, y) => (x - 28) * 0.11 + sin(x * 0.8 + (y - 20) * 0.12 * (x < 28 ? -1 : 1)) * 0.9 + (y > 46 ? 1 : 0));
    for (const [y, k] of [[26, 9], [42, 14]]) for (let x = 28 - k; x <= 28 + k; x++) { const Y = y + Math.round(((x - 28) / k) ** 2 * -2); if (c(x, Y)) { A.set(x, Y, 'sand', x % 3 ? 4 : 6); A.set(x, Y + 1, 'sand', 7); } } A.fill(rect(26, 41, 29, 45), 'sand', 5); A.beam([27, 45], [24, 57], 1.6, { ramp: 'sand', base: 5 }); }
  return A.frame();
}
function roster() { // the ringers' board: hours down the side, a name to each, one of them scratched out
  const A = new Art(58, 74), g = 70; for (const x of [10, 46]) { A.beam([x, 14], [x, g], 5, { base: 5.4, seed: x }); A.rock(x, g, 5, 3.4, { seed: x, base: 5 }); } const b = pg([[4, 10], [28, 4], [53, 10], [53, 50], [4, 50]]); A.rim(b); A.planks(b, { w: 9, base: 6, seed: 3, level: true }); const f = rect(9, 13, 48, 46); A.rim(f); A.fill(f, 'slate', 6.6, (x, y) => (nz(x * 0.2, y * 0.2, 3) > 0.62 ? 0.8 : 0));
  for (let k = 0; k < 7; k++) { const y = 16 + k * 4, me = k === 4; for (let i = 0; i <= k % 4; i++) A.set(12 + i * 2, y, 'gold', 3), A.set(12 + i * 2, y + 1, 'gold', 4.6); const l = 12 + (hh(k, 5) * 10 | 0); for (let x = 22; x < 22 + l; x++) if ((x * 5 + k) % 7) A.set(x, y + ((x + k) % 3 === 0 ? 1 : 0), me ? 'crimson' : 'bone', me ? 3 : 4); if (me) for (let x = 20; x < 46; x++) { A.set(x, y + Math.round(sin(x * 0.7)), 'crimson', 4); A.set(x, y + 1 - Math.round(sin(x * 0.7)), 'crimson', 5); } }
  A.set(28, 8, 'gold', 2); A.fill(rect(27, 8, 30, 10), 'gold', 4); return A.frame();
}
function hour(v) { // the great bell nobody was to ring, in its own frame, and the rope
  const W = 104, A = new Art(W, 118), g = 113, q = [0, -1, 1][v]; for (const [x, d] of [[14, 1], [90, -1]]) { A.beam([x, 12], [x - d * 4, g], 9, { base: 5, seed: x }); A.beam([x + d * 4, 46], [x + d * 24, 16], 5, { base: 5.6, seed: 2 }); A.rock(x - d * 4, g, 9, 5, { seed: x, base: 4.8 }); }
  A.beam([4, 13], [100, 13], 11, { base: 4.4, seed: 5 }); for (const x of [14, 90]) { A.fill(rect(x - 2, 8, x + 2, 18), 'iron', 4); A.set(x, 10, 'iron', 1); A.set(x, 16, 'iron', 1); } A.fill(rect(44, 18, 60, 22), 'iron', 4.6); A.fill(rect(44, 18, 60, 18), 'iron', 2.6);
  bell(A, 52, 22, 52, 27, q * 0.8); const bx = 52 + q * 12; for (let y = 78; y < 106; y++) { const x = Math.round(bx - q * (y - 78) * 0.3 + sin(y * 0.3) * 0.6); A.set(x, y, 'sand', y % 3 ? 4 : 6); A.set(x + 1, y, 'sand', y % 3 ? 5.6 : 7); } A.fill(oval(Math.round(bx - q * 8), 106, 2.4, 3), 'crimson', 4); return A.frame();
}
function lectern(v) {
  const A = new Art(46, 76), g = 72; A.fill(oval(23, g - 1, 15, 3), 'stone', 5.6); A.turned(23, 34, g - 2, (y) => (y < 40 ? 6 - (y - 34) * 0.3 : y > 62 ? 4 + (y - 62) * 0.9 : 3.4), { ramp: 'wood', base: 5 });
  const d = pg([[6, 30], [38, 22], [41, 28], [9, 38]]); A.rim(d); A.planks(d, { w: 8, base: 4.6, seed: 2, level: true }); A.fill(pg([[9, 38], [41, 28], [41, 31], [9, 41]]), 'wood', 7); // the slope, bare: the book is gone
  for (const [x, y] of [[13, 32], [34, 27]]) A.set(x, y, 'iron', 2);
  for (const [x, l] of [[31, 13], [33, 20], [35, 26], [38, 15], [28, 7]]) for (let y = 24; y < 24 + l; y++) { A.set(x, y, 'bone', 3 + (y % 5 === 0 ? 1 : 0)); A.set(x + 1, y, 'bone', 5); } A.fill(oval(34, 23, 6, 2.4), 'bone', 3.4, (x) => (x - 34) * 0.3); // wax, years of it, where a head was
  for (const [x, w] of [[8, 5], [30, 8]]) A.fill(oval(x + 4, g, w, 1.6), 'bone', 4.6); if (v) candle(A, 34, 22, 9, {}); else A.fill(rect(33, 18, 35, 22), 'bone', 4); return A.frame();
}
function book() {
  const A = new Art(50, 34), g = 30; A.rock(24, g - 3, 20, 6, { seed: 7, base: 5 }); const c = pg([[5, 14], [24, 18], [44, 11], [46, 17], [25, 25], [5, 20]]); A.rim(c); A.fill(c, 'crimson', 6);
  for (const [p, s] of [[[[7, 11], [15, 8], [24, 14], [24, 20], [7, 16]], 3], [[[24, 14], [33, 6], [43, 8], [43, 14], [24, 20]], 3.6]]) { const f = pg(p); A.rim(f); A.fill(f, 'bone', s, (x, y) => (nz(x * 0.4, y * 0.4, 3) > 0.68 ? 1.4 : 0)); } for (let k = 0; k < 3; k++) { for (let x = 9; x < 21; x++) if ((x + k) % 5) A.set(x, 11 + k * 2 + ((x - 9) * 0.25 | 0), 'ink', 2.6); for (let x = 27; x < 40; x++) if ((x + k * 2) % 6) A.set(x, 15 + k * 2 - ((x - 26) * 0.4 | 0), 'ink', 2.6); }
  for (let y = 14; y < 27; y++) A.set(25 + (y > 20 ? 1 : 0), y, 'crimson', 3.4); return A.frame();
}
function spent(v) { // on a reading stool, bowed over, more wax than anybody; one wick still going
  const A = new Art(64, 76), g = 71; A.fill(oval(31, g - 1, 27, 4), 'bone', 5.4, (x, y) => (nz(x * 0.2, y * 0.3, 2) > 0.55 ? 0.9 : 0)); for (const x of [16, 40]) A.beam([x, 48], [x - 2, g - 2], 4, { base: 6, seed: x });
  const r = pg([[14, 48], [20, 33], [29, 26], [40, 27], [47, 36], [49, 50], [54, 66], [45, 70], [36, 66], [26, 70], [15, 68]]); A.rim(r); A.fill(r, 'cloth', 5.6, (x, y) => (x - 30) * 0.05 + (abs(((x - 31) * (1 - (y - 26) * 0.006) + 40) % 7) < 1.2 ? 1.4 : 0) + (y > 60 ? 0.8 : 0));
  for (const [a, b] of [[[21, 38], [33, 54]], [[44, 40], [38, 55]]]) A.beam(a, b, 5, { ramp: 'cloth', base: 5, seed: 1 }); A.fill(oval(35, 55, 5, 3), 'sand', 4.6);
  const h = pg([[27, 18], [33, 12], [42, 12], [48, 19], [48, 28], [42, 34], [33, 33], [27, 26]]); A.rim(h); A.fill(h, 'sand', 5, (x, y) => (x - 37 + y - 22) * 0.12); A.fill(pg([[35, 24], [39, 20], [45, 21], [46, 28], [41, 32], [36, 30]]), 'ink', 0);
  const w = (x, y) => y >= 9 + abs(x - 37) * 0.35 && y <= 17 + hh(x >> 1, 9) * 34 && x >= 25 && x <= 50 && !(x > 35 && x < 46 && y > 19 && y < 32); w.bb = [24, 6, 51, 54]; A.fill(w, 'bone', 3.4, (x, y) => (x % 2 ? 1.4 : 0) + (x - 37) * 0.09 + (y > 40 ? 0.7 : 0));
  if (!v) candle(A, 37, 9, 4, {}); else { A.fill(rect(36, 6, 37, 9), 'bone', 4); A.set(37, 5, 'ink', 1); for (let y = 0; y < 5; y++) A.set(37 + Math.round(sin(y) * 1), y, 'slate', 5 - y * 0.4); } return A.frame();
}
function opened(v) {
  const A = new Art(86, 44), g = 39, hump = (cx, cy, rx, ry, s) => { const f = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (nz(x * 0.3, y * 0.4, s) - 0.5) * 0.5; f.bb = [cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3]; A.rim(f); A.fill(f, 'earth', 5.4, (x, y) => (y - cy) * 0.22 + (x - cx) * 0.03 + (hh(x, y, s) > 0.88 ? -1.4 : hh(x >> 1, y >> 1, s) > 0.8 ? 1 : 0)); };
  if (v) { hump(41, 25, 32, 9, 4); for (const [x, y] of [[18, 26], [30, 20], [52, 27], [64, 23]]) A.rock(x, y, 3.4, 2.2, { seed: x, base: 4.6 }); const m = pg([[73, 12], [79, 12], [80, 36], [72, 36]]); A.rim(m); A.planks(m, { w: 8, base: 5, seed: 1 }); return A.frame(); }
  hump(43, 24, 38, 14, 4); const p = pg([[15, 17], [68, 15], [72, 30], [12, 32]]); A.rim(p); A.fill(p, 'ink', 1, (x, y) => (y < 19 ? 1.6 : 0)); A.each(p, (x, y) => { if (y < 21 && !(x % 11 === 0)) A.set(x, y, 'earth', 7 + (hh(x, y) > 0.7 ? 1 : 0)); });
  for (const [x, y, l, s] of [[24, 28, 17, 0.12], [46, 25, 20, -0.2]]) { const b = pg([[x, y], [x + l, y + l * s], [x + l, y + l * s + 5], [x, y + 5]]); A.rim(b); A.planks(b, { w: 5, base: 5, seed: x, level: true }); } // the lid, broken from below
  for (const x of [20, 34, 50, 61]) for (let k = 0; k < 4; k++) for (let y = 31; y < 37 - (k % 2); y++) A.set(x + k * 2, y, 'earth', 8); for (const [x, y] of [[8, 30], [77, 21], [70, 35]]) A.rock(x, y, 3.4, 2.2, { seed: x, base: 4.6 }); return A.frame(); // where hands went over the edge
}
function cross(v) {
  const A = new Art(44, 62), g = 57, f = (x, y) => ((x - 21) / 19) ** 2 + ((y - g + 1) / 5) ** 2 <= 1; f.bb = [1, g - 7, 41, g + 5]; A.rim(f); A.fill(f, 'earth', 5.6, (x, y) => (y - g) * 0.2 + (hh(x, y) > 0.86 ? -1.2 : 0)); A.beam([21, 16], [21, g - 2], 4, { base: 5, seed: 2 }); A.beam([10, 27], [32, 25], 4, { base: 5, seed: 6 });
  const s = pg([[14, 3], [28, 3], [29, 13], [23, 19], [19, 19], [13, 13]]); A.rim(s); A.fill(s, 'iron', 4, (x, y) => (x - 21) * 0.22 + (nz(x * 0.4, y * 0.4, 3) > 0.6 ? 2 : 0)); for (let k = 0; k < 5; k++) A.set(18 + k * 1.4, 26 + (k % 2), 'sand', 4); for (const x of [11, 13, 15, 27, 29]) A.set(x, 26, 'ink', 2);
  A.grass(2, 40, g + 2, { seed: 4, n: 0.35 }); if (v) for (const [x, y, r] of [[14, g - 4, 'violet'], [18, g - 6, 'crimson'], [23, g - 5, 'violet'], [27, g - 3, 'bone'], [10, g - 2, 'crimson']]) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) A.set(x + a, y + b, r, a || b ? 4.4 : 2.4); for (let k = 1; k < 5; k++) A.set(x + (k > 2 ? 1 : 0), y + 1 + k, 'grass', 5); } return A.frame();
}
function sexton(v) {
  const A = new Art(96, 46), g = 41, side = (x, y) => x > 3 && x < 92 && ((x - 48) / 45) ** 4 + ((y - 24) / 17) ** 2 <= 1; side.bb = [3, 6, 93, 42];
  if (v) { const f = (x, y) => ((x - 48) / 40) ** 2 + ((y - 25) / 12) ** 2 <= 1 + (nz(x * 0.3, y * 0.4, 9) - 0.5) * 0.4; f.bb = [5, 10, 91, 40]; A.rim(f); A.fill(f, 'earth', 5.4, (x, y) => (y - 25) * 0.24 + (hh(x, y, 3) > 0.88 ? -1.4 : 0)); A.beam([80, 4], [80, 30], 3, { base: 5, seed: 1 }); A.beam([74, 4], [86, 4], 3, { base: 5 }); candle(A, 14, 36, 7, {}); return A.frame(); }
  A.rim(side); A.fill(side, 'earth', 5.6, (x, y) => (y - 24) * 0.12 + (hh(x, y, 3) > 0.88 ? -1.2 : 0)); const p = pg([[10, 14], [86, 13], [88, 34], [9, 35]]); A.rim(p); A.fill(p, 'earth', 8); A.each(p, (x, y) => { if (y < 17) A.set(x, y, 'ink', 1); });
  for (const [y, d] of [[21, 0], [27, 2]]) { A.beam([52, y], [74 + d, y + 1], 5, { ramp: 'wood', base: 6, seed: y }); const f = pg([[73 + d, y - 3], [80 + d, y - 2], [81 + d, y + 4], [74 + d, y + 4]]); A.rim(f); A.fill(f, 'wood', 7); } // a sexton's coat, boots, a cage, and dust in the shape of somebody
  const t = pg([[30, 16], [54, 18], [55, 31], [30, 32]]); A.rim(t); A.fill(t, 'moss', 6, (x, y) => (y - 22) * 0.12 + (abs((x + y * 0.3) % 9) < 1 ? 1.2 : 0)); A.fill(rect(49, 18, 51, 31), 'wood', 5); A.beam([34, 20], [46, 24], 4, { ramp: 'moss', base: 5 }); A.beam([34, 29], [46, 26], 4, { ramp: 'moss', base: 5.4 });
  A.beam([26, 25], [72, 24], 2.4, { base: 4.4, seed: 3 }); const s = pg([[72, 20], [80, 20], [85, 24], [80, 28], [72, 28]]); A.rim(s); A.fill(s, 'iron', 4, (x, y) => (y - 24) * 0.4);
  const c = oval(20, 24, 9, 7.6); A.rim(c); A.fill(c, 'ink', 1); for (let k = -3; k <= 3; k++) for (let x = 11; x <= 29; x++) { const y = Math.round(24 + k * 2.5 * Math.sqrt(Math.max(0, 1 - ((x - 20) / 10) ** 2))); if (c(x, y)) A.set(x, y, 'iron', 3.4 + abs(k) * 0.4); } A.fill(rect(28, 18, 29, 30), 'roof', 4); return A.frame();
}
export default { kin: { muffled: K(2, muffled), roster: K(1, roster), hour: K(3, hour), lectern: K(2, lectern), book: K(1, book), spent: K(2, spent), opened: K(2, opened), cross: K(2, cross), sexton: K(2, sexton) } };
