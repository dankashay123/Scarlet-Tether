// The Saltreach (round 174, sheet 'salt'): the fourth region, the coast. The Lantern Chapel on its cliff (the way
// down to Our Lady of Nails), fishers' huts, boats and a wreck, net racks, sea stacks, salt pans, marram grass. Also
// the belfry's bell frames (chapter 5), Vael's gate towers, and two small creatures (a frog for the fen, a gull for the
// coast). Helpers are the fen's (tools/models/fen.mjs). Sizes follow the Saint (about 52 px head to feet).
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


FM.chalk = { ramp: 'bone', spec: 0.03, bias: -0.1, min: 1 }; FM.chalkD = { ramp: 'stone', bias: -0.05, min: 1 }; FM.turfS = { ramp: 'moss', spec: 0.02, bias: -0.2, min: 2 };
FM.hull = { ramp: 'wood', spec: 0.05, bias: -0.14, min: 2 }; FM.pitch = { ramp: 'ink', spec: 0.1, bias: 0, min: 3 }; FM.net = { ramp: 'sand', bias: -0.2, min: 2 };
FM.lamp = { ramp: 'gold', spec: 0.6, min: 0 }; FM.frog = { ramp: 'moss', spec: 0.3, bias: 0.05, min: 1 }; FM.gull = { ramp: 'bone', spec: 0.2, min: 0 };

// ======================================================= lantern chapel ===
// A small whitewashed chapel on the cliff with a lantern tower: an open lamp room at the top, always lit. Its door is
// the way down.
function chapel() {
  const A = new Art(176, 196), g = 192, roof = pg([[26, 134], [38, 92], [126, 90], [134, 134]]), wall = rect(33, 130, 128, g), tw = rect(118, 60, 152, g), lamp = rect(121, 34, 149, 58);
  // the nave: rough coursed stone under a slate roof that has let go in places
  A.stones(wall, { base: 4.4, seed: 3, bw: 12, bh: 6, worn: 0.14, gone: 0.03, k: (x, y) => (y < 140 ? (140 - y) * 0.28 : 0) + (x > 108 ? 1.1 : 0) + max(0, y - 178) * 0.05 });
  for (const x of [36, 112]) { const b = pg([[x - 1, 146], [x + 4, 140], [x + 9, 146], [x + 11, g + 1], [x - 3, g + 1]]); A.stones(b, { base: 3.6, seed: x, bw: 9, bh: 6 }); A.rim(b); }
  A.shingles(roof, { base: 4.6, seed: 5, row: 6, w: 7, gone: 0.05, sag: (x) => sin((x - 26) / 108 * PI) * 3, slant: (x, y) => (x - 80) * (y - 92) * 0.003, k: (x, y) => (x - 80) * 0.012 + (y > 129 ? 1 : 0) }); A.rim(roof);
  A.beam([26, 135], [134, 135], 3, { base: 6.4 }); for (let x = 38; x < 126; x += 6) A.set(x, 91 + round(sin((x - 38) / 88 * PI) * 3), 'slate', 2);
  // the way down: a stone door, its boards standing open on the dark
  const D = arch(78, g, 11, 46), Dd = arch(78, g, 9, 42); A.fill(D, 'stone', 7); A.surround(D, { w: 5, seed: 2, base: 3.4 }); A.hole(Dd, { eyes: [75, 172, 'gold1', 4] }); for (let i = 0; i < 3; i++) A.stones(rect(62 - i * 2, g + i, 94 + i * 2, g + i), { base: 3 + i });
  for (const x of [54, 101]) { const w = arch(x, 170, 4, 24), wd = arch(x, 169, 3, 22); A.surround(w, { w: 3, seed: x, base: 3.6 }); A.hole(w); A.hole(wd, { fire: 0.7 }); A.bars(wd, { w: 3 }); A.stain(x - 3, 172, 14, x); A.stain(x + 2, 172, 9, x + 1); }
  // the tower and its lamp room
  A.stones(tw, { base: 4, seed: 9, bw: 11, bh: 7, worn: 0.12, k: (x, y) => (x - 118) / 34 * 2.2 - 0.6 + (y < 66 ? 1.6 : 0) }); A.rim(tw);
  const slit = rect(133, 96, 136, 112); A.surround(slit, { w: 3, seed: 1, base: 3.4 }); A.hole(slit, { fire: 0.6 }); A.stain(135, 114, 22, 4); A.stain(126, 66, 26, 6); A.stain(146, 66, 18, 8);
  A.fill(lamp, 'ink', 2); const cx = 135; A.each(lamp, (x, y) => { const d = Math.hypot((x - cx) * 0.9, y - 46) + nz(x * 0.4, y * 0.4, 2) * 3; if (d < 13) A.set(x, y, d < 4 ? 'gold' : 'ember', d < 4 ? 0 : 1 + d * 0.52); });
  for (let x = 121; x <= 149; x += 7) A.beam([x, 33], [x, 59], 3, { ramp: 'iron', base: 5.4, rim: false }); A.beam([120, 47], [150, 47], 1.4, { ramp: 'iron', base: 6, rim: false });
  for (const [y, w] of [[60, 19], [33, 18]]) { const b = rect(cx - w, y - 2, cx + w, y + 2); A.stones(b, { base: 3, bw: 8, bh: 5, seed: y }); A.rim(b); }
  const cap = pg([[115, 31], [133, 5], [137, 5], [155, 31]]); A.shingles(cap, { base: 4.8, seed: 8, row: 4, w: 5, gone: 0.03, k: (x, y) => (x - cx) / (6 + (y - 5) * 0.7) * 1.5 }); A.rim(cap); A.beam([cx, 6], [cx, -1], 2, { ramp: 'iron', base: 5 }); A.beam([cx - 3, 2], [cx + 3, 2], 1.6, { ramp: 'iron', base: 5 });
  A.moss(wall, { h: 22, seed: 4, amt: 0.44 }); A.moss(tw, { h: 40, seed: 6, amt: 0.34 }); A.moss(roof, { h: 12, seed: 2, amt: 0.3 }); A.grass(30, 60, g + 2, { seed: 1, h: 6 }); A.grass(98, 156, g + 2, { seed: 2, h: 7 });
  return A.frame();
}

