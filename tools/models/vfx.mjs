// Effects and small objects in the sculpted style, at the v5 size.
// Solid things (bolt, thurible, flask, chain, hook) are SDF models.
// Soft things (impacts, blood bursts, smoke, orbs) are 2D metaball forms lit
// from the top-left and banded onto palette ramps, with no dithering.
import { ARMS_A } from './chapel.mjs';
import * as IC from './icons.mjs';
import * as EN from './energy.mjs';
import { Scene, sphere, ellipsoid, capsule, box, rotZ, render, bumpy, clip, dot, pline, LIGHT, setRes, getRes } from '../sdf.mjs';
import { MATS, torus, PSY } from './base.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const frame = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
const put = (f, x, y, name) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = IDX[name]; };
const get = (f, x, y) => (x >= 0 && y >= 0 && x < f.w && y < f.h ? f.px[y * f.w + x] : -1);
const sh = (ramp, s) => FINE[ramp][clamp(Math.round(s), 0, 8)];

// --------------------------------------------------------- metaball forms ---
// balls: [x, y, r]. Lit as a soft dome; `outline` 'ramp' darkens the rim on
// the shaded side, 'ink' adds the usual dark outline, null leaves it bare.
export function blobs(w, h, balls, { ramp, min = 0, max = 8, outline = 'ramp', bias = 0, k = 1.6, f = frame(w, h) } = {}) {
  // Height = smooth union of sphere caps, so lobes melt together without dimples.
  const Hh = (x, y) => { let acc = 0; for (const [bx, by, r] of balls) { const d2 = (x - bx) ** 2 + (y - by) ** 2; if (d2 < r * r) acc += Math.exp(Math.sqrt(r * r - d2) * k); } return acc > 0 ? Math.log(acc) / k : -1; };
  const drawn = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = x + 0.5, sy = y + 0.5, hc = Hh(sx, sy); if (hc < 0) continue;
    const hx = (a, b) => { const v = Hh(a, b); return v < 0 ? 0 : v; };
    const dx = (hx(sx + 0.5, sy) - hx(sx - 0.5, sy)), dy = (hx(sx, sy + 0.5) - hx(sx, sy - 0.5));
    const nl = Math.hypot(dx, dy, 1), n = [-dx / nl, -dy / nl, 1 / nl];
    const ndl = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
    const v = clamp((ndl + 0.25) / 1.25 + bias, 0, 1);
    put(f, x, y, sh(ramp, clamp(Math.round((1 - v) * 8), min, max)));
    drawn[y * w + x] = 1;
  }
  if (outline) {
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (drawn[y * w + x]) continue;
      let nb = false, lit = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && drawn[yy * w + xx]) { nb = true; if (dx > 0 || dy > 0) lit = true; } }
      if (nb && get(f, x, y) < 0) add.push([x, y, lit]);
    }
    for (const [x, y, lit] of add) put(f, x, y, outline === 'ink' ? (lit ? sh(ramp, 8) : 'outline') : sh(ramp, lit ? Math.min(8, max + 1) : 8));
  }
  return f;
}

