// Round 266: eight looks for the portal home, each a thing of its own shape (a sheet each: `portal_<id>`, loaded when it is worn or looked at).
//   open 8 (how it comes up) · home 12 (Vael in it) · back 12 (the stair down in it) · floor 4 (the light on the ground)
// All of it is hard pixels with a dark line round it. Everything that moves in home and back closes after twelve frames.
import { IDX, RAMPS } from '../palette.mjs';

const { abs, sin, cos, hypot, atan2, PI, max, min, round, floor, pow, sign, sqrt } = Math, TAU = PI * 2;
const W = 112, H = 124, CX = 56, FY = 117, N = 12, HI = { W, H, CX, FY };
const noise = (x, y = 0) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5; return s - floor(s); };
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => 1 - pow(1 - cl(k), 3), mod = (a, b) => ((a % b) + b) % b;
const tone = (r, v) => `${r}${cl(round(v), 0, 4)}`;
class Pic {
  constructor(w = W, h = H, ax = CX, ay = FY) { Object.assign(this, { w, h, ax, ay, px: new Int16Array(w * h).fill(-1) }); }
  set(x, y, n) { x = round(x + this.ax - 0.5); y = round(y + this.ay - 0.5); if (n && x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = n === 'none' ? -1 : IDX[n]; }
  has(x, y) { x = round(x + this.ax - 0.5); y = round(y + this.ay - 0.5); return x >= 0 && y >= 0 && x < this.w && y < this.h && this.px[y * this.w + x] >= 0; }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const n = fn(x + 0.5 - this.ax, y + 0.5 - this.ay); if (n) this.px[y * this.w + x] = n === 'none' ? -1 : IDX[n]; } return this; }
  // A thick curve through pts with a radius r(t), lit from the upper left. `col(u, l, lit, d)` may paint it: u across (-1..1), l pixels along it.
  limb(pts, r, ramp, o = {}) {
    const P = curve(pts, o.n || 40), L = [0]; for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const all = L[L.length - 1];
    let rm = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i <= 20; i++) rm = max(rm, r(i / 20)); rm = rm * 1.1 + 2; for (const [X, Y] of P) { x0 = min(x0, X); x1 = max(x1, X); y0 = min(y0, Y); y1 = max(y1, Y); }
    return this.each((x, y) => { if (x < x0 - rm || x > x1 + rm || y < y0 - rm || y > y1 + rm) return null; let b = 1e9, bi = 0, bt = 0; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), d = hypot(x - ax - dx * t, y - ay - dy * t), R0 = r((i - 1 + t) / (P.length - 1)); if (d / R0 < b) { b = d / R0; bi = i; bt = t; } }
      if (b > 1) return null; const [ax, ay] = P[bi - 1], [bx, by] = P[bi], l = L[bi - 1] + (L[bi] - L[bi - 1]) * bt, R0 = r((bi - 1 + bt) / (P.length - 1)), nx = (x - lerp(ax, bx, bt)) / R0, ny = (y - lerp(ay, by, bt)) / R0, lit = -(nx * 0.62 + ny * 0.78), u = nx * -(by - ay) + ny * (bx - ax) > 0 ? b : -b;
      return o.col ? o.col(u, l, lit, l / all) : tone(ramp, 2 - lit * 2.1); });
  }
  line(x0, y0, x1, y1, n, w = 1) { const k = max(1, ceilOf(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= k; i++) for (let q = 0; q < w; q++) this.set(lerp(x0, x1, i / k) + q, lerp(y0, y1, i / k), n); return this; }
  poly(P, fn) { return this.each((x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on; } return on ? (typeof fn === 'string' ? fn : fn(x, y, edgeOf(P, x, y))) : null; }); }
  // A dark line round all there is.
  ink(n = 'ink0') { const p = this.px.slice(), k = IDX[n]; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (p[y * this.w + x] >= 0) continue; const at = (a, b) => a >= 0 && b >= 0 && a < this.w && b < this.h && p[b * this.w + a] >= 0; if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) this.px[y * this.w + x] = k; } return this; }
  out() { return { w: this.w, h: this.h, ax: this.ax, ay: this.ay, px: this.px }; }
}
const ceilOf = (v) => Math.ceil(v);
const edgeOf = (P, x, y) => { let b = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); b = min(b, hypot(x - ax - dx * t, y - ay - dy * t)); } return b; };
function curve(pts, n) { const o = [], m = pts.length - 1, g = (i) => pts[cl(i, 0, m)]; for (let k = 0; k <= n; k++) { const f = k / n * m, i = min(m - 1, floor(f)), t = f - i, q = (c) => { const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }; o.push([q(0), q(1)]); } return o; }