// ============================================================ fisher hut ===
// v 0 lived in, turf held down by stones on ropes; v 1 left: the door gone, the roof fallen in at one end.
function hut(v) {
  const A = new Art(120, 104), g = 101, wall = pg([[19, 62], [99, 62], [101, g + 1], [16, g + 1]]), R0 = pg(v ? [[10, 66], [22, 34], [44, 27], [62, 30], [70, 42], [84, 40], [100, 52], [107, 66]] : [[9, 66], [20, 36], [40, 27], [78, 26], [97, 35], [108, 66]]);
  A.stones(wall, { base: 4.6, seed: v * 7 + 2, bw: 12, bh: 7, vary: 2.2, worn: 0.1, gone: 0.05, k: (x, y) => (y < 73 ? (73 - y) * 0.28 : 0) + (x > 84 ? 1 : 0) });
  const dx = v ? 42 : 74, wx = v ? 78 : 38, D = rect(dx - 8, 70, dx + 8, g), W = rect(wx - 6, 74, wx + 6, 85);
  A.beam([dx - 11, 68], [dx + 11, 68], 4, { base: 5.4, seed: 2 }); if (v) { A.hole(D, { eyes: [dx - 2, 82, 'flame1', 4] }); A.beam([dx + 9, g], [dx + 15, 74], 5, { base: 5.6 }); } else { A.door(D, { seed: 4 }); A.beam([dx - 10, 69], [dx - 10, g], 2.6, { base: 5.6 }); A.beam([dx + 10, 69], [dx + 10, g], 2.6, { base: 6.2 }); }
  A.beam([wx - 9, 72], [wx + 9, 72], 3, { base: 5.4 }); A.hole(W, { fire: v ? 0 : 0.95 }); A.bars(W, { w: 6, ramp: 'wood', s: 7 }); A.beam([wx - 9, 87], [wx + 9, 87], 2.6, { base: 4.8 }); A.stain(wx - 4, 89, 8, 3);
  A.thatch(R0, { ramp: 'grass', base: 5.4, row: 12, seed: v + 3, slant: (x, y) => (x - 58) * (y - 26) * 0.006, k: (x, y) => (x > 88 ? 0.9 : 0) - (y < 36 ? 0.7 : 0) }); A.rim(R0);
  A.shade(R0, (x, y) => (nz(x * 0.1, y * 0.14, v + 9) > 0.6 ? 1.3 : 0)); // worn, darker places in the turf
  if (v) { const pit = pg([[62, 31], [71, 43], [84, 41], [92, 50], [84, 58], [68, 56], [60, 44]]); A.hole(pit); for (const [a, b] of [[[66, 34], [70, 57]], [[76, 42], [80, 58]], [[86, 44], [88, 54]]]) A.beam(a, b, 2.6, { base: 6 }); }
  for (let k = 0; k < (v ? 2 : 4); k++) { const x = 26 + k * 21, t = 30; A.beam([x + 4, t], [x, 68], 1.2, { ramp: 'sand', base: 5.6, rim: false }); A.beam([x, 60], [x, 70], 1, { ramp: 'sand', base: 6, rim: false }); A.rock(x, 72, 4.4, 3.6, { seed: k + v, base: 4 }); }
  if (!v) { const c = rect(84, 20, 93, 33); A.stones(c, { base: 4.4, bw: 6, bh: 4, seed: 3 }); A.rim(c); A.fill(rect(86, 19, 91, 20), 'ink', 1); }
  A.moss(wall, { h: 14, seed: v + 5, amt: 0.42 }); A.grass(14, dx - 10, g + 2, { seed: v, h: 6 }); A.grass(dx + 10, 104, g + 2, { seed: v + 4, h: 6 });
  return A.frame();
}

