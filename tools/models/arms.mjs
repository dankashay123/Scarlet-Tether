// Round 194: everything a class throws or hangs in the air, in inked pieces (ink.mjs): the Saint's bolts, the Vesper's
// floating daggers, the Anchoress's shards and the censers, plain, per set and per premium skin. Weapons that turn have
// 16 headings (frame i points at i / 16 of a turn, foreshortened up and down the screen) and are written along their
// heading: u runs from the grip to the point, v across it, + on the side away from the light.
import { Fig, chain, ell, poly, ring, mat, glow, bands, C, sin, cos, PI } from './kit.mjs';
import { ic } from './icons.mjs';

const { abs, hypot, min } = Math;
const B = (r, a = 0, b = 1, c = 3, d = 5) => mat(r, a, b, c, d, d + 1, { bright: true, shiny: 1 });
const VIO = B('violet', 0, 2, 4, 6), BLK = mat('ink', 8, 7, 5, 3), ROSE = glow('rose', 0, 2, 4), LIME = glow('flame', 0, 2, 4), SUN = glow('gold', 0, 1, 3), TEAL = glow('teal', 0, 1, 3), LAV = glow('violet', 0, 1, 3), HOT = glow('ember', 0, 2, 4),
  CHAR = mat('shroud', 4, 5, 7, 8), HORN = mat('bone', 1, 2, 5, 7), PALE = B('cloth', 0, 1, 3, 5), RAIN = ['crimson', 'ember', 'gold', 'flame', 'holy', 'violet', 'rose'].map((r) => B(r, 0, 1, 3, 5));

function J(F, c, dx, dy, o = 0) {
  const nx = -dy, ny = dx, dn = ny > 0 || (ny === 0 && nx < 0) ? 1 : -1, T = (u, v = 0) => [c[0] + dx * (u + o) + nx * v * dn, c[1] + dy * (u + o) + ny * v * dn], a = Math.atan2(dy, dx);
  return { F, T, a, dn,
    p: (q, M, o) => F.piece(poly(q.map(([u, v]) => T(u, v))), M, o), c: (q, M, o) => F.piece(chain(q.map(([u, v, r]) => [...T(u, v), r])), M, o), e: (u, v, a1, b1, M, o) => F.piece(ell(T(u, v), a1, b1, a), M, o),
    r: (u, v, a1, b1, t, M, o) => F.piece(ring(T(u, v), a1, b1, t, a), M, o), n: (q, col, on) => F.line(q.map(([u, v]) => { const [x, y] = T(u, v); return [x - 0.5, y - 0.5]; }), col, on), d: (u, v, col) => { const [x, y] = T(u, v); F.dot(x - 0.5, y - 0.5, col); }, l: (q, k, on) => F.fold(q.map(([u, v]) => T(u, v)), k, on),
    // A blade: its lit side and its dark side meet on the ridge. up, dn: [u, half width].
    b(up, lo, M, o = {}) { const mid = o.mid || ((u) => 0), id = this.p([...up.map(([u, w]) => [u, mid(u) - w]), ...[...lo].reverse().map(([u, w]) => [u, mid(u) + w])], M, { flat: true, shift: -1, ...o }); this.p([...up.map(([u]) => [u, mid(u) + 0.25]), ...[...lo].reverse().map(([u, w]) => [u, mid(u) + w + 1])], M, { flat: true, shift: 1, on: id, line: false }); return id; } };
}
const turned = (i, size, len, fn, o = 0) => { const F = new Fig(size, size), a = i / 16 * PI * 2, x = cos(a), y = sin(a) * 0.55, l = hypot(x, y), j = J(F, [size / 2, size / 2], x / l, y / l, o * (0.62 + 0.38 * abs(cos(a)))); F.light = false; j.L = len * (0.62 + 0.38 * abs(cos(a))); fn(j, j.L, i); return F.frame(size / 2, size / 2); };

