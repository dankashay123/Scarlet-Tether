// Round 273: hands with every finger drawn, and sleeves with an elbow and an opening, for the big beings of the House Above (tools/models/above.mjs, joist.mjs).
import { chain, ell, poly, join, joint, lerp, sin, cos, mat } from './kit.mjs';
// A hand at p (the middle of the palm), pointing along a. o: k (1: a palm 9 px across), s (+1 / -1: which side the thumb is on), pose (open, grip, point, rest, spread, pinch), wag (0 to 1, moves the fingers), shift.
const POSE = { // for each finger, from the thumb side out: how far it spreads (radians), how much it bends, its length
  open: [[-0.26, 0.1, 9.4], [-0.06, 0.06, 10.6], [0.14, 0.1, 10], [0.36, 0.18, 8]], spread: [[-0.42, 0.22, 10], [-0.12, 0.12, 11.4], [0.18, 0.12, 11], [0.52, 0.24, 9]],
  rest: [[-0.12, 0.5, 8.4], [0, 0.6, 9.4], [0.1, 0.7, 9], [0.22, 0.85, 7.4]], point: [[-0.08, 0.04, 11], [0, 2.2, 6.4], [0.06, 2.3, 6], [0.14, 2.4, 5]], pinch: [[-0.62, 0.5, 9.6], [0.02, 0.16, 10.4], [0.26, 0.16, 9.8], [0.52, 0.2, 8.2]],
};
export function hand5(F, p, a, M, o = {}) {
  const k = o.k || 1, s = o.s || 1, P = (u, v) => [p[0] + (cos(a) * u - sin(a) * v * s) * k, p[1] + (sin(a) * u + cos(a) * v * s) * k], sh = o.shift || 0, w = o.wag || 0;
  if (o.pose === 'grip') { // round a shaft that runs across the palm
    F.piece(ell(P(0, 0), 4.8 * k, 4.4 * k, a), M, { bev: 3 * k, shift: sh }); for (let i = 3; i >= 0; i--) { const v = -3.5 + i * 2.45; F.piece(chain([[...P(2.2, v), 1.35 * k], [...P(4.6, v + 0.1), 1.45 * k], [...P(3.4, v + 0.2), 1.1 * k]]), M, { bev: 1.3 * k, shift: sh, cast: 0 }); }
    F.piece(chain([[...P(-1.2, -4.2), 1.7 * k], [...P(2.6, -5), 1.4 * k], [...P(5, -4), 1.1 * k]]), M, { bev: 1.4 * k, shift: sh }); return; }
  const L = POSE[o.pose || 'open'];
  for (let i = 3; i >= 0; i--) { const fine = k < 1.3, [q0, b, l] = L[i], q = fine ? q0 * 1.45 : q0, v = (-3.4 + i * 2.3) * (fine ? 1.12 : 1), b1 = b + sin(w * 6.283 + i) * 0.12, r = fine ? [1.5, 1.3, 1.1, 0.75] : [1.75, 1.55, 1.35, 0.95], g = [P(2.6, v)]; let u = 2.6, z = v, c = q; for (const f of [0.42, 0.33, 0.25]) { c += b1 * (f > 0.4 ? 0.4 : 1) * 0.9; u += cos(c) * l * f; z += sin(c) * l * f; g.push(P(u, z)); }
    const id = F.piece(chain(g.map(([x, y], j) => [x, y, r[j] * k])), M, { bev: 1.5 * k, shift: sh + (i === 3 ? 0 : 0), cast: 0 }); if (k > 1.15) F.line([lerp(g[1], g[2], 0.0), lerp(g[1], g[2], 0.25)], 1, id); if (o.nail) F.dot(g[3][0] - 0.5, g[3][1] - 0.5, o.nail, id); }
  F.piece(join(ell(P(0, 0), 4.9 * k, 4.5 * k, a), ell(P(1.6, 0), 3.6 * k, 4.9 * k, a), chain([[...P(-2, 0), 3 * k], [...P(-5.4, 0), 2.7 * k]])), M, { bev: 3.4 * k, shift: sh, cast: 0 });
  for (let i = 0; i < 4; i++) { const v = -3.3 + i * 2.2; if (k > 1.3) F.fold([P(1.2, v), P(3, v)], 1); } // the bones under the glove
  { const pp = o.pose, T = pp === 'point' || pp === 'rest' ? [[-1.6, -3.4, 2.1], [1.6, -5.6, 1.7], [5, -4.8, 1.2]] : pp === 'pinch' ? [[-1.6, -3.4, 2.1], [2.6, -8, 1.7], [8.4, -8.6, 1.1]] : [[-1.6, -3.2, 2.2], [0.8, -7, 1.8], [4.2, -9.6, 1.2]]; F.piece(chain(T.map(([u, v, r]) => [...P(u, v), r * k])), M, { bev: 1.6 * k, shift: sh }); }
}
// An arm in a wide sleeve from the shoulder to a hand at h. The elbow always goes back and down (`side` 1, facing right). o: M, lin (its lining, seen in the opening), trim, r [shoulder, elbow], w (half the opening), drop (how far its lower lip hangs), len, gap (from the lip to the palm), hand(F, h, angle): draws the hand, under (a second, narrow sleeve inside).
export function sleeve(F, sh, h, o) {
  const [r0, r1] = o.r || [6, 4.6], D = Math.hypot(h[0] - sh[0], h[1] - sh[1]), [l1, l2] = o.len || [D * 0.56, D * 0.56], e = joint(sh, h, l1, l2, o.side ?? 1), d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / d, (h[1] - e[1]) / d], a = Math.atan2(u[1], u[0]), sf = o.shift || 0;
  let n = [-u[1], u[0]]; if (n[1] < 0 || (Math.abs(n[1]) < 0.15 && n[0] > 0)) n = [-n[0], -n[1]]; // n: the side that hangs
  const gap = o.gap ?? 7, m = [h[0] - u[0] * gap, h[1] - u[1] * gap], w = o.w || 8, dr = o.drop ?? 4, up = [m[0] - n[0] * w * 0.72, m[1] - n[1] * w * 0.72], lo = [m[0] + n[0] * w - u[0] * dr * 0.6, m[1] + n[1] * w + dr], B = lerp(e, m, 0.5);
  F.limb(() => {
    const id = F.piece(join(chain([[...sh, r0], [...lerp(sh, e, 0.55), (r0 + r1) / 2 + 0.4], [...e, r1 + 0.4]]), poly([[e[0] - n[0] * r1, e[1] - n[1] * r1], up, lo, [B[0] + n[0] * w * 0.72, B[1] + n[1] * w * 0.72 + dr * 0.3], [e[0] + n[0] * r1, e[1] + n[1] * r1]], { r: 1.2 }), chain([[...e, r1 + 0.4], [...lerp(e, m, 0.7), r1 * 0.9]])), o.M, { bev: o.bev || 5, shift: sf });
    for (const q of [0.2, 0.55]) F.fold([lerp(e, sh, 0.12), lerp(B, lo, q)], 1, id); F.fold([[e[0] + n[0] * r1 * 0.5, e[1] + n[1] * r1 * 0.5], [lo[0] - u[0] * 3, lo[1] - u[1] * 3 - 1]], 1, id);
    if (o.trim) F.piece(chain([[up[0] - u[0] * 1.2, up[1] - u[1] * 1.2, o.tw || 1.1], [lo[0] - u[0] * 1.2, lo[1] - u[1] * 1.2, o.tw || 1.1]]), o.trim, { cast: 0, shift: sf, on: id, line: false });
  });
  const c = lerp(up, lo, 0.5), rot = Math.atan2(lo[1] - up[1], lo[0] - up[0]), R = Math.hypot(lo[0] - up[0], lo[1] - up[1]) / 2; F.piece(ell(c, R, Math.max(1.6, R * 0.34), rot), o.lin || mat('ink', 7, 5, 3, 2), { cast: 0, bev: 2, shift: sf });
  if (o.under) F.piece(chain([[...lerp(m, h, -0.1), o.ur || 3.4], [...lerp(m, h, 0.55), (o.ur || 3.4) * 0.9]]), o.under, { bev: 2, shift: sf, cast: 0 });
  if (o.hand) o.hand(h, a, e); return { e, a };
}
