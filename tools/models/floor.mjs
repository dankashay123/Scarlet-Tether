// Floors in the Otherworld Legends manner: large, calm flagstones in mixed
// sizes. Each slab has a flat body with soft mottling, a lit top-left bevel,
// a shaded bottom-right bevel and a dark gap on its right and bottom edges.
// Sizes are in 16 px tiles; the game packs them at bake time.
import { noise3 } from '../sdf.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const fbm = (x, y, s = 0) => noise3(x, y, s) * 0.65 + noise3(x * 2.3, y * 2.3, s + 11) * 0.35;

// Per theme: ramp and the body step (0 light .. 8 dark).
export const FLOOR_THEMES = {
  crypt: { ramp: 'stone', body: 4.4 },
  chapel: { ramp: 'flag', body: 4.2 },
  ossuary: { ramp: 'sand', body: 4.4 },
  flooded: { ramp: 'slate', body: 2.6 },
  corridor: { ramp: 'stone', body: 5 },
  street: { ramp: 'stone', body: 4.8 },
};
export const SLAB_SIZES = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [2, 3], [3, 3]];

function slab(theme, tw, th, v) {
  const { ramp, body } = FLOOR_THEMES[theme];
  const w = tw * 16, h = th * 16, seed = v * 31 + tw * 7 + th * 3 + theme.length * 101;
  const px = new Int16Array(w * h).fill(-1);
  const R = FINE[ramp];
  const set = (x, y, s) => { if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = IDX[R[clamp(Math.round(s), 0, 8)]]; };
  // The stone spans 0..w-2 x 0..h-2; the last row and column are the gap.
  const sw = w - 1, sh = h - 1;
  const tone = (hash(seed, 1) - 0.5) * 0.7;
  // Chipped corners.
  const chips = [[0, 0], [sw - 1, 0], [0, sh - 1], [sw - 1, sh - 1]].map(([cx, cy], i) => hash(seed, i, 5) < 0.35 ? [cx, cy, 1.5 + hash(seed, i, 6) * 2] : null).filter(Boolean);
  // One crack on some slabs: a jagged polyline from an edge inward.
  const cracks = [];
  if (hash(seed, 9) < 0.3 && w * h >= 512) {
    let x = hash(seed, 10) < 0.5 ? 1 : 3 + hash(seed, 11) * (sw - 6), y = x === 1 ? 3 + hash(seed, 12) * (sh - 6) : 1;
    const ang = x === 1 ? (hash(seed, 13) - 0.5) * 1.2 : Math.PI / 2 + (hash(seed, 13) - 0.5) * 1.2;
    const n = 3 + Math.floor(hash(seed, 14) * 3);
    const pts = [[x, y]];
    for (let i = 0; i < n; i++) { const a = ang + (hash(seed, 20 + i) - 0.5) * 1.4, L = 3 + hash(seed, 30 + i) * 4; x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]); }
    cracks.push(pts);
  }
  const crackD = (x, y) => { let d = 9; for (const pts of cracks) for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const L = (bx - ax) ** 2 + (by - ay) ** 2 || 1; const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L, 0, 1); d = Math.min(d, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t)); } return d; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (x >= sw || y >= sh) { set(x, y, 8); continue; }
    let chipped = false;
    for (const [cx, cy, r] of chips) if (Math.hypot(x - cx, y - cy) < r) chipped = true;
    if (chipped) { set(x, y, 8); continue; }
    // Bevels: lit top and left, shaded bottom and right.
    if (y === 0 || x === 0) { set(x, y, body - 1.6 + (x === 0 && y > 0 ? 0.4 : 0)); continue; }
    if (y === sh - 1 || x === sw - 1) { set(x, y, body + 1.6); continue; }
    // Body: broad mottling in two or three tones, never per-pixel noise.
    const m = fbm(x * 0.05 + seed, y * 0.06, seed * 0.1);
    let s = body + tone + (m > 0.56 ? -0.7 : m < 0.4 ? 0.5 : 0);
    const cd = crackD(x, y);
    const cu = crackD(x, y - 1); if (cd < 0.62) s = body + 3; else if (cu < 0.62) s = body - 1.2; // round 192: a clean line with a lit lower lip
    set(x, y, s);
  }
  // A few pits and flecks.
  const n = Math.floor(w * h / 420);
  for (let i = 0; i < n; i++) {
    const x = 2 + Math.floor(hash(seed, 40 + i) * (sw - 4)), y = 2 + Math.floor(hash(seed, 60 + i) * (sh - 4));
    set(x, y, body + 1.7); if (hash(seed, 80 + i) < 0.5) set(x - 1, y - 1, body - 0.9);
  }
  return { w, h, px };
}

const anims = {};
for (const theme of Object.keys(FLOOR_THEMES)) for (const [tw, th] of SLAB_SIZES) anims[`${theme}${tw}${th}`] = () => [0, 1, 2].map((v) => slab(theme, tw, th, v));

