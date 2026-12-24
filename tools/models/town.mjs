// Sculpted buildings and props for Vael (sheets 'town' and 'town2').
import { dot } from '../sdf.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ----------------------------------------------------------- pixel touches ---
const C = (ramp, s) => FINE[ramp][clamp(Math.round(s), 0, 8)];

// ============================================================ town sheet ===
// Cobbles, 16x16. Every variant shares the same stones along its borders so
// they tile seamlessly in any order; variants differ by cracks, moss and wet.
// Round 192: 32x32, stones about 8 px across in four calm tones with a lit top edge and a dark joint. The four
// variants share one layout (so any of them tiles with any other) and differ in cracks, moss and one worn stone.
function cobble(v) {
  const N = 32, G = 4, pts = [];
  for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) pts.push([(gx + 0.5 + (hash(gx, gy, 71) - 0.5) * 0.4 + (gy % 2) * 0.5) * N / G, (gy + 0.5 + (hash(gx, gy, 72) - 0.5) * 0.3) * N / G]);
  const cell = (x, y) => { let d1 = 1e9, d2 = 1e9, id = -1; for (const [i, [px, py]] of pts.entries()) for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const d = Math.hypot(x - px - ox, (y - py - oy) * 1.12); if (d < d1) { d2 = d1; d1 = d; id = i; } else if (d < d2) d2 = d; } return [d2 - d1, id]; };
  const fr = { w: N, h: N, px: new Int16Array(N * N) };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x + 0.5, Y = y + 0.5, [e, id] = cell(X, Y);
    if (e < 1.1) { fr.px[y * N + x] = IDX[v === 3 && hash(x >> 1, y >> 1, 5) < 0.4 ? 'grass4' : 'stone4']; continue; }
    const up = cell(X, Y - 1.2)[0] < 1.1 || cell(X - 1, Y)[0] < 1.1, dn = cell(X, Y + 1.2)[0] < 1.1;
    const tone = Math.floor(hash(id, 9, 77) * 3) * 0.5 + (v === 1 && id === 6 ? 1 : v === 2 && id === 9 ? -0.6 : 0);
    fr.px[y * N + x] = IDX[C('stone', 4.7 + tone - (up ? 1.2 : 0) + (dn ? 1 : 0))];
  }
  if (v === 1) for (const [x, y] of [[13, 12], [14, 13], [15, 13], [16, 14], [17, 14], [18, 15]]) dot(fr, x, y, 'stone4');
  return fr;
}

export default {
  town: {
    cobble: () => [0, 1, 2, 3].map(cobble),
  },
};
