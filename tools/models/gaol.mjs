// Round 210: the Gaol under Vael (sheet `gaol`) and the hall of Those Before You (sheet `past`).
// gaol: `cell` (a cell let into the back wall, 0 bare, 1 scratched), `grille` (its iron, the game hoists it), `winch` (8 frames, one
// spoke's turn), `stair` (the way up), `desk` (the gaoler's table), `drain`, `mouth` (the way down, in Vael), `rack` (hooks, tools).
// past: `robe` (a tall niche with an empty robe on a nail: class * 2 + lit; 6 and 7 without the robe, 8 and 9 the Bloodsmith's, 10 and 11 the Ossuarist's), `names` (the ring of names cut into the floor),
// `five` (the slab with five candles before the vault in Vael, frame = how many burn), `lamp` (a floor candle, 0 out, 1 lit), `veil`.
import { Art, rect, pg, oval, arch, but, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, max, hypot } from './build.mjs';
import { block, disc } from './masonry.mjs';

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
const ring = (cx, cy, r, t = 1.5) => { const f = (x, y) => { const d = hypot(x - cx, y - cy); return d <= r && d > r - t; }; f.bb = [floor(cx - r), floor(cy - r), round(cx + r) + 1, round(cy + r) + 1]; return f; };
const iron = (A, f, base = 4.5) => dark(A, f, base + 1.3);
const dark = (A, f, base) => { A.rim(f); A.each(f, (x, y) => A.set(x, y, 'iron', base + (!f(x - 1, y) || !f(x, y - 1) ? -1.8 : !f(x + 1, y) || !f(x, y + 1) ? 1.8 : 0) + (hh(x, y, 3) > 0.92 ? 1 : 0))); };
const chain = (A, x, y0, y1, sway = 0) => { for (let y = y0, k = 0; y < y1; y++, k++) { const X = round(x + sin(k * 0.07) * sway); if (k % 5 < 3) { A.set(X - 1, y, 'iron', 4.6); A.set(X + 1, y, 'iron', 7); if (k % 5 !== 1) A.set(X, y, 'iron', 5.4); else A.set(X, y, 'ink', 1); } else A.set(X, y, 'iron', 5.8); } };
const candle = (A, x, g, h, lit, w = 2) => { const f = rect(x - w, g - h, x + w, g); A.rim(f); A.each(f, (X, Y) => A.set(X, Y, 'bone', 3 + (X - x + w) * 1 + (Y < g - h + 2 ? -1 : 0))); for (let k = 0; k < 4; k++) { const X = x - w + round(hh(k, x) * w * 2), l = 2 + floor(hh(k, x, 2) * h * 0.6); for (let i = 0; i < l; i++) A.set(X, g - h + 1 + i, 'bone', 2.4); } A.set(x, g - h - 1, 'ink', 1); if (lit) { A.wick(x, g - h - 1); A.set(x, g - h - 1, 'gold', 0); A.set(x, g - h - 2, 'gold', 1); A.set(x, g - h - 3, 'ember', 2); } else A.set(x, g - h - 2, 'ink', 2); };

