// Round 201: the oldest dungeon furniture drawn again to the standard of the Wardens' rooms: pews with carved ends, crates,
// urns, the torch stand, the candelabra, the round column and the chest. Frame sizes and feet are as before, colours stay on
// the ramps the strata remap. Loaded after chapel.mjs and bits.mjs, so it wins. No faces anywhere.
import { Art, rect, pg, oval, arch, but, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, min, max, hypot } from './build.mjs';
import { skull, bone, candle, slab } from './chapel.mjs';
import { fire } from './bits.mjs';

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
// Hard light along the upper left of a shape, a deep edge along its lower right.
const edge = (A, f, ramp, lit = 1.6, deep = 7) => A.each(f, (x, y) => { if (!f(x, y - 1) || !f(x - 1, y)) A.set(x, y, ramp, lit); else if (!f(x + 1, y) || !f(x, y + 1)) A.set(x, y, ramp, deep); });
const drip = (A, x, y, l, ramp = 'bone', s = 2.4) => { for (let k = 0; k < l; k++) A.set(x, y + k, ramp, s + k / l * 2.4); A.set(x, y + l, 'ink', 1); };

// A carved bench end: a post with a leaf-shaped finial, a sunk pointed panel, a foot.
function benchEnd(A, x, H, far, ramp, seed) {
  const f = (X, Y) => { const d = abs(X - x), t = Y; if (t < 1 || t > H - 3) return false; if (t < 5) return d <= (t < 2 ? 0.4 : t < 4 ? 1.6 : 2.2); if (t < 7) return d <= 1.4; if (t < 9) return d <= 2.6; if (t < H - 8) return d <= 3.4; return d <= 4; }; f.bb = [x - 4, 1, x + 4, H - 3];
  A.rim(f); A.fill(f, ramp, far ? 5.2 : 4.2, (X, Y) => (X - x) * 0.34 + (hh(X, floor(Y / 7), seed) > 0.7 ? 0.9 : 0)); edge(A, f, ramp, far ? 3 : 2, 7.2);
  const p = arch(x, H - 11, 1.6, H - 24); A.fill(p, ramp, 7.6); A.each(p, (X, Y) => { if (!p(X + 1, Y)) A.set(X, Y, ramp, 3); }); A.fill(rect(x - 3, H - 9, x + 3, H - 9), ramp, 7.4);
}
function pew(v = 0, ramp = 'wood', H = 40) {
  const W = 58, A = new Art(W, H), wet = ramp === 'wet', rp = wet ? 'wood' : ramp, stone = rp === 'stone';
  const bk = rect(4, 7, 53, 20); A.rim(bk); A.fill(bk, rp, 6.2);
  for (let k = 0; k < 6; k++) { const cx = 9 + k * 8, a = arch(cx, 18, 2.6, 9); if (stone) { A.fill(a, 'ink', 1); if (k % 3 !== 1) skull(A, cx, 14, 2.8, { seed: k + 2 }); else { bone(A, [cx - 1, 11], [cx + 1, 18], 1.6); } } else { A.fill(a, rp, 7.8); A.each(a, (x, y) => { if (!a(x + 1, y) || !a(x, y + 1)) A.set(x, y, rp, 4.6); }); A.dot(cx, 10, `${rp}3`); } A.fill(rect(cx + 4, 9, cx + 4, 19), rp, 4.2); }
  const rail = rect(2, 4, 55, 7); A.rim(rail); A.fill(rail, rp, 3.6, (x, y) => (y === 4 ? -1.4 : y === 7 ? 2.8 : 0) + (hh(floor(x / 6), y, 3) > 0.7 ? 0.8 : 0)); A.fill(rect(4, 20, 53, 21), rp, 7.6);
  const st = pg([[3, 23], [54, 23], [56, 28], [1, 28]]); A.rim(st); if (stone) A.fill(st, rp, 3.2, (x, y) => (y - 23) * 0.4 + (nz(x * 0.2, y * 0.4, 2) > 0.7 ? 1 : 0)); else A.planks(st, { ramp: rp, level: true, w: 3, base: 4, seed: 6 + v, len: 30, nails: false }); A.fill(rect(3, 23, 54, 23), rp, 1.8);
  const ap = rect(3, 29, 54, 32); A.rim(ap); A.fill(ap, rp, 6, (x, y) => (y === 29 ? 1.6 : 0) + (x % 9 === 4 ? 1.4 : x % 9 === 5 ? -1.4 : 0));
  for (const x of [20, 38]) { const l = rect(x - 1, 33, x + 2, H - 4); A.rim(l); A.fill(l, rp, 6, (X) => (X - x) * 0.6); }
  benchEnd(A, 4, H, false, rp, 1); benchEnd(A, 53, H, true, rp, 2);
  if (v === 0 && !wet && !stone) { const b = pg([[23, 21], [32, 20], [33, 24], [24, 25]]); A.rim(b); A.fill(b, 'crimson', 5, (x) => (x < 25 ? 1.6 : 0)); A.fill(rect(25, 25, 33, 25), 'bone', 3); A.fill(rect(28, 21, 28, 24), 'gold', 5); for (const [x, h] of [[42, 4], [45, 2]]) { candle(A, x, 22, h, { i: x }); drip(A, x - 1, 23, 7); drip(A, x + 1, 23, 9 - h); } }
  if (v === 1) { const c = A.cloth(12, 26, 3, 26, { ramp: 'crimson', base: 6, seed: 3, torn: 7 }); void c; A.fill(rect(12, 3, 26, 3), 'crimson', 3.4); for (const x of [32, 35, 37]) { candle(A, x, 22, 2 + x % 3, { i: x }); drip(A, x, 23, 5 + x % 4); } }
  if (v === 2) { A.hole(pg([[33, 4], [44, 3], [42, 11], [47, 21], [35, 21], [38, 12]]), { depth: 0, jamb: rp }); for (let k = 0; k < 6; k++) A.beam([34 + k * 2, 21], [35 + k * 2 + (k % 2), 17 - (k * 3) % 5], 1, { ramp: rp, base: 3 + (k % 2), rim: false }); const s = pg([[30, 23], [38, 23], [35, 27], [37, 32], [30, 32], [33, 27]]); A.fill(s, 'ink', 1); A.beam([34, 26], [44, 35], 3, { ramp: rp, base: 4 }); A.stain(12, 8, 13, 1); for (const [x, y, l] of [[14, 8, 17], [17, 10, 8], [11, 12, 9]]) for (let k = 0; k < l; k++) A.set(x + (k > 9 ? 1 : 0), y + k, 'blood', 5 + (k % 3) * 0.6); }
  if (wet) { A.hole(pg([[34, 8], [43, 8], [41, 13], [45, 20], [36, 20], [38, 13]]), { depth: 0 }); A.moss(rect(0, 0, 57, H), { h: 36, seed: 3, amt: 0.5, ramp: 'moss' }); for (const x of [10, 27, 49]) for (let k = 0; k < 9 + x % 5; k++) A.set(x + round(sin(k * 0.6)), 22 + k, 'moss', 5 + k * 0.16); A.each(rect(3, H - 6, 55, H - 2), (x, y) => { const w = sin(x * 0.4 + y) + nz(x * 0.2, y, 5) * 1.4; A.set(x, y, 'sea', w > 1.2 ? 4 : w > 0.4 ? 6 : 7.6); }); }
  return A.frame();
}

