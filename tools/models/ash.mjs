// The Ashfields (round 173, sheet 'ash'): the third outdoor region. Burnt farms, Ide's mill that still turns,
// charred trees, scarecrows, burnt stooks, the bell foundry's furnace, the abbey's crypt door (the way down to the Wall
// of Names), and flat bits (ash, stubble, embers) baked into the ground. Helpers are the fen's (tools/models/fen.mjs).
// Sizes follow the Saint (about 52 px head to feet).
import { Scene, sphere, ellipsoid, capsule, box, bumpy, folds, render, clip, noise3, dot, pline } from '../sdf.mjs';
import { MATS } from './base.mjs';
import { IDX, FINE } from '../palette.mjs';
import { Art, rect, pg, oval, arch, but, and, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, min, max } from './build.mjs';
import { hearth, N } from './fire.mjs';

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


const soot = (fr, seed, k = 0.3) => { // char: darken stone, wood and thatch in noisy patches
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) { const i = y * fr.w + x, q = stepOf(NAME[fr.px[i]]); if (!q || !/^(stone|wood|sand|rot|roof|brick)$/.test(q[0])) continue;
    const n = noise3(x * 0.12 + seed, y * 0.12, seed) * 0.5 + 0.5; if (n > 1 - k) fr.px[i] = IDX[step('ink', clamp(q[1] - 2, 3, 8))]; else if (n > 1 - k * 1.8) fr.px[i] = IDX[step(q[0], q[1] + 2)]; }
  return fr;
};
FM.char = { ramp: 'ink', spec: 0.05, bias: -0.1, min: 3 }; FM.ember = { ramp: 'ember', spec: 0.3, min: 0 }; FM.brick = { ramp: 'brick', spec: 0.03, bias: -0.1, min: 1 };
FM.cloth = { ramp: 'shroud', spec: 0.03, bias: -0.08, min: 2 }; FM.straw = { ramp: 'sand', spec: 0.04, bias: -0.06, min: 1 }; FM.sack = { ramp: 'sand', spec: 0.02, bias: -0.2, min: 2 };

