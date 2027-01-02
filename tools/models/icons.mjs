// Round 193: the pictures of gear: every vestment and weapon slot, the set pieces, the Hallowed pieces, the mythic
// Wounds and the Enchanter's ingredients. Drawn in inked pieces (ink.mjs, kit.mjs) at 24 x 24 (ingredients 18 x 18).
// A slot is drawn from a palette P (materials by role) and leaves one spot, its MARK, where a set's emblem or a Hallowed
// piece's own detail goes, so the emblem is part of the piece: sewn on a hood, set in a ring, hung from the beads.
import { TABLE_ICONS, TABLE_EM } from './tablesets.mjs';
import { mir } from '../mirror.mjs';
import { Fig, join, tone, chain, ell, poly, smooth, rect, ring, cut, C, mat, glow, sin, cos, PI } from './kit.mjs';
import { getModelK } from '../sdf.mjs';
import { IDX } from '../ink.mjs';
import { ramp as rampOf } from '../palette.mjs';
import { gearLook, classCut, fromLook, plains } from './gearlooks.mjs';

const crop = (f, w, h) => { if ((f.w === w && f.h === h) || getModelK() !== 1) return { w: f.w, h: f.h, px: f.px }; const px = new Int16Array(w * h).fill(-1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = f.px[y * f.w + x]; return { w, h, px }; };
export const ic = (fn, w = 24, h = w) => { const F = new Fig(w, h); fn(F); return crop(F.frame(0, 0), w, h); };
// Round 198 (the owner's rule): an icon is the same on both sides. Draw the left half; `mir` lays its mirror image over
// the right. Every gear, Wound and ingredient picture goes through it (`icm`).
export { mir };
export const icm = (fn, w = 24, h = w) => mir(ic(fn, w, h));
const L = (F, a, b, r, M, o) => F.piece(chain([[...a, r], [...b, r]]), M, o); // a rod
const dark = mat('ink', 2, 2, 1, 0);
const cream = C.creamD, G = (r) => glow(r, 0, 2, 5);

// The plain look of each slot: cl cloth, cd its dark side, tr trim, le leather, ld dark leather, me metal, ge the stone or
// beads, gl a light, bo bone, wo wood.
const BASE = { cl: C.crimson, cd: C.crimsonD, tr: C.gold, le: C.leather, ld: C.leatherD, me: C.iron, ge: mat('blood', 1, 3, 5, 7, 8, { shiny: 1 }), gl: G('ember'), bo: C.boneD, wo: C.wood };
const knife = (F, g, a, len, P, o = {}) => { // a curved dagger: grip at g, point toward a
  const d = [cos(a), sin(a)], Q = (l, n = 0) => [g[0] + d[0] * l - d[1] * n, g[1] + d[1] * l + d[0] * n], cu = (t) => -t * t * (o.cu ?? 2.2), w = o.w || 1;
  L(F, Q(-3.6), Q(0.8), 1, P.ld, { cast: 0 }); F.piece(ell(Q(-4.2), 1.3), P.tr, { cast: 0 }); F.dot(...Q(-2.4), 'ink1'); F.dot(...Q(-0.8), 'ink1');
  F.piece(poly([Q(1.4, -1.3 * w), Q(len * 0.45, cu(0.45) - 1.6 * w), Q(len * 0.8, cu(0.8) - 1.2 * w), Q(len, cu(1)), Q(len * 0.75, cu(0.75) + 1.3 * w), Q(len * 0.4, cu(0.4) + 1.6 * w), Q(1.4, 1.3 * w)]), P.me, { bev: 1.4 });
  F.line([Q(3, 0.1), Q(len * 0.7, cu(0.7) + 0.2)], P.blood || 'iron4'); L(F, Q(1, -2.5), Q(1, 2.5), 0.85, P.tr, { cast: 0 });
};

// ---------------------------------------------------------------- slots ---
export const MARK = { hood: [12, 19], mantle: [12, 11.6], gloves: [6, 12], girdle: [12, 17.4], greaves: [7, 8.6], rosary: [12, 19], seal: [12, 6.6], relic: [12, 13], bow: [12, 15], quiver: [12, 14.6], mace: [12, 12], satchel: [12, 14], gsword: [12, 15.6], bellows: [12, 13], lsling: [12, 19], lpouch: [12, 15.6] };
export const SLOT = {
  // An empty hood, the cowl hanging in folds, its hem torn. Nothing inside.
hood(F, P) {
    const id = F.piece(poly([[12, 0.8], [8.4, 1.6], [5, 5], [3.6, 10], [4.2, 15], [1.6, 20], [4.4, 21], [6, 22.8], [8.8, 21.4], [12, 23], [15.2, 21.4], [18, 22.8], [19.6, 21], [22.4, 20], [19.8, 15], [20.4, 10], [19, 5], [15.6, 1.6]]), P.cl);
    F.fold([[10.4, 2.2], [6.8, 6], [5.6, 10.6], [6, 15]], -1, id); F.fold([[5.4, 16], [4, 20]], 1, id); F.fold([[8.4, 18], [7.6, 21]], 1, id);
    F.piece(ell([12, 10.4], 6, 7), P.tr); F.piece(ell([12, 11], 4.7, 5.7), dark, { flat: true, line: false, cast: 0 });
    F.piece(poly([[4.8, 15.4], [8.6, 17.4], [12, 18], [15.4, 17.4], [19.2, 15.4], [19.6, 17.4], [15.6, 19.6], [12, 20.2], [8.4, 19.6], [4.4, 17.4]]), P.cd); F.piece(ell([12, 18.8], 1.8), P.tr); F.dot(11, 18, 'ink1');
    for (const [x, y] of [[5, 19], [7, 20]]) F.dot(x, y, 'ink1', id);
  },
  // A sleeveless coat with wide shoulders, a stole, a belt and a ragged skirt.
  mantle(F, P) {
    const id = F.piece(poly([[6.4, 3.8], [9.5, 2], [14.5, 2], [17.6, 3.8], [22.4, 7], [21, 12.2], [18, 10.8], [18.2, 16], [20.2, 22], [17.4, 21], [15.6, 22.8], [12.4, 21.4], [9.4, 22.8], [7.6, 21.2], [4, 22.2], [5.8, 16], [6, 10.8], [3, 12.2], [1.6, 7]]), P.cl);
    for (const [x, x2] of [[8, 7], [11, 10.6], [14.6, 15.2], [17, 18]]) F.fold([[x, 17.4], [x2, 21.4]], 1, id); F.fold([[6.4, 5.4], [6.4, 10.6]], 1, id); F.fold([[17.6, 5.4], [17.6, 10.6]], 1, id); F.fold([[9.2, 11], [9, 15]], 1, id);
    F.piece(ell([12, 3.8], 2.8, 1.9), dark, { flat: true, line: 'ink0' });
    for (const s of [-1, 1]) F.piece(poly([[12 + s * 4.6, 2.8], [12 + s * 2.6, 3], [12 + s * 0.2, 9.6], [12 + s * 0.4, 15], [12 + s * 2.6, 15], [12 + s * 2.6, 9.4]]), P.cd);
    F.piece(rect(5.4, 15, 13.2, 2.3), P.ld); F.piece(rect(10.4, 14.4, 3.2, 3.4, 0.6), P.tr); F.dot(11, 15, 'ink1'); F.dot(12, 16, 'ink1');
    for (const s of [-1, 1]) { F.piece(poly([[12 + s * 6.6, 3.6], [12 + s * 10.8, 6.8], [12 + s * 9.8, 10.2], [12 + s * 6.4, 8]]), P.me); F.dot(12 + s * 8.4, 6.4, 'iron0'); }
  },
  // A gauntlet, fingers up and half closed: plated knuckles, a buckled wrist, a flared cuff.
gloves(F, P) {
    // The left one of a pair, fingers up, the thumb turned in.
    F.piece(poly([[1.4, 22.4], [2.6, 16.4], [9.6, 16.4], [10.8, 22.4], [6, 23.2]]), P.cl); F.line([[3, 21.4], [6, 22], [9.4, 21.4]], 'ink1');
    F.piece(chain([[8.8, 14.4, 1.3], [10.6, 12, 1.15], [10.8, 9.6, 0.95]]), P.le);
    for (const [x, y] of [[2.4, 4.6], [4.6, 2.6], [6.9, 2.4], [9, 4]]) { F.piece(chain([[x, y, 0.85], [x, y + 3, 0.95], [x * 0.94 + 0.4, 9, 1]]), P.le, { cast: 0 }); F.dot(x, y + 3, 'ink1'); }
    const id = F.piece(poly([[2, 8], [9.4, 8], [10, 12], [9.4, 16.8], [2.6, 16.8], [1.8, 12]]), P.le); F.fold([[4.4, 10.4], [4.6, 14.8]], 1, id); F.fold([[7.2, 10.4], [7, 14.8]], 1, id);
    F.piece(poly([[1.6, 7.6], [9.8, 7.6], [9.8, 10], [1.6, 10]]), P.me); for (const x of [3.6, 5.6, 7.6]) F.line([[x, 7.8], [x, 9.8]], 'iron4'); 
    F.piece(rect(1.8, 15.6, 8.4, 2.1), P.ld); F.piece(rect(4.8, 15, 2.6, 3, 0.5), P.tr); F.dot(6, 16, 'ink1');
  },
  // A heavy belt lying in a loop, studded, a pouch on it, the tongue hanging through the buckle.
girdle(F, P) {
    F.piece(cut(ell([12, 9.4], 10.4, 5.8), ell([12, 11.2], 8.4, 4.8)), P.ld);
    const arc = (dy, sx = 10.4) => Array.from({ length: 13 }, (_, i) => { const a = PI - i / 12 * PI; return [12 + cos(a) * sx, 9.6 + dy + sin(a) * 5.8]; });
    const id = F.piece(poly([...arc(-0.6), ...arc(4.4).reverse()]), P.le); F.fold(arc(0.9).slice(1, 12), -1, id); F.fold(arc(3.2).slice(1, 12), 1, id);
    for (const i of [0.9, 2.4]) { const a = PI - i / 12 * PI; F.piece(ell([12 + cos(a) * 10.2, 11.6 + sin(a) * 5.8], 0.95), P.me, { cast: 0 }); }
    F.piece(poly([[4.8, 14.6], [8, 15.8], [7.6, 21], [6, 22.4], [4.4, 20.4]]), P.ld); F.dot(6, 18, 'ink0'); F.dot(6, 20, 'ink0');
    F.piece(cut(rect(8, 13.8, 8, 7, 1), rect(10, 15.6, 4, 3.4)), P.tr); F.piece(rect(11.3, 14.6, 1.4, 5.4), P.me, { cast: 0 });
  },
  // A pair of worn boots, plated at the knee and shin, strapped, mud on the soles.
greaves(F, P) {
    // The left one of a pair, seen from the front, the toe turned out.
    const id = F.piece(poly([[3.2, 2.6], [10.6, 2.6], [10.8, 9], [10, 14], [10.6, 17], [10.6, 21.6], [1, 21.6], [0.8, 19], [3.6, 15.4], [3.6, 10]]), P.le); F.fold([[4, 14], [7, 15], [10, 14.4]], 1, id); F.fold([[3.4, 17.4], [7, 18.4], [10.4, 17.6]], 1, id);
    F.piece(rect(0.6, 20.8, 10.4, 1.9, 0.5), P.ld, { shift: 1 }); F.piece(poly([[3.4, 16.8], [1, 18.8], [0.8, 20.8], [5.6, 20.8], [6, 17.6]]), P.me);
    F.piece(poly([[4, 3], [10, 3], [10.2, 9], [8.8, 14.4], [7, 15.4], [5, 14.2], [3.8, 9]]), P.me); F.line([[6, 6], [6.4, 13]], 'iron1'); F.piece(poly([[3, 3.6], [4.2, 1.2], [9.8, 1.2], [11, 3.6], [9.6, 5.6], [4.4, 5.6]]), P.me);
    for (const y of [7.4, 11.4]) { F.piece(rect(3.4, y, 7.2, 1.2), P.ld, { cast: 0, line: false }); F.dot(4, y, 'gold1'); F.dot(5, y, 'gold2'); }
  },
  // Prayer beads on a knotted cord, some of them cracked, a pendant below.
  rosary(F, P) {
    const n = 14, at = (i) => { const a = PI / 2 + i / n * PI * 2; return [12 + cos(a) * 8.2, 8 + sin(a) * 6.4]; };
    F.piece(ring([12, 8], 8.4, 6.6, 0.9), P.ld, { cast: 0 });
    for (let k = 1; k < n; k++) { const i = k % 2 ? (k + 1) / 2 : n - k / 2, p = at(i); F.piece(ell(p, i % 4 === 0 ? 1.9 : 1.6), i % 4 === 0 ? P.tr : P.ge, { cast: 0 }); F.dot(p[0] - 0.8, p[1] - 0.8, i % 4 === 0 ? 'gold0' : P.gd || 'blood0'); }
    L(F, [12, 14.8], [12, 17], 0.9, P.tr, { cast: 0 });
  },
  // A heavy ring, its band cut with letters, claws round the stone.
  seal(F, P) {
    F.piece(ring([12, 14.6], 7.6, 7.4, 2.7), P.tr); F.piece(ring([12, 14.6], 5.2, 5, 0.8), P.tr, { shift: 2, line: false });
    for (const a of [0.5, 0.95, 1.4, 1.85, 2.3, 2.7]) F.dot(12 + cos(a) * 6.3, 14.6 + sin(a) * 6.1, 'ink1');
    F.piece(poly([[6, 8], [7.6, 3.6], [16.4, 3.6], [18, 8], [14.6, 11], [9.4, 11]]), P.tr);
  },
  // A bone bound in wire and gilt, a written strip tied to it with a wax seal.
relic(F, P) {
    const id = F.limb(() => { for (const [x, y] of [[9.6, 2.8], [14.4, 2.8], [9.6, 21.2], [14.4, 21.2]]) F.piece(ell([x, y], 2.3), P.bo); return F.piece(chain([[12, 3.6, 2.2], [12, 8, 1.7], [12, 16, 1.7], [12, 20.4, 2.2]]), P.bo); });
    F.line([[11, 6], [10, 8]], 'bone4', id);
    F.piece(poly([[6.4, 8.6], [17.6, 8.6], [17, 13], [17.8, 17.6], [12, 16.8], [6.2, 17.6], [7, 13]]), cream); for (const y of [11, 13, 15]) F.line([[8.4, y], [y === 15 ? 10 : 15, y]], 'shroud3');
    for (const y of [6.4, 19]) F.piece(rect(9, y - 1, 6, 2.1, 0.5), P.tr, { cast: 0 }); for (const y of [8.4]) F.piece(rect(5.8, y - 0.8, 12.4, 1.7, 0.5), P.ld, { cast: 0 });
  },
  // The crossbow, aimed up and to the right: a banded stock, a steel prod, the string drawn, a bolt laid in.
bow(F, P) {
    F.line([[1.4, 12.6], [12, 16.4]], 'bone1');
    F.piece(chain(smooth([[1.2, 12.4], [3, 8], [7, 5.4], [12, 4.8]]).map((p, i, a) => [p[0], p[1], 0.5 + i / (a.length - 1) * 0.7])), P.me);
    const id = F.piece(poly([[10.4, 5], [13.6, 5], [13.9, 15], [14.6, 18], [15.4, 22.4], [12, 23.4], [8.6, 22.4], [9.4, 18], [10.1, 15]]), P.wo); F.fold([[11, 7], [10.8, 16], [10.2, 21]], -1, id);
    F.piece(rect(9.4, 5.6, 5.2, 2.1, 0.5), P.tr, { cast: 0 }); F.piece(rect(9.4, 18, 5.2, 1.9, 0.5), P.tr, { cast: 0 }); F.piece(chain([[8.6, 16.6, 0.8], [8, 19, 0.8]]), P.ld, { cast: 0 });
    F.piece(rect(11.4, 4, 1.2, 12), P.bo, { cast: 0 }); F.piece(poly([[12, 0.2], [14, 4], [12, 5], [10, 4]]), P.me, { cast: 0 });
  },
  // A stitched leather case of bolts on a shoulder strap.
quiver(F, P) {
    F.piece(chain(smooth([[7, 8], [2.4, 11], [2.6, 17], [8, 21.6]]).map(([x, y]) => [x, y, 0.95])), P.ld);
    for (const [x, y] of [[8.4, 2.6], [12, 1]]) { F.piece(rect(x - 0.6, y, 1.2, 7), P.wo, { cast: 0 }); F.piece(poly([[x, y - 0.6], [x + 1.8, y + 0.8], [x + 1.8, y + 4], [x, y + 5], [x - 1.8, y + 4], [x - 1.8, y + 0.8]]), P.bo, { cast: 0 }); F.line([[x - (x === 12 ? 1 : 0.4), y], [x - (x === 12 ? 1 : 0.4), y + 4]], 'ink2'); }
    const id = F.piece(poly([[5.8, 7], [18.2, 7], [16.4, 20.4], [14.6, 23], [9.4, 23], [7.6, 20.4]]), P.le); for (let k = 0; k < 5; k++) F.dot(7.4 + k * 0.2, 10 + k * 2, 'ink1', id); F.fold([[9, 9.4], [9.4, 18.6]], -1, id);
    F.piece(rect(5, 6.4, 14, 2.4, 0.5), P.tr); F.piece(rect(7, 19, 10, 2.1, 0.5), P.tr);
  },
  // The Vesper's two curved blades, crossed.
  mace(F, P) { knife(F, [5.2, 19], -0.86, 20, P); knife(F, [18.8, 19], PI + 0.86, 20, { ...P }, { cu: -2.2 }); },
  // A flat satchel of throwing knives.
  satchel(F, P) {
    F.piece(chain(smooth([[4.6, 9.6], [7, 3.4], [12, 1.6], [17, 3.4], [19.4, 9.6]]).map(([x, y]) => [x, y, 1])), P.ld);
    for (const [x, a] of [[8, -0.25], [12, 0], [16, 0.25]]) { L(F, [x, 10], [x + sin(a) * 5, 5.4], 0.95, P.ld, { cast: 0 }); F.piece(ell([x + sin(a) * 5.4, 4.8], 1.2), P.tr, { cast: 0 }); }
    const id = F.piece(poly([[3.8, 9], [20.2, 9], [21.4, 19], [18.6, 22.8], [5.4, 22.8], [2.6, 19]]), P.le); F.fold([[4.8, 17], [5.4, 21.4]], 1, id); F.fold([[19, 17], [18.4, 21.4]], 1, id); F.line([[6, 21.4], [18, 21.4]], 'ink1');
    const f = F.piece(poly([[3.2, 8.4], [20.8, 8.4], [21, 13.4], [16, 16.8], [12, 18.6], [8, 16.8], [3, 13.4]]), P.cl); for (const [x, y] of [[4.6, 12.8], [7, 14.8], [9.4, 16.2], [14.4, 16.2], [17, 14.8], [19.2, 12.8]]) F.dot(x, y, 'ink1', f);
    F.piece(rect(10.8, 16, 2.6, 5), P.ld, { cast: 0 }); F.piece(rect(10.2, 18, 3.8, 2.8, 0.5), P.tr, { cast: 0 }); F.dot(12, 19, 'ink1');
  },
  // The Bloodsmith's greatsword, point up: dark iron with the blood set hard along both edges (cr is that blood).
  gsword(F, P) {
    const cr = P.cr || mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 });
    F.piece(poly([[12, -0.6], [14.8, 3.6], [15.2, 5.6], [17, 5], [15.7, 8.6], [16.8, 9.8], [15.3, 13], [15.3, 16], [8.7, 16], [8.7, 13], [7.2, 9.8], [8.3, 8.6], [7, 5], [8.8, 5.6], [9.2, 3.6]]), cr, { bev: 1.4 });
    F.piece(poly([[12, 3.4], [13.6, 6], [13.6, 16], [10.4, 16], [10.4, 6]]), P.me, { bev: 1.4, cast: 0 }); F.line([[9, 5], [9, 14]], 'blood0');
    F.piece(chain([[12, 16, 1.2], [12, 21, 1.25]]), P.wo, { cast: 0 }); for (const y of [19, 21]) F.line([[11, y], [13, y]], 'ink1');
    F.piece(chain([[4, 14.6, 0.8], [6.6, 16.2, 1], [12, 16.8, 1.3], [17.4, 16.2, 1], [20, 14.6, 0.8]]), P.tr, { cast: 0 }); F.piece(ell([12, 22.6], 1.7, 1.3), P.tr, { cast: 0 });
  },
  // The furnace's bellows, hung by its nozzle: two boards, pleated hide, a brass spout.
  bellows(F, P) {
    F.piece(chain([[8.6, 4.6, 1.05], [7.2, 0.9, 1.25]]), P.wo); F.piece(chain([[15.4, 4.6, 1.05], [16.8, 0.9, 1.25]]), P.wo);
    const id = F.piece(poly([[12, 3], [17.6, 4.6], [21, 9], [20, 13.6], [14.4, 19], [9.6, 19], [4, 13.6], [3, 9], [6.4, 4.6]]), P.le, { bev: 2 }); for (const k of [0, 1, 2]) F.fold([[4.6 + k * 1.6, 7 + k * 0.6], [4.8 + k * 1.5, 12], [9.8 + k * 0.4, 18]], 1, id);
    F.piece(poly([[12, 5.4], [15.6, 6.4], [17.4, 9.4], [16.6, 12.6], [13.4, 17], [10.6, 17], [7.4, 12.6], [6.6, 9.4], [8.4, 6.4]]), P.cl, { bev: 1.6 }); for (const [x, y] of [[9.8, 16]]) F.dot(x, y, 'gold1');
    F.piece(poly([[9.8, 18.4], [14.2, 18.4], [13.4, 23.4], [10.6, 23.4]]), P.tr); F.piece(rect(9, 17.6, 6, 1.8, 0.4), P.me, { cast: 0 });
  },
  // Round 252, the Ossuarist's sling, hung by its finger loop: two braided cords that part, a leather cradle, a knucklebone standing in it.
  lsling(F, P) {
    const Q = smooth([[11, 3.6], [6, 6], [2.8, 10.4], [2.6, 16]], 5), CO = P.co || C.rope;
    F.piece(chain(Q.map(([x, y]) => [x, y, 0.95])), CO); Q.forEach(([x, y], k) => { if (k % 2) F.dot(x - 0.4, y, 'ink1'); });
    F.piece(ring([12, 2.6], 2.7, 2.4, 1.1), P.tr, { cast: 0 }); F.piece(rect(10.2, 4.6, 3.6, 1.8), P.tr, { cast: 0 });
    F.piece(join(ell([10.2, 9.6], 1.9), ell([13.8, 9.6], 1.9), rect(10, 9.6, 4, 9)), P.bo, { cast: 0 });
    const id = F.piece(poly([[1.2, 15], [5, 16.2], [9, 16.8], [12, 17], [15, 16.8], [19, 16.2], [22.8, 15], [21.4, 20], [17, 23], [12, 23.6], [7, 23], [2.6, 20]]), P.le, { bev: 2 }); F.fold([[4, 18], [7.4, 21.6]], 1, id); F.fold([[7.6, 18], [9, 20.6]], 1, id);
  },
  // Its pouch: a drawstring sack of bones, two of them standing out of its mouth.
  lpouch(F, P) {
    for (const [a, b] of [[[8.4, 8], [6.6, 2.4]], [[12, 8], [12, 1.8]]]) { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-sin(u) * 1.2, cos(u) * 1.2]; F.piece(join(chain([[...a, 1.1], [...b, 1.1]]), ell([b[0] + n[0], b[1] + n[1]], 1.4), ell([b[0] - n[0], b[1] - n[1]], 1.4)), P.bo, { cast: 0 }); }
    F.piece(poly([[6, 6.4], [9, 5.6], [12, 6.4], [15, 5.6], [18, 6.4], [16.4, 10], [7.6, 10]]), P.cl); const id = F.piece(poly([[8, 9.4], [16, 9.4], [20.6, 14], [21.4, 18.6], [18.4, 22.6], [12, 23.4], [5.6, 22.6], [2.6, 18.6], [3.4, 14]], { smooth: 3 }), P.le, { bev: 3.4 });
    F.fold([[8.6, 11], [6, 14.6]], 1, id); F.fold([[10.4, 11], [9.8, 13]], 1, id); F.fold([[4.4, 18], [6.6, 21.4]], 1, id); F.piece(chain([[7.4, 9.4, 1], [16.6, 9.4, 1]]), P.tr, { cast: 0 });
    F.piece(chain([[6.8, 9.8, 0.7], [4, 11.4, 0.7], [2.6, 14.4, 0.7]]), P.tr, { cast: 0 }); F.piece(ell([2.6, 16], 1.3, 1.5), P.me, { cast: 0 });
  },
};
// What sits at the mark on a plain piece.
const PLAIN = {
  rosary: (F, m, P) => { F.piece(join(rect(11, 15.4, 2, 8), rect(9, 17.4, 6, 2)), P.tr, { flat: true }); F.dot(11, 15.4, 'gold0'); F.dot(9, 17.4, 'gold0'); F.dot(11, 18, 'blood1'); },
  seal: (F, m, P) => { F.piece(ell([12, 6.8], 3.4, 2.7), P.ge); F.dot(10, 5, 'white'); for (const [x, y] of [[8.4, 5.2], [15.4, 5.2], [9.4, 9], [14.4, 9]]) F.dot(x, y, 'gold0'); },
  relic: (F) => { F.piece(ell([12, 17], 1.9), C.gore); F.dot(11, 16, 'blood0'); },
  mantle: (F) => { for (const y of [8, 10, 12]) F.dot(11, y, 'gold1'); },
  bellows: (F) => { F.piece(ring([12, 10.6], 2.6, 2.6, 1), C.iron, { cast: 0 }); F.dot(11, 10, 'blood0'); F.dot(11, 11, 'blood2'); },
  gsword: (F) => { for (const y of [6, 8, 10, 12]) F.dot(11, y, y % 4 ? 'blood1' : 'blood0'); F.dot(11, 16, 'blood0'); F.dot(12, 16, 'blood2'); },
  lsling: (F) => { for (const y of [17, 19, 21]) F.dot(11, y, 'sand1'); },
  lpouch: (F) => { for (const y of [12, 14, 16, 18, 20]) { F.dot(11, y, 'sand1'); F.dot(10, y + 1, 'ink1'); } },
};
export function slotIcon(slot, look = {}, mark, over) {
  const P = { ...BASE, ...look }; return icm((F) => { if (look.under) look.under(F, P, slot); SLOT[slot](F, P); if (mark) mark(F, MARK[slot], P, slot); else if (PLAIN[slot]) PLAIN[slot](F, MARK[slot], P); if (over) over(F, P); });
}

