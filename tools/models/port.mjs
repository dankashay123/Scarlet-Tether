// Round 218: Tarmouth, Bera's harbour (sheet `port`), the sixth region: tall tarred net lofts, the treadwheel crane, the
// reeve's tally house, the dead house with its nine robes, the ropewalk, the ship on the stocks (the way down), sunken
// masts, and what lies about on a quay. Drawn with the building kit at final size; everything timber is black with tar.
import { Art, rect, pg, oval, arch, hash as hh, noise as nz, sin, cos, PI, abs, round, floor, min, max, hypot } from './build.mjs';
import { hearth, flameAt, N } from './fire.mjs';

// Lapped boards black with tar: level courses, a lit upper lip, worn paler where hands and ropes go.
const T = 'shroud'; // tarred timber, nearly black; the posts and beams are bare and weathered
const door = (A, f, ramp, seed) => { const [x0, y0, x1, y1] = f.bb; A.planks(f, { ramp, w: 4, base: 5.2, seed, nails: false, len: 60, k: (x, y) => (nz(x * 0.4, y * 0.12, seed) > 0.62 ? 1.4 : 0) + (y > y1 - 4 ? 1 : 0) }); for (const q of [0.22, 0.74]) A.fill(rect(x0, round(y0 + (y1 - y0) * q), x1 - 3, round(y0 + (y1 - y0) * q) + 1), 'iron', 6, (x, y) => ((x - x0) % 5 === 2 ? -2 : 0)); A.fill(rect(x1 - 3, round((y0 + y1) / 2), x1 - 2, round((y0 + y1) / 2) + 2), 'iron', 4); A.rim(f); };
const clad = (A, f, seed, { base = 5.9, row = 5, k = null } = {}) => { A.planks(f, { ramp: T, level: true, w: row, base, seed, len: 34, nails: false, k: (x, y) => (nz(x * 0.08, y * 0.1, seed) > 0.62 ? -0.9 : 0) + (k ? k(x, y) : 0) }); return A.rim(f); };
const rope = (A, a, b, o = {}) => A.beam(a, b, o.w || 1.4, { ramp: 'sand', base: o.base || 5.4, rim: false });
const sagRope = (A, a, b, s, o = {}) => { const n = 9; let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sin(t * PI) * s]; rope(A, p, q, o); p = q; } };
const barrel = (A, x, y, w = 9, h = 18, seed = 0) => { const r = (Y) => w * (0.82 + 0.18 * sin((Y - y + h) / h * PI)); A.turned(x, y - h, y, r, { ramp: 'wood', base: 5.4, k: (X, Y) => (abs(X - x) % 4 < 1 ? 1 : 0) + (hh(X, 3, seed) - 0.5) * 0.8 });
  for (const q of [0.16, 0.8]) A.each(rect(round(x - w), round(y - h + h * q), round(x + w), round(y - h + h * q) + 1), (X, Y) => { if (abs(X - x) <= r(Y)) A.set(X, Y, 'iron', 4.4 + (X - x) / w * 1.8 + (Y & 1)); });
  const t = oval(x, y - h, w * 0.82, 3); A.rim(t); A.fill(t, 'wood', 4.4, (X) => (abs(X - x) % 3 < 1 ? 1.2 : 0)); };

