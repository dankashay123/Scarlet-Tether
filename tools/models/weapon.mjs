// The Saint's floating crossbow (16 headings, 22.5 degrees apart), his quiver, and the Vesper's crossed daggers.
// Round 193: drawn in inked pieces (ink.mjs, kit.mjs). A part is written in the bow's own frame (x along the aim, y
// across it, my mirrors it so the stock never hangs upside down) and turned as points, so every heading is drawn fresh and
// stays crisp. Each set and each premium skin has its own build (BOW).
import { Fig, chain, ell, poly, ring, mat, glow, bands, C, sin, cos, PI } from './kit.mjs';

const S0 = 48, O = S0 / 2;
const RUN = ['violet', 'rose', 'ember', 'gold', 'sea', 'holy'], DOWN = mat('cloth', 0, 0, 1, 3, 5, { bright: true, shiny: 1 }), GLASS = mat('ink', 8, 6, 3, 1, 0, { shiny: 1 }), SEA = glow('sea', 0, 1, 3), CAP = mat('rose', 1, 2, 4, 6, 7, { bright: true, shiny: 1 });
const DW = mat('wood', 3, 4, 6, 7), VO = mat('ink', 3, 5, 6, 7), CH = mat('shroud', 4, 5, 7, 8), HORN = mat('bone', 1, 2, 5, 7);
// J: { F, T(x, y): a point turned and placed, pc(shape points), my }. Shared parts first.
const stock = (J, M, B) => { J.p([[-18, -2.4], [-18.6, 1], [-17, 4.6], [-12.6, 4.2], [-9, 2], [8, 1.9], [9, -1.6], [-9, -1.9], [-13, -2.8]], M, { bev: 2 }); J.l([[-14, 0.6], [-9, -0.2], [6, -0.2]], 1); J.p([[-19.4, -2.8], [-19.8, 1.2], [-17.6, 5.2], [-16, 4.6], [-17.2, 1], [-16.8, -2.8]], B); };
const trigger = (J, M) => { J.c([[-6.4, 2, 0.6], [-7.4, 5, 0.6], [-3, 5.4, 0.6], [-1.6, 2, 0.6]], M, { cast: 0 }); J.c([[-4.6, 2, 0.5], [-5, 4, 0.4]], C.steel, { cast: 0 }); };
const prod = (J, M, pts, r, tip, wrap) => { for (const s of [1, -1]) { const q = pts.map(([x, y], i) => [x, y * s, r[i]]); J.c(q, M, { bev: 1.6 }); const e = q[q.length - 1]; if (tip) J.e([e[0], e[1]], 1.7, 1.5, tip); if (wrap) for (const k of [0.3, 0.55]) { const i = Math.min(q.length - 2, Math.floor(k * (q.length - 1))), u = k * (q.length - 1) - i, x = q[i][0] + (q[i + 1][0] - q[i][0]) * u, y = q[i][1] + (q[i + 1][1] - q[i][1]) * u; J.c([[x - 1.9, y - 0.5 * s, 0.7], [x + 1.9, y + 0.5 * s, 0.7]], wrap, { cast: 0 }); } } };
const string = (J, x, y, M) => { for (const s of [1, -1]) J.c([[x, y * s, 0.56], [-3.4, -0.6, 0.56]], M, { cast: 0, line: false }); };
const nail = (J, S, H) => { J.c([[-3.6, -0.6, 0.9], [14, -0.6, 0.8]], S, { cast: 1 }); J.p([[12.6, -2.8], [19.6, -0.6], [12.6, 1.6], [13.8, -0.6]], H || S); J.p([[-5, -2.2], [-2, -0.6], [-5, 1]], C.gold); };
const lug = (J, M) => J.p([[6.6, -3.4], [10.8, -3.2], [11.4, 0], [10.8, 3.2], [6.6, 3.4], [7.4, 0]], M);
const gem = (J, B, G, x = -8.6) => { J.e([x, -0.2], 2.8, 2.5, B, { cast: 0 }); J.e([x, -0.2], 1.5, 1.4, G, { cast: 0, line: false }); };
const CURVE = [[9, 1.6], [9.6, 6], [7, 11], [2.6, 14.6]], CR = [2, 1.8, 1.5, 1];
const std = (o) => (J) => { prod(J, o.limb, CURVE, CR, o.tip || C.steel, o.wrap || C.leatherD); string(J, 2.6, 14.6, o.str || C.linen); stock(J, o.stock, o.butt || o.limb); trigger(J, o.butt || o.limb); nail(J, o.nail || C.steel, o.head); lug(J, o.lug || o.limb); gem(J, o.butt || o.limb, o.gem); if (o.extra) o.extra(J); };
const flameAt = (J, x, y, k = 1) => { const [a, b] = J.T(x, y); J.F.piece(poly([[a - 1.8 * k, b + 1], [a - 1.6 * k, b - 2 * k], [a + 0.2, b - 5.4 * k], [a + 1.8 * k, b - 1.6 * k], [a + 1.6 * k, b + 1]]), C.ember, { cast: 0 }); };
const BOW = {
  null: std({ stock: DW, limb: C.gold, gem: C.spirit, head: C.steel }),
  nails: std({ stock: C.crimsonD, limb: C.gold, gem: glow('blood', 0, 2, 4), lug: C.iron, extra: (J) => { for (const y of [-3.8, 3.4]) { J.c([[1, y, 0.8], [13, y, 0.7]], C.iron); J.p([[12, y - 1.6], [16.6, y], [12, y + 1.6]], C.steel); } } }),
  stride: std({ stock: CH, limb: mat('ember', 2, 3, 5, 7), butt: C.bronze, gem: C.hot, tip: C.char, str: C.ember, extra: (J) => { flameAt(J, 2.6, 15.4); flameAt(J, 2.6, -15.4); } }),
  font: std({ stock: C.iron, limb: mat('holy', 2, 3, 5, 7), butt: C.steel, gem: C.spirit, tip: C.steel, str: C.white, extra: (J) => { J.e([-13, -4.6], 3, 2.6, C.flame); J.c([[-13, -7, 1], [-13, -8.6, 1]], C.steel); } }),
  confessor: std({ stock: C.slateD, limb: C.steel, butt: C.iron, gem: C.bone, extra: (J) => { for (let i = 0; i < 5; i++) J.F.piece(ring(J.T(-15 + i * 3, 5.4 + sin(i / 4 * PI) * 2.6), i % 2 ? 1.9 : 1.2, i % 2 ? 1.2 : 1.9, 0.9), i % 2 ? C.iron : C.ironD, { cast: 0 }); } }),
  choir: std({ stock: C.cream, limb: C.gold, gem: C.hot, str: C.ember, extra: (J) => { for (const s of [1, -1]) { J.c([[4.6, 13.6 * s, 1.4], [0.4, 15 * s, 1.4]], C.wax); flameAt(J, 0, 15.6 * s, 0.8); } } }),
  // Round 239, the Red Bough: a bow bent from a living branch, leaves still on it.
  bough: std({ stock: C.woodD, limb: mat('shroud', 1, 3, 5, 7), butt: C.wood, gem: C.ember, tip: mat('blood', 1, 2, 4, 6), str: C.linen, extra: (J) => { for (const [x, y, u, v] of [[9.4, 6, 15, 8], [7, 11, 12, 15], [3, 14.4, 5, 19.6], [-9, 3, -13, 7]]) for (const s of x < 0 ? [1] : [1, -1]) { const nx = -(v - y) * 0.36, ny = (u - x) * 0.36, mx = (x + u) / 2, my = (y + v) / 2; J.p([[x, y * s], [mx + nx, (my + ny) * s], [u, v * s], [mx - nx, (my - ny) * s]], mat('blood', 1, 2, 4, 6), { cast: 0 }); } } }),
  // The premium skins: each its own shape.
  enlightened: (J) => { for (const s of [1, -1]) { for (let k = 2; k >= 0; k--) { const x = 9 - k * 3, y = 2 + k * 1.4, u = 3.4 - k * 5.4, v = 18.6 - k * 2.8; J.p([[x + 1.6, y * s], [(x + u) / 2 + 3.4, (y + v) / 2 * s], [u, v * s], [(x + u) / 2 - 2, ((y + v) / 2 + 1) * s], [x - 2.4, y * s]], mat('violet', k % 2 ? 0 : 1, 1, 3, 5, 6, { bright: true }), { cast: 1, bev: 1.2 }); } J.c([[10, 1.4 * s, 2.2], [10.4, 6 * s, 2.1], [7.4, 11 * s, 1.5], [4.6, 14 * s, 0.7]], DOWN, { bev: 1.8 }); } string(J, 0, 13.4, glow('violet', 0, 1, 3)); stock(J, VO, DOWN); J.F.piece(ring(J.T(-7, 0), 5, 5, 1.5), DOWN); J.e([-7, 0], 1.6, 1.6, glow('violet', 0, 1, 3), { cast: 0 }); nail(J, glow('violet', 0, 1, 3), DOWN); },
  void: (J) => { for (const s of [1, -1]) for (const [a, b, c, d, w] of [[9, 2, 11, 10, 2.4], [8.4, 9.6, 5, 17.4, 2.3], [2.4, 15.6, -5.6, 19.6, 1.8]]) { const l = Math.hypot(c - a, d - b), nx = -(d - b) / l * w, ny = (c - a) / l * w, id = J.p([[a, b * s], [(a + c) / 2 + nx, ((b + d) / 2 + ny) * s], [c, d * s], [(a + c) / 2 - nx, ((b + d) / 2 - ny) * s]], GLASS, { bev: 1.6 }); J.F.line([J.T(a, b * s), J.T((a + c) / 2 - nx * 0.8, ((b + d) / 2 - ny * 0.8) * s), J.T(c, d * s)], 'gold1', id); } string(J, 0, 16, glow('rose', 0, 1, 3)); J.p([[-19, -3], [-19, 4], [-14, 4.6], [-11, 2], [10, 2], [10, -2], [-13, -2]], GLASS, { bev: 2 }); J.F.line([J.T(-18, 3), J.T(-13, 3), J.T(-10, 1), J.T(5, 1)], 'gold2'); J.F.piece(ring(J.T(4, 0), 5.4, 5.4, 1.6), glow('rose', 0, 2, 4)); J.e([4, 0], 3.6, 3.6, C.inkD, { flat: true, cast: 0, line: false }); nail(J, glow('rose', 0, 1, 3)); },
  psychedelic: (J) => { for (const s of [1, -1]) { J.c([[8, 1.6 * s, 1.9], [11, 6 * s, 1.7], [8.6, 11 * s, 1.5], [3.4, 13.6 * s, 1.3]], DOWN); J.c([[10.6, 5 * s, 1.1], [15, 7.4 * s, 0.9]], DOWN, { cast: 0 }); J.e([15.4, 7.6 * s], 2.4, 2, CAP); J.p([[5.4, 9 * s], [5, 18.6 * s], [1.6, 19.4 * s], [-2.6, 17 * s], [-3.6, 13 * s], [-0.8, 9.6 * s], [2.4, 13.4 * s]], CAP, { bev: 2.4 }); for (const [x, y] of [[2.6, 17], [-1, 15.4], [-1, 12]]) J.e([x, y * s], 1.1, 1.1, SEA, { cast: 0, line: false }); } string(J, 1, 13.4, SEA); for (let k = 0; k < 9; k++) J.p([[-18.6 + k * 3, -2.4], [-15.2 + k * 3, -2.4], [-15.2 + k * 3, 2.4 + (k < 2 ? 2 : 0)], [-18.6 + k * 3, 2.4 + (k < 2 ? 2 : 0)]], mat(RUN[k % 6], 0, 2, 3, 5, 6, { bright: true }), { cast: 0, line: k % 6 ? undefined : undefined }); for (const [x, r] of [[-19.6, 3.2], [-16.4, 2]]) J.F.piece(ring(J.T(x, 1), r, r, 1.2), mat('sea', 0, 1, 3, 5, 7, { bright: true })); J.e([-19.6, 1], 1.4, 1.4, CAP, { cast: 0 }); nail(J, SEA); },
  dread: (J) => { for (const s of [1, -1]) { const id = J.p([[9.6, 1.2 * s], [12.6, 7 * s], [10, 13 * s], [3, 17.6 * s], [-6.4, 19.6 * s], [1, 14.4 * s], [5, 9 * s], [5.4, 2 * s]], C.steel, { bev: 2 }); J.F.line([J.T(6, 3 * s), J.T(5.8, 9 * s), J.T(1.8, 14 * s), J.T(-4.6, 18.4 * s)], 'flame1', id); for (let k = 0; k < 3; k++) J.c([[2 - k * 5, 1.2 * s, 0.9], [0.8 - k * 5, 5 * s, 0.9], [2.6 - k * 5, 6.6 * s, 0.4]], C.bone, { cast: 0 }); } string(J, 0, 14.6, glow('flame', 0, 1, 3)); J.c([[-16, 0.8, 1.9], [-4, 0.4, 1.8], [9, 0, 1.9]], C.bone, { tex: bands(3, 0.6) }); J.e([-17.4, -1.4], 2.6, 2.4, C.bone); J.e([-17.4, 3], 2.6, 2.4, C.bone); nail(J, glow('flame', 0, 1, 3)); },
  // Round 272. A birch bough still in blossom, a light at each end; two arms that hold the string; a gap with a white edge; a doll's
  // two limbs, jointed in gold, strung with red thread.
  elegy: (J) => { const BK = mat('cloth', 0, 1, 3, 5), BL = mat('rose', 0, 0, 1, 3, 4, { bright: true }); for (const s of [1, -1]) { J.c([[9, 1.4 * s, 2], [10.4, 7 * s, 1.7], [7, 13 * s, 1.2], [1, 17.4 * s, 0.7]], BK); J.c([[9.6, 9 * s, 1], [14.4, 11.6 * s, 0.6]], BK, { cast: 0 }); for (const [x, y, r] of [[10.4, 5.4, 2.4], [14.4, 11.8, 2.2], [6.6, 13.4, 2.6], [3.4, 15.8, 2]]) { J.e([x, y * s], r, r, BL, { cast: 0 }); J.e([x, y * s], 0.7, 0.7, C.gold, { cast: 0, line: false }); } flameAt(J, 0.4, 18.4 * s, 0.9); } string(J, 1, 16.6, C.white); stock(J, mat('ink', 7, 5, 3, 1), C.gold); nail(J, BK, C.gold); },
  throng: (J) => { const A = [mat('rot', 0, 1, 3, 5), C.bone]; for (const s of [1, -1]) { const M = A[s > 0 ? 0 : 1]; J.c([[8, 1.6 * s, 2.4], [12, 8 * s, 2.2], [6, 14.6 * s, 1.8]], M); J.e([4, 16 * s], 2.6, 2.4, M, { cast: 0 }); for (let k = 0; k < 4; k++) J.c([[3.4 - k * 0.5, (14.4 + k * 1.1) * s, 0.9], [0.4 - k * 0.7, (14 + k * 1.3) * s, 0.8], [-1.4, (12.6 + k * 1.2) * s, 0.5]], M, { cast: 0 }); J.c([[7.4, 1.6 * s, 3], [9.6, 4.4 * s, 2.9]], mat('crimson', 4, 5, 7, 8)); } string(J, 0, 14, C.linen); J.c([[-17, 0.6, 2.1], [-6, 0.3, 1.8], [8, 0, 2.1]], C.boneD, { tex: bands(3, 0.6) }); nail(J, C.bone, C.bone); },
  unmade: (J) => { const K = mat('ink', 1, 1, 0, 0), sq = (x, y, r) => J.p([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], K, { flat: true, line: 'white', cast: 0 }); for (const s of [1, -1]) { sq(9, 3.4 * s, 2.6); sq(10.6, 9 * s, 2.4); sq(6.6, 13.8 * s, 2.1); sq(0.8, 17 * s, 1.7); sq(-5, 19 * s, 1.1); } string(J, 0, 15, C.white); J.p([[-19, -2.6], [9, -2.6], [9, 2.6], [-12, 2.6], [-19, 5]], K, { flat: true, line: 'white' }); J.F.line([J.T(-15, 0), J.T(-9, 0), J.T(-3, 0), J.T(4, 0)], 'gold1'); nail(J, C.white, C.white); },
  puppet: (J) => { const P = mat('cloth', 0, 0, 1, 3, 5, { shiny: 1, bright: true }); for (const s of [1, -1]) { J.c([[9, 2 * s, 2.4], [11.6, 8 * s, 1.9]], P); J.c([[10.8, 10 * s, 2.1], [3.6, 16.6 * s, 1.3]], P); J.e([11.4, 9 * s], 2, 2, C.gold, { cast: 0 }); J.e([2.6, 17.4 * s], 1.8, 1.8, C.gold, { cast: 0 }); J.F.line([J.T(10.4, 4 * s), J.T(12, 5.4 * s), J.T(10.8, 6.6 * s)], 'ink2'); } string(J, 1, 16.4, glow('blood', 0, 1, 2)); stock(J, mat('crimson', 2, 3, 5, 7), C.gold); for (const x of [-15, -10, -5, 0]) J.F.line([J.T(x, -1.6), J.T(x + 2, 1.4)], 'cloth1'); trigger(J, C.gold); nail(J, P, C.gold); },
  radiant: (J) => { for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, l = k % 2 ? 9.4 : 13, w = 0.2; J.p([[7 + cos(a - w) * 4, sin(a - w) * 4], [7 + cos(a) * l, sin(a) * l], [7 + cos(a + w) * 4, sin(a + w) * 4]], C.gold, { cast: 0 }); } for (const s of [1, -1]) J.c([[8, 1.6 * s, 1.8], [6, 16 * s, 1]], C.gold); string(J, 6, 16, C.gold); J.e([7, 0], 4.4, 4.4, glow('gold', 0, 0, 2)); stock(J, C.violet, C.gold); trigger(J, C.gold); nail(J, C.gold); },
  divine: (J) => { for (const s of [1, -1]) for (const [x, y, u, v, w] of [[2, 3, -9, 15, 1.6], [6, 3, 0, 20.6, 2]]) { const l = Math.hypot(u - x, v - y), d = [(u - x) / l, (v - y) / l], n = [-d[1] * w, d[0] * w], q = (a, b) => [x + d[0] * a + n[0] * b, (y + d[1] * a + n[1] * b) * s], id = J.p([q(0, -1), q(l - 4, -1.15), q(l, 0), q(l - 4, 1.15), q(0, 1)], DOWN, { bev: 1.4 }); J.F.line([J.T(...q(1, 0)), J.T(...q(l - 4, 0))], 'sea1', id); J.c([[...q(1.6, -2.2), 0.8], [...q(0.6, 0), 1.1], [...q(1.6, 2.2), 0.8]], C.gold, { cast: 0 }); } string(J, 1, 16, SEA); stock(J, DOWN, C.gold); J.F.line([J.T(-15, 0), J.T(-12, 1.6), J.T(-9, 0)], 'gold2'); trigger(J, C.gold); J.F.piece(ring(J.T(4, 0), 5, 5, 1.6), C.gold); J.e([4, 0], 2.4, 2.4, SEA, { cast: 0 }); nail(J, SEA, DOWN); },
  demonic: (J) => { for (const s of [1, -1]) { const id = J.p([[8, 2 * s], [9.4, 6 * s], [6, 11 * s], [-3, 15 * s], [-3.4, 9.6 * s], [-9, 9 * s], [-6, 5.4 * s], [-10, 2.6 * s]], mat('blood', 1, 2, 4, 6, 7), { bev: 3 }); J.F.line([J.T(7, 5 * s), J.T(-2.4, 9 * s)], 'ember2', id); J.F.line([J.T(6, 3.4 * s), J.T(-5, 5.4 * s)], 'ember1', id); J.c([[9, 1.6 * s, 2.5], [10.4, 6 * s, 2.4], [7.6, 12 * s, 2], [0.6, 15.6 * s, 1.4], [-6, 14.4 * s, 0.6]], HORN, { tex: bands(2.6, 0.8) }); } string(J, -2, 14.4, C.ember); stock(J, CH, C.crimsonD); J.F.line([J.T(-15, 1), J.T(-12, 0), J.T(-10, 1.4), J.T(-6, 0), J.T(3, 0.6)], 'ember1'); nail(J, glow('ember', 0, 1, 3), C.hot); lug(J, C.crimsonD); },
};
function crossbow(ang, my, skin = null) {
  const F = new Fig(S0, S0), c = cos(ang), n = sin(ang), T = (x, y) => [O + x * c - y * my * n, O + x * n + y * my * c]; F.light = false;
  const J = { F, T, my, p: (q, M, o) => F.piece(poly(q.map(([x, y]) => T(x, y))), M, o), c: (q, M, o) => F.piece(chain(q.map(([x, y, r]) => [...T(x, y), r])), M, o), e: ([x, y], a, b, M, o) => F.piece(ell(T(x, y), a, b, ang), M, o), l: (q, k) => F.fold(q.map(([x, y]) => T(x, y)), k) };
  BOW[skin](J);
  return F.frame(O, O);
}

