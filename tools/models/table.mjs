// Round 282: the Long Table, the first raid (sheet `mon_feast`): the five hosts who sit at it or serve at it. Nobody has a face and hardly anybody a head:
// the Carver (a ring of forks over an empty collar), the Three Candles, the two Cupbearers, the Empty Chair and the Host at the head of the table.
import { Fig, chain, ell, poly, rect, join, ring, mat, tone, pleats, C, leg, gait, links, sag, sin, cos, PI, lerp } from './kit.mjs';
import { hand5, sleeve } from './palm.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';
import { hash as hh } from './build.mjs';
import { deathFrames } from '../deaths.mjs';

export const NIGHT = tone('ink', 'ink3', 'ink2', 'ink1', 'ink0', 'ink0'), THREAD = 'crimson1';
export const COAT = mat('ink', 8, 7, 5, 3, 2), COATD = mat('slate', 6, 7, 8, 8, 8), APRON = mat('cloth', 0, 0, 1, 3, 4), APROND = mat('cloth', 1, 2, 3, 5, 6), SILV = mat('iron', 0, 1, 2, 4, 6, { shiny: 1 }), SILVD = mat('iron', 2, 3, 4, 6, 7, { shiny: 1 }), GLOVE = mat('cloth', 0, 1, 2, 4, 5), LINEN = mat('bone', 0, 1, 2, 4, 5), TROUS = mat('slate', 4, 5, 6, 7, 8);
export const f01 = (atk) => [atk === 0 || atk === 1, atk === 2], ga = (atk) => atk === 2 ? 1 : atk === 1 ? 0 : atk; // 0 and 1 the wind-up, 2 the blow
export function stars(F, id, seed, n, box, t = 0) { const [x0, y0, x1, y1] = box; for (let k = 0; k < n; k++) { const x = x0 + hh(k, 1, seed) * (x1 - x0), y = y0 + hh(k, 2, seed) * (y1 - y0), q = hh(k, 3, seed); F.dot(x, y, q > 0.82 ? 'cloth0' : q > 0.6 ? 'holy1' : q > 0.35 ? 'violet2' : 'slate3', id); if (q > 0.93 && Math.floor(t + k) % 2) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) F.dot(x + a, y + b, 'holy3', id); } }
export const thread = (F, pts, c = THREAD) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c1, d] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(c1 - a), Math.abs(d - b), 1)); for (let q = 0; q <= n; q++) F.dot(a + (c1 - a) * q / n, b + (d - b) * q / n, c); } };
export const along = (p, a) => (u, v = 0) => [p[0] + cos(a) * u - sin(a) * v, p[1] + sin(a) * u + cos(a) * v];

// A carving knife along a from the hand at p: l long, w deep, the edge on side e.
export function knife(F, p, a, l, w, o = {}) {
  const P = along(p, a), e = o.e || 1;
  F.piece(chain([[...P(-l * 0.2), 2.6], [...P(-l * 0.1), 2.1], [...P(l * 0.03), 2.5]]), C.woodD, { bev: 2 }); for (const u of [-0.16, -0.09, -0.02]) F.dot(...P(l * u), 'gold1');
  F.piece(chain([[...P(l * 0.05, -4 * e), 1.9], [...P(l * 0.05, 4 * e), 1.9]]), C.gold, { bev: 1.6 });
  const id = F.piece(poly([P(l * 0.06, -w * 0.3 * e), P(l * 0.72, -w * 0.34 * e), P(l * 0.92, -w * 0.06 * e), P(l, w * 0.5 * e), P(l * 0.86, w * 0.62 * e), P(l * 0.4, w * 0.72 * e), P(l * 0.1, w * 0.56 * e)]), SILV, { bev: w * 0.34 });
  F.line([P(l * 0.1, w * 0.18 * e), P(l * 0.74, w * 0.24 * e), P(l * 0.9, w * 0.34 * e)], 'iron4', id); if (o.red) for (let i = 0; i < 9; i++) { const u = 0.3 + hh(i, 4, 11) * 0.6; F.line([P(l * u, w * 0.66 * e), P(l * (u - 0.05), w * (0.3 + hh(i, 5, 11) * 0.3) * e)], i % 2 ? 'blood2' : 'blood3', id); }
  return id;
}
// A carving fork: two long prongs.
export function fork(F, p, a, l, o = {}) {
  const P = along(p, a), M = o.M || SILV, k = o.k || 1; F.piece(chain([[...P(-l * 0.22), 2.4 * k], [...P(0), 2 * k]]), C.woodD, { bev: 2 }); F.piece(chain([[...P(0), 1.8 * k], [...P(l * 0.5), 1.5 * k]]), M, { bev: 1.5 });
  F.piece(ell(P(l * 0.04), 2.6 * k, 2.6 * k), C.gold, { cast: 0, bev: 1.6 });
  for (const d of [-1, 1]) F.piece(chain([[...P(l * 0.48, 0), 1.5 * k], [...P(l * 0.56, d * 4 * k), 1.5 * k], [...P(l * 0.8, d * 4.4 * k), 1.2 * k], [...P(l, d * 3.6 * k), 0.6 * k]]), M, { bev: 1.3, cast: 0 });
}

