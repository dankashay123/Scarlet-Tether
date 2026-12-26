// The rare monsters. Round 193: drawn in separate inked pieces (tools/ink.mjs, kit.mjs). About 62 to 70 px tall, facing
// right, frames anchored at the feet. t runs 0 to 4 over a walk; atk 0 and 1 are the wind-up (1 a touch lower), 2 the strike.
import { Fig, chain, ell, poly, rect, join, ring, mat, bands, pleats, C, leg, arm, hand, robe, cape, belt, gait, halo, sword, haft, links, sag, candle, torso, hood, skullAt, face, eyes, sin, cos, PI, lerp } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';

const W = 124, H = 110, GY = 102, CX = 54;
// Common set-up: the frame, the walk or stance, and the body's anchor points.
function start(t, atk, amp, lift, sp, legs, body) {
  const F = new Fig(W, H), G = gait(t, atk < 0 ? -1 : atk === 2 ? 1 : 0, amp, lift, sp), y = G.B + (atk === 1 ? 1 : 0), X = G.lean + (atk === 1 ? -0.6 : 0);
  return { F, G, y, X, s: G.s, cx: CX, gy: GY, hip: GY - legs + y, sh: GY - legs - body + y, bx: CX + X * 0.9, w: atk === 0 || atk === 1, k: atk === 2, m: atk < 0 };
}

// ============================================================ the knight ===
// Ossuary Knight: a crowned skeleton in fluted plate and a violet tabard, both hands to a greatsword.
function knight(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 5.4, 2.6, 6.4, 24, 17);
  cape(F, [bx - 4, sh], 34, 7, t, C.violetD, { q: PV(w, k, 0.5, 0.85, 0.5), hem: C.gold, teeth: 4 });
  const h1 = PV(w, k, [bx - 1, sh - 16], [bx + 17, sh + 9], [bx + 9, sh + 13 + s]), a = PV(w, k, -2.5, 0.5, 0.85), h2 = [h1[0] - cos(a) * 4.4, h1[1] - sin(a) * 4.4];
  arm(F, [bx + 7.4, sh + 2], h1, { sleeve: C.ironD, fore: C.iron, r: [3, 2.6, 2.1], shift: 1, side: w ? 1 : 1 });
  const lg = (hx, d, sf) => { const an = [cx + hx + d.x, gy - 2.6 - d.up], kn = leg(F, [cx + hx, hip], an, { thigh: C.ironD, shin: C.iron, foot: C.iron, r: [3.8, 3, 2.3], shift: sf, toe: 6, len: [11.4, 11] }); F.piece(poly([[kn[0] - 2.6, kn[1] - 2.4], [kn[0] + 2, kn[1] - 3], [kn[0] + 4, kn[1]], [kn[0] + 2, kn[1] + 3], [kn[0] - 2.4, kn[1] + 2.4]]), C.steel, { shift: sf }); F.line([[an[0] + 1.8, an[1] - 0.6], [an[0] + 1.8, an[1] + 1.6]], 'outline'); F.line([[an[0] + 4, an[1] + 0.2], [an[0] + 4, an[1] + 1.6]], 'outline'); F.line([lerp(kn, an, 0.4), lerp(kn, an, 0.8)], 'iron0'); };
  lg(3, G.f, 1); lg(-3, G.b, 0);
  for (const [d, sf] of [[-6.4, 0], [6, 1]]) for (let i = 0; i < 2; i++) F.piece(poly([[cx + d - 3, hip - 4 + i * 4], [cx + d + 3, hip - 4 + i * 4], [cx + d * 1.15 + 3.4, hip + 1 + i * 4], [cx + d * 1.15, hip + 2.6 + i * 4], [cx + d * 1.15 - 3.4, hip + 1 + i * 4]]), C.iron, { shift: sf });
  // tabard with a gilt skull
  const V = torso(F, bx, sh, cx, hip - 3, 9.4, 6.4, C.iron); F.line([[bx - 6, sh + 6], [bx - 6.4, sh + 11]], 'iron0', V);
  const T = F.piece(poly([[bx - 4, sh - 2.6], [bx + 6, sh - 2.6], [bx + 5.6, sh + 8], [cx + 5, hip - 4], [cx + 5.6 - s, hip + 11], [cx + 1 - s, hip + 14], [cx - 4 - s, hip + 11], [cx - 4, hip - 4]]), C.violet, { tex: pleats(cx, hip - 4, hip + 14, 5, 6, 3, 0.1), bev: 3 }); F.line([[cx - 4 - s, hip + 9.6], [cx + 1 - s, hip + 12.4], [cx + 5.4 - s, hip + 9.6]], 'gold1', T);
  F.stamp(bx - 2, sh + 1, ['g..g..G', 'gg.g.GG', 'ggggGGG', '...g...', '.ggggG.', '...g...', '...G...', '...G...'], { g: 'gold1', G: 'gold2' }, { on: T });
  F.piece(chain([[cx - 7, hip - 4, 1.6], [cx + 7, hip - 4, 1.6]]), C.leather); F.piece(rect(cx - 1, hip - 6, 4, 4), C.gold); F.dot(cx + 0.6, hip - 4.6, 'outline');
  F.piece(chain([[bx - 5, sh - 2, 2], [bx + 1, sh - 0.6, 2.2], [bx + 6.4, sh - 2, 2]]), C.steel);
  // the skull and the crown
  const hx = bx + 2, hy = sh - 10; F.piece(chain([[bx + 1, sh - 2, 1.6], [hx, hy + 5, 1.6]]), C.boneD, { tex: bands(2, 0) });
  face(F, 'skull', hx - 7, hy - 10, C.bone, { eye: 'violet0', glow: 'violet2', shape: 'slits', shade: 7, open: k ? 1 : 0 });
  F.piece(poly([[hx - 8, hy - 4], [hx - 9.4, hy - 14], [hx - 5, hy - 9], [hx - 2.6, hy - 17], [hx + 0.8, hy - 9.6], [hx + 5, hy - 16], [hx + 6.4, hy - 9], [hx + 9.6, hy - 13], [hx + 8.6, hy - 4.6], [hx + 1, hy - 3]]), C.gold, { bev: 2 }); F.line([[hx - 8, hy - 5.4], [hx + 1, hy - 4.4], [hx + 8, hy - 6]], 'gold3'); for (const [q, c] of [[-4, 'blood0'], [1, 'holy2'], [5, 'blood0']]) F.stamp(hx + q - 1, hy - 8, ['.c.', 'ccd', '.d.'], { c, d: c === 'holy2' ? 'holy4' : 'blood2' });
  sword(F, h1, a, 34, 2.7, C.steel, { hilt: 8, guard: C.gold }); F.piece(ell([h1[0] + cos(a) * 2.4, h1[1] + sin(a) * 2.4], 1.2), C.violet, { cast: 0 }); hand(F, h1, C.ironD, 'fist', a, { hk: 1.1 });
  arm(F, [bx - 5.6, sh + 2.8], h2, { sleeve: C.ironD, fore: C.iron, r: [3.3, 2.8, 2.2], hand: C.ironD, kind: 'fist', hk: 1.15, cuff: C.steel, side: PV(w, k, -1, 1, 1), mid: (e) => F.piece(ell(e, 2.8), C.steel) });
  for (let i = 1; i >= 0; i--) F.piece(ell([bx - 9 + i * 0.4, sh + 0.4 + i * 3], 5.4 - i * 0.6, 3.8, 0.25), C.iron); F.piece(poly([[bx - 13, sh - 1], [bx - 12, sh - 7], [bx - 9, sh - 2.4]]), C.gold);
  F.piece(ell([bx + 9, sh + 0.4], 4.4, 3.6, -0.2), C.iron, { shift: 1 });
  return F.frame(cx, gy);
}

