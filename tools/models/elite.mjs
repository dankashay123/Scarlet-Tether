// The elites and the Collection Imp. Round 193: drawn in separate inked pieces (tools/ink.mjs, kit.mjs). About 95 to
// 115 px tall, facing right, frames anchored at the feet. t runs 0 to 4 over a walk; atk 0 and 1 wind up, 2 strikes.
import { Fig, chain, ell, poly, rect, join, cut, both, ring, rotS, mat, bands, pleats, C, leg, arm, hand, robe, cape, belt, joint, gait, wing, halo, sword, links, sag, candle, torso, stage, shackle, boneL, skullAt, face, eyes, sin, cos, PI, lerp } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';

const W = 200, H = 166, GY = 156, CX = 84, start = stage(W, H, GY, CX);
const skull = (F, x, y, o = {}) => skullAt(F, x, y, 5, { seed: 3, turn: o.flip ? -1 : 1 });
// A small skull for piles and belts.
export const sks = (F, x, y, flip) => skullAt(F, x, y, 4, { seed: Math.abs(Math.round(x * 3 + 40)) % 5, turn: flip ? -1 : 1 });

// ================================================= penitent colossus ===
// The Shackled Colossus: a mountain of scourged flesh under a sackcloth hood, spikes and a blade left in its back,
// iron on every limb and the chains still hanging from it.
function colossus(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6, 2.4, 13, 34, 38), M = C.skin;
  const h1 = PV(w, k, [bx + 18, sh - 28], [bx + 42, gy - 14], [bx + 29, sh + 42 + s * 1.6]);
  // the far arm
  arm(F, [bx + 21, sh + 8], h1, { sleeve: M, fore: M, r: [9, 8, 6.4], shift: 1, side: w ? 1 : 1, len: PV(w, k, [22, 21], [23, 23], [23, 23]), first: null }); { const a = lerp(joint([bx + 21, sh + 8], h1, PV(w, k, 22, 23, 23), PV(w, k, 21, 23, 23), 1), h1, 0.6); shackle(F, a, h1, 6.6, C.iron, 1); links(F, sag(a, [a[0] + 4, a[1] + 15], 0, 4), C.iron, 2); }
  F.piece(ell(h1, 7.6, 7), M, { shift: 1 }); for (let i = 0; i < 3; i++) F.line([[h1[0] + 1 + i * 2, h1[1] + 1 + i * -0.4], [h1[0] + 2 + i * 2, h1[1] + 6 - i]], 'skin6');
  // legs like pillars, wrapped knees, bare feet
  const lg = (hx, d, sf) => { const an = [cx + hx + d.x, gy - 5 - d.up], kn = joint([cx + hx, hip], an, 16, 15, -1); F.piece(chain([[cx + hx, hip, 10], [...kn, 8]]), M, { shift: sf }); F.piece(chain([[...kn, 7.4], [an[0], an[1], 5.6]]), M, { shift: sf }); F.piece(poly([[an[0] - 7, an[1] - 1], [an[0] + 4, an[1] - 3], [an[0] + 11, an[1] + 1], [an[0] + 12, an[1] + 5], [an[0] - 7, an[1] + 5]], { r: 0.4 }), M, { shift: sf }); for (const q of [4.6, 7.4, 10]) F.line([[an[0] + q, an[1] + 2], [an[0] + q, an[1] + 5]], 'skin6'); F.piece(chain([[kn[0] - 7, kn[1] - 2, 2], [kn[0] + 7, kn[1] + 1, 2]]), C.linen, { shift: sf }); F.piece(chain([[kn[0] - 7, kn[1] + 2, 1.8], [kn[0] + 7, kn[1] - 2, 1.8]]), C.linen, { shift: sf }); F.piece(chain([[an[0] - 6, an[1] - 4, 2], [an[0] + 5, an[1] - 4.6, 2]]), C.iron, { shift: sf }); };
  lg(10, G.f, 1); lg(-10, G.b, 0);
  // spikes through the hump
  for (const [dx, dy, a, l] of [[-27, 8, -2.85, 13], [-24, -4, -2.4, 15], [-15, -13, -2, 16], [-4, -17, -1.7, 13]]) { const p = [bx + dx, sh + dy]; F.piece(poly([[p[0] - sin(a) * 2.8, p[1] + cos(a) * 2.8], [p[0] + cos(a) * l, p[1] + sin(a) * l], [p[0] + sin(a) * 2.8, p[1] - cos(a) * 2.8]]), C.steel); }
  // the back, belly and chest: separate slabs of flesh
  robe(F, cx, hip - 8, hip + 12, 17, 22, C.brown, { n: 10, jag: 3.4, sway: -s });
  const B = F.piece(poly([[bx - 27, sh + 16], [bx - 25, sh - 2], [bx - 14, sh - 14], [bx + 4, sh - 15], [bx + 19, sh - 6], [bx + 24, sh + 10], [bx + 20, hip - 10], [cx + 17, hip - 3], [cx - 18, hip - 3], [bx - 24, sh + 27]], { smooth: true }), M, { bev: 12 });
  F.piece(poly([[cx - 16, hip - 5], [cx - 19, hip - 17], [cx - 6, hip - 24], [cx + 14, hip - 23], [cx + 21, hip - 14], [cx + 17, hip - 4], [cx, hip - 1]], { smooth: true }), M, { bev: 9 }); F.dot(cx + 6, hip - 11, 'skin6'); F.dot(cx + 6, hip - 10, 'skin6'); F.fold([[cx - 12, hip - 9], [cx + 1, hip - 6], [cx + 14, hip - 8]], 1);
  F.piece(poly([[bx - 6, sh + 6], [bx + 4, sh + 0], [bx + 9, sh + 6], [bx + 8, sh + 15], [bx - 2, sh + 17], [bx - 8, sh + 13]], { smooth: true }), M, { bev: 6 }); F.piece(poly([[bx + 9, sh + 5], [bx + 17, sh + 1], [bx + 22, sh + 7], [bx + 20, sh + 14], [bx + 12, sh + 16]], { smooth: true }), M, { bev: 5, shift: 0 });
  // lash marks, stitches and the blade still in it
  for (const [a, b, c, d] of [[-22, 3, -13, 9], [-20, -3, -9, 4], [-23, 12, -14, 17], [-12, -9, -3, -3]]) { F.line([[bx + a, sh + b], [bx + c, sh + d]], 'blood2'); F.line([[bx + a + 1, sh + b + 1], [bx + c, sh + d + 1]], 'blood4'); }
  F.line([[cx - 13, hip - 18], [cx - 3, hip - 13], [cx + 4, hip - 15]], 'skin6'); for (let i = 0; i < 5; i++) F.line([[cx - 12 + i * 3.4, hip - 19 + i * 1.1], [cx - 13 + i * 3.4, hip - 15.6 + i * 1]], 'ink3');
  { const p = [bx + 1, sh + 19], q = [bx + 13, sh + 29]; F.piece(poly([[p[0] - 1.6, p[1] + 1.6], [p[0] + 1.6, p[1] - 1.6], [q[0] + 1.6, q[1] - 1.6], [q[0] - 1.6, q[1] + 1.6]]), C.steel); F.piece(chain([[p[0] - 3.4, p[1] + 1.6, 1.3], [p[0] + 1.6, p[1] - 3.4, 1.3]]), C.goldD); F.piece(chain([[p[0] - 1, p[1] - 1, 1.2], [p[0] - 5, p[1] - 4.6, 1.2]]), C.leatherD); F.line([[q[0], q[1] + 2], [q[0] + 1, q[1] + 8]], 'blood2'); F.line([[q[0] - 2, q[1] + 2], [q[0] - 2, q[1] + 5]], 'blood3'); }
  // belt of iron, keys and skulls
  F.piece(chain([[cx - 19, hip - 5, 2.8], [cx, hip - 2.6, 3], [cx + 19, hip - 5, 2.8]]), C.leatherD); for (let i = -4; i <= 4; i++) F.dot(cx + i * 4.2, hip - 4 + (4 - Math.abs(i)) * 0.4, 'iron1'); F.piece(ring([cx + 5, hip - 2.4], 4.6, 4.6, 1.8), C.iron); sks(F, cx - 9, hip + 3); sks(F, cx + 15, hip + 2);
  // the hood, an iron collar and its chains
  F.piece(chain([[bx - 7, sh - 3, 3.4], [bx + 6, sh + 1.4, 3.6], [bx + 20, sh - 2, 3.2]]), C.iron); for (const d of [-5, 1, 8, 15]) F.dot(bx + d, sh - 1 + (d > 0 && d < 12 ? 1.4 : -0.6), 'iron7');
  const hx = bx + 9 + (PV(w, k, 0, 3, 0)), hy = sh - 13 + (PV(w, k, 0, 2, 0));
  F.piece(poly([[hx - 15, hy + 13], [hx - 11, hy + 1], [hx - 9, hy - 10], [hx - 15 - s, hy - 20, 1], [hx - 3, hy - 17], [hx + 6, hy - 12], [hx + 11, hy - 3], [hx + 12, hy + 7], [hx + 14, hy + 13], [hx + 7, hy + 11], [hx + 3, hy + 15], [hx - 3, hy + 11.6], [hx - 8, hy + 16]], { smooth: true }), C.sack, { bev: 8 }); F.fold([[hx - 7, hy - 10], [hx - 7, hy], [hx - 10, hy + 11]], 1); F.fold([[hx - 2, hy - 14], [hx - 3, hy - 6]], 1); F.fold([[hx + 1, hy + 6], [hx, hy + 13]], 1);
  F.piece(chain([[hx - 11.6, hy + 6.6, 1.5], [hx, hy + 9, 1.6], [hx + 12, hy + 6.6, 1.5]]), C.rope); F.piece(chain([[hx + 5, hy + 9, 1.1], [hx + 6 - s, hy + 17, 1.2]]), C.rope);
  { const hl = F.piece(poly([[hx - 1, hy - 5], [hx + 5, hy - 7], [hx + 10, hy - 3], [hx + 10, hy + 3], [hx + 6, hy + 7 + (PV(w, k, 0, 3, 0))], [hx + 1, hy + 5], [hx - 3, hy + 1]], { r: 1 }), mat('ink', 1, 0, 0, 0, 0), { cast: 0 }); eyes(F, hx + 4, hy - 0.6, { shape: 'tri', on: hl, flare: k }); } F.piece(rect(hx - 8, hy - 5, 6, 6), C.brown); for (const [a, b] of [[-9, -5], [-9, -2], [-3, -6], [-6, 1]]) F.dot(hx + a + 0.6, hy + b, 'sand0');
  // the near arm
  const h2 = PV(w, k, [bx - 8, sh - 30], [bx + 30, gy - 11], [bx - 25 - s * 1.6, sh + 45]), S = [bx - 20, sh + 9], L = PV(w, k, [23, 21], [26, 26], [26, 26]), e = joint(S, h2, ...L, PV(w, k, -1, 1, 1));
  F.piece(chain([[...S, 10.4], [...e, 7.6]]), M); F.piece(chain([[...e, 8.2], [...lerp(e, h2, 0.5), 8.4], [...h2, 6]]), M); F.piece(ell([S[0] - 0.6, S[1] - 1], 11.4, 10, 0.4), M, { bev: 8 }); F.line([[S[0] - 6, S[1] - 1], [S[0] + 2, S[1] + 4]], 'blood2'); F.line([[S[0] - 7, S[1] + 3], [S[0] - 1, S[1] + 7]], 'blood3');
  { const a = lerp(e, h2, 0.72); shackle(F, a, h2, 8, C.iron); shackle(F, lerp(e, h2, 0.5), h2, 8.4, C.ironD); links(F, PV(w, k, sag(a, [a[0] - 9, a[1] + 21], 2, 6), sag(a, [a[0] - 19, a[1] + 5], 4, 6), sag([a[0] - 4, a[1]], [a[0] - 9 - s * 2, a[1] + 19], 0, 5)), C.iron, 2.2); }
  F.piece(ell(h2, 9, 8), M, { bev: 6 }); const fa = Math.atan2(h2[1] - e[1], h2[0] - e[0]); for (let i = -1; i <= 1; i++) { const c = cos(fa), q = sin(fa), u = i * 3.6; F.line([[h2[0] + c * 2 - q * u, h2[1] + q * 2 + c * u], [h2[0] + c * 8 - q * u, h2[1] + q * 8 + c * u]], 'skin6'); } F.piece(chain([[h2[0] + 4, h2[1] - 5, 2], [h2[0] + 7, h2[1] + 1, 1.8]]), M);
  if (k) for (const [a, b] of [[46, -4], [52, -8], [16, -3], [58, -2], [55, -13]]) F.piece(ell([bx + a, gy + b], 1.6), C.rock, { cast: 0 });
  return F.frame(cx, gy);
}