// ============================================================ net loft ===
// A tall narrow store for nets, three floors of doors one over the other and a hoist beam at the top.
function loft(v) {
  const W = 86, H = 146, A = new Art(W, H), g = 142, l = v === 2 ? 3 : 0, x0 = 16, x1 = 66;
  const wall = pg([[x0 + l, 44], [x1 + l, 44], [x1, g + 1], [x0, g + 1]]), roof = pg(v === 2 ? [[8 + l, 47], [30, 18], [41, 14], [48, 26], [58, 22], [75, 47]] : [[8, 47], [35, 10], [47, 10], [74, 47]]);
  clad(A, wall, v + 3, { k: (x, y) => (x > 56 ? 0.8 : 0) + (y < 54 ? (54 - y) * 0.16 : 0) });
  for (const x of [x0 + 2 + l / 2, x1 - 2 + l / 2]) A.beam([x + l / 2, 46], [x, g], 4, { ramp: T, base: 3.4, seed: x });
  A.shingles(roof, { ramp: T, base: 5.4, seed: v + 4, row: 5, w: 5, gone: v === 2 ? 0.12 : 0.04, sag: (x) => sin((x - 8) / 66 * PI) * 2, k: (x, y) => (x - 41) * 0.018 + (y > 43 ? 1 : 0) }); A.rim(roof);
  for (const [i, y] of [[0, g], [1, 104], [2, 72]]) { const d = rect(32 + (l && i ? 2 : 0), y - (i ? 21 : 32), 50 + (l && i ? 2 : 0), y - (i ? 1 : 0)), op = v === 1 ? i === 1 : v === 2 ? i !== 0 : i === 0;
    A.fill(rect(d.bb[0] - 3, d.bb[1] - 3, d.bb[2] + 3, d.bb[3] + (i ? 3 : 0)), T, 3, (X, Y) => (Y === d.bb[1] - 3 ? -1 : 0) + (X > 50 ? 1.2 : 0)); A.rim(rect(d.bb[0] - 3, d.bb[1] - 3, d.bb[2] + 3, d.bb[3] + (i ? 3 : 0)));
    if (op) { A.hole(d, { jamb: 'wood', eyes: v === 2 && i === 2 ? [40, 60, 'holy1', 4] : null }); door(A, rect(d.bb[0] - 12, d.bb[1] + 1, d.bb[0] - 5, d.bb[3]), ['teal', 'earth', 'pine'][v], i + 40); if (!v) { A.fill(rect(39, 128, 43, 134), 'gold', 1.6, (x) => abs(x - 41) * 0.7); A.fill(rect(38, 126, 44, 127), 'iron', 5); A.fill(rect(38, 135, 44, 135), 'iron', 5); A.shade(rect(32, 112, 50, 141), (x, y) => -0.8); for (let y = 114; y < 142; y++) for (let x = 33; x < 50; x++) { const q = hypot(x - 41, y - 131); if (q > 5 && q < 10 && A.r[y * A.w + x] === 'ink' && (q < 7.4 || (x + y) % 2)) A.set(x, y, 'earth', q < 7.4 ? 5 : 7.4); } } } else door(A, d, ['teal', 'earth', 'pine'][v], v * 5 + i); }
  // the hoist and its rope
  A.beam([41, 44], [41, 30], 4, { ramp: T, base: 3 }); A.beam([41, 31], [78, 28], 4.4, { ramp: T, base: 3, seed: 7 }); A.beam([44, 42], [64, 30], 2.4, { ramp: T, base: 4 });
  if (v !== 2) A.part('hang', (B) => { rope(B, [75, 30], [75, v ? 84 : 66]); const y = v ? 84 : 66; B.beam([75, y], [75, y + 5], 2, { ramp: 'iron', base: 4 }); B.beam([75, y + 5], [71, y + 7], 2, { ramp: 'iron', base: 4 }); if (v) { const s = oval(75, y + 14, 8, 9); B.rim(s); B.each(s, (x, Y) => B.set(x, Y, 'sand', ((x + Y) % 4 === 0 || (x - Y + 80) % 4 === 0) ? 4.4 : 7)); } });
  if (v === 0) A.part('strand', (B) => { const n = pg([[18, 82], [30, 80], [29, 124], [24, 130], [19, 122]]); B.rim(n); B.each(n, (x, y) => B.set(x, y, 'sand', (x + y) % 5 === 0 || (x - y + 200) % 5 === 0 ? 4 : 7)); });
  if (v === 2) { const p = pg([[50, 28], [58, 24], [66, 36], [58, 41], [51, 38]]); A.hole(p); A.beam([53, 24], [60, 44], 2, { base: 6 }); }
  A.moss(wall, { h: 12, seed: v, amt: 0.26, ramp: 'pine' }); for (let k = 0; k < 4; k++) A.rock(x0 + 4 + k * 14, g, 5, 3.4, { seed: k + v * 3, base: 4.8 });
  return A.frame();
}

// ========================================================== the crane ===
// A timber house on a post with a wheel two people walk in, and a jib that reaches over the water.
function crane() {
  const W = 210, H = 206, A = new Art(W, H), g = 200;
  A.beam([64, 22], [200, 6], 8, { ramp: T, base: 3.2, seed: 2 }); A.beam([74, 92], [168, 12], 6, { ramp: T, base: 3.8, seed: 3 }); A.beam([66, 46], [128, 16], 4, { ramp: T, base: 4.0 }); // the jib
  for (const [x, y] of [[196, 6], [128, 15]]) { const o = oval(x, y + 3, 5, 5); A.rim(o); A.fill(o, 'iron', 4, (X, Y) => (X - x + Y - y) * 0.3); }
  const legs = [[26, 34], [54, 52], [82, 72], [110, 96]]; for (const [a, b] of [[[34, 118], [20, g]], [[62, 118], [62, g]], [[90, 118], [104, g]]]) A.beam(a, b, 9, { ramp: T, base: 4, seed: a[0] }); A.beam([24, 176], [100, 150], 4, { ramp: T, base: 4.2 }); A.beam([28, 150], [100, 178], 4, { ramp: T, base: 4.0 });
  const hall = pg([[20, 54], [106, 54], [104, 122], [22, 122]]), roof = pg([[10, 58], [38, 20], [88, 20], [116, 58]]);
  clad(A, hall, 9, { k: (x, y) => (x > 88 ? 0.9 : 0) + (y < 66 ? (66 - y) * 0.16 : 0) });
  // the wheel, seen through the open side
  const hole = oval(63, 90, 28, 28); A.fill(oval(63, 90, 31, 31), 'wood', 4.8, (x, y) => (x - 63 + y - 90) * 0.03); A.rim(oval(63, 90, 31, 31)); A.fill(hole, 'ink', 1);
  A.each(hole, (x, y) => { const dx = x - 63, dy = y - 90, d = hypot(dx, dy), a = Math.atan2(dy, dx); if (d > 22 && d < 27) A.set(x, y, 'wood', abs(((a * 11 / PI) % 1 + 1) % 1 - 0.5) < 0.18 ? 3.6 : 6); else if (d < 23 && abs(((a * 4 / PI) % 1 + 1) % 1 - 0.5) < 1.6 / max(4, d)) A.set(x, y, 'wood', 5); if (d < 4) A.set(x, y, 'iron', 4 + (dx + dy) * 0.3); });
  A.beam([20, 122], [106, 122], 6, { ramp: T, base: 2.8, seed: 5 });
  A.shingles(roof, { ramp: T, base: 5.4, seed: 11, row: 6, w: 6, gone: 0.05, sag: (x) => sin((x - 10) / 106 * PI) * 3, k: (x, y) => (x - 63) * 0.012 + (y > 54 ? 1 : 0) }); A.rim(roof);
  A.part('hang', (B) => { rope(B, [198, 10], [198, 128], { w: 1.6 }); rope(B, [194, 12], [194, 122], { w: 1.2, base: 6 }); const b = rect(191, 122, 201, 134); B.rim(b); B.fill(b, 'iron', 4.6, (x) => (x - 196) * 0.3); const P = [[196, 134], [196, 143], [203, 149], [200, 157], [191, 157], [187, 150]]; for (let i = 1; i < P.length; i++) B.beam(P[i - 1], P[i], 3.4, { ramp: 'iron', base: 4.4 }); });
  rope(A, [128, 18], [88, 56]); for (let k = 0; k < 6; k++) A.rock(20 + k * 17, g + 1, 7, 5, { seed: k + 3, base: 4.6 }); const c = oval(62, g - 2, 13, 5); A.rim(c); A.fill(c, 'sand', 5, (x, y) => sin(hypot(x - 62, (y - g + 2) * 2.6) * 1.6) * 1.2);
  return A.frame();
}