// The quiver on the Saint's back (drawn behind him, facing right): a case in its set's colours, nail heads showing.
const QUIVER = { null: [C.leather, C.gold], nails: [C.crimsonD, C.gold], stride: [CH, C.ember], font: [C.iron, mat('holy', 2, 3, 5, 7)], confessor: [C.slateD, C.steel], choir: [C.creamD, C.gold], bough: [mat('shroud', 3, 4, 6, 7), mat('blood', 2, 3, 5, 6)] };
function quiver(skin) {
  const F = new Fig(18, 24), [B, G] = QUIVER[skin]; F.light = false;
  for (const [x, l] of [[7.4, 3], [10, 1.6], [12.4, 3.6]]) { F.piece(chain([[x - 0.6, 9, 0.7], [x + 0.8, l + 1, 0.7]]), C.iron); F.piece(poly([[x - 0.8, l + 2], [x + 1.2, l - 1.4], [x + 2.6, l + 2]]), C.steel); }
  F.piece(poly([[6, 6], [14, 7.4], [10.6, 21], [7, 22], [4, 19.6]], { r: 0.6 }), B, { bev: 2.4 }); F.piece(chain([[6, 7, 1.2], [13.6, 8.4, 1.2]]), G); F.piece(chain([[4.8, 16.6, 1.1], [11, 17.8, 1.1]]), G); F.fold([[8.6, 10], [7.4, 15]], 1);
  return Object.assign(F.frame(9, 23), { ax: 9, ay: 23 });
}