// ========================================================= burnt farm ===
// A farmhouse after the fire: stone walls standing, the roof gone to black rafters, a chimney; v 1 a long barn.
function farm(v) {
  const W = v ? 150 : 124, A = new Art(W, 110), g = 106, cx = W / 2, x0 = v ? 12 : 13, x1 = v ? 138 : 110, brk = (x) => { const X = floor(x / 6) * 6; return floor((58 + sin(X * 0.21 + v) * 9 + (hh(X, v, 2) - 0.5) * 10 + (X > x1 - 34 ? -4 : 0)) / 6) * 6; };
  const wall = (x, y) => x >= x0 && x <= x1 && y >= brk(x) && y <= g; wall.bb = [x0, 40, x1, g];
  // black rafters behind the broken wall, one ridge beam still up
  const n = v ? 7 : 5; for (let k = 0; k < n; k++) { const x = x0 + 8 + k * (x1 - x0 - 16) / (n - 1); A.beam([x, 78], [x + (k % 2 ? 7 : 3), 22 + (k * 11) % 17], 4, { ramp: 'ink', base: 5, seed: k }); } A.beam([x0 + 4, 32], [x1 - 26, 26], 5, { ramp: 'ink', base: 5, seed: 9 }); A.beam([x0 + 20, 48], [x0 + 52, 40], 3, { ramp: 'ink', base: 6 });
  A.stones(wall, { base: 4.6, seed: v + 7, bw: 12, bh: 6, vary: 2, gone: 0.05, worn: 0.16, k: (x) => (x > x1 - 14 ? 1.2 : 0) }); A.rim(wall);
  const ch = (x, y) => abs(x - (x1 - 15)) <= 8 && y >= 10 + (floor(x / 4) % 3) * 3 && y <= g; ch.bb = [x1 - 23, 10, x1 - 7, g]; A.stones(ch, { base: 4, seed: 5, bw: 8, bh: 5, k: (x) => (x - x1 + 15) * 0.09 }); A.rim(ch);
  const D = v ? rect(cx - 18, 66, cx + 12, g) : rect(62, 68, 78, g), Ws = v ? [32, 106] : [36]; A.beam([D.bb[0] - 5, D.bb[1] - 3], [D.bb[2] + 5, D.bb[1] - 3], 5, { ramp: 'ink', base: 5 }); A.hole(D, { eyes: [D.bb[0] + 7, 82, 'ember1', 5] }); for (const x of Ws) { const q = rect(x - 7, 74, x + 7, 88); A.beam([x - 10, 72], [x + 10, 72], 4, { ramp: 'ink', base: 5 }); A.hole(q); A.beam([x - 7, 76], [x + 5, 87], 2.6, { ramp: 'ink', base: 5 }); }
  // soot licked up from every opening, and the red cross on the wall
  for (const [x, y, r] of [[(D.bb[0] + D.bb[2]) / 2, D.bb[1], 20], ...Ws.map((x) => [x, 73, 14])]) A.each(rect(x - r, y - r * 2, x + r, y + 2), (X, Y, i) => { if (A.r[i] !== 'stone') return; const t = (y + 2 - Y) / (r * 2), w = r * (0.55 + 0.4 * sin(t * 3)) * (1 - t * 0.6); if (abs(X - x + sin(Y * 0.2) * 3) < w + nz(X * 0.4, Y * 0.3, 4) * 4) { A.r[i] = 'ink'; A.s[i] = 3.4 + A.s[i] * 0.42 - t * 1.2; } });
  const rx = v ? 122 : 92; for (const [a, b] of [[[rx, 78], [rx, 96]], [[rx - 5, 84], [rx + 5, 84]]]) A.each(rect(a[0] - 1, a[1], b[0] + 1, b[1] + 1), (x, y, i) => { if (A.r[i] === 'stone' && hh(x, y, 3) > 0.14) { A.r[i] = 'blood'; A.s[i] = 4 + hh(x >> 1, y, 1) * 2; } });
  A.beam([x0 - 4, g - 1], [x0 + 26, g - 13], 5, { ramp: 'ink', base: 5 }); A.beam([x0 + 8, g], [x0 + 38, g - 4], 4, { ramp: 'ink', base: 6 }); for (let k = 0; k < 9; k++) { const x = x0 + 4 + hh(k, v, 3) * (x1 - x0 - 8); if (x > D.bb[0] - 3 && x < D.bb[2] + 3) continue; A.rock(x, g, 5 + hh(k, 5) * 3, 4, { ramp: k % 3 ? 'stone' : 'ink', base: 5, seed: k + v }); }
  for (let k = 0; k < 14; k++) { const x = floor(x0 + hh(k, v, 6) * (x1 - x0)), y = g - floor(hh(k, v, 7) * 12); if (A.has(x, y)) { A.dot(x, y, k % 3 ? 'ember2' : 'ember1'); if (A.has(x + 1, y)) A.dot(x + 1, y, 'ember3'); } } return A.frame();
}