// ================================================================ boats ===
// v 0 a boat upturned on the shingle, strakes sprung, one stove in; v 1 the ribs of a wreck.
function boat(v) {
  const A = new Art(120, 60), g = 56;
  if (!v) {
    const hull = (x, y) => { const u = (x - 58) / 50; return abs(u) < 1 && y <= g && y >= g - 27 * Math.pow(1 - u * u, 0.62); }; hull.bb = [6, 26, 110, g];
    A.each(hull, (x, y) => { const u = (x - 58) / 50, H = 27 * Math.pow(1 - u * u, 0.62), t = (g - y) / max(1, H), q = (1 - t) * 5.2, j = floor(q), f = q - j, n = floor((x + j * 23) / 27), end = (x + j * 23) % 27 === 0, tn = 4.4 + j * 0.45 + (hh(n, j, 2) - 0.5) * 1.7 + u * 0.8; A.set(x, y, 'wood', f < 0.2 ? tn - 1.2 : f > 0.8 ? 8 : end ? 7.6 : tn + (hh(floor(x / 6), j * 3 + floor(f * 4), 4) > 0.74 ? 1 : 0)); if ((x + j * 23) % 27 === 2 && f > 0.4 && f < 0.7) A.dot(x, y, 'iron2h'); });
    A.rim(hull); const br = pg([[70, 38], [78, 35], [86, 40], [88, 47], [80, 50], [73, 46]]); A.hole(br, { eyes: [77, 43, 'flame1', 4] }); for (const [a, b] of [[[72, 36], [74, 48]], [[84, 37], [82, 50]]]) A.beam(a, b, 2, { base: 6.4 });
    const keel = []; for (let x = 12; x <= 104; x++) { const u = (x - 58) / 50, y = g - 27 * Math.pow(1 - u * u, 0.62); for (let d = -2; d < 1; d++) A.set(x, y + d, 'wood', 4 + d + (d === 0 ? 3 : 0)); } A.moss(hull, { h: 16, seed: 4, amt: 0.42 }); A.each(hull, (x, y) => { if (y > g - 5 && hh(x >> 1, y >> 1, 6) > 0.84) A.set(x, y, 'bone', 4 + hh(x, y)); });
  } else {
    A.beam([8, g - 4], [104, g - 8], 6, { base: 6, seed: 1 });
    for (let k = 0; k < 8; k++) { const x = 18 + k * 11, l = 30 - abs(k - 3) * 3.4 - (k === 5 ? 12 : 0), P = []; for (let i = 0; i <= 6; i++) { const t = i / 6; P.push([x - 7 * sin(t * PI * 0.9) + 2 * t, g - 6 - t * l]); } for (let i = 0; i < 6; i++) A.beam(P[i], P[i + 1], 4.4 - i * 0.4, { base: 4.6 + (k % 2) * 0.8, seed: k * 7 + i, rim: true }); for (let i = 0; i < 6; i++) A.beam(P[i], P[i + 1], 4.4 - i * 0.4, { base: 4.6 + (k % 2) * 0.8, seed: k * 7 + i, rim: false }); }
    for (const [a, b] of [[[14, 40], [62, 36]], [[30, 30], [52, 28]], [[62, 44], [98, 40]]]) A.beam(a, b, 4, { base: 5.4, seed: a[0] }); A.beam([100, g - 4], [112, 10], 6, { base: 5, seed: 9 }); A.beam([110, 12], [116, 9], 4, { base: 5 });
    A.moss(rect(0, 30, 119, g + 2), { h: 24, seed: 3, amt: 0.4 }); for (let k = 0; k < 6; k++) A.rock(12 + k * 18 + hh(k, 2) * 6, g - 1, 5 + hh(k, 3) * 3, 4, { seed: k + 20, base: 5 });
  }
  return A.frame();
}