// ======================================================= tithe collector ===
// The Tithe Collector: a fat priest in crimson brocade, a mitre, rings on every finger, coin purses, a smoking censer.
function collector(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3.4, 1.4, 4, 24, 20);
  const h1 = PV(w, k, [bx + 9, sh - 12], [bx + 20, sh + 3], [bx + 15, sh + 11 + s]), ca = PV(w, k, [h1[0] - 12, h1[1] - 7], [h1[0] + 13, h1[1] + 9], [h1[0] + 1 - s * 3, h1[1] + 14]);
  arm(F, [bx + 9, sh + 3], h1, { sleeve: C.crimson, fore: C.crimson, r: [4.4, 3.4, 2.2], bell: 5, trim: 'gold1', hand: C.skin, kind: 'fist', hk: 1.1, shift: 1, side: w ? 1 : 1 });
  links(F, sag(h1, ca, PV(w, k, 2, 2, 0), 5), C.gold, 1.5);
  F.piece(ell([ca[0], ca[1] + 3], 4.6, 4.2), C.gold); F.piece(chain([[ca[0] - 4, ca[1] + 2.4, 1], [ca[0] + 4, ca[1] + 2.4, 1]]), C.goldD); for (const d of [-2, 0, 2]) F.dot(ca[0] + d, ca[1] + 4.6, d ? 'ember1' : 'ember0'); F.piece(poly([[ca[0] - 2.4, ca[1] - 1], [ca[0], ca[1] - 5], [ca[0] + 2.4, ca[1] - 1]]), C.goldD);
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x + (sf ? 3 : -3) - 2.6, gy - 3.6 - d.up], [cx + d.x + (sf ? 3 : -3) + 2.6, gy - 3.4 - d.up], [cx + d.x + (sf ? 3 : -3) + 6, gy - d.up], [cx + d.x + (sf ? 3 : -3) - 2.8, gy - d.up]]), C.crimsonD, { shift: sf });
  robe(F, cx, hip - 5, gy - 2, 11, 14.6, C.crimsonD, { n: 9, trim: C.gold, sway: -s });
  robe(F, cx, hip - 6, gy - 9, 11.6, 13.6, C.white, { n: 8, jag: 1.6, sway: -s * 0.8, ph: 0.3 });
  // belly under a cope, brocade down the front
  const V = F.piece(poly([[bx - 11, sh + 2], [bx - 5, sh - 3.4], [bx + 6, sh - 3.4], [bx + 12, sh + 2], [bx + 14, sh + 11], [cx + 12.6, hip - 2], [cx, hip + 1], [cx - 12.6, hip - 2], [bx - 13.4, sh + 11]], { smooth: true }), C.crimson, { bev: 7 });
  const BR = F.piece(poly([[bx - 1, sh - 3], [bx + 6, sh - 3], [bx + 9, sh + 10], [cx + 7 - s, gy - 12], [cx - 0 - s, gy - 12], [bx, sh + 10]]), C.gold, { bev: 3 }); for (let i = 0; i < 5; i++) F.stamp(bx + 2 + (i > 1 ? 1 : 0), sh + 1 + i * 6, ['.c.', 'ccc', '.c.'], { c: 'crimson2' }, { on: BR });
  F.fold([[bx - 10, sh + 8], [bx - 6, sh + 13], [bx - 3, sh + 18]], 1, V); F.fold([[bx - 7, sh + 1], [bx - 5, sh + 6]], 1, V);
  belt(F, cx, hip - 4.6, 12.6, C.leather, { buckle: C.gold, dip: 1.4, bx: 4 });
  for (const [d, r] of [[-9, 3], [-4, 2.5]]) { F.piece(ell([cx + d, hip + 1.4 + s * 0.4], r, r * 1.15), C.leather); F.piece(chain([[cx + d - 1.4, hip - 2 + s * 0.4, 0.9], [cx + d + 1.4, hip - 2 + s * 0.4, 0.9]]), C.gold); F.dot(cx + d, hip + 1, 'gold0'); }
  // collar, jowls, mitre
  F.piece(poly([[bx - 10, sh + 1], [bx - 6, sh - 4], [bx + 8, sh - 4], [bx + 11, sh + 1], [bx + 5, sh + 3.4], [bx + 1, sh + 1.4], [bx - 4, sh + 4]], {}), C.gold);
  const hx = bx + 2.6, hy = sh - 8.6; for (const [a, l] of [[-9, 9], [-7, 12], [-5, 10]]) F.piece(chain([[hx + a, hy - 2, 2], [hx + a - 1, hy + l * 0.6, 1.8], [hx + a - s * 0.5, hy + l, 0.8]]), C.white, { cast: 0 }); face(F, 'miser', hx - 7, hy - 9, C.skin, { eye: 'gold0', glow: 'ember2', shape: 'odd', shade: 7, open: k ? 1 : 0 });
  F.piece(poly([[hx - 8.4, hy - 4], [hx - 9, hy - 14], [hx - 0.4, hy - 26], [hx + 8.4, hy - 14], [hx + 8.4, hy - 5]], {}), C.white, { bev: 5 }); F.piece(poly([[hx - 1.6, hy - 5], [hx - 1.6, hy - 21.4], [hx - 0.2, hy - 23.4], [hx + 1.4, hy - 21.4], [hx + 1.4, hy - 5]]), C.gold); F.piece(chain([[hx - 8.4, hy - 4.6, 1.7], [hx, hy - 3.8, 1.8], [hx + 8.4, hy - 5.4, 1.7]]), C.gold); F.piece(ell([hx - 0.2, hy - 12], 1.7), C.gore); for (const d of [-4.6, 4]) { F.line([[hx + d, hy - 10], [hx + d, hy - 7]], 'gold2'); F.line([[hx + d - 1, hy - 9], [hx + d + 1, hy - 9]], 'gold2'); }
  const h2 = PV(w, k, [bx - 16, sh + 3], [bx - 15, sh + 7], [bx + 1, sh + 13.6]);
  arm(F, [bx - 6.7, sh + 3.8], h2, { sleeve: C.crimson, fore: C.crimson, r: [4.8, 3.8, 2.4], bell: 5.4, trim: 'gold1', hand: C.skin, kind: 'open', side: 1, hk: 1.05, len: [9, 9] }); if (m) for (const d of [2.4, 3.8]) F.dot(h2[0] + d, h2[1], 'gold0');
  return F.frame(cx, gy);
}

// ============================================================ mother wax ===
// Mother Wax: a stooped matron run together out of candle ends, lit wicks down her spine, a soot shawl, arms that drip.
function motherwax(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 2.6, 0.8, 3, 26, 15);
  for (const [dx, dy, h, i] of [[-13, 7, 9, 0], [-10, 1, 11, 1], [-6, -3, 9, 2], [-14.6, 14, 7, 3]]) candle(F, bx + dx, sh + dy, h, { f: sin(t * PI / 2 + i), fk: 1.1, r: 1.7 });
  const h1 = PV(w, k, [bx + 10, sh - 12], [bx + 20, sh + 6], [bx + 15, sh + 10 + s]);
  arm(F, [bx + 7, sh + 3], h1, { sleeve: C.wax, fore: C.wax, r: [3.4, 2.8, 2.2], hand: C.wax, kind: 'open', shift: 1, side: w ? 1 : 1, hk: 1.1, ang: -0.9 });
  if (!k) { const b = [h1[0] + 1.6, h1[1] - 5.4]; F.piece(ell(b, 4, 3.8), C.ember); F.line([[b[0] - 2, b[1] + 1], [b[0], b[1] - 0.6], [b[0] + 2, b[1] + 1.4]], 'ember4'); F.dot(b[0] - 1, b[1] - 6 + s, 'ember1'); F.dot(b[0] + 1.6, b[1] - 7 - s, 'ember2'); } else for (const [d, e] of [[4, -2], [6, 1], [8, -3]]) F.dot(h1[0] + d, h1[1] + e, 'ember1');
  // a skirt of runs and stubs
  const S = robe(F, cx, hip - 6, gy, 8, 14, C.wax, { n: 9, tex: null, sway: -s * 0.6 });
  for (let i = -3; i <= 3; i++) { const x = cx + i * 3.7 - s * 0.3, l = [13, 19, 10, 22, 15, 20, 12][i + 3], y0 = hip - 3 + Math.abs(i); F.piece(chain([[cx + i * 2.4, y0, 1.5], [x, y0 + l * 0.6, 1.7], [x + i * 0.3, y0 + l, 2.1]]), C.wax, { shift: i > 1 ? 1 : 0 }); }
  for (const [dx, h, i] of [[-11, 6, 0], [-6, 4, 1], [10, 5, 2]]) candle(F, cx + dx, gy - 0.4, h, { f: sin(t * PI / 2 + i * 2), fk: 0.8, r: 1.5 });
  // body and shawl, stitched and singed
  F.piece(poly([[bx - 10, sh + 4], [bx - 6, sh - 3], [bx + 4, sh - 3.6], [bx + 9, sh + 2], [bx + 8, sh + 10], [cx + 8, hip - 3], [cx - 8, hip - 3], [bx - 10, sh + 11]], { smooth: true }), C.wax, { bev: 6 });
  const K = F.piece(poly([[bx - 12.6, sh + 7], [bx - 9, sh - 3], [bx - 1, sh - 7], [bx + 6, sh - 4], [bx + 9.6, sh + 3], [bx + 6, sh + 5], [bx + 4, sh + 10], [bx + 0.4, sh + 6], [bx - 3, sh + 12], [bx - 6, sh + 7.6], [bx - 9, sh + 13]]), C.slateD, { bev: 5 }); F.fold([[bx - 5, sh - 3], [bx - 8, sh + 6]], -1, K); F.fold([[bx + 1, sh - 4], [bx - 1, sh + 4]], 1, K); for (const [a, b] of [[-9, 5], [-4, 8], [3, 4], [6, 1]]) F.dot(bx + a, sh + b, 'ember3', K);
  // the face: one eye sealed, the mouth run half shut, a crown of wicks
  const hx = bx + 6.4 + (PV(w, k, 0, 2, 0)), hy = sh - 7 + (PV(w, k, 0, 1.6, 0));
  for (const [dx, h, i] of [[-5, 7, 0], [-1, 9, 1], [3, 7, 2]]) candle(F, hx + dx, hy - 6, h, { f: sin(t * PI / 2 + i), r: 1.6, fk: 1.05 });
  face(F, 'waxen', hx - 7, hy - 8, C.wax, { eye: 'gold0', glow: 'ember2', shape: 'twin', open: k ? 2 : 0 });
  for (const [dx, y0, l] of [[-6, 4, 9], [7, 5, 6], [-1, 11, 5]]) F.piece(chain([[hx + dx, hy + y0, 1.2], [hx + dx, hy + y0 + l, 1.5]]), C.wax);
  const h2 = PV(w, k, [bx - 13, sh + 8], [bx - 12, sh + 10], [bx - 3 + s * 0.5, sh + 14]);
  arm(F, [bx - 5.6, sh + 4.4], h2, { sleeve: C.wax, fore: C.wax, r: [3.8, 3, 2.4], hand: C.wax, kind: 'open', side: 1, hk: 1.1, len: [8.6, 8.6], mid: (e, wr) => { for (const u of [0.1, 0.6]) { const p = lerp(e, wr, u); F.piece(chain([[p[0], p[1] + 1, 1.1], [p[0], p[1] + 5.4, 1.4]]), C.wax); } } });
  return F.frame(cx, gy);
}

