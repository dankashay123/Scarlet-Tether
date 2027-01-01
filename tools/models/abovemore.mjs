// Round 278: three more who live in the House Above (sheet `mon_above`). The Errand: a footman from the waist down, and what he was sent with. What
// Was Played: a harp that walks on its own feet, played by two hands that hang from somewhere. The Perambulator: nobody pushes it, and what lies in
// it has outgrown it. Nobody has a face, and nobody has a head; where there should be somebody there is night.
import { Fig, chain, ell, poly, rect, ring, join, mat, tone, C, joint, sin, cos, PI, lerp } from './kit.mjs';
import { hand5, sleeve } from './palm.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';
import { hash as hh } from './build.mjs';
const NIGHT = tone('ink', 'ink3', 'ink2', 'ink1', 'ink0', 'ink0'), GLV = mat('cloth', 0, 0, 1, 3, 5), LACE = mat('cloth', 0, 1, 2, 4, 6), LACED = mat('cloth', 2, 3, 4, 6, 7), SILV = mat('iron', 0, 1, 3, 5, 7, { shiny: 1 }), G = mat('gold', 1, 2, 4, 6, 7), GD = mat('gold', 3, 4, 6, 7, 8);
const f01 = (atk) => [atk === 0, atk > 0], dots = (F, pts, c) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [x, y] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b), 1)); for (let q = 0; q <= n; q++) F.dot(a + (x - a) * q / n, b + (y - b) * q / n, c); } };
const cord = (F, a, b, sw) => { const m = [(a[0] + b[0]) / 2 + sw, (a[1] + b[1]) / 2]; dots(F, [a, m, b], 'crimson1'); dots(F, [[a[0] + 1, a[1]], [m[0] + 1, m[1]], [b[0] + 1, b[1]]], 'crimson4'); };
const stars = (F, id, sd, n, [x0, y0, x1, y1], t = 0) => { for (let k = 0; k < n; k++) { const q = hh(k, 3, sd), x = x0 + hh(k, 1, sd) * (x1 - x0), y = y0 + hh(k, 2, sd) * (y1 - y0); F.dot(x, y, q > 0.8 ? 'cloth0' : q > 0.55 ? 'holy1' : 'violet2', id); if (q > 0.94 && Math.floor(t + k) % 2) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) F.dot(x + u, y + v, 'holy3', id); } };