// ===================================================== the tally house ===
// Where the reeve pays: stone below, tarred boards above, and a wall of slates with a stroke for every body.
function customs() {
  const W = 176, H = 150, A = new Art(W, H), g = 146, lo = rect(18, 84, 156, g + 1), up = pg([[14, 50], [160, 50], [160, 88], [14, 88]]), roof = pg([[4, 54], [30, 16], [146, 16], [170, 54]]);
  A.stones(lo, { base: 4.6, seed: 5, bw: 13, bh: 7, worn: 0.1, k: (x, y) => (y < 94 ? (94 - y) * 0.2 : 0) + (x > 140 ? 1 : 0) }); A.rim(lo);
  clad(A, up, 21, { k: (x, y) => (x > 146 ? 0.9 : 0) + (y < 60 ? (60 - y) * 0.18 : 0) }); A.beam([12, 88], [162, 88], 5, { base: 4.8, seed: 1 }); for (let x = 22; x < 160; x += 19) A.fill(rect(x, 91, x + 4, 95), 'wood', 5.6, (X, Y) => (Y === 91 ? -1 : 0));
  A.shingles(roof, { ramp: 'slate', base: 5, seed: 3, row: 6, w: 7, gone: 0.05, sag: (x) => sin((x - 4) / 166 * PI) * 3, k: (x, y) => (x - 88) * 0.01 + (y > 50 ? 1 : 0) }); A.rim(roof);
  for (const x of [36, 70, 104, 138]) { const w = rect(x - 6, 62, x + 6, 78); A.fill(rect(x - 9, 59, x + 9, 81), 'wood', 4.8, (X, Y) => (X > x + 6 || Y > 78 ? 1 : 0)); A.hole(w, { fire: x === 70 ? 0.9 : 0 }); A.bars(w, { w: 5, ramp: 'wood', s: 5 }); }
  const D = arch(44, g, 11, 40, true); A.surround(D, { w: 4, seed: 4, base: 3.6 }); door(A, D, 'teal', 8); for (let i = 0; i < 2; i++) A.stones(rect(30 - i * 3, g - 1 + i * 2, 58 + i * 3, g + i * 2), { base: 3.4 + i, bw: 10, bh: 2 });
  // the slates: strokes in fives, row on row
  const S = rect(70, 100, 148, 140); A.fill(rect(66, 96, 152, 143), 'wood', 4.8, (x, y) => (y < 98 ? -1 : 0) + (x > 149 ? 1 : 0)); A.rim(rect(66, 96, 152, 143)); A.fill(S, 'ink', 4.4, (x, y) => (x % 26 === 17 ? 2.6 : 0) + (nz(x * 0.1, y * 0.1, 3) > 0.6 ? -0.8 : 0));
  for (let r = 0; r < 5; r++) for (let k = 0; k < 11; k++) { const x = 73 + k * 7, y = 103 + r * 7; if (r === 4 && k > 6) break; if (x % 26 > 14 && x % 26 < 19) continue; for (let i = 0; i < 4; i++) A.fill(rect(x + i, y, x + i, y + 4), i % 2 ? 'ink' : 'bone', i % 2 ? 4 : 3.4 + hh(k, r, i)); A.fill(rect(x, y + 2, x + 3, y + 2), 'bone', 4); }
  A.beam([160, 60], [172, 60], 2.6, { ramp: 'iron', base: 5 }); A.part('hang', (B) => { const r = (y) => 3 + (y - 63) * 0.42; B.turned(168, 63, 73, r, { ramp: 'gold', base: 4.6 }); B.fill(rect(167, 74, 169, 75), 'iron', 5); });
  A.moss(lo, { h: 16, seed: 9, amt: 0.4, ramp: 'pine' }); for (const x of [30, 90, 128]) A.stain(x, 92, 20, x); return A.frame();
}