// --------------------------------------------------------- plain pieces ---
const steelB = { me: C.steel };
const PLAINLOOK = { hood: {}, mantle: { cl: C.violetD, cd: C.night }, gloves: { cl: C.brownD }, girdle: {}, greaves: {}, rosary: { ge: mat('blood', 2, 3, 5, 7, 8, { shiny: 1 }) }, seal: { tr: C.goldD }, relic: {}, bow: {}, quiver: {}, mace: steelB, satchel: { cl: C.crimsonD }, gsword: { me: C.ironD, tr: C.bronze }, bellows: { cl: C.wood, wo: C.wood, tr: C.bronze }, lsling: { bo: C.bone }, lpouch: { cl: C.leatherD, tr: C.rope, bo: C.bone } };
export const plain = (slot) => slotIcon(slot, PLAINLOOK[slot]);
export const SLOTS = ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver'];

// ----------------------------------------------------------- set pieces ---
// Each set's own materials and its emblem, drawn in hand-placed pixels at the slot's mark. Sets in index.html's SET_ICONS
// order. An emblem: rows of characters, a key of palette names.
const EM = { // even widths, each row the same read both ways
  cross: [['.aa.', '.bb.', 'abba', 'bccb', '.bb.', '.bb.', '.cc.'], { a: 'bone0', b: 'bone2', c: 'bone4' }],
  nail: [['aaaa', 'cbbc', '.bb.', '.bb.', '.bb.', '.cc.', '.cc.'], { a: 'gold0', b: 'gold2', c: 'gold3' }],
  flame: [['..aa..', '..bb..', '.baab.', 'cbaabc', 'cbaabc', 'dcbbcd', '.dccd.'], { a: 'ember0', b: 'ember1', c: 'ember2', d: 'ember3' }],
  drop: [['..aa..', '..bb..', '.abba.', '.baab.', 'cbaabc', 'cbbbbc', '.dccd.'], { a: 'holy0', b: 'holy1', c: 'holy2', d: 'holy3' }],
  link: [['.aa.', 'a..b', 'b..b', '.cc.', '.dd.', 'c..c', 'd..d', '.dd.'], { a: 'bone0', b: 'bone2', c: 'iron0', d: 'iron2' }],
  candle: [['..ee..', '..ff..', '..aa..', '..bb..', '..bb..', '..cc..', 'gggggg'], { a: 'bone0', b: 'bone1', c: 'bone3', e: 'ember0', f: 'ember1', g: 'gold1' }],
  shard: [['..aa..', '..aa..', '.abba.', '.abba.', '.bccb.', '..cc..', '..cc..'], { a: 'violet0', b: 'violet1', c: 'violet3' }],
  patch: [['sassas', 'abbbba', 'sbccbs', 'sbccbs', 'abbbba', 'sassas'], { a: 'wood1', b: 'wood2', c: 'wood3', s: 'bone1' }],
  blades: [['a....a', 'ab..ba', '.abba.', '..bb..', '.gbbg.', 'g.gg.g'], { a: 'iron0', b: 'iron2', g: 'gold2' }],
  moon: [['......', 'a....a', 'ab..ba', 'bb..bb', '.bbbb.', '..cc..'], { a: 'gold0', b: 'gold1', c: 'gold3' }],
  vial: [['.ww.', '.ss.', '.aa.', 'gbbg', 'abba', 'bccb', '.cc.'], { w: 'wood2', s: 'iron1', a: 'flame0', b: 'flame1', c: 'flame3', g: 'iron0' }],
  hook: [['..aa..', '.a..a.', '..aa..', '..bb..', 'r.bb.r', 'ab..ba'.replace('..', 'bb'), '.abba.'], { a: 'iron0', b: 'iron2', r: 'blood2' }],
  whirl: [['..aa..', 'b.aa.b', '.bggb.', '.bggb.', 'b.cc.b', '..cc..'], { a: 'iron0', b: 'iron1', c: 'iron3', g: 'gold1' }],
  plank: [['..aa..', '..bb..', 'abbbba', 'bccccb', '..bb..', '..bb..', '..cc..'], { a: 'wood0', b: 'wood1', c: 'wood3' }],
  splint: [['..aa..', 'b.aa.b', 'bbaabb', 'cbbbbc', '.cbbc.', '..cc..'], { a: 'white', b: 'holy0', c: 'holy2' }],
  book: [['rrrrrr', 'rrggrr', 'rgGGgr', 'rrggrr', 'rrggrr', 'pppppp'], { r: 'crimson2', g: 'gold1', G: 'gold0', p: 'bone1' }],
  lamp: [['..kk..', '.kkkk.', 'kbaabk', 'kaaaak', 'kbaabk', 'kckkck', '.kkkk.'], { k: 'gold3', a: 'ember0', b: 'ember1', c: 'ember2' }],
  briar: [['.t..t.', 'tbbbbt', '.b..b.', '.brrb.', 'tbbbbt', '.t..t.'], { b: 'wood2', t: 'wood0', r: 'blood1' }],
  // Round 232, the Bloodsmith's sets: a live ember, an anvil, an open vein, a furnace grate, a red link, a forge maul.
  ember: [['..aa..', '.a..a.', '.kbbk.', 'kbccbk', 'kkcckk', '.kddk.', '..kk..'], { a: 'ember2', b: 'ember0', c: 'gold0', d: 'ember2', k: 'ink3' }],
  anvil: [['aaaaaa', 'bbbbbb', '.bccb.', '..cc..', '.bccb.', 'bbccbb'], { a: 'iron0', b: 'iron1', c: 'iron3' }],
  vein: [['..aa..', '..bb..', '.abba.', 'abccba', 'bbccbb', 'cbbbbc', '.cccc.'], { a: 'blood0', b: 'blood1', c: 'blood3' }],
  grate: [['.gggg.', 'gakkag', 'gakkag', 'gbkkbg', 'gckkcg', '.gggg.'], { g: 'gold1', a: 'gold0', b: 'ember0', c: 'ember1', k: 'ink1' }],
  redlink: [['.aa.', 'a..b', 'b..b', '.cc.', '.cc.', 'b..b', 'c..c', '.cc.'], { a: 'blood0', b: 'blood2', c: 'blood3' }],
  // Round 239, the orchard's sets: a leaf, open shears, a skep, a bare tree with a red heart.
  leaf: [['..aa..', '.abba.', 'abccba', 'bbccbb', '.bccb.', '..cc..', '..ww..'], { a: 'blood0', b: 'blood2', c: 'blood4', w: 'wood3' }],
  shears: [['a....a', 'ab..ba', '.abba.', '..gg..', '.w..w.', 'w....w', 'w....w'], { a: 'iron0', b: 'iron2', g: 'gold1', w: 'wood1' }],
  skep: [['..aa..', '.bbbb.', 'aaaaaa', 'bbbbbb', 'aakkaa', 'bbkkbb'], { a: 'sand0', b: 'sand3', k: 'ink2' }],
  log: [['a....a', 'aa..aa', '.arra.', '..rr..', '..RR..', '.bRRb.', 'bb..bb'], { a: 'wood0', b: 'wood2', r: 'crimson1', R: 'crimson3' }],
  // Round 252, the Ossuarist's sets: the casket, a bound stake, a leaded pane, bones in a wall, bones on a thread, a die, a seed.
  casket: [['..gg..', '.gGGg.', 'gGaaGg', 'gGaaGg', 'gGbbGg', 'gggggg'], { g: 'gold3', G: 'gold1', a: 'ember0', b: 'ember2' }],
  stake: [['..aa..', '.aaaa.', '..bb..', 'irrrri', '..bb..', '..bb..', '..cc..'], { a: 'bone0', b: 'bone1', c: 'bone3', r: 'blood1', i: 'iron1' }],
  pane: [['..gg..', '.grrg.', 'grkkrg', 'gakkag', 'gakkag', 'gvkkvg', 'gggggg'], { g: 'gold2', r: 'rose0', a: 'ember0', v: 'violet1', k: 'gold0' }],
  bones: [['a.aa.a', 'b.bb.b', 'b.bb.b', 'iiiiii', 'b.bb.b', 'c.cc.c', 'b.bb.b'], { a: 'white', b: 'iron0', c: 'iron2', i: 'ink4' }],
  string: [['..rr..', 'aabbaa', 'b.cc.b', '..rr..', 'aabbaa', 'b.cc.b', '..rr..'], { a: 'bone0', b: 'bone2', c: 'bone3', r: 'blood1' }],
  die: [['aaaaaa', 'akaaka', 'aaaaaa', 'akaaka', 'bbbbbb', 'bkbbkb', 'cccccc'], { a: 'bone0', b: 'bone1', c: 'bone3', k: 'crimson3' }],
  seed: [['g....g', 'gGggGg', '..GG..', '.abba.', 'abccba', 'abccba', '.bccb.', '..cc..'], { a: 'blood0', b: 'blood1', c: 'blood3', g: 'moss1', G: 'moss3' }],
  maul: [['aaaaaa', 'bbbbbb', 'cccccc', '..ww..', '..ww..', '..vv..', '..vv..'], { a: 'iron0', b: 'iron2', c: 'iron3', w: 'wood1', v: 'wood3' }],
};
const em = (name) => (F, [x, y]) => { const [rows, key] = EM[name], w = Math.max(...rows.map((r) => r.length)); F.stamp(x - w / 2, y - rows.length / 2, rows, key, { line: true }); };
const jewel = (r, a = 1) => mat(r, a, a + 2, a + 4, a + 6, 8, { shiny: 1 });
const deepB = tone('holy', 'holy3', 'holy3h', 'holy4', 'violet4', 'stone4h');
export const SET_LOOKS = {
  habit: { em: 'cross', cl: C.brown, cd: C.brownD, tr: C.creamD, le: C.brownD, me: C.leather, ge: jewel('wood', 0), gd: 'wood0', bo: C.boneD, wo: C.wood },
  nails: { em: 'nail', cl: C.steel, cd: C.slateD, tr: C.gold, le: C.slateD, me: C.steel, ge: jewel('iron', 0), gd: 'white', bo: C.scale, wo: C.slateD },
  stride: { em: 'flame', cl: C.creamD, cd: C.char, tr: C.bronze, le: C.char, ld: C.night, me: mat('roof', 1, 2, 4, 6, 8, { shiny: 1 }), ge: jewel('ember', 1), gd: 'ember0', bo: C.boneD, wo: C.char },
  font: { em: 'drop', cl: deepB, cd: C.night, tr: C.steel, le: deepB, ld: C.night, me: C.steel, ge: jewel('holy', 2), gd: 'holy0', bo: C.scale, wo: C.slateD },
  confessor: { em: 'link', cl: C.slateD, cd: C.night, tr: C.creamD, le: C.slateD, ld: C.night, me: C.iron, ge: jewel('slate', 1), gd: 'slate0', bo: C.boneD, wo: C.night },
  choir: { em: 'candle', cl: C.whiteD, cd: C.crimsonD, tr: C.gold, le: C.crimsonD, me: C.gold, ge: jewel('crimson', 1), gd: 'crimson0', bo: C.wax, wo: C.crimsonD },
  reliquary: { em: 'shard', cl: C.violetD, cd: C.night, tr: C.gold, le: C.violetD, ld: C.night, me: C.steel, ge: jewel('violet', 1), gd: 'violet0', bo: C.scale, wo: C.night },
  rags: { em: 'patch', cl: C.stoneD, cd: C.brownD, tr: C.leather, le: C.stoneD, ld: C.brownD, me: C.leather, ge: jewel('wood', 1), gd: 'wood0', bo: C.boneD, wo: C.woodD },
  iron: { em: 'blades', cl: C.night, cd: C.inkD, tr: C.steel, le: C.slateD, ld: C.night, me: C.ironD, ge: jewel('slate', 2), gd: 'iron0', bo: C.scale, wo: C.night },
  road: { em: 'moon', cl: C.sand, cd: C.leather, tr: C.bronze, le: C.leather, me: C.tan, ge: jewel('crimson', 1), gd: 'crimson0', bo: C.boneD, wo: C.leather },
  alms: { em: 'vial', cl: C.mossD, cd: C.pine, tr: C.leather, le: C.mossD, me: C.leather, ge: jewel('moss', 1), gd: 'flame0', bo: C.boneD, wo: C.wood },
  gaol: { em: 'hook', cl: C.brick, cd: C.char, tr: C.iron, le: C.brick, ld: C.char, me: C.steel, ge: jewel('roof', 1), gd: 'blood1', bo: C.scale, wo: C.char, blood: 'blood2' },
  bell: { em: 'whirl', cl: C.tealD, cd: C.night, tr: C.bronze, le: C.tealD, ld: C.night, me: C.bronze, ge: jewel('teal', 1), gd: 'teal0', bo: C.boneD, wo: C.tealD },
  shroud: { em: 'plank', cl: C.creamD, cd: C.brownD, tr: C.wood, le: C.brown, ld: C.brownD, me: C.tan, ge: jewel('bone', 1), gd: 'bone0', bo: C.boneD, wo: C.wood },
  glass: { em: 'splint', cl: mat('slate', 0, 1, 3, 5), cd: deepB, tr: C.steel, le: deepB, ld: C.night, me: mat('holy', 0, 1, 3, 5, 7, { shiny: 1 }), ge: jewel('holy', 0), gd: 'white', bo: C.scale, wo: C.blue },
  psalter: { em: 'book', cl: C.crimson, cd: C.crimsonD, tr: C.gold, le: C.crimsonD, me: C.gold, ge: jewel('crimson', 1), gd: 'crimson0', bo: C.boneD, wo: C.crimsonD },
  lantern: { em: 'lamp', cl: C.night, cd: C.inkD, tr: C.bronze, le: C.night, ld: C.inkD, me: C.bronze, ge: jewel('gold', 1), gd: 'gold0', bo: C.slate, wo: C.night },
  thorn: { em: 'briar', cl: C.pine, cd: C.mossD, tr: C.wood, le: C.mossD, ld: C.woodD, me: C.wood, ge: jewel('crimson', 1), gd: 'crimson0', bo: C.boneD, wo: C.woodD },
  // Round 232: the Bloodsmith's six (cr is the blood on the sword).
  cinder: { em: 'ember', cl: C.char, cd: C.inkD, tr: C.rust, le: C.char, ld: C.inkD, me: C.ironD, ge: jewel('ember', 1), gd: 'ember0', bo: C.stoneD, wo: C.char, cr: mat('ember', 0, 2, 4, 6, 8, { shiny: 1, bright: 1 }) },
  anvil: { em: 'anvil', cl: C.slate, cd: C.slateD, tr: C.steel, le: C.ironD, ld: C.slateD, me: C.steel, ge: jewel('iron', 1), gd: 'white', bo: C.scale, wo: C.slateD, cr: C.steel },
  vein: { em: 'vein', cl: C.creamD, cd: C.crimsonD, tr: C.boneD, le: C.creamD, ld: C.crimsonD, me: C.bone, ge: jewel('blood', 0), gd: 'white', bo: C.boneD, wo: C.boneD },
  furnace: { em: 'grate', cl: C.brick, cd: C.brownD, tr: C.gold, le: C.brown, ld: C.brownD, me: C.bronze, ge: jewel('gold', 1), gd: 'gold0', bo: C.boneD, wo: C.brownD },
  redchain: { em: 'redlink', cl: C.slateD, cd: C.night, tr: C.iron, le: C.night, ld: C.inkD, me: C.ironD, ge: jewel('iron', 2), gd: 'blood0', bo: C.stoneD, wo: C.inkD, cr: mat('blood', 2, 4, 6, 7, 8, { shiny: 1 }) },
  apron: { em: 'maul', cl: C.tan, cd: C.leather, tr: C.leather, le: C.leather, ld: C.brownD, me: C.iron, ge: jewel('wood', 1), gd: 'wood0', bo: C.boneD, wo: C.wood },
  // Round 239: the four of the Red Orchard, at the end (SET_ICONS has the same order).
  bough: { em: 'leaf', cl: mat('shroud', 3, 4, 6, 7), cd: C.crimsonD, tr: C.wood, le: mat('shroud', 3, 4, 6, 7), ld: C.woodD, me: C.wood, ge: jewel('ember', 1), gd: 'gold0', bo: C.boneD, wo: C.woodD },
  pruning: { em: 'shears', cl: C.pine, cd: C.leatherD, tr: C.linen, le: C.leather, ld: C.woodD, me: C.steel, ge: jewel('pine', 1), gd: 'sand0', bo: C.boneD, wo: C.leather },
  hive: { em: 'skep', cl: mat('gold', 4, 5, 6, 8), cd: C.brownD, tr: C.linen, le: C.leather, ld: C.brownD, me: C.linenD, ge: jewel('gold', 0), gd: 'gold0', bo: C.boneD, wo: C.wood },
  heartwood: { em: 'log', cl: mat('shroud', 2, 4, 5, 7), cd: C.mossD, tr: C.wood, le: mat('shroud', 3, 5, 6, 8), ld: C.woodD, me: mat('shroud', 1, 3, 5, 7, 8), ge: jewel('crimson', 1), gd: 'gold0', bo: C.boneD, wo: C.woodD, cr: mat('crimson', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }) },
  // Round 252: the Ossuarist's seven, at the end (28 to 34; SET_ICONS has the same order). co is the sling's cord.
  vaultcoat: { em: 'casket', cl: C.linen, cd: C.linenD, tr: C.steel, le: C.linenD, ld: C.brownD, me: C.steel, ge: jewel('bone', 1), gd: 'bone0', bo: C.bone, wo: C.wood },
  stakes: { em: 'stake', cl: C.pine, cd: C.char, tr: C.iron, le: C.pine, ld: C.char, me: C.bone, ge: jewel('iron', 1), gd: 'white', bo: C.bone, wo: C.char, co: C.leatherD },
  lights: { em: 'pane', cl: C.violetD, cd: C.inkD, tr: C.gold, le: C.night, ld: C.inkD, me: C.gold, ge: jewel('rose', 1), gd: 'rose0', bo: C.boneD, wo: C.night, co: C.goldD },
  bonewall: { em: 'bones', cl: C.stoneD, cd: C.inkD, tr: C.scale, le: C.night, ld: C.inkD, me: mat('iron', 0, 1, 3, 5, 6), ge: jewel('slate', 0), gd: 'white', bo: mat('iron', 0, 0, 2, 4, 6), wo: C.stoneD, co: C.stoneD },
  rattle: { em: 'string', cl: C.sand, cd: C.brownD, tr: C.crimson, le: C.tan, ld: C.leather, me: C.boneD, ge: jewel('bone', 0), gd: 'white', bo: C.bone, wo: C.leather, co: C.crimson },
  dice: { em: 'die', cl: mat('roof', 2, 3, 5, 7), cd: C.brownD, tr: C.bronze, le: mat('roof', 3, 4, 6, 7), ld: C.brownD, me: C.gold, ge: jewel('bone', 0), gd: 'white', bo: C.bone, wo: C.leatherD, co: C.leather },
  sowing: { em: 'seed', cl: mat('shroud', 2, 3, 5, 6), cd: C.crimsonD, tr: C.pine, le: mat('shroud', 2, 3, 5, 6), ld: C.woodD, me: C.wood, ge: jewel('blood', 0), gd: 'white', bo: C.boneD, wo: C.woodD, co: C.pine },
};
Object.assign(SET_LOOKS, TABLE_ICONS); Object.assign(EM, TABLE_EM); // round 282
const setLook = (id) => { const L0 = SET_LOOKS[id]; return { ...L0, ld: L0.ld || C.leatherD }; };
// Round 280: a set's piece is drawn after what the body wears (gearlooks.mjs); the old shape in the set's colours only where a set has no such piece.
const ARM_SLOT = { mace: 'bow', gsword: 'bow', lsling: 'bow', satchel: 'quiver', bellows: 'quiver', lpouch: 'quiver' }, CLASS_ARM = { mace: 'rags iron road alms gaol bell pruning', satchel: 'rags iron road alms gaol bell pruning', gsword: 'apron cinder anvil vein furnace redchain heartwood', bellows: 'apron cinder anvil vein furnace redchain heartwood', lsling: 'vaultcoat stakes lights bonewall rattle dice sowing', lpouch: 'vaultcoat stakes lights bonewall rattle dice sowing' };
export const setIcon = (id, slot) => { const f = (!CLASS_ARM[slot] || CLASS_ARM[slot].split(' ').includes(id)) && gearLook(id, ARM_SLOT[slot] || slot); return f ? icm(f) : slotIcon(slot, setLook(id), em(SET_LOOKS[id].em)); };
// The Anchoress's caskets and phylacteries of one set, or null.
export const setCaskets = (id) => ['shroud', 'glass', 'psalter', 'lantern', 'thorn', 'reliquary', 'hive'].includes(id) && gearLook(id, 'bow') ? [icm(gearLook(id, 'bow')), icm(gearLook(id, 'quiver'))] : null;
export const setitem = () => Object.keys(SET_LOOKS).flatMap((k) => SLOTS.map((s) => setIcon(k, s)));
export const marms = () => [plain('mace'), plain('satchel'), ...Object.keys(SET_LOOKS).flatMap((k) => [setIcon(k, 'mace'), setIcon(k, 'satchel')]), slotIcon('mace', { ld: C.crimsonD, tr: C.iron, me: C.steel, blood: 'blood2' }, (F) => { for (const [x, y] of [[8, 10], [16, 10], [12, 5]]) F.dot(x, y, 'blood1'); })];

