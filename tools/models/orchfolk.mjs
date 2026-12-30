// Round 236: who is in the Red Orchard. The dead who pick (`picker`), what falls and is left to rot (`windfall`), wasps
// with leaves for wings (`redwasp`); the Beekeeper and the Tied One; the two Wardens: the Pruner, who cuts, and the First
// Tree, which was a Saint once. Heads: a straw hat over the dark, a veil of net, twigs out of a hood, a sack, bark. No faces.
import { Fig, chain, ell, poly, rect, join, ring, mat, bands, pleats, C, leg, arm, hand, robe, cape, joint, gait, haft, links, sag, stage, torso, hood, eyes, face, sin, cos, PI, lerp } from './kit.mjs';
import { HALF, reactions, rear, PV, blow } from './base.mjs';
import { worn, rent, crack, bite, since, wardenSheets } from './worn.mjs';
import { hash as hh } from './build.mjs';

const BARK = mat('shroud', 1, 3, 5, 6, 8), BARKD = mat('shroud', 3, 5, 6, 7, 8), LEAF = mat('crimson', 2, 3, 4, 6, 7), LEAFD = mat('crimson', 4, 5, 6, 7, 8), STRAW = mat('sand', 1, 2, 4, 6, 7), STRAWD = mat('sand', 3, 4, 6, 7, 8), SMOCK = mat('bone', 2, 3, 5, 6, 7), VOID = mat('ink', 2, 1, 1, 0, 0), ROOTM = mat('shroud', 2, 4, 6, 7, 8), WAXC = mat('gold', 3, 5, 6, 7, 8), ROBE = mat('blood', 3, 4, 5, 7, 8), ROBED = mat('blood', 4, 5, 6, 7, 8);
// A mass of leaves over a dark ground: L [x, y, r]. Lit at the upper left. sw sways the whole of it.
function leafy(F, L, seed, o = {}) {
  const xs = L.map((q) => q[0]), ys = L.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(8, Math.max(...xs) - x0), H = Math.max(8, Math.max(...ys) - y0);
  const id = F.piece(join(...L.map(([x, y, r]) => ell([x, y], r, r * 0.86))), LEAFD, { shift: o.shift || 0, bev: 3 });
  L.forEach(([x, y, r], k) => { const n = Math.max(3, Math.round(r * (o.n ?? 1.3))); for (let i = 0; i < n; i++) { const a = hh(k, i, seed) * PI * 2, d = Math.sqrt(hh(k, i, seed + 1)) * r * 0.98, X = x + cos(a) * d, Y = y + sin(a) * d * 0.86, z = 1.5 + hh(k, i, seed + 2) * 1.1, lit = (X - x0) / W * 0.7 + (Y - y0) / H * 1.2 + (hh(k, i, seed + 3) - 0.5) * 0.5; F.piece(poly([[X - z * 1.5, Y], [X - z * 0.2, Y - z], [X + z * 1.5, Y - z * 0.2], [X + z * 0.3, Y + z]]), LEAF, { line: hh(k, i, seed + 4) > 0.6 ? 'crimson7' : false, cast: 0, bev: 1.4, shift: (o.shift || 0) + (lit < 0.6 ? 0 : lit < 1.1 ? 1 : 2) }); } });
  return id;
}
// A branch through points [x, y, r], with twigs [at (0 to 1), angle, length] off it.
function branch(F, pts, twigs = [], M = BARK, o = {}) { const P = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return lerp(pts[i], pts[i + 1], f - i); }; for (const [u, a, l, r = 0.9] of twigs) { const p = P(u); F.piece(chain([[p[0], p[1], r + 0.3], [p[0] + cos(a) * l * 0.55, p[1] + sin(a) * l * 0.55 - 0.6, r], [p[0] + cos(a) * l, p[1] + sin(a) * l, 0.5]]), M, { shift: o.shift || 0 }); } return F.piece(chain(pts), M, { shift: o.shift || 0 }); }
const fruit = (F, x, y, r = 2.4) => { F.piece(ell([x, y], r, r * 0.94), mat('ember', 2, 3, 4, 6, 7), { bev: r }); F.dot(x, y - r - 1, 'shroud6'); };
const bee = (F, x, y, i = 0) => { F.dot(x, y, 'gold2'); F.dot(x + 1, y, 'ink1'); F.dot(x + (i % 2 ? 1 : 0), y - 1, 'cloth2'); };
const f01 = (atk) => [atk === 0, atk === 1];