// Crates: 0 bound in iron with the Choir's nail burned into the boards, 1 its lid off, straw and a hand in it, 2 roped under sacking.
function crate(v) {
  const A = new Art(32, 34), g = 31, fr = rect(2, 13, 29, g), top = pg([[4, 4], [27, 4], [30, 12], [1, 12]]); A.rim(fr); A.planks(fr, { w: 5, base: 5.4, seed: 3 + v, len: 40, nails: false }); for (const [x, y] of [[8, 20], [22, 17], [13, 27]]) { A.fill(rect(x, y, x + 2, y), 'wood', 7.6); A.fill(rect(x + 1, y - 1, x + 1, y + 1), 'wood', 7.6); }
  A.rim(top); if (v === 1) { A.fill(top, 'ink', 0); for (let k = 0; k < 60; k++) { const x = 4 + hh(k, 1) * 24, y = 6 + hh(k, 2) * 6, a = (hh(k, 3) - 0.5) * 2; for (let j = 0; j < 4; j++) if (top(round(x + j), round(y + a * j))) A.set(x + j, y + a * j, 'sand', 3 + hh(k, 4) * 4); } const w = pg([[17, 9], [21, 8], [23, 12], [18, 13]]); A.fill(w, 'cloth', 6, (x) => (x - 19) * 0.4); bone(A, [19, 9], [21, 3], 1.6); for (const [d, l] of [[-2, 3], [0, 4], [2, 3]]) for (let k = 0; k < l; k++) A.set(21 + d * (0.5 + k * 0.3), 2 - k + 1, 'bone', 3); A.beam([1, 27], [12, 14], 3, { base: 4 }); }
  else { A.planks(top, { level: true, w: 3, base: 3.4, seed: 5 + v, nails: false }); A.fill(rect(4, 4, 27, 4), 'wood', 1.6); }
  for (const y of [14, 27]) { const b = rect(2, y, 29, y + 3); A.rim(b); A.planks(b, { level: true, w: 4, base: 4.2, seed: y, nails: false, len: 60 }); }
  for (const x of [2, 25]) { const b = rect(x, 13, x + 4, g); A.rim(b); A.fill(b, 'wood', x < 9 ? 3.8 : 5.4, (X, Y) => (X === x ? -1.2 : X === x + 4 ? 1.8 : 0) + (hh(X, floor(Y / 5), 4) > 0.75 ? 0.9 : 0)); }
  for (const [x, y] of [[2, 13], [25, 13], [2, g - 4], [25, g - 4]]) { const q = rect(x, y, x + 4, y + 4); A.rim(q); A.fill(q, 'iron', 4.6, (X, Y) => (X - x + Y - y - 4) * 0.5); A.dot(x + 1, y + 1, 'iron0'); A.dot(x + 3, y + 3, 'iron3'); }
  if (v === 0) { const r = but(oval(16, 22, 5, 5), oval(16, 22, 3.4, 3.4)); A.fill(r, 'crimson', 4.4, (x, y) => hh(x, y, 2) * 2.4); A.fill(rect(15, 18, 16, 27), 'crimson', 4); A.fill(rect(13, 18, 18, 18), 'crimson', 4); }
  if (v === 2) { const c = (x, y) => y >= 2 && y < 17 + sin(x * 0.5) * 2 + hh(x, 7) * 2 && (y > 12 ? x >= 1 && x <= 30 : top(x, max(4, y)) || (y < 5 && x > 5 && x < 26)); c.bb = [0, 2, 31, 22]; A.rim(c); A.fill(c, 'sand', 5, (x, y) => sin(x * 0.55 + y * 0.12) * 0.9 + (y > 12 ? 1.2 : -0.6) + ((x + y) % 3 === 0 ? 0.5 : 0)); for (const X of [10, 21]) for (let y = 2; y < g; y++) { A.set(X, y, 'bone', 5 + (y % 2) * 1.6); A.set(X + 1, y, 'ink', 2); } for (let x = 2; x < 30; x++) A.set(x, 21, 'bone', 5 + (x % 2) * 1.6); const kn = oval(10, 21, 1.8, 1.6); A.rim(kn); A.fill(kn, 'bone', 4); }
  return A.frame();
}

