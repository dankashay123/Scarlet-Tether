// Round 209: the gems. Four stones, each with its own cut: the bloodstone a pointed lozenge cut
// in steps, the tearstone a tear with a star in it, the graveglass a coffin's six sides with a sprig in it, the amber a round with a moth in it.
// Five looks a stone, by rarity: rough, cut, held by iron claws, set in gold, set in gold with rays and lit
// from inside. Everything is a function of (a, v), a the distance from the middle line, so both halves are the same.
// Sheet `gems`: `gem` (22 px, tiles and the ground) and `gem_big` (46 px, the showcase); frame = stone * 5 + rarity.
import { IDX } from '../palette.mjs';

const { abs, hypot, max, min, floor, atan2, PI } = Math;
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// The right half of each outline, top to bottom; every shape is convex with the middle inside.
const CUT = {
  blood: { r: ['blood', 'blood'], p: [[0, -1], [0.34, -0.62], [0.66, 0], [0.34, 0.62], [0, 1]] },
  tear: { r: ['holy', 'holy'], p: [[0, -1], [0.4, -0.34], [0.64, 0.16], [0.6, 0.56], [0.36, 0.84], [0, 0.94]] },
  grave: { r: ['flame', 'moss'], p: [[0, -0.92], [0.4, -0.92], [0.66, -0.36], [0.38, 0.92], [0, 0.92]] },
  amber: { r: ['ember', 'gold'], p: [[0, -0.84], [0.36, -0.78], [0.7, -0.44], [0.8, 0], [0.7, 0.44], [0.36, 0.78], [0, 0.84]] },
};
export const STONES = Object.keys(CUT);
// What lies inside: 1 dark, 2 pale, 3 lit.
const IN = {
  blood: (a, v) => { const t = a / 0.66 + abs(v); return abs(t - 0.34) < 0.045 ? 2 : t < 0.3 && v < 0.06 ? 3 : 0; },
  tear: (a, v) => ((a / 0.17) ** 0.7 + (abs(v - 0.22) / 0.3) ** 0.7 < 1 ? 2 : 0),
  grave: (a, v) => (a < 0.035 && v > -0.34 && v < 0.46) || [-0.2, -0.02, 0.16, 0.34].some((y, i) => abs(v - y + a * 0.8) < 0.045 && a < 0.1 + i * 0.045) ? 2 : 0,
  amber: (a, v) => (a < 0.06 && v > -0.24 && v < 0.36) || (v <= -0.24 && v > -0.42 && abs(a - 0.03 - (-0.24 - v) * 0.8) < 0.04) ? 1 : (a < 0.44 && v > -0.02 - a * 0.8 && v < 0.05 - a * 0.12) || (a < 0.29 && v > 0.09 && v < 0.36 - abs(a - 0.16)) ? 4 : 0, // a moth, never one dark slit: that reads as an eye
};
const gauge = (P, a, v) => { let t = -1, k = 0, w = 0; for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], nx = y0 - y1, ny = x1 - x0, l = hypot(nx, ny), s = nx <= 0 ? -1 : 1, d = (x0 * nx + y0 * ny) * s, g = (a * nx + v * ny) * s / d; if (g > t) { t = g; k = i; w = ((a - x0 * g) * (x1 - x0) + (v - y0 * g) * (y1 - y0)) / (l * l * max(g, 0.05)); } } return [t, k, w]; };