// ================================================================= errand ===
const LIV = mat('violet', 3, 4, 5, 7, 8), LIVD = mat('violet', 4, 5, 6, 8, 8), STOCK = mat('bone', 0, 1, 2, 4, 6), STOCKD = mat('bone', 2, 3, 4, 6, 7), SHOE = mat('ink', 7, 6, 4, 2, 1);
export function errand(t = 0, atk = -1) {
  const F = new Fig(136, 128).soft(), cx = 52, gy = 121, [w, k] = f01(atk), s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2)), X = PV(w, k, -5, 9, 0), b = PV(w, k, 2, 1, -Math.abs(s) * 2.4), hip = gy - 43 + b, lean = PV(w, k, -3, 6, 3);
  const ft = (q, l) => [cx + X * 0.6 + q, gy - 3 - Math.max(0, l)], fB = ft(PV(w, k, -9, -13, -s * 14 - 1), PV(w, k, 0, 2, c * 8)), fF = ft(PV(w, k, 7, 15, s * 14 - 1), PV(w, k, 0, 0, -c * 8)), P = [cx + X, hip];
  const shank = (h, f, B, S, far) => F.limb(() => { const kn = joint(h, [f[0] - 1, f[1] - 2], 21, 21, -1); F.piece(chain([[kn[0], kn[1], 3.7], [kn[0] + (f[0] - kn[0]) * 0.35 - 1, kn[1] + (f[1] - kn[1]) * 0.35, 4.1], [f[0] - 1, f[1] - 3, 2.3]]), S, { bev: 3 }); F.piece(chain([[...h, 6], [...lerp(h, kn, 0.6), 5.6], [...kn, 4.3]]), B, { bev: 4 }); F.piece(chain([[kn[0] - 3.6, kn[1] + 1, 1.7], [kn[0] + 3.6, kn[1] + 2, 1.7]]), G, { bev: 1.4, cast: 0 });
    F.piece(poly([[f[0] - 5, f[1] - 3], [f[0] + 1, f[1] - 4], [f[0] + 9, f[1] + 0.4], [f[0] + 9, f[1] + 3], [f[0] - 1.4, f[1] + 2.4], [f[0] - 2, f[1] + 3], [f[0] - 5, f[1] + 3]], { r: 1 }), SHOE, { bev: 2.4 }); if (!far) F.piece(rect(f[0] + 0.6, f[1] - 3.6, 4, 3.4, 0.4), G, { bev: 1, cast: 0 }); });
  // the tails of his coat fly out behind: he is always late
  const T = (d, q) => { const x = P[0] - 7 + d, y = hip - 7, l = PV(w, k, 2, -5, s * 3) * q; F.piece(poly([[x - 4, y], [x + 7, y], [x + 2, y + 16], [x - 12 - lean, y + 28 + l], [x - 16 - lean, y + 23 + l * 1.4], [x - 9, y + 10]], { r: 1 }), d ? LIV : LIVD, { bev: 4 }); F.line([[x - 4, y + 3], [x - 10, y + 12], [x - 15 - lean, y + 23 + l * 1.4]], d ? 'gold3' : 'gold5'); };
  T(0, -1); shank([P[0] - 2, hip], fB, LIVD, STOCKD, true); T(5, 1); shank([P[0] + 3, hip], fF, LIV, STOCK);
  // his waistcoat, and nothing in it: one looks down into the night
  { const x = P[0] + lean * 0.4, y = hip - 14; F.piece(poly([[P[0] - 9, hip + 3], [x - 10, y + 2], [x + 10, y + 2], [P[0] + 10, hip + 3], [P[0] + 6, hip + 7], [P[0] + 1, hip + 3], [P[0] - 4, hip + 6]], { r: 1.4 }), mat('crimson', 2, 3, 5, 6, 8), { bev: 6 }); for (const q of [5, 9.4, 13.8]) F.piece(ell([x + 5 - q * 0.1, y + q], 1.2, 1.2), G, { cast: 0, bev: 1 });
    F.piece(poly([[x - 11, y - 1], [x - 6, y + 2], [P[0] - 7, hip + 3], [P[0] - 12, hip + 2]], { r: 1 }), LIV, { bev: 2 }); F.piece(ell([x, y], 11, 4), LIV, { bev: 2 }); const id = F.piece(ell([x, y + 0.2], 8.8, 2.7), NIGHT, { flat: true, line: 'gold3', cast: 0 }); stars(F, id, 5, 12, [x - 8, y - 2, x + 8, y + 3], t); }
  // the glove that carries the tray, on its thread, and the tray: held out, thrown up, tipped over you
  const h = [cx + PV(w, k, 7, 46, 24) + X * 0.3, gy - PV(w, k, 88, 56, 74) + c * 1.2], a = PV(w, k, -0.16, 0.62, s * 0.05), Q = (u, v) => [h[0] + 2 + u * cos(a) - v * sin(a), h[1] - 8 + u * sin(a) + v * cos(a)];
  cord(F, [h[0] - 3, h[1] + 9], [P[0] + lean * 0.4 + 2, hip - 14], PV(w, k, -6, 4, -3 + s)); hand5(F, h, -PI / 2 + a, GLV, { pose: 'open', k: 1.05, s: 1, wag: t / 4 });
  F.piece(poly([Q(-17, -1), Q(17, -1), Q(14, 3), Q(-14, 3)], { r: 1 }), SILV, { bev: 1.8 }); F.line([Q(-16, -1), Q(15, -1)], 'cloth0');
  const up = PV(w, k, -6, -15, 0), da = a + PV(w, k, -0.2, 0.9, 0), D = (u, v) => { const o = Q(PV(w, k, 0, 9, 0), -1 + up); return [o[0] + u * cos(da) - v * sin(da), o[1] + u * sin(da) + v * cos(da)]; };
  if (k || w) { const q = F.piece(ell(Q(0, -5), 7, 4.4, a), NIGHT, { flat: true, line: 'violet4' }); stars(F, q, 9, 8, [h[0] - 8, h[1] - 20, h[0] + 12, h[1] - 6], t); }
  F.piece(poly([D(-11, 0), D(-10.4, -6), D(-6, -11), D(0, -12.6), D(6, -11), D(10.4, -6), D(11, 0)], { smooth: true }), SILV, { bev: 6 }); F.piece(chain([[...D(-12, 0), 1.3], [...D(12, 0), 1.3]]), G, { bev: 1, cast: 0 }); F.piece(ell(D(0, -14), 1.9, 1.9), G, { bev: 1.4 });
  return F.frame(cx, gy);
}

