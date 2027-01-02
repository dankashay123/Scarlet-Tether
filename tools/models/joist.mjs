// Round 273: the Underfloor (sheet `joist`): the space between Vael's sky and the floor of the house above it. Its people (the Usher, the Six
// Hands, the one who subtracts, Nobody), what it is built of (floorboards as wide as a road, the joists' ends, roots, the undersides of
// coffins, the stair up), and the stair into nothing that stands in Vael (`vstair`; both, and the way back down, are in steps.mjs since round 274). Sheet `last`: what hangs behind a Saint who carries both
// pieces of the last arms (`hang_<class>`, 8 frames). Nobody here has a face, a head or a shadow.
import { Fig, chain, ell, poly, rect, join, ring, mat, tone, bands, pleats, C, hand, links, sag, sin, cos, PI } from './kit.mjs';
import { Art, hash as hh, noise } from './build.mjs';
import { usher, leftlit } from './above.mjs';
import { hand5, sleeve } from './palm.mjs';
import { RAMPS, ramp as rampOf } from '../palette.mjs';
import home from './home.mjs';
import STEPS from './steps.mjs';
import ROOM from './underroom.mjs';
import { skullAt, robe, torso, belt, hood, lerp, arm, PI as PI_, C as C_ } from './kit.mjs'; void PI_; void C_;

const NIGHT = tone('ink', 'ink3', 'ink2', 'ink1', 'ink0', 'ink0'), PAPER = mat('cloth', 0, 0, 1, 3, 4), LINEN = mat('bone', 0, 1, 2, 4, 5), PALM = mat('cloth', 0, 1, 2, 4, 5), DUSK = mat('slate', 4, 6, 7, 8, 8), BONEW = mat('sand', 1, 2, 4, 5, 7);
const lit = (r) => tone(r, `${r}0`, `${r}0`, `${r}1`, `${r}2`, `${r}3`);
function stars(F, id, seed, n, [x0, y0, x1, y1], t = 0) { for (let k = 0; k < n; k++) { const x = x0 + hh(k, 1, seed) * (x1 - x0), y = y0 + hh(k, 2, seed) * (y1 - y0), q = hh(k, 3, seed); F.dot(x, y, q > 0.8 ? 'cloth0' : q > 0.58 ? 'holy1' : q > 0.33 ? 'violet2' : 'slate3', id); if (q > 0.9 && Math.floor(t + k) % 3) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) F.dot(x + a, y + b, 'holy3', id); } }
const thread = (F, pts, c = 'crimson1') => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c1, d] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(c1 - a), Math.abs(d - b))) || 1; for (let q = 0; q <= n; q++) F.dot(a + (c1 - a) * q / n, b + (d - b) * q / n, c); } };
const eight = (fn) => () => Array.from({ length: 8 }, (_, i) => fn(i * PI / 4, i));

