// The Sallow Fen (round 172, sheet 'fen'): the second outdoor region. Old Tobe's punt-house on stilts, drowned
// cottages, a bell tower standing in the water, the Choir's sluice (the way down), reeds, a drowned willow, a punt,
// mooring posts, and flat bits for the water (lily pads, scum) that are baked into the ground.
//
// Same 3/4 view as the moor (tools/models/moor.mjs). Sizes follow the Saint (about 52 px head to feet): a door
// about 1.2x, the bell tower about 3.5x. Everything that stands in water has its waterline on the frame's bottom row.
import { Scene, sphere, ellipsoid, capsule, box, bumpy, render, clip, noise3, dot, pline } from '../sdf.mjs';
import { MATS } from './base.mjs';
import { IDX, FINE } from '../palette.mjs';
import { Art, rect, pg, oval, arch, but, and, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, min, max } from './build.mjs';

const TILT = 0.38;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const NAME = Object.fromEntries(Object.entries(IDX).map(([k, v]) => [v, k]));
// A palette name by ramp and step (0 light to 8 dark), and the step of a name.
const step = (ramp, i) => FINE[ramp][clamp(Math.round(i), 0, 8)];
const stepOf = (nm) => { const m = nm && nm.match(/^([a-z]+)\d/); return m && FINE[m[1]] ? [m[1], FINE[m[1]].indexOf(nm)] : null; };

const FM = {
  ...MATS,
  stone: { ramp: 'stone', spec: 0.05, min: 1, bias: -0.08 }, stoneD: { ramp: 'stone', bias: -0.22, min: 2 }, stoneG: { ramp: 'moss', bias: -0.3, min: 3 },
  wood: { ramp: 'wood', spec: 0.08, bias: -0.04 }, woodB: { ramp: 'wood', bias: -0.16, min: 2 }, woodW: { ramp: 'shroud', spec: 0.05, bias: -0.06, min: 2 },
  thatch: { ramp: 'sand', spec: 0.03, bias: -0.18, min: 2 }, thatchD: { ramp: 'rot', bias: -0.2, min: 3 },
  slate: { ramp: 'slate', spec: 0.15, min: 1, bias: -0.06 }, iron: { ramp: 'iron', spec: 0.5, bias: -0.15, min: 2 }, bronze: { ramp: 'gold', spec: 0.5, bias: -0.25, min: 2 },
  hole: { ramp: 'ink', bias: -0.5, min: 6 }, weed: { ramp: 'moss', spec: 0.04, bias: -0.28, min: 3 }, weedL: { ramp: 'moss', bias: -0.1, min: 2 }, bark: { ramp: 'shroud', spec: 0.05, bias: -0.1, min: 2 },
  plaster: { ramp: 'sand', bias: -0.24, min: 3, max: 7 }, cloth: { ramp: 'cloth', bias: -0.1, min: 2 },
};