// ================================================================= played ===
const HW = mat('wood', 1, 3, 4, 6, 8, { shiny: 1 }), HWD = mat('wood', 3, 4, 6, 7, 8);
export function played(t = 0, atk = -1) {
  const F = new Fig(146, 164).soft(), cx = 70, gy = 156, [w, k] = f01(atk), s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2)), a = PV(w, k, -0.1, 0.12, s * 0.035), by = gy - 15 + PV(w, k, 3, -2, -Math.abs(s) * 1.4), Q = (u, v) => [cx + u * cos(a) - v * sin(a), by + u * sin(a) + v * cos(a)];
  // four clawed feet, as under an old bath
  const paw = (x, o, far) => { const f = [cx + x + (o ? s : -s) * 5, gy - 2 - Math.max(0, o ? c : -c) * 5], M = far ? GD : G, q = Q(x * 0.86, -1); F.piece(chain([[...q, 4], [q[0] + (x > 0 ? 5 : -5), (q[1] + f[1]) / 2, 3.2], [f[0], f[1] - 2, 3]]), M, { bev: 2.6 }); for (const d of [-4, 0, 4]) F.piece(chain([[f[0], f[1] - 2, 2], [f[0] + d, f[1] + 0.4, 1.7]]), M, { bev: 1.6, cast: 0 }); };
  paw(-20, 0, true); paw(24, 1, true);
  F.piece(poly([Q(-35, -4), Q(-31, -10), Q(34, -10), Q(39, -4), Q(36, 3), Q(-32, 3)], { r: 2 }), HW, { bev: 5 }); F.piece(chain([[...Q(-32, -9), 1.6], [...Q(35, -9), 1.6]]), G, { bev: 1.4, cast: 0 });
  // the sounding box leans back, open along its front: that is where the night is kept
  F.piece(poly([Q(-32, -8), Q(-14, -8), Q(-33, -106), Q(-43, -110)], { r: 2 }), HWD, { bev: 6 }); F.piece(poly([Q(-20, -9), Q(-9, -9), Q(-30, -104), Q(-36, -106)], { r: 1.4 }), HW, { bev: 4 });
  for (const [v, r] of [[-26, 3.4], [-48, 3], [-70, 2.6], [-90, 2.1]]) { const u = -15 + (v + 9) * 0.208, q = F.piece(ell(Q(u - 1, v), r, r * 2, -0.2 + a), NIGHT, { flat: true, line: 'gold4', cast: 0 }); stars(F, q, 3 - v, 7, [cx - 48, by + v - 8, cx, by + v + 8], t); }
  // night hangs between the frame's sides, so nothing behind shows through the strings
  { const id = F.piece(poly([Q(-10, -9), Q(33, -9), Q(35, -102), Q(22, -95), Q(8, -82), Q(-10, -82), Q(-25, -96), Q(-31, -102)], { r: 0.6 }), NIGHT, { flat: true, line: false, cast: 0 }); stars(F, id, 31, 46, [cx - 28, by - 98, cx + 34, by - 10], t); }
  // the strings, every fifth one red; they blur as they are struck
  for (let i = 0; i < 13; i++) { const u = i / 12, x0 = -10 - u * -38, top = -108 + 26 * sin(u * PI * 0.92) + u * 2, v0 = -12, xb = -11 + (x0 + 10) * 1, lo = Q(-12 - 0 + (i * 3.4), v0), ub = -30 + i * 5.3, hi = Q(ub, top + 3), lo2 = Q(Math.min(ub, 99) * 0.5 - 2 + i * 1.3, v0); void lo; void xb; const r = k ? (i % 3 - 1) * 1.6 : w ? (i % 2 ? 0.6 : -0.6) : 0, m = [(lo2[0] + hi[0]) / 2 + r, (lo2[1] + hi[1]) / 2], col = i % 5 === 2 ? 'crimson2' : i % 2 ? 'gold2' : 'bone2'; dots(F, [lo2, m, hi], col); if (k) dots(F, [lo2, [m[0] - r * 2, m[1]], hi], i % 5 === 2 ? 'crimson4' : 'gold4'); }
  // the pillar with its crown, and the neck, curved like a wave about to fall
  F.piece(chain([[...Q(33, -8), 4.6], [...Q(35, -56), 3.9], [...Q(36, -104), 4.2]]), G, { bev: 4 }); for (let v = -18; v > -98; v -= 8) F.line([Q(30.4, v), Q(38.6, v - 5)], 'gold6'); for (const v of [-12, -56, -100]) F.piece(chain([[...Q(29, v), 1.9], [...Q(41, v), 1.9]]), GD, { bev: 1.6 });
  F.piece(chain([[...Q(-38, -108), 5], [...Q(-26, -99), 5.2], [...Q(-10, -84), 4.8], [...Q(8, -84), 4.8], [...Q(22, -98), 5.2], [...Q(36, -108), 5.6]]), HW, { bev: 5 }); F.piece(chain([[...Q(-36, -106), 1.2], [...Q(-25, -97), 1.3], [...Q(-10, -82), 1.3], [...Q(8, -82), 1.3], [...Q(22, -96), 1.3], [...Q(34, -105), 1.2]]), G, { bev: 1, cast: 0 });
  F.piece(ell(Q(-40, -112), 6, 6), HW, { bev: 4 }); F.piece(ell(Q(-40, -112), 3, 3), G, { bev: 2, cast: 0 }); for (const [u, l] of [[30, 8], [36, 13], [42, 8]]) F.piece(poly([Q(u - 3, -110), Q(u + 3, -110), Q(u + (u - 36) * 0.4, -112 - l)], { r: 0.4 }), G, { bev: 2 }); F.piece(chain([[...Q(28, -110), 2.2], [...Q(44, -110), 2.2]]), GD, { bev: 1.6 });
  paw(-26, 1, false); paw(30, 0, false);
  // the two hands that play it: nobody's, each at the end of a red cord
  const hA = PV(w, k, Q(-10, -74), Q(-6, -40), Q(-9 + s * 4, -60 + c * 4)), hB = PV(w, k, Q(28, -84), Q(20, -62), Q(16 - s * 4, -36 - c * 4)); cord(F, [hB[0] + 3, hB[1] - 8], [hB[0] + 7, 1], s * 2); for (const [h, g, sd] of [[hB, 2.2, 1], [hA, 0.75, -1]]) { if (sd < 0) cord(F, [h[0] - 3, h[1] - 8], [h[0] - 8, 1], -s * 2); F.piece(poly([[h[0] - 6, h[1] - 9], [h[0] + 6, h[1] - 9], [h[0] + 7.4, h[1] - 3], [h[0] - 7.4, h[1] - 3]], { r: 1 }), LACE, { bev: 2 }); hand5(F, h, g, GLV, { pose: k ? 'spread' : 'rest', k: 1.1, s: sd, wag: t / 4 }); }
  return F.frame(cx, gy);
}