// ---------------------------------------------------------------- energy ---
// A hit flash: white-hot core, gold rays, ember fringe.
function impact(i) {
  const S = 30, c = S / 2, f = frame(S, S);
  const core = [3.5, 5.5, 4.5, 0][i], ring = [0, 0, 7, 10][i], rayL = [9, 14, 13, 0][i], rayW = [2.2, 2.6, 1.6, 0][i];
  const n = 8, rot = i * 0.18;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let v = 0;
    if (core) v = Math.max(v, 1 - r / core);
    if (rayL) { const sec = ((a - rot) / (Math.PI * 2 / n) % 1 + 1) % 1, ad = Math.abs(sec - 0.5) * 2; const long = Math.round((a - rot) / (Math.PI * 2 / n)) % 2 === 0 ? 1 : 0.6; const along = 1 - r / (rayL * long); const across = 1 - (1 - ad) * r * 0.9 / rayW; if (along > 0) v = Math.max(v, Math.min(along * 1.2, across)); }
    if (ring) { const d = Math.abs(r - ring); v = Math.max(v, (1 - d / (i === 3 ? 1.1 : 1.6)) * (i === 3 ? 0.55 : 0.8)); }
    if (v <= 0.08) continue;
    put(f, x, y, v > 0.72 ? 'white' : v > 0.5 ? 'gold0' : v > 0.3 ? 'gold1' : v > 0.16 ? 'ember1' : 'ember2');
  }
  if (i >= 2) for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.4, r = i === 2 ? 11 : 13; put(f, c + Math.cos(a) * r, c + Math.sin(a) * r, i === 2 ? 'gold0' : 'ember1'); }
  return f;
}
// --------------------------------------------------------------- objects ---
const A = (f, ax, ay) => Object.assign(f, { ax, ay });
// The nail bolt, flying right: a forged iron nail with a gilt collar.
// Set bolts (docs/SETS.md): shaft, collar and point per vestment set.
const BOLTS = {
  nails: ['gold', 'crimson', 'gold0'], stride: ['emberLit', 'ember', 'ember0'], font: ['holy', 'iron', 'holy0'],
  confessor: ['slate', 'iron', 'violet0'], choir: ['gold', 'cloth', 'ember0'],
  // Round 117: the premium skins' bolts.
  enlightened: ['wing', 'shardGlow', 'violet0'], void: ['void', 'gold', 'rose0'], psychedelic: ['psyRose', 'lime', 'holy0'], dread: ['slate', 'vial', 'flame0'],
  radiant: ['gold', 'roseGlow', 'gold0'], divine: ['white', 'gold', 'teal0'], demonic: ['molten', 'crimson', 'ember0'],
};
// Round 143: bolts render on fine 1 px pixels (the owner: too big and blocky for the crossbow). On the 2x2 grid the
// thinnest shaft plus its outline came out 6 px tall, and the game turns bolts to any angle, which made the blocks
// stair-step. `f.fine` tells sprites.mjs to skip the chunky pass for these frames.
const fine = (fn) => { const r0 = getRes(); setRes(1); try { const f = fn(); f.fine = true; return f; } finally { setRes(r0); } };
function bolt(skin = null) { return fine(() => bolt0(skin)); }
function bolt0(skin = null) {
  if (skin && PBOLT[skin]) return pbolt(skin);
  const [shaft, collar, tip] = skin ? BOLTS[skin] : ['iron', 'gold', 'gold0'];
  const S = new Scene();
  S.add(capsule([5, 4.5, 2], [17, 4.5, 2], 0.75, 0.75, shaft), 0);
  S.add(capsule([17, 4.5, 2], [21, 4.5, 2], 0.95, 0.15, shaft), 0.4);
  S.add(ellipsoid([4, 4.5, 2], [1.4, 1.7, 1.4], shaft), 0.4);
  S.paint({ f: (x) => Math.abs(x - 7.5) - 0.9, mat: collar });
  const f = render(S, 23, 9, MATS, { contrast: 1.5 });
  put(f, 19, 4, 'white'); put(f, 18, 4, tip);
  return f;
}
// The Anchoress's reliquary shards (round 71): a violet crystal splinter in a
// gilt cap, turning as it orbits (4 frames), and the splinter it fires.
function shard(i) {
  const S = new Scene(), a = [0, 0.5, 0, -0.5][i], w = [1, 0.62, 0.3, 0.62][i];
  S.add(rotZ(ellipsoid([7, 9, 2], [2.6 * w + 0.6, 5.2, 2], 'shardGlow'), [7, 9], a * 0.3), 0);
  S.add(rotZ(capsule([7, 3.6, 2], [7, 2, 2], 1.6 * w + 0.5, 0.6, 'gold'), [7, 9], a * 0.3), 0.3);
  const f = render(S, 14, 16, MATS, { contrast: 1.5, rich: IRICH });
  if (i !== 2) dot(f, 6, 7, 'white');
  return f;
}
// Round 73: the Anchoress's shards as ice-blue crystal blades, 16 headings
// (frame i points at angle i / 16 of a turn, seen from above at a slant so
// shards pointing at or away from the camera look shorter). Two facets: the
// upper one pale and lit, the lower one deep blue.
const CM = { ...MATS, ice: { ramp: 'holy', spec: 0.9, bias: 0.12, max: 4 }, iceDark: { ramp: 'holy', bias: -0.18, min: 2, max: 6 } };
// Round 76: `slim` is the same blade thinner and a little shorter, for shards in flight (`crystalbolt`).
// Round 117: the premium skins' shards: [lit facet ramp, dark facet ramp] (psychedelic bands the blade instead).
export const CRYSTALS = { enlightened: ['violet', 'violet'], void: ['rose', 'ink'], psychedelic: null, dread: ['flame', 'ink'], radiant: ['gold', 'rose'], divine: ['cloth', 'gold'], demonic: ['ember', 'crimson'] };
for (const [k, v] of Object.entries(CRYSTALS)) if (v) { CM[`ice_${k}`] = { ramp: v[0], spec: 0.9, bias: 0.12, max: 4 }; CM[`iceDark_${k}`] = { ramp: v[1], bias: -0.18, min: 2, max: 6 }; }
const crystal = (i, slim = false, skin = null) => (skin && PCRY[skin] ? pweapon('cry', i, skin, 34, PCRY_LEN * (slim ? 0.85 : 1)) : EN.crystal(i, slim)); // round 193: energy.mjs
// Round 119: the Vesper's two floating daggers, 16 headings (frame i points at
// angle i / 16 of a turn, seen from above at a slant like the crystals). Each
// look is [blade ramp, guard ramp, grip ramp]: plain, each premium skin, each of
// his sets. The blade has a lit and a dark facet and a glint by the point.
export const DAGGERS = { plain: ['iron', 'gold', 'crimson'], enlightened: ['violet', 'violet', 'ink'], void: ['rose', 'gold', 'ink'], psychedelic: ['iron', 'gold', 'violet'], dread: ['flame', 'ink', 'ink'], radiant: ['gold', 'rose', 'gold'], divine: ['cloth', 'gold', 'gold'], demonic: ['ember', 'crimson', 'ink'],
  rags: ['iron', 'wood', 'wood'], iron: ['iron', 'iron', 'ink'], road: ['iron', 'sand', 'wood'], alms: ['moss', 'gold', 'moss'], gaol: ['blood', 'iron', 'brick'], bell: ['teal', 'gold', 'teal'] };