// ------------------------------------------------- heavy plate, shared ---
// A plated leg: tasset, thigh plate, fan knee, fluted greave, lamed sabaton.
export function plateLeg(F, hp, an, M, M2, sf, o = {}) {
  const r = o.r || [6, 5, 3.8], kn = joint(hp, an, o.l1 || 18, o.l2 || 17, -1);
  F.piece(chain([[...hp, r[0]], [...kn, r[1]]]), M2, { shift: sf }); F.piece(poly([[kn[0] - r[1], kn[1]], [kn[0] + r[1] + 0.6, kn[1] - 1], [an[0] + r[2] + 0.4, an[1] - 1], [an[0] - r[2] - 0.6, an[1] - 1], [lerp(kn, an, 0.4)[0] - r[1] - 0.6, lerp(kn, an, 0.4)[1]]], { r: 0.3 }), M, { shift: sf }); F.line([lerp(kn, an, 0.25), lerp(kn, an, 0.85)], M.ramp + '7'); F.line([[lerp(kn, an, 0.25)[0] - 1, lerp(kn, an, 0.25)[1]], [lerp(kn, an, 0.85)[0] - 1, lerp(kn, an, 0.85)[1]]], M.ramp + '0');
  F.piece(poly([[an[0] - r[2] - 1, an[1] - 2], [an[0] + r[2], an[1] - 2.6], [an[0] + 7, an[1] + 0.6], [an[0] + 11, an[1] + 3], [an[0] + 11, an[1] + 4.4], [an[0] - r[2] - 1.4, an[1] + 4.4]]), M, { shift: sf }); for (const q of [1.6, 4.4, 7.2]) F.line([[an[0] + q, an[1] - 1 + q * 0.2], [an[0] + q - 0.6, an[1] + 4]], 'outline');
  F.piece(poly([[kn[0] - r[1] - 2.4, kn[1] - 1], [kn[0] - 2, kn[1] - 5], [kn[0] + 4, kn[1] - 5], [kn[0] + r[1] + 2.6, kn[1]], [kn[0] + 3, kn[1] + 5], [kn[0] - 2, kn[1] + 5]]), M, { shift: sf }); F.dot(kn[0] + 1, kn[1], M.ramp + '7'); F.piece(chain([[an[0] - r[2] - 1, an[1] - 2.6, 1.3], [an[0] + r[2] + 0.6, an[1] - 3.2, 1.3]]), M2, { shift: sf });
  return kn;
}
// Stacked shoulder lames under a dome with a raised rim. d: -1 near (left), 1 far.
export function pauldron(F, x, y, r, d, M, M2, o = {}) {
  for (let i = 2; i >= 1; i--) F.piece(ell([x + d * i * 1.2, y + i * r * 0.42], r * (1.02 - i * 0.1), r * 0.62, d * 0.25), M, { shift: o.shift || 0 });
  F.piece(ell([x, y], r * 1.12, r * 0.92, -d * 0.2), M2, { shift: o.shift || 0 }); const id = F.piece(ell([x + 0.4, y - 0.8], r * 0.94, r * 0.74, -d * 0.2), M, { shift: o.shift || 0 }); for (const a of [-0.6, 0.2, 1]) F.line([[x + a * r * 0.35, y - r * 0.6], [x + a * r * 0.7, y + r * 0.3]], M.ramp + '6', id); return id;
}
// A breastplate with a raised keel, a neck guard and three waist lames.
export function cuirass(F, bx, sh, cx, hip, w, w2, M, M2) {
  const id = F.piece(poly([[bx - w, sh + 3], [bx - w * 0.6, sh - 4], [bx + w * 0.62, sh - 4], [bx + w, sh + 3], [bx + w * 0.94, sh + 14], [bx + w * 0.6, sh + 20], [bx - w * 0.6, sh + 20], [bx - w * 0.94, sh + 14]], { smooth: true }), M, { bev: 7 }); F.line([[bx + 2, sh - 2], [bx + 2, sh + 19]], M.ramp + '7', id); F.line([[bx + 1, sh], [bx + 1, sh + 18]], M.ramp + '0', id); F.fold([[bx - w * 0.8, sh + 12], [bx - 3, sh + 15]], 1, id); F.fold([[bx + 5, sh + 15], [bx + w * 0.8, sh + 12]], 1, id);
  const n = Math.max(2, Math.round((hip - sh - 20) / 4)); for (let i = n; i >= 0; i--) { const u = i / n, y = sh + 19 + (hip - 4 - sh - 19) * u, x = bx + (cx - bx) * u, q = w * 0.62 + (w2 - w * 0.62) * u; F.piece(poly([[x - q, y - 2], [x + q, y - 2], [x + q + 0.6, y + 2], [x + 1, y + 3.4], [x - q - 0.6, y + 2]]), i % 2 ? M2 : M); }
  return id;
}

// ====================================================== censer titan ===
// The Censer Titan: a war-saint in gilded plate, candles burning on the shoulders and running down the pauldrons, a red
// plume and tabard, and a censer of coals swung as a flail.
function titan(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6, 2.6, 11, 41, 30), M = C.gold, D = C.goldD;
  cape(F, [bx - 6, sh], 58, 12, t, C.crimsonD, { q: PV(w, k, 0.4, 0.7, 0.4), hem: C.gold, teeth: 5, rag: 3 });
  const h1 = PV(w, k, [bx + 14, sh - 26], [bx + 37, sh + 6], [bx + 25, sh + 26 + s]), ca = PV(w, k, [h1[0] - 26, h1[1] - 9], [h1[0] + 24, h1[1] + 7], [h1[0] + 4 - s * 4, h1[1] + 25]);
  const E1 = arm(F, [bx + 17, sh + 5], h1, { sleeve: D, fore: M, r: [5.6, 5, 3.6], len: [17, 16], shift: 1, side: w ? 1 : 1, mid: (e) => F.piece(ell(e, 5, 4.6), D, { shift: 1 }) });
  links(F, sag(h1, ca, PV(w, k, 4, 4, 0), 7), C.iron, 2); { const [x, y] = ca; F.piece(ring([x, y], 3.4, 3, 1.3), D); F.piece(poly([[x - 5, y + 6], [x, y + 0.6], [x + 5, y + 6]]), D); const B = F.piece(ell([x, y + 11], 8.4, 7.6), M, { bev: 6 }); for (const [a, b] of [[-5, 0], [-2, 0], [1, 0], [4, 0]]) { F.piece(poly([[x + a, y + 9], [x + a + 1, y + 7], [x + a + 2, y + 9], [x + a + 2, y + 13], [x + a, y + 13]]), C.ember, { on: B, line: 'gold7' }); } F.piece(chain([[x - 8, y + 7, 1.3], [x, y + 6, 1.3], [x + 8, y + 7, 1.3]]), D); F.piece(poly([[x - 3, y + 18], [x + 3, y + 18], [x, y + 22]]), D); for (const [a, b] of [[-3, -7], [3, -10], [0, -14 + s]]) F.dot(x + a, y + b + 6, 'ember1'); }
  plateLeg(F, [cx + 8, hip], [cx + 8 + G.f.x, gy - 4.4 - G.f.up], M, D, 1); plateLeg(F, [cx - 8, hip], [cx - 8 + G.b.x, gy - 4.4 - G.b.up], M, D, 0);
  robe(F, cx, hip - 5, hip + 14, 12, 15, C.crimsonD, { n: 8, jag: 1.6, sway: -s });
  cuirass(F, bx, sh, cx, hip, 19, 13, M, D); 
  // a saint in relief on the breast
  F.stamp(bx - 4, sh + 2, ['...ggg...', '..g...g..', '...hhh...', '...hkh...', '.hhhhhhh.', 'h.hhhhh.h', 'h.hhghh.h', '..hhghh..', '..hhghh..', '.hhhghhh.', '.hhhghhh.'], { g: 'gold0', h: 'gold1', k: 'gold6' }, { line: false });
  for (const [d, sf] of [[-12, 0], [11, 1]]) for (let i = 0; i < 3; i++) F.piece(poly([[cx + d - 5 + i * 0.2, hip - 3 + i * 5], [cx + d + 5, hip - 3 + i * 5], [cx + d * 1.1 + 6, hip + 3 + i * 5], [cx + d * 1.1, hip + 5 + i * 5], [cx + d * 1.1 - 6, hip + 3 + i * 5]]), i % 2 ? D : M, { shift: sf });
  const T = F.piece(poly([[cx - 6, hip - 2], [cx + 7, hip - 2], [cx + 8 - s * 2, gy - 17], [cx + 1 - s * 2, gy - 12], [cx - 7 - s * 2, gy - 17]]), C.crimson, { tex: pleats(cx, hip, gy - 14, 7, 8, 3, 0.2), bev: 3 }); F.line([[cx - 6.4 - s * 1.8, gy - 19], [cx + 1 - s * 2, gy - 14.6], [cx + 7.4 - s * 1.8, gy - 19]], 'gold1', T); F.stamp(cx - 2 - s, hip + 6, ['..g..', '.ggg.', '..g..', 'ggggg', '..g..', '..g..', '..g..', '.ggg.'], { g: 'gold1' }, { on: T });
  F.piece(chain([[cx - 13.6, hip - 3.4, 2.3], [cx + 13.6, hip - 3.4, 2.3]]), C.leather); F.piece(rect(cx - 3, hip - 7, 7, 7, 1), M); F.piece(ell([cx + 0.5, hip - 3.5], 1.6), C.gore, { cast: 0 });
  // gorget, great helm and plume
  F.piece(chain([[bx - 9, sh - 2, 3], [bx + 1, sh + 0.6, 3.4], [bx + 11, sh - 2, 3]]), D);
  const hx = bx + 2.6, hy = sh - 14; { const P = [[hx - 2, hy - 12], [hx - 9, hy - 21], [hx - 20, hy - 20 + s], [hx - 27 - s, hy - 10], [hx - 26 - s * 1.6, hy + 2 + s]]; F.piece(chain(P.map((p, i) => [p[0], p[1], [3, 4.8, 5.4, 4.6, 1.6][i]])), C.crimson, { bev: 4 }); for (const u of [0.25, 0.7]) F.fold(P.map((p, i) => [p[0] + u * 3 - 1, p[1] + (u - 0.4) * 7]), 1); }
  const HM = F.piece(poly([[hx - 10, hy + 9], [hx - 10.6, hy - 3], [hx - 6, hy - 11], [hx + 3, hy - 12], [hx + 9, hy - 6], [hx + 10.6, hy + 2], [hx + 8, hy + 10], [hx + 1, hy + 13]], { smooth: true }), M, { bev: 7 }); F.piece(poly([[hx - 1, hy - 3], [hx + 11, hy - 3], [hx + 11, hy + 0.4], [hx + 7, hy + 0.4], [hx + 6, hy + 10], [hx + 4, hy + 10], [hx + 3, hy + 0.4], [hx - 1, hy + 0.4]]), C.inkD, { on: HM }); F.dot(hx + 1, hy - 2, 'ember0'); F.dot(hx + 2, hy - 2, 'ember1'); F.dot(hx + 8, hy - 2, 'ember0'); F.piece(chain([[hx - 10, hy - 5, 1.4], [hx, hy - 5.6, 1.5], [hx + 10, hy - 6, 1.4]]), D); for (const [a, b] of [[-7, 3], [-7, 7], [-3, 9], [8, 4]]) F.dot(hx + a, hy + b, 'gold7'); F.piece(poly([[hx - 1, hy - 11], [hx + 1, hy - 17], [hx + 4, hy - 11]]), M);
  // pauldrons with candles standing in their own wax
  pauldron(F, bx + 18, sh + 2, 8.6, 1, M, D, { shift: 1 });
  const h2 = PV(w, k, [bx - 26, sh + 12], [bx - 27, sh + 16], [bx - 24 - s * 1.6, sh + 32]);
  arm(F, [bx - 18, sh + 7], h2, { sleeve: D, fore: M, r: [6.2, 5.6, 4.2], len: [17, 16], side: 1, mid: (e) => F.piece(poly([[e[0] - 6, e[1]], [e[0], e[1] - 5], [e[0] + 5, e[1]], [e[0], e[1] + 5]]), M), cuff: D }); F.piece(ell(h2, 4.6, 4.4), D); for (const q of [-2, 0, 2]) F.line([[h2[0] + q, h2[1] + 1], [h2[0] + q, h2[1] + 4]], 'gold7');
  pauldron(F, bx - 19, sh + 2, 10.4, -1, M, D);
  const wax = (x, y) => { F.piece(join(ell([x, y], 6, 2.6), chain([[x - 4, y, 1.6], [x - 5, y + 6, 1.2]]), chain([[x + 2, y, 1.6], [x + 2.4, y + 8, 1.2]])), C.wax); for (const [d, h, i] of [[-3.6, 8, 0], [0.4, 12, 1], [4, 7, 2]]) candle(F, x + d, y, h, { r: 1.8, f: sin(t * PI / 2 + i), fk: 1.2 }); }; wax(bx - 20, sh - 6); wax(bx + 18, sh - 5);
  F.piece(ell(h1, 4.4, 4), D, { shift: 1 }); for (const q of [-1.6, 0.4, 2.4]) F.line([[h1[0] + q, h1[1]], [h1[0] + q, h1[1] + 3]], 'gold8');
  return F.frame(cx, gy);
}