// ================================================================ mill ===
// Ide's mill: a stone tower with a cap of boards and four sails (two frames turn them), a door and a lit window.
function mill(f) {
  const A = new Art(150, 190), g = 186, cx = 70, r = (y) => 22 + (y - 76) / 110 * 10, body = (x, y) => y >= 76 && y <= g && abs(x - cx) <= r(y); body.bb = [cx - 33, 76, cx + 33, g];
  A.stones(body, { base: 4.2, seed: 6, bw: 11, bh: 7, vary: 1.9, worn: 0.14, gone: 0.02, k: (x, y) => { const u = (x - cx) / r(y); return u * 1.6 + (u > 0.5 ? 0.8 : 0) + (y < 90 ? (90 - y) * 0.24 : 0); } }); A.rim(body);
  const cap = pg([[42, 80], [44, 66], [54, 48], [70, 41], [86, 48], [96, 66], [98, 80]]); A.shingles(cap, { ramp: 'wood', base: 5, seed: 4, row: 6, w: 7, gone: 0.05, k: (x) => (x - cx) / 28 * 1.3 }); A.rim(cap); A.beam([40, 80], [100, 80], 4, { base: 5.6 });
  const D = arch(cx, g, 9, 32, true); A.surround(D, { w: 4, base: 3.4, seed: 2 }); A.door(D, { seed: 3 }); A.stones(rect(cx - 13, g - 1, cx + 13, g), { base: 3 }); const W = rect(cx + 1, 116, cx + 10, 130); A.beam([cx - 2, 114], [cx + 13, 114], 3, { base: 5 }); A.hole(W, { fire: 0.95 }); A.bars(W, { w: 5, ramp: 'wood', s: 7 }); A.beam([cx - 2, 133], [cx + 13, 133], 3, { base: 4.6 }); for (const [x, y, l] of [[60, 84, 30], [84, 84, 24], [74, 136, 16]]) A.stain(x, y, l, x); A.moss(body, { h: 34, seed: 4, amt: 0.44 });
  // the sails: lattice frames, the canvas torn off most of them
  // (round 206: a layer of their own, sixteen frames, one whole turn)
  const hub = [74, 66]; A.part('sails', (A, i) => { for (let k = 0; k < 4; k++) {
    const a = k * PI / 2 + i * PI / 8 + 0.35 + f * 0.4, ux = cos(a), uy = sin(a), px = -uy, py = ux, at = (u, w) => [hub[0] + ux * u + px * w, hub[1] + uy * u + py * w];
    const cl = pg([at(16, 1), at(17, 11), at(k === 1 ? 34 : k === 3 ? 26 : 46, 11), at(k === 2 ? 42 : 54, k === 2 ? 5 : 8), at(k === 1 ? 30 : 58, 1)]); A.each(cl, (x, y) => { const u = (x - hub[0]) * ux + (y - hub[1]) * uy, w = (x - hub[0]) * px + (y - hub[1]) * py; A.set(x, y, 'sand', 4.4 + sin(u * 0.35) * 0.7 + (floor(u) % 8 === 0 ? 1.4 : 0) + (nz(x * 0.2, y * 0.2, k) > 0.62 ? 1.6 : 0) + (w > 8 ? 0.8 : 0)); }); A.rim(cl);
    for (let u = 16; u <= 60; u += 7) A.beam(at(u, 0), at(u, 12), 1.2, { base: 6, rim: false }); A.beam(at(16, 12), at(60, 12), 1.8, { base: 5.4 }); A.beam(at(0, 0), at(62, 0), 3.4, { base: 4.8, seed: k });
  } A.fill(oval(hub[0], hub[1], 5, 5), 'iron', 5, (x, y) => (x - hub[0] + y - hub[1]) * 0.3); A.rim(oval(hub[0], hub[1], 5, 5)); A.dot(hub[0] - 1, hub[1] - 1, 'iron0'); }, { n: 16 });
  A.grass(38, cx - 14, g + 2, { ramp: 'sand', base: 6, seed: 4 }); A.grass(cx + 14, 104, g + 2, { ramp: 'sand', base: 6, seed: 5 }); return A.frame();
}

// ======================================================== charred tree ===
function chartree(v) {
  const A = new Art(104, 132), g = 128; A.tree(50, g, 118, 8, { ramp: 'ink', base: 5.4, seed: v * 5 + 21, lean: v ? 0.1 : -0.08, spread: 0.7, depth: 4, fork: 0.4 });
  for (let k = 0; k < 16; k++) { const x = floor(36 + hh(k, 1, v) * 30), y = floor(62 + hh(k, 2, v) * 64); if (A.r[y * 104 + x] === 'ink' && A.s[y * 104 + x] > 3) { A.dot(x, y, k % 2 ? 'ember2' : 'ember3'); if (k % 3 === 0 && A.has(x, y + 1)) A.dot(x, y + 1, 'ember4'); } } return A.frame();
}

