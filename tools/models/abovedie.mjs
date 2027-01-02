// Round 279: how the House's first seven go (sheet `mon_above`, `<id>_die`). Six frames a common one, u from 0 to 1,
// each its own: the night runs out of the page, the glove empties, the count comes out even, the coats lie down. They had all only tipped over.
import { Fig, chain, ell, poly, join, mat, tone, C, sin, cos, PI, lerp } from './kit.mjs';
import { posedFrame } from './base.mjs';
import { hash as hh } from './build.mjs';

const NIGHT = tone('ink', 'ink3', 'ink2', 'ink1', 'ink0', 'ink0'), PAPER = mat('cloth', 0, 0, 1, 3, 4), PAPERD = mat('cloth', 2, 3, 4, 5, 6), LINEN = mat('bone', 0, 1, 2, 4, 5);
const US = [0.1, 0.28, 0.48, 0.68, 0.86, 1], ease = (u) => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u, cl = (v) => Math.max(0, Math.min(1, v));
const stars = (F, id, sd, n, [x0, y0, x1, y1]) => { for (let k = 0; k < n; k++) { const q = hh(k, 3, sd); F.dot(x0 + hh(k, 1, sd) * (x1 - x0), y0 + hh(k, 2, sd) * (y1 - y0), q > 0.82 ? 'cloth0' : q > 0.55 ? 'holy1' : q > 0.3 ? 'violet2' : 'slate3', id); } };
const thread = (F, pts, c = 'crimson1') => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c1, d] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(c1 - a), Math.abs(d - b))) || 1; for (let q = 0; q <= n; q++) F.dot(a + (c1 - a) * q / n, b + (d - b) * q / n, c); } };
// a pool of night on the boards, its rim the torn edge of the page
const pool = (F, x, y, rx, ry, sd, rim = 'cloth1') => { if (rx < 2) return; const P = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * PI * 2, r = 0.86 + hh(i, 2, sd) * 0.24; return [x + cos(a) * rx * r, y + sin(a) * ry * r]; }), id = F.piece(poly(P, { r: 0.6 }), NIGHT, { flat: true, line: rim, cast: 0 }); stars(F, id, sd, Math.round(rx * 1.1), [x - rx, y - ry, x + rx, y + ry]); return id; };