// ================================================================ picker ===
// A picker: a smock stiff with juice, a broad straw hat pulled down, a basket on its back, one leg gone to root, and the
// long hook it pulls the branches down with.
function picker(t = 0, atk = -1) {
  const F = new Fig(100, 84), cx = 46, gy = 78, G = gait(t, atk, 4.8, 2.2, 5), y = G.B, X = G.lean, s = G.s, bx = cx + X + 1, sh = 42 + y, hip = 59 + y, [w, k] = f01(atk);
  const h1 = PV(w, k, [bx + 8, sh - 10], [bx + 20, sh + 9], [bx + 13, sh + 9 + s]), a = PV(w, k, -2.2, 0.62, -1.18), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  // the basket
  { const c = [bx - 13, sh + 5], b = F.piece(poly([[c[0] - 8, c[1] - 9], [c[0] + 8, c[1] - 9], [c[0] + 7, c[1] + 9], [c[0] - 5, c[1] + 10]]), STRAWD, { bev: 5, tex: (u, v) => ((Math.floor(u / 2) + Math.floor(v / 2)) % 2 ? 1 : 0) }); F.piece(chain([[c[0] - 8.4, c[1] - 9, 1.4], [c[0] + 8.4, c[1] - 9, 1.4]]), STRAW, { tex: bands(2, 0.8) }); void b; for (const [p, q] of [[-5, -11.4], [0, -12.6], [5, -11.4], [2.6, -10.6]]) fruit(F, c[0] + p, c[1] + q, 2.3); }
  const hook = () => { haft(F, h1, a, -15, 26, BARK, 1.1); F.piece(chain([[...P(25), 1.3], [...P(31), 1.3], [...P(34, 3), 1.3], [...P(32, 7), 1.2], [...P(27, 7), 0.7]]), C.iron); F.piece(chain([[...P(22, -1.6), 1], [...P(22, 1.6), 1]]), C.rope); };
  arm(F, [bx + 6, sh + 2], h1, { sleeve: SMOCK, fore: ROOTM, r: [3, 2.4, 1.7], shift: 1, side: PV(w, k, 1, -1, 1) }); if (w) hook();
  leg(F, [cx + 3, hip], [cx + 3 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.brownD, shin: C.brownD, boot: C.leatherD, r: [3.4, 2.8, 2.2], shift: 1 });
  // the near leg: a root, split at the foot
  { const an = [cx - 3 + G.b.x, gy - 1.6 - G.b.up], kn = joint([cx - 3, hip], an, 10, 10, -1); for (const [p, q] of [[-6, 1], [6, 1.4], [2, 1.8]]) F.piece(chain([[an[0], an[1] - 3, 1.6], [an[0] + p * 0.6, an[1], 1.2], [an[0] + p, an[1] + q, 0.7]]), BARK); branch(F, [[cx - 3, hip, 3.2], [...kn, 2.8], [...an, 1.8]], [[0.55, 2.7, 6]]); }
  const R = robe(F, cx, hip - 6, hip + 8, 7.4, 9.6, SMOCK, { jag: 2.4, n: 6, sway: -s }); F.line([[cx - 6 - s, hip + 5], [cx - 4 - s, hip + 1]], 'blood4', R); F.line([[cx + 2 - s, hip + 6], [cx + 3 - s, hip]], 'blood3', R); F.line([[cx + 3 - s, hip + 6], [cx + 4 - s, hip + 2]], 'blood4', R);
  const T = torso(F, bx, sh, cx, hip - 3, 9.4, 7, SMOCK, { bev: 5 }); F.fold([[bx - 4, sh + 2], [bx - 5, sh + 12]], 1, T); F.piece(chain([[bx - 8, sh - 1, 1.4], [bx + 1, sh + 6, 1.4], [cx + 6, hip - 5, 1.4]]), C.leather); F.piece(chain([[cx - 7.6, hip - 4, 1.4], [cx + 7.4, hip - 4, 1.4]]), C.rope); F.line([[bx + 4, sh + 3], [bx + 5, sh + 9]], 'blood3', T); F.line([[bx - 5, sh + 8], [bx - 4, sh + 13]], 'blood4', T); F.piece(poly([[cx + 1, hip - 3], [cx + 6, hip - 3], [cx + 7, hip + 3], [cx + 1, hip + 3]]), C.leatherD); fruit(F, cx + 4, hip - 4, 1.8);
  // the head: the hat's brim over the dark
  const hx = bx + 4 + PV(w, k, -1, 2, 0), hy = sh - 7 + PV(w, k, -1, 2, 0); F.piece(poly([[hx - 6, hy + 7], [hx - 6, hy - 1], [hx + 5, hy - 1], [hx + 6, hy + 4], [hx + 2, hy + 8]], { smooth: true }), C.brownD); const D = F.piece(poly([[hx - 3, hy + 5], [hx - 3, hy - 1], [hx + 5.4, hy - 1], [hx + 5.4, hy + 3], [hx + 2, hy + 6]], { r: 0.6 }), VOID, { flat: true, line: false }); eyes(F, hx + 2, hy + 3, { eye: 'ember0', glow: 'ember2', shape: 'halves', on: D, flare: k });
  F.piece(ell([hx, hy - 2], 13.6, 3.7, 0.1 + PV(w, k, -0.12, 0.12, 0)), STRAW, { bev: 2.4, tex: (u, v) => ((Math.floor(u) * 3 + Math.floor(v) * 2) % 7 === 0 ? 1 : 0) }); const HT = F.piece(poly([[hx - 6.4, hy - 2.6], [hx - 4.6, hy - 9.6], [hx + 1, hy - 11.4], [hx + 5.4, hy - 8.6], [hx + 6.4, hy - 2]], { smooth: true }), STRAW, { bev: 4, tex: bands(3, 0.1) }); F.piece(chain([[hx - 6, hy - 3.8, 1.1], [hx + 6, hy - 3.2, 1.1]]), ROBE, { on: HT }); F.piece(poly([[hx - 4, hy - 9], [hx - 9, hy - 14], [hx - 2, hy - 12]]), LEAF); F.piece(chain([[hx - 11, hy - 1.4, 0.7], [hx - 13, hy + 2, 0.6]]), STRAW, { cast: 0 });
  if (!w) hook(); hand(F, h1, ROOTM, 'fist', a, { shift: 1 });
  const h2 = PV(w, k, P(-10), P(-10), [bx - 6 - s, sh + 17]); arm(F, [bx - 6, sh + 3], h2, { sleeve: SMOCK, fore: ROOTM, r: [3.4, 2.7, 1.9], hand: ROOTM, kind: PV(w, k, 'fist', 'fist', 'claw'), side: PV(w, k, -1, 1, 1), cuff: C.brown });
  return F.frame(cx, gy);
}