// Grave urns: a lid tied down and sealed with wax, a painted band, a name tag on a string.
function urn(v) {
  const A = new Art(21, 26), g = 23, cx = 10, r = (y) => { const t = (y - 6) / (g - 6); return t < 0.08 ? 3.6 : t < 0.18 ? 3 : t < 0.9 ? 3 + sin((t - 0.18) / 0.82 * PI * 0.92) * 5.4 : 3.6; };
  A.turned(cx, 6, g, r, { ramp: 'pot', base: 4.6, k: (x, y) => (nz(x * 0.3, y * 0.2, v + 2) > 0.72 ? 1.2 : 0) });
  const lid = (x, y) => y >= 1 && y <= 6 && abs(x - cx) <= [1, 2, 3.4, 4.6, 5, 4.4][y - 1]; lid.bb = [4, 1, 16, 6]; A.rim(lid); A.fill(lid, v ? 'iron' : 'pot', v ? 4.4 : 3, (x, y) => (x - cx) * 0.3 + (y > 4 ? 1.2 : 0));
  for (const [y, s] of [[11, 0], [17, 1]]) { const w = round(r(y)); for (let x = cx - w + 1; x < cx + w; x++) { A.set(x, y, v ? 'brick' : 'teal', 4.6 + (x - cx) * 0.24); if ((x + s) % 3 === 0) A.set(x, y + (s ? -1 : 1), v ? 'brick' : 'teal', 5 + (x - cx) * 0.2); } }
  for (let k = 0; k < 4; k++) { const x = cx - 5 + k * 3; if (abs(x - cx) < r(14) - 1) { A.set(x, 14, 'ink', 3); A.set(x, 15, 'ink', 4); } }
  for (const s of [-1, 1]) for (let y = 3; y < 11; y++) { const x = cx + s * (y < 6 ? y * 0.9 : r(y) * 0.5 + 0.5); A.set(x, y, 'sand', y % 2 ? 3.4 : 5); }
  if (v) { const t = rect(12, 12, 15, 16); A.rim(t); A.fill(t, 'bone', 3, (x, y) => (y === 14 ? 4 : 0)); A.set(13, 11, 'sand', 4); } else { A.fill(oval(cx, 6, 2, 1.6), 'crimson', 4.4, (x, y) => (x - cx + y - 6) * 0.8); drip(A, cx + 1, 7, 4, 'crimson', 4.6); }
  let X = 13; for (let y = 16; y < 22; y++) { if (abs(X - cx) < r(y) - 1) A.set(X, y, 'ink', 2); X += hh(y, v) > 0.5 ? 1 : -1; } return A.frame();
}