// ------------------------------------------------------------------ the Gaol ---
function cell(v) {
  const W = 70, H = 66, A = new Art(W, H), cx = 34.5, g = H - 2, o = arch(cx, g, 33, 64, true), i = arch(cx, g - 1, 25, 56, true);
  // the opening: a dark room with a floor of straw, its back wall just to be seen
  A.each(i, (x, y) => { const j = (y % 9 === 0) || ((x + (floor(y / 9) % 2) * 7) % 14 === 0), d = hypot((x - cx) / 25, (y - 34) / 34); A.set(x, y, 'ink', j ? 0.6 : 2.6 - d * 1.8 + (nz(x * 0.2, y * 0.2, v) > 0.6 ? 0.5 : 0)); });
  A.each(rect(9, g - 9, 60, g - 1), (x, y) => { if (!i(x, y)) return; const u = (y - g + 9) / 8; A.set(x, y, 'sand', 7.6 - u * 1.6 + (hh(x >> 1, y, 4 + v) > 0.6 ? -1 : 0) + (hh(x, y, 5) > 0.85 ? 1 : 0)); });
  chain(A, 17, 14, 40, 1.2); chain(A, 52, 14, 34, -1.2); for (const [x, y] of [[17, 42], [52, 36]]) iron(A, ring(x, y, 3.2, 1.4), 5);
  if (v) for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { for (let k = 0; k < 4; k++) for (let y = 0; y < 5; y++) A.set(26 + q * 13 + k * 2, 24 + r * 8 + y, 'cloth', 6); for (let k = 0; k < 9; k++) A.set(25 + q * 13 + k, 28 + r * 8 - floor(k / 2), 'cloth', 6); }
  // the surround: wedge stones over the arch, long and short blocks down the jambs, an iron lintel where the grille goes up
  const s = but(o, i); A.rim(i); A.each(s, (x, y) => { const up = y < 32, a = up ? round((Math.atan2(y - 33, x - cx) + PI) * 5.1) : floor((y - 32) / 8), b = up ? round((Math.atan2(y - 33, x + 1 - cx) + PI) * 5.1) : a, jv = up ? a !== b : (y - 32) % 8 === 7, t = (hh(a, x < cx ? 1 : 2, 7) - 0.5) * 1.3; const lit = up ? (x - cx + y - 33) * 0.02 : x < cx ? -0.2 : 0.7; A.set(x, y, 'stone', jv ? 7.2 : 4 + t + lit + (!s(x - 1, y) || !s(x, y - 1) ? -1.2 : !s(x + 1, y) ? 1 : 0) + (hh(x, y, 9) > 0.95 ? 1.2 : 0)); });
  for (const x of [5, 64]) { iron(A, oval(x, 36, 1.9, 1.9)); iron(A, oval(x, 56, 1.9, 1.9)); }
  A.moss(rect(0, 40, W - 1, g), { h: 14, seed: v + 2, amt: 0.25, ramp: 'moss' }); return A.frame({ line: false });
}
function grille() {
  const W = 52, H = 58, A = new Art(W, H), cx = 25.5, g = H - 2, i = arch(cx, g, 25, 56, true); i.bb = [0, 0, W - 1, H - 1];
  for (const x of [2, 9, 16, 23, 28, 35, 42, 49]) for (let y = 0; y <= g; y++) { if (!i(x, y)) continue; const tip = g - y; for (const [d, s] of [[-1, 4], [0, 5.4], [1, 7.2]]) if (i(x + d, y) && (tip > 2 || d === 0)) A.set(x + d, y, 'iron', s + (hh(x, y >> 2, 2) > 0.8 ? 1 : 0)); if (i(x - 2, y) && tip > 2) A.set(x - 2, y, 'ink', 1); if (i(x + 2, y) && tip > 2) A.set(x + 2, y, 'ink', 1); }
  for (const y0 of [12, 29, 46]) for (let x = 0; x < W; x++) for (let y = y0; y < y0 + 5; y++) if (i(x, y)) A.set(x, y, y === y0 || y === y0 + 4 ? 'ink' : 'iron', y === y0 || y === y0 + 4 ? 1 : [0, 4.2, 5.4, 6.8][y - y0] + (hh(x >> 3, y0) - 0.5));
  for (const y0 of [12, 29, 46]) for (const x of [2, 9, 16, 23, 28, 35, 42, 49]) if (i(x, y0)) { A.set(x, y0 + 2, 'iron', 1); A.set(x + 1, y0 + 3, 'iron', 7); }
  const L = rect(20, 26, 31, 37); iron(A, L, 4.4); A.fill(oval(cx, 30.5, 1.8, 1.8), 'ink', 0.5); A.fill(rect(25, 31, 26, 34), 'ink', 0.5); for (const [x, y] of [[21, 27], [30, 27], [21, 36], [30, 36]]) A.set(x, y, 'iron', 1.4);
  return A.frame({ line: false });
}
// The winch: a drum between two posts, a wheel of eight spokes before it, the chains running up to the wall.
function winch(t) {
  const W = 78, H = 74, A = new Art(W, H), cx = 38.5, g = H - 5, cy = 38; block(A, 4, 73, g - 8, 8, 5, { base: 4.4, seed: 5, j: 17 });
  for (const s of [-1, 1]) { chain(A, cx + s * 15, 0, 30); A.beam([cx + s * 31, g - 4], [cx + s * 22, 16], 6, { base: 5, seed: 3 + s }); A.beam([cx + s * 13, g - 4], [cx + s * 22, 16], 5, { base: 6, seed: 6 + s }); iron(A, rect(round(cx + s * 22 - 4), 14, round(cx + s * 22 + 4), 19)); }
  const d = rect(16, 30, 61, 45); A.rim(d); A.each(d, (x, y) => { const v = (y - 30) / 15, c = (x > 20 && x < 30) || (x > 47 && x < 57); A.set(x, y, c ? 'iron' : 'wood', (c ? 4.8 + ((x + y + t) % 3 === 0 ? 2.4 : 0) : 5 + ((x >> 2) % 2) * 0.6) + (v < 0.2 ? -1.4 : v < 0.45 ? -0.6 : v > 0.75 ? 1.8 : 0.4)); });
  const r0 = 25; for (let k = 0; k < 8; k++) { const a = k * PI / 4 + t * PI / 32, X = cos(a), Y = sin(a); A.beam([cx + X * 5, cy + Y * 5], [cx + X * (r0 + 5), cy + Y * (r0 + 5)], 3.4, { base: 4.6, seed: k }); const h = oval(cx + X * (r0 + 5), cy + Y * (r0 + 5), 2.3, 2.3); A.rim(h); A.fill(h, 'wood', 3.6, (x, y) => (x + y - cx - cy - (X + Y) * (r0 + 5)) * 0.7); }
  const w = ring(cx, cy, r0, 5); A.rim(w); A.each(w, (x, y) => { const d1 = hypot(x - cx, y - cy), a = ((Math.atan2(y - cy, x - cx) - t * PI / 32 + PI * 2) * 4 / PI) % 1; A.set(x, y, 'wood', 4.6 + (x - cx + y - cy) * 0.035 + (d1 > r0 - 1 || d1 < r0 - 4 ? 1.4 : -0.3) + (a < 0.07 ? 2 : 0)); });
  iron(A, oval(cx, cy, 6.5, 6.5), 4); A.fill(oval(cx, cy, 2.5, 2.5), 'ink', 1); return A.frame();
}
// The way up: the same arch, with steps in it and the light of the street falling down them.
function stair() {
  const W = 70, H = 66, A = new Art(W, H), cx = 34.5, g = H - 2, o = arch(cx, g, 33, 64, true), i = arch(cx, g, 25, 57, true);
  A.each(i, (x, y) => A.set(x, y, 'ink', 1.2)); for (let s = 0; s < 8; s++) { const y1 = g - s * 6, in1 = s * 1.6; for (let y = y1 - 6; y <= y1; y++) for (let x = round(cx - 25 + in1); x <= round(cx + 25 - in1); x++) if (i(x, y)) { const top = y < y1 - 3; A.set(x, y, 'stone', (top ? 4.6 : 7.4) - s * 0.42 + (abs(x - cx) < 8 && top ? -0.7 : 0) + (hh(x >> 3, s) - 0.5) * 0.8 + (y === y1 - 6 ? -0.8 : 0)); } }
  A.each(i, (x, y) => { if (y < 18 && abs(x - cx) < 14) A.set(x, y, 'cloth', 4.4 + (y - 8) * 0.14 + abs(x - cx) * 0.12); });
  const s = but(o, i); A.rim(i); A.each(s, (x, y) => { const up = y < 32, a = up ? round((Math.atan2(y - 33, x - cx) + PI) * 5.1) : floor((y - 32) / 8), b = up ? round((Math.atan2(y - 33, x + 1 - cx) + PI) * 5.1) : a, jv = up ? a !== b : (y - 32) % 8 === 7; A.set(x, y, 'stone', jv ? 7.2 : 4 + (hh(a, x < cx ? 1 : 2, 7) - 0.5) * 1.3 + (up ? (x - cx + y - 33) * 0.02 : x < cx ? -0.2 : 0.7) + (!s(x - 1, y) || !s(x, y - 1) ? -1.2 : !s(x + 1, y) ? 1 : 0)); });
  return A.frame({ line: false });
}
function drain() { const A = new Art(46, 28), o = oval(22.5, 13.5, 22, 12.6), i = oval(22.5, 13.5, 17, 8.8); A.rim(o); A.each(but(o, i), (x, y) => { const a = Math.atan2((y - 13.5) * 1.7, x - 22.5), k = floor((a + PI) * 2.6), b = floor((Math.atan2((y - 13.5) * 1.7, x + 1 - 22.5) + PI) * 2.6); A.set(x, y, 'stone', k !== b ? 7.2 : 5 + (hh(k, 3) - 0.5) * 1.2 + (y < 13 ? 0.8 : -0.8)); }); A.each(i, (x, y) => A.set(x, y, 'ink', y < 8 ? 0.3 : 1.2)); for (let x = 7; x < 40; x += 5) for (let y = 4; y < 24; y++) if (i(x, y)) { A.set(x, y, 'iron', 4.4); if (i(x + 1, y)) A.set(x + 1, y, 'iron', 6.6); } for (let x = 5; x < 41; x++) if (i(x, 13)) A.set(x, 13, 'iron', 3.4);
  for (const [x, y, l] of [[30, 20, 7], [14, 5, 4]]) for (let k = 0; k < l; k++) A.set(x + round(sin(k) * 1.2), y + k, 'blood', 6.6); return A.frame({ line: false }); }