// ======================================================= inquisitor ===
// The Inquisitor: blackened plate edged in steel, a tall crimson hood, a long blade, the book of names on a chain.
function inquisitor(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 7, 3, 11, 42, 28), M = C.slateD, D = C.ironD;
  cape(F, [bx - 5, sh - 1], 62, 11, t, C.crimson, { q: PV(w, k, 0.5, 0.95, 0.5), teeth: 5, rag: 4 });
  const h1 = PV(w, k, [bx + 8, sh - 21], [bx + 33, sh + 8], [bx + 23, sh + 23 + s]), a = PV(w, k, -2.55, 0.12, 1);
  arm(F, [bx + 14, sh + 4], h1, { sleeve: M, fore: D, r: [4.8, 4.2, 3], len: [16, 15], shift: 1, side: w ? 1 : 1, mid: (e) => F.piece(ell(e, 4.2), D, { shift: 1 }) });
  plateLeg(F, [cx + 6.4, hip], [cx + 6.4 + G.f.x, gy - 4.4 - G.f.up], M, D, 1, { r: [5, 4.4, 3.2], l1: 19, l2: 18 }); plateLeg(F, [cx - 6.4, hip], [cx - 6.4 + G.b.x, gy - 4.4 - G.b.up], M, D, 0, { r: [5, 4.4, 3.2], l1: 19, l2: 18 });
  for (const d of [-1, 1]) F.piece(poly([[cx + d * 3, hip - 4], [cx + d * 11, hip - 4], [cx + d * 14 - s * 1.6, hip + 24], [cx + d * 9 - s * 1.6, hip + 28], [cx + d * 4 - s, hip + 24]]), C.crimson, { shift: d > 0 ? 1 : 0, tex: pleats(cx + d * 8, hip, hip + 26, 5, 6, 3, 0.2), bev: 3 });
  const V = cuirass(F, bx, sh, cx, hip, 16, 10, M, D);
  F.stamp(bx - 3, sh + 2, ['...s...', '..sss..', '...s...', 'sssssss', '...s...', '...s...', '...s...', '..sss..', '..s.s..'], { s: 'iron0' }, { on: V });
  F.piece(chain([[bx - 13, sh + 1, 1.7], [bx + 1, sh + 13, 1.7], [cx + 10, hip - 6, 1.7]]), C.leather); F.dot(bx - 5, sh + 8, 'gold0'); F.dot(bx + 5, sh + 16, 'gold0');
  F.piece(chain([[cx - 11, hip - 4, 2.2], [cx + 11, hip - 4, 2.2]]), C.leather); F.piece(rect(cx - 2, hip - 7, 6, 6, 1), C.gold); F.dot(cx + 1, hip - 4.4, 'outline');
  // the book of names and a sealed writ
  { const b = [cx - 13, hip + 9 + s]; links(F, [[cx - 10, hip - 2], [b[0] + 1, b[1] - 5]], C.iron, 1.4); F.piece(rect(b[0] - 5, b[1] - 5, 10, 13), C.leatherD); F.piece(rect(b[0] + 3, b[1] - 4, 2, 11), C.cream); F.stamp(b[0] - 3, b[1] - 2, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }); for (const q of [-5, 7]) F.dot(b[0] - 4, b[1] + q + 0.6, 'gold2'); F.piece(poly([[cx + 9, hip - 2], [cx + 13, hip - 2], [cx + 14 - s, hip + 13], [cx + 11.6 - s, hip + 11.4], [cx + 9.6 - s, hip + 13]]), C.cream); for (let i = 0; i < 4; i++) F.line([[cx + 10.4, hip + 1 + i * 2], [cx + 12.4, hip + 1 + i * 2]], 'bone5'); F.piece(ell([cx + 11.4, hip - 1.4], 2), C.gore); }
  // hood: a tall crimson point over a steel mask
  F.piece(chain([[bx - 8, sh - 2, 3], [bx + 1, sh + 0.6, 3.2], [bx + 9.6, sh - 2, 3]]), D);
  const hx = bx + 2, hy = sh - 12; F.piece(poly([[hx - 7, hy + 7], [hx - 7, hy - 5], [hx + 6, hy - 6], [hx + 8.6, hy], [hx + 6, hy + 9], [hx, hy + 11]], { smooth: true }), C.iron, { bev: 5 }); F.line([[hx + 0.6, hy - 1], [hx + 8, hy - 1]], 'ink0'); F.line([[hx + 0, hy], [hx + 8, hy]], 'ink0'); eyes(F, hx + 1.6 + 1.6, hy - 0.6, { eye: 'ember0', glow: 'ember1', shape: 'bar' }); F.line([[hx + 4, hy + 1], [hx + 4, hy + 8]], 'iron7'); for (const [q, r] of [[2, 3], [6, 3], [2, 5], [6, 5]]) F.dot(hx + q, hy + r, 'ink0');
  const HD = F.piece(poly([[hx - 12, hy + 13], [hx - 11, hy - 1], [hx - 7, hy - 12], [hx - 5 - s * 0.6, hy - 31, 1], [hx + 2, hy - 15], [hx + 9, hy - 6], [hx + 10, hy - 2.6], [hx + 2, hy - 4], [hx - 3, hy - 1], [hx - 3.6, hy + 7], [hx - 4, hy + 14], [hx - 8, hy + 12]], { smooth: true }), C.crimson, { bev: 6 }); F.fold([[hx - 4, hy - 24], [hx - 6, hy - 9], [hx - 9, hy + 6]], 1, HD); F.fold([[hx - 1, hy - 16], [hx - 1, hy - 8]], 1, HD); F.line([[hx - 3, hy - 0.4], [hx + 1, hy - 4], [hx + 9.4, hy - 3.6]], 'gold1', HD); F.line([[hx - 3.4, hy], [hx - 4, hy + 11]], 'gold1', HD);
  // shoulders with flanges
  pauldron(F, bx + 14.4, sh + 1.4, 7, 1, M, D, { shift: 1 });
  sword(F, h1, a, 58, 3.4, C.steel, { hilt: 12, guard: C.gold }); hand(F, h1, D, 'fist', a, { k: 1.8, shift: 0 });
  const h2 = PV(w, k, [h1[0] - cos(a) * 8, h1[1] - sin(a) * 8], [bx - 23, sh + 12], [bx - 19 - s * 1.6, sh + 31]);
  arm(F, [bx - 14, sh + 6], h2, { sleeve: M, fore: D, r: [5.2, 4.6, 3.2], len: [16, 15], side: PV(w, k, -1, 1, 1), mid: (e) => F.piece(poly([[e[0] - 5, e[1]], [e[0], e[1] - 4.4], [e[0] + 4.4, e[1]], [e[0], e[1] + 4.4]]), D), hand: D, kind: 'fist', hk: 1.9, cuff: C.iron });
  pauldron(F, bx - 15, sh + 1, 8.6, -1, M, D); F.piece(poly([[bx - 23, sh - 3], [bx - 25, sh - 15], [bx - 17, sh - 6]]), C.steel); F.piece(poly([[bx - 13, sh - 5], [bx - 12, sh - 13], [bx - 8, sh - 5]]), C.steel); F.piece(poly([[bx + 15, sh - 4], [bx + 20, sh - 13], [bx + 20, sh - 2]]), C.steel, { shift: 1 });
  return F.frame(cx, gy);
}

