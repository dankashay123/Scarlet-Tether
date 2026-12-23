// Round 193: blood, smoke, crystal, lash and light, set down pixel by pixel in hard tones on the fine grid. Used by the
// fx sheet (vfx.mjs).
import { IDX, FINE } from '../palette.mjs';
import { hash, noise } from './build.mjs';
import { Fig, chain, ell, poly, rect, ring, C, glow } from './kit.mjs';
import { ic } from './icons.mjs';

const { sin, cos, PI, hypot, round, floor, min, max, abs } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const buf = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
const st = (r, s) => IDX[FINE[r][clamp(round(s), 0, 8)]];
const put = (f, x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = typeof c === 'string' ? IDX[c] : c; };
const edge = (f, c = 'outline') => { const o = Int16Array.from(f.px), g = (x, y) => x >= 0 && y >= 0 && x < f.w && y < f.h && o[y * f.w + x] >= 0; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (!g(x, y) && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1))) put(f, x, y, c); return f; };

// A splash of blood, four frames: it opens as a crown of strings, the strings tear loose, then only drops are left.
export function burst(i) {
  const W = 44, H = 36, f = buf(W, H), cx = 22, cy = 20, n = 19;
  for (let k = 0; k < n; k++) {
    const a = k / n * PI * 2 + (hash(k, 1) - 0.5) * 0.5, L = (5 + hash(k, 2) ** 1.5 * 14) * [0.55, 1, 1.14, 1.24][i] * (1 + max(0, -sin(a)) * 0.45), up = sin(a) < 0 ? 0.86 : 0.55, from = [0, 0.1, 0.55, 0.86][i] * L, w0 = [2, 1.3, 0.9, 0.7][i] * (0.6 + hash(k, 3) * 0.7), sag = [0, 1, 3.4, 6.5][i];
    for (let d = from; d < L; d += 0.4) { const t = d / L, w = i < 2 ? w0 * (1 - t * 0.75) + (t > 0.86 ? 0.8 : 0) : w0 * (0.5 + 0.8 * t), x = cx + cos(a) * d, y = cy + sin(a) * d * up - (i < 3 ? sin(t * PI) * 4 : 0) + sag * t * t;
      for (let v = -w; v <= w; v += 0.5) for (let u = -w; u <= w; u += 0.5) if (u * u + v * v <= w * w) put(f, x + u, y + v, st('blood', 3.4 + (u + v) * 0.9 / max(0.6, w) + t * 0.8)); }
    if (i) { const x = cx + cos(a) * (L + 2), y = cy + sin(a) * (L + 2) * up + sag; put(f, x, y, 'blood1'); if (hash(k, 4) > 0.5) put(f, x, y + 1, 'blood2'); }
  }
  if (i < 2) { const r = [6, 5][i]; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (hypot(x, y * 1.3) < r * (0.75 + noise(Math.atan2(y, x) * 2 + 9, i, 3) * 0.5)) put(f, cx + x, cy + y, st('blood', 3 + (x + y) * 0.32 + noise(x * 0.6 + 9, y * 0.6 + 9, 7) * 1.6)); put(f, cx - 2, cy - 3, 'blood0'); put(f, cx - 1, cy - 3, 'blood0h'); put(f, cx + 2, cy, 'blood1'); }
  return edge(f, 'blood4h');
}
// Smoke: a coil that opens, tears and rises.
export function smoke(i) {
  const S = 26, f = buf(S, S), R = [6.4, 9, 10.6, 11.6][i], cut = [0.24, 0.32, 0.46, 0.58][i], cy = 15 - i * 1.6;
  const den = (x, y) => { const dx = x - 13, dy = (y - cy) * 1.12, r = hypot(dx, dy) / R, a = Math.atan2(dy, dx) + r * 2.1 + i * 0.5; if (r > 1) return -1; return noise(cos(a) * 2.2 + 8, sin(a) * 2.2 + r * 3 + 8, 5 + i) * 0.75 + (1 - r) * [0.7, 0.55, 0.36, 0.22][i] - cut; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = den(x, y); if (d <= 0) continue; const lit = d - den(x - 1.4, y - 1.6), low = (y - cy) / R; put(f, x, y, st('stone', clamp(4.6 - lit * 7 + low * 1.5 + i * 0.4, 2, 7))); }
  return i < 3 ? edge(f, 'stone4h') : f;
}
// The Anchoress's crystal, 16 headings: a cut blade of ice, a ridge down its back, lit and dark facets, flaws inside.
export function crystal(i, slim = false) {
  const S = 34, f = buf(S, S), a = i / 16 * PI * 2, X = cos(a), Y = sin(a) * 0.55, l = hypot(X, Y), dx = X / l, dy = Y / l, L = (17 + 9 * abs(cos(a))) * (slim ? 0.95 : 1), W = (slim ? 2.7 : 3.9), nx = -dy, ny = dx, dn = ny > 0 || (ny === 0 && nx < 0) ? 1 : -1;
  const half = (u) => (u < -0.36 || u > 0.62 ? -1 : u < -0.14 ? W * (u + 0.36) / 0.22 * 0.86 + 0.3 : u < 0.06 ? W : W * (0.62 - u) / 0.56);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const px = x + 0.5 - 17, py = y + 0.5 - 17, u = (px * dx + py * dy) / L, v = (px * nx + py * ny) * dn, h = half(u); if (h < 0 || abs(v) > h) continue;
    let s = v < -0.4 ? (u < -0.14 ? 3 : u < 0.1 ? 1 : 2) : v < 0.5 ? 0 : u < -0.14 ? 7 : u < 0.1 ? 5 : 6; if (abs(u - 0.1) < 0.02 && v > 0.5) s = 3; if (hash(round(u * 20), round(v), 3) > 0.93) s += 1; put(f, x, y, st('holy', s)); }
  put(f, 17 + dx * L * 0.05 - nx * dn * W * 0.6, 17 + dy * L * 0.05 - ny * dn * W * 0.6, 'white'); return edge(f);
}
// The brass censer: a pierced lid like a little steeple, coals behind the bars, soot on the bowl.
export const thurible = (i) => Object.assign(ic((F) => {
  F.piece(ring([10, 2.2], 2.4, 2, 1), C.iron); F.piece(poly([[8.6, 4], [11.4, 4], [12.4, 7], [15.6, 10.6], [4.4, 10.6], [7.6, 7]]), C.goldD); F.piece(poly([[3.6, 11.6], [16.4, 11.6], [16, 16], [12.6, 19.2], [7.4, 19.2], [4, 16]]), C.gold); F.piece(rect(6.6, 19, 6.8, 2, 0.4), C.goldD); F.piece(rect(3, 10.4, 14, 1.8, 0.4), C.goldD);
  for (const [k, x] of [6, 9, 12, 15].entries()) { const h = (k + i) % 2; F.line([[x - 0.4, 13], [x - 0.4, 15.6]], 'ink0'); F.dot(x - 1, 14, h ? 'ember0' : 'ember1'); F.dot(x - 1, 15, h ? 'ember1' : 'ember2'); } for (const x of [8, 10, 12]) F.dot(x - 0.4, 8.6, i ? 'ember1' : 'ember2'); F.fold([[5, 17], [8, 18.6]], 1); }, 20, 22), {});