// ========================================================= hollow bishop ===
// The Hollow Bishop: violet and gold vestments standing up with nobody inside, and a crook that holds a violet star.
function bishop(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3, 1, 3, 27, 15);
  cape(F, [bx - 3, sh], 36, 7, t, C.violetD, { q: PV(w, k, 0.38, 0.7, 0.38), hem: C.gold, teeth: 4, floor: gy - 1 });
  const h1 = PV(w, k, [bx + 11, sh - 6], [bx + 19, sh + 2], [bx + 14, sh + 8 + s * 0.6]), a = -PI / 2 + (PV(w, k, -0.1, 0.5, 0.03 * s)), P = haft(F, h1, a, -26 + (PV(w, k, 5, 0, 0)), 24, C.gold, 1.1);
  for (const d of [-14, 9, 22]) F.piece(chain([[...P(d, -1.4), 1.1], [...P(d, 1.4), 1.1]]), C.goldD);
  { const c = P(31), a0 = a; const pts = []; for (let i = 0; i <= 9; i++) { const q = PI + 0.2 + i * 0.56, r = 6.4 - i * 0.26; pts.push([c[0] + cos(a0 + q) * r, c[1] + sin(a0 + q) * r, 1.35 - i * 0.05]); } F.piece(chain(pts), C.gold); F.piece(ell(c, PV(w, k, 3.4, 2.5, 2.5)), C.spirit); F.dot(c[0] - 0.5, c[1] - 0.5, 'white'); if (w) for (const q of [0, 1.6, 3.1, 4.7]) F.dot(c[0] + cos(q + t) * 7, c[1] + sin(q + t) * 7, 'violet0'); for (let i = 1; i < 9; i += 2) { const p = pts[i]; F.piece(ell([c[0] + (p[0] - c[0]) * 1.28, c[1] + (p[1] - c[1]) * 1.28], 0.9), C.goldD, { cast: 0 }); } }
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x - 2.4, gy - 3 - d.up], [cx + d.x + 2.4, gy - 3 - d.up], [cx + d.x + 6, gy - d.up], [cx + d.x - 2.6, gy - d.up]]), C.goldD, { shift: sf });
  robe(F, cx, hip - 4, gy - 2, 7, 13, C.violetD, { n: 8, trim: C.gold, sway: -s });
  robe(F, cx, hip - 5, gy - 9, 7, 11, C.white, { n: 7, trim: C.violet, sway: -s * 0.8, ph: 0.3 });
  // chasuble: a pointed over-mantle with a gold orphrey
  const V = F.piece(poly([[bx - 10.6, sh + 3], [bx - 5, sh - 3], [bx + 6, sh - 3], [bx + 11, sh + 3], [bx + 10, hip - 4], [cx + 8, hip + 6], [cx + 1, hip + 11 + s * 0.4], [cx - 7, hip + 6], [bx - 10, hip - 4]], {}), C.violet, { bev: 5, tex: pleats(bx, sh, hip + 11, 9, 10, 5, 0.2) }); F.line([[bx - 10, hip - 3], [cx - 6.6, hip + 5], [cx + 1, hip + 9.6], [cx + 7.6, hip + 5], [bx + 9.6, hip - 3]], 'gold1', V);
  const O = F.piece(poly([[bx - 1, sh - 2], [bx + 4, sh - 2], [cx + 3.6, hip + 9], [cx + 1, hip + 10.4], [cx - 1.4, hip + 9]]), C.gold); for (let i = 0; i < 4; i++) F.stamp(bx, sh + 2 + i * 6, ['.v.', 'vvv', '.v.', '.v.'], { v: 'violet3' }, { on: O });
  F.piece(poly([[bx - 8, sh - 1], [bx - 3, sh - 4.4], [bx + 6, sh - 4.4], [bx + 9, sh - 1], [bx + 5, sh + 2], [bx + 1.4, sh + 0.6], [bx - 4, sh + 2.4]]), C.white);
  // an empty cowl where a head should be, under the mitre
  const hx = bx + 1.8, hy = sh - 9.6; F.piece(poly([[hx - 7, hy + 7], [hx - 7.4, hy - 3], [hx - 3, hy - 7], [hx + 5, hy - 6], [hx + 7, hy], [hx + 5, hy + 8], [hx - 3, hy + 9]], { smooth: true }), C.violet, { bev: 4 });
  F.piece(poly([[hx - 2.6, hy + 4], [hx - 3.4, hy - 3], [hx + 2, hy - 5.4], [hx + 6, hy - 3], [hx + 6.2, hy + 2], [hx + 3.6, hy + 7]], { smooth: true }), C.inkD); eyes(F, hx - 0.4 + 1.6, hy, { eye: 'violet0', glow: 'violet2', shape: 'seam' });
  F.piece(poly([[hx - 7.6, hy - 3.4], [hx - 8.4, hy - 13], [hx - 0.6, hy - 25], [hx + 7, hy - 14], [hx + 7, hy - 4.6]]), C.white, { bev: 5 }); F.piece(poly([[hx - 2, hy - 5], [hx - 2, hy - 22], [hx - 0.6, hy - 24.4], [hx + 1.2, hy - 22], [hx + 1.2, hy - 5]]), C.gold); F.piece(chain([[hx - 7.6, hy - 4.2, 1.7], [hx, hy - 3.6, 1.8], [hx + 7, hy - 5.4, 1.7]]), C.gold); F.piece(ell([hx - 0.4, hy - 12], 1.8, 2.2), C.spirit); for (const d of [-5, 0.4, 5]) F.dot(hx + d, hy - 4.6, 'violet1'); F.line([[hx - 4.6, hy - 13], [hx - 4.6, hy - 8]], 'violet2'); F.line([[hx + 4, hy - 13], [hx + 4, hy - 8]], 'violet2');
  const h2 = PV(w, k, [bx - 13, sh - 4], [bx - 13, sh + 6], [bx - 10.4 - s, sh + 13]);
  arm(F, [bx - 5.6, sh + 3.4], h2, { sleeve: C.violet, fore: C.inkD, r: [3.8, 3, 1.4], bell: 5.8, trim: 'gold1', hand: C.white, kind: 'open', side: 1, ang: m ? 1.4 : undefined });
  F.piece(ell([h1[0], h1[1]], 2.4), C.white);
  return F.frame(cx, gy);
}

