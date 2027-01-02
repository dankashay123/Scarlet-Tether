// Round 282: the looks the Host of the Long Table gives: the halo `table` (part of the sheet `halos`), the portal `portal_table` (the cloth of the table
// lifted by two gloved hands; same frames as portals2.mjs) and the pet `sungoose` (drawn by pets.mjs).
import { Pic, curve, up, noise, cl, lerp, ease, mod, tone } from './portals.mjs';
import { chain, ell, poly, mat, C } from './kit.mjs';

const { abs, sin, cos, hypot, atan2, PI, max, min, round, floor, pow, sqrt } = Math, TAU = PI * 2, N = 12;
const W = 200, H = 186, CX = 100, FY = 176;
function table(i, kind, o) {
  const p = new Pic(W, H, CX, FY), ph = i / N * TAU, k = ease(o * 1.1), op = ease((o - 0.3) * 1.7), sky = kind === 'glow' ? ['gold1', 'ember2', 'crimson3', 'crimson4', 'ink2'] : ['crimson2', 'crimson3', 'crimson4', 'ink3', 'ink2'], top = -118 * k, half = 86;
  // the way through, under the table
  const gap = (y) => { const t = cl(y / top); return lerp(0, 31, op) * (t < 0.7 ? 1 - 0.1 * t : sqrt(cl(1 - ((t - 0.7) / 0.26) ** 2)) * 0.93); };
  if (op > 0) p.each((x, y) => (y < -1 && y > top * 0.95 && abs(x) < gap(y) + 3 ? up(i, kind, sky, x, y + 6) : null));
  // the cloth: folds from the table's edge to the floor, drawn aside in the middle
  p.each((x, y) => {
    const a = abs(x), s = x < 0 ? -1 : 1; if (a > half || y < top + 7 || y > 0) return null; const t = (y - top - 7) / (-top - 7 || 1), g = gap(y); if (a < g + sin(t * 9 + ph + s) * 0.9 * t * op) return null; const edge = 3 * noise(floor(a / 5), 3); if (y > -2 - edge * 0.5 && noise(floor(a / 3), 9) > 0.6) return null;
    const pinch = op * pow(cl(1 - abs(t - 0.44) * 2.4), 1.5), u = (a - g) / (half - g), f = mod((pow(u, 0.7 + 0.3 * pinch) * 9) + 0.14 * sin(t * 5 + ph + a * 0.06) * t, 1); let v = f < 0.16 ? 3.6 : f < 0.34 ? 2.4 : f < 0.72 ? (x < 0 ? 0.4 : 1) : 1.8; v += u > 0.86 ? 1.2 : 0; v += t < 0.06 ? 1.6 : 0; if (a < g + 1.6) return 'cloth0'; if (y > -11 && y < -8) return v > 2.5 ? 'crimson4' : 'crimson2'; if (y > -14 && y < -13) return 'gold3'; return tone('cloth', v);
  });
  // the table's edge, and what is laid on it
  p.each((x, y) => { const a = abs(x); if (a > half + 4 || y < top - 3 || y > top + 7) return null; const e = y - top; return e < -1 ? 'cloth0' : e < 1 ? 'cloth1' : e < 5 ? (mod(x + 300, 12) < 1 ? 'cloth4' : 'cloth2') : 'cloth4'; });
  const on = (x, w, h, fn, d = 0) => { const q = ease((k - 0.55 - d) * 3); if (q <= 0) return; const b = (1 - q) * -26; p.each((X, Y) => { const a = X - x, c = Y - (top - 3) - b; return a >= -w && a <= w && c <= 0 && c >= -h ? fn(a, -c) : null; }); };
  on(0, 21, 30, (a, c) => { if (c < 2) return abs(a) < 20 ? (c < 1 ? 'iron5' : 'iron2') : null; const r = hypot(a / 16, (c - 2) / 19); if (c > 21) return hypot(a, c - 23) < 2.6 ? (a < 0 ? 'gold0' : 'gold3') : null; return r < 1 ? (a < -6 && a > -9 && c > 6 && c < 16 ? 'white' : tone('iron', 1 + a * 0.12 - c * 0.04 + (r > 0.9 ? 1 : 0))) : null; }, 0.02);
  for (const s of [-1, 1]) { const st = s > 0 ? 2.3 : 0;
    on(s * 36, 9, 30, (a, c) => { const r = c < 2 ? 6 : c < 11 ? 1.2 : c < 24 ? 6.4 * sqrt(cl((c - 10) / 9)) : 0; return abs(a) <= r && r ? (c > 20 && c < 22 ? 'crimson2' : tone(s < 0 ? 'gold' : 'iron', 1.4 + a * 0.3)) : null; }, 0.06);
    on(s * 66, 16, 52, (a, c) => { const A = abs(a); if (c < 3) return A < 8 ? tone('gold', 2 + a * 0.2) : null; if (A < 1.6 && c < 30) return tone('gold', 1.6 + a); if (c > 13 && c < 30) { const Y = 15 + pow(A / 11, 2) * 9; if (A < 12.4 && abs(c - Y) < 1.5) return tone('gold', 2 + (Y - c)); } for (const q of [0, -11.5, 11.5]) { const b = q ? 25 : 30, d = a - q; if (abs(d) < 2 && c >= b && c < b + 11) return d < -0.6 ? 'bone0' : d < 1 ? 'bone1' : 'bone3'; const z = (c - b - 11) / 8, w = 2 * sin(cl(z * 1.2 + 0.1) * PI) * (1 - z * 0.3); if (z >= 0 && z < 1 && abs(d - z * 1.3 * sin(ph * 2 + st + q)) < w) return z < 0.45 && abs(d) < 1 ? 'gold0' : 'ember1'; } return null; }, 0.1); }
  p.ink();
  // two hands in white gloves have the hem; the sleeves are cut from the night
  if (op > 0.05) for (const s of [-1, 1]) { const g = gap(-62 * k), hx = s * (g + 6), hy = -60 * k + sin(ph + s) * 0.8, e = [s * 62, -74 * k], sh = [s * 92, -46 * k];
    p.limb([sh, e, [hx + s * 15, hy - 3]], (t) => (t < 0.3 ? lerp(2, 10, t / 0.3) : lerp(10, 7, (t - 0.3) / 0.7)), 'ink', { col: (u, l, lit) => (noise(floor(l / 2), floor(u * 5) + (s > 0 ? 7 : 0)) > 0.955 ? 'holy1' : lit > 0.5 ? 'violet4' : lit > 0 ? 'ink3' : 'ink1') });
    p.limb([[hx + s * 16, hy - 3], [hx + s * 10, hy - 2]], () => 7.6, 'cloth', { col: (u, l, lit) => (lit > 0.1 ? 'cloth1' : 'cloth3') }); p.limb([[hx + s * 10, hy - 2], [hx + s * 2, hy]], (t) => lerp(6, 7, t), 'cloth', { col: (u, l, lit) => (lit > 0.3 ? 'cloth0' : lit > -0.3 ? 'cloth1' : 'cloth3') });
    for (let q = 0; q < 4; q++) p.limb([[hx + s * 2, hy - 5 + q * 3.6], [hx - s * 5, hy - 5.6 + q * 4], [hx - s * (8 - abs(q - 1.4)), hy - 2 + q * 3.8]], () => 2.3, 'cloth', { col: (u, l, lit) => (lit > 0.2 ? 'white' : lit > -0.4 ? 'cloth1' : 'cloth4') }); p.limb([[hx + s * 5, hy - 5], [hx + s, hy - 11], [hx - s * 3, hy - 12]], () => 2.5, 'cloth', { col: (u, l, lit) => (lit > 0 ? 'cloth0' : 'cloth3') }); }
  // crumbs go on falling off the edge
  if (k > 0.9) for (let n = 0; n < 12; n++) { const u = mod(i / N + noise(n, 3), 1), x = (n - 5.5) * 15 + 2 * sin(n * 5), y = lerp(top + 6, -2, u * u); p.set(x, y, n % 3 ? 'sand1' : 'ember2'); if (n % 2) p.set(x + 1, y, 'sand3'); }
  return p;
}
// On the floor: a round white cloth with a red line, somebody's place laid on it.
const ground = (i) => new Pic(150, 46, 75, 23).each((x, y) => { const X = x / 74, Y = y / 22, r = hypot(X, Y), a = atan2(Y, X), t = i / 4; if (r > 0.97 + 0.03 * sin(a * 14)) return null; if (r > 0.86 && r < 0.9) return 'crimson3'; const f = mod(a / TAU * 22 + 0.1 * sin(t * TAU + r * 6), 1); return r > 0.5 ? (f < 0.2 ? 'cloth4' : r < 0.56 ? 'gold3' : noise(floor(x), floor(y)) > 0.5 ? null : 'cloth3') : mod(r * 7 - t, 1) < 0.3 ? 'ember3' : null; }).out();
const K = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i)), OPEN = [0.06, 0.2, 0.34, 0.48, 0.62, 0.75, 0.87, 0.96];
// The halo: a napkin folded the way the House folds them, seven white leaves round a gold ring, opening and closing.
export const haloTable = (F, t, { B, at, back, front, S }) => {
  const P = mat('cloth', 0, 0, 1, 3, 4), D = mat('cloth', 1, 2, 3, 4, 5), G = B('gold', 1, 2, 3, 5), A = Array.from({ length: 7 }, (_, i) => [i / 7 * TAU + PI / 2, i]).sort((a, b) => sin(a[0]) - sin(b[0]));
  const one = (a, i, M) => { const q = at(a), o = 4.6 + S(t, i / 7) * 1.3, l = 11.5 + S(t, i / 7 + 0.25) * 0.8, c = cos(a), e = [q[0] + c * (o + 2), q[1] - l + sin(a) * 1.6], w = 3.9 - abs(c) * 1.1, id = F.piece(poly([[q[0] - w, q[1] + 0.6], [q[0] - w * 1.05 + c * o * 0.45, q[1] - l * 0.5], e, [q[0] + w * 1.05 + c * o * 0.45, q[1] - l * 0.5], [q[0] + w, q[1] + 0.6]], { r: 0.5 }), M, { cast: 0, bev: 1.6 }); F.line([[q[0] + c * o * 0.2, q[1] - 2], [q[0] + c * o * 0.7, q[1] - l * 0.72]], M === D ? 'cloth5' : 'cloth3', id); F.dot(round(e[0] - c * 0.6), round(e[1] + 1.4), 'crimson2'); };
  for (const [a, i] of A) if (sin(a) < 0) one(a, i, D); back(F, D, 1.6); for (const [a, i] of A) if (sin(a) >= 0) one(a, i, P); front(F, G, 1.2);
};
// The Sunday Goose: roasted, trussed and got up again. It has paper frills on its ankles and no head, which has not slowed it.
const SKIN = mat('wood', 0, 1, 2, 4, 6), SKIND = mat('wood', 2, 3, 4, 6, 7), FRILL = mat('cloth', 0, 0, 1, 3, 4), STR = 'cloth1';
export const goose = (F, s, b, i, Q, T, STAND) => {
  const hop = STAND ? 0 : abs(sin(T * TAU)) * 1.2, [hx, hy] = Q.h ? [Q.h[0] * 0.5, Q.h[1] * 0.4] : [0, 0], y = -hop - 1;
  const leg = (x, p, far) => { const u = p < 0.5 ? 0 : (p - 0.5) * 2, d = STAND ? 0 : p < 0.5 ? 3.4 - 13.6 * p : -3.4 + 6.8 * u, e = STAND ? 0 : 3.4 * sin(u * PI), M = far ? SKIND : SKIN, k = [x + d * 0.5, 26 - e * 0.8];
    F.piece(chain([[k[0], k[1] + 1, 1.3], [x + d, 32 - e, 1.3], [x + d + 2.4, 32.4 - e, 1]]), C.bone, { cast: 0 }); F.piece(chain([[x, 20 + y, 4.2], [x + d * 0.2, 23 + y, 3.2], [k[0], k[1], 1.9]]), M, { bev: 1.8 });
    F.piece(poly([[k[0] - 3.4, k[1] + 3], [k[0] - 2, k[1] - 0.6], [k[0] + 2, k[1] - 0.6], [k[0] + 3.4, k[1] + 3], [k[0] + 1.2, k[1] + 2], [k[0], k[1] + 3.4], [k[0] - 1.2, k[1] + 2]]), FRILL, { cast: 0, shift: far ? 1 : 0 }); };
  leg(12.5, (T + 0.5) % 1, true);
  F.piece(poly([[6, 12 + y], [0.6, 10.6 + y - s * 0.6], [1.4, 14 + y], [0.8, 16.4 + y], [6, 16.6 + y]], { r: 0.6 }), SKIND, { bev: 1 }); // the parson's nose
  F.piece(poly([[4, 13 + y], [8, 10.4 + y], [14, 10.6 + y], [20, 8.2 + y], [25, 9.8 + y], [27.6, 14 + y], [26, 18.6 + y], [20, 21.6 + y], [11, 21 + y], [5.4, 18 + y]], { r: 2 }), SKIN, { bev: 4 }); // the bird
  for (const x of [20, 21, 22]) F.dot(x, round(9.4 + y), 'gold1'); // glazed
  F.piece(chain([[24.4, 12 + y, 3], [28.4 + hx, 9 + y + hy, 2.2], [29.6 + hx, 5.6 + y + hy, 1.8]]), SKIN, { bev: 1.4 }); F.piece(ell([30 + hx, 3.8 + y + hy], 1.8, 1.3), C.bone, { cast: 0 }); // where the neck ends
  for (const L of [[[9.4, 10.6 + y], [8, 15 + y], [9.4, 20 + y]], [[22.4, 8.6 + y], [24, 14 + y], [22.6, 20.4 + y]]]) F.line(L, STR);
  leg(17.5, T % 1, false); const w = s * 2.2; F.piece(chain([[20.6, 12.6 + y, 2.3], [14, 14 + y - w * 0.4, 2.3], [9.4, 12.6 + y - w, 1.3]]), SKIN, { bev: 1.6 }); // a wing, folded under
  for (const [x, v] of [[11, 0], [16, 0.4]]) { const q = (T + i * 0.13 + v) % 1, Y = 6 + y - q * 5; if (q < 0.8) { F.dot(x + round(sin(q * 7)), Y, 'cloth1'); F.dot(x + round(sin(q * 7 + 1)), Y - 1, 'cloth2'); } } // still warm
};
void curve; void max; void min;
export default { portal_table: { open: K(8, (i) => table(i, OPEN[i] < 0.8 ? 'glow' : 'home', OPEN[i]).out()), home: K(N, (i) => table(i, 'home', 1).out()), back: K(N, (i) => table(i, 'back', 1).out()), floor: K(4, ground) } };