// Round 273: the last arms, a pair for each class (saint, mendicant, anchoress, smith, sling), and the red thread the Six Hands ask for. Their
// metal is the night itself with a pale rim; nothing else in the game is drawn so.
const LASTL = { cl: C.crimsonD, cd: mat('ink', 5, 4, 3, 2, 1), tr: C.gold, le: mat('violet', 5, 6, 7, 8, 8), ld: C.crimsonD, me: mat('ink', 7, 6, 4, 2, 1), ge: mat('cloth', 0, 0, 1, 2, 3, { shiny: 1 }), gd: 'cloth0', bo: mat('cloth', 0, 0, 1, 2, 4), wo: mat('ink', 6, 5, 3, 2, 1), cr: mat('cloth', 0, 0, 1, 2, 3), co: C.crimson, blood: 'gold1' };
// A pale line runs along every upper edge of the dark parts, as if there were light behind them.
const NIGHTS = new Set(['ink', 'violet'].flatMap((r) => rampOf(r).slice(1))), LINE = IDX.outline;
const rimmed = (f) => { const px = f.px.slice(), at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? -1 : f.px[y * f.w + x]), out = (x, y) => at(x, y) < 0, night = (x, y) => NIGHTS.has(at(x, y)); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { if (!night(x, y)) continue; const e = (dx, dy) => (at(x + dx, y + dy) === LINE && out(x + dx * 2, y + dy * 2)) || out(x + dx, y + dy); if (e(0, -1)) px[y * f.w + x] = IDX.cloth0; else if (e(-1, 0) || e(1, 0)) px[y * f.w + x] = y < f.h * 0.6 ? IDX.cloth2 : IDX.violet3; } return { ...f, px }; };
const sky = (F) => { for (const [x, y, c] of [[12, 9, 'violet1'], [12, 15, 'holy1']]) F.dot(x, y, c, 'any'); };
export const larms = () => [['bow', 'quiver'], ['mace', 'satchel'], ['relic', 'rosary'], ['gsword', 'bellows'], ['lsling', 'lpouch']].flat().map((s) => rimmed(slotIcon(s, LASTL, s === 'bellows' ? (F) => { F.piece(poly([[12, 6.4], [15.4, 11.4], [12, 16.6], [8.6, 11.4]]), C.gold, { cast: 0, bev: 1.4 }); F.piece(poly([[12, 8.6], [13.8, 11.4], [12, 14.4], [10.2, 11.4]]), C.crimson, { cast: 0 }); } : null, sky)));
export const threadicon = () => [icm((F) => { F.piece(rect(7, 3, 10, 3, 1), C.woodD); F.piece(rect(7, 18, 10, 3, 1), C.woodD); const id = F.piece(poly([[8, 6], [16, 6], [17, 12], [16, 18], [8, 18], [7, 12]], { r: 1 }), C.crimson, { bev: 3 }); for (let y = 7; y < 18; y += 2) F.line([[8, y], [16, y + 1]], 'crimson4', id); })];