// ================================================================= carver ===
// Tall and bent in a tailcoat and an apron to its shoes; over the empty collar a wheel of forks turns. Its knife is as long as itself.
export function carver(t = 0, atk = -1) {
  const F = new Fig(290, 222), cx = 140, gy = 212, G = gait(t, ga(atk), 7, 3, 9), [w, k] = f01(atk), s = G.s, y = G.B + PV(w, k, 3, 5, 0), X = PV(w, k, -11, 15, 0), bx = cx + X, sh = 86 + y, hip = 136 + y, top = sh - 40 + Math.round(s);
  // the wheel of forks behind the collar: a dark round of sky, a rim, twelve forks pointing out, hung on threads
  const ox = bx + 5 + PV(w, k, -4, 7, 0), oy = top + 6;
  for (const d of [-14, 0, 14]) thread(F, [[ox + d, oy - 20], [ox + d * 0.5, 0]]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + t * PI / 24, P = along([ox, oy], a), L = i % 2 ? 31 : 38, M = i % 2 ? SILVD : SILV; F.piece(chain([[...P(14), 1.3], [...P(L - 11), 1.1]]), M, { cast: 0, bev: 1.2 }); F.piece(poly([P(L - 12, -1), P(L - 9, -3.4), P(L - 7, -3.4), P(L - 7, 3.4), P(L - 9, 3.4), P(L - 12, 1)]), M, { cast: 0, bev: 1.2 }); for (const v of [-2.9, 0, 2.9]) F.piece(chain([[...P(L - 8, v), 0.75], [...P(L, v), 0.5]]), M, { cast: 0, bev: 0.8 }); }
  F.piece(ring([ox, oy], 17, 17, 3.4), C.gold, { bev: 1.7 }); F.piece(ring([ox, oy], 11, 11, 1.6), SILVD, { bev: 1, cast: 0 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 - t * PI / 24, P = along([ox, oy], a); F.piece(chain([[...P(5), 0.8], [...P(13), 1]]), SILVD, { cast: 0, bev: 1 }); }
  // tails of the coat
  for (const d of [-1, 1]) { const id = F.piece(poly([[cx - 4 + d * 4, hip - 12], [cx - 15 + d * 6, hip - 6], [cx - 27 + d * 8 - s * 3, hip + 26], [cx - 33 + d * 9 - s * 5, hip + 50], [cx - 21 + d * 9 - s * 4, hip + 54], [cx - 8 + d * 7 - s * 2, hip + 30]], { r: 1 }), d < 0 ? COATD : COAT, { bev: 5 }); F.fold([[cx - 9 + d * 5, hip - 4], [cx - 19 + d * 7 - s * 3, hip + 26], [cx - 25 + d * 9 - s * 4, hip + 48]], 1, id); }
  // the far arm with the fork
  const hf = PV(w, k, [bx + 34, sh + 16], [bx + 2, sh + 46], [bx + 33 + s, sh + 40 - s]), af = PV(w, k, -0.95, 0.9, -0.62); if (!k) fork(F, hf, af, 58);
  sleeve(F, [bx + 15, sh + 6], hf, { M: COATD, lin: LINEN, r: [7, 5.4], w: 6.6, drop: 2, side: 1, shift: 1, gap: 8, under: LINEN, ur: 3.6, hand: (h, a) => hand5(F, h, af + 1.5, GLOVE, { pose: 'grip', k: 1.15, s: -1, shift: 1 }) }); if (k) fork(F, hf, af, 58);
  // legs: striped trousers, long shoes
  const LG = { thigh: TROUS, shin: TROUS, boot: COAT, top: 0.8, r: [6.4, 5, 4], toe: 13, cuff: C.cream };
  leg(F, [cx + 7, hip], [cx + 9 + G.f.x, gy - 4 - G.f.up], { ...LG, shift: 1 }); leg(F, [cx - 6, hip], [cx - 5 + G.b.x, gy - 4 - G.b.up], LG);
  // body: waistcoat, coat, the apron over it
  const B = F.piece(poly([[bx - 21, sh + 5], [bx - 13, sh - 5], [bx + 12, sh - 6], [bx + 20, sh + 4], [bx + 17, sh + 24], [cx + 14, hip + 2], [cx - 14, hip + 2], [bx - 18, sh + 24]], { r: 3 }), COAT, { bev: 9 });
  F.fold([[bx - 14, sh + 8], [bx - 11, sh + 28], [cx - 11, hip - 4]], 1, B);
  const A = F.piece(poly([[bx - 7, sh + 6], [bx + 12, sh + 5], [bx + 13, sh + 26], [cx + 18, hip - 8], [cx + 21 - s, hip + 26], [cx + 20 - s * 2, gy - 15], [cx + 9 - s * 2, gy - 11], [cx - 4 - s * 2, gy - 14], [cx - 13 - s * 2, gy - 11], [cx - 15 - s, hip + 26], [cx - 13, hip - 8], [bx - 8, sh + 26]], { r: 1.6 }), APRON, { bev: 7, tex: pleats(cx + 3, hip - 4, gy, 12, 18, 4, 0.16) });
  for (const [x0, y0, x1, y1] of [[-7, 7, -13, -4], [12, 6, 11, -5]]) F.piece(chain([[bx + x0, sh + y0, 1.5], [bx + x1, sh + y1, 1.5]]), APROND, { cast: 0, bev: 1.2 });
  // what it has been wiped on: long smears of red, none of them round
  for (let i = 0; i < 15; i++) { const x = cx - 10 + hh(i, 1, 23) * 26, q = hip + 2 + hh(i, 2, 23) * 46, l = 5 + hh(i, 3, 23) * 14; F.line([[x, q], [x + 2 - s, q + l * 0.5], [x + 1 - s * 1.4, q + l]], i % 3 ? 'blood2' : 'blood3', A); if (i % 2) F.line([[x + 1, q + 1], [x + 3 - s, q + l * 0.6]], 'blood1', A); }
  for (let i = 0; i < 4; i++) F.line([[bx - 1 + i * 2.4, sh + 15 + i], [bx + 3 + i * 2.2, sh + 24 + i * 2]], i % 2 ? 'blood2' : 'blood3', A);
  // belt with steel and two small knives
  F.piece(chain([[cx - 14, hip - 7, 2.2], [cx + 2, hip - 5, 2.4], [cx + 17, hip - 8, 2.2]]), C.leatherD, { bev: 2 }); F.piece(rect(cx - 2, hip - 8.6, 7, 6.6, 1), C.gold, { bev: 1.6 });
  for (const [x, l, M] of [[-10, 21, SILVD], [-6, 15, SILV], [12, 24, SILV]]) { F.piece(chain([[cx + x, hip - 5, 1.8], [cx + x - s * 0.5, hip + 2, 1.6]]), C.wood, { cast: 1 }); F.piece(poly([[cx + x - 1.8 - s * 0.5, hip + 2], [cx + x + 2 - s * 0.5, hip + 2], [cx + x + 1.6 - s, hip + l - 5], [cx + x - 0.6 - s, hip + l]]), M, { bev: 1.3 }); }
  // the collar: two stiff wings round nothing, a bow tie
  { const V = F.piece(ell([bx + 1, sh - 7], 9, 4), NIGHT, { flat: true, line: 'cloth2' }); stars(F, V, 19, 8, [bx - 7, sh - 10, bx + 9, sh - 4], t); F.piece(poly([[bx - 9, sh - 9], [bx - 11, sh - 1], [bx - 2, sh + 3], [bx + 1, sh - 2], [bx - 4, sh - 3]], { r: 0.8 }), LINEN, { bev: 2 }); F.piece(poly([[bx + 11, sh - 10], [bx + 14, sh - 2], [bx + 5, sh + 3], [bx + 1, sh - 2], [bx + 6, sh - 3]], { r: 0.8 }), LINEN, { bev: 2 }); F.piece(poly([[bx + 1, sh + 1], [bx - 8, sh - 3], [bx - 8, sh + 6]], { r: 1 }), C.crimson, { bev: 2 }); F.piece(poly([[bx + 2, sh + 1], [bx + 11, sh - 3], [bx + 11, sh + 6]], { r: 1 }), C.crimson, { bev: 2 }); F.piece(ell([bx + 1.5, sh + 1.4], 2, 2.4), C.crimsonD, { bev: 1.4 }); }
  // the near arm with the knife
  const hn = PV(w, k, [bx - 26, sh - 16], [bx + 40, sh + 42], [bx + 21 + s * 2, sh + 48 + s]), an = PV(w, k, -2.1, 0.34, 0.12 + s * 0.02);
  if (!w) knife(F, hn, an, 92, 17, { red: true });
  sleeve(F, [bx - 15, sh + 7], hn, { M: COAT, lin: LINEN, r: [8, 6], w: 7.6, drop: 3, side: w ? -1 : 1, gap: 8.5, under: LINEN, ur: 4, hand: (h, a) => { if (w) knife(F, hn, an, 92, 17, { red: true, e: -1 }); hand5(F, h, an + 1.5, GLOVE, { pose: 'grip', k: 1.3, s: -1 }); } });
  F.piece(poly([[bx - 24, sh + 5], [bx - 17, sh - 4], [bx - 8, sh - 1], [bx - 7, sh + 8], [bx - 15, sh + 12]], { r: 3 }), COAT, { bev: 4 }); for (let i = 0; i < 3; i++) F.piece(ell([bx - 20 + i * 4.4, sh + 10 - i * 0.6], 1.6, 1.6), C.gold, { cast: 0, bev: 1.2 });
  return F.frame(cx, gy);
}
// ================================================================= tapers ===
// The Three Candles: a column of wax as tall as a gate on a brass dish, with two arms that have run down it and set. Its flame is all the head it has.
// hue 0 ivory, 1 red, 2 black; st how far it has burnt down (0 tall, 1, 2 a stump); lit false: out, a thread of smoke.
const WAX3 = [mat('bone', 0, 0, 1, 3, 4), mat('crimson', 1, 2, 3, 5, 6), mat('slate', 3, 4, 6, 7, 8)], WAXD3 = [mat('bone', 1, 2, 3, 4, 6), mat('crimson', 2, 3, 5, 6, 7), mat('slate', 5, 6, 7, 8, 8)];
export function taper(hue, st, t = 0, atk = -1, lit = true) {
  const F = new Fig(120, 190), cx = 60, gy = 180, [w, k] = f01(atk), s = sin(t * PI / 2), c = cos(t * PI / 2), M = WAX3[hue], D = WAXD3[hue], H = [104, 76, 46][st] + PV(w, k, 8, -5, Math.round(s)), r = [15, 17, 20][st], top = gy - 10 - H, lean = PV(w, k, -6, 8, s * 1.2), at = (u) => cx + lean * u * u;
  // the dish it slides on
  F.piece(ell([cx, gy - 5], 32, 9), C.goldD, { bev: 3 }); F.piece(ell([cx, gy - 7.4], 28, 6.6), C.bronze, { bev: 2, cast: 0 }); F.piece(ring([cx + 35, gy - 5], 6, 5, 2), C.goldD, { bev: 1.4 });
  F.piece(poly([[cx - 27, gy - 7], [cx - 22, gy - 13], [cx - 8, gy - 16], [cx + 10, gy - 16], [cx + 23, gy - 13], [cx + 27, gy - 7], [cx + 12, gy - 3], [cx - 10, gy - 3]], { smooth: true }), D, { bev: 4, cast: 0 });
  // the column, fluted, leaning a little as it goes
  const L = [], R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, rr = r * (1.16 - 0.24 * u) + (i % 2 ? 0.8 : -0.4); L.push([at(u) - rr, gy - 10 - H * u]); R.push([at(u) + rr, gy - 10 - H * u]); }
  const B = F.piece(poly([...L, [at(1) - r * 0.5, top - 4], [at(1) + r * 0.3, top - 1], ...R.reverse()], { r: 1.6 }), M, { bev: 9 });
  for (const q of [-0.5, -0.1, 0.42]) F.fold(Array.from({ length: 6 }, (_, i) => [at(i / 6) + q * r * 1.5, gy - 13 - (H - 8) * i / 6]), 1, B);
  // wax that has run down it, ending in drops
  for (let i = 0; i < 9; i++) { const u = (hh(i, 1, 31 + hue) * 2 - 1) * 0.94, l = H * (0.2 + hh(i, 2, 31 + hue) * 0.62), x = at(0.96) + u * r, y1 = top + l + (i % 3 === 0 ? PV(w, k, 0, 3, s * 1.4) : 0), rr = 1.8 + hh(i, 3, 31) * 1.3; F.piece(chain([[x, top + 1, rr + 0.4], [lerp([x], [at(1 - l / H) + u * r * 1.05], 0.6)[0], top + l * 0.5, rr], [at(Math.max(0, 1 - l / H)) + u * r * 1.08, y1, rr + 0.9]]), M, { bev: 2, cast: 1 }); }
  // a band of old seals round its middle, and the thread it was hung by
  if (st < 2) { const y = gy - 10 - H * 0.42, x = at(0.42); F.piece(chain([[x - r * 1.04, y - 1, 1.5], [x, y + 3, 1.7], [x + r * 1.06, y - 1, 1.5]]), hue === 1 ? C.goldD : C.crimsonD, { bev: 1.4 }); F.piece(poly([[x - 4, y], [x + 4, y], [x + 6, y + 15], [x + 1, y + 12], [x - 4, y + 16]], { r: 0.6 }), hue === 1 ? C.gold : C.crimson, { bev: 2 }); F.piece(ell([x + 0.5, y + 2], 4, 3.6), C.gold, { bev: 2 }); F.line([[x - 1, y + 2], [x + 2, y + 2]], 'gold6'); }
  // arms: runs of wax that left the column and set as hands
  if (st < 2) for (const d of [-1, 1]) { const y0 = top + 22 + st * 2, sh = [at(0.8) + d * (r - 2), y0], h = [at(0.8) + d * (r + PV(w, k, 9, 20, 13 + c * d)), y0 + PV(w, k, -32, 4, 20 + s * d)], e = [at(0.8) + d * (r + PV(w, k, 15, 12, 14)), y0 + PV(w, k, -6, 10, 7)]; F.limb(() => { F.piece(chain([[...sh, 5], [...e, 3.8], [...h, 3]]), M, { bev: 3, shift: d > 0 ? 1 : 0 }); F.piece(chain([[...lerp(sh, e, 0.7), 1.8], [lerp(sh, e, 0.7)[0], lerp(sh, e, 0.7)[1] + 9, 1.3]]), M, { bev: 1.4, cast: 0 }); F.piece(chain([[...e, 1.8], [e[0] - d, e[1] + 11, 1.2]]), M, { bev: 1.4, cast: 0 }); }); hand5(F, h, Math.atan2(h[1] - e[1], h[0] - e[0]), M, { k: 0.95, s: d, pose: PV(w, k, 1, 1, 0) > 0.5 ? 'spread' : 'rest', shift: d > 0 ? 1 : 0 }); }
  // the cup at the top, the wick, the flame
  F.piece(ell([at(1), top], r * 0.9, 4), D, { bev: 2 }); F.piece(ell([at(1), top + 0.6], r * 0.6, 2.2), lit ? C.hot : C.inkD, { flat: true, cast: 0, line: false }); F.piece(chain([[at(1), top + 1, 1.1], [at(1) + 1.4, top - 7, 0.9]]), C.inkD, { cast: 0 });
  const fx = at(1) + 1;
  if (lit) { const z = PV(w, k, 1.5, 1.2, 1) * [1, 1.06, 1.12][st], fl = (q, W, hgt, ph) => { const P = (u, v) => [fx + u * W * z + sin(t * PI / 2 + ph + v * 2.2) * 2.4 * v, top - 3 - v * hgt * z]; return poly([P(-0.5, 0), P(-1, 0.24), P(-0.72, 0.5), P(-0.34, 0.76), P(0.1, 1), P(0.36, 0.7), P(0.84, 0.48), P(1, 0.22), P(0.5, 0)], { smooth: true }); };
    F.piece(fl(0, 11, 42, 0), C.ember, { bev: 5, line: 'ember3' }); F.piece(fl(0, 7.4, 29, 0.6), C.hot, { bev: 3, cast: 0, line: false }); F.piece(fl(0, 3.8, 15, 1.1), tone('cloth', 'cloth0', 'cloth0', 'bone0', 'bone0', 'bone1'), { bev: 2, cast: 0, line: false }); }
  else for (let i = 0; i < 16; i++) { const v = i / 16; F.dot(fx + 1 + sin(v * 7 + t * PI / 2) * 3 * v, top - 8 - v * 26, i % 3 ? 'slate3' : 'slate1'); }
  return F.frame(cx, gy);
}

