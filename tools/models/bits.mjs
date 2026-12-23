// Round 195: the last pieces still drawn by the old sculpted renderer or in 2x2 blocks, redrawn straight in pixels
// with the building kit (build.mjs): what grows and lies on the regions' grounds, the shore's nets and posts, the small
// animals, the dungeon's torch stand, chain and carpet. Same frame sizes and feet as before. Loaded last.
import { Art, rect, pg, oval, but, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, min, max, hypot } from './build.mjs';

const flat = (A) => A.frame({ line: false });
const V = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i));
// A thin stroke from (x, y), bending: tone falls from the root up. Returns its tip.
const blade = (A, x, y, l, lean, ramp, base, lit = 3, bend = 0.5) => { let X = x, Y = y; for (let k = 0; k < l; k++) { const q = k / l; X = x + lean * k * (1 - bend + bend * q * 1.6); Y = y - k + max(0, abs(lean) * k * q * 0.6); A.set(X, Y, ramp, base - q * lit); } return [round(X), round(Y)]; };

// ================================================================= grounds ===
// Heather: woody stems fanning from one root, small bells up each, darker at the back.
function heather(v) {
  const A = new Art(18, 12); for (let x = 3; x < 15; x++) if (hh(x, v, 1) > 0.3) A.set(x, 11, 'grass', 8);
  for (let k = 0; k < 8; k++) { const x = 3 + k * 1.6 + hh(k, v) * 1.4, l = 5 + floor(hh(k, v, 2) * 5), a = (x - 9) * 0.07, far = k % 2, [tx, ty] = blade(A, x, 11, l, a, far ? 'grass' : 'earth', 7.4, 1.4);
    for (let j = 0; j < l - 2; j++) { const q = 1 - j / l, X = tx - a * j + ((j + k) % 2 ? 1 : 0) - (j % 3 === 2 ? 1 : 0), Y = ty + j; A.set(X, Y, j % 4 === 3 ? 'grass' : 'violet', (j % 4 === 3 ? 5 : 3.4) + (far ? 1.6 : 0) + (1 - q) * 2.4 - (j === 0 ? 1.4 : 0)); } }
  return flat(A);
}
// Lily pads: flat leaves with a slit, a lit near rim, veins, their own shadow on the water; a closed flower on one.
function lily(v) {
  const A = new Art(22, 12), P = v ? [[6, 7, 5, 2.6, 2.4], [15, 4.4, 4.4, 2.2, 0.3], [16, 9, 3, 1.5, 4]] : [[13, 6.6, 6, 3, 3.4], [4, 4, 3.2, 1.7, 1], [4.4, 9.4, 2.6, 1.3, 5]];
  for (const [x, y, a, b, w] of P) { const pad = (X, Y) => { const dx = (X - x) / a, dy = (Y - y) / b; if (dx * dx + dy * dy > 1) return false; const t = Math.atan2(dy, dx); return !(abs(((t - w + PI * 3) % (PI * 2)) - PI) < 0.3 && dx * dx + dy * dy > 0.05); }; pad.bb = [floor(x - a), floor(y - b), Math.ceil(x + a), Math.ceil(y + b)];
    A.each(oval(x + 1, y + 1.4, a, b), (X, Y) => { if (!A.has(X, Y)) A.set(X, Y, 'teal', 8); });
    A.each(pad, (X, Y) => { const t = Math.atan2((Y - y) / b, (X - x) / a), r = hypot((X - x) / a, (Y - y) / b), edge = !pad(X, Y + 1), top = !pad(X, Y - 1); A.set(X, Y, 'grass', edge ? 6.8 : top ? 2.6 : 4.2 + ((floor(t * 2.6 + 9) % 2) && r > 0.3 ? 0.9 : 0) + (r < 0.2 ? 1.6 : 0)); }); }
  if (!v) { for (const [X, Y, c] of [[14, 3, 'bone1'], [13, 4, 'bone0'], [14, 4, 'bone0'], [15, 4, 'bone2'], [13, 5, 'rose2'], [14, 5, 'bone1'], [15, 5, 'rose3']]) A.dot(X, Y, c); }
  return flat(A);
}
// Duckweed: small leaves crowded in rafts, thinning to single ones at the edge, black water showing between.
function scum(v) {
  const A = new Art(40, 18); for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) {
    const x = 1 + i * 2.9 + (j % 2) * 1.4 + hh(i, j, v) * 1.2, y = 1 + j * 1.9 + hh(i, j, v + 3) * 0.8, d = hypot((x - 20) / 19, (y - 9) / 8.4), k = nz(x * 0.17, y * 0.26, v + 5) - d * 0.62 + 0.24; if (k < 0.12 || (k < 0.24 && hh(i, j, 8) > 0.5)) continue;
    const s = 4 + (hh(i, j, v + 6) - 0.5) * 2 + (y > 12 ? 1 : 0) + d; A.set(x, y, 'grass', s - 1); A.set(x + 1, y, 'grass', s); if (k > 0.2) A.set(x + (i % 2), y + 1, 'grass', s + 2.2); if (k > 0.42 && hh(i, j, 9) > 0.75) A.set(x, y - 1, 'moss', 2.6);
  }
  return flat(A);
}
// Marram: stiff blades from a sandy root, three seed heads.
function marram(v) {
  const A = new Art(18, 16); for (let x = 4; x < 14; x++) if (hh(x, v) > 0.35) A.set(x, 15, 'sand', 7);
  for (let k = 0; k < 13; k++) { const x = 4.4 + k * 0.72, l = 7 + floor(hh(k, v, 1) * 8), a = (x - 9) * 0.12 + (hh(k, v, 2) - 0.5) * 0.22, far = k % 3 === 0, [X, Y] = blade(A, x, 15, l, a, far ? 'moss' : 'sand', far ? 7.4 : 6.8, 3.4); if (hh(k, v, 5) > 0.7 && l > 9) { A.set(X, Y - 1, 'sand', 1.6); A.set(X, Y, 'sand', 3); A.set(X + (a > 0 ? 1 : -1), Y + 1, 'sand', 4.4); A.set(X, Y + 1, 'sand', 3); } }
  return flat(A);
}
// Stubble: two furrows of cut stalks, each with a pale cut end, chaff between.
function stubble(v) {
  const A = new Art(30, 14); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { if (hh(k, r, v) > 0.8) continue; const x = 1 + k * 3.1 + r * 1.2 + hh(k, r, v + 1) * 1.4, y = 4 + r * 4 + (hh(k, r, v + 2) > 0.5 ? 1 : 0), l = 2 + floor(hh(k, r, v + 3) * 2.4), a = (hh(k, r, v + 4) - 0.5) * 0.8; for (let i = 0; i <= l; i++) A.set(x + a * i, y - i, 'sand', i === l ? 2.4 : 6.6 - i * 0.6); A.set(x + 1, y, 'earth', 8); }
  for (let k = 0; k < 5; k++) { const x = 3 + hh(k, v, 6) * 22, y = 5 + floor(hh(k, v, 7) * 7); if (!A.has(x, y)) { A.set(x, y, 'sand', 5.4); A.set(x + 1, y + (k % 2), 'sand', 6.4); } }
  return flat(A);
}
// Ash: a drift with soft lips blown one way, black twigs in it, a line of fire not quite out.
function ashpatch(v) {
  const A = new Art(44, 20), on = (x, y) => { const dx = (x - 22) / 21, dy = (y - 10) / 8.6; return dx * dx + dy * dy < 0.62 + (nz(x * 0.16, y * 0.3, v + 2) - 0.5) * 0.9; }; on.bb = [0, 0, 43, 19];
  A.each(on, (x, y) => { const q = y + sin(x * 0.17 + v * 2) * 2.4 + nz(x * 0.1, 3, v) * 3, u = ((q % 5) + 5) % 5; A.set(x, y, 'stone', !on(x, y + 1) || !on(x + 1, y) ? 7.6 : u < 1 ? 4 : u < 2 ? 5 : u < 4 ? 5.8 : 6.6); });
  for (let k = 0; k < 4; k++) { let x = 8 + hh(k, v, 1) * 26, y = 5 + hh(k, v, 2) * 9; const a = hh(k, v, 3) * 6; for (let i = 0; i < 6; i++) { if (on(x, y)) { A.set(x, y, 'ink', 1); if (on(x, y + 1)) A.set(x, y + 1, 'stone', 7.4); } x += cos(a) * 1.1; y += sin(a) * 0.5; } }
  let x = 14 + v * 8, y = 9; for (let i = 0; i < 9; i++) { if (on(x, y)) A.dot(x, y, i % 4 === 1 ? 'ember0' : i % 3 ? 'ember2' : 'ember3'); x += 1; y += hh(i, v, 8) > 0.6 ? 1 : hh(i, v, 9) > 0.7 ? -1 : 0; }
  return flat(A);
}
// Two salt pans: low walls of flat stones, grey brine with a crust in plates, one pan raked into a heap, the rake left.
function saltpan(v) {
  const A = new Art(48, 26); A.stones(rect(0, 0, 47, 25), { ramp: 'sand', base: 5.4, bw: 8, bh: 4, seed: 3 + v }); A.rim(rect(0, 0, 47, 25));
  [[3, 21], [26, 44]].forEach(([x0, x1], k) => { const f = rect(x0, 3, x1, 22), full = v === k; A.each(f, (x, y) => {
    let a = 99, b = 99, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = floor(x / 5) + i, Y = floor(y / 4) + j, d = hypot(x - (X + 0.2 + hh(X, Y, v + k) * 0.6) * 5, (y - (Y + 0.2 + hh(X, Y, v + k + 4) * 0.6) * 4) * 1.3); if (d < a) { b = a; a = d; n = hh(X, Y, v + k + 7); } else if (d < b) b = d; }
    const e = min(x - x0, x1 - x, y - 3, 22 - y), wet = n > (full ? 0.86 : 0.3) && e > 1; if (y < 5) A.set(x, y, 'slate', y === 3 ? 8 : 7); else if (x === x0) A.set(x, y, 'slate', 7); else if (wet) A.set(x, y, 'teal', 5 + (b - a < 0.8 ? -2 : 0) + (y < 8 ? 1 : 0)); else A.set(x, y, 'bone', b - a < 0.9 ? 5.4 : 2 + n * 1.6 + (y < 7 ? 1 : 0)); }); });
  const hx = v ? 35 : 12, h = (x, y) => y <= 20 && y >= 8 && abs(x - hx - (y < 12 ? 1 : 0)) < 1.2 + (y - 8) * 0.56 + (hh(y, v) - 0.5) * 1.6; h.bb = [hx - 9, 8, hx + 10, 20]; A.each(h, (x, y) => { const e = !h(x + 1, y), t = !h(x - 1, y) || !h(x, y - 1); A.set(x, y, 'bone', e ? 6 : t ? 0 : (x > hx + 1 ? 3.6 : 1.4) + ((x * 2 + y * 3) % 9 === 0 ? 1.2 : 0)); }); for (let x = hx - 7; x < hx + 9; x++) A.set(x, 21, 'shroud', 6);
  const R0 = v ? 6 : 29; for (let i = 0; i < 15; i++) { A.set(R0 + i, 20 - i * 0.8, 'wood', 3); A.set(R0 + i, 21 - i * 0.8, 'wood', 7); } for (let i = -3; i <= 3; i++) { const X = R0 + 14 + i * 0.7, Y = 9 + i; A.set(X, Y, 'wood', 4); A.set(X + 1, Y, 'wood', 6.4); if (i % 2) { A.set(X + 2, Y, 'wood', 7); } }
  return A.frame({ line: false });
}
// Fallen leaves: curled, each with a lit half, a dark half and a stem.
function leaves(v) {
  const A = new Art(20, 10), R = ['brick', 'sand', 'earth'][v]; for (let k = 0; k < 6; k++) { const x = 1 + floor(hh(k, v, 1) * 15), y = 1 + floor(hh(k, v, 2) * 6), s = 4 + floor(hh(k, v, 3) * 2), f = hh(k, v, 4) > 0.5; const P = f ? [[1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 2], [2, 1, 3], [3, 1, 4], [1, 2, 4]] : [[0, 0, 0], [1, 0, 0], [1, 1, 1], [2, 1, 3], [0, 1, 2], [3, 2, 4]]; for (const [a, b, t] of P) A.set(x + a, y + b, R, s - 1 + t * 0.8); }
  return flat(A);
}
// Weed thrown up by the water: long wet straps lying over one another.
function weedmat() {
  const A = new Art(26, 14); for (let k = 0; k < 8; k++) { let x = 2 + hh(k, 1) * 7, y = 3 + k * 1.15, a = (hh(k, 2) - 0.5) * 0.7; const l = 13 + hh(k, 3) * 9; for (let i = 0; i < l && x < 23.4; i++) { a += sin(i * 0.55 + k * 2) * 0.16; x += cos(a); y += sin(a) * 0.42; if (y < 1 || y > 11.4) { a = -a * 0.6; y = max(1, min(11.4, y)); } const s = 4.4 + (k % 3) * 0.8; A.set(x, y, 'moss', i % 6 === 2 ? s - 2.6 : s - 0.8); A.set(x, y + 1, 'moss', s + 1.6); if (!A.has(x, y + 2)) A.set(x, y + 2, 'ink', 2); if (i % 7 === 4) { A.set(x, y - 1, 'moss', s - 1.6); } } }
  return flat(A);
}