// ============================================================ scarecrow ===
// A scarecrow on its pole: sacking head with stitched eyes, a ragged coat, straw at the cuffs. As tall as the Saint.
// Round 193: the hat's shadow hides whatever the sack has for a head. Something in there looks back.
function scarecrow(v) {
  const A = new Art(56, 70), g = 68, cx = 28, ty = v ? 3 : -2;
  A.beam([cx, 12], [cx, g], 4, { base: 5.4 }); A.beam([5, 27 - ty], [51, 27 + ty], 3.4, { base: 5 });
  for (const s of [-1, 1]) { const sl = pg([[cx + s * 6, 21], [cx + s * 20, 23 + ty * s * 0.8], [cx + s * 21, 34 + ty * s * 0.8], [cx + s * 17, 31], [cx + s * 15, 38], [cx + s * 12, 33], [cx + s * 7, 36]]); A.each(sl, (x, y) => A.set(x, y, 'shroud', 5 + (s > 0 ? 1 : 0) - (y < 25 ? 1.2 : 0) + sin(x * 1.1) * 0.7)); A.rim(sl); for (let k = 0; k < 6; k++) A.beam([cx + s * 20, 28 + ty * s * 0.8 + k * 0.6], [cx + s * (24 + hh(k, s + 2) * 4), 25 + k * 2.4 + ty * s], 1, { ramp: 'sand', base: 3 + (k % 3), rim: false }); }
  const coat = pg([[cx - 9, 20], [cx + 9, 20], [cx + 11, 34], [cx + 10, 48], [cx + 7, 45], [cx + 5, 55], [cx + 1, 48], [cx - 3, 57], [cx - 6, 47], [cx - 10, 52], [cx - 11, 34]]); A.each(coat, (x, y) => { const f = sin((x - cx) * 0.75 + (x > cx ? 0.8 : 0)); A.set(x, y, 'shroud', 5 - f * 1.2 + (x - cx) * 0.09 + (y > 44 ? 0.8 : 0)); }); A.rim(coat); A.beam([cx - 10, 37], [cx + 10, 38], 2, { ramp: 'sand', base: 5 }); A.beam([cx - 5, 38], [cx - 6, 47], 1.4, { ramp: 'sand', base: 5, rim: false });
  const patch = rect(cx + 2, 27, cx + 7, 33); A.fill(patch, 'sand', 6, (x, y) => (x === cx + 2 || y === 27 ? -1.4 : 0)); for (let k = 0; k < 7; k++) A.beam([cx - 3 + k, 48], [cx - 5 + k * 1.6, 56 + (k % 3) * 2], 1, { ramp: 'sand', base: 4 + (k % 3), rim: false });
  const sack = pg([[cx - 7, 8], [cx + 7, 8], [cx + 8, 15], [cx + 4, 21], [cx - 4, 21], [cx - 8, 15]]); A.fill(sack, 'sand', 5, (x, y) => (x - cx) * 0.16 + (hh(x, y >> 1) > 0.8 ? 1 : 0)); A.rim(sack); const dk = pg([[cx - 5, 9], [cx + 7, 9], [cx + 6, 15], [cx + 1, 18], [cx - 4, 15]]); A.fill(dk, 'ink', 1); if (v) { A.dot(cx - 1, 13, 'ember1'); A.dot(cx - 1, 12, 'ember3'); A.dot(cx + 3, 13, 'ember1'); A.dot(cx + 3, 12, 'ember3'); } else { A.fill(rect(cx - 2, 12, cx, 12), 'ember', 3); A.fill(rect(cx + 3, 13, cx + 4, 13), 'ember', 3); } A.beam([cx - 5, 21], [cx + 5, 21], 2, { ramp: 'sand', base: 4 });
  A.beam([cx - 13, 9], [cx + 13, 8], 3, { ramp: 'ink', base: 5 }); const hat = pg([[cx - 7, 8], [cx - 5, -1], [cx + 1, 2], [cx + 6, 0], [cx + 7, 8]]); A.fill(hat, 'ink', 5.4, (x) => (x - cx) * 0.16 - 0.4); A.rim(hat); A.fill(rect(cx - 6, 5, cx + 6, 6), 'blood', 5); return A.frame();
}

// ============================================================== stooks ===
function stook(v) {
  const A = new Art(40, 40), g = 37, cx = 20, q = v ? 1 : 0;
  for (const [x, l, b] of [[9, -0.34, 1], [31, 0.34, 1], [14, -0.16, 0], [26, 0.16, 0], [20, 0, 0]]) { // sheaves leaned together, tied at the waist
    const f = (X, y) => { const t = (g - y) / 32, m = x + (cx - x) * t * 0.8, w = 5.6 - sin(min(1, t * 1.5) * PI) * 2.2 + max(0, t - 0.66) * 8; return y <= g && y >= g - 32 + hh(X, x, 2) * 5 && abs(X - m) <= w; }; f.bb = [0, 2, 39, g];
    A.rim(f); A.each(f, (X, y) => { const t = (g - y) / 32, m = x + (cx - x) * t * 0.8, c = floor((X - m) * 1.0 + 20), n = hh(c, x, 4); A.set(X, y, v && nz(X * 0.16, y * 0.12, 4) > 0.3 ? 'ink' : 'sand', (v ? 5.4 : 4) + b * 1.4 + (n - 0.5) * 2.6 + (X - m) * 0.2 + (t < 0.1 ? 1.4 : 0) - (t > 0.75 ? 0.9 : 0)); }); A.fill(and(f, rect(0, g - 19, 39, g - 18)), 'wood', 5); }
  for (let k = 0; k < 9; k++) A.beam([cx - 8 + k * 2, 8], [cx - 13 + k * 3.2, 1 + (k % 3) * 2], 1, { ramp: v ? 'ink' : 'sand', base: 3 + (k % 3), rim: false }); if (v) for (let k = 0; k < 7; k++) A.dot(8 + hh(k, 2) * 24, 12 + hh(k, 3) * 22, k % 2 ? 'ember2' : 'ember1'); return A.frame();
}