// ============================================================= cupbearers ===
// Two footmen in livery, one red, one black. What stands in the collar is the jug they serve from, and it has run over: coat, ruff and gloves are wet.
export function bearer(red, t = 0, atk = -1) {
  const F = new Fig(190, 168), cx = 88, gy = 158, G = gait(t, ga(atk), 6, 2.6, 7), [w, k] = f01(atk), s = G.s, y = G.B, X = PV(w, k, -6, 13, 0), bx = cx + X, sh = 72 + y + PV(w, k, 0, 7, 0), hip = 108 + y, LV = red ? C.crimson : mat('slate', 4, 5, 7, 8, 8), LVD = red ? C.crimsonD : mat('slate', 6, 7, 8, 8, 8), TR = red ? C.gold : SILV, WN = red ? 'blood' : 'violet', wine = red ? mat('blood', 1, 2, 3, 5, 6) : mat('ink', 7, 5, 3, 2, 1), BR = mat('cloth', 1, 2, 3, 5, 6), W1 = red ? 'blood1' : 'violet3', W2 = red ? 'blood3' : 'violet5';
  // the far arm: a napkin over it, a goblet held up
  const hf = PV(w, k, [bx + 28, sh - 12], [bx + 35, sh + 6], [bx + 29, sh + 16 + s]);
  for (const d of [1, -1]) { const id = F.piece(poly([[cx - 2, hip - 12], [cx - 13 + d, hip - 6], [cx - 21 + d * 5 - s * 3, hip + 14], [cx - 24 + d * 6 - s * 4, hip + 27], [cx - 13 + d * 6 - s * 3, hip + 25], [cx - 3 + d * 4, hip + 8]], { r: 1 }), d > 0 ? LVD : LV, { bev: 4 }); F.line([[cx - 20 + d * 5 - s * 3, hip + 13], [cx - 22 + d * 6 - s * 4, hip + 25]], red ? 'gold2' : 'iron1', id); }
  sleeve(F, [bx + 11, sh + 5], hf, { M: LVD, lin: LINEN, trim: TR, r: [6, 4.8], w: 6.2, drop: 2, side: 1, shift: 0, gap: 7, under: LINEN, ur: 3, hand: (h, a) => hand5(F, h, a, GLOVE, { pose: 'grip', k: 0.95, s: -1, shift: 1 }) });
  { const [x, q] = [hf[0] + 4, hf[1] - 4]; F.piece(chain([[x, q + 6, 1.3], [x, q - 5, 1.3]]), TR, { bev: 1.2 }); F.piece(ell([x, q + 7], 5, 1.9), TR, { bev: 1.4 }); F.piece(poly([[x - 7, q - 16], [x + 7, q - 16], [x + 5, q - 7], [x + 1, q - 4], [x - 1, q - 4], [x - 5, q - 7]], { r: 1 }), TR, { bev: 3 }); F.piece(ell([x, q - 16], 6.6, 2), wine, { flat: true, cast: 0 }); F.line([[x - 5, q - 12], [x + 5, q - 12]], red ? 'gold5' : 'iron5'); F.piece(chain([[x + 6.4, q - 15, 0.9], [x + 7, q - 7 + s, 1.3]]), wine, { cast: 0, bev: 1 }); }
  // white stockings, breeches, buckled shoes
  const LG = { thigh: BR, shin: GLOVE, boot: null, r: [5.6, 4.2, 3], toe: 9, foot: COAT };
  leg(F, [cx + 5, hip], [cx + 7 + G.f.x, gy - 3 - G.f.up], { ...LG, shift: 1 }); leg(F, [cx - 5, hip], [cx - 4 + G.b.x, gy - 3 - G.b.up], LG); for (const [x, q] of [[cx + 12 + G.f.x, G.f.up], [cx + 1 + G.b.x, G.b.up]]) F.piece(rect(x - 2, gy - 6 - q, 4, 3.4, 0.6), TR, { cast: 0, bev: 1 });
  for (const [x, l] of [[cx + 6 + G.f.x * 0.5, 1], [cx - 5 + G.b.x * 0.5, 0]]) F.piece(chain([[x - 4, hip + 21, 1.4], [x + 4, hip + 21.6, 1.4]]), TR, { cast: 0, shift: l, bev: 1.2 });
  // the coat: wide skirts, frogging, a waistcoat under it, wet down the front
  const B = F.piece(poly([[bx - 16, sh + 4], [bx - 10, sh - 4], [bx + 10, sh - 4], [bx + 15, sh + 4], [bx + 13, sh + 18], [cx + 12, hip - 6], [cx + 19 - s, hip + 13], [cx + 8 - s, hip + 17], [cx + 3, hip + 4], [cx - 5, hip + 17], [cx - 18 - s, hip + 14], [cx - 12, hip - 6], [bx - 13, sh + 18]], { r: 2 }), LV, { bev: 7 });
  F.fold([[bx - 10, sh + 8], [cx - 9, hip - 8], [cx - 14 - s, hip + 12]], 1, B); F.fold([[cx + 9, hip - 4], [cx + 14 - s, hip + 12]], 1, B);
  F.piece(poly([[bx - 4, sh + 1], [bx + 7, sh + 1], [cx + 7, hip - 6], [cx + 5, hip + 3], [cx - 3, hip + 3], [cx - 5, hip - 6]], { r: 0.8 }), BR, { on: B, bev: 2, cast: 0 }); for (let i = 0; i < 5; i++) { F.dot(bx + 2, sh + 7 + i * 6, red ? 'gold1' : 'iron1'); for (const d of [-1, 1]) F.line([[bx + 1.5 + d * 6.5, sh + 7 + i * 5], [bx + 1.5 + d * 11, sh + 6 + i * 5]], red ? 'gold2' : 'iron2', B); }
  for (const [x, l] of [[-1, 30], [1.5, 44], [4, 24], [-3, 15]]) { F.piece(chain([[bx + x, sh + 2, 1.3], [lerp([bx], [cx], 0.6)[0] + x, sh + l * 0.6, 1.2], [cx + x, sh + l + s, 1.6]]), wine, { cast: 0, bev: 1.2, line: false }); F.dot(cx + x, sh + l + 1 + s, W1); }
  // the ruff and the jug that stands in it
  const jx = bx + 1, jy = sh - 5, ja = PV(w, k, -0.16, 0.95, sin(t * PI / 2) * 0.03), J = (u, v) => [jx + cos(ja) * u + sin(ja) * v, jy + sin(ja) * u - cos(ja) * v];
  for (let i = 0; i < 9; i++) { const a = i / 8 * PI, q = [bx + 1 - cos(a) * 14, sh - 3 + sin(a) * 4.6]; F.piece(ell(q, 3.3, 4), LINEN, { bev: 1.8, cast: 1, shift: i % 2 }); }
  F.piece(chain([[...J(-9, 32), 1.9], [...J(-19, 31), 1.9], [...J(-21, 20), 1.9], [...J(-11, 9), 1.9]]), TR, { bev: 1.6 }); // its handle, a bent one
  const jg = F.piece(poly([J(-6, 0), J(-12, 8), J(-14, 17), J(-9, 27), J(-7, 35), J(-10, 41), J(3, 39), J(17, 46, 1), J(10, 35), J(8, 27), J(13, 17), J(11, 8), J(6, 0)], { smooth: true }), red ? C.gold : SILV, { bev: 6 });
  F.line([J(-11, 23), J(0, 21), J(11, 23)], red ? 'gold5' : 'iron5', jg); F.line([J(-13, 14), J(0, 11), J(13, 14)], red ? 'gold5' : 'iron5', jg); for (let i = -2; i <= 2; i++) F.line([J(i * 4.4, 20), J(i * 5, 13)], red ? 'gold4' : 'iron4', jg);
  F.piece(poly([J(-7, 39.6), J(3, 37.6), J(14, 44), J(8, 36.6), J(-5, 37)]), wine, { flat: true, cast: 0, line: false, on: jg });
  if (k) { const p0 = J(16, 45), pts = [[...p0, 2.4], [p0[0] + 7, p0[1] + 12, 2.6], [p0[0] + 11, p0[1] + 34, 2.8], [p0[0] + 12, gy - 6, 3.4]]; F.piece(chain(pts), wine, { bev: 2, line: W2 }); F.line([[p0[0] + 7, p0[1] + 14], [p0[0] + 11, p0[1] + 40]], W1); F.piece(ell([p0[0] + 12, gy - 3], 12, 3.6), wine, { bev: 2, cast: 0, line: W2 }); } else F.piece(chain([[...J(16, 44), 1.1], [J(16, 44)[0] + 0.6, J(16, 44)[1] + 7 + s * 2, 1.5]]), wine, { cast: 0, bev: 1 });
  // the near arm, folded behind the back at rest, out for balance in a blow
  const hn = PV(w, k, [bx - 24, sh + 8], [bx - 31, sh + 12], [bx - 1, sh + 35 - s]);
  sleeve(F, [bx - 12, sh + 6], hn, { M: LV, lin: LINEN, trim: TR, r: [6.6, 5.2], w: 6.6, drop: 3, side: PV(w, k, 1, 1, 1), gap: 7, under: LINEN, ur: 3.2, hand: (h, a) => hand5(F, h, a, GLOVE, { pose: PV(w, k, 1, 1, 0) > 0.5 ? 'spread' : 'rest', k: 1.05, s: -1 }) });
  F.piece(ell([bx - 13, sh + 3], 7, 5.4), TR, { bev: 3 }); for (let i = 0; i < 6; i++) F.piece(chain([[bx - 19 + i * 2.4, sh + 6, 0.9], [bx - 20 + i * 2.5 - s * 0.5, sh + 13, 0.9]]), TR, { cast: 0, bev: 0.8 });
  return F.frame(cx, gy);
}