// Still, clear sea-green water: a flat body, short ripple glints and a rare sparkle.
function water(v) {
  const w = 16, h = 16, px = new Int16Array(w * h).fill(-1), R = FINE.sea;
  const set = (x, y, st) => { px[y * w + x] = IDX[R[st]]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) set(x, y, (y + v * 3) % 8 < 4 ? 5 : 6);
  for (let i = 0; i < 3; i++) {
    const y = (2 + i * 5 + v * 2) % 15, x0 = Math.floor(hash(v, i, 3) * 10), L = 2 + Math.floor(hash(v, i, 4) * 4);
    for (let x = x0; x < Math.min(16, x0 + L); x++) set(x, y, 3);
    if (x0 + L < 15) set(x0 + L, y, 4);
  }
  if (v === 2) set(11, 6, 1);
  return { w, h, px };
}
anims.water = () => [0, 1, 2, 3].map(water);

// Round 224: paving laid in a pattern, one sort for each use of a room (`STONE` in index.html): p_sett small setts in rows
// (stores, cells, the Gaol), p_check big polished lozenges (halls), p_board floorboards (where people lived and read),
// p_brick bricks laid herringbone (kitchens, cisterns). 128 x 64 px (8 x 4 tiles), without a seam either way.
const PW = 128, PH = 64, wrap = (a, n) => ((a % n) + n) % n;
function paving(fn) { const px = new Int16Array(PW * PH).fill(-1); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const [r, s] = fn(x, y); px[y * PW + x] = IDX[FINE[r][clamp(Math.round(s), 0, 8)]]; } return { w: PW, h: PH, px }; }
const sett = () => paving((x, y) => { // rows of stones 8 deep, their joints never in line
  const j = Math.floor(y / 8), q = y % 8, cuts = []; let c = Math.floor(hash(j, 1, 71) * 9); const first = c; for (let k = 0; c < first + PW; k++) { cuts.push(c); c += 8 + Math.floor(hash(j, k, 72) * 6); } if (first + PW - cuts[cuts.length - 1] < 6) cuts.pop();
  const X = x < first ? x + PW : x; let k = 0; while (k + 1 < cuts.length && cuts[k + 1] <= X) k++; const u = X - cuts[k], U = (k + 1 < cuts.length ? cuts[k + 1] : first + PW) - 1 - X, t = (hash(j, k, 73) - 0.5) * 1.3;
  if (q === 7 || U === 0) return ['stone', 7.6]; if ((u === 0 || U === 1) && (q === 0 || q === 6)) return ['stone', 7]; if (q === 0) return ['stone', 3.9 + t * 0.5]; if (u === 0) return ['stone', 4.2 + t * 0.5]; if (q === 6 || U === 1) return ['stone', 5.9 + t * 0.5]; return ['stone', 4.9 + t + (hash(x >> 1, y >> 1, 74) > 0.94 ? 0.9 : 0)]; });
const check = () => paving((x, y) => { // lozenges 32 across, light and dark by turns, a small dark key stone where four meet
  const a = Math.floor((x + y) / 32), b = Math.floor((x - y + 64) / 32), u = wrap(x + y, 32), v = wrap(x - y, 32), dark = wrap(a + b, 2) === 1, A = wrap(a - b, 8), B = wrap(a + b, 4), t = (hash(A, B, 81) - 0.5) * 0.6, kx = wrap(x, 32), ky = wrap(y, 32), key = Math.min(kx, 32 - kx) + Math.min(ky, 32 - ky), key2 = Math.abs(kx - 16) + Math.abs(ky - 16);
  if (Math.min(key, key2) < 4) return ['slate', Math.min(key, key2) === 3 ? 7.6 : 5.6]; if (u === 0 || v === 0) return ['stone', 7.6]; const base = dark ? 5 : 4.8, lit = u === 1 || v === 31, low = u === 31 || v === 1;
  const vein = Math.abs(Math.sin((x * 0.19 + y * 0.31 + A) + Math.sin(y * 0.21 + B) * 1.3)) < 0.05 ? 0.8 : 0; return [dark ? 'stone' : 'flag', base + t + (lit ? -0.9 : low ? 0.9 : 0) + vein]; });
const board = () => paving((x, y) => {
  const b = Math.floor(y / 8), q = y % 8, off = Math.floor(hash(b, 3, 91) * PW), X = (x + off) % PW, L = [0, 44 + Math.floor(hash(b, 4, 91) * 14), 86 + Math.floor(hash(b, 5, 91) * 12), PW], n = X < L[1] ? 0 : X < L[2] ? 1 : 2, u = X - L[n], U = L[n + 1] - 1 - X, t = (hash(b, n, 92) - 0.5) * 1.1;
  if (q === 7) return ['wood', 8]; if (U === 0) return ['wood', 7.8]; if ((q === 2 || q === 5) && (u === 2 || U === 3)) return ['ink', 3]; const kx = 12 + hash(b, n, 93) * 24, kn = hash(b, n, 94) > 0.72 && Math.abs(u - kx) < 2.2 && q > 1 && q < 5;
  return ['wood', 5.9 + t + (q === 0 ? -0.9 : q === 6 ? 0.6 : 0) + (kn ? 1.4 : 0) + (hash(Math.floor((x + b * 5) / 11), y, 95) > 0.78 ? 0.6 : 0)]; });
