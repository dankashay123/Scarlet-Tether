// Round 276: a second look at the seven older premium skins, beside the four grand ones. Each keeps its outline and gets one more thing that is
// its own and that moves: a second pair of wings and an orrery, a ring of wreckage round the dead sun, jellyfish ribbons, a lantern on the
// scythe, an outer wheel, light running along the swords, a broken iron wheel that burns.
// MORE[id]: `back0` before the skin's own back, `back1` after it, `body1` and `head1` after its body and head, `post1` after its post.
import { chain, ell, poly, ring, tone, glow, C, sin, cos, PI, lerp } from './kit.mjs';
import { PM, PREMIUM, downWing, flame, GREEN, FIRE } from './premium.mjs';

const TAU = PI * 2;
// n things on a tilted circle round c; the far half is drawn behind the figure, the near half in front of it.
const orbit = (n, t, c, rx, ry, tilt, front, draw) => { for (let i = 0; i < n; i++) { const a = TAU * (i / n + t / n), s = sin(a); if ((s > 0) !== front) continue; const u = cos(a) * rx, v = s * ry; draw(c[0] + u * cos(tilt) - v * sin(tilt), c[1] + u * sin(tilt) + v * cos(tilt), i, s); } };
const arcLine = (F, c, rx, ry, tilt, a0, a1, n, r, M, o) => F.piece(chain(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, u = cos(a) * rx, v = sin(a) * ry; return [c[0] + u * cos(tilt) - v * sin(tilt), c[1] + u * sin(tilt) + v * cos(tilt), r]; })), M, { cast: 0, ...o });
// A ribbon that hangs and streams: from p, l long, w wide at the top; q how fast the figure goes.
const ribbon = (F, p, l, w, t, s, q, M, o = {}) => { const g = Math.max(0, q), P = []; for (let i = 0; i <= 6; i++) { const u = i / 6, a = TAU * (t + s - u * 0.55); P.push([p[0] + (o.out || 0) * u * l - g * l * u * 0.62 + sin(a) * 2.2 * u, p[1] + l * u * (1 - 0.34 * Math.min(1, g)) + cos(a) * 0.8 * u * g, Math.max(0.5, w * (1 - u * (o.taper ?? 0.45)))]); } const id = F.piece(chain(P), M, { shift: o.sf || 0, bev: 1.2 }); return [P, id]; };
const OR = (J) => [J.hx - 0.6, J.hy - 13.2 + sin(TAU * J.t) * 0.7];
const planets = (J, front) => orbit(3, J.t, OR(J), 17, 4.4, -0.42, front, (x, y, i) => { J.F.piece(ell([x, y], [2, 1.5, 1.7][i]), [PM.eSilver, PM.eLight, PM.eLilac][i], { cast: 0 }); J.F.dot(x - 0.5, y - 0.6, 'white'); });
const shards = (J, front) => orbit(5, J.t, [J.cx + 0.6 + J.X, 40 + J.B], 25, 6.4, 0.16, front, (x, y, i, s) => { const k = 0.8 + s * 0.24, h = [5.4, 3.6, 4.6, 3.2, 5][i] * k, w = [2.4, 1.9, 2, 1.7, 2.3][i] * k, id = J.F.piece(poly([[x - w, y - h * 0.1], [x - w * 0.2, y - h], [x + w, y - h * 0.3], [x + w * 0.4, y + h * 0.9]]), PM.vGlass, { cast: 0, bev: 1.2 }); J.F.line([[x - w * 0.2, y - h * 0.8], [x + w * 0.3, y + h * 0.7]], i % 2 ? 'gold1' : 'rose1', id); });
const SWORDS = (J) => { const { cx, X, B: b, t, q } = J, c = [cx - 0.6 + X, 30 + b], fold = Math.max(0, q) * 0.16, L = []; [[0.16, 1], [-0.34, 0], [-0.86, 0]].forEach(([a], i) => { for (const m of [1, -1]) { const u = a - 0.02 + sin(TAU * (t + i * 0.12 + (m > 0 ? 0.5 : 0))) * 0.03; L.push([c, m > 0 ? u : PI - u + fold * (3 - i), 11 + sin(TAU * (t + i * 0.2)) * 0.8, (m > 0 ? 20 : 24) - (i === 0 ? 3 : 0), i, m]); } }); return L; }; // where its swords stand (as in premium.mjs)