// ======================================================= the dead house ===
// A long roof on posts, open to the quay. Nine robes hang inside, all cut the same. v 1: a tenth, still dripping.
function deadhouse(v) {
  const W = 236, H = 116, A = new Art(W, H), g = 112, back = rect(14, 44, 222, g - 10), roof = pg([[2, 48], [24, 14], [212, 14], [234, 48]]);
  A.fill(back, 'ink', 2.2, (x, y) => (floor(x / 9) % 2 ? 0.5 : 0) + (x % 9 === 0 ? -1.4 : 0) + (y > g - 20 ? 1 : 0)); A.fill(rect(10, g - 10, 226, g), 'stone', 5.4, (x, y) => (y === g - 10 ? -1.6 : 0) + ((x + (y > g - 5 ? 8 : 0)) % 17 === 0 ? 1.8 : 0)); A.rim(rect(10, g - 10, 226, g));
  A.beam([12, 56], [224, 56], 4, { ramp: T, base: 4, seed: 4 });
  const n = v ? 10 : 9; for (let k = 0; k < n; k++) { const x = 28 + k * 20, wet = k === 9;
    A.beam([x, 56], [x, 60], 1.6, { ramp: 'iron', base: 4, rim: false });
    A.part('robe', (B) => { const l = 34 + (hh(k, 4) - 0.5) * 6, f = (X, Y) => { const t = (Y - 60) / l; if (t < 0 || t > 1) return false; const w = t < 0.16 ? 2 + t * 18 : 5 + t * 3.4 + sin(X * 0.9 + k) * 0.6; return abs(X - x) <= w && !(t > 0.86 && hh(X, k, 6) > 0.6 + (1 - t) * 2); }; f.bb = [x - 10, 60, x + 10, 98]; B.rim(f);
      B.each(f, (X, Y) => { const t = (Y - 60) / l, hood = t < 0.24 && hypot(X - x, (Y - 65) * 0.9) < 3.2; if (hood) B.set(X, Y, 'ink', 0); else B.set(X, Y, wet ? 'crimson' : 'cloth', (wet ? 4.4 : 4.6 + hh(k, 9) * 1.2) + sin((X - x) * 1.3 + Y * 0.04 + k) * 1.1 + (X - x) * 0.14 + (t > 0.8 ? 0.8 : 0)); }); if (wet) for (const q of [-4, 1, 5]) B.dot(x + q, 99, 'sea1'); }); }
  for (const x of [12, 64, 118, 172, 224]) { A.beam([x, 44], [x, g], 6, { ramp: T, base: 3, seed: x }); if (x > 12) A.beam([x - 1, 58], [x - 11, 46], 2.6, { ramp: T, base: 4 }); if (x < 224) A.beam([x + 1, 58], [x + 11, 46], 2.6, { ramp: T, base: 4 }); }
  A.shingles(roof, { ramp: T, base: 5.4, seed: 14, row: 6, w: 7, gone: 0.05, sag: (x) => sin((x - 2) / 232 * PI) * 4 + sin(x * 0.11) * 0.8, k: (x, y) => (x - 118) * 0.006 + (y > 44 ? 1 : 0) }); A.rim(roof); A.beam([2, 49], [234, 49], 3, { ramp: T, base: 4 });
  A.moss(roof, { h: 14, seed: 4, amt: 0.34, ramp: 'pine' }); A.fill(rect(200, g - 14, 212, g - 10), 'wood', 5); return A.frame();
}

// ========================================================= the ropewalk ===
function ropewalk() {
  const W = 240, H = 96, A = new Art(W, H), g = 92, roof = pg([[2, 40], [20, 10], [224, 10], [238, 40]]);
  A.fill(rect(12, 36, 228, 70), 'ink', 2.4, (x) => (x % 11 === 0 ? -1.2 : 0)); for (let i = 0; i < 4; i++) sagRope(A, [14, 52 + i * 5], [226, 52 + i * 5], 3 + i, { w: 1.8, base: 5 + (i % 2) });
  for (const x of [66, 120, 174]) { A.beam([x, 50], [x, 74], 3, { base: 5.6 }); A.beam([x - 7, 52], [x + 7, 52], 2.6, { base: 5 }); }
  for (const x of [10, 64, 118, 174, 230]) A.beam([x, 36], [x, g], 6, { ramp: T, base: 3, seed: x });
  const w = oval(28, 66, 14, 15); A.each(w, (x, y) => { const d = hypot(x - 28, (y - 66) * 0.95), a = Math.atan2(y - 66, x - 28); if (d > 11 || d < 3 || abs(((a * 3 / PI) % 1 + 1) % 1 - 0.5) < 1.3 / max(3, d)) A.set(x, y, 'wood', 4.6 + (x - 28) * 0.05); }); A.beam([28, 66], [20, g], 3, { base: 6 }); A.beam([28, 66], [36, g], 3, { base: 6 });
  A.shingles(roof, { ramp: T, base: 5.4, seed: 31, row: 6, w: 7, gone: 0.09, sag: (x) => sin((x - 2) / 236 * PI) * 5 + sin(x * 0.09) * 1.2, k: (x, y) => (y > 36 ? 1 : 0) }); A.rim(roof);
  for (const [x, r] of [[196, 11], [214, 9]]) { for (let j = 0; j < 3; j++) { const c = oval(x, g - 4 - j * 5, r - j, 4); A.rim(c); A.fill(c, 'sand', 5 - j * 0.3, (X, Y) => sin(hypot(X - x, (Y - g + 4 + j * 5) * 2.4) * 1.7) * 1.2); } }
  A.moss(roof, { h: 10, seed: 8, amt: 0.3, ramp: 'pine' }); return A.frame();
}