// ------------------------------------------------------------- 3/4 view ---
function oblique(p) {
  const f = p.f;
  if (!p.bb) return { ...p, f: (x, y, z) => f(x, y - z * TILT, z) };
  const [x0, y0, z0, x1, y1, z1] = p.bb;
  return { ...p, bb: [x0, y0 + Math.min(z0, z1) * TILT, z0, x1, y1 + Math.max(z0, z1) * TILT, z1], f: (x, y, z) => f(x, y - z * TILT, z) };
}
class View extends Scene {
  add(p, k = 0, op = 'add') { return super.add(oblique(p), k, op); }
  paint(p) { return super.paint(oblique(p)); }
}
const groundY = (H, zf) => H - 0.5 - zf * TILT;
function rod(a, b, r, mat) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = Math.hypot(bx, by, bz), ux = bx / L, uy = by / L, uz = bz / L;
  return { mat, bb: [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r],
    f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = px * ux + py * uy + pz * uz; const q = Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - r; const e = Math.abs(t - L / 2) - L / 2; return Math.max(q, e) < 0 ? Math.max(q, e) : Math.hypot(Math.max(q, 0), Math.max(e, 0)); } };
}
const lump = (c, r, mat, seed = 0, amp = 0.8) => { const s0 = ellipsoid(c, r, mat); return { ...s0, bb: s0.bb.map((v, i) => v + (i < 3 ? -amp : amp)), f: (x, y, z) => s0.f(x, y, z) + amp * noise3(x * 0.45 + seed, y * 0.45, z * 0.45) }; };
// A roof prism along x: eaves at y = ye (front z = zf, back z = zb), ridge at y = yr.
function roof(x0, x1, zb, zf, ye, yr, mat) {
  const zm = (zb + zf) / 2, hz = (zf - zb) / 2, rise = ye - yr;
  return { mat, bb: [x0, yr - 1, zb - 1, x1, ye + 1, zf + 1], f: (x, y, z) => Math.max(x0 - x, x - x1, yr + (Math.abs(z - zm) / hz) * rise - y, y - ye) * 0.6 };
}
function castShadow(fr, { by = 3, maxT = 50, bias = 0.6, elev = 0.45 } = {}) {
  const d = fr.depth; if (!d) return fr;
  const L = [-0.49, -0.67, 0.55], lxy = Math.hypot(L[0], L[1]), ux = L[0] / lxy, uy = L[1] / lxy;
  const out = new Int16Array(fr.px);
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
    const i = y * fr.w + x, z = d[i]; if (z < -1e8 || fr.px[i] < 0 || fr.px[i] === IDX.outline) continue;
    let hit = false;
    for (let t = 1.5; t < maxT; t += 1) { const qx = Math.round(x + ux * t), qy = Math.round(y + uy * t); if (qx < 0 || qy < 0 || qx >= fr.w || qy >= fr.h) break; if (d[qy * fr.w + qx] > z + t * elev + bias) { hit = true; break; } }
    if (!hit) continue;
    const q = stepOf(NAME[fr.px[i]]); if (!q) continue;
    out[i] = IDX[step(q[0], q[1] + by)];
  }
  fr.px = out; return fr;
}
const R = (S, w, h, o = {}) => castShadow(render(S, w, h, FM, { zmin: -90, zmax: 70, contrast: 1.25, contourDepth: 6, ground: h - 1, ...o }), o.shadow);
const blank = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
const px2 = (fr, x, y, name) => { x = Math.floor(x / 2) * 2; y = Math.floor(y / 2) * 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (x + i >= 0 && y + j >= 0 && x + i < fr.w && y + j < fr.h) fr.px[(y + j) * fr.w + x + i] = IDX[name]; };
const solidAt = (fr, x, y) => x >= 0 && y >= 0 && x < fr.w && y < fr.h && fr.px[y * fr.w + x] >= 0 && fr.px[y * fr.w + x] !== IDX.outline;
// The tide line: anything near the foot of a frame that stood in water goes dark and green with weed.
function waterline(fr, h = 10, seed = 0) {
  for (let y = fr.h - h; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
    const i = y * fr.w + x, q = stepOf(NAME[fr.px[i]]); if (!q) continue;
    const t = (y - (fr.h - h)) / h + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.5;
    if (t > 0.55) fr.px[i] = IDX[step('moss', clamp(q[1] + 2, 5, 8))]; else if (t > 0.2) fr.px[i] = IDX[step(q[0], q[1] + 1)];
  }
  return fr;
}
// Weed and moss on stone and wood (recolours a few pixels).
function weeds(fr, seed, k = 0.2) {
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
    const i = y * fr.w + x, nm = NAME[fr.px[i]]; if (!nm || !/^(stone|wood|slate)\d/.test(nm)) continue;
    const n = noise3(x * 0.16 + seed, y * 0.16, seed) * 0.5 + 0.5; if (n > 1 - k) fr.px[i] = IDX[step('moss', clamp(stepOf(nm)[1] + 1, 3, 7))];
  }
  return fr;
}

