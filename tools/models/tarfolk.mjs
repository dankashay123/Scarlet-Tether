// Round 218: what walks in Tarmouth (region `port`): the Dredger, its elite (sheet `mon_wilds`: `dredger_*`, its end in
// five frames), the heap of nets it hides in (sheet `arrive`: `netheap`, four frames) and the anchor it throws (`wanchor`).
import { Fig, chain, ell, poly, ring, mat, bands, C, leg, arm, hand, links, sag, stage, eyes, torso, lerp, sin, cos, PI } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';

const W = 200, H = 176, GY = 164, CX = 84, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 0, 0, 0), FL = { flat: true, cast: 0, line: false };
const hh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const TAR = mat('shroud', 3, 4, 6, 7, 8), TARD = mat('shroud', 5, 6, 7, 8, 8), CAN = mat('pot', 4, 5, 6, 7, 8), PALE = mat('cloth', 2, 3, 5, 6, 8), PALED = mat('cloth', 4, 5, 6, 7, 8), CORD = mat('sand', 3, 4, 6, 7, 8), CORDD = mat('sand', 5, 6, 7, 8, 8), BELL = mat('gold', 5, 6, 7, 8, 8), LEAD = mat('iron', 4, 5, 6, 7, 8);
const mesh = (x, y) => ((Math.floor(x + y) % 6 === 0 || Math.floor(x - y + 600) % 6 === 0) ? -2 : 1);
// An anchor by its ring at p, the shank running along a.
export function anchor(F, p, a, k = 1, M = LEAD) {
  const P = (l, q = 0) => [p[0] + (cos(a) * l - sin(a) * q) * k, p[1] + (sin(a) * l + cos(a) * q) * k];
  F.piece(ring(p, 4 * k, 4 * k, 1.5), C.ironD); F.piece(chain([[...P(4), 1.9 * k], [...P(36), 2.7 * k]]), M); F.piece(chain([[...P(9, -12), 1.6 * k], [...P(9, 0), 2.3 * k], [...P(9, 12), 1.6 * k]]), C.woodD, { tex: bands(6, 0.2) });
  const A = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; A.push([...P(37 - u * u * 13, u * 19), (2.9 - Math.abs(u) * 1.1) * k]); } F.piece(chain(A), M); for (const d of [-1, 1]) F.piece(poly([P(17, d * 20.5), P(26, d * 13), P(29, d * 21)]), M, { bev: 1.4 });
}
// The net it drags: cord over a heap of what it brought up, and the hands that came through the mesh.
function haul(F, x, y, r, s, open = 0) {
  F.piece(ell([x, y + 1], r + 5, 4.4), mat('ink', 3, 2, 2, 1), FL);
  for (const [dx, a, l, q] of [[-0.5, -2.2, 13, 1], [0.35, -1.0, 12, 1]]) { const b = [x + dx * r, y - r * 0.72], e = [b[0] + cos(a + s * 0.1) * l, b[1] + sin(a + s * 0.1) * l]; F.piece(chain([[...b, 2.6], [...e, 2]]), PALED); hand(F, e, PALED, 'open', a, { k: 1.4 }); void q; }
  const id = F.piece(poly([[x - r, y - 1], [x - r * 1.04, y - r * 0.5], [x - r * 0.6, y - r * 0.98], [x + r * 0.1, y - r * 1.12], [x + r * 0.72, y - r * 0.8], [x + r * 1.1, y - r * 0.28], [x + r * 0.96, y + 1], [x, y + 3]], { smooth: true }), PALED, { bev: 9, tex: (X, Y) => (Math.floor(X * 0.35 + Y * 0.2) % 3 === 0 ? 1 : 0) });
  for (const [u, v] of [[-0.5, 0.35], [0.1, 0.62], [0.5, 0.3], [-0.1, 0.2]]) F.fold([[x + u * r - 5, y - v * r + 3], [x + u * r, y - v * r - 2], [x + u * r + 6, y - v * r + 2]], 1, id);
  for (let i = -5; i <= 6; i++) { const p = [], q = []; for (let j = 0; j <= 6; j++) { const v = j / 6, h = Math.sqrt(Math.max(0, 1 - ((i * 0.18 + v * 0.5 - 0.25)) ** 2)); p.push([x + (i * 0.18 + v * 0.5 - 0.25) * r, y + 1 - v * r * 1.08 * h]); q.push([x + (i * 0.18 - v * 0.5 + 0.25) * r, y + 1 - v * r * 1.08 * h]); } F.line(p, i % 2 ? 'sand5' : 'sand6', id); F.line(q, 'sand6', id); }
  for (const [u, v, a, l] of [[-0.86, 0.3, 2.9, 9], [-0.2, 0.96, -1.8, 10], [0.62, 0.55, -0.5, 8]]) { const b = [x + u * r, y - v * r], e = [b[0] + cos(a) * l, b[1] + sin(a) * l + s]; F.piece(chain([[...b, 2.3], [...e, 1.9]]), PALE); hand(F, e, PALE, open ? 'open' : 'claw', a, { k: 1.45 }); }
  for (const [u, v] of [[-0.98, 0.04], [-0.4, -0.06], [0.3, -0.06], [0.9, 0.02]]) F.piece(ell([x + u * r, y - v * r], 2.4), C.rust, { cast: 0 });
}
function dredger(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 6.5, 2.4, 11, 44, 40), B = bx + 2;
  // what it drags, on the end of a rope behind it
  const h2 = PV(w, k, [B - 19, sh + 25], [B - 26, sh + 17], [B - 23 - s, sh + 27]), nx = cx - 53 - (PV(w, k, 0, 3, 0)) - s * 1.4; haul(F, nx, gy - 1, 20, s, w || k); F.piece(chain(sag([nx + 13, gy - 18], h2, 2, 6).map((p) => [...p, 1.5])), CORD, { tex: bands(3, 0.6) });
  // legs: canvas over boots soled with lead
  const L = { thigh: TARD, shin: TARD, boot: LEAD, r: [7, 6.4, 5.4], toe: 10, cuff: C.leatherD };
  leg(F, [cx + 8, hip], [cx + 8 + G.f.x, gy - 4 - G.f.up], { ...L, shift: 1 });
  // far arm: the anchor over its shoulder, up over its head, then thrown
  const h1 = PV(w, k, [B + 13, sh - 23], [B + 41, sh + 9], [B + 21, sh + 8 + s * 0.6]); if (!k) anchor(F, PV(w, k, [h1[0] + 6, h1[1] + 11], [h1[0] + 5, h1[1] + 7], [h1[0] + 5, h1[1] + 7]), PV(w, k, -2.3, -1.98 + s * 0.02, -1.98 + s * 0.02), 1.16);
  arm(F, [B + 14, sh + 5], h1, { sleeve: TARD, fore: TARD, r: [6.6, 5.8, 4.4], len: [20, 20], shift: 1, side: PV(w, k, -1, 1, 1), hand: C.leatherD, kind: k ? 'open' : 'fist', hk: 2.2, cuff: C.leather });
  if (k) links(F, [[h1[0] + 3, h1[1]], [h1[0] + 14, h1[1] + 3], [h1[0] + 27, h1[1] + 10]], C.iron, 2.3);
  leg(F, [cx - 8, hip], [cx - 8 + G.b.x, gy - 3 - G.b.up], { ...L, thigh: TAR, shin: TAR, r: [7.6, 6.8, 5.8] });
  // the suit: one swollen skin of tarred canvas, sewn, patched, weighed down in front and behind
  const T = F.piece(poly([[B - 17, sh + 1], [B - 8, sh - 4], [B + 8, sh - 4], [B + 17, sh + 1], [B + 21, sh + 13], [cx + 20, hip - 12], [cx + 17, hip + 5], [cx + 2, hip + 9], [cx - 16, hip + 6], [cx - 20, hip - 11], [B - 21, sh + 14]], { smooth: true }), TAR, { bev: 10 });
  F.fold([[B - 13, sh + 8], [B - 6, sh + 20], [cx - 9, hip - 2]], 1, T); F.fold([[B + 14, sh + 8], [B + 10, sh + 21], [cx + 12, hip - 1]], 1, T); F.fold([[cx - 14, hip + 1], [cx, hip + 4], [cx + 13, hip]], 1, T);
  F.line([[B + 3, sh + 2], [B + 2, sh + 16], [cx + 3, hip + 5]], 'shroud8', T); for (let i = 0; i < 8; i++) { const p = lerp([B + 3, sh + 4], [cx + 3, hip + 3], i / 7); F.line([[p[0] - 2, p[1]], [p[0] + 2, p[1] - 1]], 'sand4', T); }
  F.piece(poly([[B - 14, sh + 25], [B - 5, sh + 24], [B - 4, sh + 33], [B - 13, sh + 34]]), CAN, { bev: 1, cast: 0 }); for (const [x, y] of [[-14, 25], [-9.5, 24], [-5, 24.4], [-4, 29], [-9, 34], [-13.6, 30]]) F.line([[B + x - 1, sh + y - 1], [B + x + 1, sh + y + 1]], 'sand3');
  // the weight on its chest, strapped on; a belt of cork and hooks
  F.piece(chain([[B - 15, sh + 2, 2.2], [B + 6, sh + 13, 2.2]]), C.leatherD); F.piece(chain([[B + 15, sh + 2, 2.2], [B + 6, sh + 13, 2.2]]), C.leatherD); F.piece(poly([[B - 1, sh + 10], [B + 13, sh + 10], [B + 14, sh + 19], [B + 6, sh + 24], [B - 2, sh + 19]]), LEAD, { bev: 3 }); for (const [x, y] of [[1, 13], [11, 13], [6, 20]]) F.dot(B + x, sh + y, 'iron2');
  F.piece(chain([[cx - 19, hip - 5, 2.6], [cx, hip, 2.8], [cx + 19, hip - 5, 2.6]]), C.leather, { tex: bands(7, 0.1) }); for (const [x, l] of [[-13, 8], [-6, 10], [12, 9]]) { const X = cx + x - s * 0.6, y = hip - 1; F.piece(chain([[X, y, 1.1], [X, y + l - 3, 1.2], [X + 2.6, y + l, 1.3], [X + 4.6, y + l - 3, 0.9]]), C.steel, { cast: 0 }); }
  // the helm: a ship's bell riveted to a collar; a grille over the mouth of it, and what light is left behind that
  const hx = B + 4 + (PV(w, k, -2, 5, 0)), hy = sh - 15 + (PV(w, k, 0, 3, 0)); F.piece(ell([B + 1, sh - 1], 16, 5.4), LEAD, { bev: 3 }); for (const x of [-11, -4, 4, 11]) F.dot(B + 1 + x, sh + 1 - Math.abs(x) * 0.16, 'iron1');
  const HB = F.piece(poly([[hx - 14, hy + 13], [hx - 12, hy + 7], [hx - 11, hy - 4], [hx - 8, hy - 12], [hx, hy - 15], [hx + 8, hy - 12], [hx + 11, hy - 4], [hx + 12, hy + 7], [hx + 14, hy + 13], [hx, hy + 16]], { smooth: true }), BELL, { bev: 8 }); F.piece(chain([[hx - 13, hy + 11, 1.9], [hx, hy + 14, 2.1], [hx + 13, hy + 11, 1.9]]), BELL, { shift: -1 }); F.piece(ring([hx - 1, hy - 17], 3.6, 3.4, 1.6), BELL);
  F.line([[hx - 6, hy - 11], [hx - 9, hy - 1], [hx - 7, hy + 8]], 'teal4', HB); F.line([[hx - 5, hy - 9], [hx - 8, hy + 1]], 'teal5', HB);
  const v = F.piece(poly([[hx - 2, hy - 7], [hx + 5, hy - 8.4], [hx + 10, hy - 3], [hx + 10, hy + 5], [hx + 5, hy + 9], [hx - 2, hy + 8], [hx - 4, hy + 1]], { smooth: true }), VOID, { cast: 0 }); eyes(F, hx + 4, hy + 0.6, { shape: 'pipes', eye: 'teal0', glow: 'teal2', on: v, flare: k });
  F.piece(chain([[hx - 3, hy - 7, 1.3], [hx + 5, hy - 9, 1.3], [hx + 11, hy - 3, 1.2], [hx + 11, hy + 5, 1.2], [hx + 5, hy + 10, 1.3], [hx - 3, hy + 9, 1.3], [hx - 5, hy + 1, 1.3], [hx - 3, hy - 7, 1.3]]), BELL, { cast: 0 }); for (const x of [0.6, 7.8]) F.piece(chain([[hx + x, hy - 8, 0.7], [hx + x, hy + 9, 0.7]]), C.ironD, { cast: 0 });
  for (const [x, l] of [[-9, 13], [-4, 10], [12, 11]]) F.piece(chain([[hx + x, hy + 12, 1.4], [hx + x - s * 0.6, hy + 12 + l * 0.6, 1.3], [hx + x + 1 - s, hy + 12 + l, 0.6]]), C.mossD, { cast: 0 }); // weed
  // near arm, the rope wound round it
  arm(F, [B - 16, sh + 6], h2, { sleeve: TAR, fore: TAR, r: [7.4, 6.4, 4.8], len: [18, 18], side: -1, hand: C.leatherD, kind: 'fist', hk: 2.3, cuff: C.leather }); { const e = lerp([B - 20, sh + 16], h2, 0.55); for (const q of [-3, 0, 3]) F.piece(chain([[e[0] - 6, e[1] + q, 1.1], [e[0] + 5, e[1] + q + 2, 1.1]]), CORD, { cast: 0 }); }
  return F.frame(cx, gy);
}
// It goes down on its knees, the water runs out of the seams, and the suit lies there flat with nobody in it.
function suitDown(i) {
  const F = new Fig(W, H), cx = CX, gy = GY, h = [50, 36, 20, 9, 8][i], w = [22, 25, 30, 35, 36][i]; F.piece(ell([cx + 2, gy], w + 6 + i * 4, 5 + i * 0.7), mat('teal', 6, 7, 8, 8), FL); anchor(F, [cx + 22, gy - [40, 24, 10, 6, 6][i]], [-1.2, -0.6, 0.06, 0.06, 0.06][i], 1.1);
  for (const d of [-1, 1]) F.piece(chain([[cx + d * 9, gy - h * 0.24, 6.4 - i * 0.7], [cx + d * (17 + i * 5), gy - 3, 5.6 - i * 0.5], [cx + d * (22 + i * 6), gy - 2, 4.6]]), d > 0 ? TARD : TAR); for (const d of [-1, 1]) F.piece(poly([[cx + d * (21 + i * 6), gy - 7], [cx + d * (30 + i * 6), gy - 5], [cx + d * (31 + i * 6), gy], [cx + d * (20 + i * 6), gy]]), LEAD, { bev: 2 });
  const T = F.piece(poly([[cx - w * 0.6, gy - h], [cx + w * 0.55, gy - h + 1], [cx + w * 0.9, gy - h * 0.55], [cx + w, gy - 1], [cx, gy + 2], [cx - w, gy - 1], [cx - w * 0.92, gy - h * 0.5]], { smooth: true }), TAR, { bev: Math.max(3, 10 - i * 2) }); for (const u of [-0.5, -0.1, 0.4]) F.fold([[cx + u * w, gy - h * 0.8], [cx + u * w * 1.2, gy - h * 0.4], [cx + u * w * 1.1, gy - 1]], 1, T);
  if (i < 3) F.piece(poly([[cx - 3, gy - h * 0.72], [cx + 11, gy - h * 0.72], [cx + 11, gy - h * 0.42], [cx + 4, gy - h * 0.3], [cx - 4, gy - h * 0.42]]), LEAD, { bev: 3 }); else F.piece(poly([[cx - 11, gy + 1], [cx - 2, gy - 3], [cx + 7, gy + 1], [cx - 2, gy + 5]]), LEAD, { bev: 2 });
  for (const [d, q] of [[-1, 1], [1, 0.6]]) { const e = [cx + d * (w + 5), gy - 2 - (i < 2 ? h * 0.2 * q : 0)]; F.piece(chain([[cx + d * w * 0.55, gy - h * 0.7, 6 - i * 0.7], [...e, 4.6 - i * 0.3]]), TAR); hand(F, e, C.leatherD, 'open', d > 0 ? 0.3 : PI - 0.3, { k: 2 }); }
  const hx = cx + [5, 8, 15, 27, 28][i], hy = gy - h - [14, 10, 4, 3, 2][i] + (i > 2 ? 2 : 0), a = [0.08, 0.3, 0.8, 1.7, 1.7][i], R = (x, y) => [hx + x * cos(a) - y * sin(a), hy + x * sin(a) + y * cos(a)]; F.piece(poly([R(-14, 13), R(-12, 6), R(-11, -4), R(-8, -12), R(0, -15), R(8, -12), R(11, -4), R(12, 6), R(14, 13), R(0, 15)], { smooth: true }), BELL, { bev: 8 }); const q = R(3, 0), v = F.piece(ell(q, 7, 8, a), VOID, { cast: 0 }); if (i < 3) eyes(F, ...q, { shape: 'pipes', eye: 'teal0', glow: 'teal2', dim: i > 0, on: v });
  for (let n = 0; n < 5 + i * 2; n++) { const x = cx - w + hh(n, 3) * w * 2.2, y = gy - 1 + hh(n, 4) * 4; F.piece(chain([[x, y, 1.1], [x + 4, y - 2, 1.3], [x + 9, y + 1, 0.7]]), C.mossD, { cast: 0 }); }
  if (i < 3) for (let n = 0; n < 5; n++) { const x = cx - w * 0.7 + n * w * 0.36; F.piece(chain([[x, gy - h * 0.5, 1.4], [x + (n - 2) * 1.6, gy - h * 0.16, 1.2], [x + (n - 2) * 2.4, gy, 0.8]]), mat('teal', 2, 3, 5, 6), { cast: 0 }); }
  return F.frame(cx, gy);
}
// Nets thrown down in a heap with their corks on. Then somebody stands up in it.
function netheap(i) {
  const F = new Fig(110, 80), cx = 54, g = 66, up = [0, 5, 0, 0][i]; F.piece(ell([cx, g], 42, 6), mat('ink', 3, 2, 2, 1), FL);
  const heap = (P, M, sh = 0) => { const id = F.piece(poly(P, { smooth: true }), M, { bev: 7, tex: mesh, shift: sh }); return id; };
  if (i < 2) { heap([[cx - 40, g + 1], [cx - 37, g - 11], [cx - 24, g - 20 - up * 0.4], [cx - 9, g - 27 - up], [cx + 9, g - 28 - up * 1.4], [cx + 24, g - 19 - up * 0.4], [cx + 37, g - 10], [cx + 41, g + 1], [cx, g + 4]], CORDD); heap([[cx - 30, g + 3], [cx - 27, g - 6], [cx - 10, g - 14 - up * 0.5], [cx + 6, g - 12], [cx + 13, g - 1], [cx + 5, g + 4]], CORD); if (i) { const v = F.piece(ell([cx + 13, g - 19 - up], 8, 6.4), VOID, { cast: 0 }); eyes(F, cx + 13, g - 19 - up, { shape: 'pipes', eye: 'teal0', glow: 'teal2', on: v }); } hand(F, [cx - 31, g - 1], PALE, 'open', 2.6, { k: 1.5 }); if (i) hand(F, [cx - 13, g - 25], PALE, 'claw', -1.9, { k: 1.6 }); }
  else { F.piece(ell([cx, g - 3], 20, 5.4), VOID, FL); for (const d of [-1, 1]) heap([[cx + d * 44, g + 2], [cx + d * 40, g - (i === 2 ? 19 : 11)], [cx + d * 28, g - (i === 2 ? 27 : 15)], [cx + d * 18, g - 8], [cx + d * 14, g + 2]], d > 0 ? CORDD : CORD); heap([[cx - 24, g + 7], [cx - 14, g + 1], [cx + 11, g + 1], [cx + 26, g + 6], [cx, g + 10]], CORD); if (i === 2) for (let n = 0; n < 6; n++) { const x = cx - 26 + n * 10; F.piece(ell([x, g - 32 - hh(n, 2) * 20], 2.6), C.rust); F.line([[x, g - 30], [x + 4, g - 20], [x - 2, g - 12]], 'sand5'); } }
  for (const [x, y] of [[-38, 0], [-27, 4], [-12, 5], [6, 5], [22, 3], [37, 1]]) F.piece(ell([cx + x, g + y], 3, 2.6), C.rust, { cast: 0 }); F.piece(chain([[cx - 43, g + 3, 1.3], [cx - 20, g + 7, 1.3], [cx + 14, g + 8, 1.3], [cx + 44, g + 3, 1.3]]), CORD);
  return F.frame(cx, g);
}
const wanchor = (n) => { const F = new Fig(96, 96), a = n / 16 * PI * 2; anchor(F, [48 - cos(a) * 22, 48 - sin(a) * 22], a, 1.16); return F.frame(48, 48); };
const r = reactions(() => dredger(0), 0.8);
// A crane's hook at the end of its chain (its middle is a little above the ground).
const whook = () => { const F = new Fig(56, 76), M = mat('iron', 3, 5, 6, 7, 8), x = 28, y = 10; F.piece(ring([x, y - 2], 4.6, 4.6, 1.9), C.ironD); F.piece(poly([[x - 5, y + 3], [x + 5, y + 3], [x + 7, y + 13], [x - 7, y + 13]]), C.woodD, { bev: 2.4 }); const A = [[x, y + 13, 3.6], [x, y + 24, 3.8]]; for (let i = 0; i <= 12; i++) { const a = -PI * 0.62 + i / 12 * PI * 1.42; A.push([x + 2 - cos(a + 0.35) * -13 - 6, y + 36 + sin(a + 0.35) * 13, 4.4 - Math.max(0, i - 7) * 0.62]); } F.piece(chain(A), M);
  F.piece(poly([[x - 7, y + 16], [x + 7, y + 16], [x + 7, y + 19], [x - 7, y + 19]]), C.ironD); return F.frame(28, 60); };
export default { mon_wilds: { dredger_walk: () => HALF.map((t) => dredger(t)), dredger_attack: () => blow(dredger), dredger_hit: r.hit, dredger_die: r.die, dredger_end: () => [0, 1, 2, 3, 4].map(suitDown) },
  arrive: { netheap: () => [0, 1, 2, 3].map(netheap), whook: () => [whook()], wanchor: () => Array.from({ length: 16 }, (_, n) => wanchor(n)) } };