// ---------------------------------------------------------- the six hands ---
// A loom made of two joist ends, and six hands at it, each as long as an arm. There is nobody they belong to. What they weave is a night sky.
function hands(t, i, say) {
  const F = new Fig(206, 168).soft(), cx = 103, gy = 160, s = sin(t), c = cos(t), WD = mat('wood', 2, 3, 5, 6, 7), WL = mat('wood', 1, 2, 4, 5, 7), GLV = mat('cloth', 0, 0, 1, 3, 4), SLV = mat('slate', 4, 5, 6, 7, 8), VEL = mat('crimson', 2, 3, 5, 6, 7);
  // the loom: two carved posts, a beam with the woven night rolled on it, a comb, and a treadle nobody stands on
  const post = (x) => { F.piece(poly([[x - 8, gy], [x - 6.4, 44], [x - 9, 34], [x - 4, 22], [x, 14], [x + 4, 22], [x + 9, 34], [x + 6.4, 44], [x + 8, gy]], { r: 1.4 }), WD, { bev: 5 }); F.piece(rect(x - 13, gy - 8, 26, 8, 1.4), WD, { bev: 3 }); F.piece(rect(x - 10, gy - 13, 20, 5, 1), WL, { bev: 2 }); for (const y of [52, 100, 138]) { F.piece(chain([[x - 7.6, y, 2.2], [x + 7.6, y, 2.2]]), C.goldD, { bev: 1.6 }); F.dot(x - 3, y - 1, 'gold1'); } for (let q = 0; q < 6; q++) F.stamp(x - 2, 62 + q * 6.4 + (q > 4 ? 4 : 0), ['.l.', 'l.l', '.l.'], { l: 'wood1' }); for (let q = 0; q < 4; q++) F.stamp(x - 2, 108 + q * 7, ['.l.', 'l.l', '.l.'], { l: 'wood1' }); F.piece(ell([x, 24], 3, 3), C.gold, { bev: 2, cast: 0 }); };
  F.piece(chain([[cx - 56, 134, 3.4], [cx + 56, 134, 3.4]]), WD); post(cx - 56); post(cx + 56);
  F.piece(chain([[cx - 66, 40, 5.6], [cx + 66, 40, 5.6]]), WL, { bev: 4 }); for (const x of [-66, 66]) { F.piece(ell([cx + x, 40], 4, 7.4), WD, { bev: 3 }); F.piece(ell([cx + x, 40], 1.8, 3), C.gold, { cast: 0 }); }
  { const id = F.piece(chain([[cx - 45, 40, 8.4], [cx + 45, 40, 8.4]]), NIGHT, { flat: true, line: 'violet4' }); stars(F, id, 6, 46, [cx - 50, 32, cx + 50, 48], i); F.line([[cx - 44, 34], [cx + 44, 34]], 'violet4', id); F.line([[cx - 44, 46.6], [cx + 44, 46.6]], 'ink0', id); }
  for (let k = 0; k <= 28; k++) { const x = cx - 42 + k * 3; thread(F, [[x, 86], [x, 133]], k % 4 ? 'crimson5' : 'crimson3'); }
  const W = F.piece(poly([[cx - 43, 48], [cx + 43, 48], ...Array.from({ length: 13 }, (_, q) => [cx + 43 - q * 86 / 12, 94 + (q % 2 ? 4 : 0) + sin(t + q) * 1.4])]), NIGHT, { flat: true, line: 'violet4' }); stars(F, W, 5, 96, [cx - 42, 49, cx + 42, 98], i);
  { const P = [[cx - 30, 60], [cx - 17, 55], [cx - 9, 68], [cx + 6, 62], [cx + 14, 75], [cx + 31, 70]]; for (let q = 0; q < P.length - 1; q++) thread(F, [P[q], P[q + 1]], 'holy5'); for (const [x, y] of P) { F.dot(x, y, 'cloth0'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) F.dot(x + a, y + b, 'holy2'); } } // a sign being worked into it
  F.piece(chain([[cx - 47, 104 + s, 2.4], [cx + 47, 104 + s, 2.4]]), WL, { bev: 2 }); for (let k = 0; k < 30; k++) F.line([[cx - 43 + k * 3 + 1, 106 + s], [cx - 43 + k * 3 + 1, 111 + s]], 'wood2'); // the comb
  // the hands: each comes out of a sleeve that comes out of nowhere
  const H = [[-84, 48 + s * 3, 0.32, 1, 'pinch', 1.5], [-80, 104 - c * 3, -0.22, 1, 'open', 1.55], [-30, 120 + c * 3, -1.15, 1, 'pinch', 1.5], [30, 118 - s * 3, -1.95, -1, 'open', 1.5], [80, 106 + c * 4, 3.4, -1, 'pinch', 1.55], [84, 46 - c * 3, 2.86, -1, 'spread', 1.5]];
  const tips = []; for (const [dx, y, a, d, pose, z] of H) { const x = cx + dx + s * d * 1.6, P = (u, v = 0) => [x + cos(a) * u - sin(a) * v * d, y + sin(a) * u + cos(a) * v * d], b = Math.abs(dx) < 60;
    const id = F.piece(poly([P(-34, b ? -7 : -9), P(-24, -8.4), P(-9, -9.6), P(-9, 9.6), P(-24, 9), P(-34, b ? 7 : 9), P(-31, 3), P(-36, -1), P(-31, -4)], { r: 1.2 }), SLV, { bev: 5 }); F.fold([P(-31, -2), P(-11, 2)], 1, id); F.fold([P(-30, 4), P(-11, 6)], 1, id); for (const q of [-33, -29]) for (const v of [-5, 0, 5]) if ((q + v) % 2) F.dot(...P(q, v), 'violet2');
    F.piece(chain([[...P(-10.6, -8.6), 2.4], [...P(-10.6, 8.6), 2.4]]), VEL, { bev: 1.8 }); F.piece(chain([[...P(-7.4, -8), 1], [...P(-7.4, 8), 1]]), C.gold, { cast: 0 }); F.piece(ell(P(-6.6, 0), 2.4, 7, a), C.inkD, { cast: 0 });
    hand5(F, P(0), a, GLV, { pose, k: z, s: d, wag: say ? t / 3.14 : t / 6.283 }); tips.push(P(z * 9, -z * 4)); }
  // what they pull through: one red thread, from hand to hand, never cut
  const Y = [tips[0], [cx - 46, 70 + s * 2], [cx - 24, 98], tips[2], [cx - 2, 99], [cx + 16, 97], [cx + 36, 96], tips[4]]; thread(F, Y, 'crimson1'); { const [x, y] = tips[2]; F.piece(chain([[x - 5, y + 3, 0.8], [x + 6, y - 6, 1.1], [x + 12, y - 11, 0.5]]), C.steel, { cast: 0 }); }
  { const [x, y] = tips[4]; F.piece(poly([[x - 9, y], [x - 3, y - 3.4], [x + 6, y - 3], [x + 10, y], [x + 5, y + 3.4], [x - 4, y + 3.4]], { r: 1 }), WL, { bev: 2 }); F.piece(rect(x - 3, y - 1.4, 7, 3), C.crimson, { cast: 0, bev: 1.4 }); } // the shuttle
  return F.frame(cx, gy);
}