// ===================================================== the punt-house ===
// Old Tobe's hut on stilts: a plank platform over the water, a board hut with a reed-thatched roof, a ladder down
// to the water and a lantern by the door.
function stilthouse() {
  const A = new Art(132, 136), g = 133, P = 104;
  // far legs and braces first, then the deck
  for (const x of [24, 108, 66]) A.beam([x, P], [x + 2, g - 8], 5, { ramp: 'wood', base: 7, seed: x });
  A.beam([20, P + 5], [66, g - 12], 2.6, { base: 6.4 }); A.beam([112, P + 5], [66, g - 12], 2.6, { base: 6.8 });
  for (const x of [16, 62, 114]) A.beam([x, P], [x - 1, g], 7, { base: 5, seed: x + 3 });
  const deck = rect(6, P - 2, 125, P + 3); A.planks(deck, { level: false, w: 8, base: 4.4, seed: 5, nails: false }); A.rim(deck); A.fill(rect(6, P + 1, 125, P + 3), 'wood', 6.4); A.fill(rect(6, P + 3, 125, P + 3), 'ink', 1); for (let x = 9; x < 124; x += 8) A.dot(x, P - 1, 'ink1');
  // the house: upright boards gone grey, patched
  const wall = pg([[24, 52], [104, 52], [102, P - 2], [26, P - 2]]); A.planks(wall, { ramp: 'shroud', w: 7, base: 4.6, seed: 8, k: (x, y) => (y < 62 ? (62 - y) * 0.3 : 0) + (x > 88 ? 1.2 : 0) }); A.rim(wall); for (const y of [66, 92]) A.beam([25, y], [103, y], 3, { ramp: 'wood', base: 6, seed: y });
  for (const [x, y, w] of [[62, 72, 14], [30, 84, 12]]) { const q = rect(x, y, x + w, y + 6); A.planks(q, { level: true, w: 7, base: 5, seed: x }); A.rim(q); }
  const D = rect(76, 64, 91, P - 3); A.hole(D, { eyes: [81, 76, 'ember1', 4] }); A.beam([74, 62], [94, 62], 4, { base: 5 }); A.beam([75, 63], [75, P - 2], 3, { base: 5.4 }); A.beam([92, 63], [92, P - 2], 3, { base: 6 }); A.beam([95, 66], [100, P - 3], 7, { base: 5, seed: 3 });
  const W = rect(38, 67, 51, 78); A.hole(W, { fire: 0.95 }); A.bars(W, { w: 7, ramp: 'wood', s: 7 }); A.beam([35, 65], [54, 65], 3, { base: 5 }); A.beam([35, 81], [54, 81], 3, { base: 4.6 }); A.stain(39, 83, 9, 1); A.stain(48, 83, 12, 2);
  const R0 = pg([[13, 58], [24, 32], [32, 22], [58, 19], [78, 22], [98, 20], [106, 33], [116, 58]]); A.thatch(R0, { ramp: 'sand', base: 6.2, row: 10, seed: 3, slant: (x, y) => (x - 65) * (y - 20) * 0.009, k: (x, y) => (x > 92 ? 0.8 : 0) - (y < 30 ? 0.8 : 0) + (nz(x * 0.1, y * 0.15, 4) > 0.62 ? 1.4 : 0) }); A.rim(R0); for (let x = 30; x < 102; x += 9) { A.beam([x, 25], [x + 5, 18], 1.6, { base: 6 }); A.beam([x + 5, 25], [x, 18], 1.6, { base: 5 }); } A.moss(R0, { h: 26, seed: 6, amt: 0.44 });
  // ladder, lantern on its hook, rope and a hanging net
  A.beam([32, P], [28, g], 2, { base: 4.6 }); A.beam([42, P], [38, g], 2, { base: 5.2 }); for (let k = 0; k < 5; k++) A.beam([31 - k * 0.7, P + 5 + k * 5.4], [42 - k * 0.7, P + 5 + k * 5.4], 2, { base: 5 });
  A.beam([110, P], [110, 72], 3, { base: 5 }); A.beam([110, 74], [119, 74], 2, { base: 5 }); A.beam([118, 74], [118, 79], 1, { ramp: 'iron', base: 6, rim: false }); const L = rect(115, 80, 121, 87); A.fill(L, 'gold', 1); A.rim(L); A.fill(rect(117, 82, 119, 85), 'gold', 0); A.fill(rect(115, 80, 121, 80), 'iron', 6); A.fill(rect(115, 87, 121, 87), 'iron', 7); A.fill(rect(118, 81, 118, 86), 'ember', 3);
  A.moss(rect(0, P + 3, 131, g + 1), { h: 26, seed: 2, amt: 0.62 }); for (const x of [16, 62, 114, 25, 109, 67]) for (let k = 0; k < 4; k++) A.stain(x - 3 + k * 2, g - 14, 15, k, 1.6);
  return A.frame();
}