// ============================================================ net rack ===
function netrack() {
  const W = 92, H = 70, S = new View(), G = groundY(H, 8), cx = 44;
  for (const x of [cx - 34, cx + 34]) S.add(rod([x, G, 0], [x, G - 58, 0], 1.6, 'woodB'), 0.2);
  S.add(rod([cx - 36, G - 56, 0], [cx + 36, G - 56, 0], 1.2, 'woodB'), 0.2);
  const fr = R(S, W, H);
  for (let k = 0; k <= 12; k++) { const x = cx - 32 + k * 5.4; pline(fr, x, G - 55, x + (k % 2 ? 2 : -2), G - 18 - Math.sin(k) * 4, 'sand3'); }
  for (let j = 0; j < 6; j++) { const y = G - 52 + j * 6; pline(fr, cx - 32, y + (j > 3 ? 3 : 0), cx + 32, y, 'sand3h'); }
  for (let k = 0; k < 4; k++) dot(fr, cx - 20 + k * 13, G - 30 + (k % 2) * 6, 'stone2');
  return fr;
}

// =========================================================== sea stack ===
function stack(v) {
  const W = [70, 96][v], H = [110, 84][v], A = new Art(W, H), cx = W / 2, g = H - 6, top = 9;
  // Beds of pale rock, each jutting or worn back from the next, narrowing to a turfed head.
  const half = (y) => { const t = (y - top) / (g - top), bed = floor((y + 3) / 9), jut = (hh(bed, v, 3) - 0.4) * (v ? 9 : 7); return (v ? 20 : 12) + t * (v ? 20 : 15) + jut + (nz(y * 0.5, v, 4) - 0.5) * 3 - ((y + 3) % 9 > 7 ? 2 : 0); };
  const L = (y) => cx - half(y) * (0.92 + hh(floor(y / 13), v, 6) * 0.12), R0 = (y) => cx + half(y) * (0.9 + hh(floor(y / 11), v, 8) * 0.14);
  const rock = (x, y) => y >= top && y <= g + 3 - ((x - cx) / (W / 2)) ** 2 * 5 - nz(x * 0.2, 1, v) * 3 && x >= L(y) && x <= R0(y); rock.bb = [0, top, W - 1, g + 3];
  A.strata(rock, { ramp: 'bone', base: 5, bed: 9, seed: v + 2, crackN: v ? 9 : 6, tilt: 0.05, k: (x, y) => { const u = (x - cx) / max(4, half(y)); return u * 1.7 + (u > 0.35 ? 0.9 : 0); } });
  A.each(rock, (x, y, i) => { if (nz(x * 0.06, y * 0.21, v + 5) > 0.6) A.r[i] = 'stone'; if (y > g - 12 + nz(x * 0.2, 3, v) * 8) { A.r[i] = 'slate'; A.s[i] += 1.4; } }); // darker beds, and the tide's wet foot
  const turf = pg([[cx - (v ? 24 : 15), 17], [cx - (v ? 19 : 12), 8], [cx - 4, 4], [cx + (v ? 14 : 8), 6], [cx + (v ? 25 : 16), 16], [cx + (v ? 16 : 9), 19], [cx + 2, 15], [cx - 8, 21]]); A.thatch(turf, { ramp: 'grass', base: 5, row: 7, seed: v }); A.rim(turf); A.grass(floor(cx) - (v ? 18 : 11), floor(cx) + (v ? 18 : 10), 9, { ramp: 'grass', seed: v + 3, h: 6, base: 4 });
  for (let k = 0; k < 5; k++) A.stain(cx - 14 + k * 7, 20 + hh(k, v) * 12, 12 + hh(k, 2) * 14, k + v, -0.9);
  for (let k = 0; k < 7; k++) { const a = (k + 0.5) / 7; A.rock(cx - half(g) + a * half(g) * 2, g + 1 + sin(a * PI) * 2, 4 + hh(k, v) * 4, 3 + hh(k, v, 2) * 2, { ramp: 'slate', base: 4.6, seed: k + v * 9 }); }
  A.moss(rect(0, g - 16, W - 1, H - 1), { h: 14, seed: v + 7, amt: 0.4, ramp: 'pine', base: 5 });
  return A.frame();
}

