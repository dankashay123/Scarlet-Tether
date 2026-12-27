// Gore (sheet 'gore'): gibs by material, floor stains and burst animations for the eleven deaths in index.html
// (GORE_KINDS). Round 193: drawn on the fine 1 px grid. Gibs are small inked pieces (kit.mjs), redrawn at four
// quarter turns so the light stays top-left as they tumble. Stains come from a field of drops with a torn edge:
// a flat dark body, clots, a wet broken light along the top-left rim, and spatter thrown outward as tapering drops.
import { Fig, chain, ell, poly, ring, mat, bands, C, sin, cos, PI } from './kit.mjs';
import { tone } from '../ink.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const frame = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1), ax: w >> 1, ay: h >> 1 });
const put = (f, x, y, name) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < f.w && y < f.h && IDX[name] !== undefined) f.px[y * f.w + x] = IDX[name]; };
const sh = (ramp, s) => FINE[ramp][clamp(Math.round(s), 0, 8)];
const turn90 = (f) => { const n = frame(f.h, f.w); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) n.px[x * n.w + (f.h - 1 - y)] = f.px[y * f.w + x]; return n; };
// Smooth noise, for torn edges.
const noise = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, k = (t) => t * t * (3 - 2 * t), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return a + (b - a) * k(u) + (c - a) * k(v) + (a - b - c + d) * k(u) * k(v); };