export function gem(size, stone, rar) {
  const C = CUT[stone], P = C.p, f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, big = size > 30, R = c - size * (big ? (rar >= 4 ? 0.14 : rar >= 2 ? 0.1 : 0.05) : rar >= 4 ? 0.09 : rar >= 2 ? 0.05 : 0.02), px = 1 / R;
  const put = (x, y, n) => { f.px[y * size + x] = IDX[n]; }, tone = (r, t) => `${r}${max(0, min(4, Math.round(t)))}`;
  const line = big ? 1.5 * px : 1.1 * px, metal = rar >= 3 ? 'gold' : 'iron';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let a = abs(x + 0.5 - c) / R, v = (y + 0.5 - c) / R; const mx = floor(abs(x + 0.5 - c));
    if (rar === 0) { a *= 1.06 + (hash(floor((v + 2) * 4.2), 1, STONES.indexOf(stone)) - 0.5) * 0.3; v *= 1.08 + (hash(floor(a * 5), 2, 5) - 0.5) * 0.16; } // rough: chipped sides
    const [t, k, w] = gauge(P, a, v), rr = hypot(a, v);
    // Rays behind the setting.
    if (rar === 4 && t > 1.12) { const an = atan2(a, -v) / PI * 8, q = abs(an - Math.round(an)), long = Math.round(an) % 2 === 0, L = long ? 1.42 : 1.26, e = t - 1; if (t < L && q < (long ? 0.2 : 0.15) * (1 - (t - 1) / (L - 0.98)) + 0.05) { put(x, y, q < 0.06 && big ? 'gold0' : tone('gold', 1.2 + e * 5)); continue; } }
    if (rar >= 2) { const PC = !big && stone === 'grave' ? [P[2]] : P.length > 6 ? P.filter((q, i) => i % 2 === 0) : P; // the setting: a band round the stone, claws at the corners
      const band = rar >= 3 ? 0.15 : 0.0, near = PC.some(([px0, py0]) => hypot(a - px0 * 0.99, v - py0 * 0.99) < (big ? 0.135 : 0.17));
      if (near && t > 0.8 && t < 1.24) { const o = !PC.some(([px0, py0]) => hypot(a - px0 * 0.99, v - py0 * 0.99) < (big ? 0.085 : 0.1)); put(x, y, o ? 'outline' : tone(metal, 0.6 + (v + 1) * 1.1)); continue; }
      if (band && t > 1 && t < 1 + band) { put(x, y, t > 1 + band - line * 0.8 ? 'outline' : t < 1 + line * 0.5 ? tone('gold', 4) : tone('gold', 1 + (v + 1) * 1.2 + (hash(mx, y, 3) > 0.86 ? 1 : 0))); continue; }
    }
    if (t > 1) continue;
    if (t > 1 - line) { put(x, y, 'outline'); continue; }
    const ramp = C.r[0], alt = C.r[1], dull = rar === 0 ? 0.9 : rar === 1 ? 0.35 : 0, lit = rar === 4 ? 0.7 : 0;
    if (t > 0.56) { // the crown: a facet a side, each split in two
      const [x0, y0] = P[k], [x1, y1] = P[k + 1], ny = (x1 - x0) / hypot(x1 - x0, y1 - y0), up = -(y0 + y1) / 2, first = w < 0.5;
      if (big && rar && (abs(w - 0.5) < 0.03 || w < 0.035 || w > 0.965)) { put(x, y, tone(ramp, up > -0.2 ? 1 : 2)); continue; }
      let s = (stone === 'grave' ? 2.1 - up * 1.1 : 2.35 - up * 1.35) + (first ? -0.35 : 0.35) + (abs(ny) < 0.5 ? 0.35 : 0) + dull; if (v > 0.55 && rar) s -= 0.55; if (rar === 0 && hash(mx >> 1, y >> 1, 9) > 0.7) s += 1; if (rar) s = min(s, 3.3);
      put(x, y, tone(s > 3.4 ? alt : ramp, s - lit * 0.6)); continue;
    }
    if (t > 0.56 - line * 0.9 && rar) { put(x, y, v < 0 ? tone(ramp, 0.4 + dull) : tone(ramp, 3.4 - lit)); continue; }
    // The table: dark above, light gathering at the foot, and what is caught inside.
    const q = IN[stone](a, v); if (q && (rar || big)) { put(x, y, q === 4 ? tone('wood', rar === 4 ? 2 : 4) : q === 3 ? tone(ramp, 1.2 + dull - lit) : rar === 4 ? (q === 1 ? tone(ramp, 4) : tone(ramp, 0)) : q === 1 ? 'outline' : tone(ramp, 0.4 + dull * 1.4)); continue; }
    let s = (big ? 2.7 : 1.9) - v * (big ? 1.5 : 0.8) + dull; if (abs(a - 0.16 - (v + 0.5) * 0.3) < 0.05 && v < 0 && big && rar) s = 1; if (rar === 0 && hash(mx >> 1, y >> 1, 4) > 0.75) s += 0.8;
    if (rar === 4) s -= max(0, 1.5 - rr * 2.6); put(x, y, tone(s > 3.5 ? alt : ramp, s));
  }
  // A dark line round the setting where it meets nothing.
  const at = (x, y) => (x < 0 || y < 0 || x >= size || y >= size ? -1 : f.px[y * size + x]), O = IDX.outline, add = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (at(x, y) < 0 && [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([u, w]) => { const n = at(x + u, y + w); return n >= 0 && n !== O; })) add.push([x, y]);
  for (const [x, y] of add) put(x, y, 'outline');
  return f;
}
const all = (size) => () => STONES.flatMap((s) => [0, 1, 2, 3, 4].map((r) => gem(size, s, r)));
export default { gems: { gem: all(22), gem_big: all(46), gem_mote: all(12) } }; // gem_mote: the four set gems circling the Saint (round 210)
