// Round 211: who comes to Vael with each season (SEASONS in index.html; sheet `mon_guest`): the Fallen Skater (the Long
// Snow), the Bargekeeper (the Flood), the Unnamed (the Candle Weeks) and the Last Sweep (the Ashfall). Walk, attack, hit
// and die frames like any elite; they end the way their family does.
import { Fig, chain, ell, poly, rect, ring, mat, pleats, C, leg, arm, hand, robe, cape, sag, stage, eyes, torso, sin, cos, PI, candle } from './kit.mjs';
import { HALF, reactions } from './base.mjs';
const W = 200, H = 180, GY = 166, CX = 88, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 0, 0, 0);
const hh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ICE = mat('iron', 0, 0, 2, 4, 5), ICED = mat('iron', 2, 3, 4, 5, 7), BLUE = mat('slate', 2, 3, 5, 6, 7), BLUED = mat('slate', 4, 5, 6, 7, 8), OIL = mat('moss', 4, 5, 6, 7, 8), OILD = mat('moss', 6, 6, 7, 8, 8), HULL = mat('wood', 3, 4, 5, 7, 8), PAPER = mat('bone', 0, 1, 2, 4, 5), PAPERD = mat('bone', 2, 3, 4, 6, 7), RED = mat('crimson', 3, 4, 5, 6, 8), ASH = mat('stone', 1, 2, 4, 5, 7), ASHD = mat('stone', 4, 5, 6, 7, 8), SOOT = mat('ink', 5, 4, 3, 2, 1), STRAW = mat('sand', 2, 3, 4, 6, 7), GREY = mat('shroud', 2, 3, 4, 6, 7);
const icicle = (F, x, y, l, w = 1.8) => F.piece(poly([[x - w, y], [x + w, y], [x + w * 0.4, y + l * 0.6], [x, y + l], [x - w * 0.5, y + l * 0.5]]), ICE, { bev: 1, cast: 0 });