// ========================================================== bell frame ===
// The belfry's bells (chapter 5): a heavy timber frame with a bronze bell; v 1 is silenced, wrapped in cloth.
function bellframe(v) {
  const A = new Art(64, 80), g = 77, cx = 32;
  A.beam([8, 10], [20, 24], 3.4, { base: 6 }); A.beam([56, 10], [44, 24], 3.4, { base: 6.6 }); for (const x of [8, 56]) { A.beam([x, 6], [x, g], 6.4, { base: x < 30 ? 4.8 : 5.8, seed: x }); A.beam([x - 6, g - 1], [x + 6, g - 1], 4, { base: 5.6, seed: x + 1 }); A.fill(rect(x - 3, 22, x + 3, 23), 'iron', 6); A.fill(rect(x - 3, 58, x + 3, 59), 'iron', 6); }
  A.beam([1, 8], [63, 8], 7, { base: 4.6, seed: 5 }); A.beam([cx - 6, 14], [cx + 6, 14], 4, { ramp: 'iron', base: 5.4 });
  // the bell: green at the shoulder where rain sits, a crack up from the lip
  const r = (y) => { const t = (y - 17) / 38; return t < 0.1 ? 4 + t * 50 : 9 + t * 3.4 + max(0, t - 0.68) ** 2 * 62; }; A.part('bell', (A) => { A.turned(cx, 17, 55, r, { ramp: 'gold', base: 5, spec: 0.9 });
  A.each(rect(10, 17, 54, 55), (x, y, i) => { if (A.r[i] !== 'gold') return; if (y === 26 || y === 28 || y === 45 || y === 46) A.s[i] += y === 28 || y === 45 ? -1 : 1.6; if (nz(x * 0.2, y * 0.16, 4) > 0.62 && y < 44) { A.r[i] = 'teal'; A.s[i] = A.s[i] * 0.7 + 1; } });
  for (let k = 0; k < 5; k++) { const x = cx - 8 + k * 4; for (const [dx, dy] of [[0, 0], [0, 1], [0, 2], [0, 3], [-1, 1], [1, 1]]) A.shade(rect(x + dx, 33 + dy, x + dx, 33 + dy), 2); }
  const cr = [[38, 55], [37, 51], [39, 47], [37, 43], [38, 40]]; for (let i = 0; i < 4; i++) A.beam(cr[i], cr[i + 1], 1, { ramp: 'ink', base: 1, rim: false });
  A.fill(rect(cx - 9, 54, cx + 9, 55), 'ink', 1); A.turned(cx, 52, 60, (y) => 1.6 + (y > 55 ? 1.4 : 0), { ramp: 'iron', base: 5 });
  if (v) { // silenced: bound in cloth and rope
    const wr = (x, y) => y >= 26 && y <= 52 + sin(x * 0.7) * 2 && abs(x - cx) <= r(min(y, 50)) + 1.5; wr.bb = [8, 26, 56, 56]; A.each(wr, (x, y) => { const f = sin((x - cx) * 0.55 + sin(y * 0.2) * 1.4), u = (x - cx) / 16; A.set(x, y, 'cloth', 5 + u * 1.6 - f * 1.1 + (y > 49 ? 1 : 0)); }); A.rim(wr); for (const y of [32, 38, 45]) { const q = (x) => y + sin((x - cx) * 0.1 + 1.5) * 2; for (let x = cx - round(r(y)) - 2; x <= cx + round(r(y)) + 2; x++) { A.set(x, q(x), 'sand', (x % 3 ? 4 : 6)); A.set(x, q(x) + 1, 'sand', 7); } }
  } });
  A.moss(rect(0, 50, 63, g + 1), { h: 12, seed: v, amt: 0.3 }); return A.frame();
}