// =========================================================== chain jailer ===
// The Chain Turnkey: a brute in riveted plate and a barred helm, wound in chain, a ring of keys, a hook on a long chain.
function jailer(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 5, 2.2, 7, 23, 19);
  cape(F, [bx - 4, sh], 31, 7, t, C.brownD, { q: PV(w, k, 0.45, 0.8, 0.45), rag: 4, teeth: 4 });
  const h1 = PV(w, k, [bx + 9, sh - 14], [bx + 21, sh + 3], [bx + 15, sh + 13 + s]), tip = PV(w, k, [h1[0] - 20, h1[1] - 2], [h1[0] + 24, h1[1] + 3], [h1[0] + 3 - s * 2, gy - 7]);
  arm(F, [bx + 9.4, sh + 3], h1, { sleeve: C.leather, fore: C.iron, r: [4.2, 3.4, 2.8], hand: C.leatherD, kind: 'fist', hk: 1.3, shift: 1, side: w ? 1 : 1, cuff: C.steel });
  links(F, PV(w, k, sag(h1, tip, -5, 8), sag(h1, tip, 2, 6), sag(h1, tip, 0, 4)), C.iron, 1.8); { const a = PV(w, k, PI, 0, PI / 2), u = (l, q) => [tip[0] + cos(a) * l - sin(a) * q, tip[1] + sin(a) * l + cos(a) * q]; F.piece(chain([[...u(0, 0), 1.4], [...u(4, 0), 1.4], [...u(7, -2.6), 1.3], [...u(5, -6), 1], [...u(2.4, -6.4), 0.5]]), C.steel); }
  const lg = (hx, d, sf) => { const an = [cx + hx + d.x, gy - 2.8 - d.up], kn = leg(F, [cx + hx, hip], an, { thigh: C.brownD, shin: C.iron, foot: C.leatherD, r: [4.6, 3.6, 2.9], shift: sf, toe: 6.4, len: [11, 10.6] }); F.piece(ell([kn[0] + 0.8, kn[1]], 3.2, 3.4), C.iron, { shift: sf }); F.dot(kn[0], kn[1], 'iron0'); F.piece(chain([[an[0] - 3, an[1] - 1.4, 1.3], [an[0] + 3, an[1] - 1.4, 1.3]]), C.steel, { shift: sf }); };
  lg(4, G.f, 1); lg(-4, G.b, 0);
  robe(F, cx, hip - 5, hip + 9, 8.6, 11.4, C.leather, { n: 7, jag: 0.8, sway: -s });
  for (let i = -2; i <= 2; i++) { F.dot(cx + i * 4 - s, hip + 5, 'iron0h'); F.dot(cx + i * 4 - s, hip + 1, 'iron0h'); }
  const V = torso(F, bx, sh, cx, hip - 4, 12.6, 8.6, C.slate, { bev: 6 }); F.line([[bx - 11, sh + 8], [bx - 2, sh + 10], [bx + 11, sh + 8]], 'outline', V); F.line([[bx + 1, sh - 2], [bx + 1, hip - 5]], 'outline', V); for (const [a, b] of [[-9, 5], [-5, 6], [4, 6], [8, 5], [-8, 12], [6, 12]]) F.dot(bx + a, sh + b, 'slate0', V);
  belt(F, cx, hip - 4.6, 9.4, C.leatherD, { buckle: C.iron, bx: 1 });
  { const r = [cx - 7, hip + 2]; F.piece(ring(r, 3.6, 3.6, 1.2), C.steel); for (const [dx, l] of [[-2.4, 6], [0, 8], [2.4, 6]]) { F.piece(chain([[r[0] + dx, r[1] + 3, 0.7], [r[0] + dx * 1.3 - s * 0.6, r[1] + 3 + l, 0.7]]), dx ? C.gold : C.steel); F.dot(r[0] + dx * 1.3 + 1.2 - s * 0.6, r[1] + 2 + l, 'gold1'); } }
  links(F, sag([bx - 10, sh - 0], [cx + 9, hip - 6], 5, 8), C.iron, 1.9);
  // helm with a barred window, an iron collar
  const hx = bx + 2.4, hy = sh - 9.6; F.piece(chain([[bx - 7, sh - 1, 2.8], [bx + 1, sh + 0.6, 3], [bx + 8.4, sh - 1, 2.8]]), C.ironD);
  const HM = F.piece(poly([[hx - 7.6, hy + 7], [hx - 8, hy - 3], [hx - 5, hy - 8.4], [hx + 3.4, hy - 9], [hx + 7.4, hy - 4], [hx + 7.4, hy + 7], [hx, hy + 9]], {}), C.iron, { bev: 6 }); F.line([[hx - 7.4, hy - 3.6], [hx, hy - 3], [hx + 7.4, hy - 4]], 'outline', HM); F.piece(chain([[hx - 2, hy - 8, 1.1], [hx + 0.4, hy + 0, 0.9]]), C.steel, { on: HM, line: false });
  F.piece(rect(hx - 2, hy - 1.6, 8.6, 5.4), C.inkD, { on: HM }); eyes(F, hx + 1 + 1.6, hy + 0.6, { eye: 'ember0', glow: 'ember2', shape: 'slits' }); for (const d of [-2, 2.4, 6]) F.line([[hx + d, hy - 1.6], [hx + d, hy + 3.6]], 'iron1h', HM); for (const [a, b] of [[-5, 0], [-5, 4], [0, 6], [4, 5.6]]) F.dot(hx + a, hy + b, 'iron0', HM);
  const h2 = PV(w, k, [bx - 15, sh + 8], [bx - 15, sh + 10], [bx - 13.6 - s * 1.6, sh + 17]);
  arm(F, [bx - 7.3, sh + 3.8], h2, { sleeve: C.leather, fore: C.iron, r: [4.6, 3.8, 3], hand: C.leatherD, kind: 'fist', hk: 1.35, side: 1, cuff: C.steel, first: null });
  F.piece(ell([bx - 11, sh + 1.6], 6, 4.6, 0.3), C.iron); for (const [a, b] of [[-14, 1], [-11, 3], [-8, 1]]) F.dot(bx + a, sh + b, 'iron0'); for (const d of [-14, -10.6]) F.piece(poly([[bx + d - 1.4, sh - 1.4], [bx + d - 1, sh - 7], [bx + d + 1.6, sh - 2.4]]), C.steel);
  if (m) links(F, [[h2[0] - 1, h2[1] + 1], [h2[0] - 2 - s, h2[1] + 9]], C.iron, 1.6);
  return F.frame(cx, gy);
}

// ============================================================ bell ringer ===
// The Bell Ringer: hunched almost double under a great bronze bell, hooded, bone spurs through the back of the robe.
function bellringer(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 4.4, 1.8, 5.4, 22, 15);
  const bell = (c, a, sc) => { const u = (x, yy) => { const q = cos(a), r = sin(a); return [c[0] + (x * q - yy * r) * sc, c[1] + (x * r + yy * q) * sc]; }; F.piece(ell(u(0, 11), 2 * sc), C.ironD); F.piece(ring(u(0, -12), 2.6 * sc, 2.6 * sc, 1.3), C.bronze); const id = F.piece(poly([u(-3, -10), u(3, -10), u(6, -6), u(7, 2), u(10.6, 8), u(10, 10.6), u(-10, 10.6), u(-10.6, 8), u(-7, 2), u(-6, -6)]), C.gold, { bev: 6 * sc }); F.line([u(-10, 7.4), u(10, 7.4)], 'gold4', id); F.line([u(-6.4, -3.4), u(6.4, -3.4)], 'gold4', id); F.line([u(-6.6, -2.4), u(-1, -2.4)], 'gold0', id); F.line([u(3, 0), u(1, 3), u(3, 4), u(2, 7)], 'gold4', id); const p = u(-3, 0.4); F.stamp(p[0] - 2, p[1], ['.d.', 'ddd', '.d.', '.d.'], { d: 'gold3h' }, { on: id }); };
  const b = PV(w, k, [bx + 4, sh - 21], [bx + 22, gy - 13], [bx + 17, sh + 14 + s * 0.6]), ba = PV(w, k, -0.2, 0.25, 0.05 * s);
  const lg = (hx, d, sf) => leg(F, [cx + hx, hip], [cx + hx + d.x, gy - 2.6 - d.up], { thigh: C.brown, shin: C.linen, wrap: true, foot: C.leather, r: [4.2, 3.2, 2.5], shift: sf, toe: 5.6 });
  lg(3.6, G.f, 1); lg(-3.6, G.b, 0);
  robe(F, cx, hip - 7, hip + 11, 8, 12, C.brown, { n: 8, jag: 3, sway: -s });
  arm(F, [bx + 8, sh + 4], [b[0] - (PV(w, k, -5, 2, 2)), b[1] - (PV(w, k, -9, 12, 12))], { sleeve: C.brown, fore: C.linen, wrap: true, r: [4, 3, 2.2], hand: C.skin, kind: 'fist', shift: 1, side: w ? 1 : 1, hk: 1.1 });
  if (w) bell(b, ba, 1.05);
  // the hump
  for (const [dx, dy, a, l] of [[-10, 0, -2.5, 10], [-6, -5, -2.1, 12], [0, -8, -1.75, 11]]) F.piece(chain([[bx + dx, sh + dy + 3, 2], [bx + dx + cos(a) * l, sh + dy + 3 + sin(a) * l, 0.5]]), C.bone);
  const V = F.piece(poly([[bx - 13, sh + 8], [bx - 10, sh - 2], [bx - 3, sh - 7], [bx + 6, sh - 4], [bx + 10, sh + 3], [bx + 8, sh + 10], [cx + 8, hip - 4], [cx - 8.4, hip - 4], [bx - 12, sh + 14]], { smooth: true }), C.brown, { bev: 7 }); F.fold([[bx - 7, sh - 3], [bx - 9, sh + 6], [bx - 6, sh + 14]], 1, V); F.fold([[bx - 1, sh - 4], [bx - 3, sh + 7]], 1, V); F.piece(rect(bx - 10, sh + 7, 6, 5), C.sack, { on: V }); for (let i = 0; i < 3; i++) F.dot(bx - 9 + i * 2, sh + 6, 'sand0');
  F.piece(chain([[cx - 9, hip - 5, 1.7], [cx + 8.4, hip - 5.4, 1.7]]), C.rope); F.piece(chain([[cx + 3, hip - 3, 1], [cx + 3.6 - s, hip + 6, 1]]), C.rope); F.piece(chain([[bx - 8, sh - 3, 1.5], [bx + 4, sh + 8, 1.5], [bx + 8, sh + 9, 1.4]]), C.rope);
  const hx = bx + 8.4, hy = sh - 5 + (PV(w, k, 0, 3, 0)); hood(F, hx, hy, C.brown, { k: 0.95, rim: C.leather }); eyes(F, hx + 0 + 1.6, hy - 1, { shape: 'broken' });
  if (!w) bell(b, ba, 1);
  const h2 = PV(w, k, [b[0] - 7, b[1] + 10], [b[0] - 9.6, b[1] + 1], [b[0] - 9.6, b[1] + 1]);
  arm(F, [bx - 4.9, sh + 5.4], h2, { sleeve: C.brown, fore: C.linen, wrap: true, r: [4.6, 3.4, 2.4], hand: C.skin, kind: 'fist', side: PV(w, k, -1, 1, 1), hk: 1.25 });
  if (k) for (const [d, e] of [[-14, 0], [-17, -4], [13, 0], [17, -5], [15, -1]]) F.dot(b[0] + d, gy - 2 + e, 'gold1');
  return F.frame(cx, gy);
}