// ---------------------------------------------------------------- daggers ---
const grip = (j, M, G, o = {}) => { j.c([[-1, 0, 1], [-5.4, 0, 1]], M); j.d(-2.6, 0, 'outline'); j.d(-4.4, 0, 'outline'); if (G) j.e(-6.6, 0, 1.5, 1.5, G); if (o.guard) j.c([[o.bow ?? -0.6, -3.8, 0.85], [0.2, 0, 1.1], [o.bow ?? -0.6, 3.8, 0.85]], o.guard); };
// The Vesper's plain dagger and one for each of his sets: [blade, guard, grip, what marks it].
// A feather: two vanes, lit and dark, cut by barbs, on a pale shaft.
const feather = (j, u0, u1, w) => { const l = u1 - u0, q = [[u0, 0.6], [u0 + l * 0.16, w * 0.8], [u0 + l * 0.45, w], [u0 + l * 0.75, w * 0.72], [u1, 0]], id = j.b(q, q, VIO); for (let k = 0; k < 4; k++) { const u = u0 + l * (0.2 + k * 0.19); j.n([[u + 1.8, -0.6], [u - 0.6, -w]], 'violet5', id); j.n([[u + 1.8, 1], [u - 0.6, w]], 'violet6', id); } j.n([[u0 - 0.5, 0], [u1 - 1, 0]], 'cloth0', 'any'); };
const DAG = {
  plain: [C.steel, C.gold, C.crimsonD], rags: [C.iron, C.wood, C.leatherD, (j, L) => { j.d(L * 0.5, 2, 'iron4'); j.d(L * 0.72, -1.4, 'outline'); }],
  iron: [C.ironD, C.steel, BLK, (j, L) => j.c([[1, 0, 0.6], [L * 0.6, 0, 0.4]], C.inkD, { line: false, cast: 0 })], road: [C.steel, C.rope, C.leather, (j) => { j.c([[-6, 0, 1], [-9, 2.4, 0.9], [-12, 1.4, 0.5]], C.crimson); }],
  alms: [B('moss', 0, 1, 3, 5), C.gold, C.mossD, (j, L) => { for (const u of [0.3, 0.55]) j.d(L * u, 0, 'flame0'); j.d(L + 1.6, 0.4, 'flame1'); }], gaol: [C.steel, C.iron, C.brick, (j, L) => { for (const [u, v] of [[0.45, 0.6], [0.6, 0.9], [0.72, 0.2], [0.8, 0.5], [0.9, 0]]) j.d(L * u, v, u > 0.7 ? 'blood1' : 'blood2'); }],
  pruning: [C.steel, C.wood, C.woodD, (j, L) => { j.c([[L * 0.12, 1.6, 0.7], [L * 0.5, 3.4, 0.8], [L * 0.82, 1.6, 0.4]], C.iron, { cast: 0 }); j.d(0.6, 0, 'gold1'); j.d(L * 0.8, -0.4, 'crimson1'); }],
  bell: [B('teal', 0, 1, 3, 5), C.bronze, C.tealD, (j) => { j.r(-8, 0, 1.9, 1.9, 0.9, C.bronze); }],
};
const shape = (L, w = 1) => [[0.5, 1.3 * w], [L * 0.25, 1.5 * w], [L * 0.52, 2.2 * w], [L * 0.74, 1.6 * w], [L + 1, 0]];
const plainDag = (k) => (j, L) => { const [M, G, H, mark] = DAG[k]; j.b(shape(L), shape(L), M); grip(j, H, G, { guard: G }); if (mark) mark(j, L); };
const PDAG = {
  // Enlightened: one long feather of light, its barbs parting toward the tip, in a halo for a guard.
  enlightened: (j, L) => { feather(j, 0.6, L + 1.4, 3.6); grip(j, BLK, C.gold); j.r(-0.4, 0, 1.7, 4, 1, C.gold); },
  // The Void: a black flame of a blade with a gold edge; the pommel is a ring with nothing in it.
  void: (j, L) => { const w = (u) => sin(u / L * PI * 3) * 1.3; j.b([[0.5, 2.6], [L * 0.2, 2.6], [L * 0.4, 2.4], [L * 0.6, 2.2], [L * 0.8, 1.7], [L + 1, 0.2]], [[0.5, 2.6], [L * 0.2, 2.6], [L * 0.4, 2.4], [L * 0.6, 2.2], [L * 0.8, 1.7], [L + 1, 0.2]], C.gold, { mid: w }); j.b([[0.5, 1.4], [L * 0.2, 1.4], [L * 0.4, 1.3], [L * 0.6, 1.1], [L * 0.8, 0.7], [L * 0.9, 0.2]], [[0.5, 1.4], [L * 0.2, 1.4], [L * 0.4, 1.3], [L * 0.6, 1.1], [L * 0.8, 0.7], [L * 0.9, 0.2]], C.inkD, { mid: w, line: false, cast: 0 }); grip(j, BLK, null, { guard: C.gold, bow: 2 }); j.r(-7.4, 0, 2.4, 2.4, 1.1, ROSE); },
  // Psychedelic: a bolt of lightning broken into every colour.
  psychedelic: (j, L) => { const P = [[0, -2, 2.4], [0.3, 0.4, 3.4], [0.3, -2.6, -0.4], [0.64, -0.6, 2.4], [0.62, -2.6, -0.8], [1.06, 0, 0.4]]; const id = j.p([[0, -2], [L * 0.38, -1.4], [L * 0.32, -3.6], [L * 0.7, -1.6], [L * 0.64, -3], [L + 1.4, 0.8], [L * 0.6, 2.2], [L * 0.66, 0.6], [L * 0.28, 2.8], [L * 0.34, 1], [0, 2.4]], RAIN[2], { bev: 1 }); RAIN.forEach((M, k) => j.p([[k * L / 6.4 - 0.4, -6], [(k + 1) * L / 6.4 - 0.4, -6], [(k + 1) * L / 6.4 + 1.4, 6], [k * L / 6.4 + 1.4, 6]], M, { on: id, line: false, flat: true })); j.l([[0, -1.6], [L * 0.3, -1]], -1, null); grip(j, BLK, RAIN[6], { guard: RAIN[4] }); },
  // The Dread: a sickle on a knuckle of bone, green along its edge.
  dread: (j, L) => { const O = [], I = []; for (let k = 0; k <= 7; k++) { const t = k / 7, u = t * L * 0.98, v = t * t * 8.5 - 2.6 * sin(t * PI); O.push([u, v - 2.3 * (1 - t) ** 0.6]); I.push([u - t * 1.4, v + 1.9 * (1 - t) ** 0.7]); } const id = j.p([...O, ...I.reverse()], C.steel, { bev: 1.6 }); const e = I; for (let k = 1; k < e.length - 1; k++) j.F.line([j.T(e[k][0], e[k][1] - 0.5), j.T(e[k + 1][0], e[k + 1][1] - 0.5)], k % 2 ? 'flame1' : 'flame0', id); j.c([[0.4, -0.4, 1.7], [-1.4, 0, 1.2], [-3.8, 0, 1], [-6, 0, 1.7]], C.bone); j.d(-2.6, 0, 'bone4'); j.d(-6, 0, 'bone4'); },
  // The Radiant: a gold blade cut through with light, rising out of a sun.
  radiant: (j, L) => { j.b(shape(L, 1.15), shape(L, 1.15), C.gold); j.n([[2, 0], [L * 0.7, 0]], 'gold0'); grip(j, C.violetD, C.gold); for (let k = 0; k < 8; k++) { const t = k / 8 * PI * 2, r = k % 2 ? 4 : 5.6; j.p([[cos(t - 0.5) * 2.2, sin(t - 0.5) * 2.2], [cos(t) * r, sin(t) * r], [cos(t + 0.5) * 2.2, sin(t + 0.5) * 2.2]], C.gold, { cast: 0 }); } j.e(0, 0, 1.8, 1.8, SUN, { cast: 0 }); },
  // The Divine: a broad white blade with an open middle, through a set gold ring.
  divine: (j, L) => { const q = [[0.5, 1.8], [L * 0.7, 2.7], [L + 1.2, 0.1]]; const id = j.b(q, q, PALE); j.p([[L * 0.26, -0.7], [L * 0.66, -0.8], [L * 0.8, 0], [L * 0.66, 0.8], [L * 0.26, 0.7]], TEAL, { cast: 0 }); grip(j, C.goldD, TEAL, {}); j.r(0, 0, 2.2, 4.4, 1.3, C.gold); j.d(0, -4, 'teal0'); j.d(0, 4, 'teal1'); },
  // Demonic: a hacked black blade, molten down the middle, horns for a guard.
  demonic: (j, L) => { const id = j.p([[0, -2.4], [L * 0.18, -2.2], [L * 0.3, -4.2], [L * 0.36, -2], [L * 0.5, -3.8], [L * 0.58, -1.8], [L * 0.7, -3], [L + 1.4, 0.2], [L * 0.72, 2], [0, 2.4]], CHAR, { bev: 1.4 }); j.F.line([j.T(1, 0), j.T(L * 0.3, 0.8), j.T(L * 0.5, -0.4), j.T(L * 0.8, 0.2)], 'ember1', id); j.F.line([j.T(L * 0.3, 0.8), j.T(L * 0.34, -1.4)], 'ember2', id); j.d(L * 0.5, -0.4, 'ember0'); grip(j, C.crimsonD, HORN); for (const s of [1, -1]) j.c([[-0.4, s, 1.2], [0.4, s * 3.8, 1], [3.6, s * 5.2, 0.5]], HORN); },
};
// ---------------------------------------------------------------- shards ---
// Centred on the frame; slim: the same shard in flight.
const PCRY = {
  enlightened: (j, L, k) => feather(j, -L * 0.56, L * 0.62, 4.6 * k),
  void: (j, L, k) => { const f = L * 0.52; for (const [u, v] of [[f + 1.6, 0], [-f, 0], [0, 6 * k], [0, -6 * k]]) j.p(u ? [[0, -2.4 * k], [u, 0], [0, 2.4 * k]] : [[-2.6, 0], [0, v], [2.6, 0]], BLK, { bev: 1.2 }); j.r(0, 0, 4 * k, 4 * k, 1.3, C.gold); j.e(0, 0, 2.2 * k, 2.2 * k, C.inkD, { flat: true, cast: 0 }); if (k > 1.2) { for (const [u, v] of [[1, 1], [1, -1]]) j.c([[-u * 5, -v * 5, 0.8], [u * 5, v * 5, 0.8]], ROSE, { cast: 0 }); return; } j.d(0, 0, 'rose1'); j.d(1, 0, 'rose0'); j.d(0, 1, 'rose2'); j.d(1, 1, 'rose1'); },
  psychedelic: (j, L, k) => { const f = L * 0.55; RAIN.forEach((M, i) => { const t = i / 6 * PI * 2; j.p([[0, 0], [cos(t - 0.34) * f * 0.5, sin(t - 0.34) * 5 * k], [cos(t) * f * (i ? 0.78 : 1.1), sin(t) * 7.4 * k], [cos(t + 0.34) * f * 0.5, sin(t + 0.34) * 5 * k]], M, { bev: 1.4, cast: 0 }); }); j.e(0, 0, 1.8 * k, 1.8 * k, PALE, { cast: 0 }); },
  dread: (j, L, k) => { const f = L * 0.5; j.c([[-f, 0, 1.6 * k], [-f + 3, 0, 1.1 * k], [f - 2, 0, 1.2 * k]], C.bone); for (const u of [-0.42, -0.06, 0.3]) for (const s of [1, -1]) j.c([[L * u, s * 0.6, 0.8], [L * u - 0.8, s * 3.4 * k, 0.75], [L * u + 1.4, s * 4.8 * k, 0.4]], C.bone, { shift: s > 0 ? 1 : 0 }); j.p([[f - 2.6, -2 * k], [f + 2.6, 0], [f - 2.6, 2 * k], [f - 1.6, 0]], LIME, { cast: 0 }); },
  radiant: (j, L, k) => { const f = L * 0.55; for (let i = 0; i < 10; i++) { const t = i / 10 * PI * 2, r = i === 0 ? f + 2 : i === 5 ? f + 0.4 : i % 2 ? 5.4 : 7.4, g = 0.42; j.p([[cos(t - g) * 2.8, sin(t - g) * 2.8], [cos(t) * r, sin(t) * r * k], [cos(t + g) * 2.8, sin(t + g) * 2.8]], C.gold, { cast: 0 }); } j.e(0, 0, 2.8 * k, 2.8 * k, SUN, { cast: 0 }); },
  divine: (j, L, k) => { const f = L * 0.55, q = [[-f, 0.2], [-1, 3.4 * k], [f + 1, 0.1]]; j.b(q, q, B('teal', 0, 1, 3, 5)); j.r(-0.6, 0, 2.2, 5 * k, 1.3, C.gold); j.d(-0.6, -4.6 * k, 'cloth0'); j.d(-0.6, 4.6 * k, 'cloth1'); },
  demonic: (j, L, k) => { const f = L * 0.5; j.c([[-f, 1.4, 2.5 * k], [-f * 0.3, -1.2, 2.1 * k], [f * 0.4, -1.8, 1.4 * k], [f + 1.4, 0.4, 0.4]], HORN, { tex: bands(2.8, 0.7) }); j.e(-f - 0.6, 1.8, 1.6, 2.4 * k, HOT, { cast: 0 }); j.d(f, 0, 'ember1'); },
};
export const DAGGER_LOOKS = [...Object.keys(DAG), ...Object.keys(PDAG)], SHARD_LOOKS = Object.keys(PCRY);
export const dagger = (i, k = 'plain') => (PDAG[k] ? turned(i, 34, 18, PDAG[k], -4) : turned(i, 32, 17, plainDag(k), -4));
// Round 235: the great shard, every tenth: the same crystal twice as long, two splinters beside it.
export const bigShard = (i) => turned(i, 60, 40, (j, L) => { const f = L * 0.55; for (const s of [1, -1]) j.b([[-f * 0.7, 0.2], [-f * 0.2, 1.8], [f * 0.36, 0.1]], [[-f * 0.7, 0.2], [-f * 0.2, 1.8], [f * 0.36, 0.1]], B('violet', 1, 2, 4, 6), { mid: () => s * 6.4 }); const q = [[-f, 0.3], [-f * 0.3, 4.4], [f * 0.3, 5], [f + 2, 0.1]]; const id = j.b(q, q, B('holy', 0, 1, 3, 5)); j.n([[-f * 0.3, -4], [f * 0.3, 0.4], [f * 0.3, 4.4]], 'holy4', id); j.n([[-f * 0.8, 0], [f * 0.9, 0]], 'white', id); });
export const premiumBig = (i, k) => turned(i, 60, 36, (j, L) => PCRY[k](j, L, 1.7));
export const premiumShard = (i, k, slim) => turned(i, 34, 21 * (slim ? 0.88 : 1), (j, L) => PCRY[k](j, L, slim ? 0.78 : 1));