// ==================================================== seraph of ash ===
// The Seraph of Ash: a gilt mask, white vestments burnt black at the hem, four wings of charred quills still alight.
function seraph(t = 0, atk = -1) {
  const F = new Fig(W, H), cx = CX, gy = GY, w = atk === 0 || atk === 1, k = atk === 2, m = atk < 0, s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2)), y = PV(w, k, -3, 2, -Math.round(s * 1.4)), X = PV(w, k, -3, 5, 0), bx = cx + X, sh = 82 + y, hip = 104 + y, fl = PV(w, k, -0.28, 0.3, s * 0.16);
  const ash = mat('stone', 3, 5, 6, 7), ashD = mat('stone', 5, 6, 7, 8);
  const quill = (r, a0, a1, len, n, wd, sh1) => { wing(F, r, a0, a1, len, n, sh1 ? ashD : ash, sh1 ? ash : C.stoneD, { w: wd, shape: (u) => 0.55 + 0.45 * sin(PI * (0.18 + u * 0.62)) }); for (let i = 0; i < n; i++) { const u = i / (n - 1), a = a0 + (a1 - a0) * u, l = len * (0.55 + 0.45 * sin(PI * (0.18 + u * 0.62))); F.dot(r[0] + cos(a) * (l + 0.6), r[1] + sin(a) * (l + 0.6), i % 2 ? 'ember1' : 'ember2'); F.dot(r[0] + cos(a) * (l - 0.8), r[1] + sin(a) * (l - 0.8), 'ember3'); } };
  quill([bx + 4, sh + 3], -0.95 - fl, 0.12 - fl, 40, 7, 2.8, true); quill([bx - 5, sh + 9], -3.7 + fl * 0.6, -4.7 + fl * 0.4, 32, 6, 2.6, true); quill([bx - 5, sh + 2], -2.05 + fl, -3.5 + fl, 56, 10, 3.2, false);
  const h1 = PV(w, k, [bx + 12, sh - 18], [bx + 27, sh + 8], [bx + 19, sh + 14]), a = PV(w, k, -1.9, 0.2, -0.75);
  arm(F, [bx + 9, sh + 3], h1, { sleeve: C.white, fore: C.gold, r: [4, 3.4, 2.2], bell: 6.4, trim: 'gold1', len: [12.5, 12], shift: 1, side: w ? 1 : 1 });
  // the robe runs out into burnt tatters and bare toes
  for (const d of [-2.6, 2.6]) { F.piece(chain([[cx + d - c * 0.6, hip + 26, 2.6], [cx + d + 1 - c, hip + 43, 1.8]]), C.pale, { shift: d > 0 ? 1 : 0 }); F.piece(poly([[cx + d - 1 - c, hip + 41], [cx + d + 3 - c, hip + 41.6], [cx + d + 4.6 - c, hip + 47], [cx + d + 1 - c, hip + 45]]), C.pale, { shift: d > 0 ? 1 : 0 }); }
  const R = robe(F, cx, hip - 5, hip + 36, 9, 14.6, C.white, { n: 9, jag: 7, sway: -c * 2 - X * 0.8, belly: 0.3 }); 
  for (let i = -6; i <= 6; i++) { const x = cx + i * 2.3 - c * 2 - X * 0.8, l = 4 + ((i * 7 + 21) % 5); F.line([[x, hip + 32 - l], [x, hip + 38]], 'stone7', R); F.line([[x + 1, hip + 34 - l], [x + 1, hip + 38]], 'stone8', R); F.dot(x, hip + 31 - l, i % 2 ? 'ember2' : 'stone5', R); }
  robe(F, cx, hip - 5, hip + 17, 8.6, 12, C.cream, { n: 7, trim: C.gold, sway: -c - X * 0.4, ph: 0.4 });
  const V = torso(F, bx, sh, cx, hip - 3, 12, 8, C.white, { bev: 6 }); F.piece(poly([[bx - 9, sh + 1], [bx - 3, sh - 3], [bx + 5, sh - 3], [bx + 11, sh + 1], [bx + 8, sh + 10], [bx + 1, sh + 13], [bx - 6, sh + 10]]), C.gold, { bev: 4 }); F.piece(ell([bx + 1, sh + 5], 3), C.ember); for (const q of [-1, 1]) F.line([[bx + 1 + q * 4, sh + 2], [bx + 1 + q * 6, sh + 8]], 'gold6');
  F.piece(chain([[cx - 8.6, hip - 4, 2], [cx + 8.6, hip - 4, 2]]), C.gold); for (const d of [-3, 2]) F.piece(poly([[cx + d - 1.6, hip - 3], [cx + d + 1.6, hip - 3], [cx + d + 2 - c * 1.4, hip + 22], [cx + d - c * 1.4, hip + 20], [cx + d - 2 - c * 1.4, hip + 22]]), C.gold);
  // the mask: a calm face in gold, a crack through it, fire behind the eyes
  const hx = bx + 1.6, hy = sh - 11; for (const [q, l] of [[-7, 13], [-4.4, 16], [6, 11]]) F.piece(chain([[hx + q * 0.7, hy - 3, 2.6], [hx + q * 1.2, hy + 5, 2.2], [hx + q * 1.35 - c, hy + l, 1]]), C.stoneD);
  F.piece(ell([hx, hy - 1], 8, 8.6), C.stoneD); face(F, 'calm', hx - 7, hy - 10, C.gold, { light: true, shape: 'seam', big: true, shade: 5 }); F.line([[hx + 5, hy - 9], [hx + 3, hy - 5], [hx + 5, hy - 2], [hx + 4, hy + 2]], 'ink1'); F.dot(hx + 3, hy - 4, 'ember1'); F.dot(hx + 5, hy - 1, 'ember1'); F.piece(poly([[hx - 9, hy - 4], [hx - 5, hy - 11], [hx + 6, hy - 11], [hx + 10, hy - 5], [hx + 4, hy - 7], [hx + 1, hy - 4], [hx - 3, hy - 7]]), C.gold);
  halo(F, hx - 1, hy - 16, 12, 3.8, C.gold, 2, -0.05); for (const q of [-9, -3, 4, 9]) F.piece(poly([[hx - 1 + q - 1, hy - 17], [hx - 1 + q * 1.25, hy - 23], [hx - 1 + q + 1, hy - 17]]), C.gold, { cast: 0 });
  // a burning sword
  { const P = (l, q) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q], f = (i) => sin(t * PI / 2 + i * 1.7) * 1.6; F.piece(poly([P(8, -4.4), P(15, -6 - f(0)), P(18, -4), P(27, -6 - f(1)), P(30, -3.6), P(40, -4 - f(2)), P(50, 0), P(40, 3.4), P(24, 3.8), P(8, 3.4)]), C.ember, { bev: 5 }); sword(F, h1, a, 43, 2.4, C.steel, { hilt: 6 }); }
  hand(F, h1, C.pale, 'fist', a, { k: 1.3 });
  const h2 = PV(w, k, [bx - 18, sh - 5], [bx - 17, sh + 12], [bx - 14, sh + 20 + s]);
  arm(F, [bx - 9, sh + 4], h2, { sleeve: C.white, fore: C.gold, r: [4.6, 3.8, 2.3], bell: 7, trim: 'gold1', len: [12.5, 12], hand: C.pale, kind: 'open', hk: 1.4, side: 1, ang: m ? 1.2 : undefined }); F.piece(ell([bx - 10, sh + 1], 5.6, 4.6, 0.3), C.gold);
  return F.frame(cx, gy);
}

// ==================================================== weeping effigy ===
// The Weeping Effigy: a cathedral angel come loose from its plinth: chiselled drapery, a broken wing, hands folded,
// blue light running from the eyes, moss and cracks, the plinth's stones still turning under it.
function effigy(t = 0, atk = -1) {
  const F = new Fig(W, H), cx = CX, gy = GY, w = atk === 0 || atk === 1, k = atk === 2, m = atk < 0, s = PV(w, k, 0, 0, sin(t * PI / 2)), y = PV(w, k, -2, 1, -Math.round(s)), X = PV(w, k, -1, 3, 0), bx = cx + X, sh = 78 + y, hip = 101 + y, M = C.rock, D = C.rockD;
  for (const [dx, dy, r, i] of [[-13, 4, 4.4, 0], [-2, 7, 5, 1.6], [10, 3, 4.4, 3], [17, 8, 2.4, 4], [-19, 9, 2, 5]]) { const u = gy - 9 + dy - Math.round(sin(t * PI / 2 + i)); F.piece(poly([[cx + dx - r, u], [cx + dx - r * 0.4, u - r * 0.8], [cx + dx + r, u - r * 0.5], [cx + dx + r * 0.8, u + r * 0.6], [cx + dx - r * 0.5, u + r * 0.7]]), D); }
  const stoneWing = (r, a0, a1, len, n, wd, sf, brk) => wing(F, r, a0, a1, len, n, M, D, { w: wd, shift: sf, shape: (u) => (0.52 + 0.48 * sin(PI * (0.16 + u * 0.6))) * (brk && u > 0.2 && u < 0.62 ? 0.5 + (Math.round(u * 20) % 2) * 0.12 : 1) });
  stoneWing([bx + 5, sh + 4], -1.0, 0.0, 34, 6, 3, 1, true); stoneWing([bx - 5, sh + 4], -2.0, -3.6, 52, 9, 3.4, 0, false); F.piece(chain([[bx - 5, sh + 5, 4], [bx - 17, sh - 9, 3.6], [bx - 24, sh - 20, 2.4]]), M);
  // plinth cap and drapery cut in deep folds
  F.piece(poly([[cx - 17, gy - 19 + y], [cx + 17, gy - 19 + y], [cx + 15, gy - 13 + y], [cx + 7, gy - 11 + y], [cx + 2, gy - 14 + y], [cx - 6, gy - 10 + y], [cx - 14, gy - 13 + y]]), M); F.line([[cx - 16, gy - 16 + y], [cx + 15, gy - 16 + y]], 'stone6');
  robe(F, cx, hip - 5, gy - 19 + y, 9, 15.4, M, { n: 9, belly: 0.3 }); robe(F, cx - 1, hip - 5, hip + 21, 9.4, 13.4, M, { n: 6, ph: 0.5, belly: 0.36, bow: 7 });
  const V = torso(F, bx, sh, cx, hip - 3, 12.4, 8.6, M, { bev: 6 }); F.fold([[bx - 8, sh + 3], [bx, sh + 13], [bx + 7, sh + 4]], 1, V); F.fold([[bx - 9, sh + 8], [bx, sh + 18], [bx + 8, sh + 9]], 1, V); F.piece(chain([[cx - 9, hip - 4, 1.9], [cx, hip - 2.6, 1.9], [cx + 9, hip - 4, 1.9]]), D);
  // veil and face
  const hx = bx + 1.6, hy = sh - 11 + (PV(w, k, 1, -1, 1)); F.piece(poly([[hx - 9, hy + 13], [hx - 10, hy], [hx - 6, hy - 9], [hx + 2, hy - 11], [hx + 8, hy - 6], [hx + 9, hy + 2], [hx + 7, hy + 12], [hx, hy + 10]], { smooth: true }), M, { bev: 6 }); F.fold([[hx - 6, hy - 6], [hx - 7, hy + 3], [hx - 6, hy + 11]], 1);
  face(F, 'calm', hx - 6, hy - 8, C.stone, { eye: 'holy0', glow: 'holy2', shape: 'weep', shade: 6 }); F.line([[hx - 1, hy + 1], [hx - 1, hy + 11], [hx - 2, sh + 9]], 'holy1'); F.line([[hx, hy + 2], [hx, hy + 6]], 'holy3'); F.line([[hx + 4, hy + 1], [hx + 4, hy + 7]], 'holy1'); F.line([[hx + 4, hy + 7], [hx + 5, sh + 6]], 'holy3');
  halo(F, hx - 1, hy - 16, 11.6, 4, C.gold, 2.2); F.line([[hx + 6, hy - 19], [hx + 8, hy - 16]], 'outline');
  // hands: folded in prayer, thrown open to let the light out
  const pr = [bx + 8, sh + 8], hF = PV(w, k, [bx + 14, sh - 8], [bx + 25, sh + 3], pr), hN = PV(w, k, [bx - 14, sh - 8], [bx - 20, sh + 5], [pr[0] - 2.4, pr[1] + 1]);
  arm(F, [bx + 10, sh + 3], hF, { sleeve: M, fore: M, r: [4.2, 3.4, 2.4], bell: 6.4, len: [12, 12], hand: M, kind: 'open', hk: 1.4, shift: 1, side: 1, ang: m ? -1.4 : undefined }); arm(F, [bx - 10, sh + 4], hN, { sleeve: M, fore: M, r: [4.8, 4, 2.6], bell: 7, len: PV(w, k, [12, 12], [12, 12], [15, 14]), hand: M, kind: 'open', hk: 1.4, side: 1, ang: m ? -1.2 : undefined });
  if (!m) { F.piece(ell([bx + 1, sh + 6], PV(w, k, 4, 5, 5)), C.holy); F.dot(bx, sh + 5, 'white'); }
  // moss and cracks
  for (const [a, b] of [[-11, 0], [-9, -1], [-10, 1], [-8, 0], [-7, 26], [-6, 27], [-8, 27], [9, 38], [8, 39], [10, 39], [7, 40]]) { F.dot(cx + a, sh + b, 'moss3'); F.dot(cx + a, sh + b + 1, 'moss5'); } F.line([[cx + 4, hip + 5], [cx + 6, hip + 10], [cx + 4, hip + 14], [cx + 7, hip + 20]], 'stone8'); F.line([[bx - 5, sh + 9], [bx - 3, sh + 13], [bx - 5, sh + 17]], 'stone8'); F.line([[bx - 27, sh - 13], [bx - 24, sh - 9]], 'stone8');
  return F.frame(cx, gy);
}

