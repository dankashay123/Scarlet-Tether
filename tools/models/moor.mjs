// The Hollow Moor (round 170, sheet 'moor'): the first outdoor region. Standing stones, a barrow with a stone
// doorway, a cairn, gorse, boulders, a dry-stone wall, a gibbet, a shepherd's tent, and flat ground bits (heather,
// grass tufts, a mud patch) that are baked into the ground.
//
// Same 3/4 view as the town (tools/models/street.mjs): the scene is sheared so tops catch the light. World axes:
// x right, y down, z toward the viewer; each prop's front foot sits on the frame's bottom row.
import { Scene, sphere, ellipsoid, capsule, box, bumpy, render, clip, noise3, dot, pline, rotZ, getModelK } from '../sdf.mjs';
import { MATS } from './base.mjs';
import { IDX, FINE } from '../palette.mjs';
import { Art, rect, pg, oval, arch, but, and, noise as nz, hash as hh, sin, cos, PI, abs, round, floor, min, max } from './build.mjs';

const TILT = 0.38;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const NAME = Object.fromEntries(Object.entries(IDX).map(([k, v]) => [v, k]));

const MM = {
  ...MATS,
  stone: { ramp: 'stone', spec: 0.05, min: 1, bias: -0.06 }, stoneD: { ramp: 'stone', bias: -0.2, min: 2 },
  lichen: { ramp: 'moss', spec: 0.02, bias: -0.08, min: 2 }, lichenY: { ramp: 'sand', bias: -0.05, min: 2 },
  turf: { ramp: 'moss', spec: 0.02, bias: -0.24, min: 3 }, turfD: { ramp: 'moss', bias: -0.36, min: 4 }, turfO: { ramp: 'rot', bias: -0.28, min: 3 },
  heath: { ramp: 'violet', spec: 0.03, bias: -0.2, min: 3 }, heathD: { ramp: 'violet', bias: -0.38, min: 4 },
  gorse: { ramp: 'moss', spec: 0.04, bias: -0.22, min: 3 }, gorseL: { ramp: 'moss', bias: -0.08, min: 2 },
  wood: { ramp: 'wood', spec: 0.08 }, woodB: { ramp: 'wood', bias: -0.12, min: 2 },
  iron: { ramp: 'iron', spec: 0.5, bias: -0.15, min: 2 }, bone: { ramp: 'bone', spec: 0.2, bias: -0.05 },
  hole: { ramp: 'ink', bias: -0.5, min: 6 }, canvas: { ramp: 'sand', spec: 0.03, bias: -0.04, min: 1 }, canvasD: { ramp: 'sand', bias: -0.2, min: 2 },
  mud: { ramp: 'shroud', bias: -0.1, min: 2 },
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

// Cast shadows from the depth map toward the bottom-right (light from the top-left).
function castShadow(fr, { by = 3, maxT = 40, bias = 0.6, elev = 0.45 } = {}) {
  const d = fr.depth; if (!d) return fr;
  const L = [-0.49, -0.67, 0.55], lxy = Math.hypot(L[0], L[1]), ux = L[0] / lxy, uy = L[1] / lxy;
  const out = new Int16Array(fr.px);
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
    const i = y * fr.w + x, z = d[i]; if (z < -1e8 || fr.px[i] < 0 || fr.px[i] === IDX.outline) continue;
    let hit = false;
    for (let t = 1.5; t < maxT; t += 1) {
      const qx = Math.round(x + ux * t), qy = Math.round(y + uy * t); if (qx < 0 || qy < 0 || qx >= fr.w || qy >= fr.h) break;
      const zq = d[qy * fr.w + qx]; if (zq > z + t * elev + bias) { hit = true; break; }
    }
    if (!hit) continue;
    const nm = NAME[fr.px[i]], m = nm && nm.match(/^([a-z]+)\d/); if (!m || !FINE[m[1]]) continue;
    const k = FINE[m[1]].indexOf(nm); out[i] = IDX[FINE[m[1]][clamp(k + by, 0, 8)]];
  }
  fr.px = out; return fr;
}
const R = (S, w, h, o = {}) => castShadow(render(S, w, h, MM, { zmin: -80, zmax: 60, contrast: 1.25, contourDepth: 6, ground: h - 1, ...o }), o.shadow);
const blank = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
// Round 171: props render bigger under a model scale (PROP_K in tools/sprites.mjs), so touch-ups that look at the
// finished frame work in its pixels: px2 paints one 2x2 block there.
const px2 = (fr, x, y, name) => { x = Math.floor(x / 2) * 2; y = Math.floor(y / 2) * 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (x + i >= 0 && y + j >= 0 && x + i < fr.w && y + j < fr.h) fr.px[(y + j) * fr.w + x + i] = IDX[name]; };
const solidAt = (fr, x, y) => x >= 0 && y >= 0 && x < fr.w && y < fr.h && fr.px[y * fr.w + x] >= 0 && fr.px[y * fr.w + x] !== IDX.outline;
// Lichen and moss: recolour a few stone pixels (only on stone) near the base and on the lit top.
function lichen(fr, seed, low = 0.55, k = 0.22) {
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
    const i = y * fr.w + x, nm = NAME[fr.px[i]]; if (!nm || !/^stone\d/.test(nm)) continue;
    const step = +nm.slice(5), n = noise3(x * 0.18 + seed, y * 0.18, seed) * 0.5 + 0.5, base = y / fr.h > low;
    if (n > 1 - k * (base ? 1.6 : 0.6)) fr.px[i] = IDX[`moss${clamp(step + 1, 2, 7)}`];
    else if (n < k * 0.35 && hash(x >> 1, y >> 1, seed) < 0.5) fr.px[i] = IDX[`sand${clamp(step, 2, 6)}`];
  }
  return fr;
}