// The torch stand: a tripod on claws, a twisted shaft bound with chain, a crown of nails round the coals.
function torch(i) {
  const A = new Art(24, 72), cx = 12, g = 69, iron = (a, b, w, s = 4) => A.beam(a, b, w, { ramp: 'iron', base: s });
  for (const [x, s] of [[4, 4], [20, 6]]) { const d = x < cx ? -1 : 1; iron([cx, 55], [cx + d * 5, 60], 2.6, s); iron([cx + d * 5, 60], [x, g - 1], 2.4, s); const c = pg([[x - 2, g - 3], [x + 2, g - 3], [x + d * 3, g], [x - d * 1, g]]); A.rim(c); A.fill(c, 'iron', s); } iron([cx, 56], [cx, g], 3, 4.6); A.fill(oval(cx, g - 1, 2.6, 1.6), 'iron', 4); A.rim(oval(cx, g - 1, 2.6, 1.6));
  const s = rect(cx - 1, 25, cx + 1, 58); A.rim(s); A.fill(s, 'iron', 3.8, (x, y) => (x - cx) * 1.2 + ((y + x * 2) % 5 < 2 ? 1.7 : 0));
  for (const [y, w] of [[28, 3], [41, 2.6], [54, 3.4]]) { const c = rect(cx - w, y, cx + w, y + 2); A.rim(c); A.fill(c, 'gold', 4.8, (x, Y) => (x - cx) * 0.7 + (Y - y) - 0.8); for (const d of [-1, 1]) { A.set(cx + d * (w + 1), y + 1, 'iron', 3.6); A.dot(cx + d * (w + 2), y + 1, 'ink0'); } }
  for (let k = 0; k < 13; k++) { const u = k / 12, x = cx - 3 + u * 6.4, y = 33 + sin(u * PI) * 5 + u * 3; A.set(x, y, 'iron', k % 2 ? 2.6 : 6); A.set(x, y + 1, 'ink', 1); } // a chain slung round it
  fire(A, cx, 20, 5.4, 18, i); for (let x = -5; x <= 5; x++) { A.set(cx + x, 20, 'ember', hh(x, i) > 0.5 ? 1.6 : 5); A.set(cx + x, 21, hh(x, i, 2) > 0.4 ? 'ink' : 'ember', hh(x, i, 2) > 0.4 ? 1 : 3.4); }
  for (const [y, w] of [[18, 7], [24, 4.4]]) for (let x = -floor(w); x <= w; x++) { const Y = y + round((1 - (x / w) ** 2) * 1.6); A.set(cx + x, Y, 'iron', 3 + x / w * 2); A.set(cx + x, Y + 1, 'iron', 6.6); A.set(cx + x, Y + 2, 'ink', 0); }
  for (const [a, b, h] of [[-8, -4, 11], [-4.4, -2.2, 14], [0, 0, 16], [4.4, 2.2, 14], [8, 4, 11]]) { const y0 = h; for (let y = y0; y <= 25; y++) { const q = (y - y0) / (25 - y0), x = cx + a + (b - a) * q; if (a === 0 && y < 18) continue; A.set(x, y, 'iron', y === y0 ? 1 : 3.2 + a * 0.24); if (y > y0 + 2) A.set(x + 1, y, 'ink', 1); } }
  const pt = pg([[cx - 3, 26], [cx + 3, 26], [cx + 1, 29], [cx - 1, 29]]); A.fill(pt, 'iron', 5, (x) => (x - cx) * 0.6); return A.frame({ line: false });
}