// Round 232, the Bloodsmith's arms, laid out like `marms` without its last frame: greatsword and bellows, plain, then a pair for each set.
export const barms = () => [plain('gsword'), plain('bellows'), ...Object.keys(SET_LOOKS).flatMap((k) => [setIcon(k, 'gsword'), setIcon(k, 'bellows')])];
// Round 252, the Ossuarist's: sling and pouch, plain, then a pair for each set.
export const sarms = () => [plain('lsling'), plain('lpouch'), ...Object.keys(SET_LOOKS).flatMap((k) => [setIcon(k, 'lsling'), setIcon(k, 'lpouch')])];

// ------------------------------------------------------- Hallowed pieces ---
// In LEGENDS order: a slot, its materials, then what makes the piece itself, drawn at the mark (m) or over all of it.
const star = (F, x, y, c = 'white') => { F.dot(x, y, c); };
const fire = (F, pts, r = 1.3, M = C.ember) => { for (const [x, y] of pts) F.piece(poly([[x - r, y + r], [x - r * 0.9, y - r * 0.4], [x + r * 0.2, y - r * 2.4], [x + r, y - r * 0.3], [x + r, y + r]]), M, { cast: 0 }); };
const drop = (F, x, y, M, r = 1.2) => F.piece(poly([[x, y - r * 2], [x + r, y], [x + r * 0.7, y + r], [x - r * 0.7, y + r], [x - r, y]]), M, { cast: 0 });
const sliver = (F, x, y, a, l, M = C.spirit, w = 1.2) => { const c = cos(a), q = sin(a); F.piece(poly([[x + c * l, y + q * l], [x - q * w, y + c * w], [x - c * l * 0.7, y - q * l * 0.7], [x + q * w, y - c * w]]), M, { cast: 0 }); };
const chainl = (F, pts, M = C.iron) => { pts.forEach(([x, y], i) => F.piece(i % 2 ? ell([x, y], 0.8, 1.4) : ring([x, y], 1.9, 1.7, 0.8), M, { cast: 0 })); };
const none = () => {};
const H = (slot, look, m, over) => () => slotIcon(slot, look, m === undefined ? none : m, over);
const at = (fn) => (F, [x, y], P) => fn(F, x, y, P);
// Round 280: a Hallowed piece of one class is cut like that class's own (gearlooks.mjs).
const HH = (hero, slot, look, m, over) => () => icm((F) => { const P = { ...BASE, ...look }; classCut(hero, slot, fromLook(look), (F) => { if (m) m(F, MARK[slot], P, slot); if (over) over(F, P); })(F); });
export const classPlain = () => plains().map((f) => icm(f));
const D = C.night;
export const LEGENDS = [
  // Hood of the Ash-Choir: ash grey, coals where the head should be.
  H('hood', { cl: C.stoneD, cd: D, tr: C.ironD }, at((F) => { for (const [y, c] of [[7, 'ember3'], [9, 'ember2'], [11, 'ember1'], [12, 'ember0'], [14, 'ember2']]) F.dot(11, y, c); F.dot(10, 13, 'ember3'); }), (F) => { for (const [x, y] of [[8, 4], [4, 8], [18, 20]]) F.dot(x, y, 'ember2'); }),
  // Mantle of the Ninth Wound: crimson, cut open and still wet.
  H('mantle', { cl: C.crimson, cd: C.crimsonD }, at((F) => { F.line([[7, 7], [16, 14]], 'ink0'); F.line([[7, 8], [16, 15]], 'blood1'); F.line([[8, 10], [15, 15]], 'blood2'); F.line([[11, 13], [11, 19]], 'blood1'); F.line([[14, 15], [14, 21]], 'blood2'); })),
  // Hands That Counted Coins: gilded, coins stacked beside them.
  H('gloves', { le: C.goldD, ld: C.leatherD, me: C.gold, cl: C.leatherD }, none, (F) => { for (let k = 0; k < 4; k++) F.piece(ell([12, 22 - k * 2], 2.6, 1.1), C.gold, { cast: 0 }); }),
  // Girdle of the Unfed: a cord of bone with ribs hanging.
  H('girdle', { le: C.boneD, ld: C.brownD, tr: C.iron, me: C.bone }, none, (F) => { for (const x of [5.4, 8.6]) F.piece(chain([[x, 17, 0.9], [x - 1.4, 20, 0.8], [x - 0.6, 22.6, 0.6]]), C.bone, { cast: 0 }); }),
  // The Long Descent: tall slate boots worn through.
  H('greaves', { le: C.slateD, ld: D, me: C.slate }, none, (F) => { F.dot(3, 19, 'ink0'); F.dot(4, 19, 'skin4'); F.dot(7, 17, 'ink0'); }),
  // Locket of Unsaid Words: a shut violet locket on silver.
  H('rosary', { ge: jewel('iron', 0), gd: 'white', tr: C.steel }, at((F, x, y) => { F.piece(poly([[x, y + 3.8], [x - 3.6, y], [x - 3.2, y - 2.6], [x - 1.2, y - 2.8], [x, y - 1.6], [x + 1.2, y - 2.8], [x + 3.2, y - 2.6], [x + 3.6, y]]), C.violet); F.line([[x, y - 1], [x, y + 3]], 'violet4'); F.dot(x, y, 'gold0'); })),
  // Seal of the First Tithe: a coin set in a ring.
  H('seal', { tr: C.goldD }, at((F, x, y) => { F.piece(ell([x, y - 0.6], 4.4, 4), C.gold); F.line([[x, y - 3], [x, y + 1.6]], 'gold4'); F.line([[x - 1.4, y - 1.4], [x + 1.4, y - 1.4]], 'gold4'); })),
  // The Weeping Knuckle: pale water running from the bone.
  H('relic', { tr: C.steel }, none, (F) => { for (const [x, y] of [[7.4, 20], [12, 22.6], [9.2, 23]]) drop(F, x, y, C.holy, 1.1); }),
  // The Silent Arbalest: black, its string a thread of violet.
  H('bow', { wo: D, me: C.ironD, tr: C.violetD }, none, (F) => F.line([[1.4, 12.6], [12, 16.4]], 'violet0')),
  // The Bottomless Case: its mouth opens on nothing.
  H('quiver', { le: C.violetD, tr: C.ironD, bo: C.ironD }, none, (F) => { F.piece(ell([12, 6.4], 6, 2.4), dark, { flat: true }); star(F, 11, 6, 'violet0'); star(F, 8, 7, 'violet1'); }),
  // The Lesser Vow: plain iron, a green stone.
  H('seal', { tr: C.iron }, at((F, x, y) => { F.piece(ell([x, y], 2.8, 2.2), jewel('flame', 1)); F.dot(x - 1, y - 1, 'white'); })),
  // The Crown of Thorns.
  () => icm((F) => { const rg = (sf) => F.piece(ring([12, 13], 9, 5.6, 2, 0), C.woodD, { shift: sf }); rg(0); for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, x = 12 + cos(a) * 8, y = 13 + sin(a) * 4.8; F.fold([[x, y - 1], [x + 1, y + 1]], k % 2 ? 1 : -1); } for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2 + 0.2, x = 12 + cos(a) * 8.4, y = 13 + sin(a) * 5; F.piece(poly([[x - 1, y + 0.4], [x + cos(a) * 3 + 0.6, y - 4.2 + (k % 3)], [x + 1, y]]), C.leather, { cast: 0 }); } for (const [x, y] of [[6, 18], [16, 19]]) { F.dot(x, y, 'blood1'); F.dot(x, y + 1, 'blood2'); F.dot(x, y + 2, 'blood1'); } }),
  // Veil of the Still Water: deep blue, one drop falling.
  H('hood', { cl: deepB, cd: D, tr: C.steel }, none, (F) => { F.dot(11, 8, 'holy0'); F.dot(11, 9, 'holy1'); drop(F, 12, 14.6, C.holy, 1.5); }),
  // Mantle of Falling Ash.
  H('mantle', { cl: C.char, cd: D, tr: C.ironD, me: C.ironD }, none, (F) => { fire(F, [[6, 21], [12, 21.4], [18, 21]], 1.2); for (const [x, y] of [[7, 13], [16, 8], [17, 18]]) F.dot(x, y, 'ember2'); }),
  // The Pall of Seven Wards: white, a gilt cross sewn on.
  HH('saint', 'mantle', { cl: C.whiteD, cd: C.creamD }, at((F) => { F.piece(join(rect(11, 6.6, 2, 13), rect(8, 9.6, 8, 2)), C.gold, { flat: true }); F.dot(11, 7, 'gold0'); })),
  // Hands of the Jailer: iron, dragging a chain.
  H('gloves', { le: C.ironD, me: C.steel, cl: D, ld: D }, none, (F) => chainl(F, [[12, 13], [12, 15.4], [12, 17.8], [12, 20.2], [12, 22.2]])),
  // The Stormwright's Gloves: nails for fingers.
  HH('saint', 'gloves', { le: C.leatherD }, none, (F) => { for (const [x, y] of [[2.4, 5.4], [4.6, 4], [6.9, 4], [9, 5]]) F.piece(poly([[x - 1, y + 1], [x, y - 4], [x + 1, y + 1]]), C.steel, { cast: 0 }); }),
  // Cincture of Embers: a belt of live coals.
  H('girdle', { le: C.char, ld: D, tr: C.ironD }, none, (F) => { for (const [x, y] of [[4, 13], [6, 15], [8, 17], [17, 16], [19, 14], [20, 12]]) { F.dot(x, y, 'ember0'); F.dot(x + 1, y, 'ember2'); } fire(F, [[4.4, 8], [19.6, 8]], 1.2); }),
  // The Tithe-Belt: a fat purse on it.
  H('girdle', {}, none, (F) => { F.piece(poly([[3.4, 13.4], [7.4, 14.4], [6.8, 16], [9, 19.6], [7.8, 22.6], [2, 22.6], [1, 19.6], [3.8, 15.6]]), C.tan); F.line([[3.6, 16], [7, 16]], 'ink1'); F.dot(4, 19, 'gold0'); F.dot(5, 19, 'gold1'); F.dot(4, 20, 'gold2'); }),
  // Sabatons of the Ember Step.
  H('greaves', { me: C.ironD, le: C.char, ld: D }, none, (F) => { fire(F, [[2.4, 20], [6, 20.8], [9.4, 20.4]], 1.4); }),
  // The Pilgrim's Sandals.
  () => icm((F) => { F.piece(poly([[3.4, 2.6], [7, 1.4], [10.4, 3.4], [10.8, 9], [9.6, 14], [10.2, 19], [8.4, 22.8], [4.4, 22.8], [2.8, 19], [3, 13], [1.8, 8]]), C.wood); F.piece(poly([[4.4, 4], [7, 3], [9, 4.6], [9.2, 9], [8, 14], [8.4, 18.6], [7.4, 21], [5.2, 21], [4.4, 18.6], [4.6, 13], [3.4, 8]]), C.tan, { cast: 0 });
    F.piece(chain([[6.2, 4.4, 0.9], [4.4, 9, 1], [2.4, 12, 1.1]]), C.leather); F.piece(chain([[6.6, 4.4, 0.9], [8.6, 9, 1], [10.2, 12, 1.1]]), C.leather); F.piece(chain([[2.8, 16.6, 1.1], [6.4, 15.4, 1.1], [10, 16.6, 1.1]]), C.leather); F.piece(rect(5.2, 14.2, 2.6, 2.6, 0.5), C.gold); }),
  // Locket of the Last Hymn: a white flame behind glass.
  H('rosary', { ge: jewel('gold', 1), gd: 'gold0' }, at((F, x, y) => { F.piece(ell([x, y], 3.4, 4.2), C.gold); F.piece(ell([x, y], 2.2, 3), dark, { flat: true, line: false }); fire(F, [[x + 0.4, y + 1]], 1, C.holy); })),
  // The Censer-Bearer's Chain.
  H('rosary', { ge: C.iron, gd: 'iron0', tr: C.steel }, at((F, x, y) => { F.piece(ell([x, y + 0.6], 3.8, 3.6), C.gold); F.line([[x - 3, y], [x + 3, y]], 'gold4'); for (const q of [-2, 0, 2]) F.dot(x + q, y + 2, 'ember1'); F.dot(x, y - 5, 'bone2'); F.dot(x + 2, y - 6, 'bone3'); })),
  // Seal of Judgement: a blade of light for a stone.
  H('seal', {}, at((F, x, y) => { F.piece(poly([[x - 1.6, y + 3], [x - 1.6, y - 3], [x, y - 6.4], [x + 1.6, y - 3], [x + 1.6, y + 3]]), C.holy); F.line([[x - 3.6, y - 1], [x + 3.6, y - 1]], 'holy1'); })),
  // The Gambler's Knucklebone: a die cut from bone.
  () => icm((F) => { F.piece(poly([[12, 1], [22.4, 12], [12, 23], [1.6, 12]]), C.boneD, { bev: 2 }); F.piece(poly([[12, 4], [19.4, 12], [12, 20], [4.6, 12]]), C.bone, { cast: 0, line: false }); for (const [x, y] of [[11, 6], [11, 11], [11, 16], [6, 11]]) { F.dot(x, y, 'blood3'); F.dot(x, y + 1, 'blood4'); F.dot(x - 1, y, 'blood3'); F.dot(x - 1, y + 1, 'blood4'); } }),
  // The Saint's Molar.
  () => icm((F) => { F.piece(ring([12, 4.4], 6.4, 2.8, 1.5), C.gold); F.piece(poly([[5, 10], [7.6, 8], [12, 9.4], [16.4, 8], [19, 10], [18.6, 15], [17.6, 21.8], [15.6, 22], [13.6, 17.4], [10.4, 17.4], [8.6, 22.2], [6.4, 21.8], [5.4, 15]]), C.boneD); F.line([[9, 10], [12, 12], [15, 10]], 'bone4'); F.dot(12, 13, 'ink1'); F.dot(12, 14, 'ink1'); F.dot(7, 20, 'blood3'); F.dot(16, 20, 'blood3'); }),
  // The Longway Arbalest: pale wood, a bolt too long for it.
  H('bow', { wo: C.sand, me: C.bronze }, none, (F) => { L(F, [12, 21], [12, 3], 0.8, C.gold, { cast: 0 }); F.piece(poly([[12, -0.4], [15, 5], [12, 6.4], [9, 5]]), C.gold, { cast: 0 }); F.piece(poly([[12, 18], [9.4, 19.6], [9.4, 22.6], [12, 21.4], [14.6, 22.6], [14.6, 19.6]]), C.bone, { cast: 0 }); }),
  // The Penitent's Prod: crimson, spiked.
  H('bow', { wo: C.crimsonD, tr: C.iron }, none, (F) => { for (const [x, y] of [[2, 9.4], [4.8, 6.4], [8.2, 4.6]]) F.piece(poly([[x - 1, y + 0.8], [x - 1.2, y - 3], [x + 1, y + 0.2]]), C.steel, { cast: 0 }); F.dot(11, 20, 'blood1'); F.dot(11, 21, 'blood2'); }),
  // The Brazier Quiver.
  H('quiver', { le: C.ironD, tr: C.iron, bo: C.char }, none, (F) => { fire(F, [[7.4, 5.4], [12, 4.6]], 1.9); for (const [x, y] of [[9, 12], [10, 16]]) F.dot(x, y, 'ember1'); }),
  // The Quiver of No Mercy: black, bound in chain, fletched red.
  H('quiver', { le: D, tr: C.iron, bo: C.goreD, ld: D }, none, (F) => chainl(F, [[7, 11], [8.6, 12.6], [10.2, 14], [12, 15.6]])),
  // The Venom-Stained Gloves.
  HH('mendicant', 'gloves', { le: C.slateD, cl: D, ld: D, me: C.leather }, none, (F) => { for (const [x, y] of [[2, 5], [4, 3], [7, 3], [9, 5]]) { F.dot(x, y, 'flame0'); F.dot(x, y + 1, 'flame1'); F.dot(x, y + 2, 'flame2'); } drop(F, 12, 17, C.flame, 1.4); }),
  // The Whirler's Sash: a knife tucked across it.
  HH('mendicant', 'mantle', { cl: C.tealD, cd: D, tr: C.bronze, me: C.leather }, none, (F) => knife(F, [12, 20.6], -PI / 2, 15, { ...BASE, me: C.steel }, { cu: 0 })),
  // Boots of the Shadow Rush: the dark comes off them.
  HH('mendicant', 'greaves', { le: D, ld: C.inkD, me: C.slateD, x: { s: C.violetD, w: C.violetD } }, none, (F) => { for (const [x, y, l] of [[0, 5, 3], [0, 9, 3], [0, 13, 3]]) F.line([[x, y], [x + l, y]], 'slate3'); for (const [x, y] of [[1, 7], [2, 11], [1, 15]]) F.dot(x, y, 'violet3'); }),
  // The Knife-Maker's Beads.
  H('rosary', { ge: C.ironD, gd: 'iron1', tr: C.iron }, at((F, x, y) => { for (const [dx, l] of [[-4, 0], [0, 1.6], [4, 0]]) { F.piece(poly([[x + dx - 1, y - 2 + l], [x + dx + 1, y - 2 + l], [x + dx + 0.8, y + 1 + l], [x + dx, y + 4 + l], [x + dx - 0.8, y + 1 + l]]), C.steel, { cast: 0 }); F.dot(x + dx, y - 3 + l, 'wood2'); } })),
  // Seal of the Shadow Cloak: a night-blue stone cut to a point, a fold of the cloak over it (round 269: a dark round stone had been an eye).
  H('seal', { tr: C.slateD }, at((F, x, y) => { F.piece(poly([[x, y - 4.6], [x + 3.4, y - 0.6], [x + 2, y + 2.8], [x - 2, y + 2.8], [x - 3.4, y - 0.6]]), jewel('violet', 1), { flat: true }); F.line([[x, y - 4], [x, y + 2]], 'violet0'); F.line([[x - 3, y - 0.4], [x, y + 0.8]], 'violet6'); })),
  // The Serpent's Cord: scaled green, dripping.
  HH('mendicant', 'girdle', { le: C.pine, ld: C.mossD, tr: C.bronze, me: C.mossD }, none, (F) => { for (let i = 0; i < 6; i++) F.dot(4 + i * 1.5, 12.6 + i * 0.9, 'moss1'); for (let i = 0; i < 4; i++) F.dot(20 - i * 1.4, 13 + i * 0.8, 'moss1'); drop(F, 7, 21, C.flame, 1.1); drop(F, 11.6, 22.4, C.flame, 1); }),
  // The Seventh Falling Blade: a knife driven into the bone.
  H('relic', { tr: C.iron }, none, (F) => { knife(F, [12, 6], PI / 2, 14, { ...BASE, me: C.steel, blood: 'blood2' }, { cu: 0 }); }),
  // The Crown of Splinters.
  HH('anchoress', 'hood', { cl: C.violetD, cd: D, tr: C.steel }, none, (F) => { for (const [x, y, a] of [[4, 3.6, -2.2], [10, 2, -1.7], [16.4, 2.4, -1.3], [21.4, 6, -0.8]]) sliver(F, x, y, a, 2.8); }),
  // Mantle of the Walled Cell: a barred window in its chest.
  HH('anchoress', 'mantle', { cl: C.stoneD, cd: C.night, tr: C.iron }, at((F, x, y) => { F.piece(rect(x - 3.4, y - 4, 6.8, 8, 0.6), C.stone); F.piece(rect(x - 2.2, y - 2.8, 4.4, 5.6), C.spirit, { line: false, cast: 0 }); for (const q of [-1, 1]) F.line([[x + q, y - 3], [x + q, y + 3]], 'ink0'); })),
  // Seal of the Anchorhold: a shard where the stone was.
  H('seal', { tr: C.steel }, at((F, x, y) => sliver(F, x, y - 0.6, -PI / 2, 5.4, C.spirit, 2))),
  // The Splintered Finger.
  H('relic', { tr: C.violetD }, none, (F) => { for (const [x, y, a] of [[8.4, 6.6, -2.5], [6.6, 12.6, PI], [8.4, 18.6, 2.5]]) sliver(F, x, y, a, 3.2); }),
  null, null, // the Anchorhold Reliquary and the Votive Phylactery: vfx.mjs draws them from ARMS_A's parts
  // The Feasting Cord: red, and still dripping.
  H('girdle', { le: C.crimsonD, ld: C.goreD }, none, (F) => { for (const [x, y] of [[5.4, 19.4], [8.6, 21.6], [12, 23]]) drop(F, x, y - 1, C.gore, 1.1); }),
  // The Still Cloak: a ring of light at its clasp.
  H('mantle', { cl: deepB, cd: C.slateD, tr: C.steel, me: C.scale }, at((F, x, y) => F.piece(ring([x, y - 2.4], 3.8, 3.4, 1.2), C.holy))),
  // Beads of Fervour: burning.
  H('rosary', { ge: jewel('ember', 1), gd: 'ember0' }, PLAIN.rosary, (F) => fire(F, [[6.4, 4.6], [12, 3.4], [17.6, 4.6]], 1.4)),
  // The Ricochet Arbalest: its bolt bent back on itself.
  H('bow', { wo: C.slateD, me: C.iron }, none, (F) => { const z = [[2, 3], [5.4, 10], [8.4, 3], [12, 9.4], [15.6, 3], [18.6, 10], [22, 3]]; F.piece(chain(z.map((q) => [...q, 0.55])), C.gold, { cast: 0 }); }),
  // The Quiver of the Long Hunt.
  H('quiver', { le: C.pine, ld: C.mossD, bo: C.moss, tr: C.bronze }, none, (F) => { for (const [x, y] of [[8.6, 11], [12, 12]]) F.piece(poly([[x - 1.2, y - 1], [x + 1.2, y - 1], [x + 0.6, y + 2.6], [x, y + 4], [x - 0.6, y + 2.6]]), C.bone, { cast: 0 }); }),
  // The Baptist's Hood.
  HH('saint', 'hood', { cl: deepB, cd: C.slateD, tr: C.steel }, em('drop')),
  // The Mantle of Answers: nails standing out of it.
  HH('saint', 'mantle', { cl: C.creamD, cd: C.brownD, tr: C.iron }, none, (F) => { for (const [x, y, u, v] of [[8, 9, 4, 5.4], [15, 8.4, 20, 4.6], [9, 13.6, 4, 14.6], [15.4, 12.6, 21, 14]]) { L(F, [x, y], [u, v], 0.55, C.steel, { cast: 0 }); F.piece(ell([u, v], 1.1), C.steel, { cast: 0 }); F.dot(x, y + 1, 'blood2'); } }),
  // The Third Hand: blades fanned over black gloves.
  HH('mendicant', 'gloves', { le: D, cl: C.slateD, ld: C.inkD, me: C.steel }, none, (F) => { for (const a of [-0.55, 0, 0.55]) sliver(F, 12 + sin(a) * 4, 7 - cos(a) * 3, a - PI / 2, 5.4, C.steel, 1.3); }),
  // Boots of the Long Leap.
  HH('mendicant', 'greaves', { le: C.crimsonD, me: C.crimsonD, ld: C.inkD, x: { s: C.gold, w: C.crimson } }, none, (F) => { for (const [x, y] of [[3.6, 17], [3.6, 13.4]]) F.piece(poly([[x, y], [x - 4, y - 3.4], [x - 2.6, y - 0.6], [x - 3.4, y + 0.6]]), C.bone, { cast: 0 }); }),
  // The Storm-Glass: knives turning in a bottle.
  () => icm((F) => { F.piece(rect(5, 1.6, 14, 3, 0.6), C.bronze); F.piece(rect(5, 19.6, 14, 3, 0.6), C.bronze); F.piece(poly([[7, 4.8], [17, 4.8], [19.4, 10], [18.6, 16], [16.4, 19.4], [7.6, 19.4], [5.4, 16], [4.6, 10]]), mat('holy', 5, 6, 7, 8)); sliver(F, 12, 12.6, -PI / 2, 5.6, C.steel, 1.5); sliver(F, 8.4, 13.4, -PI / 2 - 0.3, 3.8, C.steel, 1.1); F.line([[7, 8], [6.4, 12]], 'holy0'); F.dot(8, 6, 'white'); }),
  // Beads of the Vesper Hour: a small dagger.
  H('rosary', { ge: jewel('crimson', 1), gd: 'crimson0' }, at((F, x, y) => { F.piece(poly([[x - 1.2, y - 1], [x + 1.2, y - 1], [x + 1, y + 2], [x, y + 4.8], [x - 1, y + 2]]), C.steel, { cast: 0 }); L(F, [x - 2.6, y - 1.6], [x + 2.6, y - 1.6], 0.8, C.gold, { cast: 0 }); })),
  // The Echoing Hands.
  HH('anchoress', 'gloves', { le: C.violetD, cl: D, ld: D, me: C.steel }, none, (F) => { sliver(F, 12, 5, -PI / 2, 4.6, C.spirit, 1.6); sliver(F, 1.8, 14, -2, 2.8); }),
  // The Glass Steps.
  HH('anchoress', 'greaves', { le: C.blue, ld: C.slateD, me: mat('holy', 0, 1, 3, 5, 7, { shiny: 1 }) }, none, (F) => { sliver(F, 2.6, 17, -2.3, 3.2); sliver(F, 7.6, 20, -1.9, 2.6); }),
  // The Reliquary Girdle.
  HH('anchoress', 'girdle', { le: C.violetD, ld: D, tr: C.steel }, at((F, x, y) => sliver(F, x, y, -PI / 2, 4.6, C.spirit, 1.9))),
  // The Pulsing Heart: caught in a silver cage.
  () => icm((F) => { F.piece(poly([[12, 20.6], [4.6, 13], [4.8, 7.6], [8.6, 5.6], [12, 8], [15.4, 5.6], [19.2, 7.6], [19.4, 13]]), C.violet); F.fold([[8, 9], [10, 13], [9, 16]], 1); F.fold([[15, 8], [14, 12], [15.6, 14]], 1); F.piece(ell([12, 12], 2, 2.6), C.spirit, { line: false }); L(F, [10, 6.4], [9, 2.6], 1.1, C.violetD); L(F, [14, 6.4], [15.6, 3], 1.1, C.violetD); for (const x of [6, 12, 18]) F.piece(chain([[12, 22, 0.6], [x + (x - 12) * 0.6, 14, 0.6], [x, 7, 0.6], [12, 3.4, 0.6]].map((q) => q)), C.steel, { cast: 0 }); }),
  // Round 201, the Tallyman's. His Case: dead grey hide, a row of five cut into it in bone.
  H('quiver', { le: C.stoneD, ld: D, tr: C.boneD, bo: C.bone }, none, (F) => { for (let k = 0; k < 4; k++) F.line([[8, 10.4 + k * 2], [12, 10.4 + k * 2]], k % 2 ? 'bone2' : 'bone1'); F.line([[12, 9], [12, 18]], 'crimson2'); F.line([[11, 9], [11, 18]], 'crimson1'); /* round 269: a ladder of strokes (a row side by side was a set of teeth) */ }),
  // The Seal of the Sixth Cut: five strokes and the one that closes them.
  H('seal', { tr: C.boneD }, at((F, x, y) => { F.piece(ell([x, y - 0.4], 5, 4.4), dark); for (const q of [-3, -1, 1]) F.line([[x - 2.6, y + q], [x + 2, y + q]], 'bone1'); F.line([[x - 1, y - 4], [x - 1, y + 3]], 'crimson2'); })),
  // The Hands of the Buried: finger bones through grave cloth, earth still on them.
  HH('anchoress', 'gloves', { le: mat('shroud', 1, 3, 5, 7), cl: C.boneD, ld: mat('earth', 3, 5, 6, 8), me: C.bone }, none, (F) => { for (const [x, y] of [[2.4, 5.4], [4.6, 3.8], [6.9, 3.8], [9, 5]]) F.piece(chain([[x, y + 1, 0.8], [x, y - 2.6, 0.6]]), C.bone, { cast: 0 }); for (const [x, y] of [[4, 20], [7, 21], [6, 18]]) F.dot(x, y, 'earth4'); }),
  // Round 232, the Bloodsmith's. The Stoker's Helm: iron, a grate, coals behind it.
  HH('smith', 'hood', { cl: C.ironD, cd: C.char, tr: C.iron }, none, (F) => { for (const [x, c] of [[8, 1], [10, 0], [11, 0]]) for (let y = 8; y < 15; y++) F.dot(x, y, `ember${Math.min(3, c + (y > 12 ? 1 : 0))}`); for (const x of [9]) F.line([[x, 6], [x, 16]], 'ink0'); }),
  // The Slag Mantle: crusted plates, still hot between them.
  HH('smith', 'mantle', { cl: C.char, cd: C.inkD, tr: C.ironD, me: C.stoneD }, none, (F) => { for (const [x, y, w] of [[7.4, 12, 2.6], [8.6, 18.4, 2.8], [6.8, 7, 2.4]]) F.piece(poly([[x - w, y - 1.6], [x, y - 2.6], [x + w, y - 1], [x + w * 0.7, y + 1.8], [x - w * 0.8, y + 1.6]]), C.stoneD, { cast: 0 }); F.line([[11, 6], [10, 9], [11, 12], [10, 15], [11, 19]], 'ember1'); F.line([[10, 6], [9, 9], [10, 12]], 'ember3'); }),
  // Hands of the Bled Smith: wrapped, both palms opened.
  HH('smith', 'gloves', { le: C.boneD, ld: C.crimsonD, me: C.ironD, cl: C.crimsonD }, none, (F) => { F.line([[3, 4], [3, 11]], 'blood1'); F.line([[6, 6], [6, 14]], 'blood2'); F.line([[8, 5], [8, 9]], 'blood1'); F.line([[4, 17], [4, 22]], 'blood2'); drop(F, 12, 19, C.gore, 1.4); }),
  // The Tong Belt: tongs hung either side of it, a hot scrap between their jaws.
  HH('smith', 'girdle', { le: C.brownD, ld: C.char, tr: C.iron, me: C.iron }, none, (F) => { L(F, [3.4, 13], [5.6, 19.4], 0.8, C.iron, { cast: 0 }); L(F, [6.6, 13], [4.4, 19.4], 0.8, C.iron, { cast: 0 }); F.piece(ell([5, 21.4], 1.9, 1.5), G('ember'), { cast: 0 }); }),
  // Boots of the Quench: steam off cold iron.
  HH('smith', 'greaves', { le: C.char, ld: C.inkD, me: C.steel }, none, (F) => { for (const [x, y, r] of [[2.4, 14, 1.4], [1.8, 10, 1.1], [3.2, 6.4, 0.9]]) F.piece(ell([x, y], r), C.white, { cast: 0 }); F.line([[1, 21], [10, 21]], 'holy1'); }),
  // Beads of Spent Blood.
  H('rosary', { ge: jewel('blood', 2), gd: 'blood1', tr: C.ironD }, at((F, x, y) => { drop(F, x, y + 1, mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), 2.8); F.dot(x - 1.4, y, 'white'); })),
  // The Furnace Seal: a ring with a door in it.
  H('seal', { tr: C.bronze }, at((F, x, y) => { F.piece(ell([x, y - 0.4], 4.6, 4), C.ironD); F.piece(ell([x, y - 0.4], 3.2, 2.7), G('ember', 0, 1, 3), { cast: 0 }); for (const q of [-1.4, 0.6]) F.line([[x + q, y - 3], [x + q, y + 2]], 'ink0'); })),
  // The First Nail: long, square, never cleaned.
  H('relic', { tr: C.ironD }, none, (F) => { F.piece(poly([[9.6, 1], [14.4, 1], [14, 4], [10, 4]]), C.iron, { cast: 0 }); F.piece(poly([[10.6, 4], [13.4, 4], [13, 16], [12, 23.4], [11, 16]]), C.iron, { cast: 0 }); F.line([[11, 14], [11, 21]], 'blood2'); }),
  // The Nailmaker: a greatsword with nails driven out through both edges.
  H('gsword', { me: C.steel, tr: C.iron, wo: C.brownD }, none, (F) => { for (const [y, l] of [[7, 4.6], [11, 5.6]]) for (const s of [-1, 1]) F.piece(poly([[12 + s * 3.2, y - 1.2], [12 + s * (3.6 + l), y - 1.6], [12 + s * 3.2, y + 1.2]]), C.steel, { cast: 0 }); }),
  // The Tallyman's Bellows: grave cloth and rib, five strokes cut into the board.
  H('bellows', { cl: C.stoneD, le: C.brownD, wo: C.boneD, tr: C.boneD, me: C.ironD }, at((F, x, y) => { for (const q of [-5, -3, -1, 1]) F.line([[x - 3, y + q], [x, y + q]], 'bone1'); F.line([[x - 1, y - 6], [x - 1, y + 3]], 'crimson1'); })),
  // Round 238, what only the Red Orchard's Wardens hold. The Grafted Bow: grey bark still growing, bound with cloth, in leaf.
  H('bow', { wo: mat('shroud', 1, 3, 5, 6, 8), me: C.iron }, none, (F) => { const LF = mat('crimson', 1, 2, 4, 6); for (const [x, y, a] of [[2.6, 5, -2.4], [6, 2.6, -1.8], [18, 2.6, -1.2], [21.6, 5.4, -0.6], [4.6, 7.6, 2.6], [20, 8, 0.5]]) sliver(F, x, y, a, 2.8, LF, 1.7); for (const y of [13, 15]) F.line([[10, y], [14, y - 0.6]], 'bone2'); F.piece(ell([17.4, 11.6], 1.8, 1.7), C.gore, { cast: 0 }); F.dot(17, 11, 'crimson0'); }),
  // The Pruner's Hands: long shears strapped along the fingers.
  HH('mendicant', 'gloves', { le: C.leatherD, cl: C.pine, ld: D, me: C.iron }, none, (F) => { for (const s of [-1, 1]) { sliver(F, 8 + s * 2.4, 5.4, -PI / 2 + s * 0.42, 6, C.steel, 1.4); F.piece(ell([8 + s * 1.2, 10.4], 1.1), C.goldD, { cast: 0 }); } F.dot(11, 1, 'blood2'); F.dot(12, 2, 'blood3'); }),
  // The Beekeeper's Veil: straw and net, honey at the hem.
  HH('anchoress', 'hood', { cl: mat('sand', 1, 2, 4, 6, 7), cd: D, tr: C.brownD }, at((F) => { for (let y = 8; y < 16; y++) for (let x = 7; x < 16; x++) if ((x + y) % 3 === 0) F.dot(x, y, 'sand6'); }), (F) => { for (const [x, y] of [[3, 6], [19, 9], [16, 20]]) { F.piece(ell([x, y], 1.5, 1.2), C.gold, { cast: 0 }); F.dot(x, y - 2, 'crimson1'); F.dot(x + 1, y - 2, 'crimson2'); } }),
  // Bark of the First Tree: a mantle of it, sap in the cracks, a few leaves.
  HH('smith', 'mantle', { cl: mat('shroud', 1, 3, 5, 6, 8), cd: mat('shroud', 4, 6, 7, 8), tr: C.woodD, me: C.iron }, none, (F) => { for (const [x, y] of [[7, 9], [9, 14], [6, 19]]) F.line([[x, y], [x + 1, y + 2], [x, y + 4]], 'shroud8'); F.line([[15, 9], [14, 13], [15, 18]], 'blood1'); F.line([[16, 10], [15, 13], [16, 17]], 'blood3'); const LF = mat('crimson', 1, 2, 4, 6); for (const [x, y, a] of [[4, 5, -2.2], [7, 3.6, -1.5], [19, 5, -0.8], [21, 8, 0]]) sliver(F, x, y, a, 2.8, LF, 1.7); }),
  // Round 249, one from each place that pays in its own coin. The Last Candle (the Bleeding Vigil): a stub of wax hung from the beads, still lit.
  H('rosary', { ge: jewel('blood', 3), gd: 'blood3', tr: C.goldD }, at((F, x, y) => { F.piece(rect(x - 2, y - 2, 4, 6, 0.8), C.cream, { cast: 0 }); F.line([[x - 1, y - 1], [x - 1, y + 3]], 'bone0'); F.piece(poly([[x, y - 8], [x - 1.9, y - 4], [x, y - 2.2], [x + 1.9, y - 4]]), G('ember'), { cast: 0, line: false }); F.dot(x, y - 4, 'gold0'); })),
  // The Turnkey's Belt (the Gaol): two rings of keys.
  H('girdle', { le: C.ironD, ld: D, tr: C.iron, me: C.steel }, none, (F) => { F.piece(ring([5.4, 17.4], 2.6, 2.6, 0.9), C.iron, { cast: 0 }); for (const [x, y] of [[3, 19], [6.4, 20]]) { L(F, [x, y], [x, y + 3.6], 0.6, C.gold, { cast: 0 }); F.dot(x + 1, y + 3, 'gold1'); F.dot(x + 1, y + 1, 'gold2'); } }),
  // The Borrowed Hood (Those Before You): grey, patched, a pale light where the last head was.
  H('hood', { cl: C.stoneD, cd: C.brownD, tr: C.boneD }, at((F) => { for (const [x, y, c] of [[11, 7, 'violet3'], [11, 9, 'violet2'], [11, 11, 'violet1'], [10, 13, 'violet2'], [11, 14, 'violet3']]) F.dot(x, y, c); }), (F) => { F.piece(poly([[4.6, 5], [8.4, 3], [8, 6.6], [5, 8.6]]), C.brown, { cast: 0 }); for (const [x, y] of [[5, 6], [7, 4], [6, 7]]) F.dot(x, y, 'bone1'); }),
  // The Bronze Boots (the Muster): cast like a bell, a clapper at each heel.
  H('greaves', { le: C.bronze, ld: C.brownD, me: C.gold }, none, (F) => { F.line([[4, 8], [10, 8]], 'gold4'); F.line([[4, 11], [9, 11]], 'gold4'); L(F, [2, 16], [2, 18.6], 0.6, C.iron, { cast: 0 }); F.piece(ell([2, 19.8], 1.5), C.iron, { cast: 0 }); }),
  // The Seventh Day (the week's descent): seven marks round a bone, the last one lit.
  H('relic', { tr: C.gold }, none, (F) => { for (const [x, y] of [[8.4, 5], [5.4, 9.6], [6.4, 15]]) F.piece(ell([x, y], 1.5), C.ironD, { cast: 0 }); F.piece(ell([12, 20.6], 2.2), G('gold'), { cast: 0 }); F.dot(12, 20, 'white'); }),
  // The Stitched Mantle (the Seams): two halves of different cloth sewn down the middle in red.
  H('mantle', { cl: C.violetD, cd: C.crimsonD, tr: C.boneD, me: C.brownD }, none, (F) => { F.line([[12, 7], [12, 21]], 'ink0'); for (let y = 8; y < 21; y += 3) F.line([[9, y], [12, y + 1]], y % 2 ? 'blood1' : 'blood0'); F.line([[5, 9], [7, 12]], 'blood1'); F.line([[4, 11], [6, 14]], 'blood2'); }),
  // The Seal of the Open Road (the world bosses): a ring with a road cut into it.
  H('seal', { tr: C.bronze }, at((F, x, y) => { F.piece(ell([x, y - 0.4], 5, 4.4), C.pine); F.piece(poly([[x - 0.8, y - 3.4], [x + 0.8, y - 3.4], [x + 3, y + 3], [x - 3, y + 3]]), C.cream, { cast: 0 }); F.line([[x, y - 2], [x, y]], 'bone4'); F.dot(x, y + 2, 'bone4'); })),
  // The Sexton's Gloves (the rare rooms): black hide, earth on the fingers, a little spade.
  H('gloves', { le: C.brownD, cl: C.stoneD, ld: D, me: C.ironD }, none, (F) => { L(F, [12, 8], [12, 16], 0.8, C.wood, { cast: 0 }); F.piece(poly([[9.8, 15], [14.2, 15], [14, 19.4], [12, 22.4], [10, 19.4]]), C.steel, { cast: 0 }); F.piece(rect(10, 6.6, 4, 1.6), C.wood, { cast: 0 }); for (const [x, y] of [[2, 3], [5, 2], [7, 3], [9, 5]]) F.dot(x, y, 'earth4'); }),
  // Round 252, the Ossuarist's eleven (83 to 93). The Lamplit Hood: finger bones along the brow, a row of stolen lights behind it.
  HH('sling', 'hood', { cl: C.teal, cd: C.tealD, tr: C.gold }, none, (F) => { fire(F, [[2.8, 7.4], [5.6, 2.6], [12, -0.2 + 3]], 1.3); F.piece(chain([[5, 8, 1.1], [8.4, 5.4, 1.2], [12, 4.6, 1.3]]), C.gold, { cast: 0 }); for (const [y, c] of [[12, 1], [13, 0], [14, 0], [15, 1]]) F.dot(11, y, `ember${c}`); }),
  // Mantle of the Crypt: a cape of slabs, its door in the breast, a light behind.
  HH('sling', 'mantle', { cl: C.stoneD, cd: C.tealD, tr: C.boneD, me: C.rock }, none, (F) => { F.piece(poly([[8.6, 14], [8.6, 8.4], [12, 4.8], [15.4, 8.4], [15.4, 14]]), C.rock, { cast: 0 }); F.piece(poly([[10, 13.6], [10, 9.2], [12, 6.8], [14, 9.2], [14, 13.6]]), G('ember'), { cast: 0 }); F.line([[11, 8], [11, 13]], 'ink1'); for (const [x, y] of [[4, 6], [6, 18], [7, 20]]) F.line([[x, y], [x + 2, y + 1]], 'stone7'); }),
  // The Knuckle-Robber's Hands: bones sewn along every finger, more than were there.
  HH('sling', 'gloves', { le: C.tealD, cl: C.char, ld: D, me: C.boneD, tr: C.bronze }, none, (F) => { for (const [x, y] of [[2.4, 3.6], [4.6, 1.8], [6.9, 1.6], [9, 3.2]]) for (const d of [0, 3]) F.piece(ell([x, y + d + 0.6], 1.15, 1.25), C.bone, { cast: 0 }); for (const x of [3, 5.4, 7.8]) F.piece(ell([x, 12.4], 1.1, 1.3), C.bone, { cast: 0 }); F.line([[2, 14], [9, 14]], 'blood2'); }),
  // The Ledger Belt: the book of names hung from it, a strip of parchment out of its side.
  HH('sling', 'girdle', { le: C.brownD, ld: D, tr: C.gold, me: C.bronze }, none, (F) => { F.piece(rect(7.6, 13, 8.8, 9.6, 0.6), C.tealD, { cast: 0 }); F.piece(rect(8.6, 20, 6.8, 2.2), C.cream, { cast: 0 }); F.piece(rect(10.4, 15, 3.2, 3.2, 0.4), C.gold, { cast: 0 }); F.dot(11, 16, 'gold4'); F.line([[8, 14], [8, 19]], 'teal1'); F.piece(poly([[3, 15], [5.4, 15], [5.8, 21], [4.4, 22.4], [3, 21]]), C.cream, { cast: 0 }); for (const y of [16, 18, 20]) F.line([[3, y], [4, y]], 'bone4'); F.dot(4, 21, 'blood1'); }),
  // Boots of the Pallbearer: black, silver at the toes, a stake's print under them.
  HH('sling', 'greaves', { le: C.inkD, ld: C.char, me: C.steel, tr: C.steel }, none, (F) => { for (const y of [6, 9, 12]) F.piece(chain([[4, y, 0.7], [10, y + 0.6, 0.7]]), C.boneD, { cast: 0 }); F.piece(poly([[0.8, 21.4], [3.4, 18.6], [4.6, 21.6]]), C.steel, { cast: 0 }); }),
  // Beads of Knucklebone: a string of them, one longer one hung below.
  H('rosary', { ge: mat('bone', 0, 0, 1, 3, 5, { shiny: 1 }), gd: 'white', tr: C.crimson }, at((F, x, y) => { F.piece(join(ell([x - 1.3, y - 2.4], 1.7), ell([x + 1.3, y - 2.4], 1.7), rect(x - 1.1, y - 2, 2.2, 5), ell([x - 1.3, y + 3], 1.6), ell([x + 1.3, y + 3], 1.6)), C.bone, { cast: 0 }); F.line([[x - 1, y], [x + 1, y]], 'blood1'); })),
  // The Heavy Seal: a ring with a slab of lead on it, a cross pressed in.
  H('seal', { tr: C.iron }, at((F, x, y) => { F.piece(poly([[x - 6, y - 4], [x + 6, y - 4], [x + 6.6, y + 1], [x + 4, y + 4], [x - 4, y + 4], [x - 6.6, y + 1]]), mat('slate', 0, 1, 3, 5, 7, { shiny: 1 }), { cast: 0 }); F.line([[x - 1, y - 3], [x - 1, y + 2]], 'ink0'); F.line([[x - 4, y - 1], [x + 3, y - 1]], 'ink0'); F.dot(x - 5, y - 3, 'white'); F.piece(chain([[x - 6, y + 2, 0.7], [x - 8, y + 5, 0.6]]), C.crimson, { cast: 0 }); })),
  // The First Bone: laid upright in gilt, a name down its length.
  H('relic', { tr: C.gold }, none, (F) => { F.piece(join(ell([10, 4], 2.3), ell([14, 4], 2.3), rect(10.4, 4, 3.2, 14), ell([10, 19.4], 2.4), ell([14, 19.4], 2.4)), C.bone, { cast: 0 }); for (const y of [8, 10, 13, 15]) F.line([[11, y], [y % 5 ? 12 : 11, y]], 'crimson2'); F.dot(9, 3, 'white'); }),
  // The Long Sling: cords twice as long, looped up on themselves, a pale stone in the cradle.
  H('lsling', { tr: C.gold, co: C.linen, le: C.tealD, bo: C.bone }, at((F, x, y) => { F.piece(rect(x - 1, y - 2, 2, 7), C.gold, { cast: 0 }); }), (F) => { const Q = smooth([[11, 5.4], [7.6, 8], [6.2, 11.4], [6, 15]], 4); F.piece(chain(Q.map(([x, y]) => [x, y, 0.95])), C.linen, { cast: 0 }); F.piece(rect(1.4, 11.4, 6, 1.7), C.gold, { cast: 0 }); }),
  // The Tallyman's Pouch: grave cloth, five strokes in bone, one across in red.
  H('lpouch', { cl: C.stoneD, le: C.stoneD, tr: C.boneD, bo: C.boneD, me: C.ironD }, at((F, x, y) => { for (const q of [-3, -1, 1, 3]) F.line([[x - 3.6, y + q], [x, y + q]], 'bone0'); F.line([[x - 1, y - 4], [x - 1, y + 4]], 'blood1'); })),
  // The Sower's Sash: green cloth, a seed bag, red seeds spilled along it.
  HH('sling', 'girdle', { le: C.pine, ld: C.mossD, tr: C.wood, me: C.woodD }, at((F, x, y) => { F.piece(poly([[x - 3, y - 2.4], [x + 3, y - 2.4], [x + 4.6, y + 2], [x + 3, y + 5], [x - 3, y + 5], [x - 4.6, y + 2]]), C.sack, { cast: 0 }); F.piece(rect(x - 3, y - 3.2, 6, 1.5), C.crimson, { cast: 0 }); F.piece(ell([x, y + 1.6], 1.3, 1.9), C.gore, { cast: 0 }); }), (F) => { for (const [x, y] of [[3.6, 13.6], [5.4, 17.4], [3, 20]]) { F.piece(ell([x, y], 1.2, 1.5), C.gore, { cast: 0 }); F.dot(x - 0.6, y - 0.8, 'blood0'); } for (const [x, y, a] of [[4.6, 5, -2.2], [8, 3.4, -1.7]]) sliver(F, x, y, a, 2.6, mat('crimson', 1, 2, 4, 6), 1.5); }),
];

