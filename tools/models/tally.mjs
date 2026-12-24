// Round 200: the Tallyman, what waits under the sixth grave (sheet `mon_warden`). The clerk who counted the dead for the
// Choir and was paid by the head: a thin giant bent under a yoke, with a light on it for each of the five he sold twice
// (gold, moss, ember, blue, bone), a coat hung with coins and tally sticks, and five strokes of light under his hat.
import { Fig, chain, ell, poly, rect, ring, mat, bands, pleats, C, leg, arm, hand, robe, links, sag, stage, lerp, joint, sin, cos, PI, hyp } from './kit.mjs';
import { HALF, reactions } from './base.mjs';
import { deathFrames } from '../deaths.mjs';

const W = 250, H = 200, GY = 190, CX = 108, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 1, 0, 0), FL = { flat: true, cast: 0, line: false };
const COAT = mat('slate', 3, 5, 6, 7, 8), COATD = mat('slate', 5, 6, 7, 8, 8), LINING = mat('blood', 4, 5, 6, 7, 8), TALLY = mat('wood', 0, 1, 3, 5, 7), PAPER = mat('bone', 1, 2, 4, 5, 6), GLOVE = mat('bone', 3, 4, 6, 7, 8);
const LIGHT = [['gold', C.hot], ['moss', mat('moss', 0, 0, 1, 2, 3)], ['ember', mat('ember', 0, 0, 1, 2, 3)], ['holy', mat('holy', 0, 0, 1, 2, 3)], ['cloth', mat('cloth', 0, 0, 1, 2, 3)]];
// One lamp of the yoke: a caged light, each with its own shape of cage.
function lamp(F, x, y, l, i, sw, lit) {
  const X = x + sw, Y = y + l; links(F, [[x, y], [x + sw * 0.5, y + l * 0.5], [X, Y - 9]], C.ironD, 1.5); const [ramp, M] = LIGHT[i];
  F.piece(poly([[X - 6, Y - 8], [X, Y - 12], [X + 6, Y - 8]]), C.ironD); const w = [6, 5.4, 6.4, 5.4, 6][i], h = [15, 14, 12, 17, 13][i];
  const id = F.piece(poly([[X - w, Y - 7], [X + w, Y - 7], [X + w * 0.86, Y - 7 + h], [X - w * 0.86, Y - 7 + h]]), VOID, { cast: 0 }); F.piece(ell([X, Y - 7 + h * 0.55], w * (lit ? 0.95 : 0.78), h * (lit ? 0.48 : 0.42)), M, FL);
  F.line([[X, Y - 7 + h * 0.3], [X, Y - 7 + h * 0.8]], `${ramp}0`, id); for (const q of [-1, 0, 1]) F.piece(chain([[X + q * w * 0.92, Y - 7, q ? 1 : 0.5], [X + q * w * 0.8, Y - 7 + h, q ? 1 : 0.5]]), C.ironD, { cast: 0 }); F.piece(rect(X - w, Y - 8 + h, w * 2, 3, 1), C.ironD);
}
// The tally stick: a split pole as tall as a man, notched down one side, blood in the notches.
function stick(F, p, a, l0, l1) {
  const P = (l, q = 0) => [p[0] + cos(a) * l - sin(a) * q, p[1] + sin(a) * l + cos(a) * q]; F.piece(poly([P(l0, -3.4), P(l1 - 6, -4), P(l1, -1), P(l1 - 2, 3.4), P(l0, 3)]), TALLY, { bev: 3 });
  for (let l = l0 + 8, n = 0; l < l1 - 10; l += 5, n++) { if (Math.abs(l) < 7) continue; if (n % 5 === 4) F.line([P(l - 17, 3), P(l - 1, -3)], 'blood3'); else F.line([P(l, -4), P(l, 1)], n % 5 ? 'wood8' : 'blood4'); } F.piece(chain([[...P(l0 + 2, -4), 1.5], [...P(l0 + 2, 4), 1.5]]), C.iron); F.piece(chain([[...P(l1 - 9, -4.6), 1.6], [...P(l1 - 9, 4.4), 1.6]]), C.iron); return P;
}
function tallyman(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 4, 1.2, 7, 62, 44), sw = m ? s * 3 : k ? -9 : w ? 5 : 1, S = sh + (k ? 7 : w ? -4 : 0), B = bx + (k ? 9 : 0), YA = k ? 0.13 : w ? -0.12 : s * 0.02, Y = (u, d = 0) => [B - 2 + u * cos(YA) - d * sin(YA), S - 13 + u * sin(YA) + d * cos(YA)];
  // the far lamps, then the far arm: a hand held out for the coin; on a strike it points
  lamp(F, ...Y(-30), 21, 3, sw, k); lamp(F, ...Y(35), 19, 4, sw, k);
  const h1 = w ? [B + 36, S - 4] : k ? [B + 50, S + 12] : [B + 32, S + 30 + s]; arm(F, [B + 11, S + 5], h1, { sleeve: COATD, fore: GLOVE, r: [6, 5, 2.4], len: [22, 23], bell: 11, shift: 1, side: 1, hand: GLOVE, kind: 'claw', hk: 2.2 });
  // legs: long and thin, buckled shoes
  const G = [[7, -s * 9, 1], [-7, s * 9, 0]]; for (const [hx, d, sf] of G) { const an = [cx + hx + (m ? d : k ? (sf ? 17 : -13) : (sf ? 8 : -8)), gy - 4 - (m ? Math.max(0, (sf ? 1 : -1) * cos(t * PI / 2)) * 4 : 0)], kn = joint([cx + hx * 0.6, hip], an, 32, 32, -1); F.piece(chain([[cx + hx * 0.6, hip, 6], [...kn, 4.4], [an[0], an[1] - 3, 3]]), C.charD || C.char, { shift: sf }); F.piece(poly([[an[0] - 5, an[1] - 5], [an[0] + 5, an[1] - 5], [an[0] + 14, an[1] + 1], [an[0] + 14, an[1] + 4], [an[0] - 6, an[1] + 4]], { r: 0.6 }), C.leatherD, { shift: sf }); F.piece(rect(an[0] - 1, an[1] - 4, 5, 3.4), C.goldD); }
  // the coat: open down the front, red lining, tails to the calf
  F.piece(poly([[cx - 11, hip - 16], [cx + 12, hip - 16], [cx + 18 - sw * 0.4, hip + 34], [cx + 4 - sw, hip + 28], [cx - 15 - sw, hip + 38]]), LINING, { bev: 3, tex: pleats(cx, hip - 16, hip + 38, 10, 17, 5, 0) });
  for (const [d, sf] of [[1, 1], [-1, 0]]) { const id = F.piece(poly(d > 0 ? [[cx + 4, hip - 18], [cx + 13, hip - 18], [cx + 20, hip + 8], [cx + 27 - sw * 0.6, hip + 45], [cx + 19 - sw * 0.7, hip + 40], [cx + 13 - sw * 0.7, hip + 47], [cx + 9, hip + 10]] : [[cx - 14, hip - 18], [cx + 1, hip - 18], [cx + 1, hip + 8], [cx - 6 - sw, hip + 44], [cx - 13 - sw, hip + 50], [cx - 19 - sw, hip + 43], [cx - 28 - sw, hip + 49], [cx - 20, hip + 6]]), COAT, { bev: 6, shift: sf }); F.fold(d > 0 ? [[cx + 13, hip - 4], [cx + 18 - sw * 0.4, hip + 36]] : [[cx - 11, hip - 6], [cx - 17 - sw * 0.7, hip + 40]], 1, id); }
  // trunk
  const T = F.piece(poly([[B - 18, S + 14], [B - 17, S], [B - 9, S - 9], [B + 6, S - 10], [B + 15, S - 1], [B + 15, S + 14], [cx + 13, hip - 13], [cx - 14, hip - 13]], { smooth: true }), COAT, { bev: 9 }); F.piece(poly([[B + 1, S - 4], [B + 9, S - 4], [cx + 9, hip - 14], [cx - 1, hip - 14]]), LINING, { on: T, bev: 2 }); F.fold([[B - 9, S + 3], [B - 11, S + 22]], 1, T);
  // strings of coins over the chest and hanging from the belt, tally sticks through it
  { const P = sag([B - 13, S + 2], [cx + 11, hip - 17], 5, 9); for (const [x, y] of P) F.piece(ell([x, y], 2.6), C.gold, { cast: 1 }); for (const [x, y] of P) F.dot(x, y, 'gold5'); }
  F.piece(chain([[cx - 15, hip - 15, 2.4], [cx, hip - 12, 2.6], [cx + 13, hip - 15, 2.4]]), C.leatherD); for (const [x, l, a] of [[-11, 21, 1.75], [-6, 17, 1.6], [9, 19, 1.35]]) { const p = [cx + x, hip - 12], q = [p[0] + cos(a + s * 0.05) * l, p[1] + sin(a) * l]; F.piece(chain([[...p, 1.8], [...q, 1.7]]), TALLY); for (let i = 1; i < 5; i++) { const e = lerp(p, q, i / 5); F.line([[e[0] - 2, e[1]], [e[0], e[1]]], 'wood8'); } }
  for (let i = 0; i < 4; i++) F.piece(ell([cx + 2 - sw * 0.1 * i, hip - 7 + i * 4.6], 2.3), i % 2 ? C.goldD : C.gold); F.piece(poly([[cx + 13, hip - 13], [cx + 22, hip - 11], [cx + 20, hip + 4], [cx + 11, hip + 2]], { r: 0.8 }), PAPER, { bev: 2, tex: bands(3, 0) });
  // the yoke across the shoulders and its near lamps
  F.piece(chain([[...Y(-42, 2), 2.8], [...Y(-20, -2), 4], [...Y(0, 1), 4.6], [...Y(22, -2), 4], [...Y(43, 2), 2.8]]), C.woodD, { tex: bands(9, 0.3) }); for (const u of [-38, -22, 18, 30, 39]) F.piece(chain([[...Y(u, -3), 1.3], [...Y(u, 4), 1.3]]), C.iron);
  // the head: a stiff collar, a black hood of nothing under a wide flat hat, five strokes of light
  const hx = B + 15 + (k ? 6 : w ? -4 : 0), hy = S - 13 + (k ? 6 : w ? -5 : s * 0.6); F.piece(chain([[B - 4, S - 2, 9], [B + 4, S - 12, 7.6], [hx - 4, hy, 7]]), COATD); F.piece(poly([[hx - 14, hy + 19], [hx - 15, hy + 2], [hx - 6, hy + 9], [hx + 7, hy + 9], [hx + 13, hy + 3], [hx + 12, hy + 18], [hx, hy + 23]]), COATD, { bev: 3 });
  const v = F.piece(poly([[hx - 10, hy + 11], [hx - 11, hy - 6], [hx - 6, hy - 12], [hx + 8, hy - 12], [hx + 12, hy - 5], [hx + 11, hy + 10], [hx + 5, hy + 19], [hx - 5, hy + 18]], { smooth: true }), VOID, { cast: 0 });
  const e0 = w || k ? 'gold0' : 'gold1', e1 = w || k ? 'gold0' : 'gold2', X0 = Math.round(hx - 6), Y0 = Math.round(hy - 7), L = [17, 20, 15, 19]; for (let q = 0; q < 4; q++) { const x = X0 + q * 4; F.line([[x, Y0], [x, Y0 + 7]], e0, v); F.line([[x, Y0 + 8], [x, Y0 + L[q] - 4]], e1, v); F.line([[x, Y0 + L[q] - 3], [x, Y0 + L[q]]], 'ember3', v); } F.line([[X0 - 4, Y0 + 14], [X0 + 16, Y0 + 1]], w || k ? 'ember1' : 'ember2', v); if (k) F.line([[X0 - 4, Y0 + 15], [X0 + 16, Y0 + 2]], 'ember2', v);
  { const hat = F.piece(poly([[hx - 11, hy - 8], [hx - 13, hy - 19], [hx - 9, hy - 27], [hx - 1, hy - 23], [hx + 5, hy - 29], [hx + 9, hy - 18], [hx + 11, hy - 8]], { smooth: true }), C.char, { bev: 5 }); F.fold([[hx - 1, hy - 22], [hx + 2, hy - 14]], 1, hat); }
  F.piece(poly([[hx - 26, hy + 4], [hx - 22, hy - 5], [hx - 13, hy - 12], [hx + 13, hy - 13], [hx + 22, hy - 7], [hx + 27, hy + 4], [hx + 20, hy - 1], [hx + 11, hy - 6], [hx - 11, hy - 5], [hx - 19, hy - 1]], { smooth: true }), C.char, { bev: 2 }); for (const [x, l] of [[-22, 9], [21, 11], [24, 6]]) F.line([[hx + x, hy], [hx + x, hy + l]], 'stone7');
  lamp(F, ...Y(-40), 25, 0, sw * 1.1, k); lamp(F, ...Y(-20), 31, 1, sw, k); lamp(F, ...Y(41), 27, 2, sw * 1.1, k);
  // the near arm and the stick: carried, raised, brought down
  const h2 = w ? [B - 2, S - 26] : k ? [B + 27, S + 33] : [B - 17 + s, S + 37], a = w ? -0.7 : k ? 0.62 : -1.42; stick(F, h2, a, -34, w ? 58 : k ? 62 : 52); arm(F, [B - 11, S + 5], h2, { sleeve: COAT, fore: GLOVE, r: [7, 5.4, 2.6], len: [21, 22], bell: 12, side: w ? -1 : 1, hand: GLOVE, kind: 'claw', hk: 2.3 });
  return F.frame(cx, gy);
}
const r = reactions(() => tallyman(0), 0.8);
export default { mon_warden: { tallyman_walk: () => HALF.map((t) => tallyman(t)), tallyman_attack: () => [0, 1, 2].map((a) => tallyman(0, a)), tallyman_hit: r.hit, tallyman_die: () => deathFrames('tallyman', tallyman(0)) } };
