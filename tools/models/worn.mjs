// Round 221: what a fight does to a Warden. A model asks worn(1) (its first phase is over) or worn(2) (its last) and
// draws itself torn, broken or burning; phased(n, fn) draws fn that way. rent() is a tear in one piece, crack() a crack
// (with light in it if asked), bite() takes a part away, broken edge and all. Keep every hole long and ragged, lying
// along the cloth: a round one, or two beside each other, reads as a mouth or as eyes.
import { mat, poly, sin, cos, PI } from './kit.mjs';
import { HALF, reactions, blow, tween } from './base.mjs';
import { deathFrames } from '../deaths.mjs';
import { OUT } from '../ink.mjs';

let N = 0;
export const worn = (n) => N >= n;
export const phased = (n, fn) => { const was = N; N = n; try { return fn(); } finally { N = was; } };
export const HOLE = mat('ink', 2, 2, 1, 0, 0);
// All pieces laid since n0 (F.n before them).
export const since = (F, n0) => Array.from({ length: F.n - n0 }, (_, i) => n0 + 1 + i);

const SPINE = [[0, 0.1], [0.14, 0.8], [0.3, 0.55], [0.46, 1], [0.62, 0.7], [0.78, 0.86], [1, 0.05]], SPINE2 = [[0.9, 0.5], [0.7, 1], [0.52, 0.6], [0.36, 0.95], [0.2, 0.5]];
const slit = (x, y, l, w, a, g) => { const p = (u, q) => [x + cos(a) * u * l - sin(a) * q * w, y + sin(a) * u * l + cos(a) * q * w], e = g / l; return poly([...SPINE.map(([u, q]) => p(u * (1 + 2 * e) - e, q + (g ? g / w : 0))), ...SPINE2.map(([u, q]) => p(u * (1 + 2 * e) - e, -q - (g ? g / w : 0)))]); };
// A tear on piece id from (x, y), l long at angle a, w to either side. o.lip: the cloth's turned edge, o.M what shows
// inside, o.thread: threads still across it, o.light: a line of light down its middle.
export function rent(F, id, x, y, l, w, a = PI / 2, o = {}) {
  const e = o.lip ? F.piece(slit(x, y, l, w, a, 1.3), o.lip, { on: id, line: false, bev: 1 }) : null, h = F.piece(slit(x, y, l, w, a, 0), o.M || HOLE, { on: e ? [id, e].flat() : id, line: false, flat: !o.M, cast: 0 });
  if (o.light) F.line([[x + cos(a) * l * 0.2, y + sin(a) * l * 0.2], [x + cos(a) * l * 0.5 + 0.8, y + sin(a) * l * 0.5], [x + cos(a) * l * 0.82, y + sin(a) * l * 0.82]], o.light, h);
  if (o.thread) for (const u of [0.3, 0.52, 0.72]) { const c = [x + cos(a) * l * u, y + sin(a) * l * u]; F.line([[c[0] + sin(a) * w, c[1] - cos(a) * w], [c[0] - sin(a) * w, c[1] + cos(a) * w + 1]], o.thread, h); }
  return h;
}
export function crack(F, id, pts, light = null, dark = 'ink1') { F.line(pts, dark, id ?? 'any'); if (light) F.line(pts.map(([x, y]) => [x + 1, y]), light, id ?? 'any'); }
// Take away what lies in the shape (only of the pieces in ids); the broken edge gets its line.
export function bite(F, pts, ids) {
  const sh = poly(pts), on = new Set([].concat(ids)), { w, h } = F, gone = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const I = y * w + x; if (F.px[I] < 0) continue; const [mx, my] = F.inv(x + 0.5, y + 0.5); if (sh.d(mx, my) >= 0) continue; if (!on.has(F.id[I]) && F.id[I] !== 0) continue; gone.push(I); }
  for (const I of gone) { F.px[I] = -1; F.id[I] = 0; F.tone[I] = -1; F.ln[I] = 0; }
  const edge = gone.filter((I) => { const x = I % w; return (x > 0 && F.id[I - 1]) || (x < w - 1 && F.id[I + 1]) || (I >= w && F.id[I - w]) || (I < w * (h - 1) && F.id[I + w]); }); for (const I of edge) F.px[I] = OUT;
}

// The sheets of a set of Wardens ({ id: fn(t, atk) }): the plain one, and one for each phase of a Warden's fight (mon_w1_<id>, mon_w2_<id>, the same anims), loaded only when that
// Warden comes. It dies as it looks in its last phase.
const OVER = { bellwright: 0.06, charnelKing: 0.08 }; // how far past the wind-up it leans (two hands on one haft stay on it)
export function wardenSheets(sets) {
  const out = { mon_warden: {} };
  for (const [id, fn] of Object.entries(sets)) {
    const o = OVER[id] ?? 0.16, hit = reactions(() => fn(0), 0.8).hit, all = { [`${id}_walk`]: () => HALF.map((t) => fn(t)), [`${id}_attack`]: () => blow(fn, 2, () => tween([1 + o, 0, -o], () => fn(0, 1))), [`${id}_hit`]: hit };
    Object.assign(out.mon_warden, all, { [`${id}_die`]: () => deathFrames(id, phased(2, () => fn(0))) });
    for (const n of [1, 2]) out[`mon_w${n}_${id}`] = Object.fromEntries(Object.entries(all).map(([k, f]) => [k, () => phased(n, f)]));
  }
  return out;
}