// ======================================================= standing stone ===
// v 0 a tall slab, v 1 leaning, v 2 short and broad.
function menhir(v) {
  const [W, H] = [[48, 100], [54, 90], [58, 64]][v], A = new Art(W, H), g = H - 5, cx = W / 2 - (v === 1 ? 4 : 0), hgt = [88, 76, 48][v], hw = [14, 13, 20][v], lean = [0.02, 0.17, -0.06][v];
  const P = [[-1, 0], [-1.04, 0.3], [-0.9, 0.62], [-0.82, 0.86], [-0.5, 0.96], [-0.1, 1], [0.3, 0.93], [0.62, 0.86], [0.78, 0.6], [0.92, 0.34], [1, 0]].map(([x, t], i) => [cx + x * hw * (1 - t * 0.12) + (hh(i, v, 3) - 0.5) * 3 + t * hgt * lean, g - t * hgt]), sl = pg(P);
  // one tall face, a narrower one turned from the light, both split and pitted
  A.each(sl, (x, y) => { const t = (g - y) / hgt, m = cx + hw * 0.42 + t * hgt * lean + sin(y * 0.16 + v) * 1.6, side = x > m, n = nz(x * 0.16, y * 0.1, v + 3), q = nz(x * 0.42, y * 0.3, v + 8); A.set(x, y, 'stone', (side ? 5.6 : 3.7) + (n > 0.62 ? 1 : n < 0.3 ? -0.8 : 0) + (q > 0.76 ? 1.3 : 0) + (abs(x - m) < 0.8 ? -1.2 : 0) + (sl(x - 1, y - 1) ? 0 : -1.2) + (y > g - 10 ? 0.8 : 0)); }); A.rim(sl);
  for (let k = 0; k < 4; k++) { let x = cx - hw * 0.5 + k * hw * 0.42, y = g - hgt * (0.25 + hh(k, v, 5) * 0.6); for (let i = 0; i < 9 + hh(k, 2) * 8; i++) { if (sl(x, y) && A.has(round(x), round(y))) { A.set(x, y, 'stone', 7.6); if (sl(x - 1, y)) A.shade(rect(round(x) - 1, round(y), round(x) - 1, round(y)), -0.8); } y += 1; x += (hh(i, k, v) - 0.45) * 1.6; } }
  // cut into the face: an old spiral, or a walking figure with a lantern
  const sx = cx - hw * 0.28 + hgt * 0.62 * lean, sy = g - hgt * 0.62; if (v !== 1) for (let a = 0; a < 13; a += 0.16) { const r = 0.9 + a * (v ? 0.52 : 0.46); A.set(sx + cos(a) * r, sy + sin(a) * r, 'stone', 7); } else { A.fill(rect(sx - 1, sy, sx + 1, sy + 9), 'stone', 7); A.fill(oval(sx, sy - 2, 1.8, 1.8), 'stone', 7.4); A.beam([sx, sy + 2], [sx + 5, sy], 1, { ramp: 'stone', base: 7, rim: false }); A.fill(rect(sx + 5, sy, sx + 6, sy + 2), 'gold', 6); A.beam([sx - 1, sy + 9], [sx - 3, sy + 14], 1, { ramp: 'stone', base: 7, rim: false }); A.beam([sx + 1, sy + 9], [sx + 3, sy + 14], 1, { ramp: 'stone', base: 7, rim: false }); }
  for (let k = 0; k < 3; k++) { const x = cx + [-1, 1, 0.5][k] * (hw + 1), y = g + (k === 2 ? 2 : 0); A.rock(x, y, 5 - k, 3.6 - k * 0.5, { seed: k + v * 5, base: 4.6 }); }
  A.moss(sl, { h: hgt * 0.4, seed: v + 2, amt: 0.5 }); A.each(sl, (x, y, i) => { if (nz(x * 0.3, y * 0.3, v + 30) > 0.8) { A.r[i] = 'sand'; A.s[i] = max(3, A.s[i] - 0.6); } }); A.grass(max(1, floor(cx - hw - 6)), min(W - 2, floor(cx + hw + 7)), g + 3, { seed: v + 1, h: 7 }); return A.frame();
}