// =============================================== abbess of brambles ===
// The Abbess of Brambles: a green habit the briars have grown through, a porcelain face, a crown of thorns, roses at the
// hem, and a staff that is still growing.
function abbess(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 3, 1, 4, 45, 24);
  const thorn = (pts, r = 1.4, M = C.wood) => { F.piece(chain(pts.map((p, i) => [p[0], p[1], r * (1 - 0.4 * i / pts.length)])), M); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], q = lerp(a, b, 0.5), n = Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? 1 : -1) * PI / 2; F.piece(poly([[q[0] - cos(n + 1.57) * 1.3, q[1] - sin(n + 1.57) * 1.3], [q[0] + cos(n) * 4, q[1] + sin(n) * 4], [q[0] + cos(n + 1.57) * 1.3, q[1] + sin(n + 1.57) * 1.3]]), M, { cast: 0 }); } };
  const rose = (x, y, r = 2.6) => { F.piece(ell([x + r, y + r * 0.5], r * 0.9, r * 0.5, 0.5), C.moss, { cast: 0 }); F.piece(ell([x, y], r), C.gore, { bev: r }); F.dot(x - 0.5, y - 0.5, 'blood6'); F.dot(x + 0.6, y + 0.4, 'blood6'); };
  cape(F, [bx - 5, sh - 4], 64, 9, t, mat('pine', 3, 4, 5, 7), { q: PV(w, k, 0.3, 0.55, 0.3), teeth: 5, rag: 4, floor: gy - 1 });
  const h1 = PV(w, k, [bx + 17, sh - 9], [bx + 28, sh + 3], [bx + 21, sh + 13 + s * 0.8]), a = -PI / 2 + (PV(w, k, -0.1, 0.45, 0.04 * s)), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  arm(F, [bx + 9, sh + 3], h1, { sleeve: C.pine, fore: C.pale, r: [4.4, 3.8, 2], bell: 7.4, trim: 'gold2', len: [13, 13], shift: 1, side: w ? 1 : 1 });
  // the staff
  { const lo = Math.min(43, (gy - 2 - h1[1]) / Math.max(0.3, -sin(a))); F.piece(chain([[...P(-lo, 1), 1.6], [...P(-20, -1.4), 1.9], [...P(-4, 0.8), 1.8], [...P(14, -1), 1.9], [...P(28, 0.6), 1.8]]), C.wood); thorn([P(-26, 2), P(-18, -3.4), P(-9, 3.4), P(2, -3), P(11, 3.4), P(20, -3)], 1.1, C.pine); for (const [q, e] of [[-1, 1], [1, 1]]) F.piece(chain([[...P(27, 0), 1.7], [...P(33, q * 5), 1.5], [...P(40, q * 5.4), 1.2], [...P(44, q * 2.4), 0.7]]), C.wood); F.piece(ell(P(36), PV(w, k, 4.2, 3.2, 3.2)), glowM(), {}); F.dot(P(36)[0] - 0.6, P(36)[1] - 0.8, 'white'); rose(...P(27, -4), 2.6); rose(...P(24, 4.4), 2); if (w) for (const q of [0, 1.5, 3, 4.5]) F.dot(P(36)[0] + cos(q) * 7, P(36)[1] + sin(q) * 7, 'moss0'); }
  // habit: an under-robe, the green habit, a scapular
  robe(F, cx, hip - 4, gy - 1, 9, 19, C.cream, { n: 9, sway: -s });
  robe(F, cx, hip - 5, gy - 5, 9, 18.6, C.pine, { n: 9, jag: 3, sway: -s, ph: 0.3, belly: 0.34 });
  const V = torso(F, bx, sh, cx, hip - 3, 12, 8, C.pine); F.fold([[bx - 6, sh + 3], [bx - 5, sh + 16]], 1, V);
  const SC = F.piece(poly([[bx - 4, sh - 2], [bx + 7, sh - 2], [cx + 7, hip], [cx + 9 - s, gy - 13], [cx + 2 - s, gy - 9], [cx - 5 - s, gy - 13], [cx - 4, hip]]), C.mossD, { bev: 3, tex: pleats(cx + 1, sh, gy - 12, 6, 7, 3, 0.2) }); F.line([[cx - 4.4 - s, gy - 15], [cx + 2 - s, gy - 11.4], [cx + 8.4 - s, gy - 15]], 'gold1', SC); F.stamp(cx - 1 - s * 0.6, hip + 13, ['...g...', '..ggg..', '...g...', 'ggggggg', '...g...', '...g...', '..rgr..', '.rrgrr.', '..rgr..'], { g: 'gold1', r: 'blood1' }, { on: SC });
  // briars round the skirt
  thorn([[cx - 15, gy - 9], [cx - 7, gy - 16], [cx + 4, gy - 15], [cx + 13, gy - 22], [cx + 11, gy - 28]], 1.7); thorn([[cx + 15, gy - 6], [cx + 6, gy - 12], [cx - 4, gy - 24], [cx - 11, gy - 28], [cx - 9, hip + 8]], 1.6); rose(cx - 11, gy - 15); rose(cx + 9, gy - 23, 3); rose(cx - 5, gy - 27, 2.2); rose(cx + 13, gy - 8, 2.2); for (const [q, r] of [[-3, -19], [2, -10], [14, -16], [-14, -5]]) F.piece(ell([cx + q, gy + r], 2, 1.1, q), C.moss, { cast: 0 });
  belt(F, cx, hip - 4, 8.8, C.rope, { end: 17, bx: -5, sway: -s }); for (const q of [7, 11, 15]) F.piece(ell([cx - 5 - s * q / 17, hip - 4 + q], 1.7), C.rope, { cast: 0 });
  // wimple, porcelain mask, veil, thorns
  const hx = bx + 1.8, hy = sh - 11; F.piece(poly([[bx - 10, sh + 5], [hx - 7, hy + 4], [hx + 1, hy + 8], [hx + 7, hy + 4], [bx + 11, sh + 5], [bx + 5, sh + 9], [bx + 1, sh + 6], [bx - 5, sh + 9]], { smooth: true }), C.white); F.piece(poly([[hx - 9, hy + 11], [hx - 10, hy - 3], [hx - 5, hy - 11], [hx + 4, hy - 11], [hx + 9, hy - 4], [hx + 8, hy + 6], [hx, hy + 8]], { smooth: true }), C.white, { bev: 5 });
  face(F, 'calm', hx - 6, hy - 9, C.pale, { eye: 'moss0', glow: 'moss2', shape: 'diamonds', shade: 6 }); F.line([[hx + 7, hy - 6], [hx + 5, hy - 3], [hx + 7, hy + 1], [hx + 5, hy + 5]], 'ink1'); F.line([[hx - 2, hy + 1], [hx - 2, hy + 6]], 'blood1'); F.line([[hx + 5, hy + 1], [hx + 5, hy + 4]], 'blood1'); 
  F.piece(poly([[hx - 12, sh + 8], [hx - 11.6, hy - 2], [hx - 7, hy - 11], [hx + 2, hy - 13], [hx + 9.6, hy - 7], [hx + 3, hy - 8], [hx - 4, hy - 5], [hx - 6, hy + 5], [hx - 6, sh + 6]], { smooth: true }), C.pine, { bev: 4 }); thorn([[hx - 9, hy - 6], [hx - 4, hy - 9.6], [hx + 2, hy - 9], [hx + 7, hy - 9.6], [hx + 10, hy - 6]], 1.8); thorn([[hx - 9, hy - 8], [hx - 2, hy - 11], [hx + 6, hy - 7.6]], 1.4, C.tan); rose(hx + 3, hy - 10, 2.6); F.line([[hx + 0, hy - 6], [hx + 0, hy - 3.6]], 'blood1');
  const h2 = PV(w, k, [bx - 17, sh - 2], [bx - 17, sh + 9], [bx - 14 - s, sh + 21]);
  arm(F, [bx - 10, sh + 4], h2, { sleeve: C.pine, fore: C.pale, r: [5, 4.2, 2.1], bell: 8.4, trim: 'gold2', len: [13, 13], hand: C.pale, kind: 'claw', hk: 1.3, side: 1, ang: m ? 1.3 : undefined }); thorn([[bx - 14, sh + 1], [bx - 10, sh + 6], [bx - 14, sh + 11], [bx - 9, sh + 15]], 1.3);
  hand(F, h1, C.pale, 'fist', a, { k: 1.3 });
  return F.frame(cx, gy);
}
const glowM = () => ({ ...C.hot, t: mat('moss', 0, 0, 1, 3).t, line: C.ink.line, lamp: true });

