// Effects and small objects in the sculpted style, at the v5 size.
// Solid things (bolt, thurible, flask, chain, hook) are SDF models.
// Soft things (impacts, blood bursts, smoke, orbs) are 2D metaball forms lit
// from the top-left and banded onto palette ramps, with no dithering.
import { ARMS_A } from './chapel.mjs';
import * as IC from './icons.mjs';
import * as EN from './energy.mjs';
import * as AR from './arms.mjs';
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
// Bolts, daggers, shards and censers are in arms.mjs (round 194).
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
  // Round 208, the rare ones, three each: [ramp, shape] pairs, since the parts of one differ in stuff. Order as in ENCHANTS.
  [['sea', 'lamp'], ['flame', 'coil'], ['iron', 'fork']], [['gold', 'coin'], ['iron', 'nail'], ['teal', 'coin']], [['slate', 'curb'], ['sea', 'bell'], ['holy', 'vial']], [['holy', 'fork'], ['slate', 'feather'], ['sea', 'nail']],
  [['violet', 'feather'], ['slate', 'knot'], ['wood', 'nail']], [['gold', 'hours'], ['bone', 'fork'], ['gold', 'bell']], [['slate', 'pebble'], ['sand', 'knot'], ['blood', 'lot']], [['sand', 'wheel'], ['wood', 'dust'], ['bone', 'bone']],
  [['violet', 'lot'], ['gold', 'knot'], ['gold', 'crown']], [['ember', 'coil'], ['ink', 'dust'], ['blood', 'bell']],
];

const turns = (fn) => () => Array.from({ length: 16 }, (_, i) => fn(i));
export default {
  ui: { sound: () => [soundIcon(true)], muted: () => [soundIcon(false)] },
  fx: {
    bolt: () => [AR.bolt()], ...Object.fromEntries(AR.BOLT_LOOKS.map((k) => [`bolt_${k}`, () => [AR.bolt(k)]])),
    impact: () => [0, 1, 2, 3].map(impact),
    ...Object.fromEntries(EN.SIGIL_RAMPS.map((r) => [`sigil_${r}`, () => Array.from({ length: 12 }, (_, i) => EN.sigil(i, r))])), // round 193: one a colour, at full size
    wardenfall: () => Array.from({ length: 12 }, (_, i) => EN.wardenFall(i)),
    burst: () => [0, 1, 2, 3].map(EN.burst),
    smoke: () => [0, 1, 2, 3].map(EN.smoke),
    thurible: () => [0, 1].map(EN.thurible), ...Object.fromEntries(AR.CENSERS.map((k) => [`thurible_${k}`, () => [0, 1].map((i) => AR.censer(k, i))])),
    shard: () => [0, 1, 2, 3].map(AR.shard), shardbolt: () => [AR.shardBolt()], crystal: turns((i) => EN.crystal(i)), crystalbolt: turns((i) => EN.crystal(i, true)),
    ...Object.fromEntries(AR.SHARD_LOOKS.flatMap((k) => [[`crystal_${k}`, turns((i) => AR.premiumShard(i, k, false))], [`crystalbolt_${k}`, turns((i) => AR.premiumShard(i, k, true))]])),
    ...Object.fromEntries(AR.DAGGER_LOOKS.map((k) => [k === 'plain' ? 'vdagger' : `vdagger_${k}`, turns((i) => AR.dagger(i, k))])),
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
    ingr: () => INGR.flatMap(([r, ...shapes]) => (Array.isArray(r) ? [r, ...shapes] : shapes.map((s) => [r, s])).map(([q, s]) => Object.assign(IC.INGR_SHAPES[s](q), { ax: 9, ay: 9 }))),
    ...Object.fromEntries(Object.entries(IC.SHOTS).map(([k, f]) => [k, () => [f()]])),
  },
};