// ============================================================ fen and shore ===
// A mooring post: split at the head, three turns of rope with a loose end, a tide line, weed below it.
function post(v) {
  const A = new Art(16, 44), t = v ? 9 : 1, cx = 8, lean = v ? 0.04 : -0.03, X = (y) => cx + (41 - y) * lean, f = (x, y) => y >= t + (x > X(y) + 1 ? 2 : x < X(y) - 2 ? 1 : 0) + (abs(x - X(y)) < 0.7 ? 3 : 0) && y <= 42 && abs(x - X(y)) <= 3.4 + (y > 36 ? 0.6 : 0); f.bb = [2, t, 14, 42]; A.rim(f);
  A.each(f, (x, y) => { const u = (x - X(y)) / 3.4, g = hh(round(x - X(y)) + 9, floor(y / 6), v + 3); A.set(x, y, 'earth', (u < -0.6 ? 3.4 : u < 0.1 ? 4.4 : u < 0.6 ? 5.6 : 7) + (g > 0.7 ? 1.2 : 0) + (y > 30 ? 1.2 : 0)); });
  const r = v ? 21 : 18; for (let j = 0; j < 3; j++) for (let x = -5; x <= 5; x++) { const y = r + j * 3 + round(x * 0.2 + cos(x / 5 * 1.6) * 0.8); A.set(X(y) + x * 0.86, y, 'sand', x < -2 ? 3 : x < 2 ? 4 : 6); A.set(X(y) + x * 0.86, y + 1, 'sand', (x + j) % 2 ? 7.4 : 6); }
  for (let i = 0; i < 8; i++) { A.set(X(28) + 4 + (i > 4 ? 1 : 0), r + 8 + i, 'sand', i % 2 ? 6 : 4); }
  A.moss(rect(0, 28, 15, 42), { h: 14, seed: v + 2, amt: 0.7, ramp: 'moss', base: 5.6 }); for (let k = 0; k < 4; k++) A.set(X(32) - 3 + k * 2, 32 + (k % 2), 'bone', 3); return flat(A);
}
// A net drying on a rack: a diamond mesh hung in swags with a rent in it, corks along the top, a line of small fish.
function netrack() {
  const W = 92, A = new Art(W, 70), g = 67, x0 = 6, x1 = 85, top = 10; const sag = (x) => { const u = ((x - x0) % 26.4) / 26.4; return top + 2 + 5 * sin(u * PI); }, foot = (x) => 46 + 6 * sin((x - x0) * 0.09) + (x > 60 ? 6 : 0);
  const rent = (x, y) => hypot((x - 38) / 9, (y - 33) / 7) < 1 || (x > 64 && x < 71 && y > 40); const mesh = (x, y) => y > sag(x) && y < foot(x) && x > x0 + 2 && x < x1 - 2 && !rent(x, y);
  for (let y = 8; y < 62; y++) for (let x = x0 + 3; x < x1 - 2; x++) { if (!mesh(x, y)) continue; const Y = y - sag(x), a = ((x + Y) % 6 + 6) % 6, b = ((x - Y) % 6 + 6) % 6, on = a < 1 || b < 1, kn = a < 1 && b < 1; if (on) A.set(x, y, 'sand', kn ? 3.4 : 5.4 + (x % 26 > 18 ? 1 : 0)); }
  for (let k = 0; k < 9; k++) { const x = 12 + k * 8 + floor(hh(k, 2) * 4), y = floor(foot(x)); if (rent(x, y)) continue; for (let i = 0; i < 3 + hh(k, 3) * 7; i++) A.set(x + (i > 4 ? 1 : 0), y + i, 'sand', 6); }
  for (const [a, b] of [[x0, 1], [x1, -1]]) { A.beam([a, g], [a + b, 4], 4.4, { ramp: 'earth', base: 4.4, seed: a }); A.beam([a + b * 1, 40], [a + b * 10, g], 3, { ramp: 'earth', base: 6, seed: a + 1 }); A.rock(a, g, 5, 2.6, { base: 5, seed: a }); }
  A.beam([2, 9], [89, 8], 3.6, { ramp: 'earth', base: 4, seed: 4 }); for (const a of [x0, x1]) for (let j = -2; j <= 2; j++) { A.set(a + j, 7 + abs(j) * 0.5, 'sand', 4); A.set(a + j, 10, 'sand', 5.4); A.set(a - j, 8 + j, 'sand', 5); }
  for (let k = 0; k < 10; k++) { const x = 11 + k * 7.6, y = round(sag(x)), f = oval(x, y, 2, 1.6); A.rim(f); A.fill(f, 'brick', 4, (X, Y) => (X - x) * 0.8 + (Y - y)); }
  for (const x of [50, 55, 60]) { for (let i = 0; i < 9; i++) { const w = i < 1 ? 0 : i < 6 ? 1.2 : i < 7 ? 0 : 1.4; for (let u = -2; u <= 2; u++) if (abs(u) <= w) A.set(x + u, 13 + i + (x % 2), 'slate', u < 0 ? 1.6 : u > 0 ? 5 : 3); } A.dot(x, 12, 'sand2'); }
  return flat(A);
}