// ================================================ the ship on the stocks ===
// Built for forty-four years and never put in the water. The planks are open at the bow, and there are stairs inside.
function hull() {
  const W = 250, H = 210, A = new Art(W, H), g = 204, cx = 118;
  for (const x of [30, 72, 164, 206]) { A.beam([x, 120], [x - (x < cx ? 14 : -14), g], 6, { ramp: T, base: 4, seed: x }); } A.beam([10, g - 8], [232, g - 4], 9, { ramp: T, base: 3.6, seed: 2 });
  const f = (x, y) => { const u = (x - cx) / 108, t = (y - 60) / (g - 16 - 60); if (abs(u) > 1 || t > 1) return false; const top = 60 + (1 - cos(u * 1.35)) * -46 + (u > 0 ? -10 * u : 0); if (y < top) return false; const w = 1 - Math.pow(max(0, t), 2.6) * (u < 0 ? 0.34 : 0.42); return abs(u) <= w; }; f.bb = [8, 4, 228, g - 14];
  A.each(f, (x, y) => { const u = (x - cx) / 108, t = (y - 60) / 128, row = floor((y + u * u * 34) / 8), v = (y + u * u * 34) - row * 8, n = floor((x + row * 41) / 52), end = (x + row * 41) % 52 < 1; let s = 5.6 + (hh(n, row, 7) - 0.5) * 1.5 + t * 1.3 + u * 0.6; if (v < 1) s -= 1.3; else if (v > 6.6) s = 8; if (end) s = 7.8; if ((x + row * 41) % 26 === 3 && v > 2 && v < 4) { A.set(x, y, 'iron', 5); return; } const low = y + u * u * 34 > 112; A.set(x, y, low ? T : 'wood', (low ? s - 0.2 : s - 0.6) + (hh(floor(x / 7), row * 3 + floor(v / 2), 5) > 0.76 ? 0.8 : 0)); }); A.rim(f);
  for (const [y0, b] of [[0, 3.8], [16, 4.6]]) for (let i = -30; i < 30; i++) { const x = cx + i * 3.55, u = (x - cx) / 108, y = 60 - (1 - cos(u * 1.35)) * 46 - (u > 0 ? 10 * u : 0) + y0; A.beam([x, y], [x + 4, y - (abs(u) > 0.4 ? sin(u * 1.35) * 1.8 * 1.2 : 0)], 4, { base: b, rim: false }); }
  // the way in: planks sprung, dark behind, a lamp hung by it
  const D = pg([[96, g - 12], [98, g - 60], [108, g - 74], [126, g - 76], [138, g - 62], [141, g - 12]]), d = pg([[101, g - 12], [103, g - 58], [111, g - 69], [125, g - 71], [134, g - 59], [136, g - 12]]); A.fill(D, 'wood', 7.6); A.rim(D); A.hole(d, { jamb: 'wood', eyes: [115, g - 44, 'holy1', 5] });
  for (let i = 0; i < 5; i++) A.fill(rect(104 + i, g - 13 - i * 5, 133 - i, g - 12 - i * 5), 'wood', 4.4 + i * 0.8); for (const [a, b] of [[[96, g - 58], [84, g - 70]], [[141, g - 48], [153, g - 62]], [[139, g - 30], [152, g - 34]], [[97, g - 34], [84, g - 38]]]) A.beam(a, b, 5, { base: 5.2, seed: a[1] });
  A.beam([146, g - 88], [160, g - 86], 2.4, { ramp: 'iron', base: 5 }); A.part('hang', (B) => { for (let y = g - 85; y < g - 79; y++) B.set(158, y, 'iron', 5); const c = rect(153, g - 78, 163, g - 66); B.rim(c); B.fill(c, 'gold', 1.6, (x, y) => abs(x - 158) * 0.5 + abs(y - g + 71) * 0.25); for (const x of [153, 158, 163]) B.fill(rect(x, g - 78, x, g - 66), 'iron', 6); });
  // no name on the board, only its nails
  A.fill(rect(26, 74, 66, 82), 'wood', 4.2, (x, y) => (y === 74 ? -1 : y === 82 ? 1.6 : 0)); A.rim(rect(26, 74, 66, 82)); for (const x of [29, 63]) A.set(x, 78, 'iron', 3);
  A.beam([186, 92], [212, g], 3, { base: 5 }); A.beam([194, 90], [220, g], 3, { base: 5.6 }); for (let k = 0; k < 10; k++) A.beam([189 + k * 2.5, 102 + k * 10], [197 + k * 2.5, 100 + k * 10], 2, { base: 5.2 });
  A.moss(f, { h: 40, seed: 6, amt: 0.3, ramp: 'pine' }); for (let k = 0; k < 7; k++) A.stain(24 + k * 30, 96 + hh(k, 2) * 20, 24 + hh(k, 3) * 24, k); for (let k = 0; k < 8; k++) { const x = 18 + k * 29; if (abs(x - cx) > 32) A.rock(x, g, 7, 4.4, { seed: k, base: 5 }); }
  return A.frame();
}