// ======================================================== scourge matron ===
// The Scourge Matron: a gaunt nun with a bone mask nailed on, keys and chain at the waist, thorns up the whip.
function matron(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3.4, 1.2, 4, 30, 15);
  cape(F, [bx - 3, sh - 4], 40, 6.4, t, C.inkD, { q: PV(w, k, 0.34, 0.6, 0.34), hem: C.crimsonD, teeth: 4, floor: gy - 1 });
  const h1 = PV(w, k, [bx + 6, sh - 15], [bx + 19, sh + 2], [bx + 12.6, sh + 14 + s]);
  arm(F, [bx + 6, sh + 2], h1, { sleeve: C.violetD, fore: C.violetD, r: [3, 2.4, 1.8], cuff: C.white, shift: 1, side: w ? 1 : 1 });
  { const pts = PV(w, k, [h1, [h1[0] - 8, h1[1] - 8], [h1[0] - 18, h1[1] - 4], [h1[0] - 23, h1[1] + 6], [h1[0] - 19, h1[1] + 13]], [h1, [h1[0] + 9, h1[1] - 3], [h1[0] + 19, h1[1] + 1], [h1[0] + 27, h1[1] - 1], [h1[0] + 33, h1[1] + 3]], [h1, [h1[0] + 5, h1[1] + 6], [h1[0] + 4 + s, h1[1] + 15], [h1[0] - 1 + s, gy - 2], [h1[0] + 6 + s, gy - 1]]); const sm = []; for (let i = 0; i < pts.length - 1; i++) for (let q = 0; q < 4; q++) { const u = q / 4, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; sm.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u * u * u))); } sm.push(pts[4]); F.piece(chain(sm.map((p, i) => [p[0], p[1], 1.15 - i * 0.04])), C.leather); for (let i = 3; i < sm.length; i += 3) F.piece(poly([[sm[i][0] - 1, sm[i][1]], [sm[i][0] + (i % 2 ? 1 : -1), sm[i][1] - 3], [sm[i][0] + 1, sm[i][1]]]), C.steel, { cast: 0 }); F.piece(ell(sm[sm.length - 1], 1.4), C.steel); }
  hand(F, h1, C.pale, 'fist', 0);
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x - 2, gy - 3 - d.up], [cx + d.x + 2, gy - 3 - d.up], [cx + d.x + 5.4, gy - d.up], [cx + d.x - 2.4, gy - d.up]]), C.ink, { shift: sf });
  robe(F, cx, hip - 4, gy - 1.6, 5.8, 12, C.violetD, { n: 8, trim: C.crimson, sway: -s * 1.2, belly: 0.3 });
  { const A = F.piece(poly([[cx - 3, hip - 4], [cx + 5, hip - 4], [cx + 6.4 - s, gy - 9], [cx + 2 - s, gy - 6.6], [cx - 3 - s, gy - 9]]), C.white, { tex: pleats(cx + 1, hip, gy - 8, 4, 5, 3, 0.2), bev: 3 }); F.stamp(cx - 1 - s * 0.5, hip + 6, ['..r..', 'rrrrr', '.rRr.', '..r..', '..r..', '..R..'], { r: 'blood1', R: 'blood2' }, { on: A }); for (const [a, b] of [[-1, 15], [3, 17], [4, 12], [0, 18]]) F.dot(cx + a - s * 0.7, hip + b, 'blood2', A); }
  const V = torso(F, bx, sh, cx, hip - 3, 7.4, 5, C.violet); for (let i = 0; i < 5; i++) { F.line([[bx - 0.4, sh + 2 + i * 2.2], [bx + 2.6, sh + 3 + i * 2.2]], 'violet0', V); }
  F.piece(chain([[cx - 6, hip - 3.6, 1.6], [cx + 6, hip - 3.6, 1.6]]), C.leatherD); links(F, sag([cx - 6, hip - 3], [cx + 5, hip - 3], 6, 6), C.iron, 1.5); { const r = [cx - 5, hip + 1]; for (const d of [-1.4, 0.8]) F.piece(chain([[r[0] + d, r[1], 0.6], [r[0] + d * 1.6 - s * 0.6, r[1] + 7, 0.7]]), C.gold); }
  // wimple, bone mask with nails, veil
  const hx = bx + 1.6, hy = sh - 9.6; F.piece(poly([[hx - 8, hy + 8], [hx - 8, hy - 3], [hx - 4, hy - 9], [hx + 3.6, hy - 9], [hx + 7, hy - 3], [hx + 5.4, hy + 7], [hx, hy + 9.4]], { smooth: true }), C.inkD, { bev: 5 }); F.piece(poly([[bx - 7, sh + 2], [hx - 5, hy + 3], [hx + 1, hy + 7], [hx + 6, hy + 3], [bx + 8, sh + 2], [bx + 1, sh + 5]], { smooth: true }), C.white);
  face(F, 'mask', hx - 6, hy - 9, C.bone, { eye: 'blood0', glow: 'blood1', shade: 6, shape: 'weep' }); F.piece(poly([[hx - 9.6, hy], [hx - 8, hy - 9], [hx + 0.6, hy - 14], [hx + 8.6, hy - 9], [hx + 9, hy - 5], [hx + 4, hy - 8.6], [hx - 3, hy - 7], [hx - 6.4, hy + 1], [hx - 5.6, hy + 9], [bx - 9, sh + 7], [bx - 11, sh + 4]]), C.violet, { bev: 3 });
  const h2 = PV(w, k, [bx - 12, sh + 6], [bx - 13, sh + 4], [bx - 8.6 - s, sh + 14]);
  arm(F, [bx - 4.2, sh + 2.8], h2, { sleeve: C.violet, fore: C.violet, r: [3.4, 2.6, 1.9], cuff: C.white, hand: C.pale, kind: 'claw', side: 1, ang: m ? 1.5 : undefined });
  return F.frame(cx, gy);
}

