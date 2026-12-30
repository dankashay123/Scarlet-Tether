// Round 202: the chained prisoners a Saint can free in a descent (sheet `captive`). Each kneels in chains between two
// posts, then walks and fights beside you. No faces: an iron cage, a sack sewn shut, a riveted pail, and a light inside.
//   odo    a bell ringer in a riveted pail, who swings the chains he was held with
//   merrin a novice with a sack over their head and candles burnt onto it, who throws the flames
//   tamsin a sexton in a bird cage, with a grave spade
// `<id>_bound` (4 frames), `<id>_walk` (8), `<id>_attack` (9, see blow() in base.mjs); `posts` still has the broken chains.
// Round 213: `<id>2_walk`, `<id>2_attack`: the same three once their own story is told (Odo's bell on the chain, Merrin's
// mantle of wax, Tamsin's lantern and flowers).
import { Fig, chain, ell, poly, rect, ring, mat, C, leg, arm, hand, robe, belt, gait, haft, links, sag, candle, torso, shackle, eyes, sin, cos, lerp } from './kit.mjs';
import { HALF, PV, blow } from './base.mjs';

const W = 124, H = 92, G0 = 85, CX = 58;
const dark = mat('ink', 2, 1, 1, 0, 0), skin = C.pale, irons = mat('iron', 2, 3, 5, 7), rustI = mat('roof', 1, 2, 4, 6);
const WHO = {
  odo: { body: mat('sand', 2, 3, 5, 6), skirt: mat('sand', 3, 4, 6, 7), w: 9.6, eye: 'gold0', glow: 'ember2', shape: 'cross' },
  merrin: { body: mat('cloth', 2, 3, 5, 6), skirt: mat('cloth', 3, 4, 6, 7), w: 7, eye: 'gold0', glow: 'ember1', shape: 'candle' },
  tamsin: { body: mat('moss', 3, 4, 6, 7), skirt: mat('wood', 3, 4, 6, 7), w: 7.8, eye: 'holy1', glow: 'holy3', shape: 'diamonds' },
};
// The heads, centred on (x, y).
const HEAD = {
  odo(F, x, y, t, k) { // a bell pail, riveted, with a cross cut in it
    const B = F.piece(poly([[x - 7, y + 8], [x - 8, y + 2], [x - 6.6, y - 6], [x - 3, y - 9.4], [x + 3.4, y - 9.4], [x + 7, y - 6], [x + 8.4, y + 2], [x + 8, y + 8], [x, y + 9.4]], { smooth: true }), irons, { bev: 5 });
    F.piece(poly([[x - 3.4, y + 5], [x - 3.4, y - 3], [x + 0.4, y - 5.6], [x + 6.4, y - 3], [x + 7, y + 5], [x + 2, y + 6.4]]), dark, { on: B, cast: 0, bev: 2 }); eyes(F, x + 1.8, y + 0.6, { eye: 'gold0', glow: 'ember2', shape: 'cross', flare: k });
    F.piece(chain([[x - 8, y + 6.6, 1.3], [x, y + 8, 1.4], [x + 8, y + 6.6, 1.3]]), rustI, { cast: 0 }); for (const [a, b] of [[-6, -3], [-6.4, 3], [-2, -7], [4, -7.4]]) F.dot(x + a, y + b, 'iron0'); F.piece(ring([x + 0.2, y - 11], 2.4, 2.2, 1.1, 0), rustI, { cast: 0 });
  },
  merrin(F, x, y, t, k) { // a sack tied at the neck, five candles in a crust of wax
    const B = F.piece(poly([[x - 6, y + 8], [x - 8, y + 1], [x - 6.6, y - 6], [x - 2, y - 8.6], [x + 4, y - 8], [x + 7.4, y - 3], [x + 7.4, y + 4], [x + 5, y + 8.4]], { smooth: true }), C.sack, { bev: 5 });
    F.piece(poly([[x - 2.6, y + 4.6], [x - 2.4, y - 3], [x + 1.6, y - 5], [x + 5.6, y - 2], [x + 5.4, y + 4], [x + 1.6, y + 6.4]], { smooth: true }), dark, { on: B, cast: 0, bev: 2 }); eyes(F, x + 1.8, y + 0.6, { eye: 'gold0', glow: 'ember1', shape: 'candle', flare: k });
    for (const q of [-1, 1.4, 3.8]) F.line([[x - 4 + q, y + 5], [x - 3.2 + q, y + 7]], 'wood5', B); F.piece(chain([[x - 6, y + 8, 1.2], [x + 5, y + 8.6, 1.3]]), C.rope, { cast: 0 }); F.line([[x - 6, y + 9], [x - 8, y + 12 + (t & 1)]], 'sand4');
    F.piece(poly([[x - 7.6, y - 3], [x - 6, y - 8], [x + 1, y - 10.4], [x + 6.6, y - 7], [x + 8, y - 2.6], [x + 5.6, y - 4], [x + 5, y - 0.6], [x + 3.4, y - 5], [x - 1, y - 5.6], [x - 3, y - 2], [x - 4.6, y - 5]]), C.wax, { cast: 0.5 });
    for (const [a, b, h] of [[-6.4, -6, 2.4], [-0.6, -9, 5], [5.6, -6.4, 3]]) candle(F, x + a, y + b, h, { t: t + a });
  },
  tamsin(F, x, y, t, k) { // a bird cage with the dark in it
    F.piece(poly([[x - 6.4, y + 7], [x - 7, y], [x - 5, y - 6], [x, y - 8.6], [x + 5, y - 6], [x + 7, y], [x + 6.4, y + 7]], { smooth: true }), dark, { bev: 4 }); eyes(F, x + 1.4, y + 0.4, { eye: 'holy1', glow: 'holy3', shape: 'diamonds', flare: k });
    for (const d of [-7.4, -3.8, 0, 3.8, 7.4]) F.piece(chain([[x + d * 0.94, y + 8, 0.75], [x + d * 1.08, y, 0.75], [x + d * 0.72, y - 7, 0.75], [x, y - 10.4, 0.8]]), irons, { cast: 0 });
    for (const [yy, w] of [[8, 7.4], [-5.6, 6]]) F.piece(chain([[x - w, y + yy - 0.6, 1.2], [x, y + yy + 0.8, 1.3], [x + w, y + yy - 0.6, 1.2]]), rustI, { cast: 0 }); F.piece(ring([x, y - 12.6], 2.2, 2.2, 1.1, 0), irons, { cast: 0 });
    F.line([[x + 3, y + 2.6], [x + 5, y + 5]], 'bone2'); F.dot(x + 5.4, y + 5.4, 'bone1');
  },
};
function posts(F, broken, t = 0) { // two stone posts, an iron ring on each
  for (const s of [-1, 1]) { const x = CX + s * 34; F.piece(poly([[x - 5, G0], [x - 4.6, G0 - 30], [x - 3, G0 - 35], [x + 3.4, G0 - 36], [x + 4.8, G0 - 30], [x + 5.4, G0]]), C.stoneD, { bev: 3 }); F.piece(rect(x - 6, G0 - 5, 12.4, 5), C.stone, { bev: 2 }); F.line([[x - 1, G0 - 26], [x + 1, G0 - 20], [x - 0.6, G0 - 14]], 'stone8'); F.piece(chain([[x - 5, G0 - 27, 1.2], [x + 5, G0 - 27, 1.2]]), rustI, { cast: 0 }); F.piece(ring([x - s * 5, G0 - 24], 2.6, 3, 1.2, 0), irons, { cast: 0 }); if (broken) links(F, [[x - s * 5, G0 - 21], [x - s * 6, G0 - 12], [x - s * 7, G0 - 4], [x - s * 13, G0 - 1]], irons, 1.5); }
}
function one(id, t = 0, atk = -1, bound = false, grown = false) {
  const w = atk === 0 || atk === 1, k = atk === 2;
  const Q = WHO[id], F = new Fig(W, H).soft(), G = bound ? { B: [0, 0, 1, 1][t], s: 0, lean: 1 } : gait(t, PV(w, k, 0, 1, -1), id === 'odo' ? 4.6 : 5.2, 2.4, 5.6), y = G.B + (atk === 1 ? 1 : 0), legs = bound ? 11 : 23, hip = G0 - legs + y, sh = hip - 17 + (id === 'odo' ? -1 : 0), bx = CX + (G.lean + (atk === 1 ? -0.6 : 0)) * 0.9 + (bound ? 1 : 0), s = G.s, hx = bx + (bound ? 3.4 : 2.4), hy = sh - 10.6 + (bound ? 2.4 : 0), cx = CX;
  if (bound) posts(F, false); else LOAD[id](F, bx, sh, hip, s, t, grown);
  // Round 235: what hangs behind them: a torn cloak, and once their story is told a whole one with a band along its hem
  { const K = CLOAK[id], w = Q.w, y = bound ? G0 - 5 : grown ? G0 - 8 : G0 - 15, x = cx - w - 6 - s * 1.4 - (atk === 2 ? 5 : 0), j = grown ? 0.6 : 2.6, M = grown ? K.whole : K.torn, id2 = F.piece(poly([[bx + 4, sh], [bx - w + 1, sh - 1], [bx - w - 2.6, sh + 5], [x + 1, sh + 17], [x - 2, y - 3], [x - 1, y + 1], [x + 2, y - j], [x + 5, y + 1.4], [x + 8, y - j * 1.2], [x + 11, y + 1], [cx + 5, y - j]]), M, { bev: 3 });
    F.fold([[bx - w, sh + 4], [x + 3, sh + 18], [x + 2, y - 1]], 1, id2); F.fold([[bx - w + 3, sh + 8], [x + 7, y - 8], [x + 6.4, y]], 1, id2); if (grown) F.line([[x - 1, y - 2], [x + 5, y - 1], [x + 11, y - 1.6]], K.band, id2); }
  // where the hands go
  let h1, h2; if (bound) { h1 = [cx + 21, sh - 7 + y * 0.5]; h2 = [cx - 20, sh - 7 + y * 0.5]; }
  else if (id === 'odo') { h1 = PV(w, k, [bx - 3, sh - 13], [bx + 19, sh + 5], [bx + 10, sh + 14 + s]); h2 = PV(w, k, [bx - 15, sh - 5], [bx + 12, sh + 10], [bx - 9, sh + 15 - s]); }
  else if (id === 'merrin') { h1 = PV(w, k, [bx + 4, sh - 17], [bx + 19, sh + 1], [bx + 11, sh + 7 + s * 0.5]); h2 = PV(w, k, [bx - 4, sh - 15], [bx + 14, sh + 5], [bx + 5, sh + 10 + s * 0.5]); }
  else { h1 = PV(w, k, [bx - 2, sh - 14], [bx + 15, sh + 12], [bx + 9, sh + 9 + s * 0.6]); h2 = PV(w, k, [bx - 9, sh - 9], [bx + 6, sh + 6], [bx + 2, sh + 15 + s * 0.6]); }
  const cuff = (e, h) => { const m = lerp(e, h, 0.78); shackle(F, m, h, 2.2, irons); };
  const sleeve = { sleeve: Q.body, fore: skin, r: id === 'odo' ? [4, 3.2, 2.4] : [3, 2.4, 1.8], hand: skin, kind: 'fist' };
  if (bound) for (const [h, q] of [[h1, 1], [h2, -1]]) links(F, sag([cx + q * 29, G0 - 24], h, 1.4 - y * 0.6, 6), irons, 1.5);
  // odo's far chain, tamsin's spade behind
  const swing = (h, q) => links(F, PV(w, k, [h, [h[0] - 9, h[1] - 6 + q], [h[0] - 18, h[1] - 4 + q * 2], [h[0] - 25, h[1] + 4 + q * 3]], [h, [h[0] + 9, h[1] - 3 + q], [h[0] + 19, h[1] - 2 + q * 2], [h[0] + 29, h[1] + 4 + q * 2]], [h, [h[0] - 1 - s, h[1] + 7], [h[0] - 3 - s * 1.6, h[1] + 14], grown && q === 0 ? [h[0] - 7 - s * 2, G0 - 12] : [h[0] - 8 - s * 2, G0 - 2]]), irons, 1.8);
  if (id === 'odo' && !bound) swing(h1, 2);
  arm(F, [bx + Q.w - 2, sh + 2.4], h1, { ...sleeve, shift: 1, side: bound ? 1 : w ? 1 : 1 }); { const m = [bx + Q.w - 2, sh + 2.4]; cuff(m, h1); }
  // legs
  if (bound) { for (const [d, sf] of [[4, 1], [-2, 0]]) { F.limb(() => { F.piece(chain([[cx + d * 0.6, hip + 1, 4], [cx + d + 8, G0 - 3.4, 3.2]]), Q.skirt, { shift: sf }); F.piece(chain([[cx + d + 7, G0 - 2.4, 2.4], [cx + d - 6, G0 - 1.8, 2]]), skin, { shift: sf }); }); F.piece(ell([cx + d - 8, G0 - 2], 3, 1.8), skin, { shift: sf }); } }
  else for (const [d, q, sf] of [[G.f, 2.4, 1], [G.b, -2.4, 0]]) { const an = [cx + q + d.x, G0 - 2.4 - d.up]; leg(F, [cx + q, hip], an, { thigh: Q.skirt, shin: skin, foot: skin, r: [3.4, 2.4, 1.8], shift: sf }); for (const u of [0.62, 0.74, 0.86]) { const m = lerp([cx + q, hip], an, u); F.line([[m[0] - 2, m[1] + 0.8], [m[0] + 2, m[1] - 0.6]], id === 'odo' ? 'sand5' : id === 'merrin' ? 'bone2' : 'wood3', 'any'); } shackle(F, [an[0], an[1] - 4], [an[0], an[1] - 1], 2, irons, sf); links(F, [[an[0] - 2, an[1] - 1], [an[0] - 5, an[1] + 1], [an[0] - 9, G0]], irons, 1.2); }
  robe(F, cx, hip - 5, bound ? G0 - 4 : G0 - 9, Q.w - 1.4, Q.w + (bound ? 5 : 3), Q.skirt, { n: 7, jag: 2, sway: -s });
  const V = torso(F, bx, sh, cx, hip - 2, Q.w, Q.w - 1.6, Q.body, { bev: 5 }); F.fold([[bx - 4, sh + 3], [bx - 5, sh + 10]], 1, V); F.fold([[bx + 3, sh + 5], [bx + 1, sh + 12]], 1, V);
  SKIRT[id](F, cx, hip, bound ? G0 - 5 : G0 - 10, s);
  if (grown) GROWN[id](F, bx, sh, cx, hip, t, s, V);
  if (id === 'odo') { F.piece(chain([[bx - 9, sh - 1, 2], [bx, sh + 5, 2], [bx + 9, sh - 1, 2]]), C.leatherD); F.piece(ell([bx, sh + 8], 2.8, 3), C.bronze); F.dot(bx, sh + 10.4, 'outline'); }
  if (id === 'merrin') { for (const [a, b] of [[-3, 5], [0, 8], [3, 6]]) F.line([[bx + a, sh + 1], [bx + a, sh + b]], 'bone1', V); F.piece(chain([[cx - 5.6, hip - 4, 1.2], [cx + 6, hip - 4, 1.2]]), C.rope); }
  if (id === 'tamsin') { F.piece(poly([[bx - 8.4, sh - 1], [bx, sh - 4], [bx + 8.4, sh - 1], [bx + 9.6, sh + 5], [bx + 4, sh + 3], [bx, sh + 7], [bx - 4, sh + 3], [bx - 9.6, sh + 6]]), mat('wood', 2, 3, 5, 6), { bev: 3 }); belt(F, cx, hip - 4, 7, C.leatherD, { bx: 2 }); }
  F.piece(ell([bx + 1, sh - 2], 3, 2.4), skin); HEAD[id](F, hx, hy, t, k); if (grown && id === 'merrin') for (const [a, b, h] of [[-9, 2, 3], [8.6, 3, 4], [3, -8.4, 7]]) candle(F, hx + a, hy + b, h, { t: t + a });
  // the near hand and what it holds
  if (id === 'tamsin' && !bound) { const a = PV(w, k, -2.2, 0.62, -1.05), P = haft(F, h1, a, -24, 20, C.wood, 1.3), e = P(20), n = [-sin(a), cos(a)], u = [cos(a), sin(a)], q = (l, r) => [e[0] + u[0] * l + n[0] * r, e[1] + u[1] * l + n[1] * r]; F.piece(poly([q(-1, -4.4), q(-1, 4.4), q(8, 4.8), q(13, 0), q(8, -4.8)]), C.iron, { bev: 2 }); F.line([q(0, 0), q(9, 0)], 'iron5'); hand(F, h1, skin, 'fist', a); }
  arm(F, [bx - Q.w + 3.6, sh + 3], h2, { ...sleeve, side: bound ? -1 : PV(w, k, -1, 1, 1) }); PAD[id](F, bx - Q.w + 3, sh + 1.6, grown); cuff([bx - Q.w + 2, sh + 2.6], h2);
  if (id === 'odo' && !bound) { swing(h2, 0); if (grown) { const e = PV(w, k, [h2[0] - 25, h2[1] + 4], [h2[0] + 29, h2[1] + 4], [h2[0] - 7 - s * 2, G0 - 12]); handbell(F, e[0], e[1], PV(w, k, 0.7, -0.9, 0.25 + s * 0.05), 1.25); } }
  if (id === 'merrin' && !bound) { const f = [(h1[0] + h2[0]) / 2 + (PV(w, k, 2, 5, 2)), Math.min(h1[1], h2[1]) - 3], r = PV(w, k, 5, 3.4, 2.6); F.piece(poly([[f[0] - r, f[1] + r * 0.6], [f[0] - r * 0.8, f[1] - r * 0.5], [f[0] - 0.4, f[1] - r * 2.1], [f[0] + r * 0.8, f[1] - r * 0.6], [f[0] + r, f[1] + r * 0.5], [f[0], f[1] + r]], { smooth: true }), C.ember, { cast: 0 }); F.piece(ell([f[0], f[1] + r * 0.1], r * 0.45, r * 0.7), C.hot, { cast: 0, line: false }); }
  return F.frame(CX, G0);
}
// A hand bell, mouth away from (x, y) along a (0 hangs straight down).
function handbell(F, x, y, a, q) {
  const c = cos(a), n = sin(a), P = (u, v) => [x + (u * c - v * n) * q, y + (u * n + v * c) * q];
  F.piece(poly([P(-1.6, 0), P(1.6, 0), P(3.4, 2.4), P(4, 6.4), P(6, 9.4), P(-6, 9.4), P(-4, 6.4), P(-3.4, 2.4)], { smooth: true }), C.bronze, { bev: 3 }); F.line([P(-4.4, 7), P(4.4, 7)], 'gold1'); F.piece(ell(P(0, 10.4), 1.5 * q, 1.3 * q), irons, { cast: 0 });
}
// Round 270: what each carries on the back, so that they are told apart by their outline: Odo the half of the stocks that never came off (once
// told: the wheel of the bell), Merrin a sheaf of long tapers, Tamsin markers for the graves still to come and the rope that lets a coffin down.
const grain = (p, w) => (x, y) => (Math.abs((x * 0.35 + y) % p) < w ? 1 : 0);
const LOAD = {
  odo(F, x, y, hip, s, t, g) {
    if (g) { const c = [x - 5, y + 3 + s * 0.3], R = 15.4, a0 = s * 0.12; for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3 + 0.3; F.piece(chain([[c[0], c[1], 1.1], [c[0] + cos(a) * R, c[1] + sin(a) * R, 1.1]]), C.wood, { cast: 0 }); } F.piece(ring(c, R + 1.4, R + 1.4, 2.6, 0), C.wood, { bev: 1.6 }); for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3 + 0.8; F.dot(c[0] + cos(a) * (R + 0.2), c[1] + sin(a) * (R + 0.2), 'iron2'); } F.piece(chain([[c[0] - R, c[1] + 2, 0.8], [c[0] - R - 1.4 - s, c[1] + 12, 0.8], [c[0] - R + 0.6 - s * 2, c[1] + 21, 0.7]]), C.rope, { cast: 0 }); return; }
    const B = F.piece(poly([[x - 17, y - 9], [x - 7, y - 12], [x - 6, y - 6], [x - 1, y - 2], [x + 1, y + 6], [x - 13, y + 10], [x - 15.4, y + 4], [x - 18.4, y + 1]], { r: 0.6 }), C.wood, { bev: 2, tex: grain(4, 0.8) });
    for (const [a, b, c, d] of [[-17.6, -4, -7, -7.4], [-15, 5.6, -3, 2]]) F.piece(chain([[x + a, y + b, 1.2], [x + c, y + d, 1.2]]), rustI, { cast: 0 }); F.dot(x - 15.6, y - 4.6, 'iron1', B); F.piece(chain([[x - 16.6, y - 9, 1], [x - 18.6, y - 13, 0.7]]), C.wood, { cast: 0 });
    links(F, sag([x - 16, y + 2], [x - 19 - s, y + 14], 0, 4), irons, 1.3);
  },
  merrin(F, x, y, hip, s) {
    for (const [d, h, k] of [[-13.6, 6, 0], [-11.6, 11, 1], [-9.4, 8, 2], [-7.4, 13, 3]]) { F.piece(chain([[x + d + 6.6, y + 15, 1.5], [x + d - s * 0.2, y - h, 1.35]]), k % 2 ? C.wax : C.cream, { cast: 0 }); F.line([[x + d - s * 0.2, y - h - 1.4], [x + d + 0.6 - s * 0.2, y - h - 3.4]], 'ink2'); }
    for (const v of [1, 9]) F.piece(chain([[x - 14 + v * 0.3, y + v + 1, 1.1], [x - 3, y + v - 1, 1.1]]), C.rope, { cast: 0 });
  },
  tamsin(F, x, y, hip, s) {
    for (const [a, b, h] of [[-9, -14, 15], [-6, -7.4, 19]]) { const tx = x + b, ty = y - h + 5; F.piece(chain([[x + a + 4, y + 13, 1.5], [tx, ty - 5, 1.4]]), C.wood, { tex: grain(5, 0.8) }); F.piece(chain([[tx - 5, ty + 0.4, 1.35], [tx + 4.4, ty - 1.4, 1.35]]), C.wood, { cast: 0.4 }); F.dot(tx - 0.2, ty - 0.6, 'iron1'); }
    F.piece(ring([x - 9.6, y + 9 + s * 0.4], 6, 7.4, 2.4, 0), C.rope, { bev: 1.6, tex: (u, v) => ((u + v) % 3 < 1 ? 1 : 0) });
  },
};
const CLOAK = {
  odo: { torn: mat('shroud', 2, 3, 5, 6), whole: mat('crimson', 2, 3, 5, 7), band: 'gold2' }, merrin: { torn: mat('slate', 3, 4, 6, 7), whole: mat('cloth', 0, 1, 3, 5), band: 'gold1' }, tamsin: { torn: mat('shroud', 3, 4, 6, 7), whole: mat('moss', 2, 4, 6, 7), band: 'gold3' },
};
// The near shoulder: Odo's is half a bell riveted on, Merrin's wax that ran down from the head, Tamsin's three straps of boiled leather.
const PAD = {
  odo(F, x, y, g) { const M = g ? C.bronze : irons, q = F.piece(poly([[x - 6.4, y + 3], [x - 5.4, y - 2.4], [x - 1, y - 5], [x + 3.4, y - 3], [x + 4.6, y + 2.4], [x - 1, y + 4.4]], { smooth: true }), M, { bev: 3 }); F.piece(chain([[x - 6.4, y + 3, 0.9], [x - 1, y + 4.4, 1], [x + 4.6, y + 2.4, 0.9]]), g ? C.gold : rustI, { cast: 0.4 }); F.fold([[x - 3.4, y - 3.4], [x - 4, y + 2.6]], 1, q); },
  merrin(F, x, y, g) { F.piece(poly([[x - 4.4, y + 2], [x - 4, y - 2.4], [x, y - 3.8], [x + 3.4, y - 2], [x + 3.6, y + 2], [x + 2.4, y + 5.4], [x + 1.2, y + 2.4], [x - 0.6, y + 7], [x - 1.8, y + 2.6], [x - 3.2, y + 4.8]]), C.wax, { bev: 2 }); if (g) candle(F, x - 1, y - 3.4, 2.6, { t: 1 }); },
  tamsin(F, x, y, g) { for (const [d, w] of [[4.2, 4.2], [1.6, 4.8], [-1.4, 4.4]]) F.piece(poly([[x - w, y + d], [x - w + 0.8, y + d - 3], [x + w - 1.6, y + d - 3.4], [x + w - 0.6, y + d - 0.4], [x, y + d + 1]], { r: 0.6 }), g ? C.leather : C.leatherD, { bev: 1.6 }); F.dot(x - 0.4, y - 2.4, 'gold2'); },
};
// What is worn over the skirt: an apron of split hide, strips of prayer cloth, a digger's apron with its pocket.
const SKIRT = {
  odo(F, cx, hip, y, s) { const a = F.piece(poly([[cx - 3, hip - 4], [cx + 6, hip - 4], [cx + 7 - s, y - 1], [cx + 3.4 - s, y + 2], [cx + 1.6 - s, y - 1.4], [cx - 1 - s, y + 1.4], [cx - 3.6 - s, y - 2]]), C.leatherD, { bev: 2 }); F.line([[cx - 2, hip - 2], [cx + 5.6, hip - 2]], 'wood3', a); for (const u of [0.3, 0.6]) F.dot(cx + 1.6, hip + (y - hip) * u, 'iron1', a); F.piece(chain([[cx - 7, hip - 4, 1.3], [cx, hip - 3, 1.4], [cx + 7.4, hip - 4, 1.3]]), C.leather); F.piece(rect(cx + 1, hip - 5.4, 3.4, 3.4), C.bronze, { cast: 0 }); F.dot(cx + 2.4, hip - 4, 'outline'); },
  merrin(F, cx, hip, y, s) { for (const [d, l, c] of [[-4, 0.7, 'crimson3'], [0.4, 0.95, 'gold2'], [4.6, 0.75, 'crimson3']]) { const b = hip + (y - hip) * l, q = F.piece(poly([[cx + d - 1.5, hip - 3], [cx + d + 1.7, hip - 3], [cx + d + 1.9 - s * l, b], [cx + d - s * l, b + 1.6], [cx + d - 1.7 - s * l, b]]), C.cream, { bev: 1 }); F.dot(cx + d - s * l * 0.8, b - 3, c, q); F.dot(cx + d - s * l * 0.8, b - 4, c, q); F.dot(cx + d + 1 - s * l * 0.8, b - 4, c, q); F.dot(cx + d - 1 - s * l * 0.8, b - 4, c, q); F.dot(cx + d - s * l * 0.8, b - 5, c, q); } },
  tamsin(F, cx, hip, y, s) { const a = F.piece(poly([[cx - 4, hip - 3], [cx + 6.4, hip - 3], [cx + 7 - s, y], [cx + 1 - s, y + 1.4], [cx - 5 - s, y]]), C.linenD, { bev: 2 }); F.piece(chain([[cx + 1.6 - s * 0.4, hip - 1.4, 1.1], [cx + 1.6 - s * 0.4, hip + 4, 1.1]]), C.wood); F.piece(rect(cx - 1.4 - s * 0.4, hip + 2.4, 6, 4.6), C.linenD, { on: a, line: 'outline' }); },
};
const GROWN = {
  odo(F, bx, sh, cx, hip) { F.piece(poly([[bx - 9.6, sh - 2], [bx - 5, sh - 3], [cx + 8, hip - 3], [cx + 4, hip - 1]]), mat('crimson', 3, 4, 6, 7), { bev: 2 }); F.line([[bx - 7, sh - 1], [cx + 6, hip - 3]], 'crimson3'); }, // the ringers' sash
  merrin(F, bx, sh, cx, hip, t) { // a mantle of wax, and the book on the belt
    F.piece(poly([[bx - 9, sh], [bx - 4, sh - 3.4], [bx + 4, sh - 3.4], [bx + 9.4, sh], [bx + 9.6, sh + 7], [bx + 7.4, sh + 5], [bx + 6, sh + 11], [bx + 3.4, sh + 5.4], [bx, sh + 8.6], [bx - 3, sh + 5], [bx - 5.6, sh + 12], [bx - 7.4, sh + 5.4], [bx - 9.6, sh + 8.4]]), C.wax, { bev: 2 });
    F.piece(poly([[cx - 1, hip - 3], [cx + 6, hip - 4], [cx + 7, hip + 4], [cx, hip + 5]]), mat('crimson', 3, 4, 6, 7), { bev: 2 }); F.line([[cx + 0.6, hip + 4], [cx + 6.4, hip + 3]], 'bone2'); },
  tamsin(F, bx, sh, cx, hip, t, s) { // a sexton's lantern at the belt, flowers in the coat
    const x = cx - 9 - s * 0.4, y = hip + 1; F.line([[cx - 6, hip - 4], [x, y - 1]], 'iron4'); F.piece(rect(x - 3, y, 6.4, 8), C.iron, { bev: 1 }); F.piece(rect(x - 1.8, y + 1.6, 4, 4.8), C.hot, { cast: 0, line: false }); F.piece(ring([x, y - 1.6], 1.8, 1.8, 0.8, 0), irons, { cast: 0 });
    for (const [a, b, c] of [[5, 6.4, 'violet2'], [7, 5, 'crimson2'], [6.6, 7.8, 'bone1']]) { F.dot(bx + a, sh + b, c); F.dot(bx + a + 1, sh + b, c); F.dot(bx + a, sh + b + 1, c); } },
};
const captive = { posts: () => { const F = new Fig(W, H).soft(); posts(F, true); return [F.frame(CX, G0)]; } };
for (const id of Object.keys(WHO)) { captive[`${id}_bound`] = () => [0, 1, 2, 3].map((t) => one(id, t, -1, true)); captive[`${id}_walk`] = () => HALF.map((t) => one(id, t)); captive[`${id}_attack`] = () => blow((t, a) => one(id, t, a)); captive[`${id}2_walk`] = () => HALF.map((t) => one(id, t, -1, false, true)); captive[`${id}2_attack`] = () => blow((t, a) => one(id, t, a, false, true)); }
export default { captive };