// -------------------------------------------------------- mythic Wounds ---
// In MYTHIC_ICONS order: halo, fury, zeal, the Nailstorm Heart, the Eye of Heaven (a rent in the dark with light behind it, not an eye), the
// Giant's Blades, Earthbreaker, the Choir of Glass, the Prism Heart.
const heartS = (x, y, r) => poly([[x, y + r * 1.15], [x - r, y + r * 0.1], [x - r * 0.95, y - r * 0.6], [x - r * 0.5, y - r * 0.9], [x, y - r * 0.5], [x + r * 0.5, y - r * 0.9], [x + r * 0.95, y - r * 0.6], [x + r, y + r * 0.1]]);
const vein = (F, x, y, r) => { F.fold([[x - r * 0.5, y - r * 0.5], [x - r * 0.1, y], [x - r * 0.4, y + r * 0.5]], 1); F.fold([[x + r * 0.5, y - r * 0.4], [x + r * 0.3, y + r * 0.2]], 1); F.dot(x - r * 0.55, y - r * 0.45, 'blood0'); };
export const MYTHIC = [
  () => icm((F) => { for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; F.piece(poly([[12 + cos(a - 0.14) * 7, 12 + sin(a - 0.14) * 7], [12 + cos(a) * 11.6, 12 + sin(a) * 11.6], [12 + cos(a + 0.14) * 7, 12 + sin(a + 0.14) * 7]]), k % 2 ? C.goldD : C.gold, { cast: 0 }); } F.piece(ring([12, 12], 8.4, 8.4, 2.6), C.gold); F.piece(ell([12, 12], 5, 5), dark, { flat: true }); F.piece(ell([12, 12], 2.2, 2.2), G('blood'), { line: false, cast: 0 }); }),
  () => icm((F) => { fire(F, [[5.8, 9], [9, 7.6], [12, 6.6]], 2.1); F.piece(heartS(12, 14, 7.6), C.gore); vein(F, 12, 14, 7.6); F.line([[11, 10], [11, 20]], 'ink0'); F.line([[10, 12], [8, 14]], 'ink0'); F.line([[10, 11], [10, 19]], 'blood0'); }),
  () => icm((F) => { for (let k = 0; k < 8; k++) { const a = k * PI / 4 + PI / 8, w = 0.3; F.piece(poly([[12 + cos(a - w) * 5, 12 + sin(a - w) * 5], [12 + cos(a + 0.12) * 11.4, 12 + sin(a + 0.12) * 11.4], [12 + cos(a + w) * 5, 12 + sin(a + w) * 5]]), k % 2 ? C.crimson : C.goldD, { cast: 0 }); } F.piece(ell([12, 12], 5.6, 5.6), C.gold); F.piece(ell([12, 12], 3.6, 3.6), C.ember, { cast: 0 }); }),
  () => icm((F) => { for (const a of [-0.85, 0, 0.85]) { const dx = sin(a), dy = -cos(a); L(F, [12 + dx * 4, 17 + dy * 4], [12 + dx * 13, 17 + dy * 13], 0.9, C.steel, { cast: 0 }); F.piece(ell([12 + dx * 13, 17 + dy * 13], 2, 1.6, a), C.steel, { cast: 0 }); } F.piece(heartS(12, 16.4, 5.8), C.gore); vein(F, 12, 16.4, 5.8); F.line([[12, 12.6], [12, 20.6]], 'blood7'); F.line([[8, 13.4], [9.6, 17.4]], 'blood6'); F.line([[7, 20], [7, 22.6]], 'blood1'); }),
  // round 268: a round opening high in a vault and the light that falls through it, no longer a slit in a ring (it read as an eye)
  () => icm((F) => { F.piece(poly([[7.6, 6], [16.4, 6], [20.6, 21.6], [3.4, 21.6]]), G('gold', 2, 4, 6), { cast: 0, line: false, flat: true }); F.piece(poly([[9.6, 6], [14.4, 6], [16.6, 21.6], [7.4, 21.6]]), G('gold', 0, 1, 3), { cast: 0, line: false, flat: true }); F.piece(ell([12, 21.4], 9.6, 1.8), G('gold', 0, 1, 3), { cast: 0, line: false }); F.piece(ring([12, 5], 10.6, 4.4, 2.6), C.stoneD); F.line([[3, 4.6], [6, 2.4], [12, 1.4]], 'stone1'); for (const [x, y] of [[5, 7.4], [8.6, 8.8], [3, 4.4], [8.4, 1.6]]) F.line([[x, y], [x + 0.6, y - 1.8]], 'ink0'); F.piece(poly([[12, 7.4], [14.4, 13], [12, 21], [9.6, 13]]), G('gold', 0, 0, 0), { cast: 0, line: false, flat: true }); F.piece(poly([[12, 9], [13.2, 13], [12, 19], [10.8, 13]]), mat('cloth', 0, 0, 1, 1), { cast: 0, line: false, flat: true }); F.dot(7, 14, 'gold0'); F.dot(9, 18, 'gold0'); }),
  () => icm((F) => { const P = { ...BASE, me: mat('holy', 0, 1, 3, 5, 7, { shiny: 1 }), ld: C.goreD, blood: 'holy2' }; /* round 269: dark fullers met in a smile where the blades cross */ knife(F, [5.2, 19], -0.86, 21, P, { w: 1.6 }); knife(F, [18.8, 19], PI + 0.86, 21, P, { cu: -2.2, w: 1.6 }); }),
  // round 269: a slab of floor split from top to bottom, stones thrown up (two round halves with a hole between them were no rock)
  () => icm((F) => { F.piece(poly([[0.6, 13], [3.4, 9], [9.4, 9], [8, 12], [9.6, 14.4], [8.4, 16], [0.6, 16]]), C.rock, { cast: 0 }); F.piece(poly([[0.6, 15.6], [8.6, 15.6], [9.8, 18.4], [8.6, 23.4], [0.6, 23.4]]), C.rockD, { cast: 0 }); F.piece(poly([[12, 5], [14, 9], [12.8, 12.4], [14.4, 15.4], [12.8, 18.6], [13.6, 23.4], [10.4, 23.4], [11.2, 18.6], [9.6, 15.4], [11.2, 12.4], [10, 9]]), G('ember', 0, 1, 3), { cast: 0, line: false }); F.line([[1, 19.4], [8, 19.4]], 'ink0'); F.line([[4.6, 16], [4.6, 19]], 'ink0'); F.line([[6.4, 20], [6.4, 23]], 'ink0'); for (const [x, y, r] of [[4.6, 5, 1.9], [8.6, 2.2, 1.3]]) F.piece(poly([[x - r, y + r * 0.6], [x - r * 0.6, y - r], [x + r, y - r * 0.7], [x + r * 0.8, y + r]]), C.rock, { cast: 0 }); }),
  () => icm((F) => { for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5 - PI / 2; sliver(F, 12 + cos(a) * 6.8, 12 + sin(a) * 6.8, a, 5, mat('holy', 0, 1, 3, 5, 7, { shiny: 1 }), 2.2); } F.piece(ell([12, 12], 2.6, 2.6), G('blood')); }),
  () => icm((F) => { const g = mat('holy', 0, 1, 3, 5, 7); F.piece(poly([[12, 1.4], [20.6, 9], [12, 22.6], [3.4, 9]]), g, { flat: true }); F.piece(poly([[12, 1.8], [12, 9], [4, 9]]), g, { flat: true, shift: -1, line: false, cast: 0 }); F.piece(poly([[12, 9], [20.2, 9], [12, 22]]), g, { flat: true, shift: 1, line: false, cast: 0 }); F.line([[4, 9], [20, 9]], 'holy0'); F.piece(heartS(12, 10.6, 3.6), C.gore); F.dot(10, 9, 'blood0'); }),
  // Round 232, the Bloodsmith's: the Last Anvil (split by the blow, light in the cut) and the Open Artery.
  () => icm((F) => { fire(F, [[12, 5.4]], 2.4); F.piece(poly([[7, 14], [17, 14], [16, 18], [20, 22.8], [4, 22.8], [8, 18]]), C.iron); F.piece(poly([[0.8, 7.6], [23.2, 7.6], [19.4, 12], [16, 15], [8, 15], [4.6, 12]]), C.iron, { bev: 1.6 }); F.line([[11, 7], [10, 10], [11, 13], [10, 17], [11, 21]], 'ember0'); F.line([[2, 8], [8, 8]], 'white'); }),
  () => icm((F) => { F.piece(heartS(12, 11, 7.4), C.gore); vein(F, 12, 11, 7.4); F.piece(poly([[12, 6], [14, 11], [12, 16], [10, 11]]), dark, { flat: true, cast: 0 }); F.piece(poly([[11, 12], [13, 12], [14.4, 20], [12, 23.4], [9.6, 20]]), mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), { cast: 0 }); }),
  // Round 252, the Ossuarist's: the Last Knuckle (a bone going round and round, gold in its cracks) and the House of Lights
  // (the casket thrown open).
  () => icm((F) => { for (const [x, y, q] of [[4, 5, -0.9], [2.8, 15.4, -2.4], [8.6, 21.6, -3]]) sliver(F, x, y, q, 3.4, C.gold, 1.3); F.piece(ring([12, 12], 11, 10.6, 1.1), C.goldD, { cast: 0 }); F.piece(rect(8.6, 0, 6.8, 3.4), C.gold, { cast: 0 }); F.piece(join(ell([8.6, 7.6], 3), ell([15.4, 7.6], 3), rect(8.6, 7.4, 6.8, 9.4, 1), ell([8.8, 16.8], 2.9), ell([15.2, 16.8], 2.9)), C.bone, { bev: 2.4 }); F.line([[11, 6], [10, 8], [11, 11], [9, 13], [11, 17]], 'gold1'); F.dot(7, 6, 'white'); }),
  () => icm((F) => { for (const [x, a, l] of [[5, -2.5, 5], [7.4, -2, 6], [12, -PI / 2, 5]]) sliver(F, x, 7 - (x > 11 ? 1.6 : 0), a, l, G('gold'), 1.4); for (const [x, y] of [[2.8, 13], [3.6, 19]]) fire(F, [[x, y]], 1.4); F.piece(poly([[5, 22.6], [5, 12.4], [12, 5], [19, 12.4], [19, 22.6]]), C.gold, { bev: 1.6 }); F.piece(poly([[3.4, 12.8], [12, 3.8], [20.6, 12.8], [19, 14.4], [12, 7.2], [5, 14.4]]), C.goldD, { cast: 1 }); F.piece(poly([[7.8, 21.6], [7.8, 14.4], [12, 10], [16.2, 14.4], [16.2, 21.6]]), G('ember'), { cast: 0 }); F.line([[11, 11], [11, 21]], 'gold6'); F.line([[8, 16], [15, 16]], 'gold6'); }),
];