// ------------------------------------------------- the one who subtracts ---
// Three rings of tally strokes turning round a tall nothing; on the ground under it lies what it has taken away.
function sum(t, i, say) {
  const F = new Fig(154, 186).soft(), cx = 68, gy = 178, s = sin(t), GN = mat('slate', 2, 4, 5, 7, 8), GD = mat('slate', 4, 5, 6, 8, 8), RD = C.crimsonD, BR = C.gold, PL = mat('bone', 0, 0, 1, 3, 4);
  // It is a clerk in a long gown, and slices of it have been taken away. What is left hangs where it hung before. Cut faces show the night.
  const off = (k) => [sin(t + k * 1.3) * 1.2, cos(t * 1 + k * 0.9) * 1.1 + k * -3.6 + 0], face = (x, y, w, sd) => { const id = F.piece(ell([x, y], w, w * 0.26), NIGHT, { flat: true, line: 'violet3', cast: 0 }); stars(F, id, sd, Math.round(w * 1.2), [x - w, y - w * 0.3, x + w, y + w * 0.3], i); };
  for (let q = 0; q < 12; q++) { const v = ((t / 6.283 + q / 12) % 1), x = cx + (hh(q, 2) - 0.5) * 34 + sin(q + t) * 2; F.dot(x, gy - 10 - v * 116, q % 3 ? 'violet3' : 'holy2'); } // what is taken goes up as dust
  const slab = (k, y1, y2, w1, w2, M, o = {}) => { const [dx, dy] = off(k), x = cx + dx + (o.dx || 0), a = y1 + dy, b = y2 + dy, id = F.piece(poly([[x - w1, a], [x + w1, a], [x + w2, b], ...[0.6, 0.2, -0.2, -0.6].map((u) => [x + u * w2, b + (1 - u * u) * w2 * 0.24 + 0]), [x - w2, b]], { r: 0.8 }), M, { bev: 7, tex: pleats(x, a, b, w1, w2, o.n || 5, 0.2) }); face(x, a, w1, 40 + k); return [x, a, b, id]; };
  // the hem, with its train of paper: tally sheets, struck through
  { const [dx, dy] = off(0); for (const [u, r, q] of [[-30, 0.2, 0], [26, -0.12, 1], [-16, 0.04, 2], [38, 0.3, 3]]) { const x = cx + u, y = gy - 3 + (q % 2) * 2; F.piece(poly([[x - 9, y - 2 - r * 6], [x + 8, y - 3 + r * 6], [x + 10, y + 1 + r * 5], [x - 7, y + 2.4 - r * 6]]), PL, { bev: 1.2 }); for (let j = 0; j < 4; j++) F.line([[x - 5 + j * 3, y - 1.6], [x - 4 + j * 3, y + 0.8]], 'ink1'); F.line([[x - 7, y + 0.6], [x + 7, y - 1.2]], 'crimson2'); } void dx; void dy; }
  { const [x, a, b, id] = slab(0, gy - 26, gy - 3, 17, 23, GN, { n: 7 }); F.line([[x - 21.6, b - 3], [x - 12, b], [x, b + 1.4], [x + 12, b], [x + 21.6, b - 3]], 'gold2', id); for (let q = -3; q <= 3; q++) F.line([[x + q * 5, a + 12], [x + q * 5.3, a + 16]], q === 3 ? 'crimson1' : 'gold3', id); F.line([[x - 17, a + 15], [x + 13, a + 12.6]], 'crimson1', id); }
  { const [x, a, b, id] = slab(1, gy - 52, gy - 31, 13.6, 16.4, GN, { n: 6 }); F.piece(poly([[x - 1, a + 2], [x + 8, a + 2], [x + 9, b + 2], [x - 1, b + 3]]), RD, { on: id, bev: 2 }); for (let q = 0; q < 3; q++) F.dot(x + 3.6, a + 6 + q * 6, 'gold0'); }
  // the far arm: whole down to the wrist, and a pen as long as a sword, wet
  const [sx, sy] = off(3), S0 = [cx + sx, gy - 88 + sy], h1 = [cx + 40, gy - 82 + s * 1.6 + (say ? sin(t * 2) * 3 : 0)], a1 = say ? -0.75 + sin(t * 2) * 0.12 : -0.95;
  { const Q = (u, v = 0) => [h1[0] + cos(a1) * u - sin(a1) * v, h1[1] + sin(a1) * u + cos(a1) * v]; sleeve(F, [S0[0] + 13, S0[1] + 5], h1, { M: GD, lin: RD, trim: BR, r: [6, 5], w: 9, drop: 9, len: [17, 17], gap: 7, under: C.inkD, ur: 2.8 }); F.piece(chain([[...Q(-26), 1.2], [...Q(6), 1.7], [...Q(20), 1.5]]), C.inkD); F.piece(poly([Q(18, -2.6), Q(30, -2), Q(44, 0), Q(30, 2), Q(18, 2.6)]), C.crimson, { bev: 2 }); F.line([Q(22), Q(43)], 'crimson5'); F.piece(chain([[...Q(17, -3), 1.3], [...Q(17, 3), 1.3]]), BR, { cast: 0 }); F.piece(poly([Q(-26, -2), Q(-40, -5), Q(-52, 0), Q(-40, 4), Q(-26, 2)]), PL, { bev: 2 }); F.line([Q(-26), Q(-50)], 'bone5'); hand5(F, h1, a1 + 1.45, PL, { pose: 'grip', k: 1.15, s: -1 }); const d = (t / 6.283 * 2) % 1; F.dot(Q(45)[0], Q(45)[1] + 2 + d * 16, 'crimson1'); F.dot(Q(45)[0], Q(45)[1] + 3 + d * 16, 'crimson3'); }
  { const [x, a, b, id] = slab(2, gy - 71, gy - 58, 12, 12.4, GN, { n: 5 }); F.piece(chain([[x - 12, b - 3, 2], [x + 12, b - 3, 2]]), C.leatherD, { on: id }); F.piece(rect(x + 0.6, b - 5.4, 5, 5, 0.8), BR); F.piece(poly([[x - 1, a + 2], [x + 7, a + 2], [x + 7, b - 5], [x - 1, b - 5]]), RD, { on: id, bev: 2 }); }
  { const [x, a, b, id] = slab(3, gy - 95, gy - 77, 15, 13, GN, { n: 5 }); F.piece(poly([[x - 16, a + 5], [x - 9, a - 5], [x + 9, a - 5], [x + 16, a + 5], [x + 9, a + 10], [x + 1, a + 14], [x - 8, a + 10]], { r: 2 }), GD, { bev: 4 }); F.line([[x - 14, a + 5.4], [x - 7, a + 8.4], [x + 1, a + 12], [x + 8, a + 8.4], [x + 14, a + 5.4]], 'gold2'); F.piece(poly([[x - 7, a - 1], [x - 6, a - 8], [x + 7, a - 8], [x + 8, a - 1], [x + 1, a + 2]], { r: 1 }), GD, { bev: 2.4 }); for (const d of [-1, 1]) F.piece(poly([[x + 0.6 + d * 0.4, a - 5], [x + 0.6 + d * 5, a - 4.4], [x + 0.6 + d * 5.4, a + 9], [x + 0.6 + d * 1, a + 8]], { r: 0.6 }), PL, { bev: 1.6 }); F.piece(ell([x + 0.6, a - 5], 2, 2), BR, { cast: 0 }); void b; void id; }
  // the near arm has lost its elbow: a sleeve, a gap, a hand that still counts
  { const o = [S0[0] - 14, S0[1] + 6], e = [cx - 27 + sx, gy - 64 + sy], id = F.piece(poly([[o[0] - 5.4, o[1] - 2], [o[0] + 4, o[1] - 5], [o[0] + 5, o[1] + 4], [e[0] + 6, e[1] - 1], [e[0] - 6, e[1] - 5]], { r: 2 }), GN, { bev: 4 }); F.fold([[o[0], o[1]], [e[0] + 1, e[1] - 3]], 1, id); const c0 = [e[0], e[1] - 2.6], v = F.piece(ell(c0, 6.4, 2.6, 0.32), NIGHT, { flat: true, line: 'violet3', cast: 0 }); stars(F, v, 77, 6, [c0[0] - 6, c0[1] - 3, c0[0] + 6, c0[1] + 3], i);
    const h = [cx - 17, gy - 45 + cos(t) * 1.4], m = [h[0] - 9, h[1] - 4]; F.piece(ell([m[0] - 4, m[1] - 2], 3, 5.4, 0.4), NIGHT, { flat: true, line: 'violet3', cast: 0 }); F.piece(poly([[m[0] - 4, m[1] - 7.4], [m[0] + 3, m[1] - 5], [m[0] + 1, m[1] + 6], [m[0] - 5.4, m[1] + 3.6]], { r: 1 }), RD, { bev: 2.4 }); F.piece(chain([[m[0] + 3, m[1] - 4.6, 1], [m[0] + 1, m[1] + 5.6, 1]]), BR, { cast: 0 }); hand5(F, h, 0.36, PL, { pose: say ? 'point' : 'open', k: 1.15, s: 1, wag: t / 6.283 });
    const B = sag([h[0] + 2, h[1] + 4], [h[0] + 13, h[1] + 7], 11, 9); thread(F, B, 'crimson3'); B.forEach(([x, y], q) => { if (q && q < 9 && q !== 4 && q !== 5) F.piece(ell([x, y], 1.8, 1.8), q % 3 ? C.bone : C.gold, { cast: 0, bev: 1.4 }); }); } // a string of beads, two of them missing
  // the head: a counting frame, its beads never at rest
  { const [dx, dy] = off(4), x = cx + 2 + dx, y = gy - 122 + dy, WD = C.woodD; F.piece(chain([[x, y + 14, 1.7], [x - 1, y + 21, 2]]), C.ironD); const id = F.piece(rect(x - 17, y - 16, 34, 30, 1), tone('ink', 'ink3', 'ink2', 'ink2', 'ink1', 'ink0'), { flat: true }); void id;
    const rods = 5; for (let q = 0; q < rods; q++) { const X = x - 12 + q * 6; F.line([[X, y - 14], [X, y + 12]], 'iron4'); const n = 4 - (q === 2 ? 1 : q === 4 ? 2 : 0), up = Math.round((0.5 + 0.5 * sin(t * (say ? 2 : 1) + q * 2.1)) * n); for (let j = 0; j < n; j++) { const Y = j < up ? y - 11 + j * 4 : y + 10 - (n - 1 - j) * 4; F.piece(ell([X, Y], 2.5, 1.8), [C.crimson, C.bone, C.gold, C.crimson, C.bone][q], { bev: 1.6, cast: 0 }); } }
    for (const [x0, y0, w, h] of [[-19, -19, 38, 4.4], [-19, 13, 38, 4.4]]) F.piece(rect(x + x0, y + y0, w, h, 1), WD, { bev: 2 }); for (const u of [-18, 18]) F.piece(rect(x + u - 2.2, y - 21, 4.4, 40, 1), WD, { bev: 2 }); for (const u of [-18, 18]) for (const v of [-19, 17]) { F.piece(ell([x + u, y + v], 2.8, 2.8), BR, { bev: 2, cast: 0 }); } F.piece(poly([[x - 7, y - 20], [x, y - 29], [x + 7, y - 20]], { r: 0.6 }), WD, { bev: 2 }); F.piece(ell([x, y - 30], 2, 2), BR, { cast: 0 }); }
  return F.frame(cx, gy);
}