function desk() {
  const A = new Art(66, 50), g = 46; for (const x of [6, 56]) { const l = rect(x, g - 18, x + 4, g); A.rim(l); A.planks(l, { base: 6, w: 5, nails: false }); } A.fill(rect(11, g - 18, 55, g - 5), 'ink', 1); block(A, 2, 63, g - 34, 16, 4, { ramp: 'wood', base: 5, seed: 4, chip: 0 }); for (let x = 3; x < 63; x += 12) for (let y = g - 33; y < g - 18; y++) A.set(x + round((y - g + 33) * -0.06), y, 'wood', 7);
  // the ledger, open; a ring of keys; a candle; a mug
  const b = pg([[20, g - 31], [32, g - 29], [44, g - 31], [46, g - 21], [32, g - 19], [18, g - 21]]); A.rim(b); A.each(b, (x, y) => A.set(x, y, 'bone', x === 32 ? 6 : 2.6 + abs(x - 32) * 0.05 + ((y & 1) && abs(x - 32) > 2 && abs(x - 32) < 11 && hh(x >> 1, y, 2) > 0.25 ? 2.6 : 0)));
  iron(A, ring(53, g - 24, 4.4, 1.5), 4); for (const [x, y] of [[50, g - 19], [54, g - 18], [57, g - 20]]) { for (let k = 0; k < 5; k++) A.set(x, y + k, 'iron', 3.4); A.set(x + 1, y + 3, 'iron', 4); A.set(x + 1, y + 4, 'iron', 4); }
  candle(A, 9, g - 24, 8, true); return A.frame();
}
function rack() { const A = new Art(58, 54), g = 50; for (const x of [5, 49]) { const p = rect(x, 6, x + 4, g); A.rim(p); A.planks(p, { base: 6, w: 5, nails: false, seed: x }); } for (const y of [8, 26]) A.beam([3, y], [55, y], 4, { base: 5, seed: y }); block(A, 3, 54, g - 3, 3, 2, { ramp: 'wood', base: 5, chip: 0 });
  for (const [x, l, k] of [[14, 14, 0], [23, 11, 1], [35, 11, 1], [44, 14, 0]]) { for (let y = 0; y < l; y++) { A.set(x, 11 + y, k ? 'wood' : 'iron', 4); A.set(x + 1, 11 + y, k ? 'wood' : 'iron', 6.4); } if (k) iron(A, rect(x - 2, 11 + l, x + 3, 13 + l + 2)); else { iron(A, ring(x + 0.5, 13 + l, 2.8, 1.3)); } }
  for (const x of [16, 29, 42]) { chain(A, x, 29, 40); A.set(x, 41, 'iron', 3); A.set(x + 1, 42, 'iron', 3); A.set(x + 1, 43, 'iron', 3); A.set(x, 44, 'iron', 4); A.set(x - 1, 43, 'iron', 4); } return A.frame(); }