// ======================================================= drowned house ===
// A cottage standing in the flood: the water at its upper windows, the thatch rotten. v 1 has lost half its roof.
function sunkhouse(v) {
  const A = new Art(118, 96), g = 92, wall = rect(15, 54, 103, g), R0 = v ? pg([[5, 58], [15, 28], [28, 20], [50, 21], [58, 34], [55, 46], [64, 58]]) : pg([[5, 58], [16, 27], [30, 19], [62, 24], [92, 18], [102, 30], [113, 58]]);
  if (v) { A.hole(pg([[52, 54], [58, 30], [100, 40], [103, 56]]), { depth: 0 }); for (let k = 0; k < 5; k++) A.beam([60 + k * 10, 56], [57 + k * 9, 24 + (k * 7) % 13], 3.6, { base: 6 + (k % 2) * 0.6, seed: k }); A.beam([50, 26], [92, 32], 3.6, { base: 5, seed: 7 }); }
  A.stones(wall, { base: 4.8, seed: v + 5, bw: 12, bh: 7, vary: 2, gone: 0.05, worn: 0.14, k: (x, y) => (y < 66 ? (66 - y) * 0.26 : 0) + (x > 88 ? 1 : 0) + max(0, y - 76) * 0.07 }); A.rim(wall);
  for (const x of [39, 78]) { const W = rect(x - 7, 62, x + 7, 77); A.beam([x - 10, 60], [x + 10, 60], 4, { base: 5.4, seed: x }); A.hole(W, x === 39 || v ? { eyes: [x - 3, 69, v ? 'sea0' : 'flame1', 4] } : {}); if (!v) A.bars(W, { w: 7, ramp: 'wood', s: 7 }); if (x === 78) { A.beam([x - 9, 65], [x + 9, 72], 3.4, { base: 5.6 }); if (v) A.beam([x - 9, 74], [x + 9, 68], 3.4, { base: 5 }); } for (let k = 0; k < 4; k++) A.stain(x - 6 + k * 4, 78, 8 + k * 2, k + x); }
  A.thatch(R0, { ramp: 'sand', base: 6.4, row: 10, seed: v + 6, slant: (x, y) => (x - 58) * (y - 20) * 0.008, k: (x, y) => (nz(x * 0.09, y * 0.14, v + 4) > 0.55 ? 1.4 : 0) - (y < 28 ? 0.6 : 0) + (x > 92 ? 0.7 : 0) }); A.rim(R0); A.moss(R0, { h: 38, seed: v + 8, amt: 0.5 });
  if (!v) { const c = rect(82, 8, 92, 28); A.stones(c, { base: 4.6, bw: 6, bh: 5, seed: 4 }); A.rim(c); const t = rect(80, 6, 94, 10); A.stones(t, { base: 3.8, bw: 7, bh: 5, seed: 2 }); A.rim(t); const h = pg([[46, 34], [58, 32], [62, 42], [52, 47], [44, 43]]); A.hole(h, { depth: 0 }); A.beam([50, 33], [54, 47], 2.4, { base: 6 }); }
  // the flood: slime to a clear line, weed hanging off the sills, the water itself
  A.each(rect(0, 78, 117, g), (x, y, i) => { if (A.r[i] == null) return; A.s[i] += (y - 78) * 0.09; if (A.r[i] !== 'ink') A.r[i] = nz(x * 0.2, y * 0.3, 3) > 0.42 ? 'pine' : A.r[i]; }); A.moss(rect(0, 70, 117, g), { h: 16, seed: v + 1, amt: 0.6, ramp: 'pine', base: 5 });
  A.each(rect(10, g - 3, 108, g + 1), (x, y) => { const w = sin(x * 0.35 + y) + nz(x * 0.2, y, 5) * 1.4; if (abs(x - 59) > 49 - (g + 1 - y)) return; A.set(x, y, 'sea', w > 1.3 ? 4 : w > 0.5 ? 6 : 7.6); });
  return A.frame();
}