// ------------------------------------------------------------------ bolts ---
// Flying right. Plain and set bolts are 23 x 9; premium ones 34 x 18.
const fly = (w, h, y, k, fn) => Object.assign(ic((F) => { F.light = false; const j = J(F, [0, y], 1, 0), T = j.T; j.T = (u, v) => T(u * k, v * k); const re = J(F, [0, y], 1, 0); re.T = (u, v = 0) => [2 + u * k, y + v * k]; re.p = (q, M, o) => F.piece(poly(q.map(([u, v]) => re.T(u, v))), M, o); re.c = (q, M, o) => F.piece(chain(q.map(([u, v, r]) => [...re.T(u, v), r])), M, o); re.e = (u, v, a, b, M, o) => F.piece(ell(re.T(u, v), a, b), M, o); re.r = (u, v, a, b, t, M, o) => F.piece(ring(re.T(u, v), a, b, t), M, o); re.d = (u, v, c) => { const [x, yy] = re.T(u, v); F.dot(x - 0.5, yy - 0.5, c); }; fn(re); }, w, h), { fine: true });
const SB = { plain: [C.wood, C.steel, 'iron0', C.white], nails: [C.gold, C.gold, 'gold0', C.crimson], stride: [CHAR, HOT, 'ember0', HOT], font: [C.steel, glow('holy', 0, 2, 4), 'white', B('holy', 1, 3, 5, 6)], confessor: [C.slateD, C.ironD, 'violet0', C.iron], choir: [C.cream, SUN, 'ember0', C.gold], bough: [C.woodD, B('shroud', 1, 3, 5, 7), 'crimson0', B('blood', 1, 2, 4, 6)] };
export const BOLT_LOOKS = [...Object.keys(SB).slice(1), 'enlightened', 'void', 'psychedelic', 'dread', 'radiant', 'divine', 'demonic'];
const setBolt = (k) => fly(23, 9, 4.5, 1, (j) => { const [S, H, tip, V] = SB[k]; j.c([[2.4, 0, 0.6], [14, 0, 0.6]], S); j.p([[0.4, -2.6], [4.4, -2.2], [6, 0], [4.4, 2.2], [0.4, 2.6], [1.8, 0]], V, { bev: 1 }); j.d(2.6, 0, 'outline'); j.d(4, 0, 'outline'); j.p([[13, -2.1], [19.6, 0], [13, 2.1], [14.2, 0]], H, { cast: 0, bev: 1 }); j.d(17, 0, tip); });
const PB = {
  enlightened: (j) => { for (const s of [1, -1]) for (const [u, l] of [[3, 7], [5.4, 6], [8, 4.6]]) j.p([[u + 2, 0], [u - 2.6, s * l], [u - 4, s * l * 0.7], [u - 1.4, 0]], VIO, { shift: s, cast: 0, bev: 1 }); j.c([[3, 0, 0.8], [20, 0, 0.8]], LAV); j.r(17, 0, 1.4, 3, 1, C.gold); j.p([[18.6, -2.2], [26.4, 0], [18.6, 2.2], [20, 0]], C.gold); },
  void: (j) => { j.c([[3, 0, 0.9], [19, 0, 0.9]], BLK); for (const s of [1, -1]) j.p([[18, s * 0.6], [14.6, s * 4.6], [16.8, s * 4], [21, s * 1.4]], C.gold, { cast: 0 }); j.p([[17.6, -2], [26.4, 0], [17.6, 2], [19, 0]], C.gold); j.r(11, 0, 3.2, 3.2, 1.2, ROSE); j.p([[1, -2.4], [4.4, -1], [4.4, 1], [1, 2.4], [2.2, 0]], C.gold, { bev: 1 }); },
  psychedelic: (j) => { const pts = [[2, 0], [7, -2.8], [8.4, 1], [13.4, -2.6], [14.8, 1.4], [20, -1.4], [26.6, 0.4]]; for (let i = 0; i < 6; i++) j.c([[...pts[i], 1.4 - i * 0.12], [...pts[i + 1], 1.3 - i * 0.16]], RAIN[i], { cast: 0 }); for (let k = 0; k < 5; k++) { const t = k / 5 * PI * 2; j.p([[2.4 + cos(t - 0.5) * 1.4, sin(t - 0.5) * 1.4], [2.4 + cos(t) * 3.6, sin(t) * 3.6], [2.4 + cos(t + 0.5) * 1.4, sin(t + 0.5) * 1.4]], RAIN[6], { cast: 0 }); } },
  dread: (j) => { j.c([[2.4, 0, 1.4], [4, 0, 0.9], [18, 0, 0.9]], C.bone); for (const u of [6, 9.4, 12.8]) for (const s of [1, -1]) j.c([[u, 0, 0.7], [u - 1.2, s * 2.4, 0.65], [u - 0.2, s * 3.8, 0.4]], C.bone, { shift: s > 0 ? 1 : 0, cast: 0 }); j.p([[16.6, -1.6], [20, -2.8], [24, -2], [27, 2.4], [22.6, 0.6], [19, 1.4], [17, 1.6]], C.steel, { bev: 1.4 }); for (const [u, v] of [[19, 1], [21, 0.4], [23, 0.4], [25, 1.2], [26, 2]]) j.d(u, v, 'flame1'); },
  radiant: (j) => { j.c([[2.4, 0, 0.8], [18, 0, 0.8]], C.goldD); j.p([[0.6, -3], [5, -1], [5, 1], [0.6, 3], [2.4, 0]], C.gold, { bev: 1 }); for (let k = 0; k < 10; k++) { const t = k / 10 * PI * 2, r = k === 0 ? 7 : k % 2 ? 4 : 5.4; j.p([[20 + cos(t - 0.4) * 2, sin(t - 0.4) * 2], [20 + cos(t) * r, sin(t) * r], [20 + cos(t + 0.4) * 2, sin(t + 0.4) * 2]], C.gold, { cast: 0 }); } j.e(20, 0, 2.3, 2.3, SUN, { cast: 0 }); },
  divine: (j) => { j.c([[2.4, 0, 0.9], [19, 0, 0.9]], PALE); for (const s of [1, -1]) j.p([[1, s * 3.4], [6.6, s * 0.6], [3.4, 0]], C.white, { shift: s, cast: 0 }); j.r(12, 0, 1.9, 4, 1.2, C.gold); j.p([[17.6, -2.6], [26.6, 0], [17.6, 2.6], [19.4, 0]], B('teal', 0, 1, 3, 5)); j.c([[18, -2.8, 0.6], [18, 2.8, 0.6]], C.gold, { cast: 0 }); },
  demonic: (j) => { j.c([[3, 0, 1], [19, 0, 1]], CHAR); for (const s of [1, -1]) j.c([[7, s * 0.6, 1.1], [3.6, s * 3.4, 0.9], [0.8, s * 2.8, 0.4]], HORN, { cast: 0 }); for (const u of [10, 14]) { j.p([[u, -0.8], [u - 2.4, -3.6], [u + 1.6, -0.8]], CHAR, { cast: 0 }); j.d(u - 2, 0, 'ember1'); } j.p([[17.4, -2.8], [20.4, -1.4], [26.8, 0], [20.4, 1.4], [17.4, 2.8], [18.8, 0]], HOT); },
};
export const bolt = (k = 'plain') => (PB[k] ? fly(34, 18, 8.5, 1.1, PB[k]) : setBolt(k));