// ============================================================== windfall ===
// A windfall: a fruit as big as a calf that lay too long. Its skin has gone soft and split, and what is in it has grown legs.
function windfall(t = 0, atk = -1) {
  const F = new Fig(76, 56), cx = 38, gy = 50, [w, k] = f01(atk), s = PV(w, k, 0, 0, sin(t * PI / 2)), q = PV(w, k, 0, 0, cos(t * PI / 2)), X = PV(w, k, -4, 7, 0), y = PV(w, k, 2, -3, Math.round(Math.abs(s) * 1.4)), bx = cx + X, by = 33 - y;
  const L = (r, f, sf) => { const mid = [(r[0] + f[0]) / 2 + (f[0] > r[0] ? 3 : -3), Math.min(r[1], f[1]) - 7]; branch(F, [[...r, 2], [...mid, 1.6], [...f, 0.8]], [[0.5, f[0] > r[0] ? -0.9 : -2.2, 4, 0.6]], sf ? BARKD : BARK, {}); };
  for (const [a, b, o] of [[-10, -20, 1], [9, 19, -1], [2, 6, 0.4]]) L([bx + a, by + 4], [cx + b + X * 0.4 + q * 4 * o, gy - 1 - Math.max(0, s * o) * 3], 1);
  const SK = mat('roof', 0, 1, 3, 5, 7), B = F.piece(poly([[bx - 15, by + 2], [bx - 13, by - 9], [bx - 5, by - 14], [bx + 2, by - 11], [bx + 8, by - 14], [bx + 15, by - 7], [bx + 16, by + 3], [bx + 10, by + 11], [bx, by + 13], [bx - 10, by + 11]], { smooth: true }), SK, { bev: 9 });
  F.piece(poly([[bx - 14, by + 1], [bx - 9, by + 3], [bx - 4, by + 7], [bx - 3, by + 13], [bx - 10, by + 11]], { smooth: true }), mat('moss', 2, 4, 6, 7, 8), { on: B, line: 'roof7' }); for (const [p, r] of [[-11, 5], [-8, 8], [-6, 11], [-12, 8]]) F.dot(bx + p, by + r, 'cloth4');
  // the split, long and ragged from the stalk down, lit from inside
  const SP = F.piece(poly([[bx + 1, by - 11], [bx + 4, by - 6], [bx + 3, by - 2], [bx + 8 + PV(w, k, 1, 3, 0), by + 2], [bx + 6, by + 8], [bx + 3, by + 11], [bx + 2, by + 5], [bx - 1, by + 1], [bx + 1, by - 4]]), mat('ink', 1, 1, 0, 0, 0), { flat: true, line: 'roof7', on: B }); F.line([[bx + 2, by - 7], [bx + 2, by - 3], [bx + 4, by + 1], [bx + 4, by + 7]], k ? 'ember0' : 'ember2', SP); F.line([[bx + 5, by + 2], [bx + 5, by + 6]], k ? 'ember1' : 'ember3', SP);
  F.fold([[bx - 8, by - 11], [bx - 11, by - 3], [bx - 9, by + 4]], 1, B); F.piece(chain([[bx + 2, by - 11, 1.6], [bx + 1 - s, by - 17, 1.3], [bx + 4 - s, by - 20, 1.1]]), BARK); F.piece(poly([[bx + 1 - s, by - 16], [bx - 7 - s, by - 20], [bx - 12 - s, by - 15], [bx - 5 - s, by - 13]]), LEAF, { bev: 2 }); F.line([[bx - 1 - s, by - 16], [bx - 9 - s, by - 16]], 'crimson7');
  for (const [a, b, o] of [[-12, -17, -1], [-3, -7, 0.5], [11, 23, 1]]) L([bx + a, by + 8], [cx + b + X * (b > 0 ? 1.1 : 0.4) + q * 4 * o, gy - Math.max(0, s * o) * 3 + (b < 0 ? 1 : 0)], 0);
  return F.frame(cx, gy);
}