// The way down, in Vael: a kerbed pit with steps, its iron leaf standing open behind, a hanging cage on a gallows arm each side.
function mouth() {
  const W = 118, H = 104, A = new Art(W, H), cx = 58.5, g = H - 4; // the pit
  const k = rect(20, g - 40, 97, g); block(A, 20, 97, g - 42, 36, 7, { base: 4.4, seed: 8, j: 15 }); const p = rect(29, g - 36, 88, g); A.fill(p, 'ink', 0.4); void k;
  for (let s = 0; s < 6; s++) { const y = g - 4 - s * 5, x0 = 29 + s, x1 = 88 - s; for (let y1 = y - 4; y1 <= y; y1++) for (let x = x0; x <= x1; x++) A.set(x, y1, s > 4 ? 'ink' : 'stone', s > 4 ? 1.4 : (y1 < y - 1 ? 2.6 + abs(x - cx) * 0.02 : 6.6) + s * 1.05 + (hh(x >> 3, s) - 0.5) * 0.7 + (abs(x - cx) < 9 && y1 < y - 1 ? -0.6 : 0)); }
  for (let y = g - 3; y <= g; y++) for (let x = 29; x < 89; x++) A.set(x, y, 'stone', 3.4 + (y - g + 3) * 1.1);
  for (const [x0, x1] of [[20, 28], [89, 97]]) for (let y = g - 36; y < g - 6; y++) if ((y - g + 36) % 12 === 11) for (let x = x0 + 1; x < x1; x++) A.set(x, y, 'stone', 6.8);
  // the leaf of iron, laid back against its stops
  const l = rect(28, g - 74, 89, g - 40); for (let x = 30; x < 89; x += 7) for (let y = g - 73; y < g - 40; y++) { A.set(x - 1, y, 'ink', 1); A.set(x, y, 'iron', 5); A.set(x + 1, y, 'iron', 7); A.set(x + 2, y, 'ink', 1); } for (const y of [g - 74, g - 58, g - 44]) for (let x = 28; x < 91; x++) { A.set(x, y - 1, 'ink', 1); A.set(x, y, 'iron', 4.4); A.set(x, y + 1, 'iron', 5.6); A.set(x, y + 2, 'iron', 7); A.set(x, y + 3, 'ink', 1); } void l;
  // two gallows posts, each with a cage
  for (const s of [-1, 1]) { const x = cx + s * 47; A.beam([x, g - 2], [x, 5], 5, { base: 5, seed: 3 + s }); A.beam([x + s * 2, 8], [x - s * 15, 8], 4, { base: 5, seed: 5 + s }); A.beam([x, 24], [x - s * 11, 10], 3, { base: 6, seed: 7 + s }); block(A, round(x - 7), round(x + 7), g - 9, 5, 5, { base: 4.4, seed: 4 + s, chip: 0 }); }
  A.part('hang', (B) => { for (const s of [-1, 1]) { const x = cx + s * 34; chain(B, x, 10, 20); const c = oval(x, 29, 8, 9); B.each(rect(round(x - 8), 21, round(x + 8), 41), (X, Y) => { const w = Y < 27 ? 4 + (Y - 21) * 0.7 : Y > 38 ? 7 : 8, e = abs(X - x); if (e > w) return; if (e > w - 1 || (X - round(x)) % 4 === 0 || Y === 27 || Y === 39 || Y === 41) B.set(X, Y, 'iron', 3.6 + (X - x) * 0.25); else if (Y > 35) B.set(X, Y, 'bone', 5 + hh(X, Y, 3) * 2.4); else B.set(X, Y, 'ink', 1.4); }); void c; } }, { still: true });
  return A.frame();
}