// ---------------------------------------------------------------- nobody ---
// A hole in the shape of a woman in a long gown, one arm held out. In the hand a second hole, in the shape of a lantern.
function nobody(t, i, say) {
  const F = new Fig(112, 116).soft(), cx = 48, gy = 108, s = sin(t), c = cos(t), b = Math.round(s * 0.8), sh = 48 + b, hy = 31 + b, wa = 66 + b, h = [cx + 25, sh + (say ? 5 : 12) + s], WL = mat('shroud', 0, 1, 2, 4, 5), WD = mat('shroud', 1, 2, 4, 5, 6), RM = 'cloth1';
  // the hole: her, cut out of the air, the edge of it still bright
  const gown = poly([[cx - 8, wa - 4], [cx + 8, wa - 4], [cx + 13 - s, wa + 16], [cx + 18 - s * 2, gy - 3], [cx + 9 - s, gy], [cx, gy - 2], [cx - 10 - s, gy], [cx - 21 - s * 2, gy - 3], [cx - 13 - s, wa + 16]], { r: 2 });
  const id = F.piece(join(gown, ell([cx + 2, hy], 7, 8.2), ell([cx - 5.4, hy + 1.6], 3.8, 3.6), chain([[cx + 1, hy + 6, 3.2], [cx, sh, 3.8]]), poly([[cx - 11, sh - 1], [cx + 10, sh - 1], [cx + 8, wa], [cx - 8, wa]], { r: 2.4 })), NIGHT, { flat: true, line: RM, cast: 0 });
  stars(F, id, 41, 92, [cx - 22, 18, cx + 20, gy], i); for (const [x0, x1] of [[-3, -8], [4, 6]]) F.line([[cx + x0, wa + 4], [cx + x1 - s * 1.6, gy - 5]], 'violet5', id); for (let q = 0; q < 5; q++) { const P = [[-9, 86], [3, 92], [9, 80], [-2, 76], [-14, 96]][q]; F.dot(cx + P[0], P[1], 'cloth0', id); } 
  for (const [x, y, a, l] of [[cx - 17, gy - 14, 2.9, 8], [cx + 14, gy - 20, 0.1, 7], [cx - 14, gy - 24, 3.3, 5], [cx + 17, gy - 8, -0.2, 6]]) F.piece(poly([[x, y - 3], [x + cos(a) * l, y + sin(a) * l * 0.7 - 1.6 + c * 0.6], [x + cos(a) * l * 0.6, y + sin(a) * l * 0.5 + 2.4], [x + 0.6, y + 3.6]]), PAPER, { cast: 0, bev: 1.4 }); // where the world is folded back
  // what she left behind and it has put on: her shawl, her cord, her lantern
  const h2 = [cx - 9, wa + 9 + s * 0.6]; F.piece(chain([[cx - 9, sh + 5, 3], [cx - 13, sh + 14, 2.6], [...h2, 2]]), NIGHT, { flat: true, line: RM, cast: 0 }); 
  F.piece(chain([[cx + 8, sh + 4, 3], [cx + 14, sh + 13, 2.6], [...lerp([cx + 14, sh + 13], h, 0.9), 1.9]]), NIGHT, { flat: true, line: RM, cast: 0 }); for (const [u, v] of [[2, 0.6], [2.8, 2.4], [2, 4]]) F.piece(chain([[...h, 1.3], [h[0] + u, h[1] + v, 0.9]]), NIGHT, { flat: true, line: RM, cast: 0 });
  F.piece(chain([[cx - 8, wa - 1, 1.6], [cx + 9, wa - 1, 1.6]]), C.rope); F.piece(chain([[cx + 4, wa, 1.2], [cx + 6 - s, wa + 11, 1.1], [cx + 5 - s * 1.6, wa + 19, 0.9]]), C.rope, { cast: 0 }); F.piece(ell([cx + 5 - s * 1.6, wa + 20], 1.7, 1.9), C.rope, { cast: 0 });
  const S1 = F.piece(poly([[cx - 6, sh - 6], [cx + 6, sh - 6], [cx + 10, sh - 1], [cx + 14, sh + 10], [cx + 9, sh + 13], [cx + 2, sh + 22], [cx - 2, sh + 14], [cx - 9, sh + 24], [cx - 15, sh + 17], [cx - 12, sh]], { r: 2 }), WL, { bev: 5 }); F.fold([[cx - 9, sh - 2], [cx - 11, sh + 14]], 1, S1); F.fold([[cx + 6, sh - 3], [cx + 1, sh + 10]], 2, S1); F.fold([[cx - 4, sh - 3], [cx + 4, sh + 14]], 1, S1); for (const [x, y] of [[-14, 9], [-9, 13], [-5, 12], [6, 13], [11, 9], [-12, 4], [9, 2]]) F.stamp(cx + x, sh + y - 2, ['.l.', 'l.l'], { l: 'crimson2' }, { on: S1 });
  F.piece(poly([[cx - 9, sh - 1], [cx - 6, sh - 8], [cx + 6, sh - 8], [cx + 10, sh - 1], [cx + 1, sh + 5]], { r: 1.6 }), WD, { bev: 3 }); F.piece(ell([cx + 2, sh + 4], 2.2, 2.2), C.gold, { bev: 1.6 }); for (let q = 0; q < 9; q++) { const e = [[-14, 18], [-12, 20], [-10, 22], [-7, 20], [-4, 16], [0, 18], [2, 21], [5, 17], [10, 12]][q]; F.line([[cx + e[0], sh + e[1]], [cx + e[0] + sin(t + q) * 0.9, sh + e[1] + 3.6]], q % 2 ? 'shroud1' : 'shroud3'); }
  // the lantern: her own, iron and horn, and what burns in it is dark
  { const x = h[0] + 2 + s * 0.8, y = h[1] + 4; F.piece(chain([[x - 4, y + 7, 0.9], [x - 3, y + 1, 0.9], [x, y - 1, 0.9], [x + 3, y + 1, 0.9], [x + 4, y + 7, 0.9]]), C.ironD, { cast: 0 }); F.piece(poly([[x - 7, y + 9], [x - 3, y + 5], [x + 3, y + 5], [x + 7, y + 9]]), C.iron, { bev: 1.6 }); const g = F.piece(rect(x - 5.4, y + 9, 10.8, 13), tone('holy', 'holy0', 'holy1', 'holy3', 'holy5', 'holy6'), { flat: true }); F.piece(poly([[x, y + 9.6], [x + 3, y + 15], [x + 1.8, y + 20], [x - 1.8, y + 20], [x - 3, y + 15]], { smooth: true }), NIGHT, { flat: true, on: g, line: 'cloth0' }); for (const u of [-5.4, 0, 5]) if (u) F.line([[x + u, y + 9], [x + u, y + 22]], 'iron6'); F.piece(rect(x - 7, y + 21.4, 14, 3.4, 0.8), C.iron, { bev: 1.6 }); for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283 + t * 0.3; F.dot(x + cos(a) * 12, y + 15 + sin(a) * 11, q % 2 ? 'holy3' : 'violet3'); } }
  return F.frame(cx, gy);
}