// ========================================================== the basin ===
function masts(v) { const W = [66, 84, 50][v], H = [152, 128, 96][v], A = new Art(W, H), g = H - 5, x = W / 2, l = [6, -10, 9][v];
  A.beam([x - l, 6], [x, g], [6, 6, 5][v], { ramp: T, base: 3.6, seed: v }); if (v < 2) { const y = 34 + v * 8; A.beam([x - l - 26, y + 6], [x - l + 27, y - 5], 4, { ramp: T, base: 4, seed: 4 }); A.part('cloth', (B) => B.cloth(round(x - l - 20), round(x - l + 4), y + 5, y + 44, { ramp: 'cloth', base: 6, seed: v + 3, torn: 16 })); rope(A, [x - l + 24, y - 3], [x + 6, g - 10]); }
  rope(A, [x - l, 9], [x - 20, g - 4]); for (let i = -9; i <= 9; i++) { A.set(x + i, g + round(sin(i * 0.8)), 'bone', 4 + (i & 1)); if (abs(i) < 6) A.set(x + i, g + 2, 'sea', 4); } return A.frame(); }
function piles(v) { const W = 46, H = 50, A = new Art(W, H), g = H - 4; for (const [x, h, w] of v ? [[14, 30, 8], [31, 36, 9]] : [[10, 26, 8], [35, 28, 8], [22, 38, 10]]) { A.turned(x, g - h, g, () => w / 2, { ramp: T, base: 5 }); const t = oval(x, g - h, w / 2, 2.4); A.rim(t); A.fill(t, T, 2.4, (X, Y) => sin(hypot(X - x, (Y - g + h) * 2) * 2)); for (let k = 0; k < 5; k++) A.set(x - 2 + hh(k, x) * 4, g - 6 + hh(k, x, 1) * 5, 'bone', 5); }
  const y = g - 20; A.each(rect(6, y, 40, y + 7), (X, Y) => { if (A.has(X, Y)) A.set(X, Y, 'sand', (Y - y) % 3 === 2 ? 7.4 : 4.8 + (X % 3 === 0 ? 1 : 0)); }); A.moss(rect(0, 0, W - 1, H - 1), { h: 9, seed: v, amt: 0.6, ramp: 'pine' }); return A.frame(); }

// ============================================================ the quay ===
function barrels(v) { const W = [62, 28, 60][v], H = [58, 32, 44][v], A = new Art(W, H), g = H - 4;
  if (v === 0) { barrel(A, 20, g - 19, 9, 18, 1); barrel(A, 38, g - 17, 9, 18, 2); barrel(A, 11, g - 1, 9, 19, 3); barrel(A, 30, g, 10, 20, 4); barrel(A, 50, g - 1, 9, 19, 5); }
  if (v === 1) barrel(A, 14, g, 10, 21, 6);
  if (v === 2) { barrel(A, 14, g - 2, 10, 21, 7); const b = pg([[26, g - 15], [44, g - 17], [48, g - 8], [44, g], [26, g]]); A.planks(b, { level: true, w: 4, base: 5.4, seed: 3 }); A.rim(b); A.hole(oval(45, g - 8, 4, 8)); for (let k = 0; k < 7; k++) { const x = 40 + hh(k, 2) * 16, y = g - 2 + hh(k, 3) * 4; A.beam([x, y], [x + 6, y + 1 - hh(k, 5) * 2], 2.4, { ramp: 'slate', base: 3.6, rim: true }); } }
  return A.frame(); }
function coil() { const W = 40, H = 26, A = new Art(W, H), g = H - 4; for (let j = 0; j < 4; j++) { const y = g - 3 - j * 4, r = 15 - j * 0.8, o = oval(20, y, r, 5); A.rim(o); A.fill(o, 'sand', 5.2, (x, Y) => (abs((x + j) % 3) < 1 ? 1.2 : 0) + (Y > y + 2 ? 1 : 0) + (x - 20) * 0.03); } const h = oval(20, g - 16, 7, 2.4); A.rim(h); A.fill(h, 'ink', 1); sagRope(A, [33, g - 4], [38, g + 1], 1); return A.frame(); }
function anchor() { const W = 74, H = 72, A = new Art(W, H), g = H - 4, o = { ramp: 'iron', base: 4.8 }; A.beam([12, 14], [52, g - 8], 7, o); A.beam([4, 30], [28, 8], 6, { base: 5 }); const r = oval(8, 9, 6, 6); A.each(r, (x, y) => { if (hypot(x - 8, y - 9) > 3) A.set(x, y, 'iron', 4 + (x - 8 + y - 9) * 0.2); }); A.rim(r); A.fill(oval(8, 9, 2.6, 2.6), 'ink', 2);
  const P = [[28, g - 2], [36, g + 1], [46, g], [55, g - 6], [61, g - 15], [65, g - 26]]; for (let i = 1; i < P.length; i++) A.beam(P[i - 1], P[i], 7 - abs(i - 3) * 0.6, o); for (const q of [[[24, g - 10], [36, g], [27, g + 2]], [[60, g - 32], [71, g - 28], [64, g - 18]]]) { const f = pg(q); A.rim(f); A.fill(f, 'iron', 3.8); }
  for (let k = 0; k < 12; k++) { const x = 14 + k * 3, y = 14 + k * 3.4; if (hh(k, 4) > 0.4) A.stain(x, y, 6, k); } A.each(rect(0, 0, W - 1, H - 1), (x, y, i) => { if (A.r[i] === 'iron' && nz(x * 0.2, y * 0.2, 5) > 0.6) A.r[i] = 'earth'; }); return A.frame(); }