// ------------------------------------------------------------------ gibs ---
const MEAT = mat('blood', 2, 4, 5, 7, 8, { bright: true }), MEATD = mat('blood', 3, 4, 6, 7), FAT = mat('sand', 1, 2, 4, 6), GUT = tone('skin', 'skin2', 'skin2h', 'skin3', 'skin3h', 'blood4'), HIDE = C.skin, VOID = mat('ink', 1, 0, 0, 0, 0);
// Each takes g: { p: polygon, c: chain, e: ellipse, d: dot, l: fold } in its own turned frame, centred on 0, 0.
const GIBS = {
  flesh: [
    // a torn lump, a vessel hanging from it
    (g) => { g.c([[2, 3, 1.2], [5, 6, 0.9], [7, 5, 0.6]], MEATD); g.p([[-6, -2], [-3, -6], [2, -5], [6, -2], [5, 3], [1, 6], [-4, 5], [-7, 2]], MEAT, { smooth: 1 }); g.p([[-4, -3], [0, -4], [1, -1], [-3, 0]], FAT, { cast: 0 }); g.l([[-1, 2], [3, 1]], 2); g.d(-3, -4, 'blood0'); },
    // a slab of ribs
    (g) => { g.p([[-7, -4], [6, -5], [7, 4], [-5, 6]], MEATD); for (const x of [-4, 0, 4]) g.c([[x - 0.6, -7, 0.9], [x + 0.8, 0, 1], [x - 0.4, 5.4, 0.9]], C.bone, { cast: 1 }); },
    // a hand and what is left of the wrist
    (g) => { g.c([[-7, 1, 1], [-3, 0.4, 1]], C.bone); g.c([[-4, 0.4, 2.4], [1, 0, 2.6]], HIDE); for (const [x, y] of [[7, -3], [8, -0.4], [7, 2.2]]) g.c([[2, y * 0.5, 1.2], [x, y, 0.8]], HIDE, { cast: 0 }); g.c([[1, 2, 1.1], [3, 5, 0.8]], HIDE, { cast: 0 }); g.d(-5, -1, 'blood2'); g.d(-5, 0, 'blood1'); g.d(-5, 2, 'blood3'); },
    // a loop of gut
    (g) => { g.c([[-6, 4, 1.8], [-6, -2, 2], [-1, -5, 2], [3, -2, 2], [0, 2, 1.9], [4, 5, 1.7], [7, 2, 1]], GUT, { tex: bands(3, 0.7) }); g.d(-6, -3, 'skin1'); g.d(0, -6, 'skin1'); },
    // a rag, soaked
    (g) => { g.p([[-6, -5], [1, -6], [6, -2], [4, 1], [7, 5], [1, 4], [-2, 7], [-4, 2], [-7, 1]], C.brownD, { bev: 2 }); g.p([[-1, -2], [3, -1], [3, 4], [0, 3]], MEATD, { cast: 0, line: false }); g.l([[-3, -4], [-1, 3]], 1); },
    // a long sinew, frayed at both ends, a splinter of bone through it
    (g) => { g.c([[-8, 4, 0.7], [-4, 1, 1.6], [0, -1, 2.2], [4, -1, 1.5], [8, -5, 0.6]], MEAT); g.c([[-7, 6, 0.5], [-3, 2, 0.8]], MEATD, { cast: 0 }); g.c([[4, 0, 0.8], [8, 2, 0.5]], MEATD, { cast: 0 }); g.c([[1, 5, 0.5], [3, -6, 0.8]], C.bone); g.l([[-3, 1], [1, -1], [4, -2]], 2); },
  ],
  bone: [
    // the shell of a skull, nothing in it but the last of the light
    (g) => { g.p([[-7, 1], [-7, -3], [-3, -7], [2, -7], [6, -4], [7, 0], [4, 1], [3, -1], [1, 2], [-1, 0], [-2, 3], [-4, 6], [-6, 5]], C.bone, { bev: 3 }); g.p([[3, -1], [1, 2], [-1, 0], [-2, 3], [1, 4], [5, 2]], C.brownD, { flat: true, cast: 0 }); g.l([[-1, -7], [0, -4], [-2, -2]], 3); },
    (g) => { g.c([[-6, -1, 1.3], [6, 1, 1.3]], C.bone); for (const [x, y] of [[-7, -3], [-8, 0.4], [7, -0.6], [6.6, 2.8]]) g.e([x, y], 1.8, 1.7, C.bone, { cast: 0 }); },
    (g) => { g.c([[-6, 5, 0.9], [-5, -1, 1.2], [0, -5, 1.3], [5, -4, 1.1], [7, -1, 0.7]], C.bone); },
    (g) => { g.c([[-7, 0, 1], [7, 0, 1]], C.boneD); g.c([[0, -7, 0.9], [0, 0, 1.2]], C.boneD); g.p([[-4, -1], [-1, -3], [3, -2], [4, 2], [1, 5], [-3, 4]], C.bone, { bev: 1.6 }); g.l([[-2, 1], [2, 1]], 4); g.l([[-1, 3], [2, 3]], 3); },
    // a pelvis half
    (g) => { g.p([[-7, -5], [-2, -7], [2, -3], [7, -4], [6, 0], [3, 0], [4, 5], [0, 6], [-1, 2], [-6, 1]], C.bone, { bev: 2 }); g.l([[-5, -3], [-2, -4], [0, -2]], 3); g.l([[2, 1], [2, 4]], 3); },
    (g) => { g.p([[-4, 3], [-1, -3], [4, -5], [2, 1], [-1, 4]], C.bone); g.d(-3, 3, 'blood2'); },
  ],
  bile: [
    (g) => { g.p([[-6, -2], [-2, -6], [3, -5], [6, 0], [3, 5], [-3, 5], [-7, 2]], C.moss, { smooth: 1 }); g.e([-2, -2], 1.8, 1.6, C.flame, { cast: 0 }); g.e([3, 2], 1.3, 1.2, C.flame, { cast: 0 }); },
    (g) => { g.c([[-6, 3, 1.8], [-3, -3, 2], [2, -2, 2.1], [6, 2, 1.4]], C.rot, { tex: bands(3, 0.6) }); g.d(-3, -4, 'flame1'); },
    (g) => { g.p([[-4, -2], [0, -4], [4, -1], [2, 4], [-3, 3]], C.mossD, { smooth: 1 }); g.d(-1, -2, 'moss0'); },
  ],
  iron: [
    // a helm rolling, empty
    (g) => { g.p([[-9, 3], [-7, -1], [-1, -3], [4, -2], [9, -5], [8, 0], [4, 3], [-2, 2], [-6, 6]], C.iron, { bev: 2 }); g.d(-6, 2, 'iron6'); g.d(1, 0, 'iron6'); g.d(6, -2, 'iron6'); }, // round 236: a bent strap (a round visor with a slot in it read as an eye)
    (g) => { g.p([[-8, 4], [-3, -2], [9, -5], [3, 1], [0, 2], [-2, 5]], C.steel, { bev: 1.8 }); g.l([[-5, 3], [6, -3]], 'iron0'); g.p([[-8, 4], [-5, 0.6], [-3, 1.8], [-5, 5]], MEATD, { cast: 0, line: false }); }, // a broken blade
    (g) => { for (let i = 0; i < 4; i++) g.F.piece(ring(g.T(-6 + i * 4, i % 2 ? 1 : -1), i % 2 ? 2.6 : 1.8, i % 2 ? 1.8 : 2.6, 1), i % 2 ? C.iron : C.ironD, { cast: 0 }); },
  ],
};
function gib(draw, r) {
  const F = new Fig(20, 20), a = r * PI / 2 + 0.16, c = cos(a), n = sin(a), T = (x, y) => [10 + x * c - y * n, 10 + x * n + y * c]; F.light = false;
  draw({ F, T, p: (q, M, o = {}) => F.piece(poly(q.map(([x, y]) => T(x, y)), { smooth: !!o.smooth, r: 0.4 }), M, { ...o, smooth: undefined }), c: (q, M, o) => F.piece(chain(q.map(([x, y, w]) => [...T(x, y), w])), M, o), e: ([x, y], u, v, M, o) => F.piece(ell(T(x, y), u, v, a), M, o), d: (x, y, k) => F.dot(...T(x, y), k), l: (q, k) => F.fold(q.map(([x, y]) => T(x, y)), k) });
  return F.frame(10, 10);
}
const gibs = (m) => GIBS[m].flatMap((d) => [0, 1, 2, 3].map((r) => gib(d, r)));