// =============================================================== redwasp ===
// A wasp as long as a forearm, its wings two pairs of red leaves.
function redwasp(t = 0, atk = -1) {
  const F = new Fig(66, 60), cx = 33, gy = 54, [w, k] = f01(atk), fl = PV(w, k, 0.4, -0.5, (Math.floor(t * 2) % 2 ? 0.55 : -0.35)), X = PV(w, k, -4, 5, 0), y = PV(w, k, -4, 3, sin(t * PI / 2) * 1.6), bx = cx + X, by = 27 + y, DK = mat('shroud', 2, 4, 6, 7, 8), Y = mat('gold', 0, 1, 3, 5, 7);
  const lw = (r, a, l, sf) => { const n = [-sin(a), cos(a)], e = [r[0] + cos(a) * l, r[1] + sin(a) * l], q = (u, v) => [r[0] + cos(a) * l * u + n[0] * v, r[1] + sin(a) * l * u + n[1] * v], id = F.piece(poly([r, q(0.3, -4.4), q(0.62, -5), e, q(0.66, 3.6), q(0.3, 3.4)], { smooth: true }), LEAF, { shift: sf, bev: 2 }); F.line([r, q(0.5, -0.6), e], 'crimson7', id); for (const u of [0.35, 0.6]) { F.line([q(u, 0), q(u + 0.14, -3.4)], 'crimson7', id); F.line([q(u, 0), q(u + 0.14, 2.8)], 'crimson7', id); } };
  lw([bx + 1, by - 3], -1.9 + fl * 0.7, 20, 1); lw([bx - 2, by - 2], -2.6 + fl * 0.6, 15, 1);
  // abdomen: banded, curled forward to sting
  const T = PV(w, k, [[-4, 1, 3], [-10, 5, 4.6], [-15, 11, 4], [-16, 18, 2.4], [-13, 22, 1]], [[-4, 1, 3], [-7, 9, 4.6], [-2, 15, 4], [6, 16, 2.4], [13, 14, 1]], [[-4, 1, 3], [-11, 4, 4.6], [-17, 9, 4], [-20, 15, 2.4], [-20, 19, 1]]), id = F.piece(chain(T.map(([p, q, r]) => [bx + p, by + q, r])), Y, { bev: 4, tex: (u, v) => { const d = Math.hypot(u - bx, v - by); return d % 6 < 2.8 ? 2 : 0; } }); void id; { const [p, q] = T[4], [p1, q1] = T[3], d = Math.hypot(p - p1, q - q1), u = [(p - p1) / d, (q - q1) / d]; F.piece(chain([[bx + p, by + q, 0.9], [bx + p + u[0] * 5, by + q + u[1] * 5, 0.5]]), C.steel); }
  for (const [p, l] of [[-1, 9], [3, 10], [6, 8]]) F.piece(chain([[bx + p, by + 3, 0.8], [bx + p + 3, by + 6, 0.8], [bx + p + 1 + PV(w, k, 0, 3, 0), by + 3 + l, 0.6]]), DK, { cast: 0 });
  F.piece(ell([bx + 1, by], 5.4, 4.8), DK, { bev: 4, tex: (u, v) => ((Math.floor(u) * 2 + Math.floor(v)) % 5 === 0 ? -1 : 0) });
  // the head: a wedge of horn split by light
  const hx = bx + 8, hy = by + 1 + PV(w, k, -1, 2, 0), H = F.piece(poly([[hx - 4, hy - 4], [hx + 2, hy - 5], [hx + 6, hy], [hx + 3, hy + 6], [hx - 2, hy + 5]], { smooth: true }), DK, { bev: 3 }); F.line([[hx + 1, hy - 3], [hx + 2, hy], [hx + 1, hy + 3]], k ? 'ember0' : 'ember1', H); F.dot(hx + 3, hy + 1, 'ember3', H); for (const d of [0, 1]) F.piece(chain([[hx + d * 2, hy - 4, 0.6], [hx + 4 + d * 3, hy - 9 + d, 0.6], [hx + 9 + d * 2, hy - 8 + d * 2, 0.5]]), DK, { cast: 0 }); F.piece(chain([[hx + 3, hy + 5, 0.8], [hx + 7, hy + 6, 0.7], [hx + 7, hy + 9, 0.5]]), Y, { cast: 0 });
  lw([bx, by - 4], -1.35 + fl, 21, 0); lw([bx - 3, by - 2], -2.95 + fl * 0.8, 16, 0);
  return F.frame(cx, gy);
}

