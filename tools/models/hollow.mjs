// Round 186: Stratum IV, the Hollow Below: the Wound sent the same child down again and again, and what is left of those
// Saints walks here. The Husk and the Lost Saint stand on the Saint's own body (HEROES in hero.mjs); the Hollow Saint
// (the part of the Saint that stayed below) is a Warden's height, drawn on its own since round 193.
//   mon_common: husk; mon_rare: lostSaint; mon_warden: hollowSaint. Facing right, ax/ay at the feet.
import { worn, bite, since, rent, wardenSheets } from './worn.mjs';
import { reactions, rear, blowPose, PV } from './base.mjs';
import { saintModel } from './hero.mjs';
import { chain, ell, poly, rect, ring, mat, C, robe, cape, hand, links, sag, stage, joint, leg, pleats, face, sin, cos, lerp } from './kit.mjs';

const body = (h, o) => saintModel({ hero: h, ...o });
// The Saint's walk (saint.mjs), on another body.
function walk(h, extra = {}) {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const t = i / 8, AMP = extra.amp ?? 6.5, H = extra.lift ?? 3.6;
    const lg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: H * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
    const b = lg(t + 0.5), f = lg(t);
    return body(h, { ph: i / 2, bob: (i % 4 < 2 ? 2 : 0) + (extra.bob || 0), legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -3, lean: extra.lean ?? 1, aim: extra.aim || 0, halo: extra.halo || 0 });
  });
}
// The Husk walks bent and slow; it claws down with the front hand.
const husk = (o) => body('husk', { lean: 2.4, bob: 2, aim: 4, halo: 4, ...o });
// The Lost Saint casts like the Saint (a gathered hand, then a thrust).
const caster = (h) => blowPose((o) => body(h, o), { lean: 0.5, cape: -1 }, { lean: -1, reach: -0.6, aim: 2, cape: -1, halo: -1 }, { lean: -1.6, reach: -0.3, aim: -5, legs: [-1, 1], halo: -2 }, { lean: 1.5, reach: 1, legs: [-3, 2], cape: -4, halo: 1 });