// The night it was made of runs out at its feet; the page it was cut from, and the scraps, come down on top.
function vacancy(u) {
  const F = new Fig(100, 84), cx = 42, gy = 78, v = ease(u), H = { flat: true, line: 'cloth1', cast: 0 };
  pool(F, cx + 2, gy - 1, 8 + v * 20, 2 + v * 4.6, 5);
  const top = mix(gy - 42, gy - 2, v), wob = sin(u * 7) * 2;
  if (u < 0.95) { const sh = top + 1, hp = mix(gy - 20, gy - 1, v), low = Math.min(1, v * 1.6), lg = (d, k) => { const h = [cx + d + wob * 0.5, hp], f = [cx + d * 1.6 - 2 - low * 8 * k, gy - 1], n = [cx + d * 2 + 6 * low * k, mix(gy - 10, gy - 2, low)]; return chain([[...h, 4], [...n, 3.2], [...f, 2]]); }, am = (d) => chain([[cx + d * 6 + wob, sh + 3, 3.2], [cx + d * (11 + v * 4) + wob, mix(sh + 13, gy - 5, v), 2.3], [cx + d * (12 + v * 9), Math.min(gy - 1, mix(sh + 24, gy - 1, v)), 1.3]]);
    F.piece(join(poly([[cx - 9 + wob, sh - 1], [cx - 3 + wob, sh - 4], [cx + 4 + wob, sh - 4], [cx + 9 + wob, sh - 1], [cx + 6 + wob * 0.7, mix(sh + 9, hp - 1, 0.4)], [cx + 6 + wob * 0.5, hp + 1], [cx - 6 + wob * 0.5, hp + 1], [cx - 6 + wob * 0.7, mix(sh + 9, hp - 1, 0.4)]], { r: 2 }), lg(-3, 1), lg(4, 0.8), am(-1), am(1), ell([cx + 2 + wob, mix(sh - 9, gy - 4, v)], 6, mix(7, 3, v))), NIGHT, H); }
  // the scraps that were pinned to it
  for (const [x, y, w, a, sd] of [[-15, 24, 9, 0.5, 1], [-3, 33, 10, -0.2, 2], [13, 12, 8, 0.7, 3], [-22, 8, 7, 0.9, 4]]) { const f = cl(v * 1.35 - sd * 0.06), px = cx + x * (1 + f * 0.25), py = mix(gy - 8 - y, gy - 1 - sd % 2 * 2, f), b = a * (1 - f) + sin(u * 9 + sd) * 0.5 * (1 - f), q = (i, j) => [px + i * cos(b) - j * sin(b), py + (i * sin(b) + j * cos(b)) * mix(1, 0.55, f)], id = F.piece(poly([q(-w, -3), q(-2, -4.6), q(w * 0.8, -3), q(w, 2), q(1, 4), q(-w * 0.7, 3)], { r: 0.5 }), sd % 2 ? PAPER : PAPERD, { bev: 2 }); F.line([q(-w * 0.5, 0), q(w * 0.5, -0.6)], 'cloth4', id); F.line([q(-3, 1), q(0, 1)], 'crimson2', id); }
  thread(F, [[cx - 9, mix(top + 20, gy - 4, v)], [cx - 1, mix(top + 22, gy - 1, v)], [cx + 7, mix(top + 20, gy - 3, v)], [cx + 13 + v * 6, gy - 1 - (1 - v) * 8]], 'crimson2');
  // the page: it sways down like a sheet let go, and there is nothing in the hole but the floor
  { const f = cl(v * 1.1), hx = cx + 3 + sin(u * 6) * 6 * (1 - f) - f * 3, hy = mix(top - 12, gy - 5, f), sy = mix(1, 0.44, f), a = sin(u * 5) * 0.5 * (1 - f * 0.6), q = (i, j) => [hx + i * cos(a) - j * sin(a) * sy, hy + (i * sin(a) * 0.6 + j) * sy]; const id = F.piece(poly([q(-12, 9), q(-12, -1), q(-10, -3), q(-11, -11), q(-5, -13), q(4, -12), q(9, -10), q(10, 1), q(11, 7), q(2, 12)], { r: 0.5 }), PAPERD, { bev: 2.4 }); F.fold([q(-9, 6), q(-7, -7)], 1, id); F.fold([q(8, 7), q(8, -6)], 1, id); const d = F.piece(poly(Array.from({ length: 12 }, (_, i) => { const b = i / 12 * PI * 2; const c = 1 - f * 0.35; return q(-0.6 + cos(b) * 6.4 + f * 3, -0.6 + sin(b) * 7.6 * c + f * 2); }), { smooth: true }), NIGHT, { flat: true, line: 'cloth5', cast: 0 }); void d; if (f > 0.6) { const k = F.piece(poly([q(-12, 8), q(-11, -4), q(-2, -3), q(6, 5), q(2, 11)], { r: 0.5 }), PAPER, { bev: 2 }); F.fold([q(-10, 4), q(3, 6)], 1, k); } } /* the page folds over its own hole */
  return F.frame(cx, gy);
}