// ----------------------------------------------------- what it is built of ---
// One floorboard is wider than a man is tall. Seamless both ways (160 x 96: two boards).
function planks() {
  const A = new Art(160, 96), per = (v, n) => ((v % n) + n) % n;
  for (let y = 0; y < 96; y++) for (let x = 0; x < 160; x++) { const b = Math.floor(y / 48), v = y - b * 48, seam = b ? 104 : 40, g = noise(cos(x / 160 * PI * 2) * 4 + b * 9, v * 0.36 + sin(x / 160 * PI * 2) * 4, 3), g2 = hh(per(Math.floor(x / 9 + v * 0.3), 18), v, b + 5); let k = 5.1 + (g - 0.5) * 2 + (g2 > 0.86 ? 0.8 : g2 < 0.08 ? -0.6 : 0); if (v === 0) k -= 1.4; else if (v === 1) k -= 0.6; if (v > 45) k = 8; else if (v > 43) k += 1; const d = per(x - seam, 160); if (d === 0) k = 8; else if (d === 1) k -= 0.8; A.set(x, y, 'shroud', k); }
  for (const [x, y] of [[32, 10], [32, 36], [49, 10], [49, 36], [96, 58], [96, 84], [113, 58], [113, 84]]) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const r = Math.hypot(u, v); if (r > 3.4) continue; A.set(x + u, y + v, r > 2.6 ? 'ink' : 'iron', r > 2.6 ? 1 : 5 + (u + v) * 0.4); }
  for (const [kx, ky, r] of [[74, 26, 7], [140, 70, 6]]) for (let v = -9; v <= 9; v++) for (let u = -14; u <= 14; u++) { const d = Math.hypot(u / 1.9, v) / r; if (d < 1) A.set(kx + u, ky + v, 'shroud', 7.4 - (Math.floor(d * 5) % 2) * 1.4); }
  return A.frame();
}
// The board's cut end over the drop: thick as a wall, splinters, and the dark under it.
function edge() { const A = new Art(160, 42); for (let y = 0; y < 42; y++) for (let x = 0; x < 160; x++) { const l = 30 + Math.floor(hh(x >> 2, 3) * 9); if (y > l) continue; const g = noise(x * 0.5, y * 0.12, 8); let k = 5.8 + (g - 0.5) * 2 + y * 0.06; if (y === 0) k = 3.4; else if (y < 3) k = 4.6; if (x % 80 === 39) k = 8; A.set(x, y, 'shroud', k); } return A.frame(); }
// A joist far off in the dark, lit along one lip.
function joist() { const A = new Art(256, 46); for (let y = 0; y < 46; y++) for (let x = 0; x < 256; x++) { const g = noise(cos(x / 256 * PI * 2) * 6, y * 0.3 + sin(x / 256 * PI * 2) * 6, 4); let k = 7 + (g - 0.5) * 1.6; if (y === 0) k = 4.6; else if (y < 3) k = 6; else if (y > 38) k = 8.4; A.set(x, y, 'ink', Math.max(1, 8 - k * 0.8)); if (y < 3) A.set(x, y, 'shroud', y ? 7.4 : 6.2); } return A.frame(); }
// The underside of somebody's coffin, held by the roots that grew round it. 0 plain, 1 with a name on it from the inside, 2 the bottom gone.
function lid(v) { const F = new Fig(54, 124), cx = 27; for (const [a, b, r] of [[-18, -9, 1.6], [15, 10, 2], [-6, -20, 1.2], [6, 21, 1.4]]) F.piece(chain([[cx + a, 1, r * 1.6], [cx + (a + b) / 2 + 3, 22, r * 1.2], [cx + b, 44, r]]), C.brownD, { cast: 0 });
  const M = [mat('wood', 3, 5, 6, 7, 8), mat('shroud', 3, 4, 6, 7, 8), mat('slate', 4, 5, 6, 7, 8)][v % 3], id = F.piece(poly([[cx - 9, 34], [cx + 9, 34], [cx + 18, 56], [cx + 11, 108], [cx - 11, 108], [cx - 18, 56]], { r: 0.8 }), M, { bev: 4, tex: (x) => (Math.floor(x) % 7 === 0 ? 1 : 0) }); for (const y of [46, 74, 100]) F.piece(chain([[cx - (y < 60 ? 15 : 13), y, 1.7], [cx + (y < 60 ? 15 : 13), y, 1.7]]), C.ironD, { on: id });
  if (v === 2) { const h = F.piece(poly([[cx - 8, 58], [cx + 4, 55], [cx + 9, 70], [cx + 6, 92], [cx - 5, 94], [cx - 10, 78]]), NIGHT, { flat: true, line: 'wood3' }); stars(F, h, 3, 16, [cx - 9, 56, cx + 8, 94]); } if (v === 1) for (let k = 0; k < 9; k++) F.line([[cx - 8 + (k % 5) * 4, 80 + (k > 4 ? 9 : 0)], [cx - 8 + (k % 5) * 4, 86 + (k > 4 ? 9 : 0)]], 'sand3', id);
  for (const [a, b, l] of [[-14, -17, 118], [13, 15, 122], [2, -3, 119]]) F.piece(chain([[cx + a, 50, 1.6], [cx + a * 1.3, 84, 1.3], [cx + b, l, 0.6]]), C.brownD, { cast: 0 }); return F.frame(cx, 1); }