function dory(v) { const W = 96, H = 46, A = new Art(W, H), g = H - 4; const f = pg([[4, g - 22], [92, g - 25], [82, g - 1], [16, g]]); A.planks(f, { ramp: v ? 'slate' : 'wood', level: true, w: 6, base: v ? 5 : 5.8, seed: v + 3, len: 60, k: (x) => (x - 48) * 0.012 }); A.rim(f); const t = oval(48, g - 23, 44, 6); A.rim(t); A.fill(t, 'wood', 4.4); A.hole(oval(48, g - 22, 39, 4)); for (const x of [30, 58]) A.beam([x, g - 26], [x + 6, g - 18], 4, { base: 5 });
  if (v) A.part('robe', (B) => { const c = pg([[20, g - 24], [40, g - 31], [70, g - 28], [80, g - 20], [58, g - 16], [30, g - 17]]); B.rim(c); B.fill(c, 'cloth', 5, (x, y) => sin(x * 0.35 + y * 0.2) * 1.1); }); else { A.beam([14, g - 30], [74, g - 16], 2.4, { base: 5 }); const n = oval(66, g - 25, 12, 5); A.rim(n); A.each(n, (x, y) => A.set(x, y, 'sand', (x + y) % 4 === 0 || (x - y + 90) % 4 === 0 ? 4 : 7)); }
  return A.frame(); }
function fishrack() { const W = 88, H = 66, A = new Art(W, H), g = H - 4; for (const x of [8, 44, 80]) { A.beam([x - 5, g], [x + 1, 8], 3.4, { ramp: T, base: 3.4, seed: x }); A.beam([x + 5, g], [x - 1, 8], 3.4, { ramp: T, base: 3.8, seed: x + 1 }); } for (const y of [12, 31]) { A.beam([3, y], [85, y - 1], 3, { ramp: T, base: 2.8, seed: y }); for (let k = 0; k < 9; k++) { if (hh(k, y) < 0.18) continue; const x = 9 + k * 9; A.part('strand', (B) => { const L = 13 + round(hh(k, y, 2) * 3), f = (X, Y) => { const u = (Y - y - 2) / L; return u >= 0 && u <= 1 && abs(X - x) <= (u < 0.12 ? 2.6 - u * 14 : 1 + sin((u - 0.1) * 3) * 2); }; f.bb = [x - 4, y + 2, x + 4, y + 2 + L]; B.rim(f); B.each(f, (X, Y) => B.set(X, Y, 'slate', 3.6 + (X - x) * 0.6 + ((Y - y) % 3 ? 0 : 0.7))); }); } } return A.frame(); }
function lamp(lit = true) { const W = 46, H = 104, A = new Art(W, H), g = H - 4; A.beam([14, 8], [14, g], 6, { ramp: T, base: 3.2, seed: 3 }); A.beam([12, 14], [36, 11], 4, { ramp: T, base: 2.8 }); A.beam([15, 30], [28, 14], 2.6, { ramp: T, base: 3.8 }); for (const q of [[7, g], [21, g - 1]]) A.rock(q[0], q[1], 6, 4, { seed: q[0], base: 4.6 }); sagRope(A, [14, 44], [14, 56], 3);
  A.part('hang', (B) => { for (let y = 13; y < 18; y++) B.set(34, y, 'iron', 5); const r = pg([[27, 22], [34, 17], [41, 22]]); B.rim(r); B.fill(r, 'iron', 4.6); const c = rect(28, 23, 40, 37); B.rim(c); B.fill(c, lit ? 'gold' : 'ink', lit ? 1.4 : 1.6, (x, y) => (lit ? abs(x - 34) * 0.5 + abs(y - 31) * 0.22 : (x + y) % 9 === 0 ? 2 : 0)); for (const x of [28, 34, 40]) B.fill(rect(x, 23, x, 37), 'iron', 6); B.fill(rect(27, 38, 41, 39), 'iron', 5); }); return A.frame(); }
function tar(i) { const W = 72, H = 66, A = new Art(W, H), g = H - 4; for (const [a, b] of [[[14, 14], [22, g]], [[58, 14], [50, g]]]) A.beam(a, b, 3.4, { ramp: 'iron', base: 5.4 }); const m = oval(36, g - 4, 19, 6); A.fill(m, 'ink', 1); hearth(A, pg([[18, g], [20, g - 18], [52, g - 18], [54, g]]), { cx: 36, y: g, w: 18, h: 20, i });
  A.turned(36, 20, 46, (y) => 17 + sin((y - 20) / 26 * PI) * 4 - max(0, y - 38) * 0.9, { ramp: 'iron', base: 5.8 }); const t = oval(36, 20, 18, 5); A.rim(t); A.fill(t, 'iron', 4.4); A.fill(oval(36, 20, 15.5, 3.6), 'ink', 2, (x, y) => (hypot(x - 36 - sin(i * PI / 4) * 6, (y - 20) * 3) < 4 ? 3 : 0)); A.beam([44, 20], [60, 2], 2.4, { base: 5 }); for (const x of [30, 41]) for (let y = 23; y < 30 + (x & 3); y++) A.set(x, y, 'ink', 1); for (let k = 0; k < 6; k++) A.rock(12 + k * 10, g, 5, 3.4, { seed: k, base: 4.8 }); return A.frame(); }
