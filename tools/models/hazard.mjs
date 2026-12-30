// Round 197: what comes up out of the floor when an attack lands (drawn by `rise` in index.html). One set of three per
// material, each a single upright piece anchored at its foot: r_<material>. The marks on the floor themselves are
// worked out in the game (hzStamp), because their size changes.
import { Fig, chain, ell, poly, mat, C, links, sin, cos, PI } from './kit.mjs';

const hh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const W = 34, H = 46, X = 17, G = 42, NL = { line: false, cast: 0 };
const INK = mat('ink', 5, 4, 3, 2, 1), ICE = mat('holy', 0, 1, 2, 3, 4), WAX = mat('bone', 0, 0, 1, 2, 4), ROCK = mat('stone', 1, 2, 4, 6, 7), ROCKD = mat('stone', 3, 4, 6, 7, 8), BLOOD = mat('blood', 0, 1, 2, 3, 4), SEA = mat('sea', 0, 1, 2, 3, 4), ROT = mat('rot', 0, 1, 2, 3, 4), THORN = mat('moss', 1, 2, 4, 5, 6), SPINE = mat('bone', 0, 1, 2, 3, 5);
// Broken floor round the foot.
const collar = (F, v, M = ROCKD, r = 7) => { for (let i = 0; i < 5; i++) { const a = PI * (0.06 + i * 0.22), x = X - cos(a) * r, y = G - 0.5 + sin(a) * 2.2, w = 2 + hh(i, v) * 1.6, t = (x - X) * 0.12; F.piece(poly([[x - w, y + 1.4], [x - w * 0.5 + t, y - 2 - hh(i, v + 5) * 2], [x + w * 0.7 + t, y - 1.4], [x + w, y + 1.4]]), M, { bev: 1 }); } };
// A blade or shard: a leaning triangle with a ridge down it.
const spike = (F, x, h, w, lean, M, o = {}) => { const tip = [x + lean, G - h], id = F.piece(poly([[x - w, G], [x - w * 0.8 + lean * 0.4, G - h * 0.5], tip, [x + w * 0.7 + lean * 0.5, G - h * 0.42], [x + w, G]]), M, { bev: w * 0.8, ...o }); return [id, tip]; };
const S = {
  // ribs and split shin bones
  bone(F, v) {
    const h = 26 + v * 3, l = [-5, 4, 1][v];
    F.piece(chain([[X - 6, G, 1.6], [X - 9, G - 9, 1.5], [X - 7 + v, G - 17, 0.7]]), SPINE, { shift: 1 }); F.piece(chain([[X + 6, G, 1.6], [X + 9, G - 8, 1.4], [X + 7, G - 14 - v * 2, 0.7]]), SPINE, { shift: 1 });
    F.piece(chain([[X, G, 2.8], [X + l * 0.3, G - h * 0.5, 2.1], [X + l * 0.8, G - h * 0.86, 2.2]]), SPINE, { bev: 2 }); F.piece(poly([[X + l * 0.8 - 2.2, G - h * 0.8], [X + l - 1, G - h - 4], [X + l + 0.4, G - h + 1], [X + l + 1.6, G - h - 2], [X + l * 0.8 + 2.2, G - h * 0.8]]), SPINE);
    F.line([[X + l * 0.5, G - h * 0.7], [X + l * 0.2, G - h * 0.35]], 'bone5'); F.dot(X + l * 0.8, G - h * 0.84, 'blood2'); F.dot(X + l * 0.8 + 1, G - h * 0.8, 'blood3'); collar(F, v);
  },
  // square iron nails, driven up through the floor
  nail(F, v) {
    for (const [dx, h, l, sf] of [[-6, 17 + v * 2, -4, 1], [6, 15 + v, 4, 1], [0, 30 + v * 2, [1, -3, 3][v], 0]]) { const [, t] = spike(F, X + dx, h, sf ? 1.8 : 2.7, l, C.iron, { shift: sf }); F.line([[X + dx, G - 2], [t[0] - (l > 0 ? 0.6 : -0.4), t[1] + 5]], 'iron5'); if (!sf) for (const q of [8, 13, 14, 15]) F.dot(X + dx + l * q / h - 1, G - q, 'roof2'); }
    collar(F, v);
  },
  salt(F, v) { for (const [dx, h, l, w, sf] of [[-7, 13, -5, 2.8, 1], [7, 16, 5, 2.8, 1], [-2, 20 + v, -4, 3, 0], [1, 27 + v * 2, [3, -2, 1][v], 4, 0]]) spike(F, X + dx, h, w, l, mat('cloth', 0, 0, 1, 3, 5), { shift: sf }); collar(F, v, mat('cloth', 1, 2, 4, 5, 7)); },
  frost(F, v) { for (const [dx, h, l, w, sf] of [[-7, 15, -5, 2.6, 1], [7, 17, 5, 2.4, 1], [-3, 22 + v, -3, 2.8, 0], [2, 30 + v * 2, [2, -1, 4][v], 3.6, 0]]) { const [id, t] = spike(F, X + dx, h, w, l, ICE, { shift: sf }); F.line([[X + dx - w * 0.3, G - 3], [t[0], t[1] + 4]], 'holy0', id); } collar(F, v, mat('holy', 1, 2, 3, 4, 5)); },
  seam(F, v) { for (const [dx, h, l, w, sf] of [[-7, 14, -4, 2.2, 1], [7, 18, 4, 2.4, 1], [0, 31 + v * 2, [-3, 2, 0][v], 3.8, 0]]) { const [id, t] = spike(F, X + dx, h, w, l, C.inkD, { shift: sf }); F.line([[X + dx + w * 0.6, G - 2], [X + dx + l * 0.5 + w * 0.4, G - h * 0.45], [t[0], t[1] + 1]], 'violet1', id); if (!sf) F.line([[X + dx - 1, G - 4], [X + dx, G - 11], [X + dx - 1, G - 17]], 'violet3', id); } collar(F, v, mat('ink', 2, 3, 4, 5, 6)); },
  // floor slabs stood on edge
  stone(F, v) { for (const [dx, h, l, w, sf] of [[-8, 13, -5, 4, 1], [7, 16, 5, 4, 1], [-1, 25 + v * 2, [3, -4, 1][v], 6, 0]]) { const x = X + dx; const id = F.piece(poly([[x - w, G], [x - w + l * 0.6, G - h * 0.72], [x + l - w * 0.2, G - h], [x + l + w * 0.7, G - h * 0.8], [x + w, G]]), sf ? ROCKD : ROCK, { bev: 2 }); F.line([[x + l * 0.5 + 1, G - h * 0.7], [x + 1, G - h * 0.4], [x + 2.4, G - h * 0.15]], 'stone6', id); } collar(F, v); },
  // a briar stem with hooks
  thorn(F, v) {
    const k = v === 1 ? -1 : 1, P = (u, q) => [X + q * 9 + k * sin(u * PI * 1.3 + v) * 5 * u, G - u * (28 - Math.abs(q) * 12 + v * 2)];
    for (const q of [-0.8, 0.8, 0]) { const pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [...P(u, q), 1.9 - u * 1.3]); F.piece(chain(pts), THORN, { shift: q ? 1 : 0 }); for (let i = 1; i < 5; i++) { const s = i % 2 ? 1 : -1, p = pts[i]; F.piece(poly([[p[0], p[1] + 1.4], [p[0] + s * 4.6, p[1] - 2.4], [p[0], p[1] - 1.4]]), SPINE, { cast: 0 }); } }
    collar(F, v);
  },
  // roots of the Red Orchard, up through the turf like fingers (round 236)
  root(F, v) { const RT = mat('shroud', 1, 3, 5, 6, 8), k = v === 1 ? -1 : 1; for (const [dx, h, l, r, sf] of [[-7, 15, -7, 1.7, 1], [7, 18, 6, 1.8, 1], [-2, 24 + v * 2, -5 * k, 2.3, 0], [2, 32 + v, 5 * k, 2.8, 0]]) { const x = X + dx; F.piece(chain([[x, G, r + 0.6], [x + l * 0.2, G - h * 0.45, r], [x + l * 0.9, G - h * 0.8, r * 0.7], [x + l * 1.4, G - h, 0.6]]), RT, { shift: sf }); if (!sf) F.piece(chain([[x + l * 0.3, G - h * 0.5, 1], [x - l * 0.6, G - h * 0.72, 0.5]]), RT, { cast: 0 }); } F.dot(X + 2, G - 20, 'crimson3'); F.dot(X + 3, G - 20, 'crimson4'); collar(F, v, mat('earth', 3, 4, 6, 7, 8)); },
  // round 267: the Deep Roots of the Bloodsmith's rite: pale heartwood with red running down it, so they stand out of a dark floor and are never taken for a foe's
  heartroot(F, v) { const RT = mat('bone', 1, 2, 3, 5, 7), k = v === 1 ? -1 : 1; for (const [dx, h, l, r, sf] of [[-8, 17, -7, 1.9, 1], [8, 20, 6, 2, 1], [-3, 27 + v * 2, -5 * k, 2.6, 0], [2, 36 + v, 5 * k, 3.2, 0]]) { const x = X + dx, id = F.piece(chain([[x, G, r + 0.8], [x + l * 0.2, G - h * 0.45, r], [x + l * 0.9, G - h * 0.8, r * 0.7], [x + l * 1.3, G - h, 0.6]]), RT, { shift: sf }); F.line([[x + r * 0.5, G - 2], [x + l * 0.2 + r * 0.4, G - h * 0.45], [x + l * 0.8, G - h * 0.74]], sf ? 'crimson4' : 'crimson3', id); F.piece(chain([[x + l * 1.1, G - h * 0.9, r * 0.45], [x + l * 1.3, G - h, 0.5]]), mat('crimson', 2, 3, 4, 5, 6), { cast: 0 }); if (!sf) F.piece(chain([[x + l * 0.3, G - h * 0.5, 1.2], [x - l * 0.6, G - h * 0.74, 0.5]]), RT, { cast: 0 }); } collar(F, v, mat('earth', 3, 4, 6, 7, 8)); },
  // wax thrown up in one gout, setting as it falls
  wax(F, v) { const h = 24 + v * 3; F.piece(poly([[X - 8, G], [X - 5, G - 5], [X - 3.4, G - h * 0.6], [X - 5, G - h * 0.86], [X - 1, G - h], [X + 2, G - h * 0.84], [X + 5.6, G - h * 0.94], [X + 3.6, G - h * 0.6], [X + 5, G - 6], [X + 9, G]], { smooth: true }), WAX, { bev: 4 }); for (const [x, y, l] of [[-4, 0.8, 6], [4.6, 0.86, 8], [0, 0.6, 7]]) F.piece(chain([[X + x, G - h * y, 1.3], [X + x * 1.1, G - h * y + l, 1.6]]), WAX, { cast: 0 }); for (const [x, y] of [[-9, 0.7], [9, 0.8], [6, 1.15]]) F.piece(ell([X + x, G - h * y], 1.5, 1.8), WAX); },
  blood(F, v) { const h = 25 + v * 3; F.piece(poly([[X - 6, G], [X - 2.6, G - h * 0.4], [X - 5.4, G - h * 0.8], [X - 1.6, G - h * 0.66], [X + 0.4, G - h], [X + 2.4, G - h * 0.62], [X + 6.4, G - h * 0.84], [X + 3.2, G - h * 0.36], [X + 7, G]], { smooth: true }), BLOOD, { bev: 3 }); for (const [x, y, r] of [[-9, 0.86, 1.4], [-4, 1.06, 1], [4, 1.1, 1.2], [9, 0.9, 1.6], [11, 0.6, 1], [-11, 0.55, 1.1]]) F.piece(chain([[X + x, G - h * y, r], [X + x * 0.9, G - h * y + 3, r * 0.6]]), BLOOD); },
  tide(F, v) { const h = 27 + v * 3; F.piece(poly([[X - 8, G], [X - 3.4, G - h * 0.5], [X - 6, G - h * 0.84], [X - 1, G - h * 0.76], [X + 1, G - h], [X + 3, G - h * 0.74], [X + 7, G - h * 0.8], [X + 4, G - h * 0.42], [X + 8, G]], { smooth: true }), SEA, { bev: 3, tex: (x, y) => ((Math.floor(x) * 3 + v) % 5 === 0 ? -1 : 0) }); for (const [x, y] of [[-9, 0.9], [8, 1], [-3, 1.1], [11, 0.7]]) F.piece(ell([X + x, G - h * y], 1.2, 1.5), SEA); },
  venom(F, v) { const h = 20 + v * 3; F.piece(poly([[X - 8, G], [X - 3, G - h * 0.5], [X - 5, G - h * 0.9], [X, G - h * 0.7], [X + 3, G - h], [X + 3.4, G - h * 0.5], [X + 8, G]], { smooth: true }), ROT, { bev: 3 }); for (const [x, y, r] of [[-6, 0.4, 2.4], [5, 0.62, 2], [-8, 1, 1.4], [8, 1.05, 1.6], [0, 1.15, 1.2]]) { F.piece(ell([X + x, G - h * y], r), ROT); F.dot(X + x - 1, G - h * y - 1, 'rot0'); } },
  ember(F, v) { const h = 28 + v * 3; F.piece(poly([[X - 7, G], [X - 7, G - h * 0.3], [X - 4, G - h * 0.5], [X - 5, G - h * 0.75], [X - 1, G - h * 0.62], [X + [0, 2, -1][v], G - h], [X + 3, G - h * 0.6], [X + 6, G - h * 0.72], [X + 5, G - h * 0.4], [X + 8, G - h * 0.25], [X + 7, G]], { smooth: true }), C.ember, { bev: 5 }); for (const [x, y] of [[-8, 0.8], [8, 0.9], [-3, 1.05], [5, 1.1]]) F.piece(ell([X + x, G - h * y], 1), C.ember); for (const [x, w] of [[-7, 3], [0, 4], [7, 3]]) F.piece(poly([[X + x - w, G + 1], [X + x - w * 0.4, G - 3 - hh(x + 9, v) * 2], [X + x + w * 0.6, G - 2], [X + x + w, G + 1]]), C.inkD, { bev: 1 }); },
  // ink thrown up in one stroke, a nib standing in it (round 200)
  ink(F, v) { const h = 23 + v * 3, k = v === 1 ? -1 : 1; F.piece(poly([[X - 7, G], [X - 3, G - h * 0.45], [X - 6, G - h * 0.82], [X - 1, G - h * 0.6], [X + 1, G - h], [X + 3, G - h * 0.56], [X + 7, G - h * 0.74], [X + 4, G - h * 0.36], [X + 8, G]], { smooth: true }), INK, { bev: 3 }); F.line([[X - 1, G - 4], [X, G - h * 0.5], [X + 1, G - h + 3]], 'violet3'); F.piece(poly([[X + k * 6, G - h - 6], [X + k * 9, G - h - 1], [X + k * 4, G - h + 8], [X + k * 3, G - h + 2]]), C.steel); F.piece(ell([X, G], 8, 2.4), INK, NL); for (const [x, y] of [[-9, 3], [10, 5], [-5, h + 1]]) F.piece(ell([X + x, G - y], 1.5), INK, { cast: 0 }); },
  // struck stone with the bell's light still in the cracks
  bell(F, v) { S.stone(F, v); for (const [x, y, h] of [[-3, 5, 9], [2, 3, 12], [8, 3, 6]]) F.line([[X + x, G - y], [X + x + 1, G - y - h * 0.5], [X + x, G - y - h]], 'gold1'); },
  // a chain whipping up with its hook
  chain(F, v) { const k = v === 1 ? -1 : 1, P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([X + k * sin(u * 3.4) * 6 * (1 - u * 0.3), G - u * (28 + v * 2)]); } links(F, P, C.iron, 2); const t = P[8]; F.piece(chain([[t[0], t[1] + 1, 1.3], [t[0] + k * 4, t[1] - 3, 1.4], [t[0] + k * 7, t[1] + 1, 1.2], [t[0] + k * 5, t[1] + 4.4, 0.5]]), C.steel); collar(F, v); },
};
const set = {}; for (const k of Object.keys(S)) set[`r_${k}`] = () => [0, 1, 2].map((v) => { const F = new Fig(W, H); F.light = false; S[k](F, v); return F.frame(X, G); });
export default { hazard: set };