// ========================================================== bell tower ===
// The drowned parish's bell tower, standing up out of the water: stone with a belfry of four arches, a bronze bell,
// a slate spire, a lit window halfway up where Sister Marl lives.
function belltower() {
  const A = new Art(92, 200), g = 197, cx = 46, body = rect(23, 76, 69, g), top = 70;
  A.stones(body, { base: 4.2, seed: 4, bw: 12, bh: 7, worn: 0.12, gone: 0.02, vary: 1.8, k: (x, y) => (x - 23) / 46 * 2 - 0.5 + (y < 86 ? (86 - y) * 0.3 : 0) + max(0, y - 170) * 0.05 });
  for (let y = 80, j = 0; y < g; y += 9, j++) for (const sd of [0, 1]) { const w = j % 2 ? 9 : 6, q = sd ? rect(69 - w, y, 69, y + 7) : rect(23, y, 23 + w, y + 7); A.each(q, (X, Y) => A.set(X, Y, 'stone', (sd ? 5 : 2.8) + (hh(j, sd) - 0.5) + (Y === y ? -0.9 : Y === y + 7 ? 2.4 : 0))); } A.rim(body);
  // belfry: open arches, the bell hanging in the dark
  const bel = rect(24, 36, 68, top); A.hole(bel, { depth: 0 }); A.turned(cx, 42, 64, (y) => { const t = (y - 42) / 22; return 3.6 + t * 2.4 + max(0, t - 0.6) ** 2 * 26; }, { ramp: 'gold', base: 5.4, spec: 0.9 }); A.each(rect(30, 42, 62, 64), (x, y, i) => { if (A.r[i] === 'gold' && nz(x * 0.3, y * 0.2, 7) > 0.56) { A.r[i] = 'teal'; A.s[i] = A.s[i] * 0.7 + 1; } }); A.turned(cx, 62, 68, () => 1.4, { ramp: 'iron', base: 5 }); A.beam([28, 40], [64, 40], 3, { base: 6.4 });
  for (const x of [24, 63]) { const q = rect(x - 1, 36, x + 6, top); A.stones(q, { base: x < 40 ? 3.4 : 5, bw: 9, bh: 6, seed: x }); A.rim(q); }
  for (const [y, w, h] of [[70, 26, 7], [31, 26, 6]]) { const b = rect(cx - w, y, cx + w, y + h); A.stones(b, { base: 3.4, bw: 10, bh: 7, seed: y, k: (x) => (x - 20) / 52 * 1.4 }); A.rim(b); }
  const cap = pg([[19, 31], [28, 23], [44, 1], [48, 1], [64, 23], [73, 31]]); A.shingles(cap, { base: 4.8, seed: 7, row: 5, w: 6, gone: 0.06, k: (x, y) => (x - cx) / (8 + y * 0.6) * 1.5 }); A.rim(cap);
  const W = arch(cx, 122, 5, 20), Wi = arch(cx, 121, 4, 18); A.surround(W, { w: 4, base: 3.2, seed: 2 }); A.hole(W); A.hole(Wi, { fire: 0.85 }); A.bars(Wi, { w: 4 }); A.stain(43, 126, 18, 3); A.stain(49, 126, 26, 4); A.stain(30, 80, 34, 5); A.stain(62, 80, 26, 6);
  const D = arch(cx, g, 10, 32); A.surround(D, { w: 5, base: 3.6, seed: 6 }); A.hole(D, { eyes: [44, 180, 'sea0', 4] });
  const iv = (x, y) => body(x, y) && nz(x * 0.12, y * 0.07, 9) > 0.44 + abs(x - 66) * 0.018 && y > 96; iv.bb = body.bb; A.ivy(iv, { seed: 2 });
  A.each(rect(0, 164, 91, g), (x, y, i) => { if (A.r[i] == null || A.r[i] === 'ink') return; A.s[i] += (y - 164) * 0.05; if (nz(x * 0.2, y * 0.26, 3) > 0.48) A.r[i] = 'pine'; }); A.moss(body, { h: 44, seed: 5, amt: 0.44 }); A.each(rect(18, g - 3, 74, g + 1), (x, y) => { const w = sin(x * 0.35 + y) + nz(x * 0.2, y, 5) * 1.4; A.set(x, y, 'sea', w > 1.3 ? 4 : w > 0.5 ? 6 : 7.6); });
  return A.frame();
}