// ============================================================= furnace ===
// The bell foundry's casting furnace: a brick dome with a glowing mouth, a chimney, a cracked bell mould beside it.
function furnace() {
  const A = new Art(120, 120), g = 116, cx = 52, dome = (x, y) => y <= g && ((x - cx) / 40) ** 2 + max(0, (g - 10 - y) / 52) ** 2 <= 1; dome.bb = [cx - 40, 54, cx + 40, g]; const ch = pg([[cx + 8, 4], [cx + 26, 4], [cx + 28, 76], [cx + 6, 70]]);
  A.stones(ch, { ramp: 'brick', base: 5, seed: 4, bw: 8, bh: 5, vary: 2, gone: 0.04, k: (x, y) => (x - cx - 17) * 0.08 + max(0, 24 - y) * 0.09 }); A.rim(ch); const cp = rect(cx + 5, 2, cx + 29, 7); A.stones(cp, { ramp: 'brick', base: 4.4, bw: 8, bh: 5 }); A.rim(cp);
  A.stones(dome, { ramp: 'brick', base: 4.8, seed: 2, bw: 10, bh: 5, vary: 2, gone: 0.03, worn: 0.1, k: (x, y) => { const u = (x - cx) / 40; return u * 1.6 + (u > 0.55 ? 1 : 0) - (y < 70 ? 0.7 : 0) + (nz(x * 0.09, y * 0.09, 5) > 0.6 ? 1.6 : 0); } }); A.rim(dome); for (const y of [84, 68]) A.each(and(dome, rect(0, y, 119, y + 2)), (x, Y) => A.set(x, Y, 'iron', 5.6 + (x - cx) * 0.03 + (Y === y ? -1 : Y === y + 2 ? 1.4 : 0)));
  const M = arch(cx, g, 17, 34, true), Mi = arch(cx, g, 15, 31, true); A.surround(M, { w: 6, ramp: 'stone', base: 4, seed: 3, seg: 6 }); A.fill(M, 'ink', 1); A.part('fire', (A, i) => { hearth(A, Mi, { cx, y: g, w: 17, h: 29, i, seed: 5 }); for (let x = cx - 12; x <= cx + 12; x += 6) A.beam([x, g - 16], [x, g], 1.6, { ramp: 'ink', base: 3, rim: false }); A.beam([cx - 15, g - 12], [cx + 15, g - 12], 1.6, { ramp: 'ink', base: 3, rim: false }); }, { n: N, still: true });
  A.shade(rect(cx - 30, g - 40, cx + 30, g), (x, y) => (M(x, y) ? 0 : -1.5 * max(0, 1 - Math.hypot(x - cx, (y - g + 14) * 1.1) / 30)));
  A.turned(102, g - 30, g, (y) => { const t = (y - g + 30) / 30; return t < 0.12 ? 3 + t * 40 : 8 + t * 2 + max(0, t - 0.7) ** 2 * 50; }, { ramp: 'gold', base: 5.4, spec: 0.8 }); const cr = [[103, g], [101, g - 7], [104, g - 13], [102, g - 20]]; for (let i = 0; i < 3; i++) A.beam(cr[i], cr[i + 1], 1.6, { ramp: 'ink', base: 1, rim: false }); for (const [x, y] of [[8, g - 1], [84, g], [92, g + 1], [14, g + 1]]) A.rock(x, y, 5, 3.6, { ramp: 'ink', base: 5, seed: x }); return A.frame();
}