// The Vesper's two daggers, crossed points up (the anim keeps its old name 'mace').
function mace() {
  const F = new Fig(S0, S0); F.light = false;
  for (const s of [1, -1]) {
    const P = (l, w) => { const a = -PI / 2 + s * 0.62; return [O - s * 5 + cos(a) * (l - 5) - sin(a) * w * s, O + 7 + sin(a) * (l - 5) + cos(a) * w * s]; }; const pl = (q, M, o) => F.piece(poly(q.map(([l, w]) => P(l, w))), M, o);
    F.piece(chain([[...P(-8, 0), 1.7], [...P(1, 0), 1.6]]), C.leather, { tex: bands(2.4, 0.8) }); F.piece(ell(P(-9.6, 0), 2.1), C.gold); F.piece(ell(P(-9.6, 0), 0.9), C.crimson, { cast: 0, line: false });
    pl([[3, -2.6], [16, -3], [25, -0.6], [29, 2.6], [20, 2.8], [10, 2.2], [3, 2.6]], C.steel, { bev: 1.8 }); F.fold([P(4, 0), P(16, -0.2), P(25, 1)], 1); F.piece(chain([[...P(2, -6), 0.9], [...P(1.6, 0), 1.6], [...P(3.4, 6), 0.9]]), C.gold); F.piece(ell(P(1.8, 0), 1.3), C.crimson, { cast: 0 });
  }
  return F.frame(O, O);
}

const turn = (k) => () => Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8; return crossbow(a, cos(a) < -0.01 ? -1 : 1, k); });
export default {
  weapon: {
    mace: () => [mace()],
    ...Object.fromEntries(Object.keys(QUIVER).map((k) => [k === 'null' ? 'quiver' : `quiver_${k}`, () => [quiver(k)]])),
    ...Object.fromEntries(Object.keys(BOW).map((k) => [k === 'null' ? 'xbow' : `xbow_${k}`, turn(k === 'null' ? null : k)])),
  },
};