// The candelabra: black iron with gilt knobs, five lights, wax run down over years.
function candelabra(i) {
  const A = new Art(24, 44), g = 41, cx = 12, ir = (a, b, w, s) => A.beam(a, b, w, { ramp: 'iron', base: s });
  ir([cx, 35], [6, g], 2.4, 4.4); ir([cx, 35], [18, g], 2.4, 6); ir([cx, 12], [cx, 36], 2.2, 4.6); for (const x of [6, 18]) { A.fill(oval(x, g, 2, 1.2), 'iron', 4); A.rim(oval(x, g, 2, 1.2)); }
  for (const s of [-1, 1]) { ir([cx, 25], [cx + s * 6, 24], 1.8, 4.6 + s); ir([cx + s * 6, 24], [cx + s * 9, 14], 1.8, 4.6 + s); ir([cx, 21], [cx + s * 3, 20], 1.6, 4.6 + s); ir([cx + s * 3, 20], [cx + s * 5, 12], 1.6, 4.6 + s); }
  for (const [y, w] of [[20, 2], [25, 2.6], [31, 2.2]]) { const k = oval(cx, y, w, 1.8); A.rim(k); A.fill(k, 'gold', 4, (x, Y) => (x - cx) * 0.6 + (Y - y) * 0.6); }
  for (const [x, y, h, d] of [[3, 13, 3, 6], [7, 11, 4, 4], [cx, 11, 5, 3], [17, 11, 3, 6], [21, 13, 4, 3]]) { const c = rect(x - 1, y, x + 1, y); A.rim(c); A.fill(c, 'gold', 4, (X) => (X - x) * 1.2); candle(A, x, y - 1, h, { w: 0, i: i + x, drip: 0 }); A.fill(rect(x + 1, y - h + 1, x + 1, y - 1), 'bone', 5); for (let k = 0; k < d; k++) A.set(x + (x < cx ? -1 : 1) * (k % 5 === 4 ? 0 : 1), y + 1 + k, 'bone', 2.4 + k * 0.5); }
  return A.frame();
}

// The column: four thin shafts bound together, a capital of curled leaves, an iron band and a ring to tie things to.
function column() {
  const A = new Art(29, 76), cx = 14, f = rect(cx - 8, 15, cx + 8, 60); A.rim(f);
  A.each(f, (x, y) => { const u = x - cx, k = floor((u + 8.5) / 4.25), c = -6.4 + k * 4.25, q = (u - c) / 2.2, dr = (y + k * 5) % 19; A.set(x, y, 'stone', 4 + k * 0.5 + (q < -0.5 ? -1.4 : q > 0.5 ? 1.8 : q > 0.1 ? 0.6 : -0.3) + (dr === 0 ? 1.6 : dr === 1 ? -0.8 : 0) + (nz(x * 0.25, y * 0.12, 3) > 0.74 ? 1 : 0)); });
  slab(A, 1, 27, 1, 3, 2.4); slab(A, 3, 25, 5, 2, 3.8); const cap = pg([[4, 8], [24, 8], [22, 15], [6, 15]]); A.rim(cap); A.fill(cap, 'stone', 5.4); for (let k = 0; k < 5; k++) { const x = 6 + k * 4; for (let j = 0; j < 6; j++) { A.set(x, 14 - j, 'stone', 2.4 + k * 0.4); A.set(x + 1, 14 - j, 'stone', 6.6); } A.set(x - 1, 8, 'stone', 1.8 + k * 0.4); A.set(x - 1, 9, 'stone', 3 + k * 0.4); A.dot(x + 2, 13, 'ink0'); }
  const b = rect(cx - 9, 36, cx + 9, 39); A.rim(b); A.fill(b, 'iron', 4.4, (x, y) => (x - cx) * 0.2 + (y === 36 ? -1.4 : y === 39 ? 1.6 : 0)); for (const x of [cx - 6, cx + 6]) A.dot(x, 37, 'iron0h'); const rg = but(oval(cx, 43, 3.6, 4), oval(cx, 43, 2, 2.4)); A.rim(rg); A.fill(rg, 'iron', 4, (x, y) => (x - cx + y - 43) * 0.4);
  let X = 19; for (let y = 19; y < 33; y++) { A.set(X, y, 'ink', 2); A.set(X + 1, y, 'stone', 2.6); X += hh(y, 9) > 0.6 ? 1 : hh(y, 8) > 0.6 ? -1 : 0; }
  slab(A, 4, 24, 59, 3, 3); slab(A, 2, 26, 63, 4, 3.6); slab(A, 0, 28, 68, 6, 3); for (let x = 4; x < 26; x += 5) { A.fill(rect(x, 70, x + 2, 72), 'stone', 6.4); A.dot(x, 70, 'ink1'); } A.moss(rect(0, 44, 28, 74), { h: 24, seed: 3, amt: 0.4, ramp: 'moss' }); return A.frame();
}