// ====================================================== carrion choirboy ===
// The Carrion Choirboy: a crow's skull over a lace surplice, feathers at the wrists, a hymnal held open, a tilted halo.
function choirboy(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3.4, 1.4, 4, 26, 14);
  const h1 = PV(w, k, [bx + 10, sh - 8], [bx + 15, sh + 4], [bx + 9.6, sh + 9]);
  arm(F, [bx + 5.6, sh + 2], h1, { sleeve: C.white, fore: C.crimson, r: [3.2, 2.6, 1.6], bell: 5, hand: C.boneD, kind: 'claw', shift: 1, side: w ? 1 : 1, ang: m ? -0.2 : undefined });
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) { const a = [cx + d.x, gy - 1.6 - d.up]; F.piece(chain([[a[0], a[1] - 6, 1.2], [a[0], a[1] - 0.4, 1]]), C.goldD, { shift: sf }); for (const q of [[4.6, 1], [2, 1.4], [-3, 1]]) F.piece(chain([[...a, 0.8], [a[0] + q[0], a[1] + q[1], 0.6]]), C.goldD, { shift: sf, cast: 0 }); }
  robe(F, cx, hip - 3, gy - 6, 6, 11, C.crimson, { n: 8, trim: C.crimsonD, sway: -s });
  const S = robe(F, cx, sh + 9, hip + 11, 6.4, 11, C.white, { n: 7, jag: 1.8, sway: -s * 0.7 }); for (let i = -4; i <= 4; i++) { F.dot(cx + i * 2.3 - s * 0.7, hip + 7.4, 'cloth3', S); F.dot(cx + i * 2.3 + 1 - s * 0.7, hip + 6, 'cloth3', S); }
  torso(F, bx, sh, cx, sh + 13, 7.6, 7, C.white); F.piece(poly([[bx - 6, sh - 1], [bx - 2, sh - 4], [bx + 5, sh - 4], [bx + 8, sh - 1], [bx + 5, sh + 3], [bx + 1, sh + 5], [bx - 4, sh + 3]]), C.crimson); F.piece(poly([[bx, sh + 1], [bx + 3, sh + 1], [bx + 4.4, sh + 6], [bx + 1.4, sh + 4.6], [bx - 1.6, sh + 6]]), C.gold);
  // a plucked neck and the crow skull
  const hx = bx + 2.4 + (PV(w, k, 0, 2, 0)), hy = sh - 11 + (PV(w, k, -1, 1, 0)), op = PV(w, k, 2.4, 5, 1); F.piece(chain([[bx + 0.6, sh - 2, 2], [hx - 1, hy + 4, 2]]), C.skinD, { tex: bands(2, 0.3) });
  for (const [a, b, l] of [[-5, -2, 6], [-4.6, 1, 7], [-4, 4, 6], [-3, -5, 5]]) F.piece(poly([[hx + a + 2, hy + b - 1.4], [hx + a - l, hy + b + 1 + s * 0.4], [hx + a + 2, hy + b + 1.4]]), C.inkD, { cast: 0 });
  F.piece(poly([[hx + 1, hy + 3], [hx + 11, hy + 3 + op], [hx + 7, hy + 5.4 + op * 0.8], [hx - 1, hy + 6]]), C.boneD);
  F.piece(poly([[hx - 6, hy + 2], [hx - 5.4, hy - 4], [hx, hy - 6.6], [hx + 5, hy - 4], [hx + 9, hy - 1.4], [hx + 14.4, hy + 3.4], [hx + 13, hy + 3.6], [hx + 7, hy + 2.6], [hx + 2, hy + 4], [hx - 3, hy + 5]], { smooth: true }), C.bone, { bev: 4 });
  { const hl = F.piece(poly([[hx - 3.4, hy - 1], [hx - 1, hy - 4.8], [hx + 2, hy - 4], [hx + 5.6, hy - 1.6], [hx + 9.4, hy + 1.4], [hx + 4, hy + 1.4], [hx + 1.4, hy + 3.4], [hx - 1.6, hy + 2.6]]), mat('ink', 1, 0, 0, 0, 0), { flat: true, cast: 0 }); eyes(F, hx + 0.6, hy - 0.4, { eye: 'blood0', glow: 'blood2', shape: 'seam', on: hl, flare: k }); } // round 197: the skull is broken open, a red thread in it (a red ring read as an eye)
  F.line([[hx - 4, hy - 3], [hx - 2.6, hy - 1]], 'bone4');
  halo(F, hx - 2, hy - 11, 7.4, 2.8, C.goldD, 1.8, -0.18); F.dot(hx + 3, hy - 12, 'outline');
  // the hymnal, pages flying as it screams
  if (!k) { const b = PV(w, k, [bx - 8, sh + 10], [bx - 8, sh + 10], [bx + 3, sh + 12]); F.piece(poly([[b[0] - 7, b[1] - 3], [b[0], b[1] - 0.6], [b[0] + 7, b[1] - 3], [b[0] + 7, b[1] + 4], [b[0], b[1] + 6.4], [b[0] - 7, b[1] + 4]]), C.crimsonD); F.piece(poly([[b[0] - 6, b[1] - 4], [b[0], b[1] - 1.6], [b[0] + 6, b[1] - 4], [b[0] + 6, b[1] + 2], [b[0], b[1] + 4.6], [b[0] - 6, b[1] + 2]]), C.white, { flat: true }); F.line([[b[0], b[1] - 1.6], [b[0], b[1] + 4]], 'outline'); for (const q of [-4.4, 1.6]) for (const e of [-1.6, 0.2, 2]) F.line([[b[0] + q, b[1] + e + (q < 0 ? 0 : 0.6)], [b[0] + q + 2.6, b[1] + e + (q < 0 ? 0.8 : 0)]], e ? 'cloth3' : 'crimson2'); }
  const h2 = PV(w, k, [bx - 11, sh - 7], [bx + 10, sh + 11], [bx - 4, sh + 13]);
  arm(F, [bx - 4.2, sh + 2.8], h2, { sleeve: C.white, fore: C.crimson, r: [3.6, 2.8, 1.7], bell: 5.4, hand: C.boneD, kind: 'claw', side: PV(w, k, -1, 1, 1), ang: m ? 0.3 : undefined, len: m ? [8, 8] : null });
  if (k) for (const [a, b] of [[17, 2], [19, 5], [21, 1], [18, 9], [23, 6]]) F.dot(hx + a, hy + b, 'blood1');
  return F.frame(cx, gy);
}

// =========================================================== gravedigger ===
// The Gravedigger: a slab of a man gone green, ram's horns, a leather apron, braces, a spade with a notched blade.
function gravedigger(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 5.4, 2.4, 7, 24, 19);
  const h1 = PV(w, k, [bx + 4, sh - 14], [bx + 19, sh + 14], [bx + 14, sh + 11 + s]), a = PV(w, k, -2.3, 0.95, -2.15);
  arm(F, [bx + 10, sh + 3], h1, { sleeve: C.rot, fore: C.rot, r: [4.4, 3.8, 3], wrap: false, shift: 1, side: w ? 1 : 1, brace: C.leather });
  const spade = () => { const P = haft(F, h1, a, PV(w, k, -10, -10, -16), PV(w, k, 26, 26, 27), C.wood, 1.3); const d = m ? 1 : 1; F.piece(chain([[...P(PV(w, k, -11, -11, -17), -3), 1.2], [...P(PV(w, k, -11, -11, -17), 3), 1.2]]), C.wood); const id = F.piece(poly([P(25, -2), P(27, -6), P(37, -5.6), P(42, 0), P(37, 5.6), P(33, 5), P(32, 3.6), P(30, 5.4), P(27, 6), P(25, 2)]), C.steel, { bev: 3 }); F.line([P(27, 0), P(38, 0)], 'iron3', id); F.line([P(36, -4), P(40, 0), P(36, 4)], 'iron0', id); F.piece(chain([[...P(23), 1.9], [...P(28), 1.7]]), C.ironD); };
  if (m || w) spade();
  const lg = (hx, d, sf) => leg(F, [cx + hx, hip], [cx + hx + d.x, gy - 2.8 - d.up], { thigh: C.brown, shin: C.brown, boot: C.leatherD, cuff: C.leather, sole: 'wood4', r: [4.8, 3.8, 3], shift: sf, toe: 6.6, len: [11.4, 11] });
  lg(4, G.f, 1); lg(-4, G.b, 0);
  F.piece(poly([[cx - 9.6, hip - 6], [cx + 9.4, hip - 6], [cx + 9.6, hip + 3], [cx + 1, hip + 5], [cx - 9.6, hip + 3]]), C.brown);
  const V = torso(F, bx, sh, cx, hip - 4, 13.4, 9.4, C.rot, { bev: 7 }); F.line([[bx - 10, sh + 7], [bx - 4, sh + 9], [bx + 1, sh + 6.6]], 'rot4', V); F.line([[bx + 1, sh + 6.6], [bx + 7, sh + 9], [bx + 11, sh + 7]], 'rot4', V);
  // apron and braces
  const A = F.piece(poly([[bx - 5, sh + 4], [bx + 7, sh + 4], [bx + 8.4, sh + 10], [cx + 9, hip - 3], [cx + 8 - s, hip + 10], [cx + 1 - s, hip + 12], [cx - 7 - s, hip + 10], [cx - 8, hip - 3], [bx - 7, sh + 10]]), C.leather, { bev: 4 }); F.piece(rect(cx - 3, hip - 1, 7, 6), C.tan, { on: A }); for (const d of [-2, 0, 2, 4]) F.dot(cx + d - 0.4, hip - 2, 'sand0'); F.stamp(bx + 1, sh + 7, ['r..', 'rrr', '.rr', '.r.', '.r.'], { r: 'blood2' }, { on: A }); F.line([[cx + 7, hip + 5], [cx + 4, hip + 8]], 'wood3h', A);
  for (const [p, q] of [[[-7.6, -2], [-4.6, 5]], [[7.6, -2], [6.4, 5]]]) F.piece(chain([[bx + p[0], sh + p[1], 1.3], [bx + q[0], sh + q[1], 1.3]]), C.leatherD); for (const d of [-4.4, 6.2]) F.piece(ell([bx + d, sh + 5], 1.6), C.gold);
  F.piece(chain([[cx - 9.6, hip - 4, 1.6], [cx + 9.6, hip - 4, 1.6]]), C.rope); F.piece(ell([cx + 6, hip - 3.6], 2), C.rope); { const L = [cx - 10, hip + 2]; F.piece(rect(L[0] - 2.4, L[1], 5.6, 6.4), C.ironD); F.piece(rect(L[0] - 1, L[1] + 1.6, 2.8, 3.4), C.hot, { cast: 0 }); F.piece(chain([[L[0] - 1.6, L[1], 0.8], [L[0] + 2.2, L[1], 0.8]]), C.iron); }
  // head: sunk in the shoulders, horns curling round the ears, a stitched mouth
  const hx = bx + 5, hy = sh - 6; F.piece(chain([[bx - 3, sh - 2, 4], [bx + 6, sh - 1.4, 4]]), C.rot);
  face(F, 'brute', hx - 8, hy - 11, C.rot, { eye: 'gold0', glow: 'ember2', shape: 'moons', open: k ? 2 : PV(w, k, 1, 0, 0) });
  const horn = (o, sf) => F.piece(chain([[hx + o - 3, hy - 9, 2.8], [hx + o - 8, hy - 11, 2.8], [hx + o - 11.6, hy - 6, 2.4], [hx + o - 9.6, hy - 0, 1.7], [hx + o - 6, hy + 0.6, 0.8]]), C.bone, { shift: sf, tex: bands(2.4, 0.9, o) }); horn(-1, 0); F.piece(chain([[hx + 5, hy - 10, 2.3], [hx + 9, hy - 12.4, 2], [hx + 12.4, hy - 9, 1.5], [hx + 12, hy - 5, 0.6]]), C.bone, { shift: 1, tex: bands(2.4, -0.9) });
  if (k) { spade(); for (const [d, e] of [[14, 8], [17, 5], [20, 9], [23, 6]]) F.piece(ell([h1[0] + d, h1[1] + e], 1.4), C.brownD); }
  hand(F, h1, C.rot, 'fist', a, { k: 1.35, shift: 1 });
  const h2 = PV(w, k, [h1[0] - cos(a) * 9, h1[1] - sin(a) * 9], [h1[0] - cos(a) * 9, h1[1] - sin(a) * 9], [h1[0] + cos(a) * 14, h1[1] + sin(a) * 14]), hh = PV(w, k, h2, h2, [bx - 14 - s, sh + 17]);
  arm(F, [bx - 7.7, sh + 4.0], hh, { sleeve: C.rot, fore: C.rot, r: [5, 4.2, 3.2], hand: C.rot, kind: 'fist', hk: 1.45, brace: C.leather, side: PV(w, k, -1, 1, 1) });
  F.line([[bx - 14, sh + 4], [bx - 11, sh + 7]], 'rot4'); for (let i = 0; i < 3; i++) F.line([[bx - 13.6 + i * 1.4, sh + 3.4 + i * 1.2], [bx - 14.6 + i * 1.4, sh + 5.4 + i * 1.2]], 'rot4');
  return F.frame(cx, gy);
}

