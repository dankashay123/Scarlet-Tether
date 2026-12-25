// Round 214: the Offering Wall in Vael (sheet `offer`): `wall` (a length of old stone with ten niches in two rows, one a slot, an iron
// rail with hooks over them and a ledge under them; the game lays the pieces left there into it), `heap` (what lies at its foot, five
// sizes).
import { Art, rect, arch, oval, pg, but, noise as nz, hash as hh, sin, abs, round, floor } from './build.mjs';
import { block } from './masonry.mjs';

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
// Where things go, shared with index.html (WALL_NX, WALL_NY): the middles of the niches, from the frame's top left.
const NX = [31, 69, 107, 145, 183], NY = [84, 119];
const iron = (A, f, base = 4.8) => { A.rim(f); A.each(f, (x, y) => A.set(x, y, 'iron', base + (!f(x - 1, y) || !f(x, y - 1) ? -1.8 : !f(x + 1, y) || !f(x, y + 1) ? 1.8 : 0) + (hh(x, y, 3) > 0.9 ? 1 : 0))); };
const candle = (A, x, g, h, w = 2) => { const f = rect(x - w, g - h, x + w, g); A.rim(f); A.each(f, (X, Y) => A.set(X, Y, 'bone', 3 + (X - x + w) + (Y < g - h + 2 ? -1 : 0))); for (let k = 0; k < 3; k++) { const X = x - w + floor(hh(x, k, 2) * (w * 2 + 1)); for (let y = g - 1; y < g + 2; y++) A.set(X, y, 'bone', 4); } };