// The Rain's lash: a barbed cord, hot down its middle.
export function scourge(i) {
  const W = 14, H = 32, f = buf(W, H); for (let y = 0; y < H; y++) { const X = 7 + sin(y * 0.42 + i * 1.6) * 2.6, w = y > H - 5 ? 0.6 : 1.4; for (let q = -w; q <= w; q += 0.5) put(f, X + q, y, st('blood', 3 + q * 1.6 + (y % 4 < 2 ? 0 : 1.4))); if ((y + i * 2) % 5 < 3) put(f, X, y, 'blood0'); if ((y + i) % 6 === 0 && y < H - 4) { const s = (y / 6 + i) % 2 < 1 ? -1 : 1; put(f, X + s * 2, y, 'iron1'); put(f, X + s * 3, y + 1, 'iron0'); put(f, X + s * 3, y, 'iron3'); } }
  return Object.assign(edge(f, 'blood4h'), { ax: 7, ay: 31 });
}
export const link = (i) => ic((F) => { if (i) { F.piece(chain([[1.8, 3.5, 1], [8.2, 3.5, 1]]), C.iron); F.dot(3, 3, 'iron0'); } else { F.piece(ring([5, 3.5], 3.8, 2.8, 1.4), C.iron); F.dot(3, 2, 'iron0'); F.dot(8, 5, 'roof3'); } }, 10, 7);
export const hook = () => ic((F) => { F.piece(ring([3.6, 7], 2.8, 2.6, 1.2), C.iron); F.piece(chain([[6, 7, 1], [10.6, 7, 1.1]]), C.iron); for (const s of [-1, 1]) F.piece(poly([[10, 7 - s * 0.8], [13, 7 + s * 1.4], [13.6, 7 + s * 5.6], [10.4, 7 + s * 5], [12, 7 + s * 4.2], [11.4, 7 + s * 2.4], [9.6, 7 + s]]), C.steel, { cast: 0 }); F.dot(13, 2, 'white'); F.dot(12, 11, 'blood1'); }, 16, 14);