// What is seen in it. x from the middle, y from the ground up (negative). `sky` five names from light to dark.
const gable = (x, c, w, top, base) => { const a = abs(x - c); return (y) => a < w && y > top + a * 1.1 && y <= base; };
function vael(x, y, ph, sky) {
  if (y > -13) { const w = 3.2 + (y + 13) * 0.55, a = abs(x); if (a < w) return mod(floor(y), 3) === 0 ? sky[2] : sky[1]; if (a < w + 1.2) return 'ink1'; } // the steps up to it
  const lit = (n) => (noise(n, 3) > 0.35 || sin(ph + n * 2.1) > 0.7 ? 'gold1' : 'ember2');
  for (const [c, w, t, b, k] of [[-19, 7.4, -27, 0, 1], [19.5, 7, -24, 0, 2], [-29, 7, -20, 0, 3], [29.5, 7, -29, 0, 4]]) if (gable(x, c, w, t, b)(y)) { const X = x - c, Y = y - t; if (abs(abs(X) - 2.6) < 1.1 && ((Y > 10 && Y < 13) || (k % 2 && Y > 17 && Y < 20))) return lit(k * 7 + (X > 0 ? 1 : 0) + (Y > 15 ? 2 : 0)); return X < -w + 2 + 0 && Y > 8 ? 'ink3' : Y < abs(X) * 1.1 + 2 ? 'ink3' : 'ink1'; }
  const a = abs(x);
  if (a < 2 && y > -17 && y < -11) return 'gold0'; if (hypot(x, y + 27) < 2.9) return hypot(x, y + 27) < 1.1 ? 'ember1' : 'gold1';
  if ((a < 0.8 && y > -66) || (a < 2.6 && abs(y + 62.5) < 0.8)) return 'ink1'; if (a < 3.6 * (y + 60) / 22 && y > -60 && y < -36) return x < 0 && a > 3.6 * (y + 60) / 22 - 1 ? 'ink3' : 'ink1'; // the great spire
  if (a < 9.6 && y > -38 + a * 0.75 && y < -10) return x < -8.4 ? 'ink3' : 'ink1'; // its front
  if (abs(a - 11.6) < 2.6 && y > -42 && y < -8) { if (abs(a - 11.6) < 0.8 && y > -37 && y < -31) return lit(x > 0 ? 31 : 32); return x < (x > 0 ? 9.9 : -13.2) ? 'ink3' : 'ink1'; } if (abs(a - 11.6) < 2.9 * (y + 54) / 12 && y > -54 && y <= -42) return 'ink1';
  if (y > -16 - 5 * noise(floor(x / 5), 8) - 3) return 'ink2'; // roofs behind
  const s = noise(floor(x), floor(y)); if (s > 0.988 && y < -40) return sin(ph + s * 900) > -0.2 ? 'white' : sky[0];
  const an = atan2(y + 38, x), d = hypot(x, (y + 38) * 0.85); return sky[cl(floor(d / 8.5 + 0.5 * sin(an * 3 + d * 0.16 - ph) + 0.2), 0, 4)];
}
function below(x, y, ph, sky) {
  const a = abs(x); if (y > -20) { const w = 6 + (y + 20) * 0.95; if (a < w) { const s = mod(y + 0.01, 5); return s < 1.2 ? 'ink1' : s < 2.4 ? (a < w * 0.55 ? 'ember2' : 'ember3') : a < w * 0.55 ? 'ember3' : 'violet3'; } }
  const f = (n) => { const h = 13 + 4 * sin(ph + n) + 3 * sin(ph * 2 + n * 2), v = -(y + 20); return v >= 0 && v < h && a < 5.2 * pow(1 - v / h, 0.7) + 0.6 * sin(v * 0.9 - ph * 2) ? v / h : -1; }, u = f(0); if (u >= 0) return u < 0.25 && a < 2.4 ? 'ember0' : u < 0.55 && a < 3.4 ? 'ember1' : 'ember2';
  for (const [w, top, d, k] of [[9.5, -44, 2.6, 0], [16.5, -58, 3.4, 1], [25.5, -74, 4.4, 2]]) { const Y = top + pow(a / w, 2) * 15; if (a < w && y > Y) { return k ? 'ink1' : sky[a < 5 ? 2 : 3]; } if (a < w + d && y > top - d + pow(a / (w + d), 2) * 15) return y < Y + 1.4 && a < w ? sky[3] : mod(floor((y + k * 3) / 7) + floor(a / 5), 2) ? 'ink4' : 'ink3'; }
  return 'ink1';
}
const seen = (kind, i, sky) => { const ph = i / N * TAU; return (x, y) => (kind === 'back' ? below : vael)(x + sin(y * 0.22 + ph) * 0.8, y, ph, sky); };
const up = (i, kind, sky, x, y) => (kind === 'glow' ? sky[cl(floor(abs(x + 2 * sin(y * 0.09 + i)) / 6.5 + 0.35 * sin(y * 0.31 + x * 0.2 + i * 1.7)), 0, 3)] : seen(kind, i, sky)(x, y));