const DM = { ...MATS };
for (const [k, [b, g, h]] of Object.entries(DAGGERS)) { DM[`db_${k}`] = { ramp: b, spec: 0.9, bias: 0.15, max: 4 }; DM[`dd_${k}`] = { ramp: b, bias: -0.15, min: 2, max: 6 }; DM[`dg_${k}`] = { ramp: g, spec: 0.6, max: 5 }; DM[`dh_${k}`] = { ramp: h, bias: -0.1, min: 2 }; }
function vdagger(i, k = 'plain') {
  if (PDAG[k]) return pweapon('dag', i, k, 34, PDAG_LEN);
  const a = i / 16 * Math.PI * 2, dx0 = Math.cos(a), dy0 = Math.sin(a) * 0.55, dl = Math.hypot(dx0, dy0), dx = dx0 / dl, dy = dy0 / dl;
  const L = 11 + 6 * Math.abs(Math.cos(a)), c = [16, 16], S = new Scene(), at = (t, z = 3) => [c[0] + dx * t, c[1] + dy * t, z], nx = -dy, ny = dx;
  S.add(capsule(at(-1), at(L), 2.6, 0.45, `db_${k}`), 0);                                                      // the blade
  S.add(capsule([c[0] - dx + nx * 3.4, c[1] - dy + ny * 3.4, 3], [c[0] - dx - nx * 3.4, c[1] - dy - ny * 3.4, 3], 1.1, 1.1, `dg_${k}`), 0.3); // the guard
  S.add(capsule(at(-2), at(-5.6), 1.3, 1.2, `dh_${k}`), 0.3);                                                  // the grip
  S.add(sphere(at(-6.8), 1.5, `dg_${k}`), 0.3);                                                                // the pommel
  const down = ny > 0 || (ny === 0 && nx < 0) ? 1 : -1;
  S.paint({ f: (x, y) => Math.max(-((x - c[0]) * nx + (y - c[1]) * ny) * down, -((x - c[0]) * dx + (y - c[1]) * dy) - 0.5), mat: `dd_${k}` });
  if (k === 'psychedelic') PSY.forEach((m, j) => S.paint({ f: (x, y) => { const u = (x - c[0]) * dx + (y - c[1]) * dy, v = (((u / 2.5) % 7) + 7) % 7; return Math.max(Math.abs(v - j - 0.5) - 0.5, -u); }, mat: m }));
  const f = render(S, 32, 32, DM, { contrast: 1.25 });
  put(f, c[0] + dx * L * 0.6 - nx * down, c[1] + dy * L * 0.6 - ny * down, 'white');
  return f;
}
// Round 123: every premium skin's daggers and shards have their own shape, not a recolour. A model is built
// along its heading: F.at(u, v, z) is a point u along the axis (from the grip toward the point) and v across it
// in the screen; F.L is the length (shorter when the heading points at or away from the camera).
const PM = { ...MATS, pw_violet: { ramp: 'violet', spec: 0.8, bias: 0.15 }, pw_violetGlow: { ramp: 'violet', glow: 1 }, pw_ink: { ramp: 'ink', bias: 0.2, min: 1, spec: 0.5 }, pw_gold: { ramp: 'gold', spec: 0.9, bias: 0.05 },
  pw_rose: { ramp: 'rose', glow: 1 }, pw_lime: { ramp: 'flame', glow: 1 }, pw_bone: { ramp: 'bone', spec: 0.4 }, pw_sun: { ramp: 'gold', glow: 1 }, pw_white: { ramp: 'cloth', spec: 0.5, bias: 0.15 }, pw_teal: { ramp: 'teal', glow: 1 },
  pw_ember: { ramp: 'ember', glow: 1 }, pw_horn: { ramp: 'bone', bias: -0.3, spec: 0.4 }, pw_char: { ramp: 'shroud', bias: -0.3, spec: 0.2, min: 3 }, pw_steel: { ramp: 'iron', spec: 0.9, bias: 0.1 } };
