// Round 206: fire that moves. Every fire in the game is a loop of N frames: noise that scrolls up through the flame and
// comes round again, cut into hard bands (white-gold heart, orange body, red tips that break off).
//   blaze(A, { cx, y, w, h, i })     an open fire standing on (cx, y), w half its width, h tall
//   hearth(A, f, { cx, y, w, h, i }) fire filling a mouth f (a furnace, a forge), black where it does not reach
// Sheet `props`: `wick` (a candle's flame), `sconce` (a torch on a wall), `pyre` (a big open fire). The game lays `wick`
// over every candle a frame lists in its `wick` (see `candle` in chapel.mjs and `Art.wick` in build.mjs).
import { Art, floor, abs, sin, cos, PI, min, max, round, hash as hh } from './build.mjs';

export const N = 8;
const pn = (x, y, P, s) => { const X = floor(x), Y = floor(y), u = x - X, v = y - Y, k = (t) => t * t * (3 - 2 * t), m = (q) => ((q % P) + P) % P, a = hh(X, m(Y), s), b = hh(X + 1, m(Y), s), c = hh(X, m(Y + 1), s), d = hh(X + 1, m(Y + 1), s); return a + (b - a) * k(u) + (c - a) * k(v) + (a - b - c + d) * k(u) * k(v); };
const swirl = (x, y, h, i, s) => { const f = 4.4 / max(14, h), t = i / N; return pn(x * f * 2.3 + sin(y * 0.11 + t * 2 * PI) * 0.4, y * f * 0.8 + t * 2, 2, s) * 0.68 + pn(x * f * 4.4, y * f * 1.7 + t * 4, 4, s + 7) * 0.32; };
const band = (A, x, y, k, ramp) => { if (k > 0.92) A.set(x, y, 'gold', 0.6); else if (k > 0.72) A.set(x, y, 'gold', 2); else if (k > 0.52) A.set(x, y, ramp, 2); else if (k > 0.32) A.set(x, y, ramp, 3.4); else if (k > 0.15) A.set(x, y, ramp, 4.8); else if (k > 0) A.set(x, y, ramp, 6.2); else return false; return true; };
export function blaze(A, { cx, y, w, h, i, seed = 1, ramp = 'ember', sparks = 3 }) {
  for (let Y = floor(y - h * 1.15); Y <= y; Y++) for (let x = floor(cx - w - 2); x <= cx + w + 2; x++) {
    const v = (y - Y) / h, n = swirl(x + seed * 31, Y, h, i, seed), lean = sin(i / N * 2 * PI + v * 3 + seed) * v * w * 0.22, e = abs(x - cx - lean) / (w * (v < 0.2 ? 0.7 + v * 1.5 : 1 - (v - 0.2) * 0.5)); if (e > 1.12) continue;
    band(A, x, Y, 1.06 - v * 0.98 - e * e * (0.62 + v * 0.3) + (n - 0.5) * (0.35 + min(0.9, v * 2.2) * 1.5), ramp);
  }
  for (let k = 0; k < sparks; k++) { const t = (i / N + hh(k, seed, 5)) % 1; A.set(cx + (hh(k, seed) - 0.5) * w * 1.7 + sin(t * 6 + k) * 1.6, y - h * (0.7 + t * 0.6), ramp, 2 + t * 4); }
}
export function hearth(A, f, { cx, y, w, h, i, seed = 3, ramp = 'ember' }) {
  A.each(f, (x, Y) => { const v = (y - Y) / h, d = abs(x - cx) / w, n = swirl(x, Y, h, i, seed), k = 0.93 - v * 0.96 - d * d * 0.24 + (n - 0.5) * (0.4 + min(0.9, v * 2) * 1.5); if (!band(A, x, Y, k, ramp)) A.set(x, Y, 'ink', 1 + max(0, min(2.4, (k + 0.5) * 5))); });
}
// Small flames are drawn by hand: w white-gold, y gold, o orange, r red.
const K = { w: ['gold', 0], y: ['gold', 1.4], o: ['ember', 1.6], r: ['ember', 3.4], d: ['ember', 5.4] };
const stamp = (rows) => { const w = max(...rows.map((r) => r.length)), A = new Art(w, rows.length); rows.forEach((r, y) => [...r].forEach((c, x) => { if (K[c]) A.set(x, y, ...K[c]); })); const f = A.frame({ line: false }); f.ax = w >> 1; f.ay = rows.length - 1; return f; };
const WICK = [
  ['.......', '...r...', '...o...', '..roo..', '..oyo..', '..oyo..', '..owo..', '...w...'],
  ['...r...', '.......', '...o...', '...oo..', '..oyo..', '..oyo..', '..owo..', '...w...'],
  ['.......', '....r..', '...or..', '...oo..', '..oyo..', '..oyy..', '..owo..', '...w...'],
  ['.......', '.......', '...r...', '..ooo..', '..oyo..', '..yyo..', '..owo..', '...w...'],
  ['.......', '...r...', '..ro...', '..oo...', '..oyo..', '..oyo..', '..owo..', '...w...'],
  ['..r....', '.......', '..o....', '..oor..', '..oyo..', '..oyo..', '..owo..', '...w...'],
];
const TORCH = [
  ['.........', '....r....', '....o....', '...ro.r..', '...oo....', '..rooo...', '..oyoor..', '..oyyo...', '.royyoo..', '.ooyyyo..', '.oyywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
  ['....r....', '.........', '..r.o....', '....oo...', '...roo...', '...oor...', '..ooyo...', '..oyyor..', '..oyyoo..', '.ooyyyo..', '.oyywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
  ['.........', '.....r...', '...r.....', '....oo...', '....oor..', '...oyo...', '..royoo..', '..ooyyo..', '..oyyyor.', '..oyyyo..', '.ooywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
  ['.........', '.........', '.....o...', '..r.oo...', '...ooo...', '...oyor..', '..ooyo...', '.rooyyo..', '..oyyyo..', '..oyyyo..', '.oyywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
  ['...r.....', '.....r...', '.........', '...oo....', '..rooo...', '...oyo...', '..ooyor..', '..oyyo...', '.royyoo..', '.ooyyyo..', '.oyywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
  ['.........', '..r......', '...o.....', '...oo.r..', '...ooo...', '..royo...', '..ooyo...', '.rooyoo..', '..oyyyo..', '.ooyyyo..', '.oyywyo..', '.oywwyo..', '..oywyo..', '...oyo...'],
];
// One of the small flames drawn into a picture, its foot at (x, y).
export const flameAt = (A, x, y, i = 0) => { const R = WICK[((i % 6) + 6) % 6]; R.forEach((r, v) => [...r].forEach((c, u) => { if (K[c]) A.set(x + u - 3, y - R.length + 1 + v, ...K[c]); })); };
const pyre = (i) => { const A = new Art(40, 48); blaze(A, { cx: 20, y: 46, w: 14, h: 36, i, sparks: 5 }); const f = A.frame({ line: false }); f.ax = 20; f.ay = 46; return f; };
export default { props: { wick: () => WICK.map(stamp), sconce: () => TORCH.map(stamp), pyre: () => Array.from({ length: N }, (_, i) => pyre(i)) } };