// ----------------------------------------------------------------- stains ---
// drops: [x, y, r] or [x, y, r, angle, length] (a thrown drop: round at the far end, its tail pointing home).
function field(drops, x, y) {
  let m = -9;
  for (const [bx, by, r, a, l] of drops) {
    let dx = x - bx, dy = (y - by) * 1.0, d;
    if (l) { const c = cos(a), n = sin(a), u = dx * c + dy * n, v = -dx * n + dy * c, t = clamp(-u / l, 0, 1), w = r * (1 - t * 0.85); d = w - Math.hypot(u + t * l, v); } else d = r - Math.hypot(dx, dy * 1.5);
    m = Math.max(m, d) + (d > -1.6 && m > -1.6 ? Math.max(0, 0.5 - Math.abs(d - m) * 0.25) : 0);
  }
  return m;
}
function stain(w, h, drops, { ramp = 'blood', core = 7, rim = 4, glint = true, dry = false, seed = 0, torn = 1.5 } = {}) {
  const f = frame(w, h), F = (x, y) => field(drops, x, y) + (noise(x * 0.42, y * 0.6, seed) - 0.5) * torn;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = F(x + 0.5, y + 0.5); if (v < 0) continue;
    const up = F(x - 0.4, y - 0.6) < 0, dn = F(x + 1.5, y + 1.7) < 0, n = noise(x * 0.3, y * 0.44, seed + 9);
    let s = core - (n > 0.62 && v > 1.2 ? 1 : 0) + (n < 0.24 && v > 2 ? 1 : 0);
    if (dn && v < 2) s = core + 2; else if (up && !dry) s = n > 0.45 ? rim : core - 1;
    put(f, x, y, sh(ramp, s));
  }
  // Wet light: short broken strokes inside the lit edge of the larger drops.
  if (glint && !dry) for (const [bx, by, r, , l] of drops) if (!l && r > 3) { const k = Math.round(r * 0.6); for (let i = 0; i < k; i++) if (hash(i, Math.round(bx), seed) > 0.25) put(f, bx - r * 0.45 + i, by - r * 0.36 + (i > k * 0.6 ? -1 : 0), sh(ramp, i === 1 ? 0 : 1)); }
  return f;
}
// Thrown spatter: n drops round (cx, cy), R away, long ones trailing.
const spat = (cx, cy, n, R, seed, k = 0.62, big = 1.6) => Array.from({ length: n }, (_, i) => { const a = (i + hash(i, seed, 1) * 0.9) / n * PI * 2, d = R * (0.7 + hash(i, seed, 2) * 0.6), r = 0.7 + hash(i, seed, 3) * big, x = cx + cos(a) * d, y = cy + sin(a) * d * k; return hash(i, seed, 4) > 0.45 ? [x, y, r * 0.8, Math.atan2(sin(a) * k, cos(a)), 2 + hash(i, seed, 5) * 5] : [x, y, r * 0.8]; });
const splat = (v, ramp = 'blood', o = {}) => { const R = 5.4 + hash(v, 1) * 3; return stain(48, 32, [[24, 16, R], [24 + (hash(v, 2) - 0.5) * 10, 16 + (hash(v, 3) - 0.5) * 4, R * 0.8], [24 + (hash(v, 6) - 0.5) * 14, 16 + (hash(v, 7) - 0.5) * 6, R * 0.55], ...spat(24, 16, 9 + v % 4, R + 6, v + 11), ...spat(24, 16, 7, R + 11, v + 31, 0.6, 0.6)], { ramp, seed: v, ...o }); };
// A streak thrown to the right: a dragged smear, fingers at its end, drops flung past it.
const streak = (v, ramp = 'blood') => { const q = [[9, 13, 4.6]]; for (let i = 0; i < 5; i++) { const y = 13 + (i - 2) * 2.1 + (hash(i, v) - 0.5) * 2, l = 14 + hash(i, v, 2) * 18; q.push([10 + l, y + (hash(i, v, 5) - 0.5) * 2, 1.7 + hash(i, v, 3), 0.03 * (i - 2), l]); } for (let i = 0; i < 8; i++) q.push([36 + hash(i, v, 6) * 22, 13 + (hash(i, v, 7) - 0.5) * 15, 0.6 + hash(i, v, 8) * 0.8, 0, 1 + hash(i, v, 9) * 5]); return stain(64, 27, q, { ramp, seed: v + 5, torn: 1 }); };
// A body burst flat: spokes thrown out all round a pool.
const radial = (v, ramp = 'blood') => { const cx = 42, cy = 28, q = [[cx, cy, 9], [cx + 4, cy + 1, 7], [cx - 5, cy - 1, 6]], n = 15 + v % 3; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + hash(i, v) * 0.36, L = 14 + hash(i, v, 2) * 18, x = cos(a) * L, y = sin(a) * L * 0.64; q.push([cx + x, cy + y, 1 + hash(i, v, 3) * 1.3, Math.atan2(y, x), L * 0.75]); if (i % 2) q.push([cx + x * 1.22, cy + y * 1.22, 0.9, Math.atan2(y, x), 2]); } return stain(84, 56, q, { ramp, seed: v + 40 }); };
// A pool spreading under a body, in six sizes; a dark skin forms on it.
const pool = (i) => { const k = (i + 1) / 6; return stain(56, 30, [[28, 15, 4 + 9 * k], [28 - 12 * k, 14, 2 + 6 * k], [28 + 13 * k, 16, 2 + 5.4 * k], [30, 11 - k * 2, 2 + 4 * k], ...(k > 0.4 ? [[28 - 20 * k, 17, 1.4 + k], [28 + 21 * k, 12, 1 + k]] : [])], { core: 6, rim: 4, seed: 3, torn: 1.8 }); };
function scorch(v) { const f = stain(48, 32, [[24, 16, 8], [17, 15, 5], [31, 17, 5.4], ...spat(24, 16, 12, 14, v + 50)], { ramp: 'ink', core: 4, rim: 5, dry: true, glint: false, seed: v, torn: 2.6 }); for (let i = 0; i < 12; i++) { const x = Math.round(12 + hash(i, v, 7) * 24), y = Math.round(9 + hash(i, v, 8) * 14); if (f.px[y * f.w + x] >= 0) { put(f, x, y, i % 3 ? 'ember3' : 'ember1'); if (i % 2) put(f, x + 1, y, 'ember4'); } } return f; }
const dust = (v) => stain(48, 32, [[24, 16, 6], [19, 17, 4], ...spat(24, 16, 15, 12, v + 70)], { ramp: 'bone', core: 4, rim: 2, dry: true, glint: false, seed: v, torn: 3 });