// ============================================================ barrow ===
// A long grassy mound with a stone doorway facing the viewer: two uprights, a lintel and a dark way in.
function barrow(v) {
  const W = 224, H = 132, A = new Art(W, H), g = 126, dx = v ? 136 : 102, top = (x) => { const u = (x - 112) / 106; return abs(u) >= 1 ? 999 : g - 92 * Math.pow(1 - u * u, 0.56) - nz(x * 0.06, 1, v) * 9; };
  const mound = (x, y) => y >= top(x) && y <= g + sin(x * 0.12 + v) * 1.4; mound.bb = [4, 16, 219, g + 2];
  // turf in overlapping tufts, following the curve of the hill; the light comes over its left shoulder
  A.each(mound, (x, y) => { const u = (x - 112) / 106, d = y - top(x), j = floor((y + u * u * 26 + nz(x * 0.09, 2, v) * 7) / 6), c = x + (j % 2) * 3 + floor(hh(j, v, 5) * 6), n = floor(c / 6), f = c - n * 6, vv = (y + u * u * 26 + nz(x * 0.09, 2, v) * 7) - j * 6, t = hh(n, j, v + 2);
    let q = 5 + u * 1.7 + d * 0.012 + (t - 0.5) * 1.5 + (nz(x * 0.03, y * 0.05, v + 6) - 0.5) * 2; if (vv > 4 && abs(f - 3) > 1 + t * 1.4) q += 1.5; else if (vv < 1.4) q -= 0.9; if (d < 4) q -= 1.4; A.set(x, y, 'grass', q); }); A.rim(mound);
  A.each(mound, (x, y, i) => { if (nz(x * 0.045, y * 0.08, v + 14) > 0.66 && abs(x - dx) > 40 && hh(x >> 1, y >> 1, v) > 0.4) { A.r[i] = hh(x >> 1, y >> 1, 9) > 0.5 ? 'violet' : 'shroud'; A.s[i] = 6 + hh(x >> 1, y >> 1, 3) * 2; } }); // heather, dark
  for (let k = 0; k < 26; k++) { const x = 16 + k * 7.6 + hh(k, v) * 5; A.grass(floor(x), floor(x) + 4, floor(top(x)) + 3, { seed: k + v, h: 7, n: 0.8, base: 5 }); }
  // the way in: earth cut back, two uprights, a lintel, dark
  const cutE = pg([[dx - 38, g], [dx - 32, g - 60], [dx - 18, g - 72], [dx + 18, g - 72], [dx + 32, g - 60], [dx + 38, g]]); A.strata(cutE, { ramp: 'earth', base: 7, bed: 11, seed: v + 3, crackN: 4 }); A.rim(cutE); A.each(cutE, (x, y) => { if (y < g - 60 + hh(x, 2) * 9) A.set(x, y, 'grass', 6 + hh(x, y >> 2) * 2); });
  const D = pg([[dx - 12, g + 1], [dx - 11, g - 44], [dx + 11, g - 44], [dx + 12, g + 1]]); A.fill(D, 'ink', 0); A.each(D, (x, y) => { if (y > g - 9) A.set(x, y, 'earth', 8); }); A.dot(dx - 3, g - 27, 'flame1'); A.dot(dx + 2, g - 26, 'flame1'); A.dot(dx - 3, g - 26, 'flame3'); A.dot(dx + 2, g - 25, 'flame3');
  for (const s of [-1, 1]) { const x = dx + s * 19, u = pg([[x - 9, g + 1], [x - 8, g - 30], [x - 6, g - 47], [x + 6, g - 47], [x + 8, g - 26], [x + 9, g + 1]]); A.strata(u, { base: s < 0 ? 3.8 : 5, bed: 17, seed: s + v + 4, crackN: 2 }); A.rim(u); }
  const li = pg([[dx - 32, g - 46], [dx - 33, g - 57], [dx - 20, g - 62], [dx + 16, g - 60], [dx + 31, g - 58], [dx + 33, g - 47]]); A.strata(li, { base: 3.6, bed: 16, seed: v + 9, crackN: 3 }); A.rim(li); for (const k of [-1, 0, 1]) for (let a = 0; a < 9; a += 0.2) A.set(dx + k * 17 + cos(a) * (0.6 + a * 0.4), g - 53 + sin(a) * (0.6 + a * 0.4), 'stone', 7);
  for (let k = 0; k < 12; k++) { const x = 20 + k * 17 + hh(k, v, 2) * 6; if (abs(x - dx) < 42) continue; A.rock(x, g - 2, 8 + hh(k, 3) * 3, 6 + hh(k, 4) * 2, { seed: k + v * 13, base: 4.6 }); } if (!v) A.rock(dx + 50, g - 2, 19, 7, { seed: 77, base: 4 });
  A.moss(rect(dx - 34, g - 62, dx + 34, g), { h: 40, seed: v + 5, amt: 0.5 }); A.grass(8, dx - 16, g + 4, { seed: v, h: 7 }); A.grass(dx + 16, 216, g + 4, { seed: v + 2, h: 7 }); return A.frame();
}

