// The Saint's floating crossbow (16 headings, 22.5 degrees apart), his quiver, and the Vesper's crossed daggers.
// Round 193: drawn in inked pieces (ink.mjs, kit.mjs). A part is written in the bow's own frame (x along the aim, y
// across it, my mirrors it so the stock never hangs upside down) and turned as points, so every heading is drawn fresh and
// stays crisp. Each set and each premium skin has its own build (BOW).
import { Fig, chain, ell, poly, ring, mat, glow, bands, C, sin, cos, PI } from './kit.mjs';

const S0 = 48, O = S0 / 2;
const PSY = ['crimson', 'ember', 'gold', 'flame', 'teal', 'holy', 'violet'];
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
  enlightened: (J) => { for (const s of [1, -1]) for (let k = 3; k >= 0; k--) J.c([[8 - k * 0.8, 2 * s, 1.6], [7 - k * 2.4, (7 + k * 1.6) * s, 1.9 - k * 0.15], [2.4 - k * 3, (12 + k * 1.5) * s, 0.7]], mat('violet', 1 + k % 2, 2 + k % 2, 4, 6)); string(J, 0, 13.4, glow('violet', 0, 1, 3)); J.p([[-18, -1.6], [-17, 3], [-10, 1.6], [9, 1.4], [10, -1.4], [-10, -1.6]], VO); J.F.piece(ring(J.T(-7, 0), 5, 5, 1.5), C.gold); nail(J, glow('violet', 0, 1, 3), C.spirit); },
  void: (J) => { for (const s of [1, -1]) { J.c([[9, 1.6 * s, 1.2], [6, 15 * s, 1]], C.gold); J.c([[6, 15 * s, 1], [-1, 8 * s, 0.9]], C.gold); J.c([[-1, 8 * s, 0.9], [9, 1.6 * s, 1]], C.gold); J.F.piece(ring(J.T(5, 8.6 * s), 2.8, 2.8, 1.2), glow('rose', 0, 2, 4)); } string(J, 6, 15, glow('rose', 0, 1, 3)); J.p([[-19, -3], [-19, 4], [-14, 4.6], [-11, 2], [10, 2], [10, -2], [-13, -2]], VO, { bev: 2 }); J.l([[-15, 1], [8, 0]], -1); for (const y of [-2.6, 0, 2.6]) J.p([[9, y - 1.2], [y ? 14 : 17, y * 1.5], [9, y + 1.2]], C.gold); nail(J, glow('rose', 0, 1, 3)); },
  psychedelic: (J) => { const n = 15; for (let k = 0; k < n; k++) { const a = -1.36 + k / (n - 1) * 2.72; J.e([0 + cos(a) * 12, sin(a) * 15], 2.3, 2.3, mat(PSY[k % 7], 0, 1, 3, 5, 6, { bright: true })); } string(J, 2.4, 14.6, C.rose); for (let k = 0; k < 8; k++) J.e([-16 + k * 3.4, 0.6], 2.3, 2.6, mat(PSY[(k + 2) % 7], 0, 1, 3, 5, 6, { bright: true })); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; J.p([[-18, -1], [-18 + cos(a) * 6, 0.6 + sin(a) * 6], [-18, 2]], C.gold); } nail(J, C.steel, C.rose); },
  dread: (J) => { for (const s of [1, -1]) for (let k = 2; k >= 0; k--) J.c([[9 - k * 3, 1.6 * s, 1.2], [8 - k * 3, (8 + k) * s, 1.1], [2 - k * 3, (13.6 + k * 0.6) * s, 0.5]], k % 2 ? C.boneD : C.bone); string(J, 2, 13.6, glow('flame', 0, 1, 3)); J.c([[-14, 1, 1.8], [-4, 0.4, 1.5], [9, 0, 1.7]], C.bone, { tex: bands(3, 0.6) }); J.e([-17, 1], 4, 3.8, C.bone); J.e([-17.4, 1], 2.4, 2.6, C.inkD, { line: false }); { const [a, b] = J.T(-17.4, 1); J.F.dot(a - 1, b, 'flame1'); J.F.dot(a + 1, b, 'flame1'); } J.p([[-8, -3], [2, -6.6], [12, -9.6], [20, -8], [12, -7], [3, -3.4], [-6, -1]], C.steel); nail(J, glow('flame', 0, 1, 3)); },
  radiant: (J) => { for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, l = k % 2 ? 9.4 : 13, w = 0.2; J.p([[7 + cos(a - w) * 4, sin(a - w) * 4], [7 + cos(a) * l, sin(a) * l], [7 + cos(a + w) * 4, sin(a + w) * 4]], C.gold, { cast: 0 }); } for (const s of [1, -1]) J.c([[8, 1.6 * s, 1.8], [6, 16 * s, 1]], C.gold); string(J, 6, 16, C.gold); J.e([7, 0], 4.4, 4.4, glow('gold', 0, 0, 2)); stock(J, C.violet, C.gold); trigger(J, C.gold); nail(J, C.gold); },
  divine: (J) => { J.F.piece(ring(J.T(6, 0), 14, 14, 2), C.gold); for (let k = 0; k < 4; k++) J.e([6 + cos(k * PI / 2) * 14, sin(k * PI / 2) * 14], 2.2, 2.2, glow('holy', 0, 1, 3)); string(J, 6, 14, glow('holy', 0, 1, 3)); stock(J, C.white, C.gold); trigger(J, C.gold); gem(J, C.gold, glow('holy', 0, 0, 2)); nail(J, glow('holy', 0, 1, 3)); },
  demonic: (J) => { for (const s of [1, -1]) J.c([[9, 1.6 * s, 2.4], [9.4, 6 * s, 2.3], [6, 11 * s, 2], [0, 13.6 * s, 1.4], [-5, 11.6 * s, 0.6]], HORN, { tex: bands(2.6, 0.8) }); string(J, -2, 13, C.ember); stock(J, CH, C.crimsonD); J.e([-6, 0], 4, 2.2, C.hot); { const [a, b] = J.T(-6, 0); J.F.stamp(a, b - 1, ['k', 'k', 'k'], { k: 'ink0' }); } nail(J, glow('ember', 0, 1, 3), C.hot); lug(J, C.crimsonD); },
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