// ------------------------------------------------------------------ the eight ---
const LOOKS = {
  // A crescent pulled down out of the sky, on threads that still hold it; Vael lies in its hollow.
  moon(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, k = ease(o * 1.15), bob = round(sin(ph) * 1.4), cy = -56 + bob - (1 - k) * 22, R = lerp(14, 43, ease(o * 1.7)), sky = ['holy0h', 'holy2', 'holy3', 'holy4', 'violet4'], ox = lerp(0.5, 13, k), r2 = lerp(R - 0.6, R - 8.5, k), oy = lerp(0, -4, k), ca = cos(0.24), sa = sin(0.24);
    if (o > 0.35) for (const [x, l] of [[-14, 0], [4, 5], [-30, 14]]) for (let y = -FY; y < cy - 34 + l; y += 1) if (!(kind === 'glow' && y % 3)) p.set(x + sin(y * 0.05 + ph) * 0.6, y, mod(y, 7) < 1 ? 'iron1' : 'iron3');
    p.each((x, y) => { const X = x * ca + (y - cy) * sa, Y = -x * sa + (y - cy) * ca, d = hypot(X, Y), h = hypot(X - ox, Y - oy); if (h < r2 && o > 0.2) { if (h > r2 - 1.3) return 'white'; if (h > r2 - 2.6) return 'holy2'; const n = up(i, kind, sky, x - ox * 0.9, (y + 21 - bob) * 1); return n; }
      if (d > R) return null; const rim = R - d, t = h - r2, crag = noise(floor(X / 3), floor(Y / 3)); let v = 1.15 + (X * 0.5 + Y * 0.75) / R * 1.5 + (rim < 2.2 ? (X + Y < 0 ? -1.2 : 0.9) : 0) + (t < 3 ? 1 : 0); if (R > 40) for (const [a, b, c] of [[-31, 10, 5.4], [-24, 24, 3.6], [-35, -8, 3.4], [-9, 36, 4.2], [-29, -22, 2.4], [6, 38, 2.2], [-18, 31, 1.8]]) { const q = hypot(X - a, Y - b); if (q < c) v += q > c - 1.3 ? (X - a + Y - b > 0 ? -1.3 : 1.4) : 0.9; } if (crag > 0.86) v += 0.8;
      return v < 0.2 ? 'cloth0' : v < 1 ? 'cloth1' : v < 1.9 ? 'iron1' : v < 2.8 ? 'iron2' : v < 3.6 ? 'iron3' : 'iron4'; });
    if (o > 0.6) for (const [x, y, s, n] of [[47, -103, 3, 0], [31, -109, 2, 2], [-49, -96, 2, 5], [52, -26, 2, 1], [-51, -30, 2, 3]]) { const Y = y + round(sin(ph + n) * 1.5), b = sin(ph * 2 + n * 1.7) > 0.2 ? s + 1 : s; if (x > 0 && y < -90) for (let q = -FY; q < Y - s; q++) p.set(x, q, mod(q, 7) < 1 ? 'iron1' : 'iron3'); for (let q = -b; q <= b; q++) { p.set(x + q, Y, abs(q) < 2 ? 'white' : 'holy1'); p.set(x, Y + q, abs(q) < 2 ? 'white' : 'holy1'); } p.set(x + 1, Y + 1, 'gold0'); p.set(x - 1, Y - 1, 'gold0'); }
    return p.ink();
  },
  // The air cut open. Thread holds it above and below; in the middle it has given way.
  stitch(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, k = ease(o), top = -115, len = 111, cy = top + len / 2 + 1, sky = ['rose0', 'rose1', 'crimson2', 'crimson3', 'crimson4'], w = (v) => (29 * pow(max(0, 1 - pow(abs(v), 1.35)), 0.95) * k + 1.2 * (1 - k)) + (abs(v) < 0.97 ? 0 : -2), jag = (y, s) => (2.4 * sin(y * 0.19 + s * 2.1) + 1.5 * sin(y * 0.41 + s * 5) + (noise(floor(y / 3), s) - 0.5) * 2.4) * k + sin(ph + y * 0.12 + s) * 0.7 * k, bend = (y) => 3.5 * sin((y - cy) * 0.045), E = (y, s) => { const v = (y - cy) / (len / 2); return abs(v) > 1 ? -9 : w(v) + jag(y, s); };
    p.each((x, y) => { const X = x - bend(y), s = X < 0 ? 1 : 2, e = E(y, s), a = abs(X), f = (3 + 4.5 * k) * (1 - pow(abs((y - cy) / (len / 2 + 2)), 6)); if (e < -5) return null; if (a < e) return a > e - 1.6 && k > 0.4 ? 'crimson1' : up(i, kind, sky, X, y + 13); if (a > e + f) return null; const q = (a - e) / f, st = noise(floor(y / 2), s + floor(q * 4)); return q < 0.18 ? 'crimson0' : q < 0.4 ? (st > 0.5 ? 'crimson1' : 'blood1') : q < 0.62 ? (st > 0.6 ? 'skin1' : 'crimson2') : q < 0.82 ? (st > 0.7 ? 'blood3' : 'skin2') : X < 0 ? 'skin1' : 'skin3'; });
    p.ink('blood4');
    const thread = (x0, y0, x1, y1, sag) => { const m = max(2, round(abs(x1 - x0))); for (let q = 0; q <= m; q++) { const u = q / m, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sag * sin(u * PI), s = mod(q, 5) < 1; p.set(x, y + 2, 'ink0'); p.set(x, y + 1, s ? 'sand3' : 'cloth3'); p.set(x, y, s ? 'cloth2' : 'cloth0'); p.has(x, y - 1) && p.set(x, y - 1, 'ink0'); } }, hole = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) p.set(x + a, y + b, 'blood4'); p.set(x, y, 'ink0'); };
    for (let n = 0; n < 9; n++) { const y = top + 11 + n * 10.4, v = (y - cy) / (len / 2), whole = abs(v) > lerp(0, 0.6, cl(k * 1.4 - 0.2)), t = n % 2 ? 7 : -5, far = whole ? 5 + 3 * k : 2, xl = bend(y) - E(y, 1) - far, y2 = cl(y + t, top + 4, -5), xr = bend(y2) + E(y2, 2) + far; hole(xl, y); hole(xr, y2);
      if (whole) thread(xl, y, xr, y2, sin(ph + n) * 0.6); else { const l = 21 + 8 * noise(n, 5), sw = sin(ph + n) * 2.4; for (const [x, yy, d] of [[xl, y, 1], [xr, y2, -1]]) for (let q = 0; q < l; q++) { const u = q / l, X = x + d * (13 * (1 - pow(1 - u, 2))) + sw * u * u, Y = yy + 22 * pow(u, 1.9) - 2 * sin(u * 3); p.set(X + 1, Y, 'ink0'); p.set(X, Y + 1, q > l - 5 ? 'blood2' : 'cloth3'); p.set(X, Y, q > l - 5 ? 'blood1' : 'cloth1'); } } }
    if (k > 0.5) for (let n = 0; n < 9; n++) { const s = n % 2 ? 2 : 1, y0 = cy - 30 + n * 9, x = bend(y0) + (s === 1 ? -1 : 1) * (E(y0, s) + 3 + n % 3), u = mod(i / N + n * 0.37, 1), l = 3 + n % 3 * 2, Y = y0 + pow(u, 1.6) * min(34, -y0 - 4); for (let q = 0; q < l; q++) p.set(x, y0 + q * 1.2, 'blood1'); p.set(x, Y + l, 'crimson1'); p.set(x, Y + l + 1, 'blood1'); p.set(x, Y + l + 2, 'blood2'); }
    return p;
  },
  // A church window without a church. Its glass has blown out and hangs in the air round it.
  window(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, rise = ease(o / 0.55), burst = ease((o - 0.55) / 0.45), sky = ['gold0', 'ember1', 'rose2', 'violet2', 'violet4'], hw = 25, sp = -62, top = -106, base = -4, half = (y) => (y > sp ? hw : hw * sqrt(max(0, 1 - pow((sp - y) / (sp - top), 1.7)))), G = [['crimson1', 'crimson2', 'crimson3'], ['gold1', 'gold2', 'gold3'], ['holy2', 'holy3', 'holy4'], ['violet1', 'violet2', 'violet3'], ['flame2', 'flame3', 'flame4'], ['rose1', 'rose2', 'rose3']];
    const seeds = []; for (let n = 0; n < 34; n++) seeds.push([(noise(n, 1) - 0.5) * 2 * hw, lerp(base, top, noise(n, 2)), floor(noise(n, 7) * 6), noise(n, 9)]);
    const glass = (x, y) => { let a = 1e9, b = 1e9, s = null; for (const q of seeds) { const d = hypot(q[0] - x, (q[1] - y) * 0.8); if (d < a) { b = a; a = d; s = q; } else if (d < b) b = d; } if (b - a < 1.3) return 'ink1'; return G[s[2]][sin(ph + s[3] * 9) > 0.55 ? 0 : x + y * 0.6 < s[0] + s[1] * 0.6 - 2 ? 0 : (x - s[0]) + (y - s[1]) > 5 ? 2 : 1]; };
    const cut = -FY + (1 - rise) * FY, stone = (x, y, t) => { const lit = x < 0 ? -0.7 : 0.7, j = mod(y + (x > 0 ? 5 : 0), 13) < 1 && y > sp; return j ? 'stone4' : tone('stone', 1.5 + lit + (t < 1.6 ? -1 : t > 4.6 ? 1.2 : 0) + (noise(floor(x / 2), floor(y / 2)) > 0.88 ? 1 : 0)); };
    p.each((x, y) => { if (y < cut || y > 0) return null; const a = abs(x); if (y > base) return a < hw + 9 ? tone('stone', y > -1.5 ? 3 : y < base + 1.4 ? 0 : 2) : null; const h = half(y), t = hypot(max(0, a - h), y < top ? top - y : 0), out = y < top ? (top - y) + a * 0.55 : a - h; if (y < top - 7) return null;
      if (out > 0) { const T = y > sp ? 6.5 : 7; return out < T ? stone(x, y, out) : null; }
      const gap = min(h - a, y - top + 3, (base - y) * 1.3 + 2), left = (3 + 7 * noise(floor((y + (x > 0 ? 3 : 0)) / 6), x > 0 ? 3 : 4) + (y < sp + 4 ? 5 : 0) + 3 * abs(sin(y * 0.6 + a * 0.3))) + (1 - burst) * 60; if (gap < left && !(burst > 0.3 && gap > left - 1.2)) { if (abs(x) < 1.5 || abs(y - sp) < 1.3) return y < sp + 8 || burst < 0.2 ? 'stone2' : glass(x, y); return glass(x, y); }
      if (gap < left) return 'cloth0'; return up(i, kind, sky, x, y + 4); });
    if (burst > 0.2) for (const [x, y0, l] of [[0, sp - 1, 13], [0, base, -9]]) for (let q = 0; q < abs(l); q++) for (let d = -1; d <= 1; d++) if (!(q > abs(l) - 3 && d > 0)) p.set(x + d, y0 + q * sign(l), d < 0 ? 'stone1' : d ? 'stone3' : 'stone2');
    p.ink(); if (burst > 0) for (let n = 0; n < 16; n++) { const a = n / 16 * TAU + 0.35, d = 0.35 + 0.65 * burst, x = cos(a) * (41 + 8 * noise(n, 4)) * d, y = -56 + sin(a) * (46 + 7 * noise(n, 6)) * d + sin(ph + n * 1.3) * 2, s = 3.2 + 3.4 * noise(n, 8), b = noise(n, 11) * TAU + sin(ph + n) * 0.18, C = G[n % 6], g = mod(i + n * 5, N) < 2; if (y > -5) continue; const T = [0, 2.2, 4.1].map((q, j) => [x + cos(b + q) * s * (j ? 1 : 1.3), y + sin(b + q) * s]); for (const [ex, ey] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.poly(T.map(([q, r]) => [q + ex, r + ey]), 'ink0'); p.poly(T, (X, Y) => (g ? C[0] : X + Y < x + y ? C[0] : (X - x) + (Y - y) > 1.5 ? C[2] : C[1])); if (g) p.set(x, y, 'white'); }
    return p;
  },
  // A book as tall as a door. The way through is burnt into its pages.
  book(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, rise = ease(o / 0.4), open = ease((o - 0.25) / 0.45), burn = ease((o - 0.6) / 0.4), sky = ['ember0', 'ember1', 'ember2', 'crimson3', 'violet4'], w = lerp(17, 47, open), T = -88 * rise, bend = (a) => 5 * sin(min(1, a / w) * PI) * open;
    p.each((x, y) => { const a = abs(x), b = bend(a), t = T - b, e = -5 + b * 0.25; if (a > w + 3 || y < t - 3.5 || y > e + 3.5) return null; const edge = min(a > w ? 0 : 1, y < t ? 0 : 1, y > e ? 0 : 1);
      if (!edge) { const c = a > w - 7 && (y < t + 6 || y > e - 6); return c ? tone('gold', (x < 0 ? 1 : 2) + (y > e ? 1 : 0)) : tone('crimson', (x < 0 ? 2 : 3) + (y > e ? 1 : 0)); }
      if (a > w - 5 && open > 0.3) return mod(floor(a), 2) ? 'bone2' : 'bone3'; // the edges of the leaves
      if (open < 0.3) { const g = min(w - a, y - t, e - y); return g < 2 ? 'gold2' : g > 5 && g < 6.2 ? 'gold3' : hypot(x, (y - (t + e) / 2) * 0.7) < 7 && abs(a - 0) < 7 ? 'gold2' : tone('crimson', x < -6 ? 2 : x > 8 ? 4 : 3); }
      const fold = a < 2 ? 2 : a < 5 ? 1 : 0, Y = y + b, r = floor(mod(Y, 6)), row = floor(Y / 6); let n = tone('bone', (x < 0 ? 0.6 : 1.1) + fold + (a > w - 9 ? 0.6 : 0)); const m = w - 9; if (a > 6 && a < m && Y > T + 8 && Y < -14) { if (x < 0 && Y < T + 20 && a > m - 11) n = (floor(a / 2) + floor(Y / 2)) % 3 ? 'crimson1' : 'gold1'; else if (r === 2 && noise(floor(x / 3), row) > 0.22 && a < m - 2 * noise(row, x < 0 ? 1 : 2) * 5) n = row % 5 === 0 ? 'crimson2' : 'shroud1'; } if ((a > m + 1 && a < m + 2.2 && Y > T + 5 && Y < -10) || (a > 6 && a < m + 2 && (abs(Y - T - 5) < 0.7 || abs(Y + 10) < 0.7))) n = 'gold2'; return n; });
    if (burn > 0) p.each((x, y) => { const a = abs(x), hw = 23 * burn, ty = -lerp(30, 80, burn), h = y > ty + 26 ? hw : hw * sqrt(max(0, 1 - pow((ty + 26 - y) / 26, 1.6))), j = 1.8 * noise(floor(y / 3), x < 0 ? 1 : 2) + 1.2 * sin(y * 0.8 + a), d = h + j - a; if (y > -6 || y < ty - 1 || d < -3) return null; if (d < -1.6) return noise(floor(x), floor(y)) > 0.5 ? 'shroud2' : null; if (d < 0) return 'shroud3'; if (d < 1.4) return sin(ph + y * 0.5) > 0 ? 'ember0' : 'ember1'; if (d < 2.8) return 'ember2'; if (d < 3.8) return 'ember4'; return up(i, kind, sky, x, y + 6); });
    p.ink(); if (burn > 0.5) { for (let n = 0; n < 6; n++) { const u = mod((i / N + n) / 6, 1), s = n % 2 ? 1 : -1, x = s * (10 + 34 * u + 6 * sin(u * 9 + n)), y = -78 - 36 * u + 5 * sin(u * 7 + n), a = 0.5 * s + sin(u * 12 + n) * 0.7, k = 5.2 - 1.6 * u, Q = [[-1, -0.75], [1, -0.75], [1, 0.75], [-1, 0.75]].map(([q, r]) => [x + (q * cos(a) - r * sin(a)) * k, y + (q * sin(a) + r * cos(a)) * k * 0.8]); for (const [ex, ey] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.poly(Q.map(([q, r]) => [q + ex, r + ey]), 'ink0'); p.poly(Q, (X, Y) => (mod(floor(Y - y), 3) === 1 ? 'shroud0' : Y < y ? 'bone0' : 'bone1')); }
      for (let n = 0; n < 14; n++) { const u = mod((i / N * 2 + n) / 14, 1), x = (noise(n, 3) - 0.5) * 34 + 4 * sin(u * 8 + n), y = -14 - 84 * u; p.set(x, y, u < 0.5 ? 'ember0' : 'ember1'); if (n % 3 === 0) { p.set(x + 1, y, 'ember2'); p.set(x, y + 1, 'ember2'); } } }
    return p;
  },
  // A coffin on its feet, the chain snapped and the lid hanging from its hinges.
  coffin(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, rise = ease(o / 0.5), lid = ease((o - 0.5) / 0.5), sky = ['flame0', 'flame1', 'flame2', 'flame3', 'teal4'], dy = (1 - rise) * 104, hex = (k = 0) => [[-13 + k, -104 + k], [13 - k, -104 + k], [26 - k, -72], [16 - k, -1 - k], [-16 + k, -1 - k], [-26 + k, -72]].map(([x, y]) => [x, y + dy]);
    const plank = (x, y, r = 'wood', v = 0) => { const s = mod(floor(x + 40 + 0.6 * sin(y * 0.08)), 7); return tone(r, 1.6 + v + (s < 1 ? 2 : s < 2 ? -0.7 : 0) + (noise(floor(x / 1.4), floor(y / 9)) > 0.75 ? 0.8 : 0)); };
    const quilt = (x, y, v) => { const a = mod(x * 1.25 + y, 13), b = mod(x * 1.25 - y, 13), e = min(a, b, 13 - a, 13 - b); return e < 0.8 ? 'crimson4' : a < 1.8 && b < 1.8 ? 'gold2' : tone('crimson', 2 + v + (a + (13 - b) < 11 ? -1 : a + (13 - b) > 17 ? 1 : 0)); }, shut = lid < 0.15, sideLid = () => { const h = 25 - 0, f = lerp(1, 0.52, lid), at = (x) => 23 + (x + 26) * f * 0.9; const P = hex(0).map(([x, y]) => [at(x) - 0, y * 0.98 - 3 + (x + 26) * 0.12 * lid]); p.poly(P, (x, y, d) => (d < 3 ? plank(x, y, 'wood', x < at(0) ? -0.4 : 1) : quilt(x, y, x > at(6) ? 1 : 0))); };
    if (!shut) sideLid();
    p.poly(hex(), (x, y, d) => { if (d > 5 && !shut) return d < 6.2 ? 'ink0' : d < 7.4 ? sky[1] : up(i, kind, sky, x, y + 9); if (d > 5) return d < 6 ? 'wood4' : abs(x) < 1.6 && y > -92 + dy && y < -40 + dy ? 'gold2' : abs(x) < 9 && abs(y + 78 - dy) < 1.7 ? 'gold2' : plank(x, y, 'wood', x < 0 ? 0 : 0.8); return d < 1.2 && x + y * 0.2 < -10 ? 'wood0' : plank(x, y, 'wood', (x < 0 ? -0.4 : 1) + (d > 4 ? 1 : 0)); });
    for (const y of [-88, -52, -20]) { const Y = y + dy, a = y < -72 ? 13 + (y + 104) * 13 / 32 : 26 - (y + 72) * 10 / 71; for (const s of [-1, 1]) for (let q = 0; q < 6; q++) for (let r = -2; r <= 2; r++) p.set(s * (a - q) , Y + r, abs(r) === 2 ? 'iron4' : r < 0 ? 'iron2' : 'iron3'); for (const s of [-1, 1]) p.set(s * (a - 3), Y - 1, 'iron0'); }
    p.each((x, y) => (y > 0 ? 'none' : null)); p.ink();
    const link = (x, y, n) => { const C = ['iron1', 'iron2', 'iron3']; if (n % 2) { for (const q of [-1, 0, 1, 2]) p.set(x, y + q, q < 1 ? C[0] : C[1]); p.set(x + 1, y, 'ink0'); } else for (const [q, r, c] of [[-1, 0, 0], [-1, 1, 0], [0, -1, 0], [1, 0, 1], [1, 1, 2], [0, 2, 2]]) p.set(x + q, y + r, C[c]); };
    if (shut) for (let n = 0; n < 17; n++) { const u = n / 16; link(lerp(-24, 24, u), -72 + dy + u * 40 + sin(u * PI) * 5, n); link(lerp(24, -24, u), -72 + dy + u * 40 + sin(u * PI) * 5, n + 1); }
    else for (const [x, y, l, s] of [[-23, -84, 10, 0], [-24, -46, 9, 2], [20, -96, 6, 4]]) for (let n = 0; n < l; n++) link(x + sin(ph + s) * n * n * 0.045 - (x < 0 ? n * 0.4 : 0), y + n * 3.4, n);
    if (rise > 0.9) for (const [x, h, s] of [[-33, 13, 0], [-25, 8, 2], [-41, 7, 4], [25, 6, 1]]) { for (let y = 0; y < h; y++) for (let q = -2; q <= 2; q++) p.set(x + q, -y, q === -2 ? 'bone0' : q < 1 ? 'bone1' : 'bone3'); p.set(x - 1, -h + 1, 'bone0'); p.set(x + 2, -h + 3, 'bone1'); const f = 5 + round(sin(ph * 2 + s)); for (let y = 0; y < f; y++) for (let q = -2; q <= 2; q++) if (abs(q - (y > f - 3 ? sin(ph + s) * 0.8 : 0)) < 2.2 * sin((y + 1) / (f + 1) * PI) ) p.set(x + q, -h - 1 - y, y < 2 && !q ? 'flame0' : abs(q) < 1 ? 'flame1' : 'flame2'); }
    return p;
  },
  // Rooks, hundreds, flying one ring so tight that there is a hole in the middle of it.
  rooks(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, k = ease(o), cy = -58, sky = ['holy1', 'iron1', 'holy4', 'violet3', 'ink3'], RX = 33, RY = 45, spread = (1 - k) * 46;
    const B = [['.....#.#.#...........', '.....#######.........', '......#######........', '.......#######.......', '........######.......', '#.......#######.###..', '###....###########o..', '.##################oo', '..###############....', '.....##########......'],
      ['.....................', '.....................', '.....................', '#.###.###.....###....', '################ ##..', '.#################o..', '...################oo', '.....###########.....', '.......######........', '.....................'],
      ['.....................', '.....................', '#..............###...', '###..############o...', '.##################oo', '...##############....', '.....##########......', '....########.........', '...#######...........', '...#.#.#.............'],
      ['.....................', '.....................', '.....#.##............', '#....########..###...', '###...############o..', '.##################oo', '...##############....', '.....##########......', '.....................', '.....................']].map((b) => b.map((r) => r.replace(/ /g, '.')));
    if (k > 0.3) p.each((x, y) => { const a = atan2((y - cy) / RY, x / RX), d = hypot(x / RX, (y - cy) / RY) + 0.045 * sin(a * 7 - ph) + 0.03 * sin(a * 11 + ph * 2) + (1 - k) * 0.5; if (y > -2) return null; if (d < 0.86) return d > 0.82 ? sky[0] : up(i, kind, sky, x, y + 12); const v = sin(a * 13 + d * 16 - ph * 2) + 0.7 * sin(a * 24 - d * 9 - ph * 3), m = 1.02 + 0.09 * sin(a * 5 - ph); return d < m - 0.06 && v > (d - 0.86) * 9 - 0.6 ? (v > 1 ? 'violet3' : 'ink1') : null; });
    const bird = (x, y, f, dir, tilt, c) => { const S = B[f], at = (X, Y) => (S[Y] || '')[X] || '.', put = (X, Y, n) => p.set(x + (X - 10) * dir, y + (Y - 5) + round((X - 10) * tilt), n); S.forEach((r, Y) => [...r].forEach((q, X) => { if (q !== '.') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(X + a, Y + b) === '.') put(X + a, Y + b, 'ink0'); })); S.forEach((r, Y) => [...r].forEach((q, X) => { if (q === '.') return; const up1 = at(X, Y - 1) === '.', dn = at(X, Y + 1) === '.'; put(X, Y, q === 'o' ? 'gold3' : up1 ? c[0] : dn ? c[2] : c[1]); })); };
    const flock = [[10, 1.2, 0], [7, 1.42, 0.5]].flatMap(([n0, m, off]) => Array.from({ length: n0 }, (_, n) => { const a = (n + off + i / N) / n0 * TAU + (1 - k) * 2.2, r = m + 0.05 * sin(n * 2.7) + spread / 40 * (0.5 + noise(n, n0)); return { n, a, x: cos(a) * RX * min(1.36, r) , y: cy + sin(a) * RY * min(1.24, r * 0.93) + 1.4 * sin(ph + n), c: noise(n, n0) > 0.62 ? ['violet2', 'violet4', 'ink1'] : noise(n, n0) > 0.3 ? ['iron2', 'iron4', 'ink1'] : ['iron3', 'ink3', 'ink1'] }; }));
    for (const q of flock) { if (q.y > -5) continue; const vx = -sin(q.a), vy = cos(q.a) * 1.3, d = vx >= 0 ? 1 : -1; bird(q.x, q.y, (floor(i / 3) + q.n) % 4, d, cl(vy / max(0.35, abs(vx)), -0.42, 0.42), q.c); }
    if (k > 0.8) for (let n = 0; n < 6; n++) { const u = mod((i / N + n * 2.3) / 3, 1), x = (n - 2.5) * 15 + 5 * sin(u * 9 + n), y = -40 + 38 * u - 20 * (n % 2), a = sin(u * 9 + n) * 0.9; for (let q = -3; q <= 3; q++) { p.set(x + q * cos(a), y + q * sin(a) * 0.7, q < 0 ? 'ink3' : 'ink1'); if (abs(q) < 2) p.set(x + q * cos(a), y + 1 + q * sin(a) * 0.7, 'ink0'); } }
    return p;
  },
  // Two waves that stand up out of the floor, lean together and do not fall.
  tide(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, k = ease(o), sky = ['sea0', 'sea1', 'sea2', 'sea3', 'sea4'], S = (P) => P.map(([x, y]) => [x * lerp(0.7, 1, k), y * k + 2]);
    const L = S([[-35, 2], [-39, -26], [-37, -56], [-27, -84], [-9, -99], [6, -96], [11, -87], [6, -80]]), Rr = S([[36, 2], [40, -22], [37, -50], [29, -72], [16, -84], [5, -81], [4, -74], [9, -70]]);
    if (k > 0.45) { const li = curve(L, 320), ri = curve(Rr, 320); p.each((x, y) => { if (y > -2 || y < -95 * k) return null; let a = -1e9, b = 1e9; for (const [q, r] of li.slice(0, 256)) if (abs(r - y) < 1.4 && q < 6) a = max(a, q); for (const [q, r] of ri.slice(0, 236)) if (abs(r - y) < 1.4) b = min(b, q); if (a < -900) return null; if (b > 900) b = 5; return x > a && x < b ? up(i, kind, sky, x, y + 5) : null; }); }
    const wave = (P, s, r0) => p.limb(P, (t) => lerp(r0, 3.4, pow(t, 0.8)) * lerp(0.6, 1, k), 'sea', { n: 46, col: (u, l, lit, t) => { const ln = floor(u * 8 + 1.2 * sin(l * 0.09)), f = mod(l / 34 - i / N + noise(ln, s) * 2.3, 1), out = u * s; if (out > 0.8 - 0.3 * t) return f < 0.7 ? 'white' : 'sea0'; if (t > 0.8 && f < 0.6) return f < 0.3 ? 'white' : 'sea0'; if (f < 0.12) return 'sea0'; if (f < 0.3) return 'sea1'; return tone('sea', 2.4 - lit * 1.3 + (out < -0.55 ? 1 : 0) + (f > 0.7 ? 0.7 : 0)); } });
    wave(Rr, -1, 12); wave(L, 1, 13); p.each((x, y) => (y > 0 ? 'none' : null)); p.ink('sea4');
    p.each((x, y) => { const a = abs(x), h = (a > 22 ? 5.5 : 2) * (1 + 0.5 * sin(x * 0.42 + ph) + 0.35 * sin(x * 0.9 - ph * 2)) * min(1, k * 2) * cl((55 - a) / 10); if (y > 0 || y < -h) return null; return y < -h + 1.3 ? 'white' : y < -h + 2.6 ? 'sea0' : noise(floor(x / 3), floor(y)) > 0.6 ? 'sea1' : 'sea2'; }); // the foam it stands in
    if (k > 0.6) for (let n = 0; n < 12; n++) { const u = mod(i / N + n * 0.29, 1), s = n % 2 ? 1 : -1, tip = n % 3 === 0, x0 = tip ? s * (5 + n) : s * (43 + (n * 5) % 7), y0 = tip ? -74 : -34 - (n * 17) % 46, x = x0 + s * u * (tip ? 1 : 7), y = y0 + (tip ? 60 * u * u + 6 * u : -12 * u + 36 * u * u); p.set(x, y, 'white'); p.set(x, y + 1, 'sea1'); if (n % 4 === 0) p.set(x + 1, y, 'sea0'); }
    return p;
  },
  // Two trees out of the Red Orchard, grown through each other.
  tree(i, kind, o) {
    const p = new Pic(), ph = i / N * TAU, k = ease(o), sky = ['gold0', 'gold1', 'ember2', 'crimson3', 'violet4'], g = (P, a = 1) => { const n = P.length - 1, m = cl(k * 1.25 / a) * n; const Q = curve(P, 40).filter((_, j) => j / 40 * n <= max(0.4, m)); return Q; };
    if (k > 0.55) { const s = ease((k - 0.55) / 0.35); p.each((x, y) => { const Y = -y, h = Y < 48 ? 25 + 2 * sin(Y * 0.1) : 25 * sqrt(max(0, 1 - pow((Y - 48) / 38, 2))); const d = h * s - abs(x); return y < -1 && d > 0 ? (d < 1.4 ? 'gold1' : up(i, kind, sky, x, y + 5)) : null; }); }
    const bark = (c = 0) => ({ n: 40, col: (u, l, lit) => { const s = noise(floor(u * 4 + 9 + sin(l * 0.12)), 3), q = mod(l + s * 20, 11); return tone('roof', 2.6 - lit * 1.7 + c + (q < 3 ? 1 : 0) + (s > 0.8 ? -0.7 : 0)); } }), taper = (a, b) => (t) => lerp(a, b, t) * lerp(0.45, 1, k);
    const limb = (P, a, b, c, w = 1) => { if (w > 1 && k < 0.42 * w) return; const Q = g(P, w); if (Q.length > 3) p.limb(Q.filter((_, j) => j % 3 === 0 || j === Q.length - 1), taper(a, b), 'roof', bark(c)); };
    limb([[31, 0], [35, -22], [31, -46], [17, -66], [-2, -80], [-18, -94]], 7.4, 2, 0.7); limb([[36, -30], [44, -46], [45, -62]], 3.2, 1, 0.8, 1.3); limb([[24, -58], [34, -72], [35, -88]], 3, 1, 0.7, 1.4);
    limb([[-30, 0], [-34, -20], [-31, -44], [-19, -64], [-1, -78], [19, -92]], 8, 2, 0); limb([[-34, -28], [-44, -44], [-46, -60]], 3.4, 1, 0, 1.3); limb([[-24, -58], [-35, -72], [-34, -90]], 3, 1, 0, 1.4); limb([[-6, -76], [-4, -92], [2, -106]], 2.6, 1, 0, 1.5);
    for (const [x, d] of [[-30, -1], [-30, 1], [31, 1], [31, -1]]) limb([[x + d * 3, -4], [x + d * 9, -2], [x + d * 15, 0]], 3.2, 1, x > 0 ? 0.8 : 0.2); p.each((x, y) => (y > 0.6 ? 'none' : null)); p.ink();
    // The crowns: leaf by leaf, in clumps, darker underneath.
    const lf = ease((k - 0.5) * 2); if (lf > 0) for (const [cx, cy, r, s] of [[-40, -66, 13, 0], [40, -66, 13, 1], [-29, -92, 14, 2], [30, -90, 14, 3], [-12, -102, 13, 5], [13, -102, 13, 4], [0, -90, 9, 6]]) { const R = r * lf, sw = sin(ph + s) * 0.9; for (let n = 0; n < 60; n++) { const a = noise(n, s) * TAU, d = sqrt(noise(n, s + 20)), x = cx + cos(a) * d * R + sw * (0.4 + noise(n, 4)), y = cy + sin(a) * d * R * 0.78; if (y < -FY + 4) continue; const v = 1.2 + (y - cy) / R * 1.5 + (x - cx) / R * 0.7 + (noise(n, 9) - 0.5) * 1.2 + (d > 0.85 ? 0.4 : 0), c = v < 0.3 ? 'crimson0' : v < 1.2 ? 'crimson1' : v < 2.1 ? 'crimson2' : v < 3 ? 'crimson3' : 'crimson4', dr = noise(n, 13) > 0.5 ? 1 : -1; for (const [q, w] of [[-1, -dr], [0, 0], [1, dr], [0, 1], [1, 0], [-1, 0]]) p.set(x + q, y + w, q === 1 && w === 0 ? (v < 2 ? 'crimson3' : 'crimson4') : c); } }
    if (lf > 0.9) for (const [x, y, l] of [[-9, -72, 7], [12, -70, 11]]) { const X = x + sin(ph + x) * 1.2; for (let q = 0; q < l; q++) p.set(lerp(x, X, q / l), y + q, 'ink1'); for (let a = -2; a <= 2; a++) for (let b = 0; b < 6; b++) if (!(abs(a) === 2 && (b === 0 || b === 5))) p.set(X + a, y + l + b, abs(a) === 2 || b === 0 || b === 5 ? 'ink1' : b < 3 && a < 1 ? 'gold0' : 'ember1'); }
    if (k > 0.85) for (let n = 0; n < 12; n++) { const u = mod((i / N + n) / 3 + noise(n, 2), 1), c = (n - 5.5) * 8.6, x = c + 5 * sin(u * 8 + n), y = lerp(-74 + 14 * noise(n, 6), -2, u), t = floor(u * 12 + n) % 2; p.set(x, y, 'crimson1'); p.set(x + 1, y + (t ? 1 : 0), 'crimson2'); p.set(x + (t ? 0 : -1), y + 1, 'crimson3'); }
    return p;
  },
};
// The light it throws on the ground: rings, but of its own kind.
const FLOOR = {
  moon: (r, a, t, x, y) => (abs(r - 0.94) < 0.05 ? 'holy1' : hypot(x - 0.18, y) < 0.62 ? null : r < 0.86 && r > 0.3 && x < 0.55 ? (mod(a * 6 / PI + t, 2) < 1.5 ? 'holy3' : 'holy2') : null),
  stitch: (r, a, t) => { const q = 0.62 + 0.2 * sin(a * 3 + 1) + 0.12 * sin(a * 7) + 0.03 * sin(t * TAU); return r < q ? (r > q - 0.08 ? 'crimson2' : r < q * 0.35 ? 'crimson1' : 'blood2') : r < 0.96 && mod(a * 9 / PI, 1) < 0.16 && r > q + 0.08 ? 'blood1' : null; },
  window: (r, a, t) => { const s = floor(mod(a / TAU, 1) * 12), k = floor(r * 3); if (r < 0.2 || mod(a / TAU * 12, 1) < 0.07 || mod(r * 3, 1) < 0.1) return null; return [['crimson2', 'gold2', 'holy3', 'violet2', 'flame3', 'rose2'], ['crimson1', 'gold1', 'holy2', 'violet1', 'flame2', 'rose1']][mod(s + k + round(t * 4), 5) === 0 ? 1 : 0][(s * 5 + k * 2) % 6]; },
  book: (r, a, t) => (abs(r - 0.93) < 0.04 || abs(r - 0.56) < 0.03 ? 'ember2' : r > 0.62 && r < 0.86 && mod(a / TAU * 26 + t, 1) < 0.62 && noise(floor(a / TAU * 104 + 60 + t * 4), floor(r * 14)) > 0.42 ? 'ember1' : r < 0.5 && mod(r * 9 - t, 1) < 0.35 ? 'ember3' : null),
  coffin: (r, a, t) => (abs(r - 0.9) < 0.05 ? 'flame2' : mod(a / TAU * 8 + 0.0, 1) < 0.16 * (1.1 - r) + 0.05 && r > 0.22 ? 'flame3' : r < 0.6 + 0.04 * sin(a * 6 + t * TAU) && mod(r * 7 + t, 1) < 0.45 ? 'flame3' : null),
  rooks: (r, a, t) => { const v = mod(a / TAU * 5 + r * 1.6 - t, 1); return r > 0.2 && v < 0.42 * (1.1 - r) + 0.06 ? (v < 0.1 ? 'iron2' : 'violet3') : null; },
  tide: (r, a, t) => { const v = mod(r * 3.4 + 0.12 * sin(a * 5 + t * TAU) - t, 1); return v < 0.14 ? 'sea0' : v < 0.34 ? 'sea1' : v < 0.7 ? 'sea2' : 'sea3'; },
  tree: (r, a, t, x, y) => { const n = noise(floor(x * 15) + 40, floor(y * 7) + 9); return n > 0.52 + r * 0.38 ? (n > 0.9 ? 'crimson1' : n > 0.74 ? 'crimson2' : 'crimson3') : r < 0.42 ? (mod(r * 8 - t, 1) < 0.4 ? 'gold2' : null) : null; },
};
const ground = (id) => (i) => new Pic(98, 34, 49, 17).each((x, y) => { const X = x / 48, Y = y / 16, r = hypot(X, Y); return r > 1 ? null : FLOOR[id](r, atan2(Y, X), i / 4, X, Y); }).out();
import { staged } from './portals3.mjs'; // round 276
const K = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i));
const OPEN = [0.06, 0.2, 0.34, 0.48, 0.62, 0.75, 0.87, 0.96];
export { LOOKS, HI, Pic, curve, up, seen, noise, cl, lerp, ease, mod, tone, edgeOf };
export default Object.fromEntries(Object.keys(LOOKS).map((id) => [`portal_${id}`, {
  open: K(8, (i) => staged(id, LOOKS[id](i, OPEN[i] < 0.8 ? 'glow' : 'home', OPEN[i]), i, OPEN[i]).out()), home: K(N, (i) => staged(id, LOOKS[id](i, 'home', 1), i, 1).out()), back: K(N, (i) => staged(id, LOOKS[id](i, 'back', 1), i, 1).out()), floor: K(4, ground(id)) }]));
void RAMPS;