// ============================================================= cairn ===
function cairn() {
  const A = new Art(42, 48), g = 43; [[6, 0, 7, 5], [36, 0, 6, 5], [15, 1, 8, 6], [27, 1, 9, 6], [11, -8, 7, 5], [30, -8, 7, 5], [20, -8, 8, 5], [16, -16, 7, 5], [26, -16, 6, 5], [21, -24, 6, 5], [21, -32, 4, 4]].forEach(([x, y, rx, ry], k) => A.rock(x, g + y, rx, ry, { seed: k + 5, base: 4 + (x > 24 ? 0.8 : 0) }));
  // finger-bells still hung in the gaps
  for (const [x, y] of [[13, 33], [25, 24], [30, 38]]) { A.dot(x, y, 'sand2'); A.fill(rect(x - 1, y + 1, x + 1, y + 2), 'gold', 5); A.dot(x - 1, y + 1, 'gold1'); A.dot(x, y + 3, 'ink0'); } A.moss(rect(0, 0, 41, g + 3), { h: 22, seed: 4, amt: 0.52 }); A.grass(3, 39, g + 4, { seed: 2, h: 5 }); return A.frame();
}

// ============================================================ gorse ===
// A spiky dark bush with yellow flowers.
function gorse(v) {
  const [W, H] = [[50, 36], [40, 32]][v], A = new Art(W, H), g = H - 4, cx = W / 2; A.leaves(v ? [[cx, 16, 10, 1.6], [cx - 9, 21, 9, 0.8], [cx + 9, 21, 9, 1.2], [cx, 22, 9, 0]] : [[cx - 3, 13, 11, 1.6], [cx + 9, 16, 11, 1.8], [cx - 14, 22, 9, 0.8], [cx + 15, 23, 9, 1.4], [cx, 23, 11, 0]], { base: 5.6, seed: v + 3, size: 3 });
  for (let k = 0; k < 26; k++) { const x = floor(4 + hh(k, 1, v) * (W - 8)), y = floor(4 + hh(k, 2, v) * (H - 12)); if (!A.has(x, y)) continue; if (k % 3) { A.dot(x, y, x + y < W * 0.8 ? 'gold2' : 'gold4'); A.dot(x, y + 1, 'gold3h'); } else if (!A.has(x, y - 3)) A.beam([x, y], [x + (k % 2 ? 2 : -2), y - 4], 1, { ramp: 'grass', base: 6, rim: false }); }
  A.grass(5, W - 6, g + 3, { seed: v, h: 5 }); return A.frame();
}