// ========================================================== gate tower ===
// Vael's gate towers (one each side of a gate in the town wall): a square stone tower with a crenellated top, an arrow
// slit and a brazier bracket.
function gatetower() {
  const A = new Art(64, 150), g = 147, body = rect(8, 26, 56, g + 1), head = rect(4, 18, 60, 27);
  A.stones(body, { base: 4, seed: 6, bw: 12, bh: 7, worn: 0.1, gone: 0.01, k: (x, y) => (x - 8) / 48 * 1.8 - 0.4 + (y < 34 ? (34 - y) * 0.32 : 0) + max(0, y - 128) * 0.05 });
  for (const x of [8, 49]) for (let y = 30, j = 0; y < g; y += 9, j++) { const w = j % 2 ? 9 : 6, q = x < 20 ? rect(x, y, x + w, y + 7) : rect(56 - w, y, 56, y + 7); A.each(q, (X, Y) => A.set(X, Y, 'stone', (x < 20 ? 2.8 : 4.8) + (hh(j, x) - 0.5) + (Y === y ? -0.9 : Y === y + 7 ? 2.4 : 0) + (X === (x < 20 ? x + w : 56 - w) ? 2 : 0))); }
  for (let k = 0; k < 5; k++) { const m = rect(4 + k * 12, 6 + (k === 3 ? 4 : 0), 12 + k * 12, 18); A.stones(m, { base: 3.4 + k * 0.3, seed: k + 20, bw: 9, bh: 6 }); A.rim(m); if (k < 4) A.fill(rect(13 + k * 12, 14, 15 + k * 12, 18), 'ink', 2); } A.stones(head, { base: 3.2, seed: 2, bw: 10, bh: 5, k: (x) => (x - 4) / 56 * 1.6 }); A.rim(head); for (let x = 9; x < 58; x += 9) { A.fill(rect(x, 28, x + 3, 32), 'stone', 4 + x * 0.03); A.fill(rect(x, 33, x + 3, 33), 'ink', 1); }
  const sl = rect(30, 50, 33, 70); A.surround(sl, { w: 4, base: 3.2, seed: 3 }); A.hole(sl, { eyes: [31, 58, 'ember1', 1] }); A.hole(rect(28, 58, 35, 60)); A.stain(31, 73, 26, 2); A.stain(14, 34, 30, 5); A.stain(48, 34, 22, 7);
  // a torch in its bracket
  A.beam([46, 92], [53, 86], 2.4, { ramp: 'iron', base: 5 }); A.beam([53, 90], [53, 80], 3.4, { base: 5 }); for (const [x, y, l] of [[51, 80, 5], [53, 80, 9], [55, 80, 6]]) for (let i = 0; i < l; i++) { A.set(x, y - i, 'ember', 1 + i * 0.6); A.set(x + 1, y - i, 'ember', 3 + i * 0.6); } A.dot(53, 79, 'gold0'); A.dot(53, 78, 'gold0'); A.shade(rect(40, 74, 58, 98), (x, y) => -1.4 * max(0, 1 - Math.hypot(x - 53, y - 80) / 16));
  A.moss(body, { h: 34, seed: 8, amt: 0.4 }); A.moss(head, { h: 9, seed: 3, amt: 0.3 }); A.grass(4, 60, g + 2, { seed: 3, h: 6 }); return A.frame();
}

// ============================================================ creatures ===
function frog(f) { const W = 16, H = 12, S = new View(), G = groundY(H, 2), cx = 8, j = f ? 3 : 0;
  S.add(ellipsoid([cx, G - 3 - j, 0], [5, 3, 4], 'frog'), 0); S.add(ellipsoid([cx + 3, G - 5 - j, 0], [2.6, 2.2, 2.6], 'frog'), 1);
  for (const s0 of [-1, 1]) S.add(capsule([cx - 3, G - 2 - j, s0 * 3], [cx - 1 - (f ? 4 : 0), G - (f ? 1 : 0), s0 * 4], 1.1, 0.9, 'frog'), 0.6);
  const fr = R(S, W, H); dot(fr, cx + 4, G - 7 - j, 'ink2'); return fr; }
function gull(f) { const W = 24, H = 16, S = new View(), G = groundY(H, 2), cx = 12, up = f ? -1 : 1;
  S.add(ellipsoid([cx, G - 8, 0], [5, 2.6, 2.6], 'gull'), 0); S.add(sphere([cx + 5, G - 9.5, 0], 2, 'gull'), 1);
  for (const s0 of [-1, 1]) S.add(capsule([cx, G - 8, s0 * 2], [cx - 3, G - 8 - up * 5, s0 * 10], 1, 0.6, 'gull'), 0.6);
  const fr = R(S, W, H); dot(fr, cx + 7, G - 9.5, 'gold2'); return fr; }

FM.crab = { ramp: 'crimson', spec: 0.3, bias: -0.05, min: 1 };
function crab(f) { const W = 18, H = 12, S = new View(), G = groundY(H, 2), cx = 9;
  S.add(ellipsoid([cx, G - 3, 0], [5, 2.4, 3.6], 'crab'), 0);
  for (const s0 of [-1, 1]) { S.add(sphere([cx + s0 * 6, G - 4 - (f && s0 > 0 ? 1 : 0), 1.5], 1.8, 'crab'), 0.6); for (let k = 0; k < 2; k++) S.add(capsule([cx + s0 * 3, G - 2, -1 + k * 2], [cx + s0 * (6 + (f ? 1 : 0)), G, -2 + k * 3], 0.7, 0.6, 'crab'), 0.3); }
  const fr = R(S, W, H); dot(fr, cx - 1, G - 5, 'ink2'); dot(fr, cx + 1, G - 5, 'ink2'); return fr; }