// ============================================================= beekeeper ===
// The Beekeeper: a waxed coat to the ankles, a hat with a net hung from its brim down to the shoulders, a hive on its back,
// a smoker in one hand. What is behind the net is bees.
const RS = stage(136, 116, 108, 58);
function beekeeper(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k } = RS(t, atk, 5, 2.2, 7, 25, 23), CO = mat('pot', 2, 4, 5, 7, 8), COD = mat('pot', 4, 5, 6, 8, 8);
  // the hive on its frame
  { const c = [bx - 18, sh + 14 + s * 0.4]; F.piece(chain([[c[0] - 7, c[1] + 4, 1.4], [c[0] - 8, c[1] - 30, 1.4]]), C.woodD); F.piece(rect(c[0] - 13, c[1] + 1, 25, 4), C.wood); const H = F.piece(poly([[c[0] - 11, c[1] + 1], [c[0] - 12, c[1] - 9], [c[0] - 9, c[1] - 20], [c[0] - 1, c[1] - 26], [c[0] + 7, c[1] - 20], [c[0] + 10, c[1] - 9], [c[0] + 9, c[1] + 1]], { smooth: true }), STRAW, { bev: 7, tex: bands(4, 0.05, 1) }); F.piece(rect(c[0] - 6, c[1] - 3, 5, 4), C.inkD, { on: H }); for (const [p, q] of [[-5, 3], [-6, 6], [-4, 9]]) F.dot(c[0] + p, c[1] + q, 'gold4'); }
  const h1 = PV(w, k, [bx + 13, sh - 9], [bx + 25, sh + 7], [bx + 16, sh + 15 + s]);
  const smoker = () => { const a = PV(w, k, -0.9, 0.1, -0.35), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q]; F.piece(poly([P(-4, 1), P(3, 1), P(3, 9), P(-6, 10 + PV(w, k, 3, -2, 0))]), C.leather, { tex: bands(2.4, 0.1) }); F.piece(poly([P(2, -5), P(13, -5), P(13, 7), P(2, 7)]), C.iron, { bev: 5 }); F.piece(poly([P(12, -5), P(20, -2), P(20, 2), P(12, 7)]), C.ironD); for (const q of [-3, 1, 5]) { const p = P(6, q); F.dot(p[0], p[1], 'ember1'); F.dot(p[0] + 1, p[1], 'ember2'); } for (const [l, q, r] of k ? [[25, 0, 3.4], [31, -3, 4], [37, 1, 3]] : [[23, -3, 2], [25, -8, 2.6], [23, -14, 1.8]]) { const p = P(l, q - (k ? 0 : s)); F.piece(ell(p, r), mat('cloth', 5, 6, 7, 8, 8), { line: false, cast: 0, bev: 2 }); } };
  arm(F, [bx + 9, sh + 3], h1, { sleeve: CO, fore: CO, r: [4.2, 3.6, 2.8], shift: 1, cuff: C.rope, side: 1 }); smoker(); hand(F, h1, C.leather, 'fist', 0, { k: 1.3, shift: 1 });
  const lg = (hx, d, sf) => leg(F, [cx + hx, hip], [cx + hx + d.x, gy - 2.8 - d.up], { thigh: C.brownD, shin: C.brownD, boot: C.leatherD, cuff: C.rope, r: [4.4, 3.6, 2.9], shift: sf, toe: 6, len: [12, 11.6] }); lg(4, G.f, 1); lg(-4, G.b, 0);
  const R = robe(F, cx, hip - 8, hip + 17, 10, 14.6, CO, { n: 7, jag: 2, sway: -s * 1.4 - X * 0.3 }); F.line([[cx + 3, hip - 6], [cx + 4 - s, hip + 14]], 'pot8', R); for (const [p, q] of [[-9, 8], [-5, 12], [8, 10], [11, 6]]) { F.dot(cx + p - s, hip + q, 'gold4', R); F.dot(cx + p + 1 - s, hip + q, 'gold6', R); }
  const T = torso(F, bx, sh, cx, hip - 5, 13, 10, CO, { bev: 7 }); F.fold([[bx - 7, sh + 2], [bx - 9, sh + 15]], 1, T); F.line([[bx + 2, sh + 2], [cx + 3, hip - 6]], 'pot8', T); for (const q of [6, 12]) F.dot(bx + 4, sh + q, 'gold2', T); F.piece(chain([[cx - 11, hip - 7, 1.8], [cx + 11, hip - 7, 1.8]]), C.leather); F.piece(rect(cx + 1, hip - 9.4, 5, 5), C.goldD); F.piece(chain([[bx - 11, sh, 1.6], [bx + 1, sh + 8, 1.6], [bx + 3, sh + 9, 1.4]]), C.leatherD);
  // comb hung on the belt, dripping
  { const p = [cx - 9, hip - 4], id = F.piece(poly([[p[0] - 3, p[1]], [p[0] + 5, p[1] - 0.6], [p[0] + 5, p[1] + 7], [p[0] + 1, p[1] + 10], [p[0] - 4, p[1] + 7]]), WAXC); for (const [a, b] of [[-1, 2], [2, 3], [0, 5], [3, 6]]) F.dot(p[0] + a, p[1] + b, 'gold1', id); F.piece(chain([[p[0] + 1, p[1] + 10, 0.8], [p[0] + 1 - s * 0.4, p[1] + 14, 0.9]]), C.gold, { cast: 0 }); }
  // the head: hat, net, and the dark with bees in it
  const hx = bx + 3 + PV(w, k, -1, 3, 0), hy = sh - 9 + PV(w, k, -1, 2, 0), dk = F.piece(poly([[hx - 9, hy - 6], [hx + 10, hy - 6], [hx + 11, hy + 4], [hx + 12, hy + 12], [hx + 2, hy + 15], [hx - 11, hy + 12], [hx - 10, hy + 3]], { r: 1 }), mat('ink', 5, 4, 3, 2, 1), { bev: 5 }); for (let v = -6; v <= 14; v += 3) for (let u = -12; u <= 12; u += 3) { F.dot(hx + u + (v & 1), hy + v, 'pot6', dk); } for (const [p, q, c] of [[0, -1, 'ember1'], [4, 2, 'gold1'], [1, 5, 'ember2'], [6, -2, 'ember2'], [5, 7, 'gold3'], [-4, 3, 'ember3'], [2, 1, 'gold2']]) { F.dot(hx + p + (k ? 1 : 0), hy + q, c, dk); if (k) F.dot(hx + p + 2, hy + q + 1, 'ember1', dk); } F.fold([[hx - 6, hy - 4], [hx - 7, hy + 12]], 1, dk); F.fold([[hx + 8, hy - 4], [hx + 9, hy + 11]], -1, dk); F.piece(chain([[hx - 11, hy + 12, 1.3], [hx + 1, hy + 15, 1.3], [hx + 12, hy + 12, 1.3]]), C.rope);
  F.piece(ell([hx, hy - 7], 17.4, 4.4, 0.05), CO, { bev: 3 }); F.piece(poly([[hx - 8.6, hy - 8], [hx - 7, hy - 16], [hx + 1, hy - 18], [hx + 7.6, hy - 15.6], [hx + 8.8, hy - 7.6]], { smooth: true }), CO, { bev: 5 }); F.piece(chain([[hx - 8.4, hy - 9, 1.4], [hx + 8.6, hy - 8.4, 1.4]]), ROBE);
  const h2 = PV(w, k, [bx - 12, sh - 6], [bx - 15, sh + 11], [bx - 13 - s, sh + 19]); arm(F, [bx - 9.4, sh + 4], h2, { sleeve: CO, fore: CO, r: [4.8, 4, 3], hand: C.leather, kind: 'claw', hk: 1.3, cuff: C.rope, side: PV(w, k, -1, 1, 1) });
  for (let i = 0; i < (w || k ? 10 : 6); i++) { const a = i * 2.4 + t * PI / 2, r = 16 + hh(i, 3) * 15; bee(F, bx + 1 + cos(a) * r, sh - 6 + sin(a * 1.3) * r * 0.7, i); }
  return F.frame(cx, gy);
}