// =========================================================== boulder ===
function boulder(v) {
  const [W, H] = [[44, 34], [31, 23]][v], A = new Art(W, H), g = H - 5; if (!v) A.rock(12, g - 5, 10, 9, { seed: 3, base: 5 }); A.rock(W * (v ? 0.5 : 0.56), g - H * 0.32, W * (v ? 0.42 : 0.36), H * 0.46, { seed: v + 11, base: 3.8 }); if (!v) A.rock(37, g - 1, 6, 4.4, { seed: 8, base: 5 }); A.rock(W * 0.3, g + 1, 4.6, 3, { seed: v + 6, base: 4.4 });
  A.moss(rect(0, 0, W - 1, g + 3), { h: H * 0.7, seed: v + 3, amt: 0.5 }); A.grass(2, W - 3, g + 4, { seed: v, h: 5 }); return A.frame();
}

// ======================================================= dry-stone wall ===
// One length of a low wall of piled stones, made to repeat side by side (64 px).
function drywall(v) {
  const A = new Art(64, 34), g = 31, put = (x, y, rx, ry, k, b) => { for (const o of [-64, 0, 64]) A.rock(x + o, y, rx, ry, { seed: k, base: b }); };
  A.fill(rect(0, 9, 63, g), 'ink', 1); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { const n = j * 7 + k + v * 31; put(k * 10.667 + (j % 2) * 5.3 + hh(n, 1) * 2, g - 3 - j * 5.8, 5.8 + hh(n, 2) * 1.2, 3.7, n, 3.8 + hh(n, 3) * 1.6 + (3 - j) * 0.3); }
  for (let k = 0; k < 8; k++) put(k * 8 + 3, 6 + hh(k, v, 4) * 2, 3.4, 5.4, k + v * 9 + 60, 3.4 + hh(k, 5)); // the coping, stones on edge
  A.moss(rect(0, 0, 63, g + 1), { h: 26, seed: v + 5, amt: 0.44 }); A.grass(0, 63, g + 2, { seed: v + 3, h: 5, n: 0.5 }); const f = A.frame({ line: false }); return f;
}

// ============================================================ gibbet ===
// A post with an arm, a chain and an iron cage holding old bones.
// Round 193: the thing in the cage is all cloth and dark; it still looks out.
function gibbet() {
  const A = new Art(64, 118), g = 114, px = 14;
  A.beam([px, 24], [px + 17, 9], 4, { base: 6 }); A.beam([px, 4], [px, g], 7, { base: 5, seed: 3 }); A.beam([px - 7, 7], [58, 7], 6, { base: 4.6, seed: 8 }); A.beam([px - 10, g], [px - 1, g - 15], 4, { base: 5.6 }); A.beam([px + 11, g], [px + 2, g - 15], 4, { base: 6.2 }); for (const y of [16, 60, 90]) A.fill(rect(px - 3, y, px + 3, y + 1), 'iron', 6);
  const cx = 47; A.part('hang', (A) => { for (let y = 10; y < 28; y += 4) { A.fill(rect(cx - 1, y, cx + 1, y + 2), 'iron', 5); A.dot(cx, y + 1, 'ink1'); A.dot(cx, y + 3, 'iron3h'); }
  A.fill(rect(cx - 9, 34, cx + 9, 74), 'ink', 1); const bod = pg([[cx - 6, 74], [cx - 7, 56], [cx - 4, 48], [cx + 3, 46], [cx + 7, 54], [cx + 6, 74]]); A.fill(bod, 'shroud', 5, (x, y) => (x - cx) * 0.16 - sin(x * 1.3) * 0.8); A.fill(oval(cx + 1, 45, 5, 6), 'shroud', 5, (x) => (x - cx) * 0.2); A.fill(oval(cx + 2, 46, 3, 4), 'ink', 0); A.dot(cx + 1, 45, 'flame1'); A.dot(cx + 3, 46, 'flame2'); A.beam([cx + 5, 58], [cx + 12, 66], 2, { ramp: 'bone', base: 4 }); for (let k = 0; k < 3; k++) A.dot(cx + 12 + (k === 1 ? 1 : 0), 67 + k, 'bone3');
  const w = (y) => (y < 38 ? 4 + (y - 28) * 0.6 : 10); for (let y = 28; y <= 76; y++) for (const q of [-1, -0.36, 0.36, 1]) { const x = cx + q * w(y); A.set(x, y, 'iron', q < 0 ? 4 : 6); } for (const y of [38, 56, 75]) { A.fill(rect(cx - 11, y, cx + 11, y + 2), 'iron', 5, (x, Y) => (Y === y ? -1.4 : Y === y + 2 ? 1.8 : 0) + (x - cx) * 0.08); A.rim(rect(cx - 11, y, cx + 11, y + 2)); } A.stain(cx - 4, 79, 1, 1); for (let k = 0; k < 3; k++) A.dot(cx - 5 + k * 5, 80 + k * 3, 'blood2h'); });
  A.moss(rect(0, 60, 30, g), { h: 40, seed: 3, amt: 0.5 }); A.grass(2, 30, g + 2, { seed: 2, h: 6 }); for (const x of [4, 27]) A.rock(x, g, 4, 3, { seed: x, base: 4.6 }); return A.frame();
}