// ======================================================== flat bits ===
// Two shallow basins behind low walls of stone: grey brine, a crust of salt grown in from the edges, a raked heap.
function saltpan(v) { const A = new Art(48, 26);
  A.stones(rect(0, 0, 47, 25), { ramp: 'sand', base: 5, bw: 7, bh: 5, seed: 3 + v }); A.rim(rect(0, 0, 47, 25));
  [[3, 21], [26, 44]].forEach(([x0, x1], k) => { const f = rect(x0, 3, x1, 21); A.each(f, (x, y) => { const e = min(x - x0, x1 - x, y - 3, 21 - y), q = e + nz(x * 0.3, y * 0.34, v * 5 + k) * 7 - 3, wet = q > (v === k ? 1 : 3); if (y < 5 || x < x0 + 1) A.set(x, y, 'slate', 8); else if (wet) A.set(x, y, 'teal', 4.4 + (nz(x * 0.14, y * 0.5, v + k + 9) > 0.62 ? -1.6 : 0.4)); else A.set(x, y, 'bone', 1.6 + (hh(x, y, v) > 0.86 ? 1.6 : 0) + (y < 7 ? 1.6 : 0) + (q > (v === k ? 0.2 : 2.2) ? -1 : 0)); }); });
  const hx = v ? 35 : 12, h = pg([[hx - 7, 18], [hx - 3, 10], [hx, 7], [hx + 3, 11], [hx + 7, 18]]); A.rim(h); A.fill(h, 'bone', 1.4, (x, y) => (x - hx) * 0.42 + (y - 12) * 0.12 + (hh(x, y, 7) > 0.85 ? 1 : 0));
  return A.frame(); }
function marram(v) { const W = 18, H = 16, fr = blank(W, H); for (let k = 0; k < 9; k++) { const x = 3 + Math.floor(hash(k, 1, v) * 12), h = 6 + Math.floor(hash(k, 2, v) * 8), l = hash(k, 3, v) < 0.5 ? -1 : 1; for (let d = 0; d < h; d++) dot(fr, x + (d > h * 0.6 ? l : 0), H - 1 - d, d > h - 3 ? 'sand1h' : d > h * 0.4 ? 'sand2h' : 'moss2h'); } return fr; }

