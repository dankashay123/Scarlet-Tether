// Round 233: what the Bloodsmith's own story is about (sheet `maker`; SIDE.nail0 to nail2 in index.html).
//   `pin0` a leather apron nailed to a post, `pin1` two gloves nailed to a block, `pin2` a chair with chains: 0 nailed, 1 the nail drawn
//   `orders` the Choir's order book, half burnt; `bound` the smith on their own chain at an anvil: 0 to 4 links broken, 5 the hands
//   held out, 6 what is left on the floor; `keep` the shelf at the forge in Vael once the story is told; `dnail` a red nail in the
//   floor (hot, cooling, sunk, only its head), for the look THE LAST ORDER.
import { Fig, chain, ell, poly, rect, mat, glow, bands, C, links, sag, torso, arm, leg, robe, sin } from './kit.mjs';
const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
const RED = mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), HOT = glow('blood', 0, 1, 3), DARK = mat('ink', 2, 1, 1, 0, 0), HIDE = mat('sand', 4, 5, 6, 7, 8), HIDED = mat('sand', 6, 7, 8, 8), HIDEL = mat('sand', 3, 4, 5, 7, 8);
// A nail driven in at p, its shank along a, its head a square cap; the light sits on the head.
function nail(F, [x, y], a = -0.5, l = 5) { const c = Math.cos(a), s = sin(a); F.piece(chain([[x, y, 0.7], [x + c * l, y + s * l, 1]]), RED, { cast: 0 }); const h = [x + c * l, y + s * l]; F.piece(chain([[h[0] - s * 1.9, h[1] + c * 1.9, 1], [h[0] + s * 1.9, h[1] - c * 1.9, 1]]), RED, { cast: 0 }); F.dot(h[0], h[1], 'blood0'); }
const burns = (F, L) => { for (const [x, y] of L) { F.dot(x, y, 'ink1'); F.dot(x + 1, y, 'sand8'); F.dot(x, y + 1, 'sand8'); } };