// ---------------------------------------------------------- ingredients ---
// 18 x 18, one shape per reagent, tinted by ramp r.
const M1 = (r) => mat(r, 1, 2, 4, 6, 8), M0 = (r) => mat(r, 0, 1, 3, 5, 7, { shiny: 1 });
export const INGR_SHAPES = {
  // A tied sack split at the side, dust running out.
  dust: (r) => icm((F) => { F.piece(poly([[6.2, 4.6], [3, 8], [2.4, 13], [4.4, 16], [13.6, 16], [15.6, 13], [15, 8], [11.8, 4.6]]), C.sack); F.piece(poly([[4.8, 1.4], [7, 2.4], [9, 0.8], [11, 2.4], [13.2, 1.4], [12, 5], [6, 5]]), C.sack); F.piece(rect(5.6, 4.2, 6.8, 1.5), C.gold, { cast: 0 }); F.piece(poly([[9, 8.6], [12, 12], [15.8, 16.8], [2.2, 16.8], [6, 12]]), M1(r)); for (const [x, y, c] of [[8, 11, 0], [6, 14, 0], [8, 14, 1], [4, 15, 1]]) F.dot(x, y, r + c); F.fold([[5, 7], [4.4, 11]], 1); }, 18),
  // A burnt-down candle in a dish.
  wax: (r) => icm((F) => { F.piece(ell([9, 15], 7.6, 2.2), C.ironD); F.piece(poly([[5.6, 8.6], [12.4, 8.6], [12.8, 14.8], [5.2, 14.8]]), M1(r)); F.piece(poly([[4.6, 9.6], [6.6, 9], [6.4, 14], [4.8, 15.6]]), M1(r), { cast: 0 }); F.dot(8, 7, 'ink1'); F.piece(poly([[9, 1], [11, 5], [10.4, 7.6], [7.6, 7.6], [7, 5]]), C.ember, { cast: 0 }); F.dot(8, 5, 'ember0'); F.dot(8, 6, 'ember0'); }, 18),
  // A cut stone, chipped.
  stone: (r) => icm((F) => { const g = M0(r); F.piece(poly([[4.6, 2.6], [13.4, 2.6], [17, 7.4], [9, 16.8], [1, 7.4]]), g, { flat: true }); F.piece(poly([[4.8, 3], [8, 7.4], [1.6, 7.4]]), g, { flat: true, shift: -2, line: false, cast: 0 }); F.piece(poly([[5.4, 7.8], [9, 16], [1.8, 7.8]]), g, { flat: true, shift: -1, line: false, cast: 0 }); F.piece(poly([[12, 7.8], [16.4, 7.8], [9.4, 16]]), g, { flat: true, shift: 1, line: false, cast: 0 }); F.line([[2, 7], [16, 7]], r + '1'); F.line([[5, 7], [8, 15]], r + '3'); F.dot(6, 4, 'white'); F.dot(14, 10, 'ink1'); }, 18),
  // A stoppered vial, a label tied on.
  vial: (r) => icm((F) => { F.piece(rect(7, 0.8, 4, 3.4, 0.4), C.wood); F.piece(poly([[7, 4], [11, 4], [11.2, 6.4], [13.6, 9], [13.6, 15], [12, 17], [6, 17], [4.4, 15], [4.4, 9], [6.8, 6.4]]), mat('slate', 1, 3, 5, 7)); F.piece(poly([[5.2, 10], [12.8, 10], [12.8, 15], [11.6, 16.2], [6.4, 16.2], [5.2, 15]]), M0(r), { line: false, cast: 0 }); F.line([[5, 10], [5, 13]], 'white'); F.line([[7, 5], [10, 5]], 'gold2'); F.dot(8, 12, r + '0'); F.dot(7, 14, r + '0'); }, 18),
  // Thread on a wooden spool.
  thread: (r) => icm((F) => { F.piece(rect(3, 1.6, 12, 3, 0.6), C.wood); F.piece(rect(3, 13.4, 12, 3, 0.6), C.wood); F.piece(rect(4.4, 4.8, 9.2, 8.4), M1(r)); for (const y of [6, 8, 10, 12]) F.fold([[4.6, y], [13.4, y - 0.8]], 1); F.fold([[5, 6], [5, 12]], -1); }, 18),
  // A gnawed bone, stained.
  bone: (r) => icm((F) => { for (const d of [1, -1]) { const X = (x) => (d > 0 ? x : 18 - x); F.limb(() => { for (const [x, y] of [[2.6, 5], [5, 2.6], [13, 15.4], [15.4, 13]]) F.piece(ell([X(x), y], 1.8), M1(r)); F.piece(chain([[X(4.6), 4.6, 1.4], [X(9), 9, 1.1], [X(13.4), 13.4, 1.4]]), M1(r)); }); } F.dot(2, 4, r + '0'); F.dot(6, 7, r + '4'); }, 18),
  // Round 208, the rare ones: each a thing rather than a jar of something.
  // A soul lamp: a caged light under a ring.
  lamp: (r) => icm((F) => { F.piece(ring([9, 2.4], 2.4, 2, 0.9), C.iron); F.piece(poly([[5, 6.4], [6.6, 4], [11.4, 4], [13, 6.4]]), C.gold); F.piece(poly([[4.6, 6.6], [13.4, 6.6], [14.4, 13.4], [3.6, 13.4]]), M0(r)); F.piece(ell([9, 10.2], 4, 3.4), glow(r, 1, 3, 5), { line: false, cast: 0 }); F.piece(poly([[9, 7], [11, 10], [10.4, 12.6], [7.6, 12.6], [7, 10]]), glow('gold', 0, 1, 2), { line: false, cast: 0 }); for (const [x0, x1] of [[6.4, 5.8], [11.6, 12.2]]) F.piece(chain([[x0, 6.6, 0.6], [x1, 13.4, 0.6]]), C.iron, { cast: 0 }); F.piece(rect(3, 13.4, 12, 3, 0.6), C.goldD); F.dot(9, 9, 'white'); }, 18),
  // An old coin with a nail hole through it.
  coin: (r) => icm((F) => { F.piece(ell([9, 9.4], 7.6, 7.6), M1(r)); F.piece(ring([9, 9.4], 5.6, 5.6, 0.8), M1(r), { shift: 2, line: false, cast: 0 }); F.piece(poly([[8, 4.8], [10, 4.8], [10, 8], [12.8, 8], [12.8, 10], [10, 10], [10, 14], [8, 14], [8, 10], [5.2, 10], [5.2, 8], [8, 8]]), M1(r), { shift: -1, line: false, cast: 0 }); F.piece(ell([9, 9.2], 1.4), dark, { flat: true, cast: 0 }); F.dot(4, 5, 'white'); }, 18),
  // The curb of a well, dark in the middle.
  curb: (r) => icm((F) => { F.piece(poly([[1.4, 8], [16.6, 8], [16, 13.6], [12.6, 16], [5.4, 16], [2, 13.6]]), M1(r)); F.piece(ell([9, 7.6], 7.8, 4.6), M1(r)); F.piece(ell([9, 7.8], 5.2, 2.8), mat('sea', 2, 3, 5, 7), { cast: 0 }); F.line([[4.6, 8.4], [9, 9.6]], 'sea1'); /* round 269: full to the brim, no gleam in a hole */ for (const x of [5, 9, 13]) F.line([[x, 12], [x, 15.4]], r + '6'); F.line([[2, 11.6], [16, 11.6]], r + '6'); F.dot(3, 5, r + '0'); }, 18),
  // Sand turned to glass where lightning struck.
  fork: (r) => icm((F) => { const g = M0(r); F.piece(poly([[7.6, 0.8], [10.4, 0.8], [11, 6], [10.4, 11], [9, 17.2], [7.6, 11], [7, 6]]), g, { flat: true }); F.piece(poly([[7, 5], [6.8, 8.6], [4, 11], [2.4, 16], [1.4, 11], [4, 7.4]]), g, { flat: true, shift: 1 }); F.piece(poly([[7.4, 2], [7.4, 4.4], [4.6, 3.6], [2, 5.4], [3.6, 1.6]]), g, { flat: true, shift: -1 }); F.line([[9, 2], [9, 14]], 'white'); F.line([[8, 5], [8, 10]], r + '1'); }, 18),
  // A long feather, its shaft bare at the foot.
  feather: (r) => icm((F) => { const id = F.piece(poly([[9, 0.6], [12, 4], [13.4, 8], [12.6, 12], [9, 14.4], [5.4, 12], [4.6, 8], [6, 4]]), M1(r)); F.piece(chain([[9, 3, 0.5], [9, 17.2, 0.7]]), C.boneD, { cast: 0 }); for (const y of [5, 8, 11]) F.fold([[5, y], [8.4, y + 2.6]], 1, id); F.dot(5, 9, 'ink1'); F.dot(5, 12, 'ink1'); F.dot(7, 3, r + '0'); }, 18),
  // A square iron nail.
  nail: (r) => icm((F) => { F.piece(poly([[7.2, 4.4], [10.8, 4.4], [10.2, 12.4], [9, 17.6], [7.8, 12.4]]), M1(r)); F.piece(poly([[3.4, 2.4], [6, 0.8], [12, 0.8], [14.6, 2.4], [13, 4.8], [5, 4.8]]), M1(r)); F.line([[8, 5], [8, 13]], r + '0'); F.dot(6, 2, 'white'); F.piece(ell([9, 9], 3.4, 1), C.rope, { cast: 0 }); }, 18),
  // A knot tied for the dead.
  knot: (r) => icm((F) => { F.piece(ring([5.4, 5.8], 4.4, 3.8, 1.5), M1(r)); F.piece(ring([12.6, 5.8], 4.4, 3.8, 1.5), M1(r)); F.piece(chain([[8.6, 9, 1.3], [5.6, 13, 1.2], [4.4, 17, 0.9]]), M1(r)); F.piece(chain([[9.4, 9, 1.3], [12.4, 13, 1.2], [13.6, 17, 0.9]]), M1(r)); F.piece(ell([9, 8.4], 2.6, 2.4), M1(r)); F.fold([[7.4, 7.4], [8.6, 9.8]], 1); }, 18),
  // An hourglass that has stopped.
  hours: (r) => icm((F) => { F.piece(poly([[4, 3], [14, 3], [13, 6.6], [9.8, 9], [13, 11.4], [14, 15], [4, 15], [5, 11.4], [8.2, 9], [5, 6.6]]), mat('slate', 1, 3, 5, 7)); F.piece(poly([[5.4, 5], [12.6, 5], [11.6, 6.6], [9, 8.4], [6.4, 6.6]]), M1(r), { line: false, cast: 0 }); F.piece(poly([[9, 12], [12, 14.4], [6, 14.4]]), M1(r), { line: false, cast: 0 }); F.piece(rect(2.6, 0.8, 12.8, 2.8, 0.5), C.gold); F.piece(rect(2.6, 14.6, 12.8, 2.8, 0.5), C.gold); F.dot(5, 5, 'white'); F.dot(9, 10, r + '0'); }, 18),
  // A handbell with no tongue.
  bell: (r) => icm((F) => { F.piece(rect(7.2, 0.6, 3.6, 5, 1), C.wood); F.piece(poly([[9, 4.4], [12, 5.6], [13.2, 10], [16.2, 14], [1.8, 14], [4.8, 10], [6, 5.6]]), M0(r)); F.piece(ell([9, 14], 7.4, 2.4), M1(r)); F.piece(ell([9, 14.4], 5.2, 1.3), dark, { flat: true, line: false, cast: 0 }); F.line([[6, 7], [5, 11]], 'white'); F.line([[4, 11.6], [14, 11.6]], r + '5'); }, 18),
  // A round stone from a river, one white vein across it.
  pebble: (r) => icm((F) => { const id = F.piece(poly([[9, 3], [13.6, 4.4], [16.4, 9], [15, 13.6], [9, 15.6], [3, 13.6], [1.6, 9], [4.4, 4.4]]), M0(r)); F.line([[6, 3.6], [8, 8], [8, 15.4]], 'white', id); /* round 269: down it, not across (that was a grin) */ F.fold([[4, 13], [9, 14.4]], 1, id); F.dot(6, 5, 'white'); F.dot(5, 6, r + '0'); F.dot(12, 12, r + '6'); }, 18),
  // The heart of a millstone, its furrows running out.
  wheel: (r) => icm((F) => { const id = F.piece(ell([9, 9.2], 8, 7.8), M1(r)); for (const [x, y] of [[9, 2], [4, 4.2], [2, 9.2], [4, 14.2], [9, 16.4]]) F.line([[9 + (x - 9) * 0.42, 9.2 + (y - 9.2) * 0.42], [x, y]], r + '6', id); F.piece(poly([[7, 6], [11, 6], [11, 8], [13, 8], [13, 10.4], [11, 10.4], [11, 12.4], [7, 12.4], [7, 10.4], [5, 10.4], [5, 8], [7, 8]]), dark, { flat: true, cast: 0 }); F.dot(4, 6, r + '0'); }, 18),
  // A lot: a bone tablet with one mark cut in it.
  lot: (r) => icm((F) => { F.piece(poly([[4.6, 1.8], [13.4, 1.8], [14.6, 4], [14.6, 14.6], [13.4, 16.8], [4.6, 16.8], [3.4, 14.6], [3.4, 4]]), C.boneD); F.piece(ell([9, 4.4], 1.1), dark, { flat: true, cast: 0 }); F.piece(poly([[8, 7], [10, 7], [10, 9.4], [12.2, 9.4], [12.2, 11.4], [10, 11.4], [10, 15], [8, 15], [8, 11.4], [5.8, 11.4], [5.8, 9.4], [8, 9.4]]), M1(r), { cast: 0 }); F.dot(5, 3, 'white'); F.line([[4, 6], [4, 13]], 'bone1'); }, 18),
  // A crown with its points broken off.
  crown: (r) => icm((F) => { F.piece(poly([[2, 5.4], [5, 8.4], [6.4, 3.6], [8, 7.6], [9, 1.6], [10, 7.6], [11.6, 3.6], [13, 8.4], [16, 5.4], [15.2, 14.6], [2.8, 14.6]]), M0(r)); F.piece(ell([9, 14.4], 6.4, 2), M1(r)); F.piece(ell([9, 11], 1.7), glow('blood', 0, 2, 4), { cast: 0 }); F.dot(5, 11, 'blood2'); F.dot(3, 8, 'white'); }, 18),
  // A slow match, coiled, its end alight.
  coil: (r) => icm((F) => { F.piece(ring([9, 11], 7.2, 5.6, 1.9), C.rope); F.piece(ring([9, 10.6], 4.2, 3.2, 1.7), C.rope); for (const [x, y] of [[3, 12], [5, 15], [6, 10], [9, 16]]) F.dot(x, y, 'ink1'); F.piece(chain([[9, 8, 1.1], [9, 4.6, 1]]), C.rope); F.piece(ell([9, 2.8], 2, 2.2), glow(r, 0, 1, 3), { cast: 0 }); F.dot(9, 1, 'white'); F.dot(9, 2, 'white'); }, 18),
  // Round 252: three split knucklebones, and a strip torn from a hymn book.
  knuckles: (r) => icm((F) => { const K = (x, y, k, o) => F.piece(join(ell([x - 1.7 * k, y - 2 * k], 1.7 * k), ell([x + 1.7 * k, y - 2 * k], 1.7 * k), rect(x - 1.5 * k, y - 2 * k, 3 * k, 4 * k), ell([x - 1.7 * k, y + 2 * k], 1.7 * k), ell([x + 1.7 * k, y + 2 * k], 1.7 * k)), M1(r), o); K(9, 5, 1); K(4.8, 12.4, 1.05); F.line([[8, 2], [8, 5], [7, 7]], 'ink1'); F.line([[4, 10], [5, 13], [3, 15]], 'ink1'); F.dot(6, 2, 'white'); F.dot(2, 10, 'white'); }, 18),
  scrap: (r) => icm((F) => { const id = F.piece(poly([[3, 2.6], [5.4, 1.4], [9, 2.4], [15, 2.6], [15.6, 9], [14.4, 15], [12, 16.6], [10, 15], [9, 16.8], [6, 15.6], [3.6, 15], [2.4, 9]]), M0(r)); F.piece(join(rect(8, 3.4, 2, 5), rect(6.6, 4.6, 4.8, 1.8)), mat('crimson', 1, 1, 2, 4, 5), { line: false, cast: 0, on: id }); for (const [y, x] of [[5, 4], [10, 4], [12, 5], [14, 5]]) F.line([[x, y], [y < 6 ? 5 : 9, y]], r + '6', id); F.dot(4, 7, r + '6', id); F.dot(5, 7, r + '6', id); }, 18),
};