// ============================================================== tent ===
// A shepherd's ridge tent of patched canvas, its flap tied back.
function tent() {
  const A = new Art(84, 64), g = 60, ax = 42; A.beam([ax - 2, 10], [ax + 5, 0], 2, { base: 5 }); A.beam([ax + 2, 10], [ax - 5, 0], 2, { base: 5.4 });
  const L = pg([[ax, 5], [6, g], [ax - 9, g]]), R0 = pg([[ax, 5], [ax + 9, g], [78, g]]), O = pg([[ax, 9], [ax - 11, g], [ax + 11, g]]); A.hole(O, { depth: 0, eyes: [ax - 3, 46, 'ember2', 4] });
  for (const [f, s] of [[L, 0], [R0, 1]]) { A.rim(f); A.each(f, (x, y) => { const u = (x - ax) / max(2, (y - 4)), w = sin(u * 13 + (s ? 1 : 0)), n = nz(x * 0.12, y * 0.14, 5); A.set(x, y, 'sand', (s ? 5.8 : 4.4) - w * 0.9 + (n > 0.64 ? 1.2 : 0) + (y > g - 6 ? 1 : 0) + (floor(y / 13) !== floor((y + 1) / 13) ? 1.3 : 0)); }); }
  const p = rect(19, 41, 27, 49); A.fill(p, 'shroud', 5, (x, y) => (x === 19 || y === 41 ? -1.2 : 0)); A.rim(p); for (const [a, b] of [[[ax, 6], [3, g + 1]], [[ax, 6], [81, g + 1]]]) A.beam(a, b, 1, { ramp: 'sand', base: 6, rim: false }); for (const x of [3, 80]) A.beam([x, g - 5], [x + (x < 40 ? 2 : -2), g + 2], 2, { base: 5 }); for (const s of [-1, 1]) A.beam([ax + s * 2, 10], [ax + s * 12, g], 2, { ramp: 'sand', base: 4.6, rim: false }); A.moss(rect(4, 40, 80, g), { h: 12, seed: 5, amt: 0.4 }); A.grass(6, 30, g + 2, { seed: 2 }); A.grass(56, 78, g + 2, { seed: 3 }); return A.frame();
}