// =================================================================== pram ===
const LAC = mat('ink', 7, 6, 4, 2, 1, { shiny: 1 }), HOOD = mat('violet', 4, 5, 7, 8, 8), HOODL = mat('violet', 3, 4, 6, 7, 8), STEEL = mat('iron', 2, 3, 5, 6, 8, { shiny: 1 });
export function pram(t = 0, atk = -1) {
  const F = new Fig(214, 176).soft(), cx = 86, gy = 168, [w, k] = f01(atk), s = PV(w, k, 0, 0, sin(t * PI / 2)), c = PV(w, k, 0, 0, cos(t * PI / 2)), X = PV(w, k, -6, 8, 0), a = PV(w, k, -0.13, 0.09, s * 0.03), by = gy - 62 + PV(w, k, 2, 0, -Math.abs(c) * 1.6), Q = (u, v) => [cx + X + u * cos(a) - v * sin(a), by + u * sin(a) + v * cos(a)], roll = PV(w, k, -0.3, 0.5, t * PI / 2 / 4 * 1);
  // a wheel: thin rim, ten spokes, no hub to speak of; one spoke is bent
  const wheel = (x, y, r, far) => { const M = far ? mat('iron', 5, 6, 7, 8, 8) : STEEL, p = [cx + X * 0.9 + x, y]; { const id = F.piece(ell(p, r - 1, r - 1), NIGHT, { flat: true, line: false, cast: 0 }); if (!far) stars(F, id, r, 9, [p[0] - r * 0.7, p[1] - r * 0.7, p[0] + r * 0.7, p[1] + r * 0.7], t); } F.piece(ring(p, r, r, 2.6), M, { bev: 1.6 }); for (let i = 0; i < 10; i++) { const g = roll + i * PI / 5, b = i === 3 ? 0.18 : 0; F.piece(chain([[p[0] + cos(g) * 1.4, p[1] + sin(g) * 1.4, 0.7], [p[0] + cos(g + b) * r * 0.55, p[1] + sin(g + b) * r * 0.55, 0.65], [p[0] + cos(g) * (r - 2), p[1] + sin(g) * (r - 2), 0.7]]), M, { cast: 0, bev: 1, line: false }); } };
  wheel(-30, gy - 23, 20, true); wheel(40, gy - 20, 17, true);
  // the springs it hangs in, and the handle nobody holds
  F.piece(chain([[...Q(-36, 10), 2.2], [cx + X - 40, gy - 34, 2], [cx + X - 30, gy - 22, 2.2], [cx + X + 4, gy - 28, 2], [cx + X + 42, gy - 20, 2.2], [cx + X + 52, gy - 34, 2], [...Q(46, 6), 2.2]]), STEEL, { bev: 1.8 });
  F.piece(chain([[...Q(-40, 0), 2.2], [...Q(-56, -16), 2], [...Q(-66, -34), 2], [...Q(-74, -36), 2.2]]), STEEL, { bev: 1.8 }); F.piece(chain([[...Q(-79, -36), 2.9], [...Q(-68, -36), 2.9]]), mat('cloth', 1, 2, 3, 5, 6), { bev: 2 });
  // what is inside, before the hood and the side are drawn round it
  { const id = F.piece(poly([Q(-38, -12), Q(-34, -40), Q(-14, -52), Q(8, -44), Q(12, -12)], { r: 2 }), NIGHT, { flat: true, line: 'violet5' }); stars(F, id, 21, 44, [cx - 46, by - 56, cx + 24, by + 4], t); }
  // the hood: five ribs of cloth, open toward us in front, with a lace edge
  { const H = []; for (let i = 0; i <= 10; i++) { const g = PI * (1.06 - i * 0.078); H.push(Q(-10 + cos(g) * 42, -14 - sin(g) * 52)); } const id = F.piece(poly([Q(-50, -12), ...H, Q(6, -40), Q(-8, -36), Q(-20, -26), Q(-25, -12)], { r: 1.6 }), HOOD, { bev: 8 }); for (const i of [2, 4, 6, 8]) { F.line([H[i], Q(-25 + i * 0.6, -14)], 'violet4', id); F.line([[H[i][0] + 1, H[i][1] + 1], [Q(-24 + i * 0.6, -14)[0] + 1, Q(0, -14)[1]]], 'ink1', id); }
    const E = [Q(-25, -12), Q(-20, -26), Q(-8, -36), Q(6, -41), [H[10][0], H[10][1]]]; for (let i = 0; i < E.length - 1; i++) for (let q = 0; q < 3; q++) { const p = lerp(E[i], E[i + 1], (q + 0.5) / 3); F.piece(ell(p, 3.4, 3), q % 2 ? LACE : LACED, { bev: 1.6, cast: 0 }); } F.piece(ell(H[6], 2.6, 2.6), G, { bev: 1.6 }); void HOODL; }
  // a string of paper stars across the opening
  { const A = Q(-4, -40), B = Q(40, -18), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 9 + s]; dots(F, [A, m, B], 'crimson2'); for (const [q, r] of [[0.25, 3.4], [0.5, 4], [0.76, 3.2]]) { const p = q < 0.5 ? lerp(A, m, q * 2) : lerp(m, B, q * 2 - 1), L = []; for (let i = 0; i < 10; i++) { const g = -PI / 2 + i * PI / 5 + s * 0.2, l = i % 2 ? r * 0.45 : r; L.push([p[0] + cos(g) * l, p[1] + 4 + sin(g) * l]); } F.piece(poly(L, { r: 0.2 }), G, { bev: 1.2 }); } }
  // the arm. At rest it lies over the side; it goes up, and it comes down a good deal further off than it should
  const sh = Q(PV(w, k, -2, 14, -2), -18), h = PV(w, k, Q(14, -74), Q(92, 4), Q(44 + c * 2, -17 + s * 2)); const armIt = () => { sleeve(F, sh, h, { M: LACE, lin: C.inkD, trim: C.crimson, r: [7, 5.4], w: 7.6, drop: 5, gap: 7, side: -1, len: PV(w, k, [34, 34], [46, 42], [27, 26]), under: GLV, ur: 3.2, bev: 5 }); hand5(F, h, PV(w, k, -1.2, 0.7, 0.6), GLV, { pose: k ? 'spread' : w ? 'open' : 'rest', k: 1.45, s: 1, wag: t / 4 }); };
  const before = PV(w, k, 1, 0, 0) > 0.5; if (before) armIt();
  // the body: lacquer, a gold line, a crest that has been scratched out, and lace over the edge
  { const id = F.piece(poly([Q(-50, -14), Q(50, -14), Q(56, -18), Q(54, -4), Q(42, 12), Q(22, 18), Q(-22, 18), Q(-42, 10), Q(-52, -4)], { r: 3 }), LAC, { bev: 11 }); F.line([Q(-45, -6), Q(-36, 7), Q(-20, 13), Q(20, 13), Q(36, 8), Q(47, -6)], 'gold3', id); F.piece(poly([Q(-4, -6), Q(4, -6), Q(4, 2), Q(0, 7), Q(-4, 2)], { r: 0.6 }), GD, { on: id, bev: 1.6, cast: 0 }); F.line([Q(-5, 4), Q(5, -5)], 'ink0', id); F.line([Q(-4, 6), Q(6, -3)], 'ink1', id); }
  for (let i = 0; i < 13; i++) F.piece(ell(Q(-46 + i * 7.9, -12), 4.6, 3.8 + (i % 2)), i % 2 ? LACE : LACED, { bev: 2, cast: i % 3 ? 0 : 1 }); F.piece(chain([[...Q(-51, -16), 1.8], [...Q(52, -16), 1.8], [...Q(56, -19), 1.8]]), G, { bev: 1.4 });
  if (!before) armIt();
  wheel(-38, gy - 24, 23, false); wheel(32, gy - 20, 19, false);
  return F.frame(cx, gy);
}
const set = (id, fn, heavy = 0) => { const r = reactions(() => fn(0), heavy); return { [`${id}_walk`]: () => HALF.map((t) => fn(t)), [`${id}_attack`]: () => blow(fn, 1), [`${id}_hit`]: r.hit, [`${id}_die`]: r.die }; };
export default { mon_above: { ...set('errand', errand), ...set('played', played, 0.6), ...set('pram', pram, 0.8) } };
void join; void HWD;