// Whatever had it on draws its hand out. The fingers go flat one by one, the thread comes down in loops.
function borrowed(u) {
  const F = new Fig(112, 92), cx = 44, gy = 86, v = ease(u), GV = mat('slate', 1, 4, 5, 7, 8, { shiny: 1 }), GF = mat('slate', 4, 5, 6, 8, 8), bx = cx - v * 4, by = mix(57, gy - 7, cl(v * 1.15));
  const fin = (r, f, hi, sf, th, k) => { const e = cl(v * 1.4 - k * 0.1), g = [mix(f[0], f[0] + Math.sign(f[0] - r[0]) * 9, e), Math.min(gy - 1, mix(f[1], f[1] - (k % 3) * 2, e))], m = [mix(r[0], g[0], 0.5), mix(Math.min(r[1], g[1]) - hi, mix(r[1], g[1], 0.5) - 1.5, e)], t = th * mix(1, 0.72, e), id = F.piece(chain([[...r, t + 0.7], [...m, t], [...lerp(m, g, 0.6), t * 0.9], [...g, t * 0.6]]), sf ? GF : GV, { bev: 2.2 }); F.fold([lerp(r, m, 0.3), m, lerp(m, g, 0.8)], e > 0.6 ? 1 : -1, id); F.line([[m[0] - 1.6, m[1] + 0.8], [m[0], m[1] - 0.8], [m[0] + 1.6, m[1] + 0.8]], 'slate8', id); };
  fin([bx + 7, by - 2], [cx + 20, gy - 2], 9, 1, 2.9, 1); fin([bx - 7, by - 1], [cx - 15, gy - 3], 7, 1, 2.8, 2);
  const B = F.piece(ell([bx + 1, by - 3 + v * 2], 14.6 + v * 2, mix(10.4, 5.6, v), -0.12 * (1 - v)), GV, { bev: mix(7, 4, v) }); for (const [x0, x1] of [[-8, 0], [-3, 6], [2, 11]]) { F.line([[bx + x0, by - mix(9, 5, v)], [bx + x1, by - mix(4, 1, v)]], 'slate2', B); F.fold([[bx + x0 + 1, by - mix(8, 4, v)], [bx + x1 + 1, by - mix(3, 0, v)]], 1, B); }
  fin([bx + 11, by - 1], [cx + 29, gy - 4], 11, 0, 3.4, 0); fin([bx + 7, by + 2], [cx + 15, gy - 1], 8, 0, 3.5, 3); fin([bx - 1, by + 3], [cx - 1, gy - 1], 5, 0, 3.3, 4); fin([bx - 10, by + 1], [cx - 27, gy - 1], 7, 0, 3.1, 5);
  { const q = [bx + 17 + v * 3, mix(by - 8, gy - 4, v)]; F.piece(ell(q, 3.4, 1.9, -0.7 * (1 - v)), C.gold, { cast: 0, bev: 1.4 }); F.piece(ell([q[0] + 0.6, q[1] - 2], 1.9, 1.7), C.crimson, { bev: 1.4, cast: 0 }); }
  // the cuff tips over and lies open
  { const a = -v * 0.9, x = bx - 8 - v * 9, y = mix(by - 19, gy - 9, v), q = (i, j) => [x + i * cos(a) - j * sin(a), y + i * sin(a) + j * cos(a)]; F.piece(chain([[...q(-8, 5), 2.6], [...q(0, 7), 2.8], [...q(8, 5), 2.6]]), C.crimsonD, { bev: 1.8 }); F.piece(ell([x, y - 3], 11, 3.6, a), PAPERD, { bev: 2 }); F.piece(ell(q(0, -2.6), 7.6, 2.2, a), NIGHT, { flat: true, line: 'cloth5', cast: 0 }); for (let i = 0; i < 9; i++) { const g = PI * (i + 0.5) / 9, px = cos(g) * 11, py = -3 + sin(g) * 3.6; F.piece(poly([q(px - 2.4, py - 1.4), q(px + 2.4, py - 1.4), q(px + 1.8 - cos(g) * 1.4, py + 6), q(px - cos(g) * 2, py + 7.6), q(px - 1.8 - cos(g) * 1.4, py + 6)], { r: 0.5 }), LINEN, { bev: 1.4, shift: i % 2, cast: i === 8 ? 1 : 0 }); } }
  // the thread: cut far up, falling
  { const p = [bx - 9 - v * 14, mix(by - 22, gy - 8, v)], n = 14, L = []; for (let i = 0; i <= n; i++) { const e = i / n, h = (1 - v) * 34 * e; L.push([p[0] + sin(i * 1.5 + u * 5) * (1 + v * 8) + e * v * 8, Math.max(2, Math.min(gy - 1 - (i % 3), p[1] - h + v * (i % 4) * 1.4))]); } thread(F, L); }
  return F.frame(cx, gy);
}