// ============================================================ wagon ===
// The lost convoy's wagon: its back wheel broken, so the bed has dropped to the ground at the back; the front wheel
// still stands. Sacks lie in the bed and on the ground, and the shafts point up at the sky.
function wagon() {
  const A = new Art(128, 84), g = 80, P = (x, y) => [22 + x * 0.98 + y * 0.1, 62 + y * 0.98 - x * 0.2]; // tipped over onto its broken corner
  for (const y of [-22, -14]) A.beam(P(70, y), P(104, y - 14), 3, { base: 5, seed: y + 40 });
  const bed = pg([P(0, 0), P(0, -20), P(76, -22), P(78, 0)]); A.each(bed, (x, y) => { const X = (x - 22) * 0.98 - (y - 62) * 0.2, Y = (y - 62) * 0.98 + (x - 22) * 0.2 + 22, b = floor(Y / 6), v = Y - b * 6, n = hh(b, floor((X + b * 17) / 30), 3); A.set(x, y, 'wood', 5 + (n - 0.5) * 1.8 + (v < 1 ? -1 : v > 5 ? 2.6 : 0) + (hh(floor(X / 6), floor(Y), 4) > 0.76 ? 0.9 : 0)); }); A.rim(bed); for (const x of [4, 38, 72]) A.beam(P(x, 2), P(x, -26), 4, { base: 4.6, seed: x }); const br = pg([P(48, -8), P(54, -16), P(62, -11), P(60, -4), P(52, -2)]); A.hole(br, { eyes: [...P(53, -9).map(round), 'ember1', 3], depth: 0 });
  // the load: sacks, and something long wrapped in cloth
  const roll = pg([P(8, -22), P(12, -31), P(50, -33), P(56, -25), P(50, -21)]); A.fill(roll, 'cloth', 5, (x, y) => { const X = (x - 22) * 0.98 - (y - 62) * 0.2; return (floor(X / 7) !== floor((X + 1) / 7) ? 2 : 0) + ((y - 62) + (x - 22) * 0.2 + 30) * 0.26; }); A.rim(roll); for (const x of [18, 34, 46]) A.beam(P(x, -20), P(x + 2, -33), 1.6, { ramp: 'sand', base: 5, rim: false });
  const sack = (x, y, r, k) => { const f = oval(x, y, r, r * 0.76); A.rim(f); A.fill(f, 'sand', 5, (X, Y) => (X - x + (Y - y) * 1.4) / r * 1.7 + (hh(X, Y >> 1, k) > 0.8 ? 0.9 : 0)); A.beam([x - 2, y - r * 0.8], [x + 2, y - r * 0.8 - 3], 2.4, { ramp: 'sand', base: 5 }); }; sack(74, 23, 8, 1); sack(12, 73, 9, 2); sack(28, 77, 7, 3); for (let k = 0; k < 18; k++) A.dot(34 + floor(hh(k, 1) * 16), 78 + floor(hh(k, 2) * 4), 'sand4');
  const wx = 84, wy = 58; const ring = but(oval(wx, wy, 20, 21), oval(wx, wy, 15, 16)); for (let k = 0; k < 5; k++) { const a = k * PI / 5 + 0.3; A.beam([wx - cos(a) * 17, wy - sin(a) * 18], [wx + cos(a) * (k === 2 ? 4 : 17), wy + sin(a) * (k === 2 ? 4 : 18)], 3, { base: 5.4, seed: k }); } A.rim(ring); A.fill(ring, 'wood', 5, (x, y) => { const a = Math.atan2(y - wy, x - wx); return cos(a + 2.3) * -1.4 + (floor((a + 4) * 2.2) !== floor((a + 4.06) * 2.2) ? 2.4 : 0) + (Math.hypot(x - wx, y - wy) > 19 ? 1 : 0); }); A.fill(oval(wx, wy, 4, 4), 'iron', 4, (x, y) => (x - wx + y - wy) * 0.4); A.rim(oval(wx, wy, 4, 4));
  A.moss(rect(20, 40, 104, g), { h: 26, seed: 6, amt: 0.44 }); A.grass(46, 104, g + 2, { seed: 4, h: 7, n: 0.5 }); return A.frame();
}

// ======================================================= thorn tree ===
// A wind-bent hawthorn: a leaning trunk and a crown of black thorny twigs swept one way.
function thorn(v) {
  const A = new Art(162, 162), g = 157, tips = A.tree(v ? 66 : 70, g, 150, 9, { seed: v * 7 + 5, base: 5.6, ramp: 'wood', lean: v ? 0.34 : 0.24, spread: 0.6, depth: 5, fork: 0.38 }); A.moss(rect(30, 90, 130, g), { h: 60, seed: v + 3, amt: 0.6 });
  tips.forEach(([x, y], k) => { if (k % 9 === 0) { const l = 6 + hh(k, v) * 9; for (let i = 0; i < l; i++) { A.set(x, y + i, 'blood', 5 + (i % 3) * 0.8); if (i > 1) A.set(x + 1, y + i, 'blood', 7); } } }); // rags tied on for the dead
  A.grass(48, 92, g + 3, { seed: v, h: 7 }); return A.frame();
}