// ================================================================== chair ===
// A chair laid for somebody who never came. A napkin is tied round nobody; a knife and a spoon are held upright by two gloves.
export function chair(t = 0, atk = -1, sit = 0) {
  const F = new Fig(190, 196), cx = 92, gy = 184, [w, k] = f01(atk), u = atk < 0 && !sit ? (t % 2) / 2 : 0, hop = atk < 0 && !sit ? Math.round(sin(u * PI) * 9) : Math.round(PV(w, k, 15, 0, 0)), rot = PV(w, k, -0.17, 0.05, sit ? 0.05 : (t < 2 ? 1 : -1) * sin(u * PI) * 0.045), s = sin(t * PI / 2);
  const ca = cos(rot), sa = sin(rot), P = (x, y) => [cx + x * ca - y * sa, gy - hop + x * sa + y * ca], R = (pts, o) => poly(pts.map(([x, y, z]) => [...P(x, y), ...(z == null ? [] : [z])]), o), WD = mat('wood', 2, 4, 5, 7, 8), WDD = mat('wood', 4, 5, 6, 8, 8), VEL = mat('crimson', 2, 3, 5, 6, 7), sg = sit ? 4 : 0;
  // back legs
  for (const x of [-21, 27]) F.piece(chain([[...P(x, -50), 3.4], [...P(x + (x < 0 ? -3 : 3), -16), 2.8], [...P(x + (x < 0 ? -6 : 7), -8), 3.4]]), WDD, { bev: 2.4 });
  // the back: two posts, a pointed crown of carved leaves, velvet with nails round it
  const bk = F.piece(R([[-27, -52], [-29, -118], [-24, -136], [-12, -144], [3, -160, 1], [18, -144], [30, -136], [35, -118], [33, -52]], { r: 2 }), WD, { bev: 5 });
  for (const x of [-28, 34]) { F.piece(chain([[...P(x, -52), 3.8], [...P(x - (x < 0 ? 1 : -1), -124), 3.6], [...P(x, -140), 3]]), WD, { bev: 3 }); F.piece(ell(P(x, -145), 4.6, 5.6), C.goldD, { bev: 3 }); F.piece(ell(P(x, -152), 2, 3), C.goldD, { bev: 1.6, cast: 0 }); for (const y of [-70, -92, -114]) F.piece(chain([[...P(x - 4, y), 1.3], [...P(x + 4, y), 1.3]]), C.goldD, { bev: 1, cast: 0 }); }
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) F.piece(R([[3 + d * (4 + i * 8), -147 + i * 4], [3 + d * (10 + i * 8), -155 + i * 5], [3 + d * (13 + i * 8), -143 + i * 4], [3 + d * (7 + i * 8), -139 + i * 4]], { smooth: true }), i % 2 ? WD : WDD, { bev: 2, cast: 1 });
  F.piece(R([[3, -172, 1], [8, -157], [3, -148], [-2, -157]]), C.goldD, { bev: 2.4 });
  const v = F.piece(R([[-20, -56], [-21, -116], [-14, -130], [3, -138], [20, -130], [27, -116], [26, -56]], { r: 2 }), VEL, { bev: 7 }); for (let i = 0; i < 9; i++) for (const x of [-18.6, 24.6]) F.dot(...P(x, -60 - i * 6.6), 'gold2', v);
  for (const [x, y] of [[-8, -112], [14, -112], [3, -124], [-10, -88], [16, -88], [3, -100]]) { F.line([P(x - 4, y - 3), P(x, y), P(x + 4, y - 3)], 'crimson7', v); F.dot(...P(x, y), 'gold3', v); }
  // seat, apron, front legs with claws
  F.piece(R([[-32, -55], [38, -55], [42, -42], [-37, -42]], { r: 2 }), VEL, { bev: 4 }); F.piece(R([[-37, -45], [42, -45], [41, -35], [22, -33], [3, -28], [-16, -33], [-36, -35]], { r: 1 }), WD, { bev: 3 }); for (let i = 0; i < 9; i++) F.dot(...P(-31 + i * 8.4, -41), 'gold2');
  for (const x of [-32, 37]) { const d = x < 0 ? -1 : 1; F.piece(chain([[...P(x, -40), 4.6], [...P(x + d * 3, -24), 3.4], [...P(x - d * 1, -10), 2.8], [...P(x + d * 3, -2), 3.8]]), WD, { bev: 3 }); for (const q of [-3, 0, 3]) F.piece(chain([[...P(x + d * 3 + q, -2), 1.6], [...P(x + d * 3 + q * 1.7, 1.4), 1]]), C.goldD, { bev: 1, cast: 0 }); }
  // the napkin: tied round a neck that is not there, hanging over nobody's chest
  { const yy = -104 + sg, q = PV(w, k, -3, 5, s * 1.4), N = F.piece(R([[-9, yy], [3, yy + 4], [15, yy], [22, yy + 18], [17 + q, yy + 43], [3 + q, yy + 53], [-11 + q, yy + 43], [-16, yy + 18]], { r: 2 }), APRON, { bev: 6 }); F.fold([P(-4, yy + 5), P(-7 + q, yy + 40)], 1, N); F.fold([P(3, yy + 6), P(3 + q, yy + 48)], 1, N); F.fold([P(10, yy + 5), P(12 + q, yy + 40)], 1, N); F.line([P(-12 + q, yy + 39), P(3 + q, yy + 49), P(17 + q, yy + 39)], 'crimson2', N); for (let i = 0; i < 4; i++) F.line([P(5 + i * 2, yy + 12 + i * 4), P(6 + i * 2 + q * 0.5, yy + 22 + i * 5)], 'blood2', N);
    F.piece(chain([[...P(-10, yy - 2), 2.2], [...P(3, yy + 3), 2.5], [...P(16, yy - 2), 2.2]]), APROND, { bev: 1.8 }); for (const d of [-1, 1]) F.piece(R([[3 + d * 15, yy - 3], [3 + d * 25, yy - 12 - s], [3 + d * 29, yy - 2], [3 + d * 20, yy + 2]], { r: 1 }), APRON, { bev: 2 }); }
  // arm rests, the gloves on them, what they hold
  for (const d of [-1, 1]) { const x = 3 + d * 34, y = -74, hy = y - 5 + PV(w, k, -13, 7, 0) + sg; F.piece(chain([[...P(3 + d * 31, -46), 2.8], [...P(x + d * 4, y + 6), 2.8]]), WD, { bev: 2 }); F.piece(chain([[...P(3 + d * 29, y - 2), 3.2], [...P(x + d * 7, y), 3.4]]), WD, { bev: 2.4 }); F.piece(ell(P(x + d * 9, y + 1), 4.4, 4.4), C.goldD, { bev: 2.6 });
    const h = P(x + d * 6, hy), a = rot - PI / 2 + d * PV(w, k, 0.3, 0.5, 0.05), Q = along(h, a); if (d < 0) { F.piece(chain([[...Q(-16), 1.6], [...Q(20), 1.3]]), SILV, { bev: 1.4 }); F.piece(poly([Q(18, -3), Q(25, -5.4), Q(35, -4.4), Q(40, 0), Q(35, 4.4), Q(25, 5.4), Q(18, 3)], { smooth: true }), SILV, { bev: 3 }); F.fold([Q(23, -2), Q(34, -2)], 1); } else { F.piece(chain([[...Q(-16), 2], [...Q(6), 1.7]]), C.boneD || LINEN, { bev: 1.6 }); F.piece(poly([Q(7, -2.6), Q(35, -3), Q(43, 1.6), Q(34, 3), Q(7, 2.4)]), SILV, { bev: 2 }); }
    F.piece(poly([P(x + d * 2, hy + 4), P(x + d * 11, hy + 4), P(x + d * 12, hy + 11), P(x + d * 1, hy + 11)], { r: 1 }), LINEN, { bev: 2 }); hand5(F, h, a + 1.5, GLOVE, { pose: 'grip', k: 1.2, s: -1, shift: d > 0 ? 1 : 0 }); }
  return F.frame(cx, gy);
}