// ---------------------------------------------------------------- censers ---
// 20 x 22: the ring at the top, the bowl about (10, 14). Two frames: the coals flicker.
const hang = (F, M, y = 6) => { F.piece(chain([[10, 4, 0.7], [10, y, 0.9]]), M); F.piece(ring([10, 2.2], 2.4, 2, 1), M); };
const coals = (F, i, list, r) => list.forEach(([x, y], k) => { F.dot(x, y, `${r}${(k + i) % 2 ? 0 : 1}`); F.dot(x, y + 1, `${r}${(k + i) % 2 ? 2 : 3}`); });
const PT = {
  // A caged light between two folded wings.
  enlightened: (F, i) => { for (const s of [1, -1]) for (const [a, l] of [[0.2, 9.4], [0.75, 8.4], [1.25, 7]]) { const c = [10 + s * 1.5, 13], t = [c[0] + s * cos(a) * l, c[1] - 2 + sin(a) * l]; F.piece(chain([[...c, 1.6], [t[0], t[1], 0.8]]), VIO, { shift: s > 0 ? 1 : 0 }); } hang(F, C.gold, 7); F.piece(ell([10, 13], 4.2, 5.2), LAV); for (const x of [-2.2, 0, 2.2]) F.line([[10 + x * 0.3 - 0.5, 9], [10 + x - 0.5, 13], [10 + x * 0.3 - 0.5, 18]], 'gold2'); F.piece(poly([[6.4, 9.4], [10, 5.8], [13.6, 9.4]]), C.gold); F.piece(chain([[7.4, 18, 0.9], [12.6, 18, 0.9]]), C.gold); if (i) F.dot(8, 12, 'white'); },
  // A black sphere in two crossing gold rings; the light in it is a slit.
  void: (F, i) => { hang(F, C.gold); for (const [x, h] of [[6.6, 5.8], [8.4, 4.6], [11.6, 4.6], [13.4, 5.8]]) F.piece(poly([[x - 1, 9], [x + (x - 10) * 0.25, h], [x + 1, 9]]), C.gold, { cast: 0 }); F.piece(ell([10, 14], 5.8, 5.8), C.gold); F.piece(ell([10, 14], 4.6, 4.6), C.inkD, { flat: true, cast: 0 }); const a = i ? 0.5 : 0; for (let k = 0; k < 3; k++) { const t = a + k * PI * 2 / 3; F.dot(9.5 + cos(t) * 3, 13.5 + sin(t) * 3, 'rose2'); } F.piece(ell([10, 14], 1.5), ROSE, { cast: 0 }); F.piece(chain([[3.4, 15.6, 0.7], [10, 18.4, 0.8], [16.6, 15.6, 0.7]]), C.gold, { cast: 0 }); },
  // Petals of every colour closed round a light.
  psychedelic: (F, i) => { hang(F, RAIN[2]); const P = [[0, 0], [-3.4, 1], [3.4, 5], [-5, 3], [5, 6]]; [4, 3, 2, 1, 0].forEach((k) => { const [x, m] = P[k], c = 10 + x; F.piece(poly([[c - 2.6, 12], [c + x * 0.3, 6.6 + abs(x) * 0.5], [c + 2.6, 12], [10 + x * 0.6 + 1.6, 18.4], [10 + x * 0.5 - 1.4, 18.4]], { smooth: 3 }), RAIN[m]); }); F.piece(chain([[7.4, 18.6, 1], [12.6, 18.6, 1]]), RAIN[6]); coals(F, i, [[9, 11], [10, 13], [9, 15]], 'gold'); },
  // A cage of ribs with a green fire in it. No skull: nobody has a face.
  dread: (F, i) => { F.piece(poly([[5, 9], [15, 9], [16, 14], [13.4, 18.6], [6.6, 18.6], [4, 14]], { r: 0.5 }), C.inkD, { flat: true }); F.piece(poly([[6.6, 17.6], [7, 13.4], [8.6, 15], [i ? 9 : 10.8, 9.4], [11.8, 14], [13, 12], [13.4, 17.6]]), LIME, { cast: 0, line: false }); hang(F, C.boneD, 7); for (const y of [11, 15]) { const r = y === 11 ? 5.4 : 5; for (const s of [1, -1]) F.line([[9.5 + s, y - 1], [9.5 + s * r, y], [9.5 + s * (r + 0.4), y + 1.4], [9.5 + s * (r - 1.6), y + 2]], s > 0 ? 'bone2' : 'bone0'); } F.line([[9, 8], [9, 18]], 'bone1'); F.line([[10, 8], [10, 18]], 'bone3'); F.piece(poly([[6, 18.4], [14, 18.4], [10, 21.4]]), C.bone); F.piece(chain([[7, 8.6, 1], [13, 8.6, 1]]), C.bone); },
  // A small sun hung by a gold hook.
  radiant: (F, i) => { for (let k = 0; k < 12; k++) { const t = k / 12 * PI * 2 + (i ? 0.13 : 0), r = k % 2 ? 7 : 9; F.piece(poly([[10 + cos(t - 0.3) * 4, 13.4 + sin(t - 0.3) * 4], [10 + cos(t) * r, 13.4 + sin(t) * min(r, 8)], [10 + cos(t + 0.3) * 4, 13.4 + sin(t + 0.3) * 4]]), C.gold, { cast: 0 }); } hang(F, C.goldD); F.piece(ell([10, 13.4], 4.8), C.gold); F.piece(ell([10, 13.4], 3.1), SUN, { cast: 0 }); },
  // A white lamp with an open arch, a gold ring going round it.
  divine: (F, i) => { F.piece(ring([10, 13.6], 9, 3, 1.4, -0.12), C.gold, { shift: 1 }); hang(F, C.gold, 7); F.piece(poly([[5.8, 11], [10, 6], [14.2, 11]]), C.gold); F.piece(poly([[6, 11], [14, 11], [13.4, 17], [11.6, 19.4], [8.4, 19.4], [6.6, 17]]), PALE); F.piece(poly([[8.2, 17], [8.2, 13.4], [10, 11.8], [11.8, 13.4], [11.8, 17]]), i ? TEAL : glow('teal', 0, 2, 4), { cast: 0 }); F.piece(chain([[1.8, 14.6, 0.8], [6, 16.6, 0.8], [14, 15.9, 0.8], [18.2, 12.6, 0.8]]), C.gold); for (const [x, y] of [[1.4, 14], [17.4, 12]]) F.dot(x, y, 'teal0'); F.dot(10, 20, 'gold1'); },
  // A charred pot split by the heat in it, hung between two horns.
  demonic: (F, i) => { for (const s of [1, -1]) F.piece(chain([[10 + s * 3.4, 10, 1.5], [10 + s * 8, 8.6, 1.2], [10 + s * 7.6, 3.4, 0.5]]), HORN, { tex: bands(2.6, 0.5), shift: s > 0 ? 1 : 0 }); hang(F, C.ironD, 7); const id = F.piece(poly([[5, 10], [15, 10], [16, 14], [13.2, 19], [10, 20.6], [6.8, 19], [4, 14]]), CHAR); F.piece(poly([[4.4, 10.6], [6, 8.2], [14, 8.2], [15.6, 10.6]]), C.crimsonD); const a = i ? 'ember0' : 'ember1'; F.line([[10, 10], [8, 13], [10, 15], [8, 18]], a, id); F.line([[10, 15], [13, 16]], 'ember2', id); F.line([[8, 13], [5, 14]], 'ember2', id); F.dot(8, 13, 'gold0'); F.dot(9, 15, i ? 'gold0' : 'ember0'); },
};
export const CENSERS = Object.keys(PT);
export const censer = (k, i) => ic((F) => { F.light = false; PT[k](F, i); }, 20, 22);
// The shard's old fallbacks: a splinter in a gilt cap (4 turns), and one in flight.
export const shard = (i) => { const w = [1, 0.66, 0.34, 0.66][i]; return ic((F) => { F.light = false; F.piece(poly([[7 - 2.8 * w, 6], [7 + 2.8 * w, 6], [7 + 2.2 * w, 11], [7, 14.6], [7 - 2.2 * w, 11]]), VIO); if (w > 0.5) F.line([[6, 6], [7, 13]], 'violet0'); F.piece(poly([[7 - 3.2 * w, 6.4], [7 - 1.6 * w, 2.6], [7 + 1.6 * w, 2.6], [7 + 3.2 * w, 6.4]]), C.gold); }, 14, 16); };
export const shardBolt = () => ic((F) => { const j = J(F, [2, 4.5], 1, 0), q = [[0, 0.6], [5, 2.6], [19, 0.1]]; F.light = false; j.b(q, q, B('holy', 0, 1, 3, 5)); }, 23, 9);