export const MORE = {
  enlightened: {
    back0: (J) => { const { F, cx, X, B: b, q, t } = J, w = { prim: PM.eVane, sec: PM.eVane, cov: PM.eDown }; // a second, smaller pair hangs from the hips like a mantle
      downWing(F, [cx + 3 + X, 39 + b], 1, t - 0.2, { ...w, a: -0.62, k: 0.56, q: -q * 0.3, far: true }); downWing(F, [cx - 3 + X, 39 + b], -1, t - 0.14, { ...w, a: -0.66, k: 0.76, q: q * 1.5 }); },
    back1: (J) => { const { F, t } = J, c = OR(J); arcLine(F, c, 17, 4.4, -0.42, 0, TAU, 28, 0.55, tone('violet', 'violet2', 'violet2', 'violet2', 'violet3', 'violet3'), { flat: true, line: false }); planets(J, false); const k = Math.floor(t * 8) & 7; F.dot(c[0] - 15 + k, c[1] + 6 - k * 0.7, 'white'); },
    body1: (J) => { const { F, cx, X, B: b, q, t } = J, x = cx + 1.2 + X, y = 33 + b; // a silver crescent on the breast, and two long stoles with a star at the end of each
      const id = F.piece(poly([[x - 4.4, y - 2.4], [x - 3.4, y + 1.6], [x, y + 3.4], [x + 3.6, y + 1.4], [x + 4.6, y - 2.6], [x + 2.2, y + 0.4], [x, y + 1], [x - 2.2, y + 0.4]], { r: 0.2 }), PM.eSilver, { bev: 1.2 }); F.dot(x, y - 1.6, 'white', id);
      for (const [u, l, s] of [[-6.8, 15, 0], [6, 12, 0.3]]) { const [P] = ribbon(F, [cx + u + X, 42 + b], l, 1.2, t, s, q, PM.eLilac, { sf: u > 0 ? 1 : 0 }), e = P[6]; F.dot(e[0], e[1] + 1, 'violet0'); F.dot(e[0] - 1, e[1], 'violet1'); F.dot(e[0] + 1, e[1], 'violet1'); F.dot(e[0], e[1], 'white'); F.dot(P[3][0], P[3][1], 'violet2'); } },
    head1: (J) => planets(J, true),
  },
  void: {
    back0: (J) => { const c = [J.hx - 1, J.hy - 3]; arcLine(J.F, c, 29, 5, -0.24, PI, TAU, 18, 0.9, tone('rose', 'rose2', 'rose2', 'rose3', 'rose3', 'rose4'), { flat: true, line: 'rose4' }); shards(J, false); },
    back1: (J) => { const { F, hx, hy, t } = J, c = [hx - 1, hy - 3]; // what the dead sun has pulled apart runs round it, hot on the near side
      arcLine(F, c, 29, 5, -0.24, 0, PI, 20, 1.1, tone('rose', 'rose1', 'rose1', 'rose2', 'rose2', 'rose3'), { flat: true, line: 'rose4' }); arcLine(F, c, 27, 4, -0.24, 0.1, PI - 0.1, 18, 0.5, tone('gold', 'gold0', 'gold0', 'gold1', 'gold1', 'gold2'), { flat: true, line: false });
      orbit(9, t, c, 29, 5, -0.24, true, (x, y, i) => { F.dot(x, y, i % 3 ? 'white' : 'gold0'); F.dot(x - 1, y, 'rose0'); }); },
    head1: (J) => shards(J, true),
  },
  psychedelic: {
    back0: (J) => { const { F, hx, hy, t, q, sway } = J, y = hy - 5, c = hx - 0.8 - sway * 0.3; // jellyfish ribbons hang from under the cap to the knees, their colours running
      for (const [u, l, s, o] of [[-13, 40, 0, -0.16], [-9, 47, 0.28, -0.08], [-5, 44, 0.55, -0.02], [9, 42, 0.14, 0.1], [13, 35, 0.7, 0.18]]) ribbon(F, [c + u, y], l, 2.1, t, s, q * 0.8, PM.pRun, { out: o, sf: u > 0 ? 1 : 0 }); },
    head1: (J) => { const { F, hx, hy, t, sway } = J, y = hy - 6.6, c = hx - 0.8 - sway * 0.3; // three young ones have come up through the cap
      for (const [u, v, h, r, M1, s] of [[-8.6, -11.4, 5, 3, PM.pRim, 0], [6.4, -12.6, 4, 2.4, PM.pRim, 0.3], [-1.8, -13.4, 7.4, 3.8, PM.pCap, 0.6]]) { const g = h + sin(TAU * (t + s)) * 0.7, x = c + u, b = y + v, lx = sway * 0.3 + sin(TAU * (t + s)) * 0.5; F.piece(chain([[x, b + 1, 1.1], [x + lx, b - g, 0.9]]), PM.pStem, { cast: 0 }); F.piece(poly([[x + lx - r, b - g + 0.4], [x + lx - r * 0.7, b - g - r * 0.8], [x + lx, b - g - r * 1.15], [x + lx + r * 0.7, b - g - r * 0.8], [x + lx + r, b - g + 0.4]], { r: 0.5 }), M1, { cast: 0, bev: 1.8 }); F.dot(x + lx - 1, b - g - r * 0.6, 'white'); F.dot(x + lx + 1, b - g - r * 0.3, 'gold0'); } },
  },
  dread: {
    back1: (J) => { const { F, cx, X, B: b, t, q } = J, p = [cx - 14.4 + X, 8.6 + b], s = sin(TAU * t) * 1.5 - Math.max(0, q) * 5, e = [p[0] + s, p[1] + 9 - Math.max(0, q) * 2]; // a lantern of finger bones on a chain from the scythe's point
      for (let i = 1; i < 5; i++) { const u = i / 5; F.piece(ell([p[0] + s * u * u, p[1] + (e[1] - p[1]) * u], i % 2 ? 1.3 : 0.8, 1.2), PM.dSteel, { cast: 0 }); }
      const x = e[0], y = e[1]; F.piece(poly([[x - 4.2, y + 2], [x + 4.2, y + 2], [x + 4.6, y + 11], [x - 4.6, y + 11]], { r: 0.6 }), tone('ink', 'ink1', 'ink1', 'ink0', 'ink0', 'ink0'), { flat: true }); flame(F, x, y + 10, 8.6, 2.9, t, 0.4, GREEN); F.piece(poly([[x - 5.4, y + 2.6], [x - 1.6, y - 1.6], [x + 1.6, y - 1.6], [x + 5.4, y + 2.6]]), PM.dSteel, { cast: 0, bev: 1.4 }); for (const u of [-4.2, 4.2]) F.piece(chain([[x + u, y + 2.6, 0.9], [x + u * 1.16, y + 6.6, 0.6], [x + u, y + 11, 0.9]]), PM.dBone, { cast: 0 }); F.piece(chain([[x - 4.8, y + 11.4, 1.1], [x + 4.8, y + 11.4, 1.1]]), PM.dSteel, { cast: 0 });
      // what it has taken rises out of the shroud
      for (let i = 0; i < 4; i++) { const u = (i / 4 + t) % 1, g = Math.max(0, q), sx = cx + X + [-17, -11, 13, 18][i] - g * 12 * u + sin(TAU * (u * 1.5 + i * 0.3)) * 2.4, sy = b + 58 - u * 34; if (u > 0.06) flame(F, sx, sy, 9 * (1 - u * 0.55), 2.2 * (1 - u * 0.5), t, i * 0.27, GREEN, sin(TAU * (u + i * 0.2)) * 2 - g * 2); } },
  },
  radiant: {
    back0: (J) => { const { F, hx, hy, t } = J, c = [hx - 1, hy - 1.6]; // an outer hoop that turns against the wheel, with small suns on it, and long rays between
      for (let i = 0; i < 12; i++) { const a = TAU * (i / 12 - t / 12), r = (i % 2 ? 31.4 : 35) + sin(TAU * (t + i * 0.25)) * 1.2, w = 0.032, p = (R, d) => [c[0] + cos(a + d) * R, c[1] + sin(a + d) * R]; F.piece(poly([p(24, -w * 1.6), p(r, 0), p(24, w * 1.6)]), i % 2 ? PM.rGoldD : PM.rGold, { cast: 0 }); }
      F.piece(ring(c, 28.6, 28.6, 1.6), PM.rGoldD, { cast: 0 }); for (let i = 0; i < 6; i++) { const a = TAU * ((i + 0.5) / 6 - t / 6), x = c[0] + cos(a) * 28.6, y = c[1] + sin(a) * 28.6; F.piece(ell([x, y], 2.5), PM.rGold, { cast: 0 }); F.piece(ell([x, y], 1.2), PM.rSun, { cast: 0, line: false }); } },
  },
  divine: {
    back0: (J) => { const { F, cx, X, B: b, t, q } = J, c = [cx - 0.6 + X, 29 + b]; // a great hoop behind the swords, cracked, and mended stones that hang in its gaps
      const g = TAU / 6; for (let i = 0; i < 6; i++) { const a = g * (i + t) + 0.12; arcLine(F, c, 27, 27, 0, a, a + g - 0.46, 8, 1.1, PM.hGold); const e = a + g - 0.28, x = c[0] + cos(e) * 27, y = c[1] + sin(e) * 27, id = F.piece(poly([[x - 2.6, y - 1], [x - 0.6, y - 2.8], [x + 2.6, y - 1.2], [x + 1.6, y + 2.2], [x - 1.6, y + 2.4]], { r: 0.2 }), PM.hStone, { cast: 0, bev: 1.3 }); F.line([[x - 1.6, y - 1.4], [x + 0.2, y + 0.2], [x - 0.2, y + 2]], 'gold2', id); }
      for (const [u, l, s, sf] of [[-8, 30, 0, 0], [8, 26, 0.4, 1]]) { const [P, id] = ribbon(F, [cx + u + X, 31 + b], l, 3, t, s, q, PM.hCloak, { out: u > 0 ? 0.3 : -0.36, sf, taper: -0.3 }); for (const k of [4, 5]) { const [x, y] = P[k]; F.line([[x, y - 1.6], [x, y + 1.6]], 'gold2', id); F.line([[x - 1.2, y - 0.4], [x + 1.2, y - 0.4]], 'gold2', id); } F.piece(chain([[P[6][0] - 3, P[6][1] + 2.6, 0.9], [P[6][0] + 3, P[6][1] + 2.6, 0.9]]), PM.hGold, { cast: 0, shift: sf }); } },
    back1: (J) => { for (const [c, a, r, l, i, m] of SWORDS(J)) { const u = ((J.t + i * 0.17 + (m > 0 ? 0.5 : 0)) % 1) * 1.4; if (u > 1) continue; const R = r + 4 + u * (l - 7), x = c[0] + cos(a) * R, y = c[1] + sin(a) * R * 1; J.F.dot(x, y, 'white'); J.F.dot(x - cos(a) * 1.2, y - sin(a) * 1.2, 'white'); J.F.dot(x - sin(a), y + cos(a), 'sea0'); J.F.dot(x + sin(a), y - cos(a), 'sea0'); } }, // light runs out along the blades
  },
  demonic: {
    back0: (J) => { const { F, hx, hy, t, q } = J, c = [hx - 0.8, hy - 4], a0 = -PI * 1.04, a1 = -PI * 0.1; // half a wheel of black iron, the rest torn off; its rim burns
      for (let i = 0; i < 9; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / 9; flame(F, c[0] + cos(a) * 21.4, c[1] + sin(a) * 21.4 + 1.6, 7.4 + (i % 3) * 1.8, 2.9, t, i * 0.21, FIRE, cos(a) * 2.6 - Math.max(0, q) * 4); }
      arcLine(F, c, 21, 21, 0, a0, a1, 22, 2.1, PM.mIron, { bev: 1.6 }); arcLine(F, c, 21, 21, 0, a0 + 0.06, a1 - 0.06, 22, 0.6, PM.mHot, { line: false }); for (let i = 0; i < 5; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / 5, p = (R, d) => [c[0] + cos(a + d) * R, c[1] + sin(a + d) * R]; F.piece(poly([p(20, -0.12), p(27.6, 0), p(20, 0.12)]), PM.mIron, { cast: 0, bev: 1 }); }
      for (const [a, s, n] of [[a0, 0.1, 5], [a1, 0.5, 4]]) { const p = [c[0] + cos(a) * 21, c[1] + sin(a) * 21]; for (let i = 0; i < n; i++) { const u = (i + 1) / n, d = sin(TAU * (t + s - u * 0.3)) * 1.8 * u - Math.max(0, q) * 7 * u; F.piece(ell([p[0] + d, p[1] + 2 + i * 3.1], i % 2 ? 0.9 : 1.7, 1.9), i === n - 1 ? PM.mLava : PM.mIron, { cast: 0 }); } } },
    back1: (J) => { const { F, cx, X, B: b, t, q } = J, s = sin(TAU * t) * 2.4, u = Math.max(0, q) * 6; flame(F, cx - 24 - u + X, 40 + b + s - u * 0.5, 9, 3, t, 0.5, FIRE, -1 - u * 0.5); // the tail's barb is alight; cinders rise
      for (let i = 0; i < 8; i++) { const v = (i / 8 + t) % 1, x = cx + X + [-26, -18, -12, 12, 18, 25, -22, 20][i] - Math.max(0, q) * 12 * v + sin(TAU * (v + i * 0.3)) * 1.8, y = b + 58 - v * 56; F.dot(x, y, v < 0.3 ? 'gold0' : v < 0.65 ? 'ember1' : 'ember3'); if (v < 0.5) F.dot(x, y + 1, 'ember2'); } },
  },
};
for (const [id, M] of Object.entries(MORE)) { const P = PREMIUM[id], { back, body, head, post } = P;
  Object.assign(P, { back: (J) => { if (M.back0) M.back0(J); back(J); if (M.back1) M.back1(J); }, body: (J) => { if (body) body(J); if (M.body1) M.body1(J); }, head: (J) => { head(J); if (M.head1) M.head1(J); }, post: (J, out) => { if (post) post(J, out); if (M.post1) M.post1(J, out); } }); }