// =================================================================== host ===
// Whoever gives the dinner: seen from the table up, as wide as a house front. Its head is a silver dome, served on its own collar. open: the dome lifted.
export function host(t = 0, open = 0) {
  const F = new Fig(400, 262), cx = 200, gy = 256, s = Math.round(sin(t * PI / 2) * 1.4), VEST = mat('crimson', 3, 4, 5, 6, 7), sh = 154 + s;
  // the chair behind it, a gate of carved wood
  const WD = mat('wood', 5, 6, 7, 8, 8); F.piece(poly([[cx - 92, gy], [cx - 96, 86], [cx - 78, 56], [cx - 40, 48], [cx, 28], [cx + 40, 48], [cx + 78, 56], [cx + 96, 86], [cx + 92, gy]], { r: 4 }), WD, { bev: 9 }); F.piece(poly([[cx - 80, gy], [cx - 82, 92], [cx - 66, 68], [cx - 30, 60], [cx, 44], [cx + 30, 60], [cx + 66, 68], [cx + 82, 92], [cx + 80, gy]], { r: 4 }), mat('crimson', 5, 6, 7, 8, 8), { bev: 8 }); for (let i = 0; i < 14; i++) for (const d of [-1, 1]) F.dot(cx + d * 78, 96 + i * 10, 'gold3'); for (const d of [-1, 1]) { F.piece(ell([cx + d * 94, 70], 10, 13), C.goldD, { bev: 6 }); F.piece(ell([cx + d * 94, 54], 4, 6), C.goldD, { bev: 3, cast: 0 }); }
  // shoulders and chest
  const B = F.piece(poly([[cx - 176, gy], [cx - 172, sh + 50], [cx - 150, sh + 14], [cx - 104, sh - 8], [cx - 46, sh - 18], [cx + 46, sh - 18], [cx + 104, sh - 8], [cx + 150, sh + 14], [cx + 172, sh + 50], [cx + 176, gy]], { r: 8 }), COAT, { bev: 30 });
  for (const d of [-1, 1]) { F.fold([[cx + d * 118, sh + 8], [cx + d * 128, sh + 50], [cx + d * 122, gy]], 1, B); F.fold([[cx + d * 90, sh + 2], [cx + d * 84, sh + 50], [cx + d * 78, gy]], 1, B); F.fold([[cx + d * 150, sh + 30], [cx + d * 154, gy]], 1, B); }
  F.piece(poly([[cx - 40, sh - 14], [cx + 40, sh - 14], [cx + 46, gy], [cx - 46, gy]], { r: 2 }), VEST, { bev: 8 }); for (let i = 0; i < 5; i++) { F.piece(ell([cx + 2, sh + 22 + i * 18], 4, 4), C.gold, { bev: 2.4 }); for (const d of [-1, 1]) F.line([[cx + d * 14, sh + 14 + i * 18], [cx + d * 24, sh + 20 + i * 18], [cx + d * 34, sh + 14 + i * 18]], 'crimson4'); }
  for (const d of [-1, 1]) F.piece(poly([[cx + d * 20, sh - 18], [cx + d * 54, sh - 22], [cx + d * 84, sh + 20], [cx + d * 66, sh + 26], [cx + d * 72, sh + 42], [cx + d * 44, gy], [cx + d * 36, gy], [cx + d * 30, sh + 20]], { r: 1.6 }), COATD, { bev: 5 });
  // medals: spoons, each on its ribbon
  for (let i = 0; i < 5; i++) { const x = cx - 142 + i * 11, y = sh + 34 + (i % 2) * 2; F.piece(rect(x - 3, y, 6, 11, 0.5), i % 2 ? C.crimson : C.gold, { bev: 1.6 }); F.piece(ell([x, y + 15], 3.4, 4.4), SILV, { bev: 2.4 }); F.piece(chain([[x, y + 19, 1.1], [x, y + 30, 1.1]]), SILV, { bev: 1, cast: 0 }); }
  // napkin in the collar, the collar itself, a chain of office made of rings for napkins
  { const N = F.piece(poly([[cx - 40, sh - 12], [cx + 40, sh - 12], [cx + 47, sh + 52 + s], [cx + 30, sh + 58 + s], [cx + 8, sh + 55 + s], [cx - 14, sh + 59 + s], [cx - 47, sh + 53 + s]], { r: 1.4 }), APRON, { bev: 7 }); for (const q of [0.5, 0.8]) F.line([[cx - 46 * (0.9 + q * 0.08), sh + 52 * q], [cx, sh + 54 * q], [cx + 46 * (0.9 + q * 0.08), sh + 52 * q]], q > 0.6 ? 'crimson2' : 'crimson4', N); for (const x of [-22, 3, 24]) F.fold([[cx + x, sh + 2], [cx + x * 1.15, sh + 50 + s]], 1, N); for (let i = 0; i < 7; i++) F.line([[cx + 12 + i * 3, sh + 8 + i * 3], [cx + 14 + i * 3, sh + 20 + i * 3]], i % 2 ? 'blood2' : 'blood3', N); } // a square napkin with a red border, not a beard
  for (let i = 0; i < 31; i++) { const q = sag([cx - 104, sh - 4], [cx + 104, sh - 4], 84, 30)[i]; F.piece(ring([q[0], q[1]], 5, 5, 2), i % 2 ? C.gold : SILV, { bev: 1.6 }); }
  F.piece(ell([cx, sh - 18], 50, 12), NIGHT, { flat: true, line: 'cloth3' }); for (const d of [-1, 1]) F.piece(poly([[cx + d * 50, sh - 26], [cx + d * 53, sh - 10], [cx + d * 30, sh - 1], [cx + d * 3, sh - 3], [cx + d * 3, sh - 12], [cx + d * 30, sh - 12]], { r: 1 }), LINEN, { bev: 3 }); for (const d of [-1, 1]) { const id = F.piece(poly([[cx, sh + 1], [cx + d * 30, sh - 11], [cx + d * 33, sh + 4], [cx + d * 28, sh + 15]], { r: 2 }), C.crimson, { bev: 5 }); F.fold([[cx + d * 7, sh + 1], [cx + d * 22, sh - 3]], 1, id); F.fold([[cx + d * 7, sh + 4], [cx + d * 20, sh + 7]], 1, id); } F.piece(ell([cx, sh + 1], 6, 8), C.crimsonD, { bev: 3 });
  // the plate the dome stands on, and the dome
  const py = sh - 26; F.piece(ell([cx, py + 3], 58, 11), SILVD, { bev: 4 }); F.piece(ell([cx, py], 55, 9), SILV, { bev: 3, cast: 0 }); F.piece(ell([cx, py - 1], 44, 6), open ? NIGHT : SILVD, { bev: 2, cast: 0, flat: !!open });
  const o = open * 34, dy = py - 4 - o;
  if (open) { const id = F.piece(poly([[cx - 42, py], [cx - 46, dy], [cx + 46, dy], [cx + 42, py], [cx + 20, py + 5], [cx - 20, py + 5]]), NIGHT, { flat: true, line: false, cast: 0 }); stars(F, id, 41, 60 * open, [cx - 46, dy, cx + 46, py + 5], t); for (let i = 0; i < 9; i++) { const x = cx - 38 + i * 9.5, l = 8 + hh(i, 1, 43) * 14; F.line([[x, dy], [x + sin(t * PI / 2 + i) * 2, dy + l]], i % 2 ? 'crimson1' : 'crimson3', id); } }
  const DM = F.piece(poly([[cx - 47, dy + 3], [cx - 46, dy - 14], [cx - 38, dy - 34], [cx - 22, dy - 48], [cx, dy - 54], [cx + 22, dy - 48], [cx + 38, dy - 34], [cx + 46, dy - 14], [cx + 47, dy + 3]], { r: 3 }), SILV, { bev: 26 });
  for (const q of [[-30, 0.62], [-15, 0.86], [15, 0.86], [30, 0.62]]) F.line(Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [cx + q[0] * Math.sqrt(1 - v * v * 0.94) * 1.2, dy - 8 - v * 42]; }), 'iron3', DM); F.line([[cx - 45, dy - 10], [cx, dy - 5], [cx + 45, dy - 10]], 'iron5', DM); F.line([[cx - 44, dy - 15], [cx, dy - 10], [cx + 44, dy - 15]], 'iron4', DM);
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; F.dot(cx + u * 40, dy - 7 + (1 - u * u) * 4, 'gold1', DM); }
  F.piece(chain([[cx - 50, dy + 3, 3], [cx, dy + 7, 3.2], [cx + 50, dy + 3, 3]]), C.gold, { bev: 2.4 }); F.piece(chain([[cx, dy - 52, 4], [cx, dy - 60, 2.6]]), C.gold, { bev: 2.4 }); F.piece(ring([cx, dy - 66], 7, 6, 2.4), C.gold, { bev: 1.8 });
  return F.frame(cx, gy);
}
// Its hands come down over the edge of the table, each as large as a cart. pose: 0 flat, 1 fist, 2 reaching, 3 struck.
export function hhand(pose, t = 0) {
  const F = new Fig(150, 236), cx = 74, gy = 196, k = 4.1, s = sin(t * PI / 2), py = gy - 34 + (pose === 3 ? 4 : 0), a = PI / 2;
  F.piece(poly([[cx - 40, 0], [cx - 36, 70], [cx - 40, py - 46], [cx + 40, py - 46], [cx + 36, 70], [cx + 40, 0]], { r: 2 }), COAT, { bev: 16 }); F.fold([[cx - 14, 0], [cx - 10, 60], [cx - 18, py - 50]], 1); F.fold([[cx + 18, 0], [cx + 14, 50], [cx + 20, py - 50]], 1); for (let i = 0; i < 4; i++) F.piece(ell([cx + 27, py - 62 - i * 11], 4, 4), C.gold, { bev: 2.4 });
  F.piece(poly([[cx - 34, py - 52], [cx + 34, py - 52], [cx + 31, py - 24], [cx - 31, py - 24]], { r: 3 }), LINEN, { bev: 7 }); F.piece(ell([cx - 14, py - 38], 5, 5), C.crimson, { bev: 3 }); F.piece(ring([cx - 14, py - 38], 6.4, 6.4, 1.8), C.gold, { bev: 1.4, cast: 0 });
  if (pose === 1) { F.piece(poly([[cx - 27, py - 30], [cx + 27, py - 30], [cx + 31, py - 4], [cx + 27, py + 18], [cx - 27, py + 18], [cx - 31, py - 4]], { r: 9 }), GLOVE, { bev: 14 }); for (let i = 3; i >= 0; i--) { const x = cx - 21 + i * 14; F.piece(chain([[x, py + 2, 7.6], [x, py + 17, 7.8], [x, py + 26, 6.4]]), GLOVE, { bev: 6, cast: 1 }); F.fold([[x - 4, py + 10], [x + 4, py + 10]], 1); } F.piece(chain([[cx + 30, py - 12, 8], [cx + 26, py + 10, 7.6], [cx + 6, py + 20, 6.4]]), GLOVE, { bev: 6 }); for (let i = 0; i < 3; i++) F.fold([[cx - 14 + i * 14, py - 22], [cx - 14 + i * 14, py - 6]], 1); }
  else { F.piece(chain([[cx, py - 30, 15], [cx, py - 14, 16]]), GLOVE, { bev: 8 }); hand5(F, [cx, py], a, GLOVE, { k: k * (pose === 3 ? 0.96 : 1), s: -1, pose: pose === 2 ? 'spread' : 'open', wag: t / 4 }); F.piece(ring([cx - 8, py + 21], 7.4, 4, 2.2), C.gold, { bev: 1.8, cast: 0 }); F.piece(ell([cx - 8, py + 24], 4, 3.6), C.crimson, { bev: 2, cast: 0 }); }
  return F.frame(cx, gy);
}