// ================================================== reliquary golem ===
// The Ossuary Golem: grave slabs and thigh bones chained round a coffin that is not empty, skulls set in the stone,
// headstones for fists. It throws the coffins it carries.
function golem(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6, 2.4, 13, 33, 36), M = C.rock, D = C.rockD;
  const slab = (x, y, a, sc, sf, txt) => { const u = (p, q) => [x + (p * cos(a) - q * sin(a)) * sc, y + (p * sin(a) + q * cos(a)) * sc]; const id = F.piece(poly([u(-8, 9), u(-8, -5), u(-5, -10), u(0, -11.6), u(5, -10), u(8, -5), u(8, 9)]), M, { shift: sf, bev: 4 }); F.line([u(-5.6, 7), u(-5.6, -4.4), u(0, -9), u(5.6, -4.4), u(5.6, 7), u(-5.6, 7)], 'stone6', id); if (txt) { F.line([u(0, -6), u(0, 1)], 'stone7', id); F.line([u(-2.4, -4), u(2.4, -4)], 'stone7', id); for (const q of [3, 5]) F.line([u(-3, q), u(3, q)], 'stone7', id); } F.line([u(4, 9), u(2, 4), u(4, 1)], 'stone8', id); return id; };
  const coffin = (x, y, a, sc, o = {}) => { const u = (p, q) => [x + (p * cos(a) - q * sin(a)) * sc, y + (p * sin(a) + q * cos(a)) * sc]; const O = [[-6, -15], [6, -15], [10, -6], [6, 16], [-6, 16], [-10, -6]].map((p) => u(...p)); F.piece(poly(O), C.woodD, { bev: 3 }); const id = F.piece(poly([[-4.6, -13], [4.6, -13], [8, -6], [4.6, 14], [-4.6, 14], [-8, -6]].map((p) => u(...p))), C.wood, { bev: 2, tex: (px, py) => { const q = (px - x) * cos(a) + (py - y) * sin(a); return Math.abs(((q / sc + 40) % 4) - 0.4) < 0.5 ? 1 : 0; } }); for (const q of [-8, 9]) F.piece(chain([[...u(-8.6, q), 1.4], [...u(8.6, q), 1.4]]), C.iron); F.piece(chain([[...u(0, -11), 1.2], [...u(0, 5), 1.2]]), C.gold); F.piece(chain([[...u(-4.4, -5), 1.2], [...u(4.4, -5), 1.2]]), C.gold); return id; };
  const h1 = PV(w, k, [bx + 15, sh - 25], [bx + 40, sh + 21], [bx + 30, sh + 40 + s * 1.4]);
  const aj = (S, h, sf, side, l) => { const e = joint(S, h, l, l, side); boneL(F, S, e, 5, C.bone, { shift: sf }); boneL(F, [S[0] + 3, S[1] + 4], [e[0] + 2, e[1] - 2], 3, C.boneD, { shift: sf }); boneL(F, e, h, 4.6, C.bone, { shift: sf }); F.piece(ell(e, 6), M, { shift: sf }); links(F, sag([e[0] - 5, e[1] - 3], [e[0] + 6, e[1] + 3], 2, 4), C.iron, 1.6); };
  aj([bx + 19, sh + 7], h1, 1, w ? 1 : 1, 21); slab(h1[0], h1[1] + (PV(w, k, -2, 3, 3)), PV(w, k, 0.2, 1.3, 0.06), 0.95, 1, true);
  // legs: stacked blocks and bones
  const lg = (hx, d, sf) => { const an = [cx + hx + d.x, gy - 7 - d.up], kn = joint([cx + hx, hip], an, 14, 13, -1); boneL(F, [cx + hx, hip], kn, 5.4, C.bone, { shift: sf }); F.piece(poly([[kn[0] - 8, kn[1] - 5], [kn[0] + 7, kn[1] - 6], [kn[0] + 9, kn[1] + 4], [kn[0] + 7, an[1]], [kn[0] - 7, an[1]], [kn[0] - 9, kn[1] + 3]]), M, { shift: sf, bev: 5 }); F.line([[kn[0] - 4, kn[1] - 3], [kn[0] - 2, kn[1] + 3], [kn[0] - 5, kn[1] + 7]], 'stone7'); F.piece(poly([[an[0] - 10, an[1] + 7], [an[0] - 9, an[1] - 1], [an[0] + 6, an[1] - 1], [an[0] + 12, an[1] + 3], [an[0] + 12, an[1] + 7]]), M, { shift: sf, bev: 4 }); F.line([[an[0] + 3, an[1]], [an[0] + 5, an[1] + 6]], 'stone7'); F.piece(chain([[an[0] - 8, an[1] - 1, 1.6], [an[0] + 8, an[1] - 1, 1.6]]), C.iron, { shift: sf }); };
  lg(10, G.f, 1); lg(-10, G.b, 0);
  F.piece(poly([[cx - 16, hip - 7], [cx + 16, hip - 7], [cx + 13, hip + 6], [cx + 1, hip + 9], [cx - 13, hip + 6]]), D); sks(F, cx, hip + 2);
  // body: broken slabs either side of the coffin
  F.piece(poly([[bx - 25, sh + 8], [bx - 19, sh - 7], [bx - 4, sh - 11], [bx + 12, sh - 9], [bx + 23, sh - 1], [bx + 24, sh + 14], [cx + 17, hip - 3], [cx - 18, hip - 3]]), M, { bev: 9 });
  F.piece(poly([[bx - 25, sh + 9], [bx - 21, sh - 5], [bx - 10, sh - 10], [bx - 6, sh + 4], [bx - 11, sh + 17]]), M, { bev: 6 }); F.piece(poly([[bx - 21, sh + 18], [bx - 11, sh + 16], [cx - 8, hip - 4], [cx - 18, hip - 4]]), M, { bev: 5 }); F.piece(poly([[bx + 13, sh - 8], [bx + 23, sh - 1], [bx + 24, sh + 13], [bx + 15, sh + 11], [bx + 11, sh + 1]]), M, { bev: 5 }); F.piece(poly([[bx + 15, sh + 14], [bx + 23, sh + 15], [cx + 17, hip - 4], [cx + 10, hip - 4]]), M, { bev: 4 });
  F.line([[bx - 18, sh - 1], [bx - 14, sh + 4], [bx - 17, sh + 10]], 'stone7'); F.line([[bx + 18, sh + 3], [bx + 20, sh + 8]], 'stone7'); for (const [a, b] of [[-23, 3], [-22, 4], [-21, 3], [-16, 21], [-15, 22], [20, 19], [19, 20]]) F.dot(bx + a, sh + b, 'moss4');
  if (!w || atk === -1 || true) coffin(bx + 2, sh + 15, 0.02, 1); { const y = sh + 7; F.piece(rect(bx - 2, y - 2, 8, 6), C.inkD, { cast: 0 }); F.line([[bx, y + 2], [bx + 4, y + 2]], 'flame3'); for (const q of [0, 3]) F.piece(chain([[bx + q, y - 2, 0.9], [bx + q, y + 4, 0.9]]), C.iron, { cast: 0 }); } // a barred slot, a light low inside
  links(F, sag([bx - 22, sh + 2], [cx + 16, hip - 7], 4, 12), C.iron, 2.2); links(F, sag([bx + 21, sh + 3], [cx - 15, hip - 6], 3, 11), C.iron, 2.2);
  skull(F, bx - 16, sh + 8); sks(F, bx + 17, sh + 5); sks(F, cx - 15, hip - 10); sks(F, cx + 16, hip - 12, true); 
  // a skull for a head, sunk behind a broken slab, two candles
  const hx = bx + 5 + (PV(w, k, 0, 2, 0)), hy = sh - 12; F.piece(poly([[bx - 11, sh - 5], [bx - 8, sh - 17], [bx - 1, sh - 21], [bx + 3, sh - 8]]), D); face(F, 'skullB', hx - 11, hy - 14, C.bone, { eye: 'flame0', glow: 'flame2', shape: 'spider', open: k ? 2 : 0 }); candle(F, bx - 14, sh - 8, 6, { f: s, r: 1.8, fk: 1.1 }); candle(F, bx - 18, sh - 5, 4, { f: -s, r: 1.6, fk: 1 });
  const h2 = PV(w, k, [bx - 13, sh - 26], [bx + 27, sh + 28], [bx - 25 - s * 1.4, sh + 42]);
  if (w) coffin(bx + 1, sh - 36, PI / 2, 1.15);
  aj([bx - 20, sh + 9], h2, 0, PV(w, k, -1, 1, 1), 22); F.piece(poly([[bx - 30, sh + 9], [bx - 27, sh - 5], [bx - 17, sh - 8], [bx - 11, sh + 2], [bx - 15, sh + 13]]), M, { bev: 6 }); F.line([[bx - 25, sh - 1], [bx - 21, sh + 5], [bx - 24, sh + 9]], 'stone7'); sks(F, bx - 19, sh + 2);
  slab(h2[0], h2[1] + (PV(w, k, -2, 3, 3)), PV(w, k, -0.2, 1.2, -0.06), 1.12, 0, true);
  return F.frame(cx, gy);
}