function nicheIn(A, cx, y1, hw, h, seed) {
  const i = arch(cx, y1, hw, h, true), o = arch(cx, y1, hw + 3, h + 3, true); A.rim(i);
  A.each(but(o, i), (x, y) => { const a = floor((Math.atan2(y - y1 + h - hw, x - cx) + Math.PI) * 3.2), up = y < y1 - h + hw, j = up ? a !== floor((Math.atan2(y - y1 + h - hw, x + 1 - cx) + Math.PI) * 3.2) : (y1 - y) % 7 === 0; A.set(x, y, 'stone', j ? 7 : (x < cx ? 2.6 : 4.4) + (hh(up ? a : floor((y1 - y) / 7), seed) - 0.5) * 1.2); });
  A.each(i, (x, y) => { const d = (x - cx + hw) / (hw * 2), t = (y - y1 + h) / h; A.set(x, y, 'ink', 1.1 + d * 1.3 + t * 0.8); if (y > y1 - 4) A.set(x, y, 'stone', 5.6 + (y1 - y) * 0.5 - d * 0.8); });
}
function wall() {
  const W = 216, H = 161, A = new Art(W, H), g = 157, top = 22, L = 8, R = 207;
  // the coping: heavy slabs, their tops worn, two knocked askew, and the wall's own top seen behind them
  const face = rect(L, top + 9, R, g - 14);
  A.rim(face); A.stones(face, { bw: 15, bh: 9, base: 4.4, seed: 31, worn: 0.12, gone: 0.01, vary: 1.2 });
  for (let k = 0, x = L - 4; x < R + 2; k++) { const w = 24 + floor(hh(k, 3) * 10), x1 = Math.min(R + 4, x + w), y = top - (k % 3 === 1 ? 1 : 0); block(A, x, x1 - 1, y, 6, 7, { base: 4, seed: 40 + k, chip: 0.7 }); x = x1; if (R + 4 - x < 12) x = R + 4; }
  // a raised gable in the middle with the sign of the place cut into it: an open ring and the nail through it
  const gb = pg([[72, top + 1], [86, 3], [130, 3], [144, top + 1]]); A.rim(gb); A.stones(gb, { bw: 13, bh: 8, base: 4, seed: 7, worn: 0.1, gone: 0 }); block(A, 82, 134, 0, 4, 4, { base: 3.6, seed: 9 });
  { const r = but(oval(108, 15.5, 6.6, 6.6), oval(108, 15.5, 4.4, 4.4)); A.each(r, (x, y) => A.set(x, y, 'ink', 2.5)); A.each(rect(107, 7, 109, 27), (x, y) => A.set(x, y, 'iron', x === 107 ? 2.6 : x === 108 ? 4 : 6.4)); A.each(rect(105, 6, 111, 7), (x, y) => A.set(x, y, 'iron', y === 6 ? 2.4 : 5)); }
  // the rail and its hooks
  for (const x of [L + 6, 108, R - 6]) { iron(A, rect(x - 2, 38, x + 2, 43)); A.set(x, 40, 'ink', 1); }
  A.each(rect(L + 6, 40, R - 6, 41), (x, y) => { A.set(x, y - 1, 'ink', 1.4); A.set(x, y, 'iron', y === 40 ? 3.4 : 6); A.set(x, 42, 'ink', 2); });
  for (let k = 0; k < 8; k++) { const x = 24 + k * 24; for (const [dx, dy, s] of [[0, 42, 4], [0, 43, 4], [0, 44, 5], [-1, 45, 5], [-2, 44, 4]]) A.set(x + dx, dy, 'iron', s); }
  // the ten niches
  for (const y of NY) NX.forEach((x, i) => nicheIn(A, x, y + 13, 13, 27, i + y));
  // names scratched and nailed on slips between them; wax run down from the rail
  for (let k = 0; k < 9; k++) { const x = 47 + (k % 5) * 38 - 0, y = k < 5 ? 76 : 111; if (x > 190) continue; const p = rect(x + 1, y, x + 5, y + 8 + (k % 3)); A.rim(p); A.each(p, (X, Y) => A.set(X, Y, 'bone', 4 + (X - x) * 0.4 + ((Y - y) % 3 === 2 ? 2.4 : 0))); A.set(x + 3, y, 'iron', 2); }
  // the ledge in front: a step deep enough to stand things on, candles burnt down on it
  block(A, 2, 213, g - 22, 11, 10, { base: 3.9, seed: 12, j: 27, chip: 0.9 });
  for (const [x, h] of [[12, 9], [18, 5], [198, 8], [204, 4], [88, 5], [126, 6]]) candle(A, x, g - 15, h);
  A.each(rect(4, g - 12, 212, g - 1), (x, y) => { if (A.has(x, y) && nz(x * 0.3, 2, 5) > 0.72 && y < g - 12 + nz(x * 0.8, 3, 6) * 9) A.set(x, y, 'bone', 4.6 + hh(x, y) * 1.4); });
  A.stain(rect(L, 44, R, g - 22), { amt: 0.4, seed: 4 }); A.moss(rect(0, 60, W - 1, g - 1), { h: 26, seed: 8, amt: 0.3, ramp: 'moss' });
  for (const [x, h] of [[12, 9], [18, 5], [198, 8], [204, 4], [88, 5], [126, 6]]) A.wick(x, g - 16 - h);
  return A.frame();
}
// The heap: helms on their sides, blades, straps, a boot, a shield's rim; it grows from a few things to a drift.
function heap(n) {
  const W = 74, H = 40, A = new Art(W, H), g = 37; if (!n) { A.set(36, g, 'stone', 6); A.set(37, g, 'stone', 7); return A.frame(); }
  // a helm lying where it was dropped: a peaked skull, a brow band, a cheek piece, dark inside
  const helm = (x, y, s = 1) => { const o = pg([[x - 7 * s, y - 2], [x - 6 * s, y - 8], [x - 1 * s, y - 13], [x + 4 * s, y - 10], [x + 7 * s, y - 5], [x + 6 * s, y], [x - 3 * s, y]]), inn = pg([[x + 1 * s, y - 6], [x + 7 * s, y - 5], [x + 6 * s, y], [x + 1 * s, y]]); A.rim(o);
    A.each(o, (X, Y) => { const u = (X - x) / 7; A.set(X, Y, 'iron', 5 + u * 1.4 + (Y > y - 3 ? 1 : 0) - (Y < y - 9 ? 1.2 : 0) + (abs(Y - (y - 7) - (X - x) * 0.15 * s) < 1 ? 1.8 : 0) + (hh(X, Y, 2) > 0.9 ? 1.2 : 0)); if (hh(X >> 1, Y >> 1, 6) > 0.9) A.set(X, Y, 'pot', 6); });
    A.each(inn, (X, Y) => { if (o(X, Y)) A.set(X, Y, 'ink', 1); }); A.set(x - 4 * s, y - 6, 'iron', 2); A.set(x - 1 * s, y - 6, 'iron', 2); };
  const blade = (x, y, dx, l, r = 'iron') => { for (let k = 0; k < l; k++) { const X = round(x + dx * k), Y = y - k; for (const [d, s] of [[-1, 0], [0, 3], [1, 5.4], [2, 0]]) A.set(X + d, Y, s ? r : 'ink', s ? s + 1 : 1.2); } const X = x, Y = y + 1; for (let d = -4; d <= 5; d++) A.set(X + d, Y, 'iron', d < 0 ? 5 : 7); for (let k = 1; k < 5; k++) A.set(X, Y + k, 'wood', 5); };
  const cloth = (x, y, w, h, r) => { const f = pg([[x - w, y], [x - w * 0.7, y - h * 0.7], [x - w * 0.1, y - h], [x + w * 0.6, y - h * 0.6], [x + w, y]]); A.rim(f); A.each(f, (X, Y) => A.set(X, Y, r, 6 + sin((X - x) * 0.7 + (Y - y) * 0.2) * 1.5 + (X - x) / w)); };
  const boot = (x, y) => { const f = pg([[x, y - 9], [x + 5, y - 9], [x + 6, y - 4], [x + 11, y - 2], [x + 11, y], [x, y]]); A.rim(f); A.each(f, (X, Y) => A.set(X, Y, 'wood', 5 + (X - x) * 0.2 + (Y > y - 2 ? 1.6 : 0))); };
  if (n > 3) { cloth(37, g - 12, 22, 15, 'violet'); blade(26, g - 16, 0.35, 19); blade(48, g - 14, -0.3, 20); helm(36, g - 14); }
  if (n > 2) { blade(17, g - 9, 0.5, 16); cloth(47, g - 7, 18, 13, 'crimson'); helm(27, g - 7); helm(54, g - 6, -1); }
  if (n > 1) { cloth(24, g - 2, 17, 12, 'cloth'); blade(58, g - 6, -0.6, 13); boot(41, g - 3); helm(15, g - 1); }
  helm(35, g); boot(47, g); cloth(60, g, 9, 7, 'crimson'); if (n > 1) boot(3, g);
  return A.frame();
}
export default { offer: { offering: K(1, wall), heap: K(5, heap) } };