// A Reckoning's circle on the floor, 224 x 128 (12 frames, squashed to 0.55): two cut rings with letters between them, a
// seven-pointed star turning inside, then it burns out from the middle. One sheet entry a colour (`sigil_<ramp>`).
const LET = ['101111101', '010111010', '111010010', '110011110', '101010101', '011110011', '111101111', '010010111'];
export function sigil(i, R) {
  const W = 224, H = 128, f = buf(W, H), cx = W / 2, cy = H / 2, t = i / 11, q = 0.55, ease = 1 - (1 - min(1, t * 1.8)) ** 3, out = t < 0.55 ? 0 : (t - 0.55) / 0.45, r1 = 20 + ease * 84, spin = t * 1.1;
  const P = (x, y, k) => { const r = hypot(x, y) / r1; if (out && noise(x * 0.09 + 40, y * 0.09 + 40, 3) * 0.7 + r * 0.45 < out * 1.12) return; put(f, cx + x, cy + y * q, st(R, 3 + k + out * 2.4)); };
  const ringL = (r, k, w = 1) => { const m = floor(r * 7); for (let j = 0; j < m; j++) { const a = j / m * PI * 2; for (let e = 0; e < w; e++) P(cos(a) * (r - e), sin(a) * (r - e), k); } };
  const seg = (a, b, k, w = 1) => { const n = hypot(b[0] - a[0], b[1] - a[1]) * 1.3; for (let j = 0; j <= n; j++) for (let e = 0; e < w; e++) P(a[0] + (b[0] - a[0]) * j / n + e, a[1] + (b[1] - a[1]) * j / n, k); };
  ringL(r1, 0, 3); ringL(r1 - 4, 2); ringL(r1 * 0.8, 1, 2); ringL(r1 * 0.36, 1, 2); ringL(r1 * 0.3, 3);
  const n = 7, rs = r1 * 0.79, pt = (k) => { const a = k / n * PI * 2 - spin - PI / 2; return [cos(a) * rs, sin(a) * rs]; }; for (let k = 0; k < n; k++) seg(pt(k), pt(k + 3), k % 2 ? 1 : 2, 2);
  const m = 24; for (let k = 0; k < m; k++) { const a = k / m * PI * 2 + spin * 0.6, L = LET[(k * 5) % 8], s = r1 / 104; for (let j = 0; j < 9; j++) if (L[j] === '1') { const u = (j % 3 - 1) * 3.4 * s, v = (floor(j / 3) - 1) * 4.2 * s, rr = r1 * 0.895 + v; for (let e = 0; e < 2; e++) for (let g = 0; g < 2; g++) P(cos(a) * rr - sin(a) * u + e, sin(a) * rr + cos(a) * u + g, k % 3 ? 0 : -1); } }
  for (let k = 0; k < n; k++) { const [x, y] = pt(k); for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) if (abs(u) + abs(v) <= 5) P(x + u, y + v, abs(u) + abs(v) > 3 ? 3 : -1); }
  if (t < 0.5) { const L = 26 * (1 - t / 0.5); for (let d = -L; d <= L; d++) { const w = 3 * (1 - abs(d) / L); for (let e = -w; e <= w; e++) { P(d, e, -1); P(e, d, -1); } } }
  return Object.assign(f, { ax: cx, ay: cy });
}
// A Warden's fall: light comes down on it in torn strands, breaks along the floor, and is drawn back up. 12 frames.
export function wardenFall(i) {
  const W = 96, H = 176, f = buf(W, H), cx = W / 2, base = H - 18, t = i / 11, w = t < 0.25 ? 4 + t / 0.25 * 11 : 15 * (1 - (t - 0.25) / 0.75) ** 1.2 + 0.8, top = t < 0.15 ? base * (1 - t / 0.15) : 0, foot = t > 0.55 ? base - (t - 0.55) / 0.45 * 120 : base;
  for (let y = round(top); y < foot; y++) { const e = w * (0.72 + noise(y * 0.09 + i * 3.1, 1, 5) * 0.55) * (y > base - 16 ? 1 + (y - base + 16) / 34 : 1); for (let x = -round(e); x <= round(e); x++) { const u = abs(x) / max(1, e), g = noise((x + 60) * 0.55, y * 0.035 - i * 0.9 + 30, 8); if (u > 0.6 && g < 0.42) continue; put(f, cx + x, y, st('gold', clamp(1.4 + u * 4 + (g - 0.5) * 3.4, 1, 6))); } }
  if (t > 0.1 && t < 0.85) { const L = 44 * sin(min(1, (t - 0.1) / 0.5) * PI * 0.8); for (let k = 0; k < 17; k++) { const a = k / 17 * PI * 2 + hash(k, 3) * 0.3; let A = a; for (let d = 5; d < L * (0.5 + hash(k, 5) * 0.6); d++) { A += (hash(k, floor(d / 4), 2) - 0.5) * 0.14; put(f, cx + cos(A) * d, base + sin(A) * d * 0.45, st('gold', 1.5 + d / L * 4)); if (d < L * 0.3) put(f, cx + cos(A) * d, base + sin(A) * d * 0.45 + 1, st('gold', 3)); } } }
  if (t > 0.2) { const r = 8 + (t - 0.2) * 48; for (let k = 0; k < r * 6; k++) { const a = k / (r * 6) * PI * 2; if (noise(cos(a) * 3 + 9, sin(a) * 3 + 9, 4) > 0.2 + t * 0.45) put(f, cx + cos(a) * r, base + sin(a) * r * 0.45, st('gold', 2 + t * 4)); } }
  for (let k = 0; k < 16; k++) { const y = base - (t - k * 0.025) * 170 - 4, x = cx + sin(k * 2.3) * 26 + sin(t * 9 + k) * 2; if (t > k * 0.025 + 0.1 && y > 4 && y < base) { put(f, x, y, k % 3 ? 'ember1' : 'gold1'); put(f, x, y + 1, 'ember2'); if (k % 2) put(f, x, y + 2, 'ember3'); } }
  return Object.assign(f, { ax: cx, ay: base });
}
export const SIGIL_RAMPS = ['gold', 'holy', 'ember', 'violet', 'crimson', 'iron', 'sand', 'moss', 'blood', 'teal', 'rot', 'rose', 'flame'];