const root = (v) => { const F = new Fig(40, 140); let x = 20; const L = [92, 134, 70][v], P = []; for (let y = 0; y <= L; y += 11) { P.push([x, y + 1, Math.max(0.6, (3.4 - v * 0.5) * (1 - y / L))]); x += (hh(y, v, 3) - 0.5) * 9; } for (let k = 2; k < P.length - 2; k += 2) { const s = k % 4 ? 1 : -1; F.piece(chain([[P[k][0], P[k][1], P[k][2] * 0.6], [P[k][0] + s * 7, P[k][1] + 9, 0.9], [P[k][0] + s * 9, P[k][1] + 20, 0.5]]), C.brownD, { shift: 1, cast: 0 }); } F.piece(chain(P), C.brownD); return F.frame(20, 1); };
// What somebody has tried to make homely: 0 a table laid for one, 1 a chair, 2 a stand with one coat, 3 a bed too long, 4 a clock without hands.
// Furniture of the House, as it has fallen through: ours, in its colours (pale wood, night in place of cloth). `up` hangs it from the ceiling.
const HOUSE_OF = { wood: ['stone', 0], brown: ['stone', 1], leather: ['stone', 0], roof: ['stone', 1], crimson: ['violet', 2], ember: ['holy', 1], gold: ['cloth', 1], stone: ['shroud', 0], slate: ['ink', -1] };
const HOUSE_MAP = (() => { const m = new Map(); for (const [a, [b, d]] of Object.entries(HOUSE_OF)) { if (!RAMPS[a]) continue; const u = rampOf(a), v = rampOf(b); for (let k = 0; k < 9; k++) m.set(u[k], v[Math.max(0, Math.min(8, k + d))]); } return m; })();
const housed = (f, up) => { const px = new Int16Array(f.w * f.h); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = f.px[(up ? f.h - 1 - y : y) * f.w + x]; px[y * f.w + x] = HOUSE_MAP.get(c) ?? c; } return { ...f, px, ax: f.ax ?? f.w >> 1, ay: up ? 0 : f.ay ?? f.h - 1 }; };
const ODDS = () => { const h = home.home; return [h.table()[1], h.chair()[0], h.bed()[0], h.cupboard()[1], h.mirror()[0], h.cradle()[0], h.robe()[0], h.coats()[0], h.bench()[0]]; };
// Round 274: Osanne's chair: the red shawl she left over its back and a leg mended with thread, so that nobody takes it for one of the House's own;
// and the lamp that is set on it (eight frames burning, one nearly out).
const laid = (f, g) => { const px = f.px.slice(); for (let i = 0; i < px.length; i++) if (g.px[i] >= 0) px[i] = g.px[i]; return { ...f, px }; };
function herchair() {
  const f = housed(home.home.chair()[0]), F = new Fig(f.w, f.h), c = f.w / 2, red = mat('crimson', 1, 2, 4, 5, 6);
  const id = F.piece(poly([[c - 12, 5], [c + 12, 4], [c + 13, 9], [c + 12.4, 17], [c + 7, 15], [c + 1, 18.4], [c - 6, 15.4], [c - 12.6, 19], [c - 13, 9]], { r: 1 }), red, { bev: 2 }); for (const x of [-8, -2, 4, 9]) F.fold([[c + x, 6], [c + x - 0.6, 15]], 1, id); F.line([[c - 12, 16], [c - 6, 13], [c + 1, 15.6], [c + 7, 12.6], [c + 12, 14.4]], 'gold2', id); for (const x of [-12, -9, 0, 3, 11]) F.dot(c + x, 20, 'crimson4');
  for (let k = 0; k < 4; k++) F.line([[c - 12.4, 36 + k * 2], [c - 8.6, 35 + k * 2]], 'crimson2');
  return laid(f, F.frame(f.ax, f.ay));
}
function herlamp(t, low) {
  const F = new Fig(26, 52), x = 13, y = 26, s = sin(t * 2) * 0.5, h = low ? 3 : 7.4 + sin(t) * 0.9; F.piece(chain([[x - 4, y - 15, 0.8], [x, y - 19, 0.9], [x + 4, y - 15, 0.8]]), C.goldD, { cast: 0 });
  F.piece(poly([[x - 5.4, y - 13], [x + 5.4, y - 13], [x + 6, y], [x - 6, y]], { r: 1 }), low ? tone('ink', 'ember4', 'ember5', 'ink1', 'ink0', 'ink0') : tone('gold', 'gold1', 'gold2', 'ember2', 'ember3', 'ember4'), { flat: false, bev: 2, line: 'ink0' });
  F.piece(poly([[x, y - 2 - h], [x + 2.2 + s, y - 2 - h * 0.4], [x + 1.8, y - 1.6], [x - 1.8, y - 1.6], [x - 2.2 + s, y - 2 - h * 0.4]], { smooth: 3 }), low ? tone('ember', 'ember1', 'ember2', 'ember2', 'ember3', 'ember4') : tone('gold', 'cloth0', 'cloth0', 'gold0', 'gold0', 'gold1'), { bev: 1.2, cast: 0, line: false });
  F.piece(poly([[x - 7, y - 12], [x - 4, y - 16], [x + 4, y - 16], [x + 7, y - 12]], { r: 1 }), C.gold, { bev: 1.6 }); F.piece(chain([[x - 6.4, y + 0.6, 1.5], [x + 6.4, y + 0.6, 1.5]]), C.gold, { bev: 1.2 }); for (const d of [-1, 1]) F.piece(chain([[x + d * 5.4, y - 12, 0.7], [x + d * 6, y, 0.7]]), C.goldD, { cast: 0 });
  return F.frame(13, 41);
}