function capstan(i) { const W = 96, H = 62, A = new Art(W, H), g = H - 4, cx = 48; const b = oval(cx, g - 4, 26, 8); A.rim(b); A.fill(b, 'wood', 5.6, (x) => (x % 7 === 0 ? 1.8 : 0)); const bar = (front) => { for (let k = 0; k < 6; k++) { const a = k * PI / 3 + i * PI / 12, s = sin(a); if ((s > 0) !== front) continue; A.beam([cx + cos(a) * 8, 24 + s * 3], [cx + cos(a) * 42, 24 + s * 13], 4, { base: 5, seed: k }); } }; bar(false);
  A.turned(cx, 18, g - 6, (y) => 11 + abs(y - 38) * 0.18, { ramp: 'wood', base: 5.4, k: (x) => (x % 5 === 0 ? 1 : 0) }); for (let j = 0; j < 4; j++) A.each(rect(cx - 13, 34 + j * 4, cx + 13, 36 + j * 4), (x, y) => { if (abs(x - cx) <= 13 - (y - 34 - j * 4 === 1 ? 0 : 1)) A.set(x, y, 'sand', 4.8 + (y - 34 - j * 4) * 0.8 + (x - cx) * 0.06); });
  const t = oval(cx, 18, 13, 5); A.rim(t); A.fill(t, 'wood', 4.2, (x, y) => sin(hypot(x - cx, (y - 18) * 2.4) * 1.1)); A.fill(oval(cx, 17, 4, 1.8), 'iron', 4); bar(true); return A.frame(); }
// A ship's figurehead set up on the quay: a carved woman whose hood holds nothing.
function figure() { const W = 58, H = 108, A = new Art(W, H), g = H - 4; A.beam([28, 60], [28, g], 9, { base: 6, seed: 2 }); for (const s of [-1, 1]) A.beam([28 + s * 17, g], [28 + s * 3, g - 20], 4, { base: 6 }); const b = pg([[18, 40], [23, 32], [35, 32], [40, 40], [42, 62], [37, 78], [28, 86], [19, 78], [14, 62]]); A.rim(b); A.each(b, (x, y) => A.set(x, y, 'shroud', 4 + sin((x - 28) * 0.7 + (y - 40) * 0.07) * 1.1 + (x - 24) * 0.08 + (y > 66 ? 0.8 : 0)));
  const h = pg([[20, 34], [19, 20], [24, 10], [32, 9], [38, 18], [38, 33], [33, 38], [25, 38]]); A.rim(h); A.fill(h, 'shroud', 3.6, (x, y) => (x - 26) * 0.13 + (y - 20) * 0.03); for (let q = 0; q < 5; q++) A.stain(20 + q * 4, 12, 8, q); const f = oval(29, 25, 5.4, 8); A.rim(f); A.fill(f, 'ink', 0); A.fill(rect(29, 22, 29, 28), 'holy', 5); // one faint upright line, no face
  for (const s of [-1, 1]) A.beam([28 + s * 12, 44], [28 + s * 3, 56], 5, { ramp: 'shroud', base: 4.4 + s * 0.6 }); A.beam([29, 48], [29, 62], 1.6, { ramp: 'gold', base: 5 }); for (let k = 0; k < 6; k++) A.stain(18 + k * 4, 44 + hh(k, 2) * 14, 12, k); return A.frame(); }
function cradle() { const W = 92, H = 70, A = new Art(W, H), g = H - 4; A.beam([6, g - 4], [86, g - 6], 7, { ramp: T, base: (5.6) - 2, seed: 1 }); for (let k = 0; k < 6; k++) { const x = 14 + k * 13; for (const s of [-1, 1]) { let p = [x, g - 6]; for (let i = 1; i <= 5; i++) { const t = i / 5, q = [x + s * (sin(t * PI * 0.55) * 7), g - 6 - t * (44 - abs(k - 2.5) * 4)]; A.beam(p, q, 3.4, { ramp: T, base: (s < 0 ? 5.2 : 6.2) - 2, seed: k }); p = q; } } } A.beam([10, 34], [82, 32], 3, { ramp: T, base: (5.4) - 2 }); return A.frame(); } // the ribs of a boat nobody finished

export default { port: {
  loft: () => [0, 1, 2].map(loft), crane: () => [crane()], customs: () => [customs()], deadhouse: () => [0, 1].map(deadhouse), ropewalk: () => [ropewalk()], hull: () => [hull()],
  masts: () => [0, 1, 2].map(masts), piles: () => [0, 1].map(piles), barrels: () => [0, 1, 2].map(barrels), coil: () => [coil()], anchor: () => [anchor()], dory: () => [0, 1].map(dory), fishrack: () => [fishrack()],
  lamp: () => [lamp()], lampout: () => [lamp(false)], tar: () => Array.from({ length: N }, (_, i) => tar(i)), capstan: () => [0, 1, 2, 3].map(capstan), figure: () => [figure()], cradle: () => [cradle()],
} };