for (const m of PSY) PM[m] = MATS[m];
function axisF(i, size, len) {
  const a = i / 16 * Math.PI * 2, dx0 = Math.cos(a), dy0 = Math.sin(a) * 0.55, dl = Math.hypot(dx0, dy0), dx = dx0 / dl, dy = dy0 / dl, nx = -dy, ny = dx, c = [size / 2, size / 2];
  const L = len * (0.62 + 0.38 * Math.abs(Math.cos(a)));
  return { L, dx, dy, nx, ny, c, at: (u, v = 0, z = 3) => [c[0] + dx * u + nx * v, c[1] + dy * u + ny * v, z], down: ny > 0 || (ny === 0 && nx < 0) ? 1 : -1 };
}
const band = (S, F, mats, step) => mats.forEach((m, k) => S.paint({ f: (x, y) => { const u = (x - F.c[0]) * F.dx + (y - F.c[1]) * F.dy, w = (((u / step) % mats.length) + mats.length) % mats.length; return Math.abs(w - k - 0.5) - 0.5; }, mat: m }));
// The daggers (blade from u = 0 to the point at u = L; grip below 0).
const PDAG = {
  // Enlightened: a feather of violet light for a blade, a little halo for a guard.
  enlightened: (S, F) => { const L = F.L; for (let k = 0; k < 5; k++) { const u = (k + 0.5) * L / 5; S.add(ellipsoid(F.at(u, 0), [2.2, 2.2, 1.2].map((r, j) => j < 2 ? 0.7 + 2.3 * Math.sin(Math.PI * (k + 0.6) / 5.6) : r), 'pw_violet'), 0.9); }
    S.add(capsule(F.at(-1), F.at(L * 0.95), 0.5, 0.3, 'pw_violetGlow'), 0); S.add(torus(F.at(-0.6, 0, 4), 2.6, 0.7, Math.PI / 2, 'pw_gold'), 0); S.add(capsule(F.at(-1.5), F.at(-5.5), 1, 1, 'pw_ink'), 0.3); },
  // The Void: a wavy black blade edged in gold, a rose ring for a pommel.
  void: (S, F) => { const L = F.L, pts = [0, 1, 2, 3, 4].map((k) => F.at(k * L / 4.4, k % 2 ? 1.3 : -1.3)); pts.push(F.at(L, 0)); for (let k = 0; k < pts.length - 1; k++) S.add(capsule(pts[k], pts[k + 1], 2.5 - k * 0.3, 2.1 - k * 0.3, 'pw_ink'), 0.8); S.paint({ f: (x, y) => 1.5 - Math.abs((x - F.c[0]) * F.nx + (y - F.c[1]) * F.ny) + ((x - F.c[0]) * F.dx + (y - F.c[1]) * F.dy < 0.5 ? 9 : 0), mat: 'pw_gold' });
    S.add(capsule(F.at(-0.3, -3.2), F.at(-0.3, 3.2), 0.9, 0.9, 'pw_gold'), 0.2); S.add(capsule(F.at(-1), F.at(-4.5), 1, 1, 'pw_ink'), 0.3); S.add(torus(F.at(-6.4, 0, 3.5), 1.8, 0.65, Math.PI / 2, 'pw_rose'), 0); },
  // Psychedelic: a lightning bolt of every colour, a star for a pommel.
  psychedelic: (S, F) => { const L = F.L, pts = [F.at(0, 0), F.at(L * 0.35, 2.2), F.at(L * 0.55, -1.6), F.at(L, 1)]; for (let k = 0; k < 3; k++) S.add(capsule(pts[k], pts[k + 1], 2.2 - k * 0.45, 1.8 - k * 0.5, 'psyGold'), 0.5); band(S, F, PSY, 2);
    S.add(capsule(F.at(-1), F.at(-4.5), 1, 1, 'pw_ink'), 0.3); for (const [u, v] of [[-6.5, 0], [-5.5, 1.6], [-5.5, -1.6], [-7.8, 0]]) S.add(sphere(F.at(u, v), 0.9, 'psyRose'), 0.6); },
  // The Dread: a sickle, its edge burning green, on a bone grip.
  dread: (S, F) => { const L = F.L, pts = [0, 1, 2, 3, 4, 5].map((k) => { const t = k / 5; return F.at(t * L * 0.85, (t * t) * 6 * F.down); }); for (let k = 0; k < 5; k++) S.add(capsule(pts[k], pts[k + 1], 2.4 - k * 0.38, 2.05 - k * 0.38, 'pw_steel'), 0.5);
    for (let k = 2; k < 6; k++) S.add(sphere([pts[k][0], pts[k][1], 4.2], 0.6, 'pw_lime'), 0); S.add(capsule(F.at(-0.5), F.at(-5.5), 1.1, 0.9, 'pw_bone'), 0.4); S.add(sphere(F.at(-6.4), 1.4, 'pw_bone'), 0.4); },
  // The Radiant: a gold blade rising out of a sunburst.
  radiant: (S, F) => { const L = F.L; S.add(capsule(F.at(0), F.at(L), 2.3, 0.4, 'pw_gold'), 0); for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; S.add(capsule(F.at(0, 0, 4), F.at(Math.cos(t) * 3.4, Math.sin(t) * 3.4, 4), 0.55, 0.3, 'pw_sun'), 0.2); }
    S.add(sphere(F.at(0, 0, 4.5), 1.4, 'pw_sun'), 0.3); S.add(capsule(F.at(-1.5), F.at(-5), 1, 1, 'violetRobe'), 0.3); },
  // The Divine: a broad white blade through a gold ring set with a teal stone.
  divine: (S, F) => { const L = F.L; S.add(capsule(F.at(0), F.at(L), 2.4, 0.5, 'pw_white'), 0.2); S.add(torus(F.at(-0.6, 0, 3.5), 3, 0.8, Math.PI / 2, 'pw_gold'), 0); S.add(sphere(F.at(-0.6, 0, 4.4), 1.2, 'pw_teal'), 0);
    S.add(capsule(F.at(-2.5), F.at(-5.5), 0.9, 0.9, 'pw_gold'), 0.3); },
  // Demonic: a jagged blade with teeth along one edge and horns for a guard.
  demonic: (S, F) => { const L = F.L, d = F.down; S.add(capsule(F.at(0), F.at(L), 2.6, 0.45, 'pw_char'), 0.2); for (let k = 1; k <= 3; k++) S.add(capsule(F.at(k * L / 4.2, -d * 1.8), F.at(k * L / 4.2 - 2.4, -d * 4), 1.2, 0.35, 'pw_char'), 0.3);
    S.paint({ f: (x, y) => Math.abs((x - F.c[0]) * F.nx + (y - F.c[1]) * F.ny) - 0.6 + ((x - F.c[0]) * F.dx + (y - F.c[1]) * F.dy < 1 ? 9 : 0), mat: 'pw_ember' });
    for (const s of [-1, 1]) { S.add(capsule(F.at(-0.5, s * 1), F.at(-1, s * 3.6), 0.9, 0.7, 'pw_horn'), 0.3); S.add(capsule(F.at(-1, s * 3.6), F.at(-3.4, s * 4.6), 0.7, 0.3, 'pw_horn'), 0.3); } S.add(capsule(F.at(-1), F.at(-5), 1, 1, 'pw_char'), 0.3); },
};
// The shards (hovering crystals; slim for flight), centred on the frame.
const PCRY = {
  enlightened: (S, F) => { const L = F.L; for (let k = 0; k < 6; k++) { const u = -L * 0.4 + (k + 0.5) * L / 6; S.add(ellipsoid(F.at(u, 0), [0.8 + 2.6 * Math.sin(Math.PI * (k + 0.7) / 6.4), 0.8 + 2.6 * Math.sin(Math.PI * (k + 0.7) / 6.4), 1.3], 'pw_violet'), 1); } S.add(capsule(F.at(-L * 0.5), F.at(L * 0.6), 0.55, 0.3, 'pw_violetGlow'), 0); },
  void: (S, F) => { const L = F.L; S.add(sphere(F.at(0), 4.2, 'pw_ink'), 0); for (const [u, v] of [[L * 0.6, 0], [-L * 0.5, 0], [0, 6], [0, -6]]) S.add(capsule(F.at(0), F.at(u, v), 2.8, 0.4, 'pw_ink'), 0.4); S.add(torus(F.at(0, 0, 4.5), 4.4, 0.85, Math.PI / 2, 'pw_gold'), 0); S.add(sphere(F.at(0, 0, 6), 1.6, 'pw_rose'), 0); },
  psychedelic: (S, F) => { const L = F.L; S.add(capsule(F.at(-L * 0.45), F.at(L * 0.55), 2.6, 0.3, 'psyGold'), 0.4); S.add(capsule(F.at(0, -5), F.at(0, 5), 2, 0.3, 'psyGold'), 0.4); band(S, F, PSY, 1.8); S.add(sphere(F.at(0, 0, 5), 1.2, 'pw_white'), 0); },
  dread: (S, F) => { const L = F.L; S.add(capsule(F.at(-L * 0.45), F.at(L * 0.55), 2.4, 0.5, 'pw_bone'), 0.3); for (const u of [-L * 0.2, 0, L * 0.2]) S.add(capsule(F.at(u, -2.6), F.at(u, 2.6), 0.6, 0.6, 'pw_bone'), 0.3); S.add(sphere(F.at(L * 0.55), 1.6, 'pw_lime'), 0); },
  radiant: (S, F) => { const L = F.L; S.add(capsule(F.at(-L * 0.5), F.at(L * 0.6), 1.2, 0.3, 'pw_gold'), 0); S.add(sphere(F.at(L * 0.1, 0, 4), 2.6, 'pw_sun'), 0.3); for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2 + 0.5; S.add(capsule(F.at(L * 0.1, 0, 4), F.at(L * 0.1 + Math.cos(t) * 4.6, Math.sin(t) * 4.6, 4), 0.5, 0.3, 'pw_sun'), 0.2); } },
  divine: (S, F) => { const L = F.L; for (const s of [-1, 1]) S.add(capsule(F.at(0), F.at(s * L * (s > 0 ? 0.55 : 0.4)), 3, 0.4, 'pw_teal'), 0.4); S.add(torus(F.at(0, 0, 3.5), 4.2, 0.8, Math.PI / 2, 'pw_gold'), 0); for (const v of [-4.2, 4.2]) S.add(sphere(F.at(0, v, 4), 0.9, 'pw_white'), 0); },
  demonic: (S, F) => { const L = F.L, d = F.down, pts = [0, 1, 2, 3, 4].map((k) => { const t = k / 4; return F.at(-L * 0.45 + t * L, -d * Math.sin(t * Math.PI * 0.8) * 3.5); }); for (let k = 0; k < 4; k++) S.add(capsule(pts[k], pts[k + 1], 2.6 - k * 0.55, 2.1 - k * 0.55, k < 2 ? 'pw_horn' : 'pw_char'), 0.6); S.add(sphere(pts[4], 1.3, 'pw_ember'), 0); },
};
const PDAG_LEN = 17, PCRY_LEN = 21;
function pweapon(kind, i, skin, size, len) {
  const F = axisF(i, size, len), S = new Scene(); (kind === 'dag' ? PDAG : PCRY)[skin](S, F);
  const f = render(S, size, size, PM, { contrast: 1.25 });
  put(f, F.at(F.L * (kind === 'dag' ? 0.62 : 0.2))[0] - F.nx * F.down, F.at(F.L * (kind === 'dag' ? 0.62 : 0.2))[1] - F.ny * F.down, 'white');
  return f;
}
// Round 125: each premium skin's crossbow bolt has its own shape to match its crossbow (PXBOW in weapon.mjs),
// flying right like the plain bolt: the point near x = 25, the tail near x = 3, the axis at y = 6.5.
const PK = 1.1, R = (r) => r * PK, // round 143: 1.1x the plain bolt (was 1.35x; the owner found bolts too big)
  PW = Math.ceil(2 + 26.5 * PK + 2), PB = (u, v = 0, z = 3) => [2 + u * PK, 8.5 + v * PK, z];