// The sticks are let go of, and lie as such things are laid: four, and one across. It comes out even.
function remainder(u) {
  const F = new Fig(124, 104), cx = 54, gy = 98, v = ease(cl(u * 1.15)), by = 52, ST = [mat('bone', 1, 2, 3, 5, 6), mat('sand', 1, 3, 4, 6, 7), mat('bone', 1, 2, 4, 6, 7), mat('wood', 0, 1, 3, 5, 6)];
  const stick = (x, yy, l, a, sq, M, band) => { const P = (q, w = 0) => [x + cos(a) * q - sin(a) * w, yy + (sin(a) * q + cos(a) * w) * sq], r = 3.4, N = []; for (let q = 0; q < 6; q++) { const e = -l * 0.62 + q * l * 0.21; N.push(P(e, r), P(e + 1.7, r - 2.2), P(e + 3.2, r)); } const id = F.piece(poly([P(-l, -r * 0.6), P(-l + 3, -r), P(l - 2, -r), P(l, -r * 0.3), P(l - 1.6, r * 0.8), ...N.reverse(), P(-l + 2, r)]), M, { bev: 2.4 }); F.line([P(-l + 3, -0.6), P(l - 4, -0.4)], 1, id); F.piece(poly([P(l - 5, -r - 0.4), P(l + 0.6, -r), P(l + 0.6, r), P(l - 4, r + 0.2)]), C.inkD, { on: id, line: false, bev: 1.6 }); F.piece(chain([[...P(-l * 0.76, -r - 0.4), 1.1], [...P(-l * 0.76, r + 0.4), 1.1]]), band, { cast: 0 }); };
  /* what was left over goes up in motes: a hole that closes would be an eye */
  if (u < 0.2) { const id = F.piece(ell([cx, by], 10.5, 12), NIGHT, { flat: true, line: 'violet3', cast: 0 }); stars(F, id, 23, 16, [cx - 10, by - 11, cx + 10, by + 11]); } else for (let i = 0; i < 34; i++) { const a = i * 2.4, d = (4 + hh(i, 1, 7) * 14) * (0.7 + u), y = by - u * 26 * hh(i, 2, 7) + sin(a) * d * 0.8; if (hh(i, 3, 7) > 1.1 - u * 0.9) continue; F.dot(cx + cos(a) * d, y, i % 3 ? 'violet2' : 'violet0'); }
  const S = [[-17, 0, 0], [17, 0, 1], [-6, 6, 2], [6, 5, 3]]; for (const [x, y, i] of S) { const f = cl(v * 1.2 - i * 0.05), b = sin(f * PI) * (i % 2 ? 0.5 : -0.5), bounce = f > 0.98 ? 0 : Math.abs(sin(f * PI * 1.5)) * 4 * (1 - f); stick(mix(cx + x, cx - 19 + [0, 3, 1, 2][i] * 12.5, f), mix(by + y, gy - 9, f) - bounce, 22, PI / 2 + b + mix(0, (hh(i, 2, 5) - 0.5) * 0.24 + 0.12, f), mix(1, 0.44, f), ST[i], C.crimson); }
  { const f = cl(v * 1.3 - 0.3); stick(mix(cx, cx - 1, f), mix(by - 3, gy - 9, f), 31, mix(-0.6, -0.4, f), mix(1, 0.5, f), C.crimson, C.goldD); }
  { const y = mix(by + 8, gy - 3, v); thread(F, [[cx - 24, y], [cx - 9, y + 3 - v * 2], [cx + 8, y + 2 - v], [cx + 25, y - 1 + v], [cx + 31, y + 1]]); } return F.frame(cx, gy);
}