// ================================================= the thrice-buried ===
// The Thrice-Buried: a crowned skeleton in three rotted shrouds, soil and roots falling from its ribs, the lid of its
// last coffin on its back, a scythe with a notched blade.
function thrice(t = 0, atk = -1) {
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 7, 3, 11, 44, 26);
  // the coffin lid
  { const x = bx - 12, y = sh + 11, a = 0.16, u = (p, q) => [x + p * cos(a) - q * sin(a), y + p * sin(a) + q * cos(a)]; F.piece(poly([u(-8, -24), u(7, -24), u(12, -11), u(7, 25), u(-7, 25), u(-13, -11)]), C.woodD, { bev: 3 }); const id = F.piece(poly([u(-6, -21), u(5, -21), u(9, -11), u(5, 22), u(-5, 22), u(-10, -11)]), C.wood, { bev: 2, tex: (px) => (Math.abs(((px - x + 60) % 5) - 0.5) < 0.6 ? 1 : 0) }); for (const q of [-14, 14]) F.piece(chain([[...u(-11 + (q > 0 ? 4 : 0), q), 1.4], [...u(10 - (q > 0 ? 3 : 0), q), 1.4]]), C.iron); }
  cape(F, [bx - 5, sh + 1], 52, 9, t, C.brownD, { q: PV(w, k, 0.45, 0.8, 0.45), teeth: 6, rag: 7 });
  const h1 = PV(w, k, [bx + 9, sh - 17], [bx + 28, sh + 17], [bx + 20, sh + 15 + s]), a = PV(w, k, -2.5, 0.42, -1.35), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  const bl = (S, h, sf, side) => { const e = joint(S, h, 15, 15, side); boneL(F, S, e, 2.9, C.bone, { shift: sf }); boneL(F, e, h, 2.2, C.bone, { shift: sf }); F.piece(chain([[...lerp(e, h, 0.15), 0.9], [lerp(e, h, 0.5)[0] + 2, lerp(e, h, 0.5)[1] + 1.6, 0.9], [...lerp(e, h, 0.9), 0.9]]), C.boneD, { shift: sf }); return e; };
  bl([bx + 11, sh + 3], h1, 1, w ? 1 : 1);
  const lg = (hx, d, sf) => { const an = [cx + hx + d.x, gy - 3 - d.up], kn = joint([cx + hx, hip], an, 21, 20, -1); boneL(F, [cx + hx, hip], kn, 3.2, C.bone, { shift: sf }); boneL(F, kn, an, 2.5, C.bone, { shift: sf }); F.piece(chain([[kn[0] - 1.4, kn[1] + 4, 1], [an[0] - 2.4, an[1] - 4, 1]]), C.boneD, { shift: sf }); F.piece(ell([kn[0] + 1.4, kn[1]], 2.6, 3), C.bone, { shift: sf }); for (const q of [[9, 2], [6, 2.4], [-3, 2]]) F.piece(chain([[...an, 1.4], [an[0] + q[0], an[1] + q[1], 1.1]]), C.bone, { shift: sf, cast: 0 }); F.piece(chain([[kn[0] - 3, kn[1] + 9, 1.4], [kn[0] + 3, kn[1] + 7, 1.4]]), C.linenD, { shift: sf }); };
  lg(5.4, G.f, 1); lg(-5.4, G.b, 0);
  // pelvis, spine, ribs
  F.piece(cut(poly([[cx - 11, hip - 7], [cx - 4, hip - 4], [cx + 4, hip - 4], [cx + 11, hip - 7], [cx + 8, hip + 2], [cx + 3, hip + 5], [cx - 3, hip + 5], [cx - 8, hip + 2]], { smooth: true }), ell([cx - 4, hip + 1], 1.8), ell([cx + 4, hip + 1], 1.8)), C.bone);
  for (let i = 0; i < 4; i++) F.piece(ell([bx + (cx - bx) * (i / 4) + 0.6, sh + 14 + i * 3.4], 2.8, 1.9), C.bone, { cast: 0 });
  F.piece(ell([bx + 1, sh + 6], 10.4, 10.4), C.inkD); for (let i = 0; i < 5; i++) { const y = sh - 1 + i * 3.7, q = [8, 10.4, 11, 10, 7.6][i]; for (const d of [-1, 1]) F.piece(chain([[bx + 1 + d * 1.6, y + 1.4, 1.4], [bx + 1 + d * q * 0.7, y - 0.4, 1.5], [bx + 1 + d * q, y + 2, 1.2]]), C.bone, { cast: 1, shift: d > 0 ? 1 : 0 }); } F.piece(chain([[bx + 1, sh - 2, 1.9], [bx + 1, sh + 13, 1.5]]), C.bone);
  // three shrouds: linen, green, brown, each torn; roots and soil
  const R2 = robe(F, cx, hip - 7, hip + 25, 10, 15, C.brown, { n: 7, jag: 9, sway: -s * 1.6, ph: 0.4 }); robe(F, cx, hip - 7, hip + 15, 10.4, 13.6, C.rotD, { n: 6, jag: 6, sway: -s * 1.2 });
  F.piece(poly([[bx - 13, sh + 1], [bx - 8, sh - 3], [bx + 2, sh + 5], [cx + 10, hip - 8], [cx + 9, hip - 1], [cx + 1, hip - 6], [bx - 7, sh + 13]]), C.linenD, { tex: bands(3, -0.7) }); for (const [p, q, r] of [[-5, 9, 14], [3, 12, 17], [8, 8, 9]]) F.piece(chain([[cx + p, hip - 4, 1.2], [cx + p + 2 - s, hip + q * 0.5, 1], [cx + p - 1 - s, hip + q, 0.8], [cx + p + 1.4 - s, hip + r, 0.5]]), C.woodD, { cast: 0 }); F.piece(chain([[cx - 10.6, hip - 6, 1.7], [cx + 10.6, hip - 6, 1.7]]), C.rope); sks(F, cx - 7, hip - 1);
  for (const [p, q] of [[-7, 12], [5, 20], [-12, 26], [9, 30]]) F.dot(bx + p, sh + 26 + q + (t * 3) % 6, 'shroud6');
  // skull and crown
  const hx = bx + 3, hy = sh - 13; F.piece(chain([[bx + 1, sh - 2, 2.4], [hx - 2, hy + 7, 2.2]]), C.bone, { tex: bands(3, 0) }); face(F, 'skullB', hx - 11, hy - 14, C.bone, { eye: 'flame0', glow: 'flame2', shape: 'tri', shade: 9, open: k ? 2 : 0 }); for (const [a, b] of [[-9, 2], [-8, 3], [-9, 3], [-8, 4]]) F.dot(hx + a, hy + b, b > 2 ? 'moss4' : 'moss2');
  F.piece(poly([[hx - 11, hy - 6], [hx - 13.6, hy - 21], [hx - 8, hy - 14], [hx - 5, hy - 25], [hx, hy - 15], [hx + 6, hy - 24], [hx + 8, hy - 14], [hx + 14, hy - 20], [hx + 12.4, hy - 7], [hx + 1, hy - 4.6]]), C.steel, { bev: 3 }); F.line([[hx - 11, hy - 8], [hx, hy - 6.8], [hx + 11, hy - 9]], 'iron6'); for (const [q, c] of [[-6, 'moss1'], [0, 'blood1'], [6, 'moss1']]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) F.dot(hx + q + a, hy - 11 + b, c);
  // the scythe
  { F.piece(chain([[...P(-(PV(w, k, 22, 22, 26)), 1), 1.5], [...P(-6, -0.6), 1.5], [...P(16, 0.6), 1.5], [...P(33, 0), 1.5]]), C.wood); F.piece(chain([[...P(-10, 0), 1.2], [...P(-10, 5), 1.3]]), C.wood); const f = PV(w, k, 1, -1, 1), e = P(32); const id = F.piece(poly([P(35, -f * 2.4), P(37, f * 9), P(32, f * 20), P(22, f * 29), P(27, f * 18), P(29.4, f * 9), P(28.6, -f * 1)], { smooth: true }), C.steel, { bev: 2.6 }); F.line([P(35, f * 1), P(35.4, f * 9), P(30.6, f * 19)], 'iron5', id); F.piece(ell(e, 3), C.ironD); for (const q of [27, 24]) F.piece(chain([[...P(q, -1.6), 1], [...P(q, 1.6), 1]]), C.rope); }
  hand(F, h1, C.bone, 'fist', a, { k: 1.4 });
  const h2 = PV(w, k, P(-9), P(-10), [bx - 12 - s, sh + 27]); bl([bx - 10, sh + 4], h2, 0, PV(w, k, -1, 1, 1)); hand(F, h2, C.bone, m ? 'claw' : 'fist', PV(w, k, a, a, 1.4), { k: 1.5 });
  F.piece(ell([bx - 11, sh + 2], 5, 4), C.bone); F.piece(poly([[bx - 16, sh + 5], [bx - 14, sh - 3], [bx - 6, sh - 3], [bx - 5, sh + 3], [bx - 9, sh + 9]]), C.brown); 
  return F.frame(cx, gy);
}

// ================================================= the many-mouthed ===
// The Many-Mouthed: a heap of singers grown into one another. Lobes of flesh, a mouth in each, arms that still conduct.
function manymouthed(t = 0, atk = -1) {
  const F = new Fig(W, H), cx = CX, gy = GY, w = atk === 0 || atk === 1, k = atk === 2, m = atk < 0, s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2)), sq = PV(w, k, -5, 5, s * 1.4), M = C.skin, o = (p) => (PV(w, k, 0.45, 1.7, 1 + 0.35 * sin(t * PI / 2 + p)));
  const top = gy - 66 + (PV(w, k, 6, -4, -s * 1.4));
  const lobe = (x, y, rx, ry, a = 0, sf = 0) => F.piece(ell([cx + x * (1 + (PV(w, k, 0.05, 0, 0))), y], rx, ry, a), M, { bev: Math.min(rx, ry) * 0.72, shift: sf });
  const limb = (x, y, h, r, sf, side) => { const S = [cx + x, y]; arm(F, S, [cx + h[0], h[1]], { sleeve: M, fore: M, r, len: null, hand: M, kind: 'claw', hk: 1.4, side, shift: sf, nail: 'bone1' }); };
  limb(24, top + 28, PV(w, k, [44, top + 10], [54, top + 22], [45, top + 26 + s * 3]), [4, 3.4, 2.4], 1, -1); limb(-24, top + 26, PV(w, k, [-42, top + 8], [-48, top + 14], [-43, top + 30 - s * 3]), [4, 3.4, 2.4], 1, 1); limb(4, top + 6, PV(w, k, [14, top - 20], [22, top - 14], [15 + s * 2, top - 15]), [3.6, 3, 2.2], 1, 1);
  lobe(19, top + 27, 19, 17, 0.2, 1); lobe(-20, top + 25, 18, 17, -0.2); lobe(2, top + 17, 22, 18);
  lobe(27, top + 46, 16, 16, 0, 1); lobe(-28, top + 47, 17, 16); lobe(1, top + 42, 25, 21);
  F.piece(poly([[cx - 47, gy], [cx - 44, gy - 9], [cx - 30, gy - 15], [cx - 14, gy - 12], [cx + 2, gy - 17], [cx + 18, gy - 12], [cx + 34, gy - 15], [cx + 45, gy - 7], [cx + 47, gy]], { smooth: true }), M, { bev: 6 });
  for (const x of [-37, -20, 12, 30]) F.fold([[cx + x, gy - 12], [cx + x + 3, gy - 6], [cx + x + 1, gy - 2]], 1);
  // heads that never came all the way out
  const head = (x, y, e, sf = 0) => { face(F, 'ghoulS', cx + x - 6, y - 7, sf ? C.skinD : M, { eye: e ? 'gold0' : 'ink1', glow: e ? 'ember2' : 'ink1', shape: ['far', 'slits', 'ex'][Math.abs(Math.round(x)) % 3], open: k ? 3 : PV(w, k, 0, 1, 1) }); };
  head(-6, top + 2, true); head(12, top + 6, false, 1); head(-23, top + 13, false);
  // Round 196: its mouths are upright splits in the flesh, pulled shut with wire, a thread of light deep in each (rows of
  // wide red mouths and pale boils read as grinning faces and eyeballs)
  const split = (x, y, h, r, a, wires, lit = true) => { const P = (u, v) => [cx + x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v], q = r * 0.62 + 0.4;
    F.piece(poly([P(0.6, -h - 2.4), P(r + 1.6, -h * 0.35), P(r + 1, h * 0.4), P(-0.4, h + 2.6), P(-r - 1.4, h * 0.3), P(-r - 1.2, -h * 0.45)]), C.crimsonD || C.crimson, { bev: 1.4 });
    F.piece(poly([P(0.4, -h), P(q, -h * 0.4), P(q * 0.7, h * 0.45), P(-0.3, h), P(-q, h * 0.2), P(-q * 0.8, -h * 0.5)]), C.inkD, { flat: true, cast: 0 });
    if (lit) F.line([P(0.2, -h * 0.55), P(-q * 0.2, 0), P(0.1, h * 0.6)], k ? 'gold0' : 'ember3');
    for (const v of wires) F.line([P(-r - 2.4, h * v - 0.8), P(r + 2.4, h * v + 0.8)], 'iron3'); };
  split(3, top + 38, 12, 3.4 * o(0), 0.12, [-0.5, 0.1]); split(-27, top + 41, 8, 2.6 * o(1.4), 0.5, [0.2]); split(28, top + 42, 9, 2.6 * o(2.4), -0.42, [-0.4, 0.4]); split(-13, top + 30, 6, 1.8 * o(3), -0.3, [0]); split(18, top + 24, 6.4, 2 * o(4), 0.35, [-0.2], false); split(-35, top + 30, 4.6, 1.5 * o(5), 0.7, []); split(15, top + 52, 4.4, 1.4 * o(0.8), 1.1, [0], false);
  for (const [x, y] of [[-4, 24], [36, 53], [-39, 50], [-6, 54]]) { F.piece(chain([[cx + x, top + y, 1.5], [cx + x + 2.4, top + y - 6, 1.2]]), C.iron, { cast: 1 }); F.piece(ell([cx + x + 2.6, top + y - 6.6], 2.2, 1.4), C.ironD, { cast: 0 }); F.dot(cx + x, top + y + 2, 'crimson5'); F.dot(cx + x, top + y + 3, 'crimson6'); } // nails that hold it together
  for (const [x, y, x2, y2] of [[-9, 47, 6, 50], [20, 56, 29, 53], [-31, 56, -22, 58]]) { F.line([[cx + x, top + y], [cx + x2, top + y2]], 'skin6'); for (let i = 0; i < 4; i++) { const u = i / 3.4 + 0.08, p = [cx + x + (x2 - x) * u, top + y + (y2 - y) * u]; F.line([[p[0], p[1] - 1.6], [p[0], p[1] + 1.8]], 'ink3'); } }
  for (const [x, y] of [[-34, 38], [36, 40], [9, 28], [-7, 55]]) { F.dot(cx + x, top + y, 'rose3'); F.dot(cx + x + 1, top + y + 1, 'skin6'); }
  limb(-15, gy - 13, PV(w, k, [-32, gy - 22], [-36, gy - 5], [-34 + s * 2, gy - 4]), [4.4, 3.6, 2.5], 0, 1); limb(29, gy - 14, PV(w, k, [46, gy - 21], [52, gy - 8], [48 + s * 2, gy - 4]), [4.4, 3.6, 2.5], 0, -1);
  F.piece(chain([[cx - 13, top - 3, 1.6], [cx - 6, top - 6.4, 1.6], [cx + 1, top - 4, 1.6]]), C.white); 
  return F.frame(cx, gy);
}