const PBOLT = {
  // Enlightened: a shaft of violet light, a gold point and three feathers for fletching.
  enlightened: (S) => { S.add(capsule(PB(5), PB(21), R(1.1), R(1.1), 'pw_violetGlow'), 0); S.add(capsule(PB(20), PB(25.5), R(1.6), R(0.25), 'pw_gold'), 0.4);
    for (const v of [-1, 1]) S.add(rotZ(ellipsoid(PB(5, v * 3), [R(3.6), R(1.5), R(1.2)], 'pw_violet'), PB(5, v * 3), v * 0.45), 0.15); S.add(torus(PB(10, 0, 3), R(1.6), R(0.6), Math.PI / 2, 'pw_gold'), 0); },
  // The Void: a black shaft, a gold spearhead with two barbs and a rose ring behind it.
  void: (S) => { S.add(capsule(PB(4), PB(19), R(1), R(1), 'pw_ink'), 0); S.add(capsule(PB(18), PB(25.5), R(2), R(0.25), 'pw_gold'), 0.4);
    for (const s of [-1, 1]) S.add(capsule(PB(19, s * 1.2), PB(16.5, s * 3.3), R(0.8), R(0.3), 'pw_gold'), 0.3); S.add(torus(PB(14, 0, 3), R(1.9), R(0.7), Math.PI / 2, 'pw_rose'), 0); S.add(sphere(PB(4), R(1.5), 'pw_gold'), 0.4); },
  // Psychedelic: a bolt of lightning in every colour with a star at the tail.
  psychedelic: (S) => { const pts = [PB(7, 0), PB(12, 2), PB(16, -1.6), PB(25, 0.6)]; for (let k = 0; k < 3; k++) S.add(capsule(pts[k], pts[k + 1], R(1.5 - k * 0.25), R(1.3 - k * 0.45), 'psyGold'), 0.5);
    PSY.forEach((m, k) => S.paint({ f: (x) => { const w = ((((x - 2) / PK / 2.2) % PSY.length) + PSY.length) % PSY.length; return Math.abs(w - k - 0.5) - 0.5 + (x < 2 + 8 * PK ? 9 : 0); }, mat: m }));
    for (const [u, v] of [[4.5, 0], [6.4, 0], [3, 0], [4.5, 1.9], [4.5, -1.9]]) S.add(sphere(PB(u, v), R(1.1), 'psyRose'), 0.7); },
  // The Dread: a bone shaft with rib barbs and a little scythe for a head, its edge burning green.
  dread: (S) => { S.add(capsule(PB(4), PB(19), R(1), R(1), 'pw_bone'), 0); for (const u of [7, 10.5, 14]) S.add(capsule(PB(u, -2.4), PB(u - 1.2, 2.4), R(0.85), R(0.85), 'pw_bone'), 0.3);
    const pts = [0, 1, 2, 3, 4].map((k) => { const t = k / 4; return PB(18 + t * 7, -t * t * 3.6); }); for (let k = 0; k < 4; k++) S.add(capsule(pts[k], pts[k + 1], R(1.9 - k * 0.35), R(1.55 - k * 0.35), 'pw_steel'), 0.5);
    for (let k = 1; k < 5; k++) S.add(sphere([pts[k][0], pts[k][1] + R(0.7), 4], R(0.8), 'pw_lime'), 0); },
  // The Radiant: a gold shaft carrying a small sun at its point.
  radiant: (S) => { S.add(capsule(PB(4), PB(20), R(1), R(0.9), 'pw_gold'), 0); S.add(sphere(PB(21.5, 0, 4), R(2.2), 'pw_sun'), 0.3);
    for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; S.add(capsule(PB(21.5, 0, 4), PB(21.5 + Math.cos(t) * 4, Math.sin(t) * 4, 4), R(0.7), R(0.45), 'pw_sun'), 0.2); } S.add(capsule(PB(4, -1.5), PB(6.5, 0), R(0.6), R(0.5), 'pw_gold'), 0.3); S.add(capsule(PB(4, 1.5), PB(6.5, 0), R(0.6), R(0.5), 'pw_gold'), 0.3); },
  // The Divine: a white shaft through a gold ring, a teal stone for a point.
  divine: (S) => { S.add(capsule(PB(4), PB(20), R(1), R(1), 'pw_white'), 0); S.add(torus(PB(11, 0, 3), R(2.6), R(0.75), Math.PI / 2, 'pw_gold'), 0);
    S.add(capsule(PB(19), PB(25.5), R(2), R(0.3), 'pw_teal'), 0.3); S.add(capsule(PB(18.6, -2.2), PB(18.6, 2.2), R(0.7), R(0.7), 'pw_gold'), 0.2); S.add(sphere(PB(4), R(1.4), 'pw_gold'), 0.4); },
  // Demonic: a charred shaft with curled horns for fletching and a molten point.
  demonic: (S) => { S.add(capsule(PB(5), PB(20), R(1.1), R(1), 'pw_char'), 0); S.add(capsule(PB(19), PB(25.5), R(2), R(0.3), 'pw_ember'), 0.4);
    for (const s of [-1, 1]) { S.add(capsule(PB(8, s * 0.8), PB(5, s * 3), R(0.9), R(0.7), 'pw_horn'), 0.3); S.add(capsule(PB(5, s * 3), PB(2.6, s * 2), R(0.7), R(0.3), 'pw_horn'), 0.3); }
    for (const u of [11, 15]) S.add(capsule(PB(u, -1), PB(u - 2, -2.8), R(0.8), R(0.3), 'pw_char'), 0.3); },
};
function pbolt(skin) {
  const S = new Scene(); PBOLT[skin](S);
  const f = render(S, PW, 18, PM, { contrast: 1.25 });
  put(f, PW - 4, 8, 'white');
  return f;
}
function shardBolt() {
  const S = new Scene();
  S.add(capsule([4, 4.5, 2], [20, 4.5, 2], 2.4, 0.4, 'ice'), 0);
  S.paint({ f: (x, y) => 4.5 - y, mat: 'iceDark' });
  const f = render(S, 23, 9, CM, { contrast: 1.3 });
  put(f, 17, 4, 'white');
  return f;
}
// Round 126: each premium skin's censer has its own shape, to go with its crossbow, daggers and shards.
// Built on the plain one's frame (20 x 22, the bowl at [10, 14], the hanging ring at the top), holes glowing
// in the skin's own light: [hole ramp]. `body(S)` adds the shape; holes are [x, y] lit between frames.
const PTHUR = {
  // Enlightened: a violet glass orb in a gold cage, feathers folded under it, a little halo for the ring.
  enlightened: { glow: 'violet', holes: [[7, 14], [10, 13], [13, 14]], body: (S) => { S.add(sphere([10, 13.5, 2], 5.6, 'pw_violet'), 0); S.add(torus([10, 13.5, 2], 5.4, 0.7, Math.PI / 2, 'pw_gold'), 0);
    for (const s of [-1, 1]) S.add(rotZ(ellipsoid([10 + s * 4, 19.5, 2], [3.6, 1.4, 1.4], 'pw_violet'), [10 + s * 4, 19.5], s * 0.5), 0.4); S.add(capsule([10, 7.5, 2], [10, 5, 2], 1.2, 0.8, 'pw_gold'), 0.6); S.add(torus([10, 2.6, 2], 2, 0.6, 0, 'pw_gold'), 0); } },
  // The Void: a black orb latticed in gold under a crown of spikes, a rose ring round its middle.
  void: { glow: 'rose', holes: [[7, 15], [10, 16], [13, 15]], body: (S) => { S.add(sphere([10, 14, 2], 5.8, 'pw_ink'), 0); for (const a of [-0.6, 0.6]) S.add(rotZ(torus([10, 14, 2], 5.6, 0.45, Math.PI / 2, 'pw_gold'), [10, 14], a), 0);
    for (const x of [6, 8, 10, 12, 14]) S.add(capsule([x, 9.5, 2], [x + (x - 10) * 0.25, x === 10 ? 5 : 6.5, 2], 0.9, 0.3, 'pw_gold'), 0.3); S.add(torus([10, 15, 3.5], 7, 0.6, Math.PI / 2.4, 'pw_rose'), 0); S.add(torus([10, 2.6, 2], 1.6, 0.55, 0, 'pw_gold'), 0);
    S.add(torus([10, 14, 3.2], 6.1, 0.8, Math.PI / 2, 'pw_gold'), 0); } }, // round 128: a gold rim, so the orb shows on dark floors
  // Psychedelic: a bowl in running bands of colour, a star on the lid.
  psychedelic: { glow: 'gold', holes: [[7, 14], [10, 13], [13, 14], [8.5, 16.5], [11.5, 16.5]], body: (S) => { S.add(sphere([10, 14, 2], 6, 'psyGold'), 0); S.add(ellipsoid([10, 9, 2], [4.6, 2.6, 4], 'psyGold'), 1.2);
    PSY.forEach((m, k) => S.paint({ f: (x, y) => { const w = (((y / 1.6) % PSY.length) + PSY.length) % PSY.length; return Math.abs(w - k - 0.5) - 0.5 + (y < 7 ? 9 : 0); }, mat: m }));
    for (const [x, y] of [[10, 5.2], [8.2, 5.2], [11.8, 5.2], [10, 3.6], [10, 6.8]]) S.add(sphere([x, y, 3], 1, 'psyRose'), 0.6); S.add(torus([10, 1.6, 2], 1.4, 0.5, 0, 'pw_gold'), 0); } },
  // The Dread: a skull hung by its crown, green fire in its eyes and teeth.
  dread: { glow: 'flame', holes: [[7, 13], [12, 13], [10, 17]], body: (S) => { S.add(sphere([10, 12.5, 2], 5.6, 'pw_bone'), 0); S.add(ellipsoid([10, 17, 2], [3.6, 2.6, 3.4], 'pw_bone'), 1);
    for (const x of [7.5, 12.5]) S.add(sphere([x, 13, 6.5], 2, 'pw_char'), 0); S.add(capsule([10, 7, 2], [10, 4.5, 2], 1, 0.8, 'pw_horn'), 0.5); S.add(torus([10, 2.6, 2], 1.6, 0.55, 0, 'pw_horn'), 0);
    for (const [x, y, r] of [[6.5, 8, 1.5], [13.5, 8, 1.5], [10, 6.8, 1.3]]) S.add(sphere([x, y, 3], r, 'pw_lime'), 0.4); } }, // round 128: green flames over the crown
  // The Radiant: a gold orb that is a small sun, its rays all round.
  radiant: { glow: 'gold', holes: [[8, 13], [12, 13], [10, 16]], body: (S) => { S.add(sphere([10, 14, 2], 5, 'pw_gold'), 0); for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2; S.add(capsule([10, 14, 3], [10 + Math.cos(t) * 8.5, 14 + Math.sin(t) * 7, 3], 0.8, 0.3, 'pw_sun'), 0.3); }
    S.add(capsule([10, 9, 2], [10, 4.5, 2], 1, 0.8, 'pw_gold'), 0.5); S.add(torus([10, 2.6, 2], 1.6, 0.55, 0, 'pw_gold'), 0); } },
  // The Divine: a white bowl through a great gold ring set with teal stones.
  divine: { glow: 'teal', holes: [[7.5, 15], [10, 14], [12.5, 15]], body: (S) => { S.add(sphere([10, 14, 2], 5.4, 'pw_white'), 0); S.add(ellipsoid([10, 9.5, 2], [4, 2.2, 3.6], 'pw_white'), 1); S.add(torus([10, 13, 2], 7.4, 0.8, 0, 'pw_gold'), 0);
    for (const [x, y] of [[2.6, 13], [17.4, 13], [10, 5.6]]) S.add(sphere([x, y, 3], 1.2, 'pw_teal'), 0); S.add(torus([10, 2.4, 2], 1.6, 0.55, 0, 'pw_gold'), 0); } },
  // Demonic: a charred bowl with molten cracks and two curled horns.
  demonic: { glow: 'ember', holes: [[7, 14], [10, 15], [13, 14], [10, 12]], body: (S) => { S.add(sphere([10, 14, 2], 5.8, 'pw_char'), 0); S.add(ellipsoid([10, 9, 2], [4.4, 2.4, 4], 'pw_char'), 1.2);
    S.paint({ f: (x, y) => Math.abs(y - 15 - Math.sin(x * 1.3) * 1.2) - 0.45, mat: 'pw_ember' });
    for (const s of [-1, 1]) { S.add(capsule([10 + s * 3, 9, 2], [10 + s * 7, 6, 2], 1.1, 0.8, 'pw_horn'), 0.3); S.add(capsule([10 + s * 7, 6, 2], [10 + s * 7.5, 9, 2], 0.8, 0.3, 'pw_horn'), 0.3); }
    S.add(capsule([10, 7, 2], [10, 4.5, 2], 1, 0.8, 'pw_char'), 0.5); S.add(torus([10, 2.6, 2], 1.6, 0.55, 0, 'iron'), 0); } },
};
function pthurible(skin, i) {
  const P = PTHUR[skin], S = new Scene(); P.body(S);
  const f = render(S, 20, 22, PM, { contrast: 1.3 });
  P.holes.forEach(([x, y], k) => dot(f, x, y, `${P.glow}${(k + i) % 2 ? 0 : 2}`)); // 2x2 dots, so the light survives the chunky grid
  return f;
}
// Holy water: a round glass flask with a cork.
// Round 82: icons shade like the models (soft cast shadows, creases); gentle numbers, they are small.
const IRICH = process.env.NORICH ? false : { melt: 1.1, meltAdd: 0.1, detail: 0.5, fall: 0.06, reach: 8, shadow: 0.36 };
function soundIcon(on) {
  const S = new Scene();
  S.add(ellipsoid([12, 12, 0], [10.5, 10.5, 3], 'cloth'), 0);
  const f = render(S, 24, 24, MATS, { contrast: 1.2, rich: IRICH });
  const ink = (x, y) => put(f, x, y, 'ink1');
  for (let y = 10; y <= 14; y++) for (let x = 6; x <= 8; x++) ink(x, y);
  for (let x = 9; x <= 12; x++) for (let y = 12 - (x - 8) - 1; y <= 12 + (x - 8) + 1; y++) ink(x, y);
  if (on) { for (let y = 10; y <= 14; y++) ink(14, y); for (let y = 8; y <= 16; y++) ink(17, y); put(f, 15, 9, 'ink1'); put(f, 15, 15, 'ink1'); put(f, 16, 7, 'ink1'); put(f, 16, 17, 'ink1'); }
  else for (let k = 0; k < 6; k++) { ink(14 + k, 9 + k); ink(19 - k, 9 + k); ink(15 + k, 9 + k); ink(20 - k, 9 + k); }
  return f;
}