// ============================================================== sluice ===
// The Choir's sluice: a stone dam wall with a timber gate in the middle, a winding wheel above it, iron bands, and
// water leaking under the gate. Its gate is the way down into the Drowned Way.
function sluice() {
  const A = new Art(168, 112), g = 108, cx = 84;
  for (const s of [-1, 1]) { const q = s < 0 ? rect(2, 42, cx - 24, g) : rect(cx + 24, 42, 166, g); A.stones(q, { base: 4.6, seed: s + 4, bw: 15, bh: 9, worn: 0.14, gone: 0.03, vary: 1.8, k: (x, y) => max(0, y - 86) * 0.08 }); A.rim(q); const c = s < 0 ? rect(0, 38, cx - 26, 44) : rect(cx + 26, 38, 167, 44); A.stones(c, { base: 3, seed: s + 9, bw: 18, bh: 8 }); A.rim(c); for (let k = 0; k < 5; k++) A.stain(cx + s * (34 + k * 10), 46, 14 + hh(k, s + 2) * 30, k); }
  // the gate between its piers
  const G0 = rect(cx - 19, 46, cx + 19, g); A.planks(G0, { base: 5.4, w: 6, seed: 3, k: (x, y) => (y < 56 ? (56 - y) * 0.3 : 0) + max(0, y - 88) * 0.09 }); for (const y of [58, 76, 94]) { A.fill(rect(cx - 19, y, cx + 19, y + 3), 'iron', 6, (x, Y) => (Y === y ? -1.4 : Y === y + 3 ? 1.6 : 0)); for (let x = cx - 16; x < cx + 18; x += 6) A.dot(x, y + 1, 'iron1'); }
  for (const s of [-1, 1]) { const q = rect(cx + s * 25 - 6, 30, cx + s * 25 + 6, g); A.stones(q, { base: s < 0 ? 3.4 : 4.8, seed: s + 7, bw: 12, bh: 8 }); A.rim(q); A.fill(rect(cx + s * 25 - 8, 26, cx + s * 25 + 8, 31), 'stone', 2.6, (x, y) => (y === 31 ? 3 : 0)); A.rim(rect(cx + s * 25 - 8, 26, cx + s * 25 + 8, 31)); }
  A.beam([cx - 36, 24], [cx + 36, 24], 8, { base: 4.8, seed: 4 }); for (const x of [cx - 25, cx + 25]) A.fill(rect(x - 2, 20, x + 2, 27), 'iron', 5.4);
  // chain and winding wheel
  for (let y = 26; y < 47; y += 4) { A.fill(rect(cx - 1, y, cx + 1, y + 2), 'iron', 5); A.dot(cx, y + 1, 'ink1'); A.fill(rect(cx, y + 3, cx, y + 3), 'iron', 7); }
  const ring = (x, y) => { const d = Math.hypot(x - cx, y - 12); return d <= 11.5 && d >= 8.6; }; ring.bb = [cx - 12, 0, cx + 12, 24]; for (let k = 0; k < 4; k++) { const a = k * PI / 4 + 0.2; A.beam([cx - cos(a) * 11, 12 - sin(a) * 11], [cx + cos(a) * 11, 12 + sin(a) * 11], 2, { ramp: 'iron', base: 5.4, seed: k }); } A.rim(ring); A.fill(ring, 'iron', 5, (x, y) => ((x - cx) + (y - 12)) * 0.13); A.fill(oval(cx, 12, 2.6, 2.6), 'iron', 3);
  // the Choir's plate
  const pl = rect(22, 58, 41, 71); A.fill(pl, 'gold', 5, (x, y) => (y === 58 || x === 22 ? -2 : y === 71 || x === 41 ? 2 : nz(x * 0.4, y * 0.4, 2) > 0.6 ? 1.4 : 0)); A.rim(pl); for (const y of [62, 65, 68]) for (let x = 25; x < 39; x++) if (hh(x >> 1, y, 2) > 0.25) A.set(x, y, 'gold', 8); for (const [x, y] of [[23, 59], [40, 59], [23, 70], [40, 70]]) A.dot(x, y, 'ink2'); A.stain(26, 73, 16, 2); A.stain(36, 73, 22, 3);
  A.moss(rect(0, 38, 167, g), { h: 34, seed: 6, amt: 0.5 }); A.each(rect(0, 92, 167, g), (x, y, i) => { if (A.r[i] == null || /^ink|gold/.test(A.r[i])) return; if (nz(x * 0.2, y * 0.3, 8) > 0.5) A.r[i] = 'pine'; });
  // water forced out under the gate
  for (let x = cx - 18; x <= cx + 18; x++) { const l = 3 + floor(hh(x >> 1, 4) * 8); for (let y = g - l; y <= g + 2; y++) A.set(x, y, 'sea', y > g ? 3 + hh(x, y) * 3 : hh(x >> 1, y, 3) > 0.7 ? 3 : 6.4); }
  return A.frame();
}