// ================================================================ animals ===
// A sheep: wool in locks, clotted along the belly, thin black legs; the head a dark hollow in a fleece hood, no face.
function sheep(k) {
  const A = new Art(40, 30), b = k ? 0 : 1; for (const [x, l, s] of [[11, 27, 1], [27, 27, 1], [14, 28, 0], [30, 28, 0]]) { A.beam([x, 19], [x + (s ? 1 : 0), l], 2.6, { ramp: 'ink', base: s ? 2 : 4 }); }
  const f = (x, y) => { const d = hypot((x - 19) / 14.4, (y - 13 - b * 0.4) / 8.6), a = Math.atan2(y - 13, x - 19); return d < 0.93 + 0.07 * sin(a * 11); }; f.bb = [3, 3, 35, 23]; A.rim(f);
  A.each(f, (x, y) => { let d1 = 99, d2 = 99, dx = 0, dy = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = floor(x / 4.4) + i, Y = floor(y / 3.6) + j, px = (X + 0.2 + hh(X, Y, 3) * 0.6) * 4.4, py = (Y + 0.2 + hh(X, Y, 4) * 0.6) * 3.6, d = hypot(x - px, (y - py) * 1.15); if (d < d1) { d2 = d1; d1 = d; dx = x - px; dy = y - py; n = hh(X, Y, 5); } else if (d < d2) d2 = d; } const u = (x - 19) / 14, w = (y - 13) / 8.6; A.set(x, y, y > 19 && n > 0.4 ? 'earth' : 'bone', d2 - d1 < 0.8 && dy > 0.2 ? 5.4 + w : d2 - d1 < 0.6 ? 3.6 + w : 2 + u * 0.9 + w * 1.9 + (dx + dy) * 0.45 + n * 0.6 + (y > 19 ? 1.6 : 0)); });
  const hx = k ? 33 : 34, hy = k ? 8 : 20, hd = (x, y) => hypot((x - hx) / 4, (y - hy) / (k ? 4.6 : 4.4)) < 1; hd.bb = [hx - 5, hy - 5, hx + 5, hy + 5]; A.rim(hd); A.fill(hd, 'bone', 3.4, (x, y) => (x - hx) * 0.3 + (y - hy) * 0.4); const v = oval(hx + 1.4, hy + 1, 2.4, 3.4); A.fill(v, 'ink', 0); A.fill(rect(hx + 1, hy + 3, hx + 3, hy + 5), 'ink', 2);
  A.beam([hx - 3, hy - 1], [hx - 6, hy + 1], 2, { ramp: 'ink', base: 3 }); for (let i = 0; i < 7; i++) { const a = -2.2 - i * 0.5; A.set(hx - 1 + cos(a) * 3, hy - 3 + sin(a) * 2.4, 'sand', 3 + i * 0.4); }
  if (!k) for (let i = 0; i < 4; i++) A.set(35 + i, 28 - (i % 2), 'grass', 5); return flat(A);
}
// A frog: wet back in two tones, folded legs; stretched out in the leap.
function frog(k) {
  const A = new Art(16, 12); if (!k) { const b = pg([[2, 9], [4, 5], [8, 3], [12, 4], [13, 7], [10, 10], [4, 10]]); A.rim(b); A.fill(b, 'moss', 4, (x, y) => (y - 6) * 0.6 - (x < 8 ? 0.4 : 0) + ((x * 3 + y * 5) % 11 === 0 ? 2 : 0)); A.beam([4, 8], [8, 10], 1.6, { ramp: 'moss', base: 5 }); A.beam([10, 8], [12, 11], 1.4, { ramp: 'moss', base: 5 }); A.dot(11, 3, 'moss1'); A.dot(12, 3, 'gold2'); for (let i = 0; i < 5; i++) A.set(5 + i, 5 - (i > 2 ? 1 : 0), 'moss', 2); } else { const b = pg([[5, 6], [9, 2], [14, 2], [14, 5], [9, 8], [6, 8]]); A.rim(b); A.fill(b, 'moss', 4, (x, y) => (y - 5) * 0.7 + ((x * 3 + y * 5) % 11 === 0 ? 2 : 0)); A.beam([6, 7], [1, 9], 1.6, { ramp: 'moss', base: 5 }); A.beam([1, 9], [3, 11], 1.2, { ramp: 'moss', base: 5 }); A.beam([12, 6], [14, 9], 1.2, { ramp: 'moss', base: 5 }); A.dot(12, 2, 'gold2'); for (let i = 0; i < 4; i++) A.set(8 + i, 4 - (i > 1 ? 1 : 0), 'moss', 2); }
  return flat(A);
}
// A gull: grey wings with black tips over a white body. Frame 0 wings up, 1 wings down or folded as it stands.
function gull(k) {
  const A = new Art(24, 16), body = pg([[4, 9], [8, 6], [15, 6], [18, 5], [20, 7], [16, 11], [8, 12]]); if (!k) { const w2 = pg([[12, 7], [16, 1], [17, 0], [15, 8]]); A.rim(w2); A.fill(w2, 'stone', 5); } else for (const x of [10, 13]) { A.set(x, 12, 'gold', 4); A.set(x, 13, 'gold', 5); A.set(x, 14, 'gold', 5); A.set(x + 1, 14, 'gold', 4); }
  A.rim(body); A.fill(body, 'cloth', 1, (x, y) => (y - 7) * 0.7 + (x < 7 ? 0.8 : 0)); const h = oval(19, 5, 2.4, 2.2); A.rim(h); A.fill(h, 'cloth', 0.6, (x, y) => (y - 4) * 0.7); A.dot(20, 5, 'ink1'); A.dot(22, 6, 'gold2'); A.dot(21, 6, 'gold1'); A.dot(23, 7, 'ember3');
  const w = k ? pg([[2, 9], [6, 6], [14, 6], [15, 9], [9, 11]]) : pg([[6, 8], [4, 3], [1, 0], [6, 1], [11, 5], [14, 8], [9, 10]]); A.rim(w); A.fill(w, 'stone', 1.6, (x, y) => ((x + y * 2) % 4 === 0 ? 1.4 : 0) + (k ? (y - 7) * 0.4 : 0)); A.each(w, (x, y) => { if (k ? x < 5 : y < 3) A.set(x, y, 'ink', 1); }); if (k) A.set(3, 9, 'cloth', 0); return flat(A);
}
// A shore crab: a ridged shell, one great claw, legs that change with the frame.
function crab(k) {
  const A = new Art(18, 12), y = 6; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 9 + s * (4 + i), d = (i + k) % 2; A.set(x, y + 1 + (i > 1 ? 0 : 1), 'brick', 5); A.set(x + s, y + 2 + d, 'brick', 6); A.set(x + s, y + 3 + d, 'brick', 7); }
  const b = pg([[4, 6], [6, 3], [12, 3], [14, 6], [12, 9], [6, 9]]); A.rim(b); A.fill(b, 'brick', 3.6, (x, Y) => (Y - 5) * 0.7 + (x - 9) * 0.12); for (const [x, Y] of [[7, 5], [9, 4], [11, 5], [8, 7], [10, 7]]) A.set(x, Y, 'brick', 6); A.set(6, 4, 'brick', 1.4); A.set(7, 4, 'brick', 1.4);
  const c = pg([[13, 5 - k], [15, 2 - k + 0.5], [17, 3 - k], [17, 5 - k], [14, 6 - k]]); A.rim(c); A.fill(c, 'brick', 2.6, (x) => (x - 14) * 0.6); A.dot(16, 3 - k, 'ink1'); const d = oval(3, 5 + k, 1.6, 1.4); A.rim(d); A.fill(d, 'brick', 4); return flat(A);
}