// Each enchant's three reagents, in frame order.
const INGR = [
  ['ember', 'dust', 'wax', 'stone'], ['holy', 'vial', 'thread', 'stone'], ['blood', 'bone', 'vial', 'dust'], ['iron', 'stone', 'thread', 'bone'],
  ['rose', 'vial', 'wax', 'thread'], ['bone', 'bone', 'stone', 'dust'], ['moss', 'bone', 'thread', 'vial'], ['crimson', 'vial', 'wax', 'bone'],
  ['wood', 'bone', 'dust', 'thread'], ['sea', 'vial', 'stone', 'dust'], ['gold', 'wax', 'stone', 'bone'], ['flame', 'wax', 'vial', 'dust'],
  ['violet', 'thread', 'dust', 'stone'], ['teal', 'thread', 'bone', 'vial'], ['sand', 'dust', 'wax', 'stone'], ['slate', 'thread', 'vial', 'bone'],
  // Round 102, the class enchants: Twin String, Still Water (Saint), Weighted Head, Long Haft (Mendicant), Spare Relic, Prism (Anchoress).
  ['gold', 'thread', 'bone', 'wax'], ['sea', 'dust', 'stone', 'vial'], ['iron', 'dust', 'stone', 'bone'], ['wood', 'bone', 'wax', 'thread'], ['violet', 'dust', 'bone', 'stone'], ['rose', 'stone', 'thread', 'vial'],
];