// ============================================================ crypt door ===
// Under the burnt abbey: a sunken stair down into the ground, framed by two buttresses and a pointed arch with a
// lantern carved on the keystone.
function cryptdoor() {
  const A = new Art(132, 104), g = 100, cx = 66, back = pg([[18, g], [18, 48], [30, 40], [48, 22], [66, 8], [84, 22], [102, 40], [114, 48], [114, g]]);
  A.stones(back, { base: 5, seed: 6, bw: 13, bh: 7, vary: 1.8, worn: 0.14, gone: 0.03 }); A.rim(back);
  for (const s of [-1, 1]) { const x = cx + s * 47, b = pg([[x - 11, g + 1], [x - 10, 44], [x - 6, 36], [x, 27], [x + 6, 36], [x + 10, 44], [x + 11, g + 1]]); A.stones(b, { base: s < 0 ? 3.6 : 5, seed: s + 8, bw: 11, bh: 8, worn: 0.12 }); A.rim(b); A.fill(rect(x - 11, 58, x + 11, 60), 'stone', 2.6, (X, y) => (y === 60 ? 3 : 0)); }
  const O = arch(cx, g, 27, 78), I = arch(cx, g, 21, 68); A.surround(O, { w: 6, base: 3, seed: 3, seg: 8 }); A.fill(O, 'stone', 6.4); A.surround(I, { w: 4, base: 5, seed: 5, seg: 6 }); A.fill(I, 'ink', 0);
  // steps going down into nothing, and what stands at the bottom of them
  for (let k = 0; k < 6; k++) { const y = g - 2 - k * 6, w = 21 - k * 1.2, q = and(rect(cx - w, y - 4, cx + w, y + 1), I); A.each(q, (x, Y) => A.set(x, Y, k < 5 ? 'stone' : 'ink', (Y < y - 2 ? 3 : 5.6) + k * 0.95 + (hh(floor(x / 9), k) > 0.7 ? 0.6 : 0))); }
  A.dot(cx - 3, g - 48, 'gold1'); A.dot(cx + 2, g - 48, 'gold1'); A.dot(cx - 3, g - 47, 'gold3'); A.dot(cx + 2, g - 47, 'gold3');
  // the lantern on the keystone
  const ks = pg([[cx - 8, 9], [cx + 8, 9], [cx + 6, 25], [cx - 6, 25]]); A.fill(ks, 'stone', 3, (x, y) => (x - cx) * 0.1 + (y > 22 ? 1 : 0)); A.rim(ks); const ln = rect(cx - 3, 13, cx + 3, 21); A.fill(ln, 'gold', 5); A.rim(ln); A.fill(rect(cx - 1, 15, cx + 1, 19), 'gold', 1); A.fill(rect(cx - 2, 11, cx + 2, 11), 'gold', 4);
  for (let k = 0; k < 6; k++) A.stain(24 + k * 17, 50 + (k % 3) * 6, 18 + hh(k, 2) * 20, k); A.moss(back, { h: 40, seed: 6, amt: 0.44 }); for (const x of [10, 24, 106, 120]) A.rock(x, g, 6 + (x % 3), 4.6, { seed: x, base: 4.6 }); return A.frame();
}

// ================================================ flat bits for the ground ===
function ashpatch(v) { const W = 44, H = 20, fr = blank(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), d = dx * dx + dy * dy + noise3(x * 0.25 + v, y * 0.25, v) * 0.5; if (d > 1) continue; fr.px[y * W + x] = IDX[d < 0.3 ? 'stone2h' : d < 0.7 ? 'stone3' : 'ink2h']; if (hash(x >> 1, y >> 1, v) < 0.03) fr.px[y * W + x] = IDX.ember2; } return fr; }
function stubble(v) { const W = 30, H = 14, fr = blank(W, H); for (let k = 0; k < 18; k++) { const x = 2 + Math.floor(hash(k, 1, v) * 26), y = 4 + Math.floor(hash(k, 2, v) * 9); dot(fr, x, y, 'sand2h'); dot(fr, x, y - 1, hash(k, 3, v) < 0.5 ? 'sand2' : 'rot2'); } return fr; }

export default {
  ash: {
    farm: () => [0, 1].map(farm),
    mill: () => [0, 1].map(mill),
    chartree: () => [0, 1].map(chartree),
    scarecrow: () => [0, 1].map(scarecrow),
    stook: () => [0, 1].map(stook),
    furnace: () => [furnace()],
    cryptdoor: () => [cryptdoor()],
    ashpatch: () => [0, 1].map(ashpatch),
    stubble: () => [0, 1].map(stubble),
  },
};