// ------------------------------------------------------------ bursts ---
// Wet stuff in the air: ropes and drops from a field, lit from the top-left, a dark line round it.
function wet(w, h, drops, ramp, { lo = 1, hi = 7, seed = 0 } = {}) {
  const f = frame(w, h), F = (x, y) => field(drops, x, y) + (noise(x * 0.5, y * 0.5, seed) - 0.5) * 0.9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = F(x + 0.5, y + 0.5);
    if (v < 0) { if (v > -1.7 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => F(x + 0.5 + a, y + 0.5 + b) >= 0)) put(f, x, y, sh(ramp, 8)); continue; }
    const g = F(x + 1.5, y + 1.5) - F(x - 0.5, y - 0.5); // + : the light side
    put(f, x, y, sh(ramp, clamp(g > 1.1 ? lo : g > 0.3 ? lo + 1.6 : g > -0.7 ? lo + 3 : hi - 1, 0, hi)));
  }
  return f;
}
function burst(i, ramp, { n = 22, seed = 0, R = 27, lo = 1 } = {}) {
  const cx = 32, cy = 28, k = (i + 1) / 6, q = [];
  if (i < 3) q.push([cx, cy, 6.4 - i * 1.7], [cx - 5 - i, cy - 3, 4.6 - i * 1.3], [cx + 5 + i, cy + 2, 4 - i * 1.1], [cx + 1, cy - 6 - i * 2, 3 - i * 0.8]);
  // Ropes and drops of every size, thrown unevenly: a few big and slow, many small and far.
  for (let j = 0; j < n; j++) {
    const a = (j + hash(j, seed) * 2.6) / n * PI * 2, z = hash(j, seed, 3) ** 3, far = 0.45 + hash(j, seed, 2) * 0.8 - z * 0.25, d = (4 + R * k) * far, r = (1.5 + z * 3.6) * (1.12 - k * 0.72); if (r < 0.55) continue;
    const fall = i > 2 ? (i - 2) ** 2 * (0.7 + z * 1.4) : 0, x = cos(a) * d, y = sin(a) * d * 0.8 + fall; q.push([cx + x, cy + y, r, Math.atan2(y, x), i < 4 ? d * (0.85 - k * 0.6) : 1.6 + z * 3]);
    if (i > 1 && j % 2) q.push([cx + x * 1.24, cy + y * 1.24 - 1, 0.7]);
  }
  return wet(64, 58, q, ramp, { seed: seed + i, lo });
}
// Ectoplasm: a pale core that lifts and frays into wisps. Two lights look back out of it before it goes.
function ecto(i) { const cx = 32, cy = 36, k = i / 5, q = [[cx, cy - k * 9, 9 - k * 6]]; for (let j = 0; j < 9; j++) { const a = j * 0.7 + 0.3, d = (5 + k * 17) * (0.4 + hash(j, 9) * 0.8); q.push([cx + cos(a) * d, cy + sin(a) * d * 0.45 - k * (12 + j % 3 * 6), (3.4 - k * 2.4) * (0.6 + hash(j, 10) * 0.8), -PI / 2 - cos(a) * 0.7, 4 + k * 9 * hash(j, 11)]); } const f = wet(64, 58, q, 'violet', { lo: 0, hi: 6, seed: i }); if (i < 4) for (const d of [-3, 2]) for (let y = 0; y < 3; y++) put(f, cx + d, cy - k * 9 - 2 + y, 'violet8'); return f; }
function dustBurst(i) { const cx = 32, cy = 30, k = (i + 1) / 5, q = i < 4 ? [[cx, cy - 2, 8 - k * 5]] : []; for (let j = 0; j < 11; j++) { const a = j * 0.571 + 0.2, d = (6 + k * 18) * (0.55 + hash(j, 8) * 0.7); q.push([cx + cos(a) * d, cy + sin(a) * d * 0.5 - k * 5, (5.4 - k * 3.8) * (0.4 + hash(j, 4) * 0.9)]); } const f = wet(64, 48, q, 'stone', { lo: 1, hi: 6, seed: i + 60 }); for (let j = 0; j < 14; j++) { const x = cx + cos(j * 0.9) * (6 + k * 24 * hash(j, 5)), y = cy + sin(j * 0.9) * (4 + k * 14 * hash(j, 6)) - 2; put(f, x, y, j % 2 ? 'bone1' : 'bone3'); if (j % 3 === 0) put(f, x + 1, y, 'bone2'); } return f; }
function ash(i) { const cx = 26, cy = 36, k = i / 4, q = [[cx, cy, 7 - k * 3.6]]; for (let j = 0; j < 13; j++) { const a = j * 0.52, d = 4 + k * 15; q.push([cx + cos(a) * d * 0.85, cy - Math.abs(sin(a)) * d * 0.45 - k * (8 + j % 4 * 5), 3.6 - k * 2.7]); } const f = wet(52, 48, q, 'ink', { lo: 3, hi: 7, seed: i + 80 }); for (let j = 0; j < 16; j++) put(f, cx + (hash(j, i, 3) - 0.5) * (12 + k * 26), cy - hash(j, i, 4) * (8 + k * 26), j % 3 ? 'ember2' : 'gold1'); return f; }