// ========================================================== abbey ruin ===
// Round 178: the Abbey Isle. v 0 the west front: a broken gable with a tall pointed window over the door, buttresses
// and fallen stone; v 1 a roofless arcade of three pointed arches. About four times the Saint's height.
function lancet(cx, base, hw, h, zc, d, mat) {
  const spring = base - h + hw * 1.48;
  return { mat, bb: [cx - hw - 1, base - h - 2, zc - d - 1, cx + hw + 1, base + 1, zc + d + 1], f: (x, y, z) => {
    const ax = Math.abs(x - cx), rect = Math.max(ax - hw, y - base, spring - y), arch = Math.max(Math.hypot(ax + 0.6 * hw, y - spring) - 1.6 * hw, y - spring);
    return Math.max(Math.min(rect, arch), Math.abs(z - zc) - d); } };
}
function abbey(v) {
  const W = v ? 200 : 176, H = 232, A = new Art(W, H), g = 228, cx = Math.round(W / 2) - 4, st = (y, k) => floor(y / k) * k;
  const top = (x) => { const X = st(x, 6); return st((v ? 82 : 16 + abs(X - cx) * 0.95) + 26 * max(0, nz(X * 0.07, v + 3, 1) - 0.42) + (X > cx + 18 && X < cx + 52 ? 38 : 0), 7); }; // broken off block by block
  const hw = v ? 92 : 66, body = (x, y) => abs(x - cx) <= hw && y >= top(x) && y <= g + 1; body.bb = [cx - hw, 10, cx + hw, g + 1];
  A.stones(body, { base: 4.4, seed: v + 11, bw: 14, bh: 8, worn: 0.12, gone: 0.03, vary: 1.8, k: (x, y) => (y - top(x) < 8 ? -0.8 : 0) + (x - cx) / hw * 0.8 + max(0, y - 190) * 0.03 });
  const portal = (c, base, w, h, s) => { const o = arch(c, base, w, h), i = arch(c, base, w - 4, h - 5); A.fill(o, 'stone', 7); A.surround(o, { w: 6, base: 3, seed: s, seg: 7 }); A.surround(i, { w: 3, base: 5, seed: s + 1, seg: 5 }); A.clear(i); return i; };
  if (!v) {
    const win = portal(cx, g - 98, 18, 86, 3); // the great window, its glass long gone and some tracery left
    A.beam([cx, g - 98], [cx, g - 150], 3, { ramp: 'stone', base: 4 }); A.beam([cx - 13, g - 128], [cx, g - 142], 2.4, { ramp: 'stone', base: 4 }); A.beam([cx + 13, g - 100], [cx + 13, g - 126], 2, { ramp: 'stone', base: 5 });
    const d = portal(cx, g, 16, 54, 7); A.each(d, (x, y) => A.set(x, y, 'ink', y > g - 8 ? 3 : 1)); for (let i = 0; i < 4; i++) A.stones(rect(cx - 13 - i, g - 5 + i * 2, cx + 13 + i, g - 4 + i * 2), { base: 3.4 + i * 0.6, bw: 9, bh: 2 });
    // the woman with the lantern over the door: hooded, and nothing under the hood but her light
    const n = arch(cx, g - 60, 8, 32); A.surround(n, { w: 3, base: 3, seed: 4 }); A.fill(n, 'ink', 3); A.turned(cx, g - 82, g - 61, (y) => 3 + (y - g + 82) * 0.16, { ramp: 'stone', base: 4.4 }); A.turned(cx, g - 89, g - 82, (y) => 3.6 - abs(y - g + 85) * 0.3, { ramp: 'stone', base: 3.6 }); A.fill(rect(cx - 1, g - 87, cx + 1, g - 84), 'ink', 0); A.dot(cx, g - 85, 'gold1'); A.fill(rect(cx + 3, g - 76, cx + 5, g - 73), 'gold', 2);
    for (const s of [-1, 1]) { const x = cx + s * 71, b = (X, Y) => abs(X - x) <= 9 - (Y < g - 90 ? 2 : 0) && Y >= st(g - 150 + (s > 0 ? 24 : 0) + abs(X - x) * 1.1, 4) && Y <= g + 1; b.bb = [x - 9, 60, x + 9, g + 1]; A.stones(b, { base: s < 0 ? 3.4 : 5, seed: s + 5, bw: 11, bh: 8 }); A.rim(b); A.fill(and(rect(x - 9, g - 91, x + 9, g - 89), b), 'stone', 2.4); }
  } else for (let k = -1; k <= 1; k++) { portal(cx + k * 58, g, 23, 116, k + 5); for (const s of [-1, 1]) { const x = cx + k * 58 + s * 21; A.turned(x, g - 78, g + 1, () => 3, { ramp: 'stone', base: 4 }); A.fill(rect(x - 5, g - 82, x + 5, g - 78), 'stone', 2.6); A.fill(rect(x - 5, g - 77, x + 5, g - 77), 'ink', 1); } }
  for (let k = 0; k < 9; k++) A.stain(cx - hw + 8 + hh(k, v) * hw * 1.9, 90 + hh(k, v, 2) * 60, 20 + hh(k, 3) * 40, k);
  A.moss(body, { h: 70, seed: v + 12, amt: 0.4 }); // ivy down one side
  const iv = (x, y) => body(x, y) && A.has(x, y) && nz(x * 0.1, y * 0.07, v + 21) > 0.5 + abs(x - (cx - hw * 0.7)) * 0.012; iv.bb = body.bb; A.ivy(iv, { seed: 5 });
  for (let k = 0; k < 11; k++) { const x = cx - hw - 4 + hh(k, v, 6) * (hw * 2 + 8); if (!v && abs(x - cx) < 24) continue; if (v && [-1, 0, 1].some((q) => abs(x - cx - q * 58) < 17)) continue; A.rock(x, g - 1 - hh(k, 7) * 4, 6 + hh(k, 8) * 6, 5 + hh(k, 9) * 3, { seed: k + v * 11, base: 4.4 }); }
  A.grass(cx - hw, cx - 26, g + 2, { seed: v, h: 7, n: 0.5 }); A.grass(cx + 26, cx + hw, g + 2, { seed: v + 1, h: 7, n: 0.5 });
  return A.frame();
}

export default {
  salt: {
    chapel: () => [chapel()],
    hut: () => [0, 1].map(hut),
    boat: () => [0, 1].map(boat),
    netrack: () => [netrack()],
    stack: () => [0, 1].map(stack),
    bellframe: () => [0, 1].map(bellframe),
    gatetower: () => [gatetower()],
    frog: () => [0, 1].map(frog),
    gull: () => [0, 1].map(gull),
    crab: () => [0, 1].map(crab),
    saltpan: () => [0, 1].map(saltpan),
    marram: () => [0, 1].map(marram),
    abbey: () => [0, 1].map(abbey),
  },
};