// ============================================================ sheep ===
// A moor sheep in a thick grey-cream fleece, dark face and legs; v 0 grazing (head down), v 1 looking up.
MM.wool = { ramp: 'bone', spec: 0.04, bias: -0.04, min: 1 }; MM.woolD = { ramp: 'bone', bias: -0.2, min: 2 }; MM.face = { ramp: 'ink', spec: 0.1, bias: 0.2, min: 2 };
function sheep(v) {
  const W = 40, H = 30, S = new View(), G = groundY(H, 4), cx = 18;
  for (const [dx, dz] of [[-7, -2], [-6, 2.5], [7, -2], [8, 2.5]]) S.add(capsule([cx + dx, G - 9, dz], [cx + dx + 0.5, G - 0.8, dz], 1.4, 1.1, 'face'), 0.3);
  S.add(bumpy(ellipsoid([cx, G - 14, 0], [12, 7.5, 7], 'wool'), 1.1, 0.55, v + 3), 0);
  S.add(bumpy(ellipsoid([cx - 6, G - 16, 0], [5.5, 5, 5.5], 'woolD'), 0.9, 0.6, v + 5), 2);
  const hx = cx + 12, hy = v ? G - 20 : G - 9;
  S.add(capsule([cx + 8, G - 15, 0], [hx, hy, 0], 3.2, 2.8, 'face'), 1.4);
  S.add(ellipsoid([hx + 2, hy + 1, 0], [3.8, 2.8, 2.6], 'face'), 1);
  for (const z of [-2.6, 2.6]) S.add(ellipsoid([hx - 1, hy - 1.6, z], [1.8, 0.9, 1.4], 'face'), 0.4);
  const fr = R(S, W, H);
  dot(fr, hx + 2, hy, 'bone1');
  return fr;
}

// ============================================= ground bits (baked flat) ===
// Heather: a small clump of purple flowers on dark stems.
function heather(v) {
  const W = 18, H = 12, fr = blank(W, H);
  for (let k = 0; k < 22; k++) {
    const a = hash(k, 1, v) * Math.PI * 2, r = Math.sqrt(hash(k, 2, v)) * 7, x = Math.round(9 + Math.cos(a) * r), y = Math.round(7 + Math.sin(a) * r * 0.55);
    const c = y < 5 ? 'violet2' : hash(k, 3, v) < 0.5 ? 'violet3' : 'rose3';
    dot(fr, x, y, c); dot(fr, x, y + 1, 'moss6');
  }
  return fr;
}
// Grass: tall moor grass in a tuft.
function tuft(v) {
  const W = 14, H = 12, fr = blank(W, H);
  for (let k = 0; k < 7; k++) { const x = 3 + Math.floor(hash(k, 1, v) * 8), h = 4 + Math.floor(hash(k, 2, v) * 6), lean = hash(k, 3, v) < 0.5 ? -1 : 1; for (let d = 0; d < h; d++) dot(fr, x + (d > h * 0.6 ? lean : 0), H - 1 - d, d > h - 2 ? 'sand4' : d > h * 0.5 ? 'moss4' : 'moss5'); }
  return fr;
}
// A flat patch of peat mud with a puddle.
function mudpatch(v) {
  const W = 36, H = 18, fr = blank(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), d = dx * dx + dy * dy + noise3(x * 0.25 + v, y * 0.25, v) * 0.35;
    if (d > 1) continue; fr.px[y * W + x] = IDX[d < 0.25 ? (y < H / 2 ? 'sea4' : 'sea5') : d < 0.7 ? 'shroud5' : 'shroud4'];
  }
  return fr;
}

export default {
  moor: {
    menhir: () => [0, 1, 2].map(menhir),
    barrow: () => [0, 1].map(barrow),
    cairn: () => [cairn()],
    gorse: () => [0, 1].map(gorse),
    boulder: () => [0, 1].map(boulder),
    drywall: () => [0, 1].map(drywall),
    gibbet: () => [gibbet()],
    tent: () => [tent()],
    wagon: () => [wagon()],
    sheep: () => [0, 1].map(sheep),
    thorn: () => [0, 1].map(thorn),
    heather: () => [0, 1, 2].map(heather),
    tuft: () => [0, 1, 2].map(tuft),
    mudpatch: () => [0, 1].map(mudpatch),
  },
};