// ========================================================== lantern shade ===
// The Lantern Shade: a hooded watchman with nothing below the coat but smoke, and a lantern with something in it.
function lantern(t = 0, atk = -1) {
  const F = new Fig(W, H), cx = CX, gy = GY, w = atk === 0 || atk === 1, k = atk === 2, m = atk < 0, s = PV(w, k, 0, 0, sin(t * PI / 2)), y = PV(w, k, 0, 0, -Math.round(s)), X = PV(w, k, -2, 3, 0), bx = cx + X, sh = 54 + y, hip = 71 + y;
  for (const [dx, l, q] of [[-9, 25, 0], [-4, 29, 1.4], [2, 26, 2.6], [7, 22, 3.8]]) { const f = sin(t * PI / 2 + q) * 2; F.piece(poly([[cx + dx - 3.4, hip + 2], [cx + dx + 3.4, hip + 2], [cx + dx * 1.1 + 2.4 + f * 0.5, hip + l * 0.55], [cx + dx * 0.9 + f - X, hip + l], [cx + dx * 1.1 - 2.6 + f * 0.4, hip + l * 0.55]]), dx === -4 || dx === 7 ? C.slateD : C.slate, { bev: 3 }); }
  cape(F, [bx - 4, sh], 36, 7, t, C.slateD, { q: PV(w, k, 0.5, 0.8, 0.5), rag: 5, teeth: 4 });
  const h1 = PV(w, k, [bx + 12, sh - 10], [bx + 20, sh + 0], [bx + 15, sh + 7 + s]);
  arm(F, [bx + 7, sh + 2.4], h1, { sleeve: C.slate, fore: C.slate, r: [3.4, 2.8, 1.8], bell: 5, trim: 'gold2', hand: C.boneD, kind: 'fist', side: w ? 1 : 1 });
  robe(F, cx, hip - 6, hip + 13, 6.8, 11, C.slate, { n: 8, jag: 3.4, sway: -s });
  const V = torso(F, bx, sh, cx, hip - 4, 9, 6.6, C.slate); F.line([[bx + 1.6, sh - 1], [cx + 1.6, hip + 9]], 'outline'); for (let i = 0; i < 4; i++) { F.dot(bx - 1, sh + 3 + i * 4, 'gold1'); F.dot(bx + 4, sh + 3 + i * 4, 'gold1'); }
  belt(F, cx, hip - 4, 7.4, C.leather, { buckle: C.gold, pouch: C.leatherD, bx: 1.6 }); F.piece(chain([[bx - 7.6, sh, 1.2], [cx + 6, hip - 5, 1.2]]), C.leather);
  F.piece(poly([[bx - 11, sh + 4], [bx - 7, sh - 3], [bx + 1, sh - 5], [bx + 9, sh - 3], [bx + 11.6, sh + 3], [bx + 7, sh + 4.4], [bx + 3, sh + 2.4], [bx - 1, sh + 5.4], [bx - 6, sh + 3.4]]), C.slateD); F.piece(ell([bx + 1.6, sh + 1], 1.8), C.gold);
  const hx = bx + 1.6, hy = sh - 9.4; hood(F, hx, hy, C.slate, { point: true, rim: C.leather, sw: s * 0.8 }); eyes(F, hx + 0 + 1.6, hy - 0.6, { eye: 'holy0', glow: 'holy2', shape: 'spiral' });
  // the lantern
  { const l = [h1[0] + (PV(w, k, 1, 3, 1)), h1[1] + 4], q = PV(w, k, 0, 0.25, s * 0.08); F.piece(ring([l[0], l[1] - 1.6], 3, 2.6, 1), C.iron); F.piece(poly([[l[0] - 5, l[1] + 3], [l[0], l[1] - 0.6], [l[0] + 5, l[1] + 3]]), C.ironD); F.piece(rect(l[0] - 4, l[1] + 3, 8, 9), C.hot, { bev: 4 }); F.stamp(l[0] - 2, l[1] + 5, ['k..k', 'k..k', '....', '.kk.', '.kk.'], { k: 'ember4' }); for (const d of [-4, 0, 3.4]) F.line([[l[0] + d, l[1] + 3], [l[0] + d, l[1] + 12]], d ? 'outline' : 'gold2'); F.piece(rect(l[0] - 5, l[1] + 12, 10, 2), C.ironD); if (w || k) for (const [a, b] of [[8, 6], [-8, 7], [7, 11], [-7, 2]]) F.dot(l[0] + a, l[1] + b, 'gold0'); }
  const h2 = PV(w, k, [bx - 12, sh + 4], [bx - 13, sh + 8], [bx - 10.6 - s, sh + 14]);
  arm(F, [bx - 5.2, sh + 3.4], h2, { sleeve: C.slate, fore: C.slate, r: [3.8, 3, 1.8], bell: 5.4, trim: 'gold2', hand: C.boneD, kind: 'claw', side: 1, ang: m ? 1.5 : undefined });
  return F.frame(cx, gy);
}