const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export default {
  gore: {
    g_flesh: () => gibs('flesh'), g_bone: () => gibs('bone'), g_bile: () => gibs('bile'), g_iron: () => gibs('iron'),
    s_blood: () => many(8, (v) => splat(v)), s_streak: () => many(4, (v) => streak(v)), s_streakv: () => many(4, (v) => turn90(streak(v))),
    s_radial: () => many(3, (v) => radial(v)), s_pool: () => many(6, pool),
    s_bile: () => many(4, (v) => splat(v + 20, 'moss', { core: 5, rim: 2 })), s_ecto: () => many(4, (v) => splat(v + 40, 'violet', { core: 5, rim: 1 })),
    s_rust: () => many(3, (v) => splat(v + 100, 'brick', { core: 6, rim: 4 })), s_iron: () => many(3, (v) => splat(v + 120, 'iron', { core: 5, rim: 2, dry: true, glint: false })), // the Bellwright's rust, the Lady of Nails' filings
    s_wax: () => many(3, (v) => splat(v + 60, 'bone', { core: 3, rim: 1 })), s_gold: () => many(3, (v) => splat(v + 80, 'gold', { core: 5, rim: 2 })), // Candlemass's wax, the Cardinal's ichor
    s_scorch: () => many(3, scorch), s_dust: () => many(3, dust),
    b_blood: () => many(6, (i) => burst(i, 'blood', { seed: 1, lo: 2.6 })), b_bile: () => many(6, (i) => burst(i, 'moss', { seed: 7, n: 18 })),
    b_ecto: () => many(6, ecto), b_dust: () => many(5, dustBurst), b_ash: () => many(5, ash),
  },
};