const brick = () => paving((x, y) => { // herringbone: bricks 16 x 8, by turns level and upright
  const c = x >> 3, r = y >> 3, k = wrap(c - r, 4), X = x & 7, Y = y & 7; let u, v, W, H, id; if (k < 2) { u = X + k * 8; v = Y; W = 16; H = 8; id = hash(wrap(c - k, 16), r, 101); } else { u = X; v = Y + (k === 3 ? 0 : 8); W = 8; H = 16; id = hash(c, wrap(k === 3 ? r : r - 1, 8), 102); }
  const t = (id - 0.5) * 1.5, ramp = id > 0.9 ? 'stone' : 'earth', b = ramp === 'stone' ? 5 : 5.1; if (u === W - 1 || v === H - 1) return ['earth', 7.6]; return [ramp, b + t + (u === 0 || v === 0 ? -0.9 : u === W - 2 || v === H - 2 ? 0.7 : 0) + (hash(x >> 1, y >> 1, 103) > 0.95 ? 0.8 : 0)]; });
Object.assign(anims, { p_sett: () => [sett()], p_check: () => [check()], p_board: () => [board()], p_brick: () => [brick()] });
// A grave under the floor: a long slab level with the paving, worn by the feet: a border, a nail between two boughs, lines nobody
// can read any more. 1 is cracked across, 2 has a shape under a sheet cut into it. And straw thrown down, a gutter's grate.
function ledger(v) { const w = 30, h = 50, px = new Int16Array(w * h).fill(-1), R = FINE.stone, set = (x, y, s) => { if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = IDX[R[clamp(Math.round(s), 0, 8)]]; }, cut = (x, y) => { x = Math.round(x); y = Math.round(y); set(x, y, 6.8); set(x + 1, y + 1, 3); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y), m = fbm(x * 0.09 + v * 7, y * 0.08, v + 3); set(x, y, e === 0 ? 7.6 : x === 1 || y === 1 ? 2.6 : x === w - 2 || y === h - 2 ? 6 : 4.2 + (m > 0.56 ? -0.7 : m < 0.4 ? 0.6 : 0)); }
  for (let x = 4; x < w - 4; x++) { cut(x, 4); cut(x, h - 6); } for (let y = 4; y < h - 5; y++) { cut(4, y); cut(w - 6, y); }
  if (v !== 2) { for (let y = 9; y < 21; y++) cut(14, y); for (const x of [11, 12, 13, 15, 16, 17]) cut(x, 9); for (const s of [-1, 1]) for (let q = 0; q < 6; q++) { cut(14 + s * (8 - q * 0.6), 12 + q); } for (let y = 25; y < 41; y += 4) for (let x = 8; x < 21; x++) if (hash(x >> 1, y, v + 4) > 0.3) set(x, y, 6.6); }
  else { for (let t = 0; t <= 1; t += 0.02) { const y = 9 + t * 32, b = t < 0.2 ? Math.sin(t / 0.2 * 1.57) * 4 : t < 0.4 ? 4 + (t - 0.2) * 15 : 7 - (t - 0.4) * 6; cut(14 - b, y); cut(14 + b, y); } for (let y = 20; y < 40; y += 5) for (let x = 10; x < 19; x++) cut(x, y + Math.abs(x - 14) * 0.4); }
  if (v === 1) { let y = 27; for (let x = 1; x < w - 1; x++) { set(x, y, 8); set(x, y + 1, 2.8); if (hash(x, 9) > 0.6) y += hash(x, 10) > 0.4 ? 1 : -1; } }
  return { w, h, px }; }
function straw(v) { const w = 44, h = 24, px = new Int16Array(w * h).fill(-1); for (let k = 0; k < 90; k++) { const a = hash(k, v, 111) * 6.28, d = Math.sqrt(hash(k, v, 112)), x0 = 22 + Math.cos(a) * d * 17, y0 = 12 + Math.sin(a) * d * 8, b = hash(k, v, 113) * 3.14, L = 3 + hash(k, v, 114) * 4, s = 3 + hash(k, v, 115) * 4; for (let q = 0; q < L; q++) { const x = Math.round(x0 + Math.cos(b) * q), y = Math.round(y0 + Math.sin(b) * q * 0.6); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = IDX[FINE.sand[clamp(Math.round(s + (q === 0 ? 1.5 : 0)), 0, 8)]]; } } return { w, h, px }; }
Object.assign(anims, { ledger: () => [0, 1, 2].map(ledger), straw: () => [0, 1].map(straw) });

export default { floor: anims };