// The chest: a barrel lid under three iron ribs, a lock plate with the nail, claw feet. Open: gold, and what kept it.
function chest(open) {
  const A = new Art(32, 36), g = 32; const b = rect(3, 20, 28, g); A.rim(b); A.planks(b, { level: true, w: 4, base: 5.2, seed: 4, len: 26, nails: false }); A.fill(rect(3, 20, 28, 20), 'wood', 7.4);
  if (!open) { const l = (x, y) => { const u = (x - 15.5) / 14, t = 7 + u * u * 4.5; return y >= t && y <= 18 && abs(u) <= 1; }; l.bb = [1, 7, 30, 18]; A.rim(l); A.fill(l, 'wood', 3, (x, y) => (y - 8) * 0.3 + ((y + 1) % 4 === 0 ? 1.8 : 0) + (hh(floor(x / 5), y, 3) > 0.74 ? 0.9 : 0)); for (const x of [4, 15, 25]) { const q = (X, Y) => l(X, Y) && X >= x - 1 && X <= x + 2; q.bb = [x - 1, 6, x + 2, 18]; A.fill(q, 'iron', 4.4, (X, Y) => (X === x - 1 ? -1.6 : X === x + 2 ? 2 : 0) + (Y - 8) * 0.14); for (const y of [11, 16]) A.dot(x, y, 'iron0h'); } A.fill(rect(1, 18, 30, 19), 'iron', 4, (x, y) => (y - 18) * 2.4 + (x - 15) * 0.05); }
  else { const l = (x, y) => { const u = (x - 15.5) / 14, t = 1 + u * u * 3; return y >= t && y <= 14 && abs(u) <= 1; }; l.bb = [1, 1, 30, 14]; A.rim(l); A.fill(l, 'crimson', 7, (x, y) => (l(x, y - 2) ? 0 : -9) + sin(x * 0.7) * 0.8); A.each(l, (x, y) => { if (!l(x, y - 2) || !l(x - 2, y) || !l(x + 2, y)) A.set(x, y, 'wood', x < 15 ? 3 : 5); }); const i = rect(3, 14, 28, 20); A.fill(i, 'ink', 0); for (let k = 0; k < 60; k++) { const x = 3 + floor(hh(k, 1) * 25), y = 20 - floor(hh(k, 2) * (7 - abs(x - 15) * 0.32)); A.set(x, y, 'gold', 1 + hh(k, 3) * 5); A.set(x + 1, y, 'gold', 5 + hh(k, 4) * 2); } A.dot(9, 14, 'gold0'); skull(A, 21, 14, 3.4, { base: 4 }); bone(A, [6, 17], [13, 14], 1.4); }
  for (const x of [4, 25]) { const q = rect(x - 1, 20, x + 2, g); A.fill(q, 'iron', 5, (X) => (X === x - 1 ? -1.6 : X === x + 2 ? 1.8 : 0)); for (const y of [22, 29]) A.dot(x, y, 'iron0h'); } A.fill(rect(3, g - 1, 28, g), 'iron', 5.4, (x, y) => (y - g + 1) * 1.4 + (x - 15) * 0.06);
  const p = pg([[11, 17], [20, 17], [20, 23], [15.5, 28], [11, 23]]); A.rim(p); A.fill(p, 'gold', 4.4, (x, y) => (x - 15) * 0.34 + (y - 21) * 0.2); A.fill(rect(15, 20, 16, 24), 'ink', 0); A.fill(rect(14, 20, 17, 20), 'ink', 0); for (const x of [3, 27]) { const c = pg([[x - 1, g + 1], [x + 3, g + 1], [x + 3, g + 3], [x - 1, g + 3]]); A.rim(c); A.fill(c, 'iron', x < 9 ? 4 : 6); } return A.frame();
}

export default {
  loot: { pew: K(3, (v) => pew(v)), chest: K(2, chest) },
  props: { sunkpew: () => [pew(-1, 'wet', 42)], bonepew: () => [pew(-1, 'stone', 42)], candelabra: K(4, candelabra), column: () => [column()], urn: () => [urn(0)] },
  hall: { crate: K(3, crate), urn: K(2, urn), torch: K(4, torch) },
};