// ----------------------------------------------------------- small loot ---
const blood = jewel('blood', 1);
// Shots in flight (16 x 16), heads to the right, a tail behind.
const comet = (M, core, pts, o = {}) => ic((F) => { F.piece(poly([[0.8, 11.4], [4, 7.4], [8, 4.4], [12, 4.4], [14.4, 8], [12.4, 11.6], [8, 12.4], [5, 11.6], [3.4, 13]]), M, o); for (const [x, y, c] of pts) F.dot(x, y, c); if (core) F.piece(ell([10.4, 8], 1.9), core, { line: false, cast: 0 }); }, 16);
export const SHOTS = {
  wax: () => comet(C.wax, null, [[4, 12, 'bone3'], [10, 6, 'white'], [8, 13, 'bone2'], [8, 14, 'bone3']]),
  bone: () => ic((F) => { F.limb(() => { for (const [x, y] of [[3.4, 9.4], [4.4, 12.4], [12, 3.6], [13.2, 6.6]]) F.piece(ell([x, y], 1.8), C.boneD); F.piece(chain([[4.4, 10.8, 1.3], [12.4, 5.2, 1.3]]), C.boneD); }); F.line([[8, 7], [9, 9]], 'bone4'); F.dot(12, 3, 'bone0'); }, 16),
  tear: () => comet(C.holy, null, [[11, 6, 'white'], [2, 12, 'holy0']]),
  feather: () => ic((F) => { const id = F.piece(poly([[1.6, 11.6], [6, 6.4], [12, 3.4], [15, 4], [13, 8], [8, 11.4], [4.4, 12]]), C.slate); F.line([[1, 13], [6, 9.6], [13.4, 4.6]], 'slate0'); for (const [x, y] of [[6, 11], [9, 9], [8, 6], [11, 5]]) F.dot(x, y, 'slate4', id); }, 16),
  spit: () => comet(mat('rot', 0, 1, 3, 5), null, [[6, 8, 'moss3'], [9, 10, 'moss3'], [11, 6, 'white'], [5, 13, 'rot1'], [2, 10, 'rot2']]),
  ember: () => comet(mat('ember', 1, 2, 4, 6), C.hot, [[3, 8, 'ember1'], [6, 13, 'ember2']]),
  violet: () => ic((F) => { F.piece(ell([8, 8], 5), C.violetD); F.piece(ring([8, 8], 4.2, 4.2, 1), C.violet, { line: false, cast: 0 }); F.piece(ell([8.4, 8], 1.7), C.spirit, { line: false, cast: 0 }); F.dot(3, 3, 'violet1'); F.dot(13, 12, 'violet1'); }, 16),
  blood: () => comet(mat('blood', 1, 3, 5, 7), null, [[11, 6, 'blood0'], [2, 13, 'blood2'], [6, 13, 'blood3']]),
  frost: () => ic((F) => { for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.3; sliver(F, 8 + cos(a) * 3.2, 8 + sin(a) * 3.2, a, 3.6, mat('holy', 0, 1, 3, 5), 1.3); } F.piece(ell([8, 8], 2), C.holy, { line: false, cast: 0 }); }, 16),
  bomb: () => ic((F) => { F.piece(ell([7.6, 9.4], 5.6), C.ironD); F.piece(chain([[3, 11.4, 0.7], [7.6, 13, 0.7], [12.4, 10.6, 0.7]]), C.iron, { cast: 0 }); F.piece(rect(6.4, 2.6, 3.4, 2.4), C.iron); F.piece(chain([[9, 2.4, 0.5], [11.4, 1.6, 0.5], [13, 3, 0.5]]), C.rope, { cast: 0 }); F.dot(13, 3, 'ember0'); F.dot(14, 2, 'ember1'); F.dot(13, 5, 'ember2'); F.dot(5, 7, 'iron0'); }, 16),
};
export const coin = (i) => icm((F) => { F.piece(ell([5.5, 5.5], i ? 1.9 : 4.4, 4.4), C.gold); if (!i) { F.line([[5, 3], [5, 7]], 'gold4'); F.line([[4, 4], [6, 4]], 'gold4'); F.dot(3, 3, 'white'); F.dot(8, 8, 'gold3'); } else F.line([[5, 3], [5, 7]], 'gold1'); }, 11);
export const goldPile = (n) => icm((F) => { const P = [[11, 13.6], [5.6, 14], [16.4, 14], [8.4, 11.6], [13.8, 11.6], [11, 9.4], [3.6, 12.4], [18.6, 12.2], [12.4, 7.2]].slice(0, [3, 6, 9][n]); [...P].sort((a, b) => a[1] - b[1]).forEach(([x, y], k) => { F.piece(ell([x, y], 3.3, 1.8), k % 3 === 2 ? C.goldD : C.gold, { cast: 1 }); F.dot(x - 1, y - 1, 'gold0'); F.dot(x + 1, y, 'gold3'); }); if (n) F.dot(9, 8, 'white'); }, 22, 17);
// A health orb: a clot of blood lit from inside.
export const globe = (i) => icm((F) => { F.piece(ell([9, 9.2], 6.8 + i * 0.4, 6.8 + i * 0.4), blood); F.fold([[5, 11], [8, 13], [12, 12.4]], 1); F.fold([[12, 5], [13.6, 8.4]], 1); F.piece(ell([8.4, 8.4], 2.2 + i * 0.5), G('blood'), { line: false, cast: 0 }); F.dot(5, 5, 'white'); F.dot(6, 5, 'blood0'); F.dot(5, 6, 'blood0'); }, 18);
// The Bloodrose Key: thorned iron, a rose of dried blood in its ring.
export const roseKey = () => icm((F) => { F.piece(ring([10, 7.4], 6.8, 6.4, 1.8), C.gold); F.piece(chain([[10, 14, 1.4], [10, 26, 1.3]]), C.goldD); F.piece(poly([[11, 19.4], [15.6, 19.4], [15.6, 22], [13.6, 22], [13.6, 21.4], [11, 21.4]]), C.goldD); F.piece(poly([[11, 23.4], [17, 23.4], [17, 27], [14.6, 27], [14.6, 25.4], [11, 25.4]]), C.goldD); F.piece(ell([10, 7.4], 3.6, 3.4), mat('rose', 2, 4, 6, 8)); F.line([[8, 7], [10, 5], [12, 7], [10, 9]], 'rose0'); F.dot(10, 7, 'rose4'); for (const [x, y] of [[7, 16], [12, 17], [7, 21]]) { F.dot(x, y, 'gold2'); } F.dot(5, 4, 'gold0'); }, 20, 29);
// Chrism and holy water: a round flask sealed with wax, a cord at its neck.
export const flask = (r = 'holy') => icm((F) => { F.piece(rect(6, 0.6, 4, 3, 0.6), C.wood); F.piece(poly([[6.2, 3.4], [9.8, 3.4], [10, 6], [13.4, 8.6], [14, 12], [11.8, 15.4], [4.2, 15.4], [2, 12], [2.6, 8.6], [6, 6]]), mat('slate', 1, 3, 5, 7)); F.piece(poly([[3, 9.8], [13, 9.6], [13, 12.4], [11.2, 14.8], [4.8, 14.8], [3, 12.4]]), M0(r), { line: false, cast: 0 }); F.line([[4, 8], [4, 11]], 'white'); F.line([[6, 4], [9, 4]], 'gold1'); F.dot(9, 12, r + '0'); F.dot(10, 10, r + '0'); }, 16, 17);
export const emberstone = () => icm((F) => { F.piece(poly([[2, 12], [3.4, 6], [8, 2.4], [13.4, 3.6], [16.6, 9], [15.4, 14.6], [9.4, 16.8], [4, 15.6]]), C.char); for (const q of [[[3, 8], [6, 9], [9, 10]], [[9, 10], [11, 6], [13, 5]], [[9, 10], [8, 13], [9, 16]], [[9, 10], [13, 12], [15, 12]]]) { F.line(q.map(([x, y]) => [x, y + 1]), 'ember3'); F.line(q, 'ember1'); } F.piece(ell([9, 10], 1.6), C.hot, { line: false, cast: 0 }); F.dot(5, 5, 'shroud1'); F.dot(6, 4, 'shroud1'); }, 18);
// A Reliquary Tear: a drop of rose glass in a gilt claw.
export const relTear = () => icm((F) => { F.piece(poly([[9, 0.8], [11, 5], [14, 9.4], [13.6, 13.6], [9, 16], [4.4, 13.6], [4, 9.4], [7, 5]]), jewel('rose', 1)); F.piece(ell([9.4, 11], 1.9, 2.4), glow('rose', 0, 1, 3), { line: false, cast: 0 }); F.piece(poly([[3.4, 12], [6, 14], [9, 14.8], [12, 14], [14.6, 12], [13.4, 16.4], [9, 17.6], [4.6, 16.4]]), C.gold); F.dot(6, 8, 'white'); F.dot(6, 9, 'white'); }, 18);
export const smallAll = () => [...Object.values(SHOTS).map((f) => f()), coin(0), coin(1), globe(0), globe(1), flask('cloth'), flask('holy'), flask('gold'), flask('ember'), emberstone(), relTear(), goldPile(0), goldPile(2)].map((f) => { const px = new Int16Array(24 * 24).fill(-1); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) px[y * 24 + x] = f.px[y * f.w + x]; return { w: 24, h: 24, px }; });
export const ingrAll = () => ['ember', 'holy', 'blood', 'iron', 'bone', 'moss', 'gold', 'violet'].flatMap((r) => Object.values(INGR_SHAPES).map((f) => f(r)));