// ------------------------------------------------- behind whoever has both ---
const HANG = {
  // The Saint: an open book, black pages; a red thread for a ribbon.
  saint: (F, t) => { const s = sin(t) * 1.4; for (const d of [-1, 1]) { F.piece(poly([[24, 16], [24 + d * 17, 11 + s * d * 0.5], [24 + d * 18, 30 + s * d * 0.5], [24, 35]]), C.crimsonD, { bev: 1 }); const id = F.piece(poly([[24, 15], [24 + d * 8, 11], [24 + d * 15, 11.6 + s * d * 0.5], [24 + d * 15.6, 28 + s * d * 0.5], [24 + d * 8, 28], [24, 32]]), NIGHT, { flat: true, line: 'gold2' }); for (let k = 0; k < 4; k++) F.line([[24 + d * 4, 17 + k * 3.4], [24 + d * (8 + ((k * 5) % 6)), 16 + k * 3.4]], k % 2 ? 'gold1' : 'cloth1', id); } thread(F, [[24, 34], [25 + s, 39], [23 - s, 44]]); },
  // The Vesper: two blades crossed that are one blade and its lack.
  mendicant: (F, t) => { const a = 0.75 + sin(t) * 0.08; for (const [d, M] of [[1, mat('cloth', 0, 0, 1, 3, 4)], [-1, null]]) { const P = (u, v) => [24 + d * cos(a) * u - d * sin(a) * v, 24 - sin(a) * u - cos(a) * v], q = poly([P(-4, -2.6), P(14, -2.8), P(21, 0), P(14, 2.8), P(-4, 2.6)]), id = F.piece(q, M || NIGHT, M ? { bev: 2 } : { flat: true, line: 'cloth0' }); if (!M) stars(F, id, 6, 14, [4, 6, 44, 34], t); F.piece(chain([[...P(-5, -5), 1.4], [...P(-5, 5), 1.4]]), C.gold); F.piece(chain([[...P(-6, 0), 1.5], [...P(-14, 0), 1.3]]), C.crimsonD); } },
  // The Anchoress: a glass whose sand falls up and down at once.
  anchoress: (F, t) => { for (const y of [8, 40]) F.piece(chain([[15, y, 2], [33, y, 2]]), C.gold); for (const [a, b] of [[10, 22], [38, 26]]) F.piece(poly([[16, a], [32, a], [26, b], [22, b]]), mat('violet', 0, 1, 2, 4, 5), { bev: 2 }); F.piece(poly([[18, 12], [30, 12], [26, 18], [22, 18]]), NIGHT, { flat: true, line: false }); F.piece(poly([[18, 36], [30, 36], [26, 30], [22, 30]]), lit('gold'), { flat: true, line: false }); for (let k = 0; k < 5; k++) { const q = (k / 5 + t / 6.283) % 1; F.dot(24, 17 + q * 15, 'gold0'); F.dot(24 + (k % 2 ? 1 : -1), 32 - q * 15, 'cloth0'); } for (const x of [13, 35]) F.piece(chain([[x, 9, 1], [x, 39, 1]]), C.goldD, { cast: 0 }); },
  // The Bloodsmith: a pair of scales, both pans full of the same thing.
  smith: (F, t) => { const a = sin(t) * 0.16; F.piece(chain([[24, 8, 1.6], [24, 40, 2]]), C.ironD); F.piece(chain([[17, 41, 1.8], [31, 41, 1.8]]), C.ironD); F.piece(chain([[24 - cos(a) * 18, 12 - sin(a) * 18, 1.3], [24, 11, 1.9], [24 + cos(a) * 18, 12 + sin(a) * 18, 1.3]]), C.iron); for (const d of [-1, 1]) { const x = 24 + d * cos(a) * 18, y = 12 + d * sin(a) * 18; thread(F, [[x, y], [x - 6, y + 13]], 'iron3'); thread(F, [[x, y], [x + 6, y + 13]], 'iron3'); F.piece(poly([[x - 7, y + 13], [x + 7, y + 13], [x + 4, y + 18], [x - 4, y + 18]]), C.iron, { bev: 1.6 }); F.piece(ell([x, y + 13], 5.4, 2), mat('blood', 0, 1, 2, 4, 5), { cast: 0 }); } },
  // The Ossuarist: a small window in no wall, with a different night in it.
  sling: (F, t) => { F.piece(poly([[11, 42], [11, 18], [15, 10], [24, 5], [33, 10], [37, 18], [37, 42]], { r: 1 }), C.bone, { bev: 3 }); const id = F.piece(poly([[15, 38], [15, 19], [18, 13], [24, 9], [30, 13], [33, 19], [33, 38]]), NIGHT, { flat: true, line: 'bone4' }); stars(F, id, 8, 24, [15, 9, 33, 38], t); F.piece(chain([[24, 9, 1], [24, 38, 1]]), C.bone, { cast: 0 }); F.piece(chain([[15, 25, 1], [33, 25, 1]]), C.bone, { cast: 0 }); F.piece(chain([[8, 42, 2], [40, 42, 2]]), C.boneD); },
};
const hang = Object.fromEntries(Object.entries(HANG).map(([k, fn]) => [`hang_${k}`, eight((t) => { const F = new Fig(48, 48); fn(F, t); return F.frame(24, 24); })]));

const U = (n, o, k = 1) => () => Array.from({ length: n }, (_, i) => usher(i * k, -1, o));
export default {
  joist: { usher_idle: U(8, {}, 0.5), usher_say: U(8, { say: true }, 0.5), usher_bow: U(4, { bow: true }, 1), hands_idle: eight((t, i) => hands(t, i)), hands_say: eight((t, i) => hands(t, i, true)), sum_idle: eight((t, i) => sum(t, i)), sum_say: eight((t, i) => sum(t, i, true)), nobody_idle: eight((t, i) => nobody(t, i)), nobody_say: eight((t, i) => nobody(t, i, true)),
    planks: () => [planks()], edge: () => [edge()], joist: () => [joist()], lid: () => [0, 1, 2].map(lid), root: () => [0, 1, 2].map(root), ...STEPS, ...ROOM, herchair: () => [herchair()], herlamp: () => [...Array.from({ length: 8 }, (_, i) => herlamp(i * PI / 4)), herlamp(0, true)], odd: () => ODDS().map((f) => housed(f)), oddup: () => ODDS().map((f) => housed(f, true)) },
  last: hang,
};