// =============================================================== tiedOne ===
// The Tied One: a robe bound to a stake so something would grow in it, and something did. It has pulled the stake out of the
// ground and carries it on its back; its arms are grafts.
function tiedOne(t = 0, atk = -1) {
  const PUR = mat('violet', 2, 3, 5, 6, 8), PURD = mat('violet', 4, 5, 6, 7, 8); // round 271: a penitent's violet: red leaves on a red robe on red soil was one blot
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k } = RS(t, atk, 4.6, 1.8, 8, 22, 24);
  F.piece(chain([[bx - 9 - X * 0.6, hip + 18, 2.4], [bx - 5, sh + 6, 2.6], [bx - 1, sh - 34, 2.4]]), C.wood, { tex: bands(9, 0.3) }); F.piece(poly([[bx - 3.6, sh - 33], [bx - 1, sh - 40], [bx + 1.6, sh - 33]]), C.woodD); F.piece(chain([[bx - 20, sh - 8, 1.8], [bx + 16, sh - 12, 1.8]]), C.woodD);
  // the far graft
  const h1 = PV(w, k, [bx + 14, sh - 24], [bx + 31, sh + 18], [bx + 19, sh + 12 + s]), S = [bx + 9, sh + 3], e = joint(S, h1, 17, 17, PV(w, k, 1, -1, -1)), claw = (h, e0, sf) => { const a = Math.atan2(h[1] - e0[1], h[0] - e0[0]); for (const d of [-0.7, -0.2, 0.3, 0.8]) F.piece(chain([[...h, 1.5], [h[0] + cos(a + d) * 6, h[1] + sin(a + d) * 6, 1.2], [h[0] + cos(a + d * 0.5 + 0.2) * 11, h[1] + sin(a + d * 0.5 + 0.2) * 11, 0.6]]), BARK, { shift: sf }); };
  claw(h1, e, 1); branch(F, [[...S, 3.8], [...e, 3], [...h1, 2.2]], [[0.4, -1.4, 11], [0.75, -0.6, 8]], BARK, { shift: 1 }); leafy(F, [[S[0] + 5, S[1] - 9, 5], [e[0] + 6, e[1] - 6, 4]], 31, { shift: 1 }); F.piece(chain([[e[0] - 2.6, e[1] - 2, 1.4], [e[0] + 2.6, e[1] + 2, 1.4]]), C.whiteD);
  // roots under the hem
  for (const [hx, d, sf] of [[5, G.f, 1], [-5, G.b, 0]]) { const an = [cx + hx + d.x, gy - 2 - d.up]; for (const [p, q] of [[-8, 1.6], [8, 2], [3, 2]]) F.piece(chain([[an[0], an[1] - 4, 2], [an[0] + p * 0.55, an[1], 1.6], [an[0] + p, an[1] + q, 0.7]]), BARK, { shift: sf }); branch(F, [[cx + hx, hip, 4], [...joint([cx + hx, hip], an, 11, 11, -1), 3.4], [...an, 2.4]], [], BARK, { shift: sf }); }
  const R = robe(F, cx, hip - 9, hip + 12, 9, 13.4, PUR, { n: 7, jag: 6, sway: -s * 1.6 }); rent(F, R, cx + 5, hip - 3, 15, 2.4, 1.4, { lip: PURD, M: BARKD });
  const T = torso(F, bx, sh, cx, hip - 5, 12.4, 9.6, PUR, { bev: 7 }); F.fold([[bx - 6, sh + 1], [bx - 8, sh + 14]], 1, T); F.piece(poly([[bx - 1, sh - 1], [bx + 6, sh - 1], [cx + 5, hip - 6], [cx, hip - 6]]), C.whiteD, { on: T, line: 'violet8' }); F.stamp(bx + 1, sh + 3, ['.g.', '.g.', 'ggg', '.g.', '.g.', '.g.'], { g: 'gold5' }, { on: 'any' });
  // the ropes that hold it
  for (const [q, d] of [[2, 1], [9, 1.6], [15, 1]]) F.piece(chain([[bx - 12.6 + q * 0.12, sh + q + 2, 1.6], [bx, sh + q + 3 + d, 1.7], [bx + 12.4 - q * 0.14, sh + q, 1.6]]), C.rope, { tex: bands(2.6, 0.9) }); F.piece(chain([[bx + 4, sh + 20, 1.2], [bx + 6 - s, sh + 27, 1.2], [bx + 5 - s * 1.6, sh + 32, 0.9]]), C.rope);
  // the hood: twigs and leaves where a head was
  const hx = bx + 2 + PV(w, k, -2, 4, 0), hy = sh - 9 + PV(w, k, -1, 3, 0); for (const [p, q, x2, y2] of [[-3, -5, -11, -20], [1, -7, 2, -25], [4, -5, 12, -19]]) branch(F, [[hx + p, hy + q, 1.9], [hx + (p + x2) / 2 + 1, hy + (q + y2) / 2, 1.5], [hx + x2, hy + y2, 0.7]], [[0.6, x2 < 0 ? -2.8 : -0.4, 7]]); hood(F, hx, hy, PUR, { k: 1.12, dark: VOID }); F.line([[hx + 1, hy - 4], [hx + 2, hy], [hx + 1, hy + 4]], k ? 'ember0' : 'ember1'); F.line([[hx + 4, hy - 1], [hx + 4, hy + 3]], k ? 'ember1' : 'ember3'); for (const [p, q] of [[0, 5], [3, 6], [5, 4]]) F.piece(chain([[hx + p, hy + 2 + q * 0.3, 0.9], [hx + p + 1.4, hy + q + 3, 0.6]]), BARK, { cast: 0 });
  leafy(F, [[hx - 12, hy - 20, 5], [hx - 5, hy - 15, 3.4], [hx + 3, hy - 25, 5.4], [hx + 13, hy - 19, 5]], 17);
  // the near graft, bandaged where it was joined
  const h2 = PV(w, k, [bx + 2, sh - 28], [bx + 22, sh + 23], [bx - 15 - s, sh + 20]), S2 = [bx - 10, sh + 4], e2 = joint(S2, h2, 17, 17, PV(w, k, -1, 1, 1)); claw(h2, e2, 0); branch(F, [[...S2, 4.4], [...e2, 3.4], [...h2, 2.4]], [[0.36, 2.9, 9], [0.7, 2.4, 7]]); for (const u of [0.2, 0.34, 0.48]) { const p = lerp(S2, e2, u + 0.3), a = Math.atan2(e2[1] - S2[1], e2[0] - S2[0]) + PI / 2; F.piece(chain([[p[0] - cos(a) * 4, p[1] - sin(a) * 4, 1.3], [p[0] + cos(a) * 4, p[1] + sin(a) * 4, 1.3]]), C.white); } F.dot(lerp(S2, e2, 0.66)[0], lerp(S2, e2, 0.66)[1], 'blood2'); leafy(F, [[S2[0] - 5, S2[1] - 5, 5.4], [S2[0] + 2, S2[1] - 7, 4]], 23);
  return F.frame(cx, gy);
}