const set = (id, fn, heavy = 0.6) => { const r = reactions(() => fn(0), heavy); return { [`${id}_walk`]: () => HALF.map((t) => fn(t)), [`${id}_attack`]: () => blow(fn, 2), [`${id}_hit`]: r.hit, [`${id}_die`]: () => deathFrames(id, fn(0)) }; };
const T8 = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], T4 = [0, 1, 2, 3], tapers = {};
for (const h of [0, 1, 2]) { for (const s of [0, 1, 2]) { tapers[`taper${h}${s}`] = () => T8.map((t) => taper(h, s, t)); tapers[`taper${h}${s}_cast`] = () => [taper(h, s, 0, 0), taper(h, s, 1, 0), taper(h, s, 2, 0), taper(h, s, 3, 0), taper(h, s, 0, 2), taper(h, s, 1, 2)]; } tapers[`taper${h}_out`] = () => T4.map((t) => taper(h, 2, t, -1, false)); }
export default { mon_feast: { ...set('carver', carver), ...tapers, ...set('cupred', (t, a) => bearer(true, t, a)), ...set('cupblack', (t, a) => bearer(false, t, a)), ...set('chair', chair), chair_sit: () => T4.map((t) => chair(t, -1, 1)) },
  feast_host: { host: () => T8.map((t) => host(t, 0)), host_lift: () => [0.25, 0.5, 0.75, 1].map((o) => host(0, o)), host_open: () => T8.map((t) => host(t, 1)), hand: () => T4.map((t) => hhand(0, t)), hand_fist: () => [hhand(1)], hand_reach: () => T4.map((t) => hhand(2, t)), hand_hit: () => [hhand(3)] } };