// =============================================================== reeds ===
// A clump of reeds a little taller than the Saint, with brown heads; v picks the spread.
function reeds(v) {
  const W = 40, H = 70, fr = blank(W, H), n = 16 + v * 4;
  for (let k = 0; k < n; k++) {
    const x0 = 6 + Math.floor(hash(k, 1, v) * 28), h = 34 + Math.floor(hash(k, 2, v) * 30), lean = (hash(k, 3, v) - 0.5) * 0.5;
    for (let d = 0; d < h; d++) { const x = Math.round(x0 + lean * d * d / h), y = H - 1 - d; dot(fr, x, y, d < 6 ? 'moss3h' : d > h * 0.7 ? (x0 & 2 ? 'sand2h' : 'moss2') : x0 & 2 ? 'moss2h' : 'moss3'); }
    if (hash(k, 4, v) < 0.45) { const x = Math.round(x0 + lean * h), y = H - 1 - h; for (let j = 0; j < 6; j++) dot(fr, x, y + j, j < 2 ? 'rot1h' : 'rot2h'); }
  }
  return fr;
}

// ======================================================= drowned willow ===
// A dead willow up to its knees in the flood, with grey strands of weed hanging from its branches.
function willow(v) {
  const A = new Art(120, 140), g = 136, tips = A.tree(58, g, 118, 8, { seed: v * 9 + 3, base: 5.4, ramp: 'shroud', lean: v ? 0.12 : -0.1, spread: 0.62, depth: 4, fork: 0.44, droop: 1.4 });
  const G3 = [[], [], []]; tips.forEach((t, k) => G3[k % 3].push([t, k])); for (const L of G3) A.part('strand', (A) => L.forEach(([[x, y], k]) => { for (let q = 0; q < 2; q++) { const l = 16 + hh(k, q, v) * 34; let X = x + q * 3 - 1; for (let i = 0; i < l; i++) { X += sin(i * 0.12 + k) * 0.18; if (hh(k, i, q) > 0.12) A.set(X, y + i, 'grass', 5 + (i / l) * 2 - (i % 5 === 0 ? 1.4 : 0)); if (i % 4 === 1) A.set(X + (i % 8 === 1 ? 1 : -1), y + i, 'grass', 6); } } }));
  A.moss(rect(40, 80, 80, g), { h: 44, seed: v + 2, amt: 0.62 }); return A.frame();
}