const mon_common = {}, mon_rare = {};
for (const [id, fn] of Object.entries({ picker, windfall, redwasp })) { const r = reactions(() => fn(0), 0, id === 'windfall'); mon_common[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_common[`${id}_attack`] = () => blow(fn, 1, () => rear(() => fn(0, 0))); mon_common[`${id}_hit`] = r.hit; mon_common[`${id}_die`] = r.die; }
for (const [id, fn] of Object.entries({ beekeeper, tiedOne })) { const r = reactions(() => fn(0), 0.3); mon_rare[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_rare[`${id}_attack`] = () => blow(fn); mon_rare[`${id}_hit`] = r.hit; mon_rare[`${id}_die`] = r.die; }
export { leafy, branch, fruit, BARK, BARKD, LEAF, LEAFD, ROBE, ROBED, STRAW };
// What flies at the Saint here: a bee as big as a thumb (4 frames), a red leaf turning (4), a windfall (2).
const small = (w, h, n, fn) => () => Array.from({ length: n }, (_, i) => { const F = new Fig(w, h); F.light = false; fn(F, i, w / 2, h / 2); return F.frame(w / 2, h / 2); });
const orchfolk = {
  bee: small(15, 13, 4, (F, i, x, y) => { F.piece(poly(i % 2 ? [[x - 1, y - 1], [x - 5, y - 5], [x - 1, y - 5]] : [[x - 1, y - 1], [x - 2, y - 6], [x + 2, y - 5]], { smooth: true }), LEAF, { cast: 0 }); F.piece(ell([x, y + 0.5], 3.6, 2.4), mat('gold', 1, 2, 3, 5, 6), { bev: 2 }); for (const d of [-1, 1]) F.line([[x + d, y - 1], [x + d, y + 2]], 'shroud7'); F.dot(x + 4, y, 'ink1'); F.dot(x - 5, y + 1, 'iron1'); }),
  rleaf: small(17, 17, 4, (F, i, x, y) => { const a = i * PI / 4 + 0.3, p = (u, v) => [x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v], id = F.piece(poly([p(-6, 0), p(-1, -3.4), p(6, 0), p(-1, 3.2)], { smooth: true }), LEAF, { cast: 0, bev: 1.6 }); F.line([p(-5, 0), p(5, 0)], 'crimson0', id); }),
  fruit: small(13, 13, 2, (F, i, x, y) => { F.piece(ell([x, y + 0.5], 4.2, 4), mat('ember', 1, 2, 3, 5, 6), { bev: 3 }); F.piece(chain([[x, y - 3, 0.8], [x + (i ? 2 : -1), y - 5.4, 0.7]]), BARK, { cast: 0 }); }),
  // Round 240: what the four orchard rites are made of. A blossom on a foe, seen from the side: bud, opening, open, petals
  // gone, fruit, ripe and split. Then the rite itself as it is found: cut into a curl of bark (dark, lit).
  bloom: () => [0, 1, 2, 3, 4, 5].map((i) => {
    const F = new Fig(33, 33), x = 16, y = 25, P = mat('cloth', 0, 1, 2, 4, 6), R = mat('rose', 3, 4, 5, 6, 8); F.light = false;
    F.piece(chain([[x, y + 4, 1.3], [x - 1, y, 1.1]]), BARK, { cast: 0 });
    const petal = (a, l, w, M) => { const c = cos(a), q = sin(a), at = (u, v) => [x - 1 + c * u - q * v, y - 1 + q * u + c * v]; F.piece(poly([at(0, -1), at(l * 0.55, -w), at(l, -w * 0.35), at(l * 0.94, w * 0.4), at(l * 0.5, w), at(0, 1)], { smooth: true }), M, { cast: 0, bev: 2 }); };
    if (i === 0) { petal(-PI / 2, 9, 3.4, R); petal(-PI / 2 + 0.24, 7.6, 2.4, P); }
    if (i === 1) { petal(-PI / 2 - 0.62, 11, 3.6, R); petal(-PI / 2 + 0.62, 11, 3.6, R); petal(-PI / 2, 12, 4, P); }
    if (i === 2) { petal(-PI / 2 - 1.15, 13, 4, R); petal(-PI / 2 + 1.15, 13, 4, R); for (const d of [-0.32, 0, 0.34]) { const e = [x - 1 + sin(d) * 13, y - 1 - cos(d) * 13]; F.piece(chain([[x - 1, y - 3, 0.6], [e[0], e[1], 0.6]]), mat('crimson', 1, 2, 3, 4, 6), { cast: 0 }); F.piece(ell(e, 1.3, 1.3), mat('gold', 1, 1, 2, 3, 4), { cast: 0 }); } petal(-PI / 2 - 0.62, 11, 4, P); petal(-PI / 2 + 0.6, 11.4, 4, P); }
    if (i === 3) { F.piece(ell([x - 1, y - 4], 4.2, 4), mat('ember', 2, 3, 4, 6, 7), { bev: 3 }); petal(-PI / 2 - 1.5, 8, 2.6, R); petal(-PI / 2 + 1.6, 7, 2.4, P); }
    if (i > 3) { const r = i === 4 ? 7 : 8.6; F.piece(ell([x - 1, y - r + 1], r, r * 0.95), mat('crimson', 1, 2, 3, 5, 7), { bev: r * 0.7 }); F.piece(poly([[x - 1, y - r * 2 + 3], [x + 3, y - r * 2 - 1], [x + 6, y - r * 2 + 2]], { smooth: true }), mat('moss', 2, 3, 4, 6, 7), { cast: 0 });
      if (i === 5) { F.line([[x - 4, y - r * 1.75], [x - 2, y - r * 1.2], [x - 4, y - r * 0.8], [x - 1, y - r * 0.2]], 'gold1'); F.line([[x + 2, y - r * 1.5], [x + 1, y - r], [x + 4, y - r * 0.5]], 'ember1'); } }
    return F.frame(x, y); }),
  barkrite: () => [0, 1].map((i) => {
    const F = new Fig(27, 31), x = 13, y = 27; F.light = false;
    F.piece(poly([[x - 9, y - 21], [x + 7, y - 24], [x + 9, y - 13], [x + 8, y - 1], [x - 7, y + 1], [x - 10, y - 10]], { smooth: true }), BARK, { bev: 4, tex: (u, v) => ((Math.floor(u / 2) * 5 + Math.floor(v / 5)) % 4 === 0 ? 1 : 0) });
    F.piece(poly([[x - 6, y - 18], [x + 5, y - 20], [x + 6, y - 11], [x + 5, y - 4], [x - 5, y - 3], [x - 7, y - 10]], { smooth: true }), STRAW, { cast: 0, bev: 2 });
    F.piece(chain([[x + 8, y - 24, 2.4], [x + 10, y - 12, 2.8], [x + 9, y, 2.4]]), BARKD, {}); F.piece(chain([[x - 10, y - 21, 2], [x - 11, y - 9, 2.4], [x - 9, y + 1, 2]]), BARKD, {});
    const c = i ? 'blood0' : 'blood2', d = i ? 'gold1' : 'blood3'; F.line([[x, y - 18], [x - 1, y - 5]], c); for (const k of [0, 1, 2]) { F.line([[x - 0.5, y - 15 + k * 4], [x - 4, y - 17 + k * 4]], k === 1 ? d : c); F.line([[x - 0.5, y - 14 + k * 4], [x + 3, y - 16 + k * 4]], k === 1 ? d : c); }
    return F.frame(x, y); }),
};
export default { mon_common, mon_rare, orchfolk };
void [ring, pleats, cape, links, sag, face, crack, bite, since, wardenSheets, worn];