export default {
  ui: { sound: () => [soundIcon(true)], muted: () => [soundIcon(false)] },
  fx: {
    bolt: () => [bolt()], ...Object.fromEntries(Object.keys(BOLTS).map((k) => [`bolt_${k}`, () => [bolt(k)]])),
    impact: () => [0, 1, 2, 3].map(impact),
    ...Object.fromEntries(EN.SIGIL_RAMPS.map((r) => [`sigil_${r}`, () => Array.from({ length: 12 }, (_, i) => EN.sigil(i, r))])), // round 193: one a colour, at full size
    wardenfall: () => Array.from({ length: 12 }, (_, i) => EN.wardenFall(i)),
    burst: () => [0, 1, 2, 3].map(EN.burst),
    smoke: () => [0, 1, 2, 3].map(EN.smoke),
    thurible: () => [0, 1].map(EN.thurible), ...Object.fromEntries(Object.keys(PTHUR).map((k) => [`thurible_${k}`, () => [0, 1].map((i) => pthurible(k, i))])),
    shard: () => [0, 1, 2, 3].map(shard), shardbolt: () => [shardBolt()], crystal: () => Array.from({ length: 16 }, (_, i) => crystal(i)), ...Object.fromEntries(Object.keys(CRYSTALS).flatMap((k) => [[`crystal_${k}`, () => Array.from({ length: 16 }, (_, i) => crystal(i, false, k))], [`crystalbolt_${k}`, () => Array.from({ length: 16 }, (_, i) => crystal(i, true, k))]])), crystalbolt: () => Array.from({ length: 16 }, (_, i) => crystal(i, true)), vdagger: () => Array.from({ length: 16 }, (_, i) => vdagger(i)), ...Object.fromEntries(Object.keys(DAGGERS).filter((k) => k !== 'plain').map((k) => [`vdagger_${k}`, () => Array.from({ length: 16 }, (_, i) => vdagger(i, k))])),
    flask: () => [IC.flask()],
    link: () => [0, 1].map(EN.link),
    hook: () => [EN.hook()],
    scourge: () => [0, 1].map(EN.scourge),
  },
  loot: {
    // Round 193: every gear icon, ingredient, shot and coin comes from icons.mjs.
    item: () => IC.SLOTS.map(IC.plain), setitem: IC.setitem, marms: IC.marms,
    legend: () => { let n = 0; return IC.LEGENDS.map((f) => (f ? f() : ARMS_A([4, 3][n])[n++])); }, // the two gaps are the Anchoress's arms
    mythic: () => IC.MYTHIC.map((f) => f()),
    // The Anchoress's arms (round 71): [reliquary, phylactery] plain, then per set (set * 2 + k).
    aarms: () => Array.from({ length: 1 + Object.keys(IC.SET_LOOKS).length }, (_, k) => ARMS_A(k)).flat(),
    coin: () => [0, 1].map(IC.coin), gold: () => [0, 1, 2].map(IC.goldPile), globe: () => [0, 1].map(IC.globe), vkey: () => [IC.roseKey()],
    // Chrism vials by kind: common, blessed, consecrated, Hallowed.
    chrism: () => ['cloth', 'holy', 'gold', 'ember'].map((m) => IC.flask(m)), emberstone: () => [IC.emberstone()], rtear: () => [IC.relTear()],
    // The reagents: frame = enchant * 3 + k (INGR).
    ingr: () => INGR.flatMap(([r, ...shapes]) => shapes.map((s) => Object.assign(IC.INGR_SHAPES[s](r), { ax: 9, ay: 9 }))),
    ...Object.fromEntries(Object.entries(IC.SHOTS).map(([k, f]) => [k, () => [f()]])),
  },
};