function apron(v) {
  const F = new Fig(60, 80).soft(), g = 74; F.piece(poly([[23, g], [21, g - 4], [29, g - 6], [37, g - 4], [36, g]]), C.stoneD); F.piece(poly([[26, g - 3], [26.6, 8], [30, 5], [33, 8.4], [33.4, g - 3]]), C.woodD, { bev: 2, tex: bands(9, 0.5) }); F.line([[29, 12], [29, 60]], 'wood7'); F.piece(poly([[14, 13], [14, 9.4], [45, 8], [45, 11.8]]), C.woodD, { bev: 1.4 });
  const stitch = (P, id) => { for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4); for (let i = 0; i < n; i++) F.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 'sand3', id); } };
  if (v) { // down round the foot of the post in folds, its neck strap still a loop
    F.piece(chain([[17, 63, 1], [13, 57, 1], [17, 53, 1], [22, 58, 1]]), HIDED, { cast: 0 }); F.piece(poly([[9, g + 1], [10, 67], [17, 62], [27, 64], [36, 61], [45, 65], [52, 69], [51, g + 1], [40, g + 3], [30, g], [20, g + 3]]), HIDE, { bev: 2.4 });
    for (const q of [[[17, 63], [15, 72]], [[24, 64], [27, 74]], [[36, 62], [33, 73]], [[43, 65], [45, 73]]]) F.fold(q, 1); stitch([[11, 72], [20, 74.6], [30, 71.6], [40, 74.6], [50, 72]]); burns(F, [[21, 68], [39, 69], [30, 67]]); F.piece(chain([[49, 68, 0.9], [55, 70, 0.9], [57, g + 1, 0.8]]), HIDED, { cast: 0 }); F.dot(30, 19, 'ink0'); F.dot(31, 19, 'ink0'); F.dot(30, 20, 'blood7'); return F.frame(30, g);
  }
  F.piece(chain([[23, 20, 1], [26, 9, 1], [30, 7, 1], [34, 9, 1], [37, 20, 1]]), HIDED, { cast: 0 }); for (const [a, b, c] of [[[17, 37], [11, 44], [9, 56]], [[43, 37], [49, 43], [50, 53]]]) F.piece(chain([[...a, 0.9], [...b, 0.9], [...c, 0.8]]), HIDED);
  const A = F.piece(poly([[22, 19], [38, 19], [38.6, 31], [44, 36], [46, 60], [41, 64], [31, 63], [22, 65], [15, 61], [16, 36], [21.4, 31]]), HIDE, { bev: 2 }); F.fold([[24, 38], [22, 60]], 1, A); F.fold([[36, 38], [39, 60]], 1, A); F.fold([[31, 44], [30, 60]], 1, A);
  stitch([[24, 21], [36, 21], [36.6, 32], [42, 37], [44, 59], [40, 62], [31, 61], [22, 63], [17, 60], [18, 37], [23.4, 32], [24, 21]], A); burns(F, [[20, 42], [33, 47], [25, 53], [40, 45], [35, 56]]); F.piece(rect(23, 40, 15, 9), HIDEL, { cast: 0, bev: 1 }); for (const x of [27, 33]) F.piece(chain([[x, 41, 0.8], [x, 36, 0.8]]), C.iron, { cast: 0 });
  nail(F, [30, 25], -0.8, 6); for (let y = 27; y < 37; y++) F.dot(30 + (y > 32 ? 1 : 0), y, y % 3 ? 'blood4' : 'blood3', A); return F.frame(30, g);
}
function glove(F, x, y, d, open) { // a smith's gauntlet, closed round a handle that is not there
  F.piece(poly([[x - 12 * d, y - 6.4], [x - 5 * d, y - 4.6], [x - 5 * d, y + 5], [x - 12 * d, y + 7]]), HIDED, { bev: 2 }); F.line([[x - 10 * d, y - 4], [x - 10 * d, y + 5]], 'sand4'); F.piece(poly([[x - 6 * d, y - 5], [x + 1 * d, y - 6.4], [x + 5 * d, y - 3], [x + 5 * d, y + 5], [x - 1 * d, y + 7], [x - 6 * d, y + 5]], { r: 1 }), HIDEL, { bev: 3 });
  if (open) for (const k of [-3.6, -0.8, 2, 4.6]) F.piece(chain([[x + 3 * d, y + k, 1.6], [x + 9.4 * d, y + k + 0.8, 1.3]]), HIDEL); else { F.piece(ell([x + 4 * d, y + 0.6], 2.2, 5), DARK, { cast: 0, line: false }); for (const k of [-3.6, -0.6, 2.4, 5]) F.piece(chain([[x + 1 * d, y + k, 1.6], [x + 6.6 * d, y + k - 0.4, 1.6]]), HIDEL); }
}
function gloves(v) {
  const F = new Fig(64, 56).soft(), g = 50; F.piece(poly([[10, g - 3], [11, g - 20], [53, g - 20], [54, g - 3], [44, g], [20, g]]), C.woodD, { bev: 3, tex: bands(7, 0.6) }); F.piece(ell([32, g - 21], 21.4, 6.4), C.wood, { bev: 2 }); for (const [a, b] of [[15, 4.4], [9, 2.6]]) { const p = Array.from({ length: 25 }, (_, i) => [32 + Math.cos(i / 24 * 6.283) * a, g - 21 + sin(i / 24 * 6.283) * b]); F.line(p, 'wood6'); }
  F.line([[14, g - 14], [15, g - 5]], 'wood7'); F.line([[40, g - 14], [41, g - 3]], 'wood7'); glove(F, 21, g - 27, 1, v); glove(F, 44, g - 26, -1, v); if (!v) { nail(F, [19, g - 29], -1.2, 7); nail(F, [46, g - 28], -1.9, 7); } else { for (const x of [19, 45]) { F.dot(x, g - 28, 'ink0'); F.dot(x + 1, g - 28, 'blood5'); } }
  for (let k = 0; k < 6; k++) F.dot(20 + (k % 2), g - 18 + k, v ? 'blood6' : 'blood4'); return F.frame(32, g);
}
function chair(v) {
  const F = new Fig(66, 82).soft(), g = 76, W = C.woodD; for (const x of [16, 46]) F.piece(poly([[x, g - 2], [x, 14], [x + 2.4, 10], [x + 5, 14], [x + 5, g - 2]]), W, { bev: 2 }); F.piece(poly([[18, 18], [49, 18], [49, 25], [18, 25]]), C.wood, { bev: 2 }); for (const y of [30, 38]) F.piece(rect(19, y, 29, 4), C.wood, { bev: 1.4 }); F.piece(rect(29, 25, 8, 22), C.wood, { bev: 2 });
  F.piece(poly([[14, 48], [51, 48], [56, 55], [9, 55]]), C.wood, { bev: 2 }); F.piece(rect(9, 55, 47, 4), W, { bev: 1.4 }); for (const x of [9, 51]) F.piece(rect(x, 57, 5, g - 57), W, { bev: 2 }); F.piece(rect(13, g - 9, 39, 3), W, { bev: 1 }); for (const [x, d] of [[7, 0], [52, 0]]) { F.piece(rect(x, 36, 7, 4), C.wood, { bev: 1.4 }); F.piece(rect(x + 1.6, 40, 4, 13), W, { bev: 1.4 }); }
  for (const [x, s] of [[10.5, -1], [55.5, 1]]) { if (v) { links(F, sag([x, 40], [x + s * 3, 64], 0, 7), C.iron, 1.5); F.piece(chain([[x + s * 1, 66, 1.3], [x + s * 5, 68, 1.3]]), C.ironD); } else { F.piece(chain([[x - 4, 37, 1.4], [x, 35, 1.4], [x + 4, 37, 1.4]]), C.iron); links(F, sag([x, 40], [x, 58], 0, 6), C.iron, 1.5); } }
  links(F, sag([12, 60], [53, 60], v ? 13 : 7, 12), C.iron, 1.5); if (!v) nail(F, [33, 34], -0.5, 6); else F.dot(33, 34, 'ink0'); for (let y = 36; y < 46; y++) F.dot(33 + (y > 41 ? -1 : 0), y, v ? 'blood7' : y % 3 ? 'blood4' : 'blood3'); return F.frame(33, g);
}
function orders() {
  const F = new Fig(62, 44).soft(), g = 38; F.piece(poly([[4, g], [8, g - 9], [22, g - 12], [44, g - 11], [56, g - 7], [58, g]], { smooth: true }), C.char, { bev: 3 }); for (const [x, y] of [[12, g - 4], [48, g - 5], [36, g - 2], [22, g - 3]]) F.piece(ell([x, y], 3, 1.8), C.stoneD); for (const [x, y] of [[17, g - 8], [44, g - 8], [52, g - 3]]) F.dot(x, y, 'ember2');
  F.piece(poly([[9, g - 14], [30, g - 8], [52, g - 15], [53, g - 11], [30, g - 4], [9, g - 10]]), mat('crimson', 5, 6, 7, 8), { bev: 1.4 }); const P = mat('bone', 1, 2, 3, 5), a = F.piece(poly([[10, g - 16], [18, g - 19], [30, g - 13], [30, g - 8], [11, g - 13]]), P, { bev: 1.4 }), b = F.piece(poly([[30, g - 13], [41, g - 20], [47, g - 21], [46, g - 18], [51, g - 16], [30, g - 8]]), P, { bev: 1.4 });
  for (let k = 0; k < 4; k++) { F.line([[14 + k * 0.6, g - 16.6 + k * 1.3], [26, g - 12.6 + k * 1.3]], 'shroud6', a); F.line([[33, g - 13 + k * 1.3], [44 - k, g - 18 + k * 1.4]], 'shroud6', b); } F.line([[47, g - 21], [46, g - 18], [51, g - 16]], 'ink1', b); F.line([[45, g - 20], [44, g - 17.6], [48, g - 15.6]], 'shroud6', b); F.dot(27, g - 9.6, 'blood2'); F.dot(28, g - 9.6, 'blood4'); return F.frame(31, g);
}
function anvil(F, x, g) { // on a block
  F.piece(poly([[x - 11, g], [x - 12, g - 13], [x + 12, g - 13], [x + 11, g]]), C.woodD, { bev: 2, tex: bands(6, 0.6) }); F.piece(poly([[x - 9, g - 12], [x - 6, g - 17], [x - 5, g - 20], [x + 6, g - 20], [x + 7, g - 17], [x + 10, g - 12]]), C.ironD, { bev: 2 });
  F.piece(poly([[x - 21, g - 26], [x - 9, g - 28], [x + 13, g - 28], [x + 14, g - 21], [x - 7, g - 20], [x - 14, g - 23]]), C.iron, { bev: 2.4 }); F.piece(poly([[x - 9, g - 28], [x - 6, g - 31], [x + 15, g - 31], [x + 13, g - 28]]), C.steel, { bev: 1 });
}
function bound(v) { // 0..4 links broken; 5 free, hands held out; 6 the clothes on the floor
  const F = new Fig(124, 78).soft(), g = 72, ax = 94, M = mat('roof', 3, 4, 6, 7), D = mat('roof', 5, 6, 7, 8), sk = mat('cloth', 3, 4, 6, 7), up = v === 5 ? 1 : v / 5 * 0.5, h0 = [61, g - 24 - up * 2];
  if (v === 6) { F.piece(poly([[10, g], [14, g - 8], [26, g - 13], [42, g - 11], [53, g - 5], [57, g]]), HIDE, { bev: 3 }); F.fold([[24, g - 10], [20, g - 2]], 1); F.fold([[39, g - 9], [46, g - 2]], 1); burns(F, [[31, g - 6], [41, g - 5], [20, g - 4]]); helm(F, 31, g - 19, false); glove(F, 65, g - 6, 1, true); }
  else {
    robe(F, 30, g - 19, g, 9, 16, D, { n: 7, jag: 2, sway: -2 }); leg(F, [29, g - 10], [14, g - 2], { thigh: D, shin: D, foot: HIDED, r: [4.4, 3.4, 2.4], toe: 2, len: [9, 9] }); const y = g - 36 - up * 5, V = F.piece(poly([[19, g - 15], [18, y + 8], [25, y + 1], [39, y + 2], [45, y + 10], [42, g - 13]], { smooth: true }), M, { bev: 6 }); F.fold([[25, y + 8], [23, g - 18]], 1, V);
    F.piece(poly([[31, y + 7], [42, y + 8], [43, g - 16], [48, g - 3], [32, g - 2], [29, g - 16]]), HIDE, { bev: 2.4 }); burns(F, [[36, g - 10], [41, g - 19], [35, g - 22]]); const h1 = v === 5 ? [66, g - 28] : [61, g - 25 - up * 2], h2 = v === 5 ? [62, g - 19] : [63, g - 20 - up];
    arm(F, [24, y + 9], h2, { sleeve: D, fore: D, r: [3.6, 3, 2.4], hand: sk, kind: v === 5 ? 'open' : 'fist', ang: 0.1 }); F.piece(ell([22, y + 7], 5.4, 4), C.ironD); helm(F, 38 + up * 2, y - 5 + (1 - up) * 3, v > 0, v); arm(F, [40, y + 13], h1, { sleeve: M, fore: M, r: [3.6, 3, 2.4], hand: sk, kind: v === 5 ? 'open' : 'fist', ang: -0.1 }); F.piece(ell([38, y + 12], 5, 3.6), C.iron);
    if (v < 5) for (const h of [h1, h2]) F.piece(chain([[h[0] - 4, h[1] - 3, 1.5], [h[0] - 3.4, h[1] + 3.2, 1.5]]), C.iron, { cast: 0 });
  }
  anvil(F, ax, g);
  if (v < 5) { const y = g - 25, P = sag([h0[0] + 3, h0[1] + 3], [ax - 2, y - 6], [13, 9.6, 6.4, 3.4, 0.6][v], 9 - v); // each broken link leaves it shorter
    for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hot = k === P.length - 2, u = Math.atan2(b[1] - a[1], b[0] - a[0]), q = [Math.cos(u) * 2.6, sin(u) * 2.6]; F.piece(chain([[m[0] - q[0], m[1] - q[1], k % 2 ? 1.1 : 1.9], [m[0] + q[0], m[1] + q[1], k % 2 ? 1.1 : 1.9]]), hot ? RED : k % 2 ? C.steel : C.iron, { cast: 0 }); if (!(k % 2)) F.dot(m[0], m[1], hot ? 'blood0' : 'ink1'); }
    nail(F, [ax, y - 6], -1.3, 6); for (let k = 0; k < v; k++) F.piece(ell([ax + 16 + (k % 3) * 5, g - 1 + (k > 2 ? 3 : 0)], 2.6, 1.6), C.ironD, { cast: 0 }); }
  else for (const [x, y] of [[70, g + 1], [76, g - 1], [110, g], [115, g + 2], [106, g + 2]]) F.piece(ell([x, y], 2.8, 1.7), C.ironD, { cast: 0 });
  if (v === 6) { F.piece(poly([[ax - 6, g - 31], [ax - 6, g - 39], [ax + 7, g - 40], [ax + 8, g - 32]]), RED, { bev: 2 }); F.dot(ax, g - 37, 'blood0'); F.line([[ax - 3, g - 34], [ax + 4, g - 35]], 'blood6'); }
  return F.frame(48, g);
}
function helm(F, x, y, lit, n = 0) { // the iron helm with its door
  F.piece(ell([x, y + 7], 7.4, 3), HIDED); F.piece(poly([[x - 7.4, y + 6], [x - 8, y - 2], [x - 4.6, y - 6.6], [x - 0.6, y - 9.6], [x + 4, y - 7], [x + 7.4, y - 3], [x + 7.6, y + 6]]), C.ironD, { bev: 2.6 }); F.piece(chain([[x - 7, y - 3, 0.9], [x + 7, y - 3.4, 0.9]]), C.bronze, { cast: 0 }); F.piece(rect(x - 2, y - 1.6, 9, 6.4), lit ? mat('blood', n > 2 ? 0 : 2, n > 2 ? 1 : 3, 4, 6) : DARK, { cast: 0, bev: 1 }); for (const k of [0.4, 2.8, 5.2]) F.line([[x + k, y - 1.4], [x + k, y + 4.6]], 'ink0');
}
function keep() { // by the forge: the apron on its peg, the gloves on the box of red nails
  const F = new Fig(60, 76).soft(), g = 70; for (const x of [10, 46]) F.piece(poly([[x, g], [x, 12], [x + 4, 12], [x + 4, g]]), C.woodD, { bev: 1.6 }); F.piece(rect(7, 10, 46, 5), C.wood, { bev: 1.6 }); F.piece(chain([[23, 19, 1], [29.6, 12, 1], [37, 19, 1]]), HIDED, { cast: 0 }); const A = F.piece(poly([[23, 18], [37, 18], [37.4, 28], [42, 32], [43, 50], [38, 53], [30, 52], [22, 54], [17, 50], [18, 32], [22.6, 28]]), HIDE, { bev: 2 }); F.fold([[24, 34], [23, 50]], 1, A); F.fold([[36, 34], [38, 50]], 1, A); burns(F, [[21, 38], [33, 41], [27, 47]]); for (const [x, y] of [[25, 20], [28, 20], [31, 20], [34, 20], [20, 34], [20, 38], [20, 42], [40, 34], [40, 38], [40, 42]]) F.dot(x, y, 'sand3', A); F.dot(29, 12, 'blood1'); F.dot(30, 12, 'blood3');
  F.piece(poly([[12, g], [12, g - 13], [48, g - 13], [48, g]]), C.wood, { bev: 2, tex: bands(9, 0.6) }); F.piece(poly([[12, g - 13], [16, g - 18], [44, g - 18], [48, g - 13]]), DARK, { bev: 1 }); for (let k = 0; k < 9; k++) { const x = 17 + k * 3, y = g - 14 - (k * 7 % 4); F.piece(chain([[x, y, 0.8], [x + (k % 2 ? 2 : -2), y - 3, 0.8]]), RED, { cast: 0 }); F.dot(x + (k % 2 ? 2 : -2), y - 4, 'blood0'); } for (const x of [18, 41]) F.piece(rect(x, g - 13, 2, 13), C.iron, { cast: 0 }); return F.frame(30, g);
}
function dnail(k) { const F = new Fig(12, 18), g = 14, h = [9, 9, 5, 1.6][k], R = k ? mat('blood', 2, 4, 5, 7) : RED; F.piece(chain([[6, g, 0.7], [6.4, g - h, 1]]), R, { cast: 0 }); F.piece(chain([[4, g - h, 1.1], [8.6, g - h - 0.4, 1.1]]), R, { cast: 0 }); if (!k) { F.dot(5, g - h - 1, 'blood0'); F.dot(6, g - h - 1, 'white'); } return F.frame(6, g); }
export default { maker: { pin0: K(2, apron), pin1: K(2, gloves), pin2: K(2, chair), orders: K(1, orders), bound: K(7, bound), keep: K(1, keep), dnail: K(4, dnail) } };