// ================================================================ dungeon ===
// Fire in tongues: a white-gold heart, orange body, red licks that break off. Four frames.
export function fire(A, cx, y, w, h, i) {
  const f = (x, Y) => { const q = (y - Y) / h; if (q < 0 || q > 1) return -1; const s = sin(q * 5 - i * PI / 2) * q * w * 0.34, e = w * (q < 0.24 ? 0.62 + q * 1.6 : (1 - q) ** 0.8 * 1.24) * (1 + 0.16 * sin(q * 9 + i * PI / 2)); return 1 - abs(x - cx - s) / max(0.6, e); };
  for (let Y = floor(y - h); Y <= y; Y++) for (let x = floor(cx - w - 2); x <= cx + w + 2; x++) { const v = f(x, Y), q = (y - Y) / h; if (v < 0) continue; const t = v - q * 0.62; if (t > 0.42) A.set(x, Y, 'gold', t > 0.62 ? 0 : 1.4); else if (t > 0.02) A.set(x, Y, 'ember', t > 0.2 ? 1.6 : 3); else A.set(x, Y, 'ember', q > 0.7 ? 5.4 : 4.4); }
  const sx = round(cx + (i - 1.5) * 1.6), sy = floor(y - h - 2 + (i % 2)); A.set(sx, sy, 'ember', 3.4); if (i % 2) A.set(sx, sy + 1, 'ember', 5);
}
// The torch stand: three forged feet, a twisted shaft with collars, a basket of bars with coals in it.
function torch(i) {
  const A = new Art(24, 72), cx = 12, g = 69; const iron = (a, b, w, s = 4) => A.beam(a, b, w, { ramp: 'iron', base: s });
  iron([cx, 58], [4, g], 2.6, 5); iron([cx, 58], [20, g], 2.6, 6); iron([cx, 57], [cx, g], 2.8, 4.4); for (const x of [4, 20, cx]) { const q = oval(x, g, 2, 1.4); A.rim(q); A.fill(q, 'iron', 4.4); }
  const s = rect(cx - 1, 24, cx + 1, 60); A.rim(s); A.fill(s, 'iron', 4, (x, y) => (x - cx) * 1.3 + ((y + x * 2) % 6 < 2 && y > 32 && y < 54 ? 1.8 : 0)); for (const y of [30, 44, 56]) { const c = rect(cx - 2.4, y, cx + 2.4, y + 2); A.rim(c); A.fill(c, 'gold', 5, (x, Y) => (x - cx) * 0.8 + (Y - y) * 0.9 - 0.6); }
  fire(A, cx, 20, 5.4, 18, i); for (let x = -4; x <= 4; x++) { A.set(cx + x, 20, 'ember', hh(x, i) > 0.5 ? 1.6 : 5); A.set(cx + x, 21, hh(x, i, 2) > 0.4 ? 'ink' : 'ember', hh(x, i, 2) > 0.4 ? 1 : 3.4); }
  for (const y of [17, 23]) { const w = y === 17 ? 7 : 4.6; for (let x = -w; x <= w; x++) { const Y = y + round((1 - (x / w) ** 2) * 1.6); A.set(cx + x, Y, 'iron', 3.4 + x / w * 2); A.set(cx + x, Y + 1, 'iron', 6.6); } } for (const [a, b] of [[-7, -4], [-2.4, -1.6], [2.4, 1.6], [7, 4]]) for (let y = 14; y <= 24; y++) { const q = (y - 14) / 10; A.set(cx + a + (b - a) * q, y, 'iron', 3.8 + a * 0.2); } for (const x of [-7, 7]) { A.set(cx + x, 13, 'iron', 3); A.set(cx + x * 1.14, 12, 'iron', 4); }
  return flat(A);
}
// A chain with open links seen face on and edge on by turns, a hook at the end, old blood on it.
function hangchain() {
  const A = new Art(8, 40); for (let k = 0; k < 6; k++) { const y = 1 + k * 5; if (k % 2 === 0) for (const [x, Y, s] of [[3, 0, 2.4], [4, 0, 3.4], [2, 1, 2.6], [5, 1, 5], [2, 2, 3], [5, 2, 5.4], [2, 3, 3.6], [5, 3, 6], [2, 4, 4], [5, 4, 6], [3, 5, 5.6], [4, 5, 6.6]]) A.set(x, y + Y, 'iron', s); else for (let j = 0; j < 5; j++) { A.set(3, y + j, 'iron', 2.4 + j * 0.3); A.set(4, y + j, 'iron', 6); } }
  for (const [x, y, s] of [[3, 31, 3], [4, 31, 5], [4, 32, 4], [4, 33, 4], [5, 34, 4], [5, 35, 5], [4, 36, 5], [3, 37, 5], [2, 37, 4], [1, 36, 3], [1, 35, 2], [1, 34, 1]]) A.set(x, y, 'iron', s); A.dot(2, 38, 'blood2'); A.dot(3, 38, 'blood3'); A.dot(1, 35, 'blood2'); return A.frame();
}
// The chapel's runner: a close weave, threads worn to the backing, a gold border of small crosses on the edge pieces.
function carpet(k) {
  const A = new Art(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const w = (x + y * 3) % 4, worn = nz(x * 0.4 + k * 9, y * 0.4 + k * 5, 3) > 0.76 && x > 1 && x < 14 && y > 1 && y < 14; A.set(x, y, 'crimson', worn ? 7.4 : 5.6 + (w === 0 ? 0.9 : 0) + (y % 4 === 3 ? 0.5 : 0)); }
  const edge = (X, d) => { for (let y = 0; y < 16; y++) { A.set(X(0), y, 'ink', 2); A.set(X(1), y, 'gold', y % 4 === 0 ? 6.4 : 5); A.set(X(2), y, 'crimson', 7.6); const v = y % 8; A.set(X(4), y, v === 3 ? 'gold' : 'crimson', v === 3 ? 5 : 7); A.set(X(5), y, v >= 2 && v <= 5 ? 'gold' : 'crimson', v === 3 ? 4.4 : v >= 2 && v <= 5 ? 5.4 : 7); A.set(X(6), y, v === 3 ? 'gold' : 'crimson', v === 3 ? 5.6 : 7); A.set(X(8), y, 'gold', y % 4 === 2 ? 7 : 6); } };
  if (k === 1) edge((n) => n); if (k === 2) edge((n) => 15 - n); if (k === 3) for (const [x, y, s] of [[7, 3, 5], [8, 3, 6], [6, 4, 5], [9, 4, 6], [5, 5, 5], [10, 5, 6], [4, 6, 5], [11, 6, 6], [4, 7, 5], [11, 7, 6], [4, 8, 5], [11, 8, 6], [5, 9, 5], [10, 9, 6], [6, 10, 5], [9, 10, 6], [7, 11, 5], [8, 11, 6], [7, 6, 5], [8, 6, 6], [7, 7, 4], [8, 7, 5], [6, 7, 5], [9, 7, 6], [7, 8, 5], [8, 8, 6], [7, 9, 6]]) A.set(x, y, 'gold', s);
  return flat(A);
}

export default {
  moor: { heather: V(3, heather), sheep: V(2, sheep) },
  fen: { lily: V(2, lily), scum: V(2, scum), post: V(2, post) },
  ash: { ashpatch: V(2, ashpatch), stubble: V(2, stubble) },
  salt: { saltpan: V(2, saltpan), marram: V(2, marram), netrack: V(1, netrack), frog: V(2, frog), gull: V(2, gull), crab: V(2, crab) },
  street: { leaves: V(3, leaves) },
  props: { weedmat: V(1, weedmat) },
  hall: { torch: V(4, torch) },
  loot: { hangchain: V(1, hangchain) },
  tiles: { carpet: () => [0, 1, 2, 3, 0, 3].map(carpet) },
};