// ========================================================== tide cantor ===
// The Tide Cantor (Stratum II): drowned in its cope, kelp for hair, coral on the shoulders, singing through a great conch.
function cantor(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3, 1, 3.4, 27, 15);
  cape(F, [bx - 3, sh], 36, 7, t, C.tealD, { q: PV(w, k, 0.38, 0.65, 0.38), hem: C.gold, teeth: 4, floor: gy - 1 });
  const cc = PV(w, k, [bx + 13, sh - 7], [bx + 15, sh - 6], [bx + 14, sh + 5 + s * 0.5]);
  arm(F, [bx + 7, sh + 2.4], [cc[0] + 2, cc[1] + 4], { sleeve: C.teal, fore: C.drown, r: [3.4, 2.6, 1.7], bell: 5, trim: 'gold1', hand: C.drown, kind: 'fist', shift: 1, side: 1 });
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x - 2.4, gy - 3 - d.up], [cx + d.x + 2.4, gy - 3 - d.up], [cx + d.x + 6.6, gy - d.up], [cx + d.x - 2.6, gy - d.up]]), C.drown, { shift: sf });
  robe(F, cx, hip - 4, gy - 2, 7, 13, C.tealD, { n: 8, trim: C.gold, sway: -s });
  robe(F, cx, hip - 5, gy - 10, 7, 11, C.moss, { n: 7, jag: 3, sway: -s * 0.8, ph: 0.3 });
  const V = torso(F, bx, sh, cx, hip - 3, 9, 7, C.teal); for (const [a, b] of [[-6, 6], [-3, 11], [6, 9]]) { F.piece(ell([bx + a, sh + b], 1.6), C.bone, { cast: 0 }); F.dot(bx + a - 0.5, sh + b - 0.5, 'ink2'); }
  F.piece(poly([[bx - 1.6, sh - 1], [bx + 4.6, sh - 1], [cx + 5 - s, hip + 13], [cx + 1 - s, hip + 15], [cx - 2 - s, hip + 13]]), C.cream, { tex: pleats(cx + 1, sh, hip + 15, 3, 4, 2, 0.2) }); for (let i = 0; i < 4; i++) F.stamp(bx - 0 + (i > 1 ? 0.6 : 0), sh + 3 + i * 7, ['t.t', '.t.', 't.t'], { t: 'teal2' });
  belt(F, cx, hip - 4, 7.6, C.rope, { end: 11, bx: -3, sway: -s });
  F.piece(poly([[bx - 10.6, sh + 3], [bx - 6, sh - 3], [bx + 1, sh - 4], [bx + 8, sh - 3], [bx + 11.6, sh + 3], [bx + 6, sh + 5], [bx + 1, sh + 3], [bx - 5, sh + 5.6]]), C.gold); for (const d of [-7, -3, 1, 5, 8]) F.dot(bx + d, sh + 1.4, 'sea0');
  // fish-pale head, gills, wide lips; kelp hair crowned with coral
  const hx = bx + 2, hy = sh - 9.6; for (const [a, b, c, d] of [[-5, -4, -10, 9], [-3, -6, -12, 3], [-6, -1, -8, 14]]) F.piece(chain([[hx + a, hy + b, 2], [hx + c, hy + (b + d) / 2, 1.8], [hx + c + 1 + s, hy + d, 0.8]]), C.moss);
  face(F, 'drowned', hx - 7, hy - 9, C.drown, { eye: 'holy0', glow: 'sea1', shape: 'arch', shade: 7, open: k ? 2 : 0 });
  F.piece(poly([[hx - 9, hy + 1], [hx - 8.6, hy - 7], [hx, hy - 12], [hx + 9, hy - 8], [hx + 9, hy - 3], [hx + 6, hy - 6], [hx + 3, hy - 4.6], [hx - 1, hy - 7], [hx - 5, hy - 3.4], [hx - 6, hy + 4]]), C.moss, { bev: 3 });
  const coral = (x, yy, sc) => { for (const [a, l] of [[-2.2, 7], [-1.6, 9], [-1, 7]]) { const e = [x + cos(a) * l * sc, yy + sin(a) * l * sc]; F.piece(chain([[x, yy, 1.4], [...e, 1]]), C.gore, { cast: 0 }); F.dot(e[0], e[1] - 1, 'crimson0'); } }; coral(hx + 0, hy - 10, 1); coral(bx - 8, sh, 0.8);
  // the conch
  { const a = PV(w, k, -0.5, -0.25, -0.15), c = cos(a), q = sin(a), u = (x, yy) => [cc[0] + x * c - yy * q, cc[1] + x * q + yy * c]; const id = F.piece(poly([u(-9, 1), u(-4, -3), u(2, -6), u(9, -9), u(13, -4), u(12, 4), u(6, 7), u(-3, 4)], { smooth: true }), C.cream, { bev: 5 }); F.piece(poly([u(7, -6), u(11.6, -5.6), u(11.4, 2.6), u(6.6, 4.4), u(5.4, -1)], { smooth: true }), C.crimsonD, { on: id }); for (const d of [-6, -2, 2]) F.line([u(d, -3 - (d + 6) * 0.4), u(d + 1.4, 3.4 + (d + 6) * 0.2)], 'bone3', id); for (const [d, e] of [[0, -6.4], [4, -8.6], [-4, -4]]) F.piece(poly([u(d - 1.4, e + 1.4), u(d - 0.4, e - 2.6), u(d + 1.6, e + 1)]), C.cream, { cast: 0 }); if (k) for (const [d, e] of [[17, -7], [19, -1], [17, 5], [23, -4], [23, 2]]) { const p = u(d, e); F.dot(p[0], p[1], 'holy1'); F.dot(p[0] + 1, p[1], 'holy2'); } }
  const h2 = PV(w, k, [cc[0] - 4, cc[1] + 5], [cc[0] - 4, cc[1] + 5], [cc[0] - 6, cc[1] + 4]);
  arm(F, [bx - 5.3, sh + 3.4], h2, { sleeve: C.teal, fore: C.drown, r: [3.8, 3, 1.8], bell: 5.8, trim: 'gold1', hand: C.drown, kind: 'fist', side: 1, hk: 1.1 });
  return F.frame(cx, gy);
}

// ========================================================== marrow abbot ===
// The Marrow Abbot (Stratum III): cream wool under a black scapular, a chain of finger bones, a spine for a staff.
function abbot(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m, y } = start(t, atk, 3, 1, 3.4, 30, 15);
  cape(F, [bx - 3, sh - 2], 38, 6.6, t, C.slateD, { q: PV(w, k, 0.36, 0.65, 0.36), teeth: 4, floor: gy - 1 });
  const h1 = PV(w, k, [bx + 11, sh - 9], [bx + 19, sh + 2], [bx + 14.6, sh + 9 + s * 0.6]), a = -PI / 2 + (PV(w, k, -0.12, 0.42, 0.03 * s)), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  arm(F, [bx + 7, sh + 2.4], h1, { sleeve: C.cream, fore: C.bone, r: [3.4, 2.8, 1.3], bell: 5.4, trim: 'slate3', hand: C.bone, kind: 'fist', side: w ? 1 : 1 });
  for (let i = 0; i < 17; i++) { const d = -30 + (PV(w, k, 8, 0, 0)) + i * 3.4; if (P(d)[1] > gy - 1) continue; const p = P(d); F.piece(chain([[...P(d, -2.2 + (i > 11 ? 0.4 : 0)), 0.9], [...p, 1.7], [...P(d, 2.2), 0.9]]), C.bone, { cast: 0 }); }
  { const c = P(29); F.piece(join(ell(c, 5, 4.6), ell([c[0] + 5, c[1] + 2], 4.2, 2.6)), C.bone, { bev: 4 }); F.piece(poly([[c[0] - 1, c[1] - 1.6], [c[0] + 3, c[1] - 2.4], [c[0] + 5, c[1]], [c[0] + 10, c[1] + 2.4], [c[0] + 4, c[1] + 2.6], [c[0] + 0.6, c[1] + 2]]), C.inkD, { flat: true, cast: 0 }); for (const [u, v, q] of [[-3, -8, 'flame0'], [-3, -7, 'flame1'], [-3, -6, 'flame1'], [-2, -6, 'flame2'], [-4, -6, 'flame2'], [-3, -5, 'flame3']]) F.dot(c[0] + u, c[1] + v, q); // round 197: no eye in it; a light hangs between the antlers
     for (const q of [-1, 1]) F.piece(chain([[c[0] - 3, c[1] - 3, 1.3], [c[0] - 5 + q * 3, c[1] - 9, 1.1], [c[0] - 2 + q * 5, c[1] - 13, 0.5]]), C.boneD, { cast: 0 }); if (w) for (const [q, r] of [[-8, -4], [9, -6], [0, -15]]) F.dot(c[0] + q, c[1] + r, 'flame0'); }
  hand(F, h1, C.bone, 'fist', a);
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x - 2.4, gy - 3 - d.up], [cx + d.x + 2.4, gy - 3 - d.up], [cx + d.x + 6, gy - d.up], [cx + d.x - 2.6, gy - d.up]]), C.bone, { shift: sf });
  robe(F, cx, hip - 4, gy - 2, 6.6, 12.4, C.cream, { n: 8, trim: C.slate, sway: -s });
  const V = torso(F, bx, sh, cx, hip - 3, 8.6, 6.4, C.cream);
  const SC = F.piece(poly([[bx - 3, sh - 2], [bx + 6, sh - 2], [cx + 5.6, hip], [cx + 6.6 - s, gy - 9], [cx + 1 - s, gy - 7], [cx - 4 - s, gy - 9], [cx - 3, hip]]), C.slateD, { bev: 3, tex: pleats(cx + 1, sh, gy - 8, 5, 6, 3, 0.2) }); F.stamp(cx - 1 - s * 0.6, hip + 7, ['..b..', '..b..', 'bbbbb', '..b..', '..b..', '.bbb.'], { b: 'bone1' }, { on: SC });
  // finger-bone chain and a skull at the belt
  for (let i = 0; i <= 8; i++) { const u = i / 8, x = bx - 6 + u * 13.6, yy = sh + 1 + sin(u * PI) * 9; F.piece(chain([[x, yy - 1, 0.8], [x + (u - 0.5), yy + 1.6, 0.8]]), C.bone, { cast: 0 }); }
  F.piece(chain([[cx - 7, hip - 3.6, 1.5], [cx + 7, hip - 3.6, 1.5]]), C.rope); skullAt(F, cx - 6, hip + 1, 4, { seed: 2, turn: 1 });
  const hx = bx + 1.6, hy = sh - 9.4; hood(F, hx, hy, C.slate, { point: true, rim: C.cream, sw: s * 0.6 }); face(F, 'skullS', hx - 4, hy - 7, C.bone, { eye: 'flame0', glow: 'flame2', shade: 5, shape: 'tri', open: k ? 1 : 0 });
  const h2 = PV(w, k, [bx - 13, sh - 3], [bx - 13, sh + 6], [bx - 10 - s, sh + 13]);
  arm(F, [bx - 4.9, sh + 3.4], h2, { sleeve: C.cream, fore: C.bone, r: [3.8, 3, 1.3], bell: 6, trim: 'slate3', hand: C.bone, kind: 'claw', side: 1, ang: m ? 1.3 : undefined });
  return F.frame(cx, gy);
}

const SETS = { knight, collector, motherwax, bishop, jailer, bellringer, matron, choirboy, gravedigger, lantern, cantor, abbot };
const mon_rare = {};
for (const [id, fn] of Object.entries(SETS)) { const r = reactions(() => fn(0), 0.3); mon_rare[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_rare[`${id}_attack`] = () => blow(fn); mon_rare[`${id}_hit`] = r.hit; mon_rare[`${id}_die`] = r.die; }
export default { mon_rare };