// It was only ever coats. They sink into each other, the sleeves spread out, the hats roll away, and the shoes are left standing.
function guest(u) {
  const F = new Fig(140, 116), cx = 58, gy = 110, v = ease(u), GREY = mat('slate', 1, 3, 4, 6, 7), BRN = mat('wood', 0, 2, 3, 5, 6), RED = mat('crimson', 1, 3, 4, 6, 7), SND = mat('sand', 1, 2, 4, 5, 7), FUR = mat('shroud', 0, 1, 3, 4, 6), LIN = mat('ink', 7, 5, 3, 2);
  for (const [d, a, M] of [[-34, -0.2, C.leather], [35, 0.15, C.crimsonD], [44, -0.1, C.inkD], [-43, 0.1, C.brown]]) { const f = cl(v * 1.3 - 0.1), fx = cx + d * mix(0.7, 1, f), g = gy - (1 - f) * 2; F.piece(poly([[fx - 4, g - 7], [fx + 1.6, g - 7.4], [fx + 5, g - 4], [fx + 9, g - 2.4 + a], [fx + 9, g], [fx - 1, g], [fx - 1, g - 1], [fx - 4, g]], { r: 0.8 }), M, { bev: 2 }); F.piece(ell([fx - 1.2, g - 7], 2.6, 1.1), C.inkD, { cast: 0, flat: true }); }
  const slv = (o, e, h, M, CF) => { const n = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, q = [(h[0] - e[0]) / n, (h[1] - e[1]) / n], w = [-q[1], q[0]], p = (a, b) => [h[0] + q[0] * a + w[0] * b, h[1] + q[1] * a + w[1] * b], t = mix(4.8, 3.6, v); const id = F.piece(chain([[...o, t + 0.8], [...e, t], [...h, t]]), M, { bev: 3.4 }); F.fold([lerp(o, e, 0.2), e, lerp(e, h, 0.8)], 1, id); F.piece(poly([p(-5, -t - 0.8), p(1, -t - 1), p(1, t + 1), p(-5, t + 0.8)], { r: 0.6 }), CF, { bev: 1.8 }); F.piece(ell(p(1.2, 0), t * 0.9, 1.9, Math.atan2(w[1], w[0])), LIN, { cast: 0 }); };
  const heap = (y0, hgt, w0, w1, M, D, dx, sd) => { const y1 = y0 + hgt, x = cx + dx, id = F.piece(poly([[x - w0 * 0.5, y0 + 1], [x - w0 * 0.1, y0 - 1.4], [x + w0 * 0.5, y0 + 1], [x + w0, y0 + hgt * 0.34], [x + w1, y1 - 3], [x + w1 * 0.6, y1], [x + w1 * 0.1, y1 - 1.6], [x - w1 * 0.5, y1 + 0.6], [x - w1, y1 - 2], [x - w0, y0 + hgt * 0.34]], { r: 3 }), M, { bev: 6 }); for (let i = 0; i < 5; i++) { const q = -0.8 + i * 0.4 + hh(i, sd, 3) * 0.1; F.fold([[x + w0 * q * 0.7, y0 + hgt * 0.3], [x + w1 * (q + 0.06), y1 - 2]], i % 2 ? 1 : -1, id); } F.line([[x + 2, y0 + 3], [x + 4, y0 + hgt * 0.6], [x + 9, y1 - 2]], D, id); for (let i = 0; i < 3; i++) F.dot(x + 6 + i * 1.6, y0 + hgt * (0.35 + i * 0.2), 'gold1', id); return id; };
  const s1 = mix(gy - 36, gy - 15, v), s2 = mix(gy - 56, gy - 21, v), s3 = mix(gy - 74, gy - 27, v);
  slv([cx + 17, s1 + 5], [cx + mix(27, 31, v), mix(s1 + 8, gy - 8, v)], [cx + mix(30, 45, v), mix(s1 + 22, gy - 6, v)], GREY, C.slateD); heap(s1, gy - s1, 24, 29 + v * 4, GREY, 'slate8', 0, 1); slv([cx - 18, s1 + 6], [cx - mix(27, 30, v), mix(s1 + 14, gy - 7, v)], [cx - mix(28, 42, v), gy - mix(9, 4, v)], GREY, C.slateD);
  heap(s2, mix(32, 13, v), 19, 25 + v * 2, BRN, 'wood8', -2, 2); for (let i = 0; i < 10; i++) F.piece(ell([cx - 25 + i * 5.2, s2 + mix(32, 12.4, v) - Math.abs(i - 5) * 0.4 + (i % 2)], 3, mix(2.6, 2, v)), FUR, { cast: 0, bev: 1.6 }); slv([cx - 15, s2 + 5], [cx - 27, mix(s2 + 12, gy - 15, v)], [cx - mix(29, 35, v), mix(s2 + 25, gy - 12, v)], BRN, FUR);
  heap(s3, mix(32, 11, v), 13, 18 + v, RED, 'crimson8', 2 + v * 2, 3); slv([cx + 13, s3 + 5], [cx + mix(23, 25, v), mix(s3 + 13, gy - 21, v)], [cx + mix(29, 33, v), mix(s3 + 28, gy - 14, v)], RED, C.goldD); slv([cx - 8, s3 + 5], [cx - 17, mix(s3 + 10, s3 + 5, v)], [cx - 22, mix(s3 + 20, gy - 18, v)], SND, C.leather);
  F.piece(chain([[cx - 9, s3 + 1, 2.6], [cx + 1, s3 - 1, 3], [cx + 11, s3 + 1, 2.6], [cx + 16 + v * 3, s3 + 5, 2]]), SND, { bev: 2 });
  for (const [d, q, r, M, h, B, tx, ta] of [[1, 3, 14, C.inkD, 9, C.crimson, -3, 0.12], [2, 12, 11.4, C.leatherD, 8, C.goldD, 38, 1.5], [0, 20, 9, C.slateD, 8, C.crimsonD, -42, -1.9]]) { const f = cl(v * 1.25 - 0.1), air = sin(f * PI) * 12 * (q > 3 ? 1 : 0), X = mix(cx + d, cx + tx, f), Y = mix(s3 - q, q > 3 ? gy - r * 0.62 : s3 - 1, f) - air, a = ta * f, p = (i, j) => [X + i * cos(a) - j * sin(a), Y + i * sin(a) + j * cos(a)]; F.piece(ell([X, Y], r, 3, a), M, { bev: 1.8 }); const id = F.piece(poly([p(-r * 0.58, -0.6), p(-r * 0.52, -h), p(-r * 0.1, -h - 1), p(r * 0.5, -h), p(r * 0.58, -0.6)], { r: 0.8 }), M, { bev: 3 }); F.piece(chain([[...p(-r * 0.56, -2.2), 1.3], [...p(r * 0.56, -2.2), 1.3]]), B, { cast: 0, on: id }); }
  { const f = ease(cl(u * 1.1)), x = mix(cx + 14, cx + 20, f) + sin(u * 8) * 5 * (1 - f), y = mix(s3 - 30, gy - 30, f); F.piece(chain([[x - 6, y + 2, 0.6], [x, y - 1, 1.5], [x + 7, y, 0.5]]), C.cream, { bev: 1.4 }); } return F.frame(cx, gy);
}