// =================================================== grave leviathan ===
// The Grave Leviathan: a burrower in ringed plates, bone spurs down its back, a jaw that opens four ways, headstones and
// soil thrown up where it broke the ground.
function leviathan(t = 0, atk = -1) {
  const F = new Fig(W, H), cx = CX, gy = GY, w = atk === 0 || atk === 1, k = atk === 2, m = atk < 0, s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2));
  const soil = (x, y, r, M = C.brownD) => F.piece(poly([[x - r, y], [x - r * 0.6, y - r * 0.6], [x + r * 0.2, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.8, y + r * 0.3], [x - r * 0.7, y + r * 0.35]]), M, { cast: 0 });
  const mound = (x, w1, h1, M) => F.piece(poly([[x - w1, gy], [x - w1 * 0.8, gy - h1 * 0.5], [x - w1 * 0.4, gy - h1], [x + w1 * 0.1, gy - h1 * 0.8], [x + w1 * 0.55, gy - h1], [x + w1 * 0.9, gy - h1 * 0.4], [x + w1, gy]], { smooth: true }), M, { bev: 4 });
  mound(cx - 24, 21, 11, C.brown); for (const [x, y, a] of [[-39, 8, -0.3], [-10, 9, 0.25]]) { const q = [cx + x, gy - y]; F.piece(rotS(poly([[q[0] - 4.6, q[1] + 9], [q[0] - 4.6, q[1] - 4], [q[0], q[1] - 7], [q[0] + 4.6, q[1] - 4], [q[0] + 4.6, q[1] + 9]]), q, a), C.rockD); F.line([[q[0], q[1] - 4], [q[0], q[1] + 1]], 'stone8'); F.line([[q[0] - 2, q[1] - 2], [q[0] + 2, q[1] - 2]], 'stone8'); }
  // the arch of the body
  const H0 = PV(w, k, [cx + 8, gy - 52], [cx + 46, gy - 30], [cx + 32 + s, gy - 31 - c * 2]), mid = PV(w, k, [cx - 16, gy - 40], [cx + 4, gy - 48], [cx - 1, gy - 41 - s * 2]), base = [cx - 25, gy - 4], N = 13, pt = (u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u, M2 = [mid[0] * 2 - (base[0] + H0[0]) / 2, mid[1] * 2 - (base[1] + H0[1]) / 2]; return [a * base[0] + b * M2[0] + d * H0[0], a * base[1] + b * M2[1] + d * H0[1]]; };
  for (let i = 0; i < N; i++) { const u = i / (N - 1), p = pt(u), q = pt(Math.min(1, u + 0.05)), r0 = pt(Math.max(0, u - 0.05)), a = Math.atan2(q[1] - r0[1], q[0] - r0[0]), r = 10.6 + sin(u * PI) * 2.4, nx = sin(a), ny = -cos(a); 
    if (i % 2 === 0 && i > 0) F.piece(poly([[p[0] + nx * (r - 3) - cos(a) * 3, p[1] + ny * (r - 3) - sin(a) * 3], [p[0] + nx * (r + 9) - cos(a) * 5, p[1] + ny * (r + 9) - sin(a) * 5], [p[0] + nx * (r - 3) + cos(a) * 3, p[1] + ny * (r - 3) + sin(a) * 3]]), C.bone);
    const id = F.piece(ell(p, 5.6, r, a), C.rot, { bev: 5 }); F.piece(both(ell(p, 5.6, r, a), ell([p[0] - nx * r * 0.72, p[1] - ny * r * 0.72], 8, r * 0.52, a)), C.sand, { on: id, line: false, bev: 5 }); if (i % 3 === 1) { F.dot(p[0] + nx * 3, p[1] + ny * 3, 'rot5', id); F.dot(p[0] + nx * 5 + 1, p[1] + ny * 5, 'rot5', id); } }
  // the head: a plated brow and four torn flaps round a dark throat, old hooks still through them (round 197: no jaws, no teeth)
  const ha = PV(w, k, -0.9, 0.25, 0.32), op = PV(w, k, 0.65, 1, 0.42 + 0.1 * s), U = (x, y) => [H0[0] + x * cos(ha) - y * sin(ha), H0[1] + x * sin(ha) + y * cos(ha)], jaw = (a, l, r, sf) => { const b = U(5, a * 9), q = U(5 + l * 0.6, a * (9 + op * 11)), e = U(5 + l, a * (4 + op * 13)); const g = a < 0 ? -1 : 1, e2 = U(8 + l, a * (12 + op * 14)); F.piece(poly([U(2, a * 9 - g * r), U(5 + l * 0.6, a * (9 + op * 11) + g * r), U(5 + l, a * (12 + op * 14) + g * 2), e2, U(4 + l, a * (6 + op * 13)), U(7 + l * 0.8, a * (3 + op * 10)), U(3 + l * 0.5, a * (3 + op * 8)), U(2, a * 5)]), C.rot, { shift: sf, bev: 3 }); F.line([U(6, a * (7 + op * 3)), U(5 + l * 0.6, a * (7 + op * 10)), U(4 + l, a * (9 + op * 13))], sf ? 'crimson6' : 'crimson5'); if (Math.abs(a) === 1) { const p = U(4 + l * 0.7, a * (8 + op * 11)); F.piece(chain([[...p, 1.3], [p[0] + 3, p[1] + 4, 1.2], [p[0] + 1, p[1] + 7.4, 1], [p[0] - 2, p[1] + 5.6, 0.6]]), C.iron, { cast: 0 }); } };
  jaw(-0.55, 17, 3.6, 1); jaw(0.55, 17, 3.6, 1);
  { const c0 = U(7, 0); F.piece(ell(c0, 9 + op * 2, 11.4 + op * 2, ha), C.gore); F.piece(ell(U(9, 0), 6 + op * 2, 8.4 + op * 2, ha), mat('ink', 1, 0, 0, 0, 0), { flat: true }); eyes(F, U(9, 0)[0], U(9, 0)[1], { eye: 'ember0', glow: 'ember2', shape: 'spider', big: k || w, flare: k }); }
  F.piece(poly([U(-9, 9), U(-10, -6), U(-4, -13), U(6, -13), U(10, -9), U(4, -5), U(2, 3), U(4, 11), U(-3, 13)], { smooth: true }), C.rot, { bev: 6 }); for (const [x, y] of [[-6, -12], [0, -14]]) F.piece(poly([U(x - 2, y + 3), U(x - 6, y - 6), U(x + 2, y + 2)]), C.bone);
  jaw(-1, 20, 4.4, 0); jaw(1, 20, 4.4, 0);
  if (k) for (const [x, y] of [[26, 9], [32, 3], [30, 13]]) { const p = U(x, y); F.dot(p[0], p[1], 'rot0'); F.dot(p[0] + 1, p[1], 'rot1'); }
  mound(cx - 26, 23, 8, C.brown); for (const [x, y, r, q] of [[-45, 3, 3.4, 0], [-31, 6, 4, 1], [-18, 4, 3.6, 0], [-5, 3, 3, 1], [-50, 12, 2, 1], [-2, 14, 2, 0], [-37, 16, 2.2, 0]]) soil(cx + x, gy - y - (y > 8 ? Math.abs(s) * 2 : 0), r, q ? C.brown : C.brownD); boneL(F, [cx - 36, gy - 2], [cx - 28, gy - 4], 1.6, C.bone); sks(F, cx - 12, gy - 4);
  return F.frame(cx - 4, gy);
}

// =================================================== collection imp ===
// A crimson imp in a gilt collar, bent under a sack of coin, holding out the plate.
function imp(t = 0) {
  const F = new Fig(44, 44), cx = 22, gy = 38, G = gait(t, -1, 3.4, 2, 3), s = G.s, y = G.B, bx = cx + 1, sh = gy - 15 + y, hip = gy - 8 + y, M = C.crimson;
  F.piece(chain([[cx - 3, hip, 1.3], [cx - 9, hip + 3 + s, 1.1], [cx - 13, hip - 1 + s, 0.9]]), M); F.piece(poly([[cx - 12, hip + 0.4 + s], [cx - 17, hip - 3 + s], [cx - 12, hip - 4 + s]]), M);
  arm(F, [bx + 4, sh + 2], [bx + 11, sh + 3], { sleeve: M, fore: M, r: [1.8, 1.5, 1.2], shift: 1, side: 1 }); F.piece(ell([bx + 13, sh + 2], 4, 1.8), C.gold); F.dot(bx + 12, sh + 0.6, 'gold0'); F.dot(bx + 14, sh + 0.6, 'gold0');
  leg(F, [cx + 2, hip], [cx + 2 + G.f.x, gy - 2 - G.f.up], { thigh: M, shin: M, r: [2, 1.6, 1.2], shift: 1, toe: 3.4 }); leg(F, [cx - 2, hip], [cx - 2 + G.b.x, gy - 2 - G.b.up], { thigh: M, shin: M, r: [2, 1.6, 1.2], toe: 3.4 });
  F.piece(poly([[bx - 14, sh + 3], [bx - 13, sh - 6], [bx - 7, sh - 9], [bx - 2, sh - 6], [bx - 1, sh + 2], [bx - 6, sh + 7], [bx - 12, sh + 7]], { smooth: true }), C.sack, { bev: 4 }); F.piece(chain([[bx - 6, sh - 8, 1], [bx - 2, sh - 5, 1]]), C.rope); F.piece(ell([bx - 9, sh + 0], 2.2), C.gold); F.dot(bx - 9.4, sh - 0.4, 'gold6');
  F.piece(poly([[bx - 4, sh], [bx + 4, sh - 1], [bx + 5, sh + 4], [cx + 3, hip], [cx - 4, hip], [bx - 5, sh + 4]], { smooth: true }), M); F.piece(chain([[bx - 3.4, sh - 0.4, 1.3], [bx + 4.4, sh - 0.4, 1.3]]), C.gold);
  const hx = bx + 3, hy = sh - 6; for (const [a, b, c, d] of [[-3, -3, -5, -9], [3, -4, 6, -9]]) F.piece(chain([[hx + a, hy + b, 1.4], [hx + c, hy + d, 0.6]]), C.bone); F.piece(poly([[hx - 5, hy + 1], [hx - 10, hy - 2], [hx - 4, hy - 3]]), M); face(F, 'imp', hx - 5, hy - 5, M, { eye: 'gold0', shape: 'slash' });
  arm(F, [bx - 3, sh + 1.6], [bx - 3, sh - 5], { sleeve: M, fore: M, r: [2, 1.6, 1.2], hand: M, side: 1 });
  return F.frame(cx, gy);
}

const SETS = { colossus, titan, inquisitor, seraph, effigy, abbess, golem, thrice, manymouthed, leviathan };
const mon_elite = {};
for (const [id, fn] of Object.entries(SETS)) { const r = reactions(() => fn(0), 0.8); mon_elite[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_elite[`${id}_attack`] = () => blow(fn); mon_elite[`${id}_hit`] = r.hit; mon_elite[`${id}_die`] = r.die; }
export default { mon_elite, loot: { imp: () => [0, 1, 2, 3].map((t) => imp(t)) } };