// It came up through the ice and wears the hole: a broken sheet stands round its neck like a collar.
function skater(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6, 2, 6, 46, 26), sw = m ? s * 3 : k ? -7 : 0, B = bx + 3, S = sh + 2;
  cape(F, [B - 5, S - 2], 60, 13, t, BLUED, { q: k ? 0.7 : 0.4, teeth: 6, rag: 6 });
  arm(F, [B + 7, S + 5], w ? [B + 24, S - 12] : k ? [B + 36, S + 8] : [B + 17, S + 25], { sleeve: BLUED, fore: ICED, r: [4, 3.2, 2], len: [18, 18], shift: 1, side: 1, hand: ICED, kind: 'claw', hk: 1.7, bell: 6 });
  // the blades under the hem, then the robe, stiff with ice
  for (const [d, q] of [[9, s], [-7, -s]]) { const x = cx + d + q * 5 - sw; F.piece(chain([[x - 9, gy - 1, 1.2], [x + 8, gy - 1, 1.2], [x + 12, gy - 4, 1]]), C.steel); F.piece(poly([[x - 6, gy - 9], [x + 4, gy - 9], [x + 9, gy - 3], [x - 7, gy - 3]], { smooth: true }), BLUED, { bev: 2 }); }
  const R = robe(F, cx, hip - 9, gy - 6, 9, 19, BLUE, { sway: -sw, n: 7, belly: 0.3, jag: 4, tex: pleats(cx, hip - 9, gy - 6, 9, 19, 6) }); void R;
  for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1; icicle(F, cx - sw + q * 17, gy - 10 - Math.abs(q) * 2 + (i % 2), 5 + hh(i, 2) * 6, 1.9); }
  torso(F, B, S, cx, hip - 4, 11, 8, BLUE, { bev: 5 }); F.piece(chain([[cx - 9, hip - 6, 1.6], [cx, hip - 4, 1.8], [cx + 9, hip - 6, 1.6]]), C.rope); for (const x of [-5, 1, 6]) icicle(F, cx + x, hip - 4, 9 + x, 1.6);
  // back half of the collar of ice, the head in the hole, the front half
  const cy = S - 2, P = [[-31, -5], [-22, -13], [-9, -11], [2, -15], [14, -11], [27, -12], [34, -3], [30, 5], [19, 7], [9, 13], [-4, 9], [-15, 14], [-26, 7]].map(([x, y]) => [B + x, cy + y * 0.8 + x * (k ? 0.12 : 0.03)]);
  F.piece(poly(P), ICE, { bev: 2 }); F.piece(poly(P.slice(6).concat([[B - 31, cy - 1]]).map(([x, y], i, a) => [x, y + (i === a.length - 1 ? 0 : 3.4)])), ICED, { bev: 1 }); F.piece(poly(P.map(([x, y]) => [B + (x - B) * 0.93, cy + (y - cy) * 0.82 - 0.6])), ICE, { bev: 1, line: false }); 
  for (const p of [[[B - 25, cy - 3], [B - 14, cy + 1], [B - 11, cy + 7]], [[B + 27, cy - 5], [B + 17, cy - 2], [B + 14, cy + 4]], [[B - 12, cy - 7], [B - 17, cy - 3]]]) F.line(p, 'iron5');
  F.piece(ell([B + 2, cy], 13, 6.4), mat('sea', 7, 8, 8, 8), { cast: 0 });
  const hx = B + 4 + (k ? 4 : 0), hy = S - 13 + (w ? -2 : 0); F.piece(poly([[hx - 9, hy + 13], [hx - 10, hy], [hx - 7, hy - 9], [hx + 1, hy - 12], [hx + 8, hy - 7], [hx + 9, hy + 3], [hx + 7, hy + 13]], { smooth: true }), BLUE, { bev: 5, tex: (x) => (Math.floor(x) % 4 === 0 ? 1 : 0) }); const v = F.piece(poly([[hx - 2, hy - 7], [hx + 5, hy - 6], [hx + 8, hy + 1], [hx + 6, hy + 11], [hx - 1, hy + 11], [hx - 4, hy + 1]], { smooth: true }), VOID, { cast: 0 }); eyes(F, hx + 2, hy + 2, { shape: 'far', eye: 'holy0', glow: 'holy2', on: v, flare: k });
  for (const [x, l] of [[-2, 7], [2, 4], [6, 8]]) icicle(F, hx + x, hy - 7, l, 1.3);
  // the near arm drags a splinter of the ice as long as a man
  const h = w ? [B - 6, S - 22] : k ? [B + 29, S + 14] : [B + 2, S + 27], a = w ? -1 : k ? 0.16 : 1.1; { const c = cos(a), q = sin(a), p = (u, z) => [h[0] + c * u - q * z, h[1] + q * u + c * z]; F.piece(poly([p(-15, 0), p(-8, -4), p(20, -5), p(43, 0), p(17, 4), p(-7, 3)]), ICE, { bev: 2 }); F.line([p(-6, 0), p(12, -1), p(33, 0)], 'iron4'); }
  arm(F, [B - 8, S + 6], h, { sleeve: BLUE, fore: ICED, r: [4.6, 3.8, 2.2], len: k ? [20, 20] : [16, 16], side: w ? -1 : 1, hand: ICED, kind: 'fist', hk: 1.8, bell: 7 });
  return F.frame(cx, gy);
}
// The water brought him with it. Oilskins, half a boat across the shoulders for a roof, a hooked pole, a lamp that is still lit.
function bargekeeper(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6, 2.4, 5, 45, 27), B = bx + 2, S = sh + 3;
  for (const [d, g, M, z] of [[7, G.f, OILD, 1], [-6, G.b, OIL, 0]]) leg(F, [cx + d * 0.6, hip], [cx + d + g.x, gy - 4 + z * -1 - g.up], { thigh: M, shin: M, boot: C.leatherD, cuff: C.leather, r: [6, 5.2, 4.2], toe: 8.6, shift: z });
  arm(F, [B + 10, S + 3], w ? [B + 20, S - 14] : k ? [B + 37, S + 7] : [B + 22, S + 8], { sleeve: OILD, fore: OILD, r: [5, 4.4, 3], len: [18, 18], shift: 1, side: 1, hand: C.tan, kind: 'fist', hk: 1.8, bell: 5 });
  // the coat, heavy and wet, weed at the hem
  robe(F, cx, hip - 14, gy - 13, 13, 20, OIL, { sway: m ? -s * 2 : k ? 5 : 0, n: 6, belly: 0.5, jag: 3, tex: pleats(cx, hip - 14, gy - 13, 13, 20, 5) }); torso(F, B, S, cx, hip - 3, 15, 12, OIL, { bev: 7 }); F.fold([[B + 3, S + 2], [cx + 3, hip + 14]], 2); for (let i = 0; i < 4; i++) F.piece(ell([B + 6 - i * 0.6, S + 8 + i * 8], 1.5), C.goldD, { cast: 0 }); F.piece(chain([[cx - 13, hip - 3, 1.9], [cx, hip, 2], [cx + 13, hip - 3, 1.9]]), C.tan);
  for (const [x, l] of [[-15, 12], [-8, 8], [9, 14], [15, 9]]) F.piece(chain([[cx + x, gy - 17, 1.5], [cx + x - s * 1.5, gy - 17 + l, 0.8]]), C.mossD, { cast: 0 });
  // a net over the far shoulder; the lamp at the belt
  { const lx = cx - 15 - s, ly = hip + 11; F.line(sag([cx - 11, hip - 2], [lx, ly - 7], 1, 4), 'iron6'); F.piece(poly([[lx - 5, ly - 5], [lx + 5, ly - 5], [lx + 4, ly + 7], [lx - 4, ly + 7]]), C.iron, { bev: 1 }); F.piece(rect(lx, ly + 1, 2.8, 4), mat('gold', 0, 0, 1, 2), { cast: 0, line: false }); F.piece(poly([[lx - 6, ly - 5], [lx, ly - 10], [lx + 6, ly - 5]]), C.iron, { bev: 1 }); }
  // hood and what is in it, then the hull over the head
  const hx = B + 5 + (k ? 3 : 0), hy = S - 11; F.piece(poly([[hx - 11, hy + 13], [hx - 11, hy - 3], [hx - 5, hy - 11], [hx + 6, hy - 10], [hx + 10, hy], [hx + 9, hy + 12]], { smooth: true }), OILD, { bev: 5 }); const v = F.piece(ell([hx + 2, hy + 2], 6.6, 9), VOID, { cast: 0 }); eyes(F, hx + 2.4, hy + 3, { shape: 'drip', eye: 'gold0', glow: 'gold3', on: v, flare: k });
  { const o = m ? s * 0.6 : 0, y = hy - 11 + o, x = B - 2; F.piece(poly([[x - 40, y + 14], [x - 33, y - 3], [x - 16, y - 13], [x + 10, y - 15], [x + 32, y - 6], [x + 45, y + 9], [x + 28, y + 5], [x + 2, y + 3], [x - 20, y + 6]], { smooth: true }), HULL, { bev: 7 }); for (const d of [0, 1]) F.line([[x - 36 + d * 3, y + 6 - d * 7], [x - 14, y - 2 - d * 6], [x + 10, y - 5 - d * 5], [x + 36 - d * 7, y + 3 - d * 5]], 'wood8'); F.piece(chain([[x - 40, y + 14, 1.8], [x - 20, y + 6, 1.9], [x + 2, y + 3, 1.9], [x + 28, y + 5, 1.8], [x + 45, y + 9, 1.6]]), C.wood); F.piece(chain([[x - 34, y - 3, 1.5], [x - 14, y - 14, 1.6], [x + 11, y - 16, 1.6], [x + 35, y - 5, 1.4]]), C.woodD); for (const [X, l] of [[-30, 10], [-12, 6], [21, 8], [34, 11]]) F.piece(chain([[x + X, y + 6, 1.3], [x + X + s, y + 6 + l, 0.7]]), C.mossD, { cast: 0 }); }
  // the pole
  const h = w ? [B - 4, S - 9] : k ? [B + 26, S + 12] : [B + 14, S + 21], a = w ? -0.95 : k ? 0.08 : -1.32, p = (u, z = 0) => [h[0] + cos(a) * u - sin(a) * z, h[1] + sin(a) * u + cos(a) * z]; F.piece(chain([[...p(-34), 1.7], [...p(55), 1.5]]), C.wood); F.piece(chain([[...p(53), 1.8], [...p(66), 1]]), C.steel); F.piece(chain([[...p(56), 1.6], [...p(63, 5), 1.4], [...p(60, 11), 1.1], [...p(54, 11), 0.7]]), C.steel);
  arm(F, [B - 11, S + 5], h, { sleeve: OIL, fore: OIL, r: [6, 5, 3.4], len: k ? [20, 20] : [16, 17], side: w ? -1 : 1, hand: C.tan, kind: 'fist', hk: 2, bell: 6 });
  return F.frame(cx, gy);
}
// Every name nobody called. Paper slips sewn on a red cord round and round a body that may not be there; a lantern for a head.
function slip(F, x, y, l, w, a, i, M) { const c = cos(a), q = sin(a), P = (u, z) => [x + c * u - q * z, y + q * u + c * z], id = F.piece(poly([P(0, -w), P(l, -w * 0.95), P(l * 0.97, w * 0.9), P(0, w)]), M || (hh(i, 3) < 0.2 ? RED : hh(i, 4) < 0.45 ? PAPERD : PAPER), { bev: 1 }); for (let r = 1; r < l / 3 - 1; r++) if (hh(i, r + 9) > 0.18) F.line([P(r * 3 + 1, -w * 0.5), P(r * 3 + 1, w * (0.1 + hh(i, r) * 0.4))], 'ink3', id); return id; }
function unnamed(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 4, 1.4, 5, 46, 24), B = bx + 2, S = sh, sw = m ? s * 2.4 : k ? -7 : 0;
  for (let i = 0; i < 9; i++) slip(F, B - 6 - i * 0.8, S + 4 + i * 6, 25 + hh(i, 1) * 17, 3.4, PI - 0.1 - i * 0.12 + s * 0.06 - (k ? 0.24 : 0), i + 50); // streaming off the back
  arm(F, [B + 7, S + 4], w ? [B + 22, S - 15] : k ? [B + 37, S + 3] : [B + 19, S + 19], { sleeve: PAPERD, fore: SOOT, r: [4, 3, 1.6], len: [18, 18], shift: 1, side: 1, hand: SOOT, kind: 'claw', hk: 1.8, bell: 6 });
  robe(F, cx, hip - 8, gy, 8, 18, SOOT, { sway: -sw, n: 6, belly: 0.3 }); for (let r = 0; r < 6; r++) { const u = r / 5, y = gy - 15 - r * 9, ww = 21 - u * 11, n = 8 - (r > 3 ? 2 : 0), x0 = cx - sw * (1 - u) + (B - cx) * u; for (let i = 0; i < n; i++) { const q = (i + (r % 2) * 0.5) / (n - 0.5) * 2 - 1; if (Math.abs(q) > 1.04) continue; slip(F, x0 + q * ww, y - 2, 16 + hh(i, r) * 5 - (r ? 0 : 5), 3, PI / 2 - q * 0.18 - s * 0.05, r * 11 + i); } F.line(sag([x0 - ww - 1, y - 3], [x0 + ww + 1, y - 3], 1.4, 8), 'crimson4'); }
  // shoulders: a yoke of wax with candles that never matched
  F.piece(poly([[B - 14, S + 9], [B - 13, S - 1], [B - 4, S - 5], [B + 7, S - 4], [B + 13, S + 2], [B + 12, S + 11], [B + 4, S + 9], [B - 3, S + 14], [B - 8, S + 8]], { smooth: true }), mat('bone', 0, 1, 2, 3, 5), { bev: 4 });
  for (const [x, y, h] of [[-12, -1, 8], [-8, -3, 12], [10, -2, 10], [13, 1, 6]]) candle(F, B + x, S + y, h);
  // the lantern: ribs of wood, paper between, one name burning through it
  const hx = B + 2 + (k ? 5 : 0), hy = S - 19 + (w ? -2 : 0), g = F.piece(poly([[hx - 7, hy + 13], [hx - 12, hy + 3], [hx - 11, hy - 8], [hx - 5, hy - 14], [hx + 5, hy - 14], [hx + 11, hy - 8], [hx + 12, hy + 3], [hx + 7, hy + 13]], { smooth: true }), k ? mat('gold', 0, 0, 1, 2, 4) : mat('gold', 1, 2, 3, 4, 6), { bev: 6 }); for (const x of [-8, -3, 3, 8]) F.line([[hx + x * 0.5, hy - 13], [hx + x * 1.3, hy - 2], [hx + x * 0.7, hy + 12]], 'wood6', g); const v = F.piece(poly([[hx - 4, hy - 13], [hx + 7, hy - 12], [hx + 5, hy - 7], [hx + 10, hy - 4], [hx + 7, hy + 1], [hx + 10, hy + 6], [hx + 5, hy + 12], [hx - 5, hy + 12], [hx - 2, hy + 5], [hx - 7, hy + 1], [hx - 3, hy - 4], [hx - 8, hy - 8]]), mat('ink', 1, 1, 0, 0), { cast: 0, line: false }); for (const [y, l, i] of [[-9, 8, 0], [-3, 11, 1], [3, 9, 2], [9, 7, 3]]) for (let q = 0; q < l; q++) if (hh(q >> 1, i) > 0.28) { F.dot(hx - 3 + q + (i % 2), hy + y, k ? 'gold0' : q % 3 ? 'gold2' : 'ember2'); if (q % 4 === 1) F.dot(hx - 3 + q + (i % 2), hy + y + 1, 'ember3'); } void v; for (const y of [-14, 13]) F.piece(rect(hx, hy + y, 7, 1.6), C.woodD, { cast: 0 }); F.piece(chain([[hx - 6, hy - 15, 1], [hx, hy - 22, 1.1], [hx + 6, hy - 15, 1]]), C.iron); for (const d of [-1, 1]) slip(F, hx + d * 7, hy + 13, 13, 2, PI / 2 - s * 0.1, d + 90, RED);
  const h = w ? [B - 11, S - 20] : k ? [B + 32, S + 13] : [B + 6, S + 25]; if (!k) F.line(sag(h, [cx - 14, hip + 20], 6, 8), 'crimson4'); arm(F, [B - 8, S + 6], h, { sleeve: PAPER, fore: SOOT, r: [4.6, 3.6, 1.8], len: k ? [21, 21] : [16, 16], side: w ? -1 : 1, hand: SOOT, kind: 'claw', hk: 2, bell: 7 }); for (let i = 0; i < 4; i++) slip(F, h[0] - 6 - i * 3, h[1] + 1 - i * (k ? 1.4 : 2.4), 10 + i * 2, 2, PI / 2 + 0.12 * i - s * 0.06, 70 + i);
  return F.frame(cx, gy);
}
// It has been sweeping since before the furnace went out. A bucket for a head, a broom twice its height, and a coat that still smoulders.
function sweep(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 7, 2.6, 6, 48, 22), B = bx + 6, S = sh + 5, ember = (x, y) => hh(Math.floor(x / 2) + 5, Math.floor(y / 2)) < 0.035;
  cape(F, [B - 8, S - 3], 70, 16, t, ASHD, { q: k ? 0.7 : 0.45, teeth: 7, rag: 8 });
  for (const [d, f, M, z] of [[7, G.f, ASHD, 1], [-6, G.b, ASH, 0]]) leg(F, [cx + d * 0.6, hip], [cx + d + f.x, gy - 3 - z - f.up], { thigh: M, shin: M, boot: C.brownD, r: [5, 4, 3], toe: 8.4, shift: z });
  const g = w ? [B - 16, S - 14] : k ? [B + 22, S + 24] : [B + 9, S + 26], a = w ? -2.1 : k ? 0.62 : 1.28 + s * 0.06, p = (u, z = 0) => [g[0] + cos(a) * u - sin(a) * z, g[1] + sin(a) * u + cos(a) * z], g2 = p(-19);
  arm(F, [B + 9, S + 4], g2, { sleeve: ASHD, fore: SOOT, r: [4.4, 3.4, 2.2], len: [18, 18], shift: 1, side: 1, hand: SOOT, kind: 'fist', hk: 1.8 });
  // a long coat, burnt through along its edges
  robe(F, cx, hip - 12, gy - 9, 10, 18, ASH, { sway: m ? -s * 3 : k ? 7 : 0, n: 7, belly: 0.3, jag: 6, tex: pleats(cx, hip - 12, gy - 9, 10, 18, 5) }); torso(F, B, S, cx, hip - 4, 13, 9, ASH, { bev: 6 }); for (let i = 0; i < 22; i++) { const u = hh(i, 5) * 2 - 1, y = gy - 12 - hh(i, 6) * 13; F.dot(cx + u * 17, y, ['ember2', 'ember3', 'crimson4'][i % 3]); } void ember;
  F.piece(chain([[B - 12, S + 1, 2.4], [B - 1, S + 13, 2.4], [cx + 9, hip - 5, 2.2]]), C.brownD); for (const [x, y] of [[-6, 7], [2, 17]]) F.piece(rect(B + x, S + y, 2.4, 3.4), C.iron, { bev: 1 });
  F.piece(poly([[B - 17, S + 7], [B - 15, S - 3], [B - 5, S - 8], [B + 8, S - 6], [B + 15, S + 2], [B + 13, S + 9], [B + 2, S + 5], [B - 8, S + 9]], { smooth: true }), GREY, { bev: 5 }); // ash lies on its shoulders
  // the bucket
  const hx = B + 7 + (k ? 5 : 0), hy = S - 10 + (k ? 3 : w ? -3 : 0); F.piece(poly([[hx - 10, hy + 12], [hx - 8, hy - 11], [hx + 7, hy - 12], [hx + 11, hy + 11]]), C.iron, { bev: 4 }); for (const y of [-9, 9]) F.line([[hx - 9 - y * 0.08, hy + y], [hx + 9 + y * 0.1, hy + y - 1]], 'iron7'); const v = F.piece(poly([[hx - 3, hy - 5], [hx + 8, hy - 6], [hx + 9, hy + 4], [hx - 4, hy + 5]]), VOID, { cast: 0 }); eyes(F, hx + 2.6, hy - 0.4, { shape: 'ash', eye: 'ember1', glow: 'ember3', on: v, flare: k }); F.piece(chain([[hx - 10, hy - 8, 1.1], [hx - 1, hy - 20, 1.2], [hx + 9, hy - 9, 1.1]]), C.ironD); F.piece(poly([[hx - 8, hy - 12], [hx - 3, hy - 16], [hx + 4, hy - 15], [hx + 7, hy - 12]], { smooth: true }), GREY, { bev: 1, cast: 0 });
  // the broom
  F.piece(chain([[...p(-46), 1.8], [...p(34), 1.8]]), C.wood); const bq = m ? s * 0.12 : k ? 0.3 : 0; for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1, e = p(33, q * 3), z = a + q * 0.55 - bq; F.piece(chain([[...e, 1.9], [e[0] + cos(z) * 14, e[1] + sin(z) * 14, 1.7], [e[0] + cos(z - q * 0.1) * 26, Math.min(gy + 1, e[1] + sin(z - q * 0.1) * 26), 0.7]]), i % 3 ? STRAW : C.tan, { cast: 0 }); } F.piece(chain([[...p(35, -5), 2], [...p(35, 5), 2]]), C.crimsonD); F.piece(chain([[...p(40, -7), 1.4], [...p(40, 7), 1.4]]), C.crimsonD);
  arm(F, [B - 10, S + 5], g, { sleeve: ASH, fore: SOOT, r: [5.4, 4.2, 2.6], len: k ? [20, 20] : [17, 17], side: w ? -1 : 1, hand: SOOT, kind: 'fist', hk: 2 });
  return F.frame(cx, gy);
}
const mon_guest = {}; for (const [id, fn] of Object.entries({ skater, bargekeeper, unnamed, lastsweep: sweep })) { const r = reactions(() => fn(0), 0.8); mon_guest[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_guest[`${id}_attack`] = () => [fn(0, 0), fn(0, 1), fn(0, 2)]; mon_guest[`${id}_hit`] = r.hit; mon_guest[`${id}_die`] = r.die; }
export default { mon_guest };