const six = (fn) => () => US.map(fn);
export const DIES = {
  vacancy: six(vacancy), borrowed: six(borrowed), remainder: six(remainder), guest: six(guest),
  // the heap of lanterns: its legs go out from under it, and it goes dark lamp by lamp (the last ones go out in the game, `out` in END)
  leftlit: (fn) => () => [0.2, 0.62, 1].map((v) => fn(0, -1, { sink: ease(v), out: v * 3 })),
  // the stone: the threads are cut, it drops onto its point, and goes over
  weight: (fn) => () => { const d = (o) => () => fn(0, -1, o), R = d({ cut: 1 })(); return [d({ cut: 1, low: 8 })(), posedFrame(d({ cut: 1, low: 10, dead: 1 }), R, { rot: -0.62, dx: -4, dy: 4 }), posedFrame(d({ cut: 1, low: 10, dead: 1 }), R, { rot: -1.4, dx: -8, dy: 2 })]; },
  // the door: it comes open as it falls, and lies there as a hole in the floor
  wdoor: (fn) => () => { const d = (op) => () => fn(0, -1, { op }), R = d(0.3)(); return [posedFrame(d(0.45), R, { rot: -0.3, dx: -2 }), posedFrame(d(0.75), R, { rot: -0.9, dx: -4 }), posedFrame(d(1), R, { rot: -1.45, dx: -6, dy: 2 })]; },
};