// ================================================================ punt ===
function punt() {
  const A = new Art(84, 30), g = 26, rim0 = pg([[3, 11], [12, 7], [72, 7], [80, 11], [72, 16], [12, 16]]), side = pg([[3, 12], [12, 16], [72, 16], [80, 12], [74, g], [10, g]]);
  A.planks(side, { level: true, w: 5, base: 5, seed: 2, len: 30, k: (x, y) => max(0, y - 20) * 0.25 }); A.rim(side); A.fill(rim0, 'wood', 7); A.rim(rim0); A.planks(pg([[8, 11], [14, 9], [70, 9], [75, 11], [70, 15], [14, 15]]), { level: true, w: 3, base: 6.6, seed: 5, nails: false });
  for (const y of [7, 15.6]) A.beam([12, y], [72, y], 2, { base: y < 10 ? 4 : 3.6, rim: false }); A.beam([3, 11], [12, 7], 2, { base: 4, rim: false }); A.beam([3, 12], [12, 16], 2, { base: 3.6, rim: false }); A.beam([80, 11], [72, 7], 2, { base: 5, rim: false }); A.beam([80, 12], [72, 16], 2, { base: 5, rim: false });
  A.beam([28, 8], [28, 16], 4, { base: 4.4 }); A.beam([56, 8], [56, 16], 4, { base: 4.8 }); A.beam([16, 14], [83, 5], 2, { base: 5 }); for (let k = 0; k < 9; k++) A.set(38 + k, 12 + round(sin(k) * 1.2), 'sand', 4 + (k % 2)); A.moss(side, { h: 10, seed: 3, amt: 0.5 }); return A.frame();
}

// ======================================================= mooring post ===
function post(v) {
  const W = 16, H = 44, S = new View(), G = groundY(H, 4), cx = 8;
  S.add(bumpy(capsule([cx, G, 0], [cx + (v ? 1.5 : -1), G - (v ? 30 : 38), 0], 3.2, 2.8, 'woodW'), 0.4, 0.5, v), 0);
  S.add(ellipsoid([cx, G - 18, 0], [3.8, 1.6, 3.8], 'thatch'), 0.6);
  return waterline(R(S, W, H), 10, v);
}

// ================================================ flat bits on the water ===
function lily(v) {
  const W = 22, H = 12, fr = blank(W, H);
  for (let k = 0; k < 3 + v; k++) { const cx = 5 + Math.floor(hash(k, 1, v) * 12), cy = 3 + Math.floor(hash(k, 2, v) * 6), r = 2.5 + hash(k, 3, v) * 1.5;
    for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x / r, y / (r * 0.6)); if (d <= 1 && !(x > 0 && Math.abs(y) < 1)) dot(fr, cx + x, cy + y, d < 0.5 ? 'moss2' : 'moss3'); }
    if (hash(k, 4, v) < 0.35) dot(fr, cx, cy - 1, 'rose2'); }
  return fr;
}
function scum(v) {
  const W = 40, H = 18, fr = blank(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), d = dx * dx + dy * dy + noise3(x * 0.3 + v, y * 0.3, v) * 0.5; if (d > 1 || hash(x >> 1, y >> 1, v) < 0.3) continue; fr.px[y * W + x] = IDX[d < 0.4 ? 'moss2h' : 'moss3']; }
  return fr;
}

export default {
  fen: {
    stilthouse: () => [stilthouse()],
    sunkhouse: () => [0, 1].map(sunkhouse),
    belltower: () => [belltower()],
    sluice: () => [sluice()],
    reeds: () => [0, 1, 2].map(reeds),
    willow: () => [0, 1].map(willow),
    punt: () => [punt()],
    post: () => [0, 1].map(post),
    lily: () => [0, 1].map(lily),
    scum: () => [0, 1].map(scum),
  },
};
