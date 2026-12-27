// Round 233: the portal home (sheet `portal`). A pointed pane of light that stands on its tip, in hard pixels: a gold rim that
// crawls, a band of cold light, and inside it the place it leads to, bent like something seen through water.
//   open 6 (a slit of light, growing) · home 8 (Vael: the cathedral's spires, one window lit) · back 8 (below: a row of
//   arches and a fire at their end) · floor 4 (the light it throws on the ground)
import { IDX } from '../palette.mjs';

const { abs, sin, cos, hypot, atan2, PI, max, min, round, pow } = Math, TAU = PI * 2;
const W = 60, H = 92, CX = 30, CY = 45, HW = 22, HH = 42;
const noise = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const HOME = ['holy2', 'holy3', 'holy4', 'holy5', 'holy6'], BACK = ['violet3', 'violet4', 'violet5', 'violet6', 'violet7'];
// Is there a building (or, below, a pier) at (x, y)? 1 dark, 2 lit.
const spires = (x, y) => { const a = abs(x); if (y > 21) return 1; if (a < 1.5 && y > -1 && y < 3) return 2; if (a < 4 && y > -8) return (y > 9 && a < 1.8 && y < 17) ? 2 : 1; if (a < 4 * (y + 21) / 13 && y > -21) return 1; if (a > 6.5 && a < 11 && y > -1) return 1; if (abs(a - 8.8) < 2.3 * (y + 11) / 10 && y > -11) return 1; if (a < 13 && y > 9) return y > 12 && y < 15 && a > 11 ? 2 : 1; return 0; };
const arches = (x, y) => { for (const [w, h, d] of [[15.5, 27, 3.4], [10, 18, 2.6], [5.8, 11, 1.8]]) { const a = abs(x), top = -h * 0.86 + 6 + pow(a / w, 2) * h * 0.5, on = a < w && y > top; if (!on) return a < w + d && y > top - d - 1 ? 1 : 3; } return y > 7 ? 2 : abs(x) < 3 * (y + 5) / 12 && y > -5 ? 2 : 0; };
function pane(i, kind, o = 1, oh = 1) {
  const f = { w: W, h: H, ax: CX, ay: H - 5, px: new Int16Array(W * H).fill(-1) }, ph = i / 8 * TAU, hw = HW * o, hh = HH * oh, cy = f.ay - hh, R = kind === 'back' ? BACK : HOME, set = (x, y, n) => { if (x >= 0 && y >= 0 && x < W && y < H) f.px[y * W + x] = IDX[n]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5 - CX, Y = y + 0.5 - cy, v = Y / hh; if (abs(v) > 1.06) continue; const an = atan2(Y / hh, X / (hw || 1)), wob = sin(an * 5 + ph) * 0.5 + sin(an * 9 - ph * 2) * 0.35, w = hw * max(0, 1 - pow(abs(v), 1.75)) + wob * min(1, o * 1.6), d = w - abs(X);
    if (d < -1) continue; if (d < 0) { set(x, y, 'ink1'); continue; }
    if (d < 1.6 || w < 2.4) { set(x, y, sin(an * 4 - ph) > 0.35 ? 'white' : 'gold0'); continue; }
    if (d < 3) { set(x, y, sin(an * 4 - ph + 0.8) > 0.2 ? 'gold1' : 'gold2'); continue; }
    if (d < 4.2) { set(x, y, kind === 'back' ? 'violet1' : 'holy1'); continue; }
    if (o < 0.9) { set(x, y, d < 6 ? R[0] : R[1]); continue; }
    const rx = X + sin(Y * 0.32 + ph) * 0.9, ry = Y + sin(X * 0.4 - ph) * 0.6, r = hypot(rx, (ry + 4) * 0.62), sw = sin(atan2(ry + 4, rx) * 3 + r * 0.42 - ph); // a slow turning in the sky
    const s = (kind === 'back' ? arches : spires)(round(rx - 0.5) + 0.01, ry); let c;
    if (s === 1) c = kind === 'back' ? 'ink2' : 'ink1'; else if (s === 2) c = kind === 'back' ? (noise(x >> 1, (y >> 1) + (i >> 1)) > 0.5 ? 'ember1' : 'ember2') : 'gold1'; else if (s === 3) c = 'violet7';
    else c = R[max(0, min(4, round(r * 0.13 + (sw > 0.55 ? -1 : 0) + (d < 7 ? -0.6 : 0.4))))];
    if (d < 5.6 && s !== 2) c = R[s ? 2 : 0]; set(x, y, c);
  }
  // Thorns of light round the rim, coming and going.
  if (o > 0.5) for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + 0.2, v = sin(a) * 0.86, l = 2 + 2.4 * max(0, sin(ph + k * 2.4)), x0 = CX + Math.sign(cos(a)) * (hw * (1 - pow(abs(v), 1.75)) + 1), y0 = cy + v * hh; for (let q = 0; q < l; q++) set(round(x0 + Math.sign(cos(a)) * q - 0.5), round(y0 + sin(a) * q * 0.5), q < 1 ? 'gold0' : q < 3 ? 'gold1' : 'gold3'); }
  return f;
}
const pool = (i) => { const w = 76, h = 26, f = { w, h, ax: w / 2, ay: h / 2, px: new Int16Array(w * h).fill(-1) }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x + 0.5 - w / 2) / 37, Y = (y + 0.5 - h / 2) / 12, r = hypot(X, Y) + sin(atan2(Y, X) * 7 + i * PI / 2) * 0.03; if (r > 1) continue; const g = abs(((r * 4 - i / 4) % 1 + 1) % 1 - 0.5); if (r < 0.32 || g > 0.4 - r * 0.24) f.px[y * w + x] = IDX[r < 0.3 ? 'holy1' : r < 0.6 ? 'holy3' : 'holy4']; } return f; };
const K = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i));
export default { portal: { open: K(6, (i) => pane(i, 'home', [0.07, 0.12, 0.3, 0.6, 0.86, 1][i], [0.3, 0.72, 0.94, 1, 1, 1][i])), home: K(8, (i) => pane(i, 'home')), back: K(8, (i) => pane(i, 'back')), floor: K(4, pool) } };