// ======================================================== the hollow saint ===
// The Saint's own outline, twice the height and hollowed out: ink cloth split by violet cracks, a halo snapped and hung
// upside down, the hood torn open on a skull with the Saint's eyes, a blade of its own dark in one hand.
const start = stage(210, 190, 180, 95), INK = mat('ink', 8, 7, 5, 3), INKD = mat('ink', 7, 5, 3, 1), VT = mat('violet', 0, 1, 3, 5);
function hollowSaint(t = 0, atk = -1) {
  const P1 = worn(1), P2 = worn(2);
  const { F, G, X, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 8, 3, 13, 48, 36);
  const crack = (pts, id) => { F.line(pts, P1 ? 'violet0' : 'violet1', id); F.line(pts.map(([x, y]) => [x + 1, y]), P1 ? 'violet1' : 'violet3', id); if (P2) F.line(pts.map(([x, y]) => [x + 2, y]), 'violet3', id); };
  cape(F, [bx - 6, sh - 3], P2 ? 58 : 76, 15, t, INKD, { q: PV(w, k, 0.5, 0.8, 0.5), hem: VT, teeth: P2 ? 5 : 7, rag: P2 ? 20 : P1 ? 15 : 9 });
  const h2 = PV(w, k, [bx - 26, sh - 6], [bx - 25, sh + 22], [bx - 21 - s * 1.4, sh + 32]);
  { const S = [bx - 13, sh + 5], e = joint(S, h2, 18, 18, PV(w, k, -1, 1, 1)); F.piece(chain([[...lerp(e, h2, 0.1), 4], [...h2, 3]]), C.boneD, { shift: 1 }); F.piece(chain([[...S, 6], [...e, 5.4]]), INK, { shift: 1 }); F.piece(poly([[e[0] - 5, e[1] - 4], [e[0] + 5, e[1] - 3], [e[0] + 6, e[1] + 8], [e[0] + 2, e[1] + 5], [e[0] - 1, e[1] + 11], [e[0] - 4, e[1] + 6], [e[0] - 7, e[1] + 9]]), INK, { shift: 1 }); hand(F, h2, C.boneD, 'claw', PV(w, k, -2, 1.8, 1.8), { k: 2, shift: 1 }); }
  // coat tails and legs
  robe(F, cx - 2, hip - 10, hip + 32, 12, 21, INKD, { n: 8, jag: 11, sway: -s * 2 - X * 0.5 });
  for (const [hx, d, sf] of [[-5, G.b, 1], [6, G.f, 0]]) leg(F, [cx + hx, hip], [cx + hx + d.x, gy - 4 - d.up], { thigh: INKD, shin: INKD, boot: C.inkD, cuff: VT, r: [6.6, 5.2, 4], len: [22, 22], shift: sf, toe: 10, top: 0.1 });
  const pan = (x0, x1, dy, sf) => { const id = F.piece(poly([[cx + x0, hip - 12], [cx + x1, hip - 12], [cx + x1 * 1.75 - s, hip + 22 + dy], [cx + x1 * 1.3 - s, hip + 17 + dy], [cx + (x0 + x1) * 0.85 - s, hip + 27 + dy], [cx + x0 * 1.4 - s, hip + 19 + dy], [cx + x0 * 1.75 - s, hip + 25 + dy]]), INK, { shift: sf, tex: pleats(cx + (x0 + x1) * 0.65, hip - 12, hip + 27, Math.abs(x1 - x0) / 2, Math.abs(x1 - x0) * 0.9, 4, 0.2) }); return id; };
  const L0 = pan(5, 12, 0, 1); const L = pan(-12, 1, 2, 0); if (P1) { crack([[cx - 4, hip - 4], [cx - 1, hip + 4], [cx - 5, hip + 11], [cx - 2, hip + 20]], L); crack([[cx + 10, hip - 2], [cx + 13, hip + 6], [cx + 10, hip + 13], [cx + 14, hip + 20]], L0); } if (P2) rent(F, L, cx - 9 - s * 0.4, hip - 3, 25, 3.6, 1.75, { lip: INK, M: C.spirit }); crack([[cx - 8, hip - 6], [cx - 12, hip + 2], [cx - 9, hip + 8], [cx - 14, hip + 17]], L);
  // chest: open on dark ribs with violet light behind them
  const B = F.piece(poly([[bx - 16, sh + 6], [bx - 9, sh - 4], [bx + 10, sh - 4], [bx + 16, sh + 6], [bx + 13, sh + 18], [cx + 11, hip - 8], [cx - 11, hip - 8], [bx - 14, sh + 18]], { r: 1 }), INK, { bev: 7 }); F.piece(ell([bx + 3, sh + 13], 6.6, 9), C.spirit, { cast: 0 }); for (const y of [6, 10, 14, 18]) F.piece(chain([[bx - 3, sh + y + 1, 1.2], [bx + 3, sh + y - 0.6, 1.3], [bx + 9, sh + y + 1, 1.1]]), C.boneD, { cast: 0 }); crack([[bx - 7, sh + 4], [bx - 10, sh + 11], [bx - 7, sh + 17], [bx - 11, sh + 24]], B); if (P1) { crack([[bx + 13, sh + 3], [bx + 10, sh + 11], [bx + 13, sh + 19], [bx + 8, sh + 26]], B); crack([[bx - 3, sh + 21], [bx + 1, sh + 26], [bx - 2, sh + 31]], B); }
  // tabard, torn, the Saint's cross turned over
  const T = F.piece(poly(P2 ? [[cx - 5, hip - 10], [cx + 9, hip - 10], [cx + 8 - s, hip + 3], [cx + 5 - s, hip - 1], [cx + 3 - s * 2, hip + 14], [cx - 1 - s * 2, hip + 5], [cx - 4 - s * 2, hip + 10]] : [[cx - 5, hip - 10], [cx + 9, hip - 10], [cx + 11 - s * 2, hip + 22 - P1 * 9], [cx + 6 - s * 2, hip + 17 - P1 * 6], [cx + 2 - s * 2, hip + 30], [cx - 2 - s * 2, hip + 20 - P1 * 6], [cx - 6 - s * 2, hip + 25]]), C.stoneD, { bev: 3 }); F.stamp(cx - 1 - s, hip + 1, ['..vv..', '..vv..', '..vv..', '..vv..', 'vvvvvv', 'vvvvvv', '..vv..', '..vv..'], { v: 'violet2' }, { on: T });
  F.piece(chain([[cx - 13, hip - 10, 2.4], [cx, hip - 8, 2.6], [cx + 13, hip - 10, 2.4]]), C.leatherD); F.piece(rect(cx - 1, hip - 13, 7, 7), VT); F.piece(rect(cx + 1, hip - 11, 3, 3), INKD, { cast: 0 }); links(F, sag([cx - 12, hip - 8], [cx + 9, hip - 8], 9, 9), C.ironD, 1.8);
  // mantle in tatters
  const N = F.piece(poly(P2 ? [[bx - 19, sh + 4], [bx - 17, sh - 3], [bx - 9, sh - 9], [bx + 10, sh - 9], [bx + 16, sh - 4], [bx + 11, sh - 3], [bx + 9, sh + 4], [bx + 4, sh - 2], [bx - 1, sh + 2], [bx - 6, sh - 1], [bx - 10, sh + 6], [bx - 14, sh]] : [[bx - 21, sh + 13 - P1 * 5], [bx - 19, sh - 1], [bx - 9, sh - 9], [bx + 10, sh - 9], [bx + 19, sh - 1], [bx + 20, sh + 10 - P1 * 7], [bx + 14, sh + 5 - P1 * 3], [bx + 11, sh + 12], [bx + 5, sh + 4], [bx - 1, sh + 8], [bx - 6, sh + 4], [bx - 10, sh + 14], [bx - 15, sh + 6]]), INK, { bev: 6 }); F.fold([[bx - 9, sh - 6], [bx - 14, sh + 5]], 1, N); crack([[bx + 9, sh - 5], [bx + 13, sh + 1], [bx + 11, sh + 6]], N);
  // the head
  const hx = bx + 4 + (PV(w, k, -2, 3, 0)), hy = sh - 17 + (PV(w, k, 0, 3, 0));
  { const c = [hx - 2, hy - 27 + s * 0.6], nh = F.n; F.piece(ring(c, 15, 6, 3.4, -0.16), VT, { bev: 3 }); if (P1) bite(F, P2 ? [[c[0] - 24, c[1] - 2], [c[0] - 10, c[1] - 2], [c[0] - 8, c[1] + 2], [c[0] - 2, c[1]], [c[0] - 1, c[1] + 12], [c[0] - 24, c[1] + 14]] : [[c[0] - 9, c[1] + 1], [c[0] - 3, c[1]], [c[0] - 2, c[1] + 11], [c[0] - 8, c[1] + 12]], since(F, nh)); F.piece(poly([[c[0] + 5, c[1] - 9], [c[0] + 12, c[1] - 7], [c[0] + 8, c[1] + 1]]), INKD, { cast: 0, line: false }); for (const [p, q] of [[16, -10], [11, -13], [19, -3]]) F.piece(poly([[c[0] + p - 1.6, c[1] + q], [c[0] + p, c[1] + q - 3], [c[0] + p + 2, c[1] + q + 1]]), VT, { cast: 0 }); for (const [p, q] of P2 ? [[-19, 3], [-13, 8], [-22, -6], [-6, 11], [-16, -9]] : P1 ? [[-6, 9], [-13, 8]] : []) F.piece(poly([[c[0] + p - 2, c[1] + q], [c[0] + p, c[1] + q - 3], [c[0] + p + 2.4, c[1] + q + 1], [c[0] + p, c[1] + q + 3]]), VT, { cast: 0 }); for (const d of P2 ? [5] : P1 ? [2, 7] : [-9, -2, 5]) F.piece(poly([[c[0] + d - 1.4, c[1] + 5], [c[0] + d, c[1] + 11], [c[0] + d + 1.4, c[1] + 5]]), VT, { cast: 0 }); }
  const H = F.piece(poly([[hx - 23, hy - 14], [hx - 11, hy - 17], [hx + 2, hy - 18], [hx + 12, hy - 11], [hx + 16, hy], [hx + 14, hy + 10], [hx + 7, hy + 17], [hx - 4, hy + 18], [hx - 13, hy + 14], [hx - 16, hy + 4], [hx - 15, hy - 5]], { r: 1.4 }), INK, { bev: 8 }); F.fold([[hx - 7, hy - 14], [hx - 11, hy - 1], [hx - 9, hy + 13]], 1, H); F.fold([[hx - 20, hy - 12], [hx - 11, hy - 8]], 1, H); crack([[hx - 3, hy - 17], [hx - 6, hy - 11], [hx - 3, hy - 7]], H); if (P1) crack([[hx - 13, hy - 9], [hx - 9, hy - 3], [hx - 13, hy + 4], [hx - 10, hy + 12]], H); if (P2) { crack([[hx + 8, hy - 13], [hx + 11, hy - 8], [hx + 14, hy - 3]], H); bite(F, [[hx - 26, hy - 20], [hx - 26, hy - 8], [hx - 19, hy - 9], [hx - 17, hy - 13], [hx - 14, hy - 11], [hx - 13, hy - 20]], H); }
  F.piece(poly([[hx - 8, hy + 11], [hx - 9, hy - 3], [hx - 3, hy - 12], [hx + 7, hy - 12], [hx + 14, hy - 5], [hx + 14, hy + 6], [hx + 8, hy + 15], [hx - 2, hy + 16]], { r: 1 }), VT, { dull: true }); F.piece(poly([[hx - 6, hy + 11], [hx - 7, hy - 3], [hx - 2, hy - 10], [hx + 7, hy - 10], [hx + 12, hy - 4], [hx + 12, hy + 6], [hx + 7, hy + 13], [hx - 1, hy + 14]], { r: 1 }), INKD, { flat: true, line: false, shift: 1 });
  face(F, 'skull', hx - 5, hy - 9, mat('stone', 0, 1, 3, 5, 7), { eye: 'violet0', glow: 'violet1', shape: 'seam', shade: 7, open: PV(w, k, 2, 4, 0) });
  // the front arm: a blade of the same dark, held as the Saint holds the light
  const h1 = PV(w, k, [bx + 18, sh - 20], [bx + 42, sh + 12], [bx + 29, sh + 14 + s]), a = PV(w, k, -1.9, 0.35, -0.75), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  F.piece(poly([P(4, -3), P(18, -5), P(30, -3), P(46, 0), P(32, 2), P(28, 5), P(22, 3), P(16, 6), P(4, 3)]), INK, { bev: 4 }); if (P2) for (const [l, q] of [[12, -8], [22, 8], [31, -7]]) F.piece(poly([P(l - 4, q * 0.5), P(l + 2, q), P(l + 4, q * 0.4)]), VT, { cast: 0 }); F.line([P(6, 0), P(18, -1), P(30, 0), P(42, 0)], 'violet0'); F.line([P(6, 1), P(18, 0), P(30, 1), P(38, 1)], 'violet2'); F.piece(chain([[...P(3, -6), 1.6], [...P(4, 0), 2], [...P(3, 6), 1.6]]), VT); F.piece(chain([[...P(-7), 1.7], [...P(2), 1.7]]), C.leatherD);
  { const S = [bx + 14, sh + 5], e = joint(S, h1, 18, 18, 1); F.piece(chain([[...lerp(e, h1, 0.05), 4.4], [...h1, 3.2]]), C.boneD); F.piece(chain([[...lerp(e, h1, 0.3), 4.6], [...lerp(e, h1, 0.8), 3.8]]), C.leatherD); F.piece(chain([[...S, 6.6], [...e, 5.8]]), INK); F.piece(poly([[e[0] - 6, e[1] - 4], [e[0] + 6, e[1] - 4], [e[0] + 7, e[1] + 7], [e[0] + 3, e[1] + 4], [e[0], e[1] + 11], [e[0] - 4, e[1] + 5], [e[0] - 8, e[1] + 9]]), INK); hand(F, h1, C.bone, 'fist', a, { k: 1.9 }); }
  if (w || k) for (const [p, q] of [[20, -8], [33, 7], [40, -6], [12, 9]]) { const u = P(p, q); F.dot(u[0], u[1], 'violet0'); F.dot(u[0] + 1, u[1], 'violet2'); }
  return F.frame(cx, gy);
}

const r1 = reactions(() => husk({}), 0), r2 = reactions(() => body('lostSaint', {}), 0.2);
export default {
  mon_common: { husk_walk: () => walk('husk', { amp: 4.5, lift: 2.2, lean: 2.4, aim: 4, halo: 4 }), husk_attack: () => { const w = { lean: 2.4, bob: 2, aim: -6, halo: 4, reach: -0.4 }, f = blowPose(husk, { lean: 2.4, bob: 2, aim: 4, halo: 4 }, w, w, { bob: 2, halo: 4, aim: 8, reach: 1, lean: 3.4, legs: [-3, 3] }); f[3] = rear(() => husk(w)); return f; }, husk_hit: r1.hit, husk_die: r1.die },
  mon_rare: { lostSaint_walk: () => walk('lostSaint', { lean: 0.5 }), lostSaint_attack: () => caster('lostSaint'), lostSaint_hit: r2.hit, lostSaint_die: r2.die },
  ...wardenSheets({ hollowSaint }),
};
