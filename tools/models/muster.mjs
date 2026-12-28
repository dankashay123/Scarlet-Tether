// Round 243: the Muster (sheet `muster`): one bell for each Warden, rung to call it back.
// bell: 0 tied up in sackcloth (never killed), 1 hanging still, 2 to 5 swinging, 6 split and silent (killed again). `beam` the timber they hang from on the
// hall's back wall (tiles, 96 px), `pull` the great rope in the middle of the hall (0 hanging, 1 pulled down, 2 let go), `stand` the frame in Vael
// (how many of its fourteen bells are untied), `peg` an iron hook with a rope's end wound on it.
import { Art, rect, pg, oval, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, max, min, hypot } from './build.mjs';
import { block, disc } from './masonry.mjs';
const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
// A bell's half width at u (0 the crown, 1 the lip).
const prof = (u) => (u < 0.1 ? 0.3 + u * 2.2 : u < 0.7 ? 0.52 + (u - 0.1) * 0.24 : 0.664 + ((u - 0.7) / 0.3) ** 1.7 * 0.336);
function bellAt(A, cx, y0, h, w, { tilt = 0, base = 4, split = false, tongue = true } = {}) {
  const c = cos(tilt), s = sin(tilt), inv = (x, y) => [(x - cx) * c + (y - y0) * s, -(x - cx) * s + (y - y0) * c], f = (x, y) => { const [u, v] = inv(x, y); return v >= 0 && v <= h && abs(u) <= prof(v / h) * w; }; f.bb = [cx - w - 8, y0 - 6, cx + w + 8, y0 + h + 8];
  if (tongue) { const L = h + 3, sw = tilt * 1.7, bx = cx - sin(sw) * L, by = y0 + cos(sw) * L, t = oval(bx, by, 2.2, 2.4); A.rim(t); A.fill(t, 'iron', 4.6, (x) => (x - bx) * 0.7); }
  const lug = oval(cx, y0 - 1, w * 0.2 + 1, 2.4); A.rim(lug); A.fill(lug, 'iron', 4.4, (x) => (x - cx) * 0.4); A.rim(f);
  A.each(f, (x, y) => { const [u, v] = inv(x, y), t = v / h, q = u / (prof(t) * w), band = t > 0.16 && t < 0.22 || t > 0.66 && t < 0.71 || t > 0.76 && t < 0.79; A.set(x, y, 'gold', base + 1.2 + (q < -0.8 ? 0.8 : q < -0.45 ? -1.7 : q < -0.1 ? -0.5 : q < 0.35 ? 0.7 : q < 0.7 ? 1.7 : 2.6) + (band ? -0.9 : 0) + (t > 0.93 ? -0.8 : 0) + (nz(x * 0.3, y * 0.18, w) > 0.7 ? 0.7 : 0)); });
  if (split) for (let k = 0, X = cx + w * 0.34; k < h * 0.72; k++) { const y = y0 + h - k; X += (hh(k >> 2, w, 5) - 0.56) * 1.5; if (f(X, y)) { A.set(X, y, 'ink', 1); if (k < h * 0.5) A.set(X + 1, y, 'ink', 1); if (k < h * 0.2) A.set(X + 2, y, 'ink', 1); A.set(X - 1, y, 'gold', base - 1); } }
  return f;
}
// The same bell in a sack: tied at the neck, so that it cannot speak.
function sackAt(A, cx, y0, h, w) {
  const f = (x, y) => { const t = (y - y0) / h; return t >= -0.06 && t <= 1.08 && abs(x - cx + sin(t * 5) * 0.8) <= w * (t < 0.16 ? 0.34 + (t < 0.06 ? (0.06 - t) * 4 : 0) : 0.4 + min(1, (t - 0.16) * 2.4) * 0.5 - (t > 0.95 ? (t - 0.95) * 2 : 0)); }; f.bb = [cx - w - 2, y0 - 2, cx + w + 2, y0 + h * 1.1]; A.rim(f);
  A.each(f, (x, y) => { const u = (x - cx) / w, t = (y - y0) / h, fold = sin(u * 9 + sin(t * 4) * 0.9); A.set(x, y, 'sand', 5 + u * 1.7 + (fold > 0.5 ? -1.2 : fold < -0.6 ? 1.6 : 0) + (t > 0.9 ? 1.2 : 0) + ((x + y) % 3 === 0 && hh(x, y, 2) > 0.7 ? 0.7 : 0)); });
  for (let y = 0; y < 2; y++) for (let x = -w * 0.42; x <= w * 0.42; x++) A.set(round(cx + x), round(y0 + h * 0.13) + y, 'blood', 4 + y * 1.6 + x * 0.1); for (let k = 0; k < h * 0.3; k++) A.set(cx + w * 0.4 + sin(k * 0.4), y0 + h * 0.13 + k, 'blood', 5);
}
function bell(v) { // 38 x 50, hangs from its top edge's middle (the game places it by the foot: 50 below the beam)
  const A = new Art(38, 50), cx = 19, a = [0, 0, -0.3, -0.12, 0.3, 0.12, 0][v]; for (let y = 0; y < 9; y++) for (const x of [-1, 0, 1]) A.set(cx + x + (v > 1 ? 0 : 0), y, 'iron', 4.4 + x * 1.3 + (y % 3 === 2 ? 1.6 : 0));
  if (v === 0) sackAt(A, cx, 9, 31, 14); else bellAt(A, cx, 10, 29, 14, { tilt: a, split: v === 6, base: v === 6 ? 5 : 4 }); return A.frame();
}
function beam() { const A = new Art(96, 13), f = rect(0, 2, 95, 11); A.each(f, (x, y) => A.set(x, y, 'wood', (y === 2 ? 3.4 : y > 9 ? 7 : 5) + (nz(x * 0.07, y * 0.8, 4) > 0.6 ? 0.9 : 0) + (hh(x >> 3, y, 7) > 0.86 ? 0.8 : 0))); for (let x = 0; x < 96; x++) { A.set(x, 1, 'ink', 1); A.set(x, 12, 'ink', 1); } for (const x of [22, 70]) { for (let y = 1; y < 13; y++) for (let k = 0; k < 6; k++) A.set(x + k, y, 'iron', 4 + k * 0.5 + (y > 9 ? 1 : 0)); A.set(x + 2, 4, 'iron', 2); A.set(x + 2, 9, 'iron', 3); A.set(x - 1, 6, 'ink', 1); A.set(x + 6, 6, 'ink', 1); } return A.frame({ line: false }); }
// The great rope: comes down out of the dark, a grip of red cloth on it, its end over a ring in the floor.
function pull(v) {
  const A = new Art(44, 128), g = 124, cx = 22, d = [0, 13, -7][v]; disc(A, cx, g - 6, 17, 6, 4, { base: 4.4 }); { const r = (x, y) => { const q = hypot(x - cx, (y - g + 7) / 0.42); return q <= 9 && q > 6; }; r.bb = [cx - 10, g - 12, cx + 10, g - 2]; A.rim(r); A.fill(r, 'iron', 4.4, (x, y) => (x - cx) * 0.15 + (y - g + 7) * 0.4); }
  const X = (y) => cx + (v === 2 ? sin(y * 0.09) * 2.4 : sin(y * 0.03) * 0.8), end = 100 + d; const rope = (x, y) => y < end && abs(x - X(y)) <= 2.2; rope.bb = [10, 0, 34, end]; A.rim(rope); A.each(rope, (x, y) => A.set(x, y, 'sand', 5 + (x - X(y)) * 0.7 + ((y * 2 + round(x - X(y)) * 2) % 8 < 3 ? 1.6 : 0) + (y < 30 ? (30 - y) * 0.07 : 0)));
  const gy = 62 + d, gr = (x, y) => y >= gy && y <= gy + 24 && abs(x - X(y)) <= 4.2 - (y < gy + 2 || y > gy + 22 ? 1 : 0); gr.bb = [10, gy, 34, gy + 24]; A.rim(gr); A.each(gr, (x, y) => A.set(x, y, 'blood', 4.6 + (x - X(y)) * 0.45 + ((y - gy + floor((x - cx) * 0.6)) % 5 === 0 ? 2 : 0)));
  const kn = oval(X(end - 3), end - 1, 4.4, 4.4); A.rim(kn); A.fill(kn, 'sand', 4.8, (x, y) => (x - cx) * 0.3 + (y - end) * 0.2 + ((x + y) % 4 === 0 ? 1.4 : 0)); for (let k = -3; k < 4; k++) for (let y = 0; y < 5 + hh(k, 3) * 4; y++) A.set(X(end) + k, end + 3 + y, 'sand', 5 + k * 0.4 + (y & 1)); return A.frame();
}
// In Vael: a long frame of timber on stone feet, two rows of seven bells, a little roof of shingles, a desk with a book of names? No: a slab with strokes on it.
const AT = Array.from({ length: 14 }, (_, i) => [26 + (i % 7) * 19, i < 7 ? 30 : 62]);
function stand(n) {
  const W = 166, H = 118, A = new Art(W, H), g = H - 4; for (const x of [6, 78, 150]) { block(A, x - 2, x + 12, g - 9, 6, 6, { base: 4.4, seed: x, chip: 0 }); }
  for (const x of [11, 83, 155]) A.beam([x, g - 7], [x, 14], 6, { base: 5, seed: x }); for (const [a, b] of [[[14, 34], [26, 22]], [[152, 34], [140, 22]], [[80, 34], [68, 22]], [[86, 34], [98, 22]]]) A.beam(a, b, 3, { base: 5.4 });
  for (const y of [22, 54]) A.beam([5, y], [161, y], 6, { base: 4.8, seed: y }); const roof = pg([[2, 18], [10, 4], [156, 4], [164, 18]]); A.rim(roof); A.shingles(roof, { ramp: 'roof', base: 5, seed: 4 });
  AT.forEach(([x, y], i) => { const X = x + (x > 82 ? 6 : 0) - 1, up = i < n; for (let k = 0; k < 4; k++) { A.set(X, y - 5 + k, 'iron', 4 + (k & 1)); A.set(X + 1, y - 5 + k, 'iron', 6); } if (up) bellAt(A, X, y, 16, 7.6, { base: 3.6 }); else sackAt(A, X, y - 1, 17, 7.6); });
  A.moss(rect(4, g - 14, 162, g), { h: 6, seed: 3, amt: 0.3, ramp: 'moss' }); return A.frame();
}
export default { muster: { bell: K(7, bell), beam: () => [beam()], pull: K(3, pull), stand: K(15, stand) } };
