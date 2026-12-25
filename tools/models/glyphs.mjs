// Round 198: every icon that sits on a disc (rites, talents, passives, HUD buttons, pause tiles, map and set badges),
// mirrored left to right by the way it is drawn. A glyph is a function of (a, v): a is the distance from the middle line
// (never negative, so both halves are the same), v runs down; 1 is the edge of the disc's ground. It answers 0 (nothing),
// 1 (the icon's own colour), 2 (its second metal) or 3 (carved in, dark). The light falls straight down.
// The one icon that points sideways is `resume` (SIDE): it is mirrored top to bottom.
import { IDX } from '../palette.mjs';

const { abs, hypot, sin, cos, sqrt, PI, max, min } = Math;
const B = (a, v, x, y, w, h) => abs(a - x) < w && abs(v - y) < h;
const D = (a, v, x, y, r) => hypot(a - x, v - y) < r;
const O = (a, v, x, y, r, w) => abs(hypot(a - x, v - y) - r) < w;
const EL = (a, v, x, y, p, q) => hypot((a - x) / p, (v - y) / q) < 1;
const EO = (a, v, x, y, p, q, w) => { const d = hypot((a - x) / p, (v - y) / q); return d < 1 && d > 1 - w; };
const DI = (a, v, x, y, w, h) => abs(a - x) / w + abs(v - y) / h < 1;
const L = (a, v, x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0, t = max(0, min(1, ((a - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy))); return hypot(a - x0 - dx * t, v - y0 - dy * t) < w; };
const UP = (a, v, y0, y1, w, x = 0) => v > y0 && v < y1 && abs(a - x) < w * (v - y0) / (y1 - y0); // a wedge, its point at y0
const DN = (a, v, y0, y1, w, x = 0) => v > y0 && v < y1 && abs(a - x) < w * (y1 - v) / (y1 - y0); // its point at y1
const DR = (a, v, x, y, r) => D(a, v, x, y, r) || UP(a, v, y - r * 2.1, y, r * 0.94, x);
const ARC = (a, v, y, r, w, k) => O(a, v, 0, y, r, w) && v < y - r * k;
const RAY = (a, v, y, an, r0, r1, w) => L(a, v, sin(an) * r0, y - cos(an) * r0, sin(an) * r1, y - cos(an) * r1, w);
const CH = (a, v, y, w, t, k = 0.8) => abs(v - y - a * k) < t && a < w; // a chevron pointing up
const S = (...q) => { let r = 0; for (const [k, on] of q) if (on) r = k; return r; }; // later layers win
// A knife standing on its pommel (tip at y0) or hanging (y0 > y1), at x.
const KN = (a, v, x, y0, y1, w) => { const t = (v - y0) / (y1 - y0), d = abs(a - x); if (t < 0 || t > 1) return 0; if (t < 0.64) return d < w * min(1, t * 3.4) ? 1 : 0; if (t < 0.71) return d < w * 2.3 ? 2 : 0; if (t > 0.92) return d < w * 1.05 ? 2 : 0; return d < w * 0.6 ? 2 : 0; };
// The same knife along any heading from (x, y), tip outward; its mirror image follows from a.
const KA = (a, v, x, y, an, len, w) => { const px = a - x, py = v - y, s = sin(an), c = -cos(an), t = px * s + py * c, d = px * c - py * s; return KN(d, len - t, 0, 0, len, w); };
// Two crossed knives: blades up, grips down, crossing at height y.
const XK = (a, v, y = 0.16, w = 0.12) => { const h = v - y, d = abs(a - abs(h) * 0.7) * 0.82; if (h < 0) return h > -0.96 && d < w * min(1, (h + 0.96) * 3) ? 1 : 0; return abs(h - 0.3) < 0.055 && abs(a - 0.21) < 0.2 ? 2 : h < 0.3 ? (d < w ? 1 : 0) : h < 0.6 && d < w * 0.72 ? 2 : 0; };
const heart = (a, v, k = 1) => D(a / k, v / k, 0.27, -0.2, 0.32) || (v / k > -0.16 && v / k < 0.62 && a / k < (0.62 - v / k) * 0.86 && a / k < 0.58);
const shield = (a, v, k = 1) => (a / k < 0.56 && v / k > -0.62 && v / k < 0.02) || (v / k >= 0.02 && v / k < 0.74 && a / k < 0.56 * sqrt(max(0, 1 - ((v / k - 0.02) / 0.72) ** 1.7)));
const cross = (a, v, y, s, w) => B(a, v, 0, y, w, s) || B(a, v, 0, y - s * 0.3, s * 0.7, w);
const plus = (a, v, y, s, w) => B(a, v, 0, y, w, s) || B(a, v, 0, y, s, w);
const glassHour = (a, v) => S([1, abs(v) < 0.52 && a < 0.07 + abs(v) * 0.76 && a > abs(v) * 0.76 - 0.1], [2, (v > 0.2 && v < 0.5 && a < (v - 0.14) * 0.72) || (v < -0.06 && v > -0.3 && a < abs(v) * 0.6)], [2, abs(abs(v) - 0.62) < 0.1 && a < 0.54]);
const flaskG = (a, v) => S([1, D(a, v, 0, 0.24, 0.48) || B(a, v, 0, -0.34, 0.17, 0.3)], [2, B(a, v, 0, -0.66, 0.26, 0.1)], [2, B(a, v, 0, -0.26, 0.22, 0.05)]);
const flame = (a, v, y, r) => DR(a, v, 0, y, r);
const chalice = (a, v) => S([1, (v > -0.56 && v < -0.02 && a < 0.5 * sqrt(max(0, 1 - ((v + 0.56) / 0.56) ** 2.4))) || B(a, v, 0, 0.18, 0.1, 0.3)], [2, B(a, v, 0, -0.52, 0.56, 0.07)], [2, B(a, v, 0, 0.12, 0.17, 0.07)], [1, v > 0.36 && v < 0.62 && a < 0.12 + (v - 0.36) * 1.3]);
const bellG = (a, v) => S([2, D(a, v, 0, 0.56, 0.14)], [2, O(a, v, 0, -0.64, 0.12, 0.06)], [1, v > -0.54 && v < 0.34 && a < 0.2 + max(0, v + 0.3) ** 1.6 * 0.5 + (v > -0.54 ? min(0.12, (v + 0.54) * 0.8) : 0)], [2, B(a, v, 0, 0.38, 0.62, 0.08)]);
const boots = (a, v) => S([1, B(a, v, 0.3, -0.12, 0.17, 0.42) || EL(a, v, 0.42, 0.42, 0.32, 0.2) && v < 0.52], [2, B(a, v, 0.3, -0.48, 0.21, 0.08)], [2, B(a, v, 0.42, 0.55, 0.33, 0.06)]);
const book = (a, v) => { const k = -0.2 * (1 - a / 0.74) ** 1.6 + 0.0, y = v - (0.1 + k * -1) * 0.9; return S([1, a < 0.7 && y > -0.52 && y < 0.36], [3, a < 0.05 && y > -0.52 && y < 0.36], [3, a > 0.18 && a < 0.56 && [-0.3, -0.1, 0.1].some((q) => abs(y - q) < 0.045)], [2, a < 0.74 && y > 0.36 && y < 0.48]); };
const scales = (a, v) => S([1, B(a, v, 0, 0.02, 0.07, 0.52)], [1, abs(v + 0.4 - a * 0.1) < 0.07 && a < 0.62], [2, D(a, v, 0, -0.56, 0.12)], [1, L(a, v, 0.54, -0.32, 0.36, 0.1, 0.035) || L(a, v, 0.54, -0.32, 0.72, 0.1, 0.035)], [2, v > 0.08 && hypot(a - 0.54, v - 0.08) < 0.24], [1, B(a, v, 0, 0.58, 0.34, 0.08)]);
const towerG = (a, v) => S([1, B(a, v, 0, 0.12, 0.4, 0.5) || (v > -0.6 && v <= -0.3 && (a < 0.11 || (a > 0.26 && a < 0.5))) || B(a, v, 0, -0.3, 0.5, 0.1)], [3, (v > 0.24 && v < 0.62 && a < 0.14) || D(a, v, 0, 0.24, 0.14)], [2, B(a, v, 0, 0.64, 0.56, 0.07)], [3, B(a, v, 0, -0.06, 0.045, 0.1)]);
const waves = (ys, w, k = 0.56, f = 9) => (a, v) => a < k && ys.some((y) => abs(v - y + cos(a * f) * 0.08) < w);
const moonUp = (a, v, r = 0.6) => D(a, v, 0, 0.06, r) && !D(a, v, 0, -0.24, r * 0.86);
const crown = (a, v) => S([1, B(a, v, 0, 0.26, 0.56, 0.2) || UP(a, v, -0.56, 0.1, 0.24) || (v > -0.36 && v < 0.1 && abs(a - 0.5 - (0.1 - v) * 0.1) < (v + 0.36) * 0.36)], [2, D(a, v, 0, -0.56, 0.1) || D(a, v, 0.55, -0.4, 0.09)], [2, B(a, v, 0, 0.5, 0.6, 0.07)], [3, D(a, v, 0, 0.24, 0.1) || D(a, v, 0.34, 0.24, 0.07)]);
const axe2 = (a, v) => S([1, a > 0.06 && a < 0.64 && abs(v + 0.24) < 0.12 + a ** 1.3 * 0.62], [3, abs(a - 0.4) < 0.035 && abs(v + 0.24) < 0.22], [2, B(a, v, 0, 0.04, 0.075, 0.68)], [2, D(a, v, 0, 0.7, 0.12)]);
const grave = (a, v) => S([1, (B(a, v, 0, 0.1, 0.4, 0.44) || D(a, v, 0, -0.32, 0.4))], [3, cross(a, v, -0.12, 0.26, 0.06)], [2, B(a, v, 0, 0.6, 0.6, 0.08)]);
const starG = (a, v, y, r) => (a / r) ** 0.62 + (abs(v - y) / r) ** 0.62 < 1;
const trumpet = (a, v) => S([1, v > -0.66 && v < 0.2 && a < 0.08 + max(0, 0 - v) ** 1.3 * 0.86], [1, B(a, v, 0, 0.3, 0.07, 0.36)], [2, abs(v + 0.62) < 0.07 && a < 0.56], [2, B(a, v, 0, 0.1, 0.15, 0.06)], [2, B(a, v, 0, 0.66, 0.13, 0.07)]);
const speed = (a, v, y0, y1) => [0.14, 0.42].some((x, i) => B(a, v, x, (y0 + y1) / 2 - i * 0.08, 0.045, (y1 - y0) / 2 - i * 0.05));
const cogG = (a, v, r = 0.44) => { const d = hypot(a, v), q = Math.atan2(v, a) * 4 / PI; return S([1, d < r || (d < r + 0.22 && abs(q - Math.round(q)) < 0.26)], [2, d < r * 0.62], [3, d < r * 0.36]); };
const sun = (a, v, r, r0, r1, w, n = 8) => { let q = D(a, v, 0, 0, r); for (let k = 0; k <= n / 2; k++) q ||= RAY(a, v, 0, k * 2 * PI / n, r0, r1, w); return q; };
const linkV = (a, v, y) => EL(a, v, 0, y, 0.32, 0.36) && !EL(a, v, 0, y, 0.14, 0.18), linkE = (a, v, y) => B(a, v, 0, y, 0.1, 0.3);

// ------------------------------------------------------- HUD and tiles ---
export const HUD_G = {
  dash: (a, v) => S([1, CH(a, v, -0.62, 0.52, 0.14) || CH(a, v, -0.2, 0.52, 0.14)], [2, speed(a, v, 0.42, 0.78)]),
  pause: (a, v) => (B(a, v, 0.26, 0, 0.13, 0.5) ? 1 : 0),
  talk: (a, v) => S([1, hypot(a / 1.24, v + 0.12) < 0.54 || DN(a, v, 0.3, 0.78, 0.24)], [3, B(a, v, 0, -0.26, 0.38, 0.06) || B(a, v, 0, 0.0, 0.26, 0.06)]),
  use: (a, v) => S([1, B(a, v, 0, 0.18, 0.5, 0.42) || (v <= -0.2 && D(a, v, 0, -0.2, 0.5))], [3, B(a, v, 0, 0.2, 0.3, 0.4) || (v <= -0.2 && D(a, v, 0, -0.2, 0.3))], [2, UP(a, v, -0.16, 0.6, 0.26)], [2, B(a, v, 0, 0.66, 0.66, 0.08)]),
  descend: (a, v) => S([1, B(a, v, 0, -0.34, 0.13, 0.36) || DN(a, v, -0.1, 0.42, 0.46)], [2, B(a, v, 0, 0.62, 0.52, 0.09)]),
  bag: (a, v) => S([1, (hypot(a / 1.1, v - 0.2) < 0.5 && v > -0.24) || (v > -0.62 && v < -0.3 && a < 0.2 + (-0.3 - v) * 0.5)], [2, B(a, v, 0, -0.29, 0.3, 0.075)], [3, D(a, v, 0, 0.22, 0.13)]),
  lock: (a, v) => S([2, v < 0 && O(a, v, 0, -0.18, 0.36, 0.1)], [2, B(a, v, 0.36, -0.08, 0.1, 0.14)], [1, B(a, v, 0, 0.28, 0.54, 0.38)], [3, D(a, v, 0, 0.2, 0.12) || B(a, v, 0, 0.38, 0.055, 0.16)]),
  map: (a, v) => S([1, a < 0.6 && abs(v + (a < 0.2 ? 0.04 : -(a - 0.2) * 0.22 + 0.04)) < 0.52], [3, abs(a - 0.2) < 0.045 && abs(v + 0.04) < 0.5], [2, L(a, v, 0, 0.02, 0.09, 0.11, 0.05) || L(a, v, 0, 0.02, 0.09, -0.07, 0.05)], [3, B(a, v, 0.4, -0.16, 0.08, 0.04) || B(a, v, 0.4, 0.14, 0.08, 0.04)]),
  close: (a, v) => (abs(a - abs(v)) < 0.2 && a < 0.5 ? 1 : 0),
  knob: (a, v) => (plus(a, v, 0, 0.56, 0.14) ? 1 : 0),
};
export const TILE_G = {
  bag: HUD_G.bag, map: HUD_G.map,
  wounds: (a, v) => S([1, DR(a, v, 0, 0.24, 0.46)], [3, B(a, v, 0, 0.22, 0.05, 0.3) || L(a, v, 0, 0.1, 0.2, 0, 0.04) || L(a, v, 0, 0.36, 0.2, 0.26, 0.04)]),
  story: (a, v) => S([1, B(a, v, 0, 0, 0.42, 0.5)], [2, B(a, v, 0, -0.56, 0.6, 0.12) || B(a, v, 0, 0.56, 0.6, 0.12)], [3, [-0.24, 0, 0.24].some((y) => B(a, v, 0, y, 0.26, 0.05))]),
  codex: book,
  shop: (a, v) => S([1, D(a, v, 0, 0, 0.62)], [3, O(a, v, 0, 0, 0.48, 0.045)], [2, cross(a, v, 0.04, 0.3, 0.075)]),
  news: (a, v) => S([1, B(a, v, 0, 0.02, 0.66, 0.44)], [3, abs(v + 0.42 - (0.66 - a) * 0.78) < 0.055 && v < 0.12], [2, D(a, v, 0, 0.14, 0.17)]),
  settings: cogG,
  auto: (a, v) => S([1, O(a, v, 0, 0.04, 0.5, 0.09) && !(v < -0.2 && a < 0.3)], [1, L(a, v, 0.28, -0.36, 0.28, -0.66, 0.07) || L(a, v, 0.28, -0.38, 0.54, -0.42, 0.07)], [2, D(a, v, 0, 0.04, 0.17)]),
  dev: (a, v) => S([1, L(a, v, 0.24, -0.4, 0.62, 0, 0.1) || L(a, v, 0.62, 0, 0.24, 0.4, 0.1)], [2, B(a, v, 0, 0, 0.07, 0.34)]),
  layout: (a, v) => S([1, B(a, v, 0.31, -0.31, 0.22, 0.22)], [2, B(a, v, 0.31, 0.31, 0.22, 0.22)]),
  sound: (a, v) => S([1, bellG(a * 1.35, v * 1.2) === 1], [2, bellG(a * 1.35, v * 1.2) === 2], [2, a > 0.5 && O(a, v, 0.28, -0.06, 0.38, 0.055) && abs(v + 0.06) < 0.26]),
  muted: (a, v) => S([1, bellG(a * 1.2, v * 1.1) === 1], [1, bellG(a * 1.2, v * 1.1) === 2], [3, abs(a - abs(v)) < 0.22 && a < 0.66], [2, abs(a - abs(v)) < 0.12 && a < 0.62]),
  kin: (a, v) => S([1, O(a, v, 0, -0.32, 0.27, 0.085) && !(v > -0.16 && a < 0.1)], [2, O(a, v, 0, 0.32, 0.27, 0.085) && !(v < 0.16 && a > 0.1 && v < 0.12)], [3, B(a, v, 0, 0, 0.07, 0.2)]), // round 213: two links of a chain
  resume: (u, h) => (u > -0.4 && h < (0.62 - u) * 0.62 ? 1 : 0), // SIDE: u is signed, h the distance from the middle line
};
export const SIDE = new Set([TILE_G.resume]);

// --------------------------------------------------------------- rites ---
export const RITE_G = {
  // The Saint.
  flask: (a, v) => S([flaskG(a, v), true], [3, cross(a, v, 0.26, 0.24, 0.055)]),
  wave: (a, v) => S([1, ARC(a, v, 0.62, 0.62, 0.09, 0.3) || ARC(a, v, 0.62, 0.92, 0.09, 0.42) || ARC(a, v, 0.62, 1.22, 0.09, 0.62)], [2, DR(a, v, 0, 0.5, 0.2)]),
  storm: (a, v) => S([1, [0, 0.44, 0.88].some((n) => RAY(a, v, 0.66, n, 0.2, n ? 1.2 : 1.3, 0.07))], [2, [0, 0.44, 0.88].some((n) => { const x = sin(n) * 0.34, y = 0.66 - cos(n) * 0.34; return L(a, v, x - cos(n) * 0.09, y - sin(n) * 0.09, x + cos(n) * 0.09, y + sin(n) * 0.09, 0.055); })], [2, D(a, v, 0, 0.66, 0.15)]),
  step: (a, v) => S([1, flame(a, v, -0.02, 0.32) || DR(a, v, 0.42, 0.1, 0.15)], [2, DR(a, v, 0, 0.06, 0.15)], [1, CH(a, v, 0.42, 0.56, 0.08, 0.4)]),
  brand: (a, v) => S([1, O(a, v, 0, 0, 0.62, 0.1)], [2, cross(a, v, 0.04, 0.42, 0.09)], [2, D(a, v, 0, 0.62, 0.1) || D(a, v, 0, -0.62, 0.1) || D(a, v, 0.62, 0, 0.1)]),
  hymn: (a, v) => S([2, [0.07, 0.22].some((x) => B(a, v, x, -0.02, 0.03, 0.42))], [1, (v < 0.52 && v > -0.62 && abs(a - (0.36 + 0.14 * sin((v + 0.62) * 3.4) - (v > 0.2 ? (v - 0.2) * 0.9 : 0))) < 0.08) || B(a, v, 0, 0.5, 0.24, 0.09) || B(a, v, 0, -0.44, 0.44, 0.06)], [2, D(a, v, 0.42, -0.66, 0.12)]),
  chain: (a, v) => S([1, linkV(a, v, -0.48) || linkV(a, v, 0.48)], [2, linkE(a, v, 0)]),
  shackle: (a, v) => S([1, O(a, v, 0, 0, 0.44, 0.09)], [2, O(a, v, 0.48, -0.48, 0.14, 0.07) || O(a, v, 0.48, 0.48, 0.14, 0.07)], [2, D(a, v, 0, 0, 0.12)]),
  censer: (a, v) => S([2, L(a, v, 0, -0.76, 0.4, -0.02, 0.035)], [2, O(a, v, 0, -0.76, 0.1, 0.05)], [1, (v > -0.4 && v < 0 && a < 0.44 * sqrt(max(0, 1 - (v / 0.4) ** 2))) || (v >= 0 && v < 0.52 && a < 0.46 * sqrt(max(0, 1 - (v / 0.56) ** 2)))], [3, D(a, v, 0, -0.16, 0.075) || D(a, v, 0.2, -0.12, 0.06)], [2, B(a, v, 0, 0.02, 0.52, 0.065)], [2, B(a, v, 0, 0.6, 0.26, 0.07)]),
  ward: (a, v) => S([1, shield(a, v)], [2, shield(a, v) && !shield(a, v, 0.82)], [3, cross(a, v, 0.02, 0.36, 0.07)]),
  nailring: (a, v) => S([1, [0, 1, 2, 3, 4].some((k) => RAY(a, v, 0, k * PI / 4, 0.34, 0.8, k % 2 ? 0.065 : 0.08))], [2, O(a, v, 0, 0, 0.24, 0.09)]),
  asperse: (a, v) => S([1, DR(a, v, 0.4, 0.42, 0.22)], [1, DR(a, v, 0, -0.12, 0.27)], [2, DR(a, v, 0, 0.62, 0.11)]),
  penance: (a, v) => S([1, [0, 1, 2, 3, 4].some((k) => RAY(a, v, 0, k * PI / 4, 0.3, k % 2 ? 0.66 : 0.84, k % 2 ? 0.06 : 0.1))], [2, D(a, v, 0, 0, 0.28)], [3, D(a, v, 0, 0, 0.12)]),
  pillars: (a, v) => S([1, B(a, v, 0, 0, 0.15, 0.66) || B(a, v, 0.44, 0.16, 0.12, 0.5)], [2, B(a, v, 0, -0.68, 0.21, 0.07) || B(a, v, 0.44, -0.36, 0.17, 0.06)], [2, B(a, v, 0, 0.68, 0.68, 0.08)], [3, B(a, v, 0, 0, 0.03, 0.5) || B(a, v, 0.44, 0.16, 0.025, 0.36)]),
  font: (a, v) => S([1, (v > -0.34 && v < 0.12 && a < 0.72 * sqrt(max(0, 1 - ((v + 0.34) / 0.46) ** 2))) || B(a, v, 0, 0.3, 0.12, 0.26) || (v > 0.44 && v < 0.7 && a < 0.16 + (v - 0.44) * 1.2)], [2, EL(a, v, 0, -0.36, 0.7, 0.13)], [2, DR(a, v, 0, -0.52, 0.11)]),
  volley: (a, v) => S([1, B(a, v, 0, 0, 0.055, 0.62) || B(a, v, 0.42, 0.16, 0.05, 0.5)], [1, UP(a, v, -0.84, -0.46, 0.19) || UP(a, v, -0.58, -0.24, 0.17, 0.42)], [2, B(a, v, 0, 0.56, 0.14, 0.13) || B(a, v, 0.42, 0.6, 0.12, 0.1)]),
  pilgrim: (a, v) => S([1, flame(a, v, -0.2, 0.33)], [2, DR(a, v, 0, -0.12, 0.15)], [2, B(a, v, 0, 0.14, 0.3, 0.07)], [1, B(a, v, 0, 0.42, 0.11, 0.26)], [2, B(a, v, 0, 0.7, 0.3, 0.07)]),
  greatpen: (a, v) => S([1, abs(a - abs(v)) < 0.1 && a < 0.44], [2, O(a, v, 0.52, -0.52, 0.17, 0.08) || O(a, v, 0.52, 0.52, 0.17, 0.08)], [2, D(a, v, 0, 0, 0.18)], [3, D(a, v, 0, 0, 0.07)]),
  // The Vesper.
  smite: (a, v) => S([KN(a, v, 0, -0.8, 0.78, 0.125), true], [1, DR(a, v, 0.46, -0.02, 0.16)]),
  undertow: (a, v) => S([1, abs(a - abs(sin((v + 0.2) * 3.5)) * 0.32) < 0.085 && v > -0.46 && v < 0.76], [1, EL(a, v, 0.28, -0.56, 0.17, 0.19)], [2, B(a, v, 0, -0.02, 0.05, 0.72)], [2, D(a, v, 0, -0.76, 0.1)]),
  nailburst: (a, v) => S([KA(a, v, 0, 0.72, 1.12, 1.0, 0.08), true], [KA(a, v, 0, 0.72, 0.56, 1.24, 0.085), KA(a, v, 0, 0.72, 0.56, 1.24, 0.085) > 0], [KN(a, v, 0, -0.76, 0.72, 0.09), KN(a, v, 0, -0.76, 0.72, 0.09) > 0]),
  charge: (a, v) => S([KN(a, v, 0, -0.82, 0.4, 0.12), true], [1, B(a, v, 0.44, 0.1, 0.05, 0.4) || B(a, v, 0.24, 0.52, 0.05, 0.24)], [1, B(a, v, 0, 0.64, 0.05, 0.16)]),
  shackleblow: (a, v) => S([1, O(a, v, 0, 0.12, 0.5, 0.1) && !(v < 0 && a < 0.2)], [2, D(a, v, 0.5, 0.12, 0.13)], [KN(a, v, 0, 0.8, -0.8, 0.11), KN(a, v, 0, 0.8, -0.8, 0.11) > 0]),
  cinderslam: (a, v) => S([1, DR(a, v, 0, 0.02, 0.2) || DR(a, v, 0.36, 0.06, 0.16)], [2, EO(a, v, 0, 0.36, 0.68, 0.32, 0.28)]),
  hook: (a, v) => S([1, B(a, v, 0, 0.02, 0.08, 0.52)], [1, O(a, v, 0.26, 0.34, 0.27, 0.085) && v > 0.32], [1, UP(a, v, 0.02, 0.36, 0.15, 0.53)], [2, O(a, v, 0, -0.62, 0.15, 0.07)], [2, B(a, v, 0, -0.34, 0.24, 0.06)]),
  chainsweep: (a, v) => { const r = hypot(a, v), q = Math.atan2(v, a) * 6 / PI; return S([1, abs(r - 0.52) < 0.065], [2, abs(r - 0.52) < 0.19 && abs(q - Math.round(q)) < 0.16], [1, DR(a, v, 0, 0.1, 0.2)]); },
  toll: (a, v) => S([XK(a, v, 0.22, 0.11), true], [2, ARC(a, v, 0.24, 0.72, 0.05, 0.88) || ARC(a, v, 0.24, 0.98, 0.05, 0.9)]),
  vow: (a, v) => S([1, (v > -0.72 && v < -0.02 && a < 0.42 * sqrt(max(0, 1 - ((v + 0.2) / 0.54) ** 2))) || (v >= -0.12 && v < 0.74 && a < 0.36 + (v + 0.12) * 0.34)], [3, EL(a, v, 0, -0.16, 0.25, 0.32)], [3, v > 0.2 && B(a, v, 0, 0.48, 0.035, 0.3)], [2, D(a, v, 0, 0.18, 0.1)]),
  shards: (a, v) => S([KN(a, v, 0, 0.78, -0.72, 0.09), true], [KN(a, v, 0.42, 0.66, -0.66, 0.08), KN(a, v, 0.42, 0.66, -0.66, 0.08) > 0], [1, B(a, v, 0, -0.2, 0.7, 0.1)]),
  wellspring: (a, v) => S([1, (v > -0.3 && v < 0.7 && a < 0.34 * min(1, sqrt(max(0, (0.76 - v) * 3.4))))], [1, B(a, v, 0, -0.38, 0.2, 0.12)], [2, B(a, v, 0, -0.62, 0.28, 0.12)], [3, plus(a, v, 0.18, 0.2, 0.065)]),
  tolling: (a, v) => S([1, [0, 1, 2, 3, 4].some((k) => { const n = k * PI / 4, t = a * sin(n) - v * cos(n), d = abs(a * cos(n) + v * sin(n)), R = k % 2 ? 0.62 : 0.84; return t > 0.2 && t < R && d < 0.13 * (R - t) / (R - 0.2) + 0.02; })], [2, O(a, v, 0, 0, 0.42, 0.045)], [2, D(a, v, 0, 0, 0.17)], [3, D(a, v, 0, 0, 0.06)]),
  hammer: (a, v) => S([KN(a, v, 0, 0.84, -0.8, 0.17), true], [1, B(a, v, 0.52, -0.3, 0.05, 0.36) || B(a, v, 0.34, -0.62, 0.05, 0.14)]),
  deluge: (a, v) => S([1, DR(a, v, 0, -0.08, 0.32)], [2, DR(a, v, 0.5, 0.02, 0.12)], [1, waves([0.46], 0.075, 0.76, 8)(a, v)], [2, waves([0.68], 0.06, 0.52, 8)(a, v)]),
  hundredblows: (a, v) => S([1, [-0.62, -0.26, 0.1].some((y) => L(a, v, 0.06, y + 0.52, 0.68, y - 0.06, 0.055))], [2, B(a, v, 0, -0.04, 0.05, 0.74)], [2, DI(a, v, 0, -0.66, 0.14, 0.2)]),
  pyre: (a, v) => S([1, DR(a, v, 0, 0.12, 0.42) || DR(a, v, 0.46, 0.3, 0.17)], [3, XK(a * 0.9, v - 0.22, 0.16, 0.24) > 0], [2, XK(a * 0.9, v - 0.22, 0.16, 0.12) > 0]),
  verdict: glassHour,
  // The Anchoress: built from shards.
  svolley: (a, v) => S([1, DI(a, v, 0, -0.14, 0.2, 0.62) || DI(a, v, 0.44, 0.14, 0.17, 0.5)], [2, DI(a, v, 0, -0.14, 0.08, 0.34) || DI(a, v, 0.44, 0.14, 0.06, 0.26)]),
  consecrate: (a, v) => S([1, DI(a, v, 0, -0.2, 0.25, 0.58)], [2, DI(a, v, 0, -0.2, 0.09, 0.3)], [2, B(a, v, 0, 0.54, 0.66, 0.07)], [1, B(a, v, 0, 0.38, 0.4, 0.06)]),
  shrapnel: (a, v) => S([1, [0, 1, 2, 3].some((k) => { const n = k * PI / 3, x = sin(n) * 0.58, y = -cos(n) * 0.58, p = (a - x) * cos(n) + (v - y) * sin(n), t = (a - x) * sin(n) - (v - y) * cos(n); return abs(p) / 0.11 + abs(t) / 0.26 < 1; })], [2, DI(a, v, 0, 0, 0.22, 0.3)]),
  flight: (a, v) => S([1, DI(a, v, 0, -0.36, 0.22, 0.44)], [2, CH(a, v, 0.08, 0.58, 0.085, 0.7) || CH(a, v, 0.36, 0.46, 0.075, 0.7)]),
  snova: (a, v) => S([2, O(a, v, 0, 0, 0.38, 0.045)], [1, [0, 1, 2, 3, 4].some((k) => { const n = k * PI / 4; return DI(a, v, sin(n) * 0.62, -cos(n) * 0.62, 0.12, 0.2); })], [1, DI(a, v, 0, 0, 0.17, 0.24)]),
  emberrelic: (a, v) => S([1, DI(a, v, 0, 0.18, 0.28, 0.56)], [2, DI(a, v, 0, 0.18, 0.1, 0.28)], [2, DR(a, v, 0, -0.52, 0.14)], [1, DR(a, v, 0.48, 0.3, 0.14)]),
  sward: (a, v) => S([1, shield(a, v) && !shield(a, v, 0.74)], [2, DI(a, v, 0, -0.02, 0.2, 0.36)]),
  votive: (a, v) => S([1, DI(a, v, 0, 0.2, 0.19, 0.5) || DI(a, v, 0.46, 0.34, 0.15, 0.36)], [2, DR(a, v, 0, -0.44, 0.13) || DR(a, v, 0.46, -0.12, 0.1)]),
  shardchain: (a, v) => S([1, DI(a, v, 0, -0.5, 0.2, 0.34) || DI(a, v, 0, 0.5, 0.2, 0.34)], [2, EO(a, v, 0, 0, 0.2, 0.26, 0.42)], [2, O(a, v, 0.46, 0, 0.13, 0.055)], [1, B(a, v, 0.26, 0, 0.09, 0.05)]),
  splinter: (a, v) => S([1, DI(a, v, 0, -0.18, 0.17, 0.58) || DI(a, v, 0.42, -0.06, 0.15, 0.42)], [2, B(a, v, 0, 0.44, 0.66, 0.1)], [3, D(a, v, 0, 0.44, 0.06) || D(a, v, 0.36, 0.44, 0.05)]),
  mending: (a, v) => S([1, plus(a, v, 0, 0.62, 0.15)], [2, DI(a, v, 0.46, -0.46, 0.13, 0.2) || DI(a, v, 0.46, 0.46, 0.13, 0.2)]),
  shardknell: (a, v) => S([bellG(a, v), true], [3, DI(a, v, 0, -0.02, 0.12, 0.24)]),
  shattered: (a, v) => S([1, DI(a, v, 0, 0, 0.5, 0.8)], [3, abs(a - 0.09 - abs(sin(v * 9)) * 0.07) < 0.04 || L(a, v, 0.12, -0.1, 0.4, -0.16, 0.035)], [2, DI(a, v, 0.62, -0.42, 0.1, 0.16) || DI(a, v, 0.62, 0.42, 0.1, 0.16)]),
  cathedral: (a, v) => S([1, B(a, v, 0.5, 0.26, 0.1, 0.42) || (v <= -0.14 && O(a, v, 0, -0.14, 0.5, 0.1))], [1, DI(a, v, 0, 0.2, 0.18, 0.42)], [2, B(a, v, 0, 0.68, 0.66, 0.06)], [2, DI(a, v, 0, -0.74, 0.1, 0.14)]),
  hundredshards: (a, v) => S([1, DI(a, v, 0.44, -0.42, 0.14, 0.26) || DI(a, v, 0.44, 0.42, 0.14, 0.26)], [2, DI(a, v, 0, 0, 0.19, 0.34)], [1, DI(a, v, 0, -0.62, 0.12, 0.2) || DI(a, v, 0, 0.62, 0.12, 0.2)]),
  relicpyre: (a, v) => S([1, flame(a, v, 0.06, 0.46)], [3, DI(a, v, 0, 0.1, 0.24, 0.36)], [2, DI(a, v, 0, 0.1, 0.15, 0.26)], [2, L(a, v, 0, 0.56, 0.5, 0.7, 0.07)]),
  reliquaryfont: (a, v) => S([2, EO(a, v, 0, 0.4, 0.72, 0.3, 0.26)], [1, DI(a, v, 0, -0.16, 0.22, 0.58)], [2, DI(a, v, 0, -0.16, 0.08, 0.3)]),
  relicjudge: (a, v) => S([1, DI(a, v, 0, 0.18, 0.2, 0.62)], [2, B(a, v, 0, -0.38, 0.4, 0.07)], [2, B(a, v, 0, -0.6, 0.07, 0.18)], [1, B(a, v, 0.54, -0.1, 0.045, 0.3)]),
};
// -------------------------------------------------------------- badges ---
export const BADGE_G = {
  gate: (a, v) => (a < 0.62 && v > -0.6 && v < 0.62 && !(a < 0.32 && (v > 0 || D(a, v, 0, 0, 0.32))) ? 1 : 0),
  market: (a, v) => S([1, D(a, v, 0, 0, 0.62)], [3, O(a, v, 0, 0, 0.42, 0.06)], [3, D(a, v, 0, 0, 0.14)]),
  plush: (a, v) => (heart(a, v, 1.05) ? 1 : 0), tavern: (a, v) => (chalice(a, v) ? 1 : 0),
  forge: (a, v) => (B(a, v, 0, -0.26, 0.68, 0.18) || (v > -0.1 && v < 0.3 && a < 0.42 - (v + 0.1) * 0.6) || B(a, v, 0, 0.44, 0.44, 0.16) ? 1 : 0),
  acre: (a, v) => S([1, B(a, v, 0, 0.14, 0.42, 0.42) || D(a, v, 0, -0.22, 0.42)], [3, cross(a, v, 0.02, 0.28, 0.07)]),
  descend: (a, v) => (B(a, v, 0, -0.3, 0.16, 0.34) || DN(a, v, -0.12, 0.6, 0.6) ? 1 : 0),
  rift: (a, v) => (O(a, v, 0, 0, 0.54, 0.11) || DR(a, v, 0, 0.08, 0.2) ? 1 : 0),
  lock: (a, v) => (HUD_G.lock(a, v) % 3 ? 1 : HUD_G.lock(a, v)), npc: HUD_G.talk, board: (a, v) => TILE_G.story(a, v),
  relic: (a, v) => (cross(a, v, 0, 0.62, 0.13) ? 1 : 0), pool: (a, v) => S([1, EL(a, v, 0, 0.04, 0.68, 0.42)], [3, EO(a, v, 0, 0.04, 0.5, 0.28, 0.3)]),
  ench: (a, v) => S([1, starG(a, v, 0, 0.8)], [3, D(a, v, 0, 0, 0.12)]),
  saint: (a, v) => (EO(a, v, 0, -0.5, 0.4, 0.2, 0.44) || D(a, v, 0, -0.1, 0.22) || (v > 0.12 && v < 0.66 && a < 0.14 + (v - 0.12) * 0.9) ? 1 : 0),
  // The vestment sets.
  nails: (a, v) => (DN(a, v, -0.44, 0.6, 0.13) || DN(a, v, -0.44, 0.6, 0.13, 0.42) || B(a, v, 0, -0.5, 0.17, 0.1) || B(a, v, 0.42, -0.5, 0.17, 0.1) ? 1 : 0),
  stride: (a, v) => S([1, flame(a, v, 0.2, 0.42)], [3, DR(a, v, 0, 0.32, 0.14)]), font: (a, v) => (RITE_G.font(a, v) ? 1 : 0),
  confessor: (a, v) => (EO(a, v, 0, -0.42, 0.28, 0.34, 0.42) || EO(a, v, 0, 0.42, 0.28, 0.34, 0.42) || B(a, v, 0, 0, 0.09, 0.26) ? 1 : 0),
  choir: (a, v) => (B(a, v, 0, 0.26, 0.12, 0.42) || B(a, v, 0.44, 0.34, 0.12, 0.34) || DR(a, v, 0, -0.4, 0.13) || DR(a, v, 0.44, -0.24, 0.12) ? 1 : 0),
  reliquary: (a, v) => S([1, DI(a, v, 0, 0, 0.42, 0.74)], [3, DI(a, v, 0, 0, 0.16, 0.34)]),
  iron: (a, v) => (XK(a, v, 0.14, 0.14) ? 1 : 0),
  road: (a, v) => (moonUp(a, v, 0.62) || starG(a, v, -0.38, 0.22) ? 1 : 0), alms: (a, v) => (flaskG(a, v) ? 1 : 0), gaol: (a, v) => (RITE_G.hook(a, v) ? 1 : 0),
  bell: (a, v) => S([1, [0, 1, 2, 3, 4].some((k) => { const n = k * PI / 4, t = a * sin(n) - v * cos(n), d = abs(a * cos(n) + v * sin(n)); return t > 0.1 && t < 0.76 && d < 0.17 * (0.76 - t) / 0.6 + 0.02; })], [3, D(a, v, 0, 0, 0.14)]),
  glass: (a, v) => (DI(a, v, 0, 0, 0.18, 0.74) || DI(a, v, 0.42, 0.06, 0.16, 0.54) ? 1 : 0),
  psalter: (a, v) => (book(a, v) === 3 ? 3 : book(a, v) ? 1 : 0),
  lantern: (a, v) => S([1, B(a, v, 0, 0.12, 0.38, 0.44) || UP(a, v, -0.62, -0.26, 0.44) || O(a, v, 0, -0.68, 0.1, 0.05)], [3, B(a, v, 0, 0.12, 0.22, 0.28)], [1, DR(a, v, 0, 0.2, 0.13)]),
  thorn: (a, v) => (O(a, v, 0, 0, 0.44, 0.1) || [0, 1, 2, 3, 4].some((k) => RAY(a, v, 0, k * PI / 4, 0.44, 0.76, 0.075)) ? 1 : 0),
};
// ------------------------------------------------------------ passives ---
export const PASS_G = {
  answer: (a, v) => S([1, B(a, v, 0, 0.06, 0.07, 0.6) || UP(a, v, -0.82, -0.36, 0.24)], [2, O(a, v, 0, 0.1, 0.42, 0.075) && v > -0.1]),
  firstblood: (a, v) => S([1, DR(a, v, 0, 0.2, 0.46)], [2, DR(a, v, 0, 0.3, 0.17)]),
  close: (a, v) => S([1, O(a, v, 0, 0, 0.56, 0.1)], [2, D(a, v, 0, 0, 0.2)]),
  kindling: (a, v) => S([1, flame(a, v, 0.12, 0.38)], [2, DR(a, v, 0, 0.2, 0.17)], [1, L(a, v, 0, 0.6, 0.46, 0.7, 0.08)]),
  zealfury: (a, v) => S([1, CH(a, v, -0.66, 0.5, 0.12) || CH(a, v, 0.18, 0.5, 0.12)], [2, CH(a, v, -0.24, 0.5, 0.12)]),
  headsman: axe2,
  hide: (a, v) => S([1, shield(a, v)], [2, shield(a, v) && !shield(a, v, 0.76)]),
  secondwind: (a, v) => S([1, heart(a, v)], [2, B(a, v, 0, 0.02, 0.07, 0.24) || CH(a, v, -0.24, 0.24, 0.075)]),
  stillwater: (a, v) => S([1, waves([-0.36, 0.42], 0.09, 0.66)(a, v)], [2, waves([0.03], 0.09, 0.66)(a, v)]),
  ironvigil: (a, v) => S([1, B(a, v, 0, 0, 0.46, 0.64)], [2, B(a, v, 0, 0, 0.09, 0.64) || B(a, v, 0, -0.1, 0.46, 0.08)], [3, D(a, v, 0.3, -0.42, 0.07) || D(a, v, 0.3, 0.42, 0.07)]),
  mending: (a, v) => S([1, plus(a, v, 0, 0.62, 0.2)], [2, D(a, v, 0, 0, 0.12)]),
  pace: (a, v) => S([1, CH(a, v, -0.5, 0.54, 0.13)], [2, CH(a, v, 0, 0.54, 0.13)]),
  devout: glassHour,
  fontstep: (a, v) => S([1, EO(a, v, 0, 0.42, 0.68, 0.3, 0.32)], [2, DR(a, v, 0, 0.02, 0.24)]),
  gravesense: grave,
  coin: (a, v) => S([1, D(a, v, 0, 0, 0.6)], [3, O(a, v, 0, 0, 0.42, 0.05)], [2, DI(a, v, 0, 0, 0.2, 0.26)]),
  bloodtithe: (a, v) => S([chalice(a, (v - 0.1) * 1.1), true], [2, DR(a, v, 0, -0.62, 0.1)]),
  hunter: (a, v) => (DN(a, v, -0.62, 0.74, 0.15) || (v > -0.6 && v < 0.56 && abs(a - 0.44 + (v + 0.6) * 0.1) < 0.14 * (0.56 - v) / 1.16) ? 1 : D(a, v, 0, -0.62, 0.15) || D(a, v, 0.44, -0.58, 0.14) ? 2 : 0),
  breaker: (a, v) => S([2, B(a, v, 0, 0.26, 0.09, 0.5)], [1, B(a, v, 0, -0.38, 0.58, 0.24)], [3, B(a, v, 0.36, -0.38, 0.035, 0.24)]),
  burst: (a, v) => S([1, sun(a, v, 0, 0.3, 0.8, 0.08)], [2, D(a, v, 0, 0, 0.24)]),
  laststand: (a, v) => S([1, (a < 0.46 && v > -0.6 && v < 0.5 - a * 0.7)], [2, cross(a, v, -0.12, 0.3, 0.07)], [2, B(a, v, 0, -0.64, 0.62, 0.075)]),
  deft: (a, v) => S([1, D(a, v, 0.1, 0, 0.62) && !D(a, v, -0.06, 0, 0.56) && a > 0.3], [2, B(a, v, 0, 0, 0.07, 0.6)], [2, D(a, v, 0, -0.62, 0.11)]),
  shrine: (a, v) => S([1, B(a, v, 0, 0.16, 0.16, 0.36)], [2, DR(a, v, 0, -0.36, 0.17)], [2, B(a, v, 0, 0.6, 0.5, 0.09)], [1, B(a, v, 0.42, 0.36, 0.08, 0.16)]),
  sense: (a, v) => S([1, starG(a, v, 0, 0.86)], [2, DI(a, v, 0, 0, 0.2, 0.2)], [1, O(a, v, 0, 0, 0.5, 0.05)]),
};
// ------------------------------------------------------------- talents ---
export const TAL_G = {
  greatbolt: (a, v) => S([1, UP(a, v, -0.86, -0.24, 0.38) || B(a, v, 0, 0.16, 0.1, 0.5)], [2, L(a, v, 0.06, 0.4, 0.32, 0.6, 0.09) || L(a, v, 0.06, 0.62, 0.32, 0.8, 0.09)], [3, UP(a, v, -0.56, -0.3, 0.12)]),
  mark: (a, v) => S([1, O(a, v, 0, 0, 0.5, 0.085)], [2, RAY(a, v, 0, 0, 0.36, 0.84, 0.07) || RAY(a, v, 0, PI / 2, 0.36, 0.84, 0.07) || RAY(a, v, 0, PI, 0.36, 0.84, 0.07)], [1, DI(a, v, 0, 0, 0.18, 0.22)]),
  frenzy: (a, v) => S([1, L(a, v, 0.24, 0.62, 0.58, -0.6, 0.09)], [2, L(a, v, 0, 0.66, 0, -0.74, 0.1)]),
  cull: axe2,
  bloodrush: (a, v) => S([1, DR(a, v, 0, 0.18, 0.54)], [3, B(a, v, 0, 0.34, 0.12, 0.24) || UP(a, v, -0.2, 0.18, 0.32)], [2, B(a, v, 0, 0.32, 0.065, 0.2) || UP(a, v, -0.1, 0.14, 0.2)]),
  unbroken: towerG,
  aegis: (a, v) => S([1, shield(a, v, 1.06)], [2, shield(a, v, 1.06) && !shield(a, v, 0.88)], [2, cross(a, v, 0, 0.4, 0.08)]),
  fleet: (a, v) => S([1, CH(a, v, -0.74, 0.54, 0.12) || CH(a, v, -0.36, 0.54, 0.12)], [2, B(a, v, 0, 0.44, 0.06, 0.34) || B(a, v, 0.34, 0.5, 0.055, 0.22)]),
  brimming: (a, v) => S([chalice(a, v), true], [2, DR(a, v, 0.34, -0.66, 0.07) || DR(a, v, 0, -0.7, 0.09)]),
  cadence: (a, v) => S([1, B(a, v, 0, -0.06, 0.09, 0.7) || B(a, v, 0.28, 0.08, 0.09, 0.5) || B(a, v, 0.56, 0.24, 0.09, 0.3)], [2, B(a, v, 0, 0.66, 0.68, 0.07)]),
  choir: bellG,
  sanctuary: (a, v) => S([1, v < 0.18 && O(a, v, 0, 0.18, 0.6, 0.1)], [1, B(a, v, 0.6, 0.34, 0.09, 0.2)], [2, B(a, v, 0, 0.6, 0.74, 0.07)], [2, DR(a, v, 0, 0.26, 0.2)], [2, D(a, v, 0, -0.6, 0.11)]),
  // The Calling's ends (round 198): the Saint's, the Vesper's, the Anchoress's.
  c_sbrand: (a, v) => S([1, UP(a, v, -0.86, -0.4, 0.24) || B(a, v, 0, 0.1, 0.08, 0.54)], [2, DR(a, v, 0.36, 0.3, 0.17) || DR(a, v, 0.22, 0.62, 0.15)], [2, B(a, v, 0, 0.66, 0.16, 0.07)]),
  c_scenser: (a, v) => S([1, L(a, v, 0.0, -0.76, 0.4, 0.0, 0.05)], [2, O(a, v, 0, -0.78, 0.1, 0.05)], [1, D(a, v, 0.42, 0.26, 0.28)], [2, B(a, v, 0.42, 0.18, 0.32, 0.06)], [3, D(a, v, 0.42, 0.36, 0.08)]),
  c_slong: glassHour,
  c_szeal: (a, v) => S([1, DR(a, v, 0, 0.2, 0.46)], [2, DR(a, v, 0, 0.32, 0.24)], [2, B(a, v, 0, 0.74, 0.6, 0.06)]),
  c_mcrush: (a, v) => S([KN(a, v, 0, 0.8, -0.8, 0.12), true], [2, RAY(a, v, 0.3, PI * 0.36, 0.3, 0.68, 0.06) || RAY(a, v, 0.3, PI * 0.6, 0.3, 0.68, 0.06)]),
  c_mbulwark: (a, v) => S([1, shield(a, v, 1.1)], [3, shield(a, v, 0.86)], [2, CH(a, v, -0.3, 0.44, 0.08) || CH(a, v, 0.0, 0.36, 0.08)]),
  c_mready: (a, v) => S([1, O(a, v, 0, 0, 0.62, 0.09)], [2, v > 0 && D(a, v, 0, 0, 0.48)], [1, UP(a, v, -0.46, 0.0, 0.16)]),
  c_mzeal: (a, v) => S([1, XK(a, v, 0.24, 0.1)], [2, DR(a, v, 0, -0.42, 0.17)]),
  c_ashard: (a, v) => S([1, DI(a, v, 0, -0.1, 0.22, 0.66)], [2, DI(a, v, 0.42, 0.08, 0.15, 0.44)], [1, DI(a, v, 0.7, 0.3, 0.1, 0.26)], [2, B(a, v, 0, 0.7, 0.56, 0.06)]),
  c_aquick: (a, v) => S([1, DI(a, v, 0, -0.26, 0.24, 0.56)], [2, B(a, v, 0, 0.56, 0.05, 0.22) || B(a, v, 0.24, 0.38, 0.05, 0.24) || B(a, v, 0.46, 0.2, 0.05, 0.2)]),
  c_award: (a, v) => S([1, (v < 0.02 && O(a, v, 0, 0.02, 0.56, 0.1)) || B(a, v, 0.56, 0.32, 0.1, 0.32)], [2, DI(a, v, 0, 0.16, 0.2, 0.42)], [2, B(a, v, 0, 0.68, 0.7, 0.07)]),
  c_apierce: (a, v) => S([2, O(a, v, 0, 0.12, 0.42, 0.08)], [1, DI(a, v, 0, 0, 0.15, 0.9)]),
  // Offence.
  might: (a, v) => { const q = KN(a, v, 0, -0.86, 0.8, 0.14); return q; },
  brawn: (a, v) => XK(a, v, 0.16, 0.14),
  force: PASS_G.breaker,
  edge: (a, v) => S([KN(a, v, 0, -0.6, 0.82, 0.15), true], [2, starG(a, v, -0.56, 0.4)]),
  ruin: (a, v) => S([1, D(a, v, 0, 0, 0.62)], [3, abs(a - 0.1 - abs(sin(v * 8)) * 0.08) < 0.055 && v < 0.5 || L(a, v, 0.16, 0, 0.6, -0.14, 0.05) || L(a, v, 0.16, 0.2, 0.5, 0.36, 0.05)]),
  quick: (a, v) => S([1, UP(a, v, -0.8, -0.24, 0.36) || B(a, v, 0, -0.02, 0.1, 0.3)], [2, B(a, v, 0, 0.6, 0.07, 0.18) || B(a, v, 0.32, 0.36, 0.06, 0.3)]),
  pierce: (a, v) => S([2, O(a, v, 0, 0.06, 0.44, 0.09)], [1, B(a, v, 0, 0.1, 0.08, 0.66) || UP(a, v, -0.86, -0.4, 0.26)]),
  swift: (a, v) => S([1, UP(a, v, -0.74, -0.2, 0.24, 0.34) || B(a, v, 0.34, 0.12, 0.08, 0.4)], [2, B(a, v, 0.34, 0.62, 0.15, 0.09)]),
  precise: (a, v) => S([1, O(a, v, 0, 0, 0.5, 0.085)], [2, plus(a, v, 0, 0.78, 0.065) && max(a, abs(v)) > 0.24], [2, D(a, v, 0, 0, 0.1)]),
  steady: (a, v) => S([2, B(a, v, 0, -0.42, 0.045, 0.36) || B(a, v, 0, -0.74, 0.42, 0.07)], [1, B(a, v, 0, 0.06, 0.24, 0.16) || DN(a, v, 0.2, 0.8, 0.26)]),
  heavy: (a, v) => S([1, B(a, v, 0, -0.34, 0.16, 0.42) || DN(a, v, 0, 0.74, 0.56)], [2, B(a, v, 0, -0.7, 0.34, 0.08)]),
  keen: (a, v) => S([1, DI(a, v, 0, 0, 0.66, 0.78)], [3, DI(a, v, 0, 0, 0.4, 0.48)], [2, DI(a, v, 0, 0, 0.22, 0.28)]),
  brutal: (a, v) => S([1, sun(a, v, 0.4, 0.3, 0.8, 0.1)], [2, D(a, v, 0, 0, 0.18)]),
  zeal: (a, v) => S([1, flame(a, v, 0.22, 0.4)], [2, DR(a, v, 0, 0.32, 0.16)]),
  zealflame: (a, v) => S([1, flame(a, v, 0.2, 0.46) || DR(a, v, 0.48, 0.36, 0.18)], [2, DR(a, v, 0, 0.32, 0.22)]),
  zealstorm: (a, v) => S([1, flame(a, v, 0.16, 0.32)], [2, L(a, v, 0.62, -0.62, 0.46, -0.08, 0.07) || L(a, v, 0.46, -0.08, 0.64, -0.02, 0.07) || L(a, v, 0.64, -0.02, 0.46, 0.6, 0.07)]),
  onslaught: (a, v) => S([1, CH(a, v, -0.56, 0.58, 0.16)], [1, CH(a, v, 0.02, 0.58, 0.16)]),
  execute: (a, v) => S([2, B(a, v, 0, -0.68, 0.64, 0.08) || B(a, v, 0.56, 0.04, 0.075, 0.72)], [1, a < 0.44 && v > -0.44 && v < 0.02 + a * 0.5], [3, B(a, v, 0, -0.26, 0.26, 0.05)]),
  cruel: (a, v) => S([1, v > -0.44 && v < 0.74 && abs(a - 0.32 + (v + 0.44) * 0.12) < 0.2 * (0.74 - v) / 1.18], [2, B(a, v, 0, -0.56, 0.62, 0.1)]),
  bane: crown,
  finisher: (a, v) => KN(a, v, 0, 0.86, -0.8, 0.15),
  giant: (a, v) => S([1, UP(a, v, -0.74, 0.6, 0.66)], [2, UP(a, v, -0.74, -0.24, 0.25)], [3, L(a, v, 0.06, -0.06, 0.16, 0.6, 0.05)]),
  // Defence.
  vigour: (a, v) => (heart(a, v, 1.08) ? 1 : 0),
  hale: (a, v) => S([1, heart(a, v, 1.08)], [2, plus(a, v, 0, 0.27, 0.09)]),
  hearty: (a, v) => S([1, heart(a, v, 1.12)], [3, heart(a, v, 0.8)], [2, heart(a, v, 0.6)]),
  orbs: (a, v) => S([1, D(a, v, 0, 0, 0.56)], [2, EL(a, v, 0, -0.28, 0.26, 0.13)]),
  feast: (a, v) => S([1, D(a, v, 0, 0, 0.64)], [2, O(a, v, 0, 0, 0.56, 0.08)], [3, plus(a, v, 0, 0.32, 0.08)]),
  mend: (a, v) => (plus(a, v, 0, 0.66, 0.21) ? 1 : 0),
  lifeblood: (a, v) => S([1, DR(a, v, 0, 0.18, 0.5)], [2, plus(a, v, 0.18, 0.26, 0.08)]),
  warding: (a, v) => (shield(a, v) ? 1 : 0),
  guard: (a, v) => S([1, shield(a, v, 1.04)], [2, shield(a, v, 1.04) && (abs(v + 0.12) < 0.09 || a < 0.09)]),
  steadfast: (a, v) => S([1, B(a, v, 0, 0, 0.27, 0.5)], [3, B(a, v, 0.1, 0, 0.035, 0.46)], [2, B(a, v, 0, -0.6, 0.48, 0.11) || B(a, v, 0, 0.6, 0.48, 0.11)]),
  resolve: (a, v) => S([2, O(a, v, 0, -0.6, 0.16, 0.075)], [1, B(a, v, 0, 0.1, 0.085, 0.56)], [1, O(a, v, 0, 0.08, 0.54, 0.095) && v > 0.22], [1, UP(a, v, 0, 0.32, 0.17, 0.56)], [2, B(a, v, 0, -0.26, 0.3, 0.075)]),
  bastion: towerG,
  deft: (a, v) => S([1, v > -0.72 && v < 0.5 && a < 0.36 * sqrt(max(0, 1 - ((v + 0.1) / 0.62) ** 2))], [3, a > 0.06 && abs((v + 0.1 + a * 0.8) % 0.24) < 0.05], [2, B(a, v, 0, 0.16, 0.055, 0.64)]),
  poise: scales,
  calm: (a, v) => S([1, O(a, v, 0, 0, 0.62, 0.085)], [2, waves([-0.12, 0.18], 0.07, 0.4)(a, v)]),
  feet: boots,
  quickdash: (a, v) => S([1, CH(a, v, -0.6, 0.56, 0.15)], [2, speed(a, v, 0, 0.6)]),
  swiftfoot: (a, v) => S([boots(a, (v + 0.14) * 1.12), true], [2, a < 0.62 && a > 0.1 && B(a, v, 0.36, 0.72, 0.26, 0.05)]),
  stride: (a, v) => S([1, EL(a, v, 0.3, -0.18, 0.2, 0.42)], [2, EL(a, v, 0.28, 0.5, 0.16, 0.17)]),
  windstep: (a, v) => S([1, [0, 1, 2].some((k) => L(a, v, 0.1, 0.02 + k * 0.24, 0.7 - k * 0.15, -0.5 + k * 0.32, 0.085))], [2, B(a, v, 0, 0.1, 0.06, 0.56)]),
  // Rites.
  ritepower: (a, v) => S([1, starG(a, v, 0, 0.88)], [2, D(a, v, 0, 0, 0.14)]),
  surge: (a, v) => S([1, UP(a, v, -0.76, -0.06, 0.54) || B(a, v, 0, 0.16, 0.17, 0.28)], [2, B(a, v, 0, 0.6, 0.17, 0.09)]),
  torrent: (a, v) => S([1, DR(a, v, 0.38, 0.4, 0.23)], [2, DR(a, v, 0, -0.1, 0.27)]),
  flood: (a, v) => S([1, waves([-0.28, 0.4], 0.1, 0.7, 8)(a, v)], [2, waves([0.06], 0.1, 0.7, 8)(a, v)]),
  piety: (a, v) => S([2, DR(a, v, 0, -0.38, 0.19)], [1, B(a, v, 0, 0.22, 0.17, 0.36)], [2, B(a, v, 0, 0.64, 0.42, 0.09)]),
  chant: RITE_G.hymn,
  ardour: (a, v) => S([1, O(a, v, 0, 0, 0.66, 0.085)], [2, DR(a, v, 0, 0.14, 0.27)]),
  devout: (a, v) => S([1, cross(a, v, 0.02, 0.72, 0.14)], [2, D(a, v, 0, -0.2, 0.12)]),
  prayer: book,
  again: TILE_G.auto,
  quicken: glassHour,
  tempo: (a, v) => S([1, v > -0.7 && v < 0.5 && a < 0.16 + (v + 0.7) * 0.36], [3, v > -0.46 && v < 0.3 && a < (v + 0.7) * 0.36 - 0.02], [2, B(a, v, 0, -0.06, 0.05, 0.42)], [2, DI(a, v, 0, -0.2, 0.15, 0.13)], [2, B(a, v, 0, 0.6, 0.62, 0.1)]),
  reckon: (a, v) => S([1, sun(a, v, 0, 0.44, 0.82, 0.085)], [2, D(a, v, 0, 0, 0.32)]),
  doom: (a, v) => S([2, UP(a, v, -0.8, 0.3, 0.16) || UP(a, v, -0.44, 0.4, 0.12, 0.32)], [1, D(a, v, 0, 0.36, 0.38)], [3, D(a, v, 0, 0.4, 0.16)]),
  herald: trumpet,
  fortune: (a, v) => S([1, B(a, v, 0, 0.46, 0.54, 0.13) || B(a, v, 0, -0.18, 0.54, 0.13)], [2, B(a, v, 0, 0.14, 0.54, 0.13)], [2, EL(a, v, 0, -0.46, 0.54, 0.15)]),
  purse: (a, v) => S([1, D(a, v, 0, 0.2, 0.5) || (v > -0.66 && v < -0.2 && a < 0.14 + (-0.2 - v) * 0.6)], [2, B(a, v, 0, -0.26, 0.32, 0.085)], [2, DI(a, v, 0, 0.22, 0.16, 0.22)]),
  grace: (a, v) => S([2, EO(a, v, 0, -0.44, 0.52, 0.22, 0.42)], [1, DR(a, v, 0, 0.36, 0.3)]),
  blessing: (a, v) => S([1, starG(a, v, 0.12, 0.66)], [2, starG(a, v, 0.12, 0.3)], [2, D(a, v, 0.5, -0.46, 0.11) || D(a, v, 0, -0.74, 0.08)]),
  mercy: (a, v) => S([1, moonUp(a, v + -0.1, 0.62)], [2, starG(a, v, -0.26, 0.32)]),
};

// -------------------------------------------------------------- render ---
const FS = ['0', '0h', '1', '1h', '2', '2h', '3', '3h', '4'];
const tone = (ramp, t) => ramp + FS[max(0, min(8, Math.round(t)))];
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const put = (f, x, y, c) => { f.px[y * f.w + x] = IDX[c]; };
const RAMP = { font: 'holy', nails: 'crimson', stride: 'ember', confessor: 'violet', choir: 'gold', iron: 'iron', road: 'sand', alms: 'moss', gaol: 'blood', bell: 'sea', reliquary: 'violet', glass: 'holy', psalter: 'crimson', lantern: 'ember', thorn: 'rot', crimson: 'crimson', holy: 'holy', gold: 'gold', violet: 'violet', hud: 'bone', off: 'stone' };
const SECOND = { gold: 'bone', bone: 'gold', sand: 'bone', iron: 'gold', stone: 'iron' };
// The glyph cut into cells of the frame: 0 to 3 a cell, `R` px from the middle to the edge of the ground.
function cells(size, glyph, R) {
  const c = size / 2, q = new Uint8Array(size * size), side = SIDE.has(glyph);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = (x + 0.5 - c) / R, v = (y + 0.5 - c) / R; if (hypot(u, v) < 0.97) q[y * size + x] = side ? glyph(u, abs(v)) : glyph(abs(u), v); }
  return q;
}
// A carved medallion: an iron rim, a dark ground in the icon's own colour and the glyph raised from it.
export function medal(size, glyph, set, { rimW = size < 32 ? 1.5 : 2.6, k = 1 } = {}) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, r = c - 1, ramp = RAMP[set] || set, sec = SECOND[ramp] || 'gold', R = (r - rimW - 0.6) * k, q = cells(size, glyph, R), at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? q[y * size + x] : 0), small = size < 32;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = hypot(dx, dy), mx = Math.floor(abs(dx)); if (d >= r + (size % 2 ? 0.45 : 0.7)) continue;
    if (d >= r - 0.35) { put(f, x, y, 'outline'); continue; }
    if (d >= r - rimW) { const an = Math.atan2(dy, abs(dx)) * 4 / PI, n = !small && abs(an - Math.round(an)) < 0.12; put(f, x, y, n ? 'iron4' : tone('iron', 4.4 + dy / r * 3 + (small || d > r - rimW + 1.2 ? 0 : 1.4) + (hash(mx, y) > 0.88 ? 1 : 0))); continue; }
    if (d >= r - rimW - 0.9) { put(f, x, y, 'ink0'); continue; }
    const t = 6.5 + d / r * 2.6 + dy / r * 0.5 + (hash(mx >> 1, y, 3) - 0.5) * 0.7; put(f, x, y, t > 8.4 ? 'ink1' : t > 7.8 ? 'ink2' : tone(ramp, t));
  }
  const inside = (x, y) => hypot(x + 0.5 - c, y + 0.5 - c) < r - rimW - 0.4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!at(x, y) && inside(x, y) && (at(x, y - 1) || at(x, y + 1) || at(x - 1, y) || at(x + 1, y) || at(x, y - 2) * !small)) put(f, x, y, 'outline');
  raise(f, q, size, (k0) => (k0 === 2 ? sec : ramp), small);
  return f;
}
function raise(f, q, size, rampOf, small) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? q[y * size + x] : 0);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const k = at(x, y); if (!k) continue;
    if (k === 3) { put(f, x, y, at(x, y - 1) === 3 ? tone(rampOf(1), 7.6) : 'ink0'); continue; }
    const same = (u, v) => at(x + u, y + v) === k; let up = 0, dn = 0; while (up < 4 && same(0, -up - 1)) up++; while (dn < 4 && same(0, dn + 1)) dn++;
    const side = !same(-1, 0) || !same(1, 0), rp = rampOf(k), h = up + dn + 1;
    let t = h < 3 ? (up ? 3.4 : 1.4) : up === 0 ? 0.6 : dn === 0 ? 5.6 : up === 1 ? 2 : dn === 1 && !small ? 4.6 : 3; if (side && up && dn) t += 0.8; t += (y / size - 0.5) * 1.2;
    if (rp === 'holy') t = t * 0.8 + 1.8; put(f, x, y, tone(rp, min(t, 6.6))); }
}
// Round 213: the vows, each a picture pressed into wax (order of VOWS in index.html): no dash, no Reckoning, no rites, no orb,
// never under half, nothing opened, in time, no elite left, no Wound, few blows.
export const VOW_G = [
  (a, v) => S([1, EL(a, v, 0.34, 0.3, 0.2, 0.4) || EL(a, v, 0.37, -0.08, 0.24, 0.26)], [1, D(a, v, 0.24, -0.5, 0.13) || D(a, v, 0.46, -0.44, 0.1) || D(a, v, 0.6, -0.3, 0.08)]),
  (a, v) => S([1, sun(a, v, 0, 0.44, 0.84, 0.09) || D(a, v, 0, 0, 0.34)], [0, B(a, v, 0, 0, 1, 0.21)], [2, B(a, v, 0, 0, 0.9, 0.11)]),
  (a, v) => S([1, B(a, v, 0, 0, 0.56, 0.68)], [3, B(a, v, 0.44, 0, 0.04, 0.66)], [3, B(a, v, 0, 0, 0.3, 0.44)], [2, B(a, v, 0, 0, 0.62, 0.1)], [2, D(a, v, 0, 0, 0.2)]),
  (a, v) => S([1, plus(a, v, -0.02, 0.62, 0.22)], [0, L(a, v, 0, -0.02, 0.6, 0.58, 0.16) || L(a, v, 0, -0.02, 0.6, -0.62, 0.16)], [2, L(a, v, 0, -0.02, 0.66, 0.64, 0.085) || L(a, v, 0, -0.02, 0.66, -0.68, 0.085)]),
  (a, v) => S([1, heart(a, v, 1.3)], [3, v > 0.02 && v < 0.12 && heart(a, v, 1.1)]),
  (a, v) => { const k = HUD_G.lock(a, v); return k; },
  glassHour,
  (a, v) => XK(a, v, 0.12, 0.13),
  (a, v) => S([1, DR(a, v, 0, 0.3, 0.42)], [0, B(a, v, 0, 0.24, 0.7, 0.2)], [2, B(a, v, 0, 0.24, 0.72, 0.1)]),
  (a, v) => S([1, shield(a, v, 1.2)], [3, [-0.36, -0.08, 0.2].some((y) => L(a, v, 0, y + 0.1, 0.34, y - 0.08, 0.05))]),
];
// kind 0 the seal, 1 the seal broken, 2 only drawn in ink (a vow not taken).
export function seal(size, glyph, ramp, kind) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, big = size > 18, R = c - (big ? 2.4 : 1.6), q = cells(size, glyph, R * (big ? 0.8 : 0.86)), at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? q[y * size + x] : 0);
  if (kind === 2) { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const d = hypot(x + 0.5 - c, y + 0.5 - c), k = at(x, y); if (abs(d - R + 0.4) < 0.5 && (Math.round(Math.atan2(y + 0.5 - c, abs(x + 0.5 - c)) * 7) & 1)) put(f, x, y, 'earth3'); if (k === 1 || k === 2) put(f, x, y, [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([u, w]) => !(at(x + u, y + w) % 3)) ? 'earth5' : 'earth3'); } return f; }
  const edge = (an) => R + (big ? 0.9 : 0.4) * sin(an * 5 + 1.1) + (big ? 0.5 : 0.2) * cos(an * 9), inn = R * 0.8; // wax pressed out past the stamp, uneven
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = abs(x + 0.5 - c), dy = y + 0.5 - c, d = hypot(dx, dy), e = edge(Math.atan2(dy, dx)); if (d > e + 0.5) continue; if (d > e - 0.5) { put(f, x, y, 'outline'); continue; }
    let t = d > inn ? 2.4 + dy / R * 2.6 : d > inn - 1 ? 5.4 - dy / R * 1.6 : 4 + dy / R * 0.9, k = at(x, y);
    if (d <= inn - 0.6 && k % 3) { t = !(at(x, y - 1) % 3) ? 0.8 : !(at(x, y + 1) % 3) ? 4 : 2; }
    else if (d <= inn - 0.6 && (at(x, y - 1) % 3 || (big && at(x, y - 2) % 3))) t = 6.6;
    if (kind === 1) t += 1.6;
    put(f, x, y, tone(ramp, t));
  }
  if (kind === 1) { // split down the middle, the halves a little apart, and a wedge gone from the foot
    const g = f.px.slice(); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const m = x + 0.5 - c, s0 = m < 0 ? -1 : 1, gap = big && y > c ? 1 : 0, X = x - s0 * gap, a0 = abs(m), z = (y % 4 < 2 ? 0 : big ? 1 : 0); let v = X >= 0 && X < size ? g[y * size + X] : -1; if (a0 < gap + z + 0.6) v = -1; else if (big && a0 < gap + z + 1.6 && v >= 0) v = IDX.outline; if (v >= 0 && y > c + R * 0.45 && a0 < (y - c - R * 0.45) * 0.9 + gap) v = -1; f.px[y * size + x] = v; } }
  return f;
}
// A flat badge for maps, signs and set stamps: a coloured disc, the glyph in cream.
export function badge(size, ramp, id) {
  const glyph = BADGE_G[id], f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, r = size / 2 - 1, c = size / 2, q = cells(size, glyph, r - 1.2), at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? q[y * size + x] : 0);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dy = y + 0.5 - c, d = hypot(x + 0.5 - c, dy); if (d >= r + 0.45) continue; if (d >= r - 0.5) { put(f, x, y, 'outline'); continue; }
    put(f, x, y, d > r - 1.6 ? tone(ramp, 3 + dy / r * 3) : tone(ramp, 5.4 + dy / r * 1.4 + d / r));
    if (at(x, y) % 3 === 0 && d < r - 1.2 && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([u, v]) => at(x + u, y + v) % 3)) put(f, x, y, 'ink0');
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (at(x, y)) put(f, x, y, at(x, y) === 3 ? 'ink0' : tone('bone', !(at(x, y - 1) % 3) ? 0 : at(x, y + 1) % 3 ? 2 : 4));
  return f;
}