// ------------------------------------------------------- Those Before You ---
const CLOTH = ['blood', 'moss', 'cloth', 'roof', 'teal'], TRIM = ['gold', 'iron', 'gold', 'iron', 'bone'], DYE = [1.5, 1.4, 0.4, 0.8, 0.6]; // the fourth is the Bloodsmith's (round 232), frames 8 and 9; the fifth the Ossuarist's (round 252), 10 and 11
function robe(v) {
  const W = 50, H = 66, A = new Art(W, H), cx = 24.5, g = H - 2, bare = v === 6 || v === 7, c = bare ? 0 : v > 9 ? 4 : v > 7 ? 3 : v >> 1, lit = v & 1, o = arch(cx, g, 24, 64), i = arch(cx, g - 5, 17.5, 55), R = CLOTH[c], T = TRIM[c];
  A.each(i, (x, y) => { const d = hypot(x - cx, (y - 52) * 0.7); A.set(x, y, lit && d < 16 ? 'roof' : 'ink', lit && d < 16 ? 7.4 : 1.6 - (i(x - 3, y) ? 0 : 1) + (nz(x * 0.2, y * 0.2, 5) > 0.6 ? 0.6 : 0)); });
  const s = but(o, i); A.rim(i); A.each(s, (x, y) => { const up = y < 30, a = up ? round(Math.atan2(y - 32, x - cx) * 5) : floor((y - 30) / 9), b = up ? round(Math.atan2(y - 32, x + 1 - cx) * 5) : a; A.set(x, y, 'stone', (up ? a !== b : (y - 30) % 9 === 8) ? 7.1 : 3.8 + (hh(a, x < cx ? 1 : 2, 4) - 0.5) * 1.2 + (x - cx) * 0.025 + (!s(x - 1, y) || !s(x, y - 1) ? -1.2 : !s(x + 1, y) ? 1 : 0) + (y > g - 5 ? 0.8 : 0)); });
  if (!bare) {
  // the nail, and the robe on it: a hood with nothing in it, limp sleeves, a hem that has rotted
  const b = pg([[cx - 2, 15], [cx + 2, 15], [cx + 7, 21], [cx + 12, 27], [cx + 14, 44], [cx + 10, 46], [cx + 11, 56], [cx - 11, 56], [cx - 10, 46], [cx - 14, 44], [cx - 12, 27], [cx - 7, 21]]), f = (x, y) => b(x, y) && !(y > 50 + nz(x * 0.6, 2, c) * 7); f.bb = b.bb; A.rim(f);
  A.each(f, (x, y) => { const u = (x - cx) / 13, sl = abs(x - cx) > 8.5 && y > 27, fd = sin((x - cx) * 0.95 + sin(y * 0.09) * 0.8); A.set(x, y, R, 5 + DYE[c] + u * 1.1 + (fd > 0.55 ? -1.2 : fd < -0.6 ? 1.6 : 0) + (sl ? 0.5 : 0) + (abs(abs(x - cx) - 8.5) < 0.6 && y > 28 ? 2 : 0) + (y > 48 ? 0.9 : 0) + (lit && y > 40 ? -0.9 : 0)); });
  const h = pg([[cx, 11], [cx + 5, 15], [cx + 7, 22], [cx + 5, 28], [cx, 31], [cx - 5, 28], [cx - 7, 22], [cx - 5, 15]]); A.rim(h); A.fill(h, R, 4.4 + DYE[c], (x, y) => (x - cx) * 0.22 + (y > 27 ? 0.8 : 0)); A.fill(oval(cx, 22.5, 3.8, 5.6), 'ink', 0.2);
  for (let y = 31; y < 52; y++) for (const X of [24, 25]) if (f(X, y)) A.set(X, y, T, 5 + (X - 24) * 1.6 + (y % 5 === 0 ? 1 : 0)); for (const s1 of [-1, 1]) for (let k = 0; k < 4; k++) A.set(cx + s1 * (10.5 + k * 0.9), 44, T, 4.6); }
  iron(A, oval(cx, 11, 1.8, 1.8), 3); block(A, 3, 46, g - 6, 4, 3, { base: 4, seed: 3 + c, chip: 0 }); for (const x of [10, 39]) candle(A, x, g - 4, x === 10 ? 7 : 5, !!lit, 1); return A.frame({ line: false });
}
// Rings of names scratched into the floor, all of them struck through.
function names() {
  const W = 260, H = 158, A = new Art(W, H), cx = 129.5, cy = 78.5, q = 0.6; for (const [r, t] of [[126, 3], [92, 2], [60, 2], [30, 2]]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = hypot(x - cx, (y - cy) / q); if (d <= r && d > r - t) { const cut = hh(floor((Math.atan2((y - cy) / q, x - cx) + PI) * r / 9), r) > 0.93; if (!cut) A.set(x, y, 'ink', d > r - 1 ? 3 : 1.4); } else if (d <= r + 1.2 && d > r) A.set(x, y, 'stone', 3.6); }
  for (const [r0, r1, n, sd] of [[98, 119, 26, 1], [66, 86, 18, 2], [36, 54, 11, 3]]) for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * PI * 2, rows = 2; for (let j = 0; j < rows; j++) { const rr = r0 + (r1 - r0) * (0.3 + j * 0.42), len = (0.62 + hh(k, j, sd) * 0.22) * PI * 2 / n * rr; for (let i = -len / 2; i < len / 2; i++) { const b = a + i / rr, X = cx + cos(b) * rr, Y = cy + sin(b) * rr * q, w = hh(floor(i / 2) + 60, k * 3 + j, sd); if (w < 0.28) continue; for (let h = 0; h < 2 + floor(w * 3); h++) A.set(X, Y - h, 'ink', 2.6); }
      if (hh(k, j, sd + 5) < 0.8) for (let i = -len / 2 - 1; i < len / 2 + 1; i++) { const b = a + i / rr; A.set(cx + cos(b) * rr, cy + sin(b) * rr * q - 1, 'blood', 7); } } }
  for (let y = -14; y <= 14; y++) for (let x = -2; x <= 2; x++) if (abs(x) <= 2 - max(0, y) / 7 || abs(y) < 0) { if (abs(x) < 2.2 - max(0, y + 2) * 0.13) A.set(cx + x, cy + y * q, 'ink', x < 0 ? 3 : 1); } for (let x = -5; x <= 5; x++) for (let y = 0; y < 2; y++) A.set(cx + x, cy - 9 + y, 'ink', 1.6);
  return A.frame({ line: false });
}
function five(n) { const W = 72, H = 44, A = new Art(W, H), g = H - 4; block(A, 2, 69, g - 14, 9, 5, { base: 4.4, seed: 6, j: 21 }); block(A, 8, 63, g - 22, 8, 7, { base: 4.2, seed: 7, j: 17 }); const at = [36, 24, 48, 13, 59], h = [13, 10, 10, 7, 7]; [3, 4, 1, 2, 0].forEach((k) => candle(A, at[k], g - 15, h[k], k < n, k ? 2 : 3)); for (let x = 12; x < 60; x += 3) if (hh(x, 4) > 0.4) A.set(x, g - 11, 'ink', 4); return A.frame(); }
function lamp(v) { const A = new Art(20, 38), g = 34; disc(A, 9.5, g - 3, 7, 2.6, 2, { ramp: 'iron', base: 4.6 }); iron(A, rect(9, g - 17, 10, g - 4)); const d = oval(9.5, g - 18, 5.5, 2.2); A.rim(d); A.fill(d, 'iron', 3.6, (x) => (x - 9) * 0.4); candle(A, 9, g - 18, 9, !!v, 2); return A.frame(); }

export default {
  gaol: { cell: K(2, cell), grille: () => [grille()], winch: K(8, winch), stair: () => [stair()], drain: () => [drain()], desk: () => [desk()], rack: () => [rack()], mouth: () => [mouth()] },
  past: { robe: K(12, robe), names: () => [names()], five: K(6, five), lamp: K(2, lamp) },
};
