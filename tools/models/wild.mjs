// The wild (round 192, sheet 'wild'): the forest and undergrowth round the open world and Vael, drawn pixel by pixel on
// the fine grid. Pines in three shades of depth, bare and burnt trees, bushes, ferns, grass tufts that fringe the
// paths, leaf litter, pebbles, mushrooms, logs and roots. Everything here is baked into the ground, foot at the bottom.
import { IDX, FINE } from '../palette.mjs';

function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const vn = (x, y, s) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
const blank = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
const at = (f, x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? -1 : f.px[y * f.w + x]);
const set = (f, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = IDX[c]; };
const T = (ramp, i) => FINE[ramp][Math.max(0, Math.min(8, Math.round(i)))];
// A one-pixel ink line round everything drawn so far.
function ink(f, c = 'ink1') { const o = f.px.slice(); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (o[y * f.w + x] < 0) { const n = (a, b) => a >= 0 && b >= 0 && a < f.w && b < f.h && o[b * f.w + a] >= 0; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) f.px[y * f.w + x] = IDX[c]; } return f; }

// A pine: tiers of drooping boughs, each with a toothed lower edge, lit from the top left, dark under the tier above.
// dim shifts every shade darker (the back rows of the forest).
function pine(W, H, v, dim = 0) {
  const f = blank(W, H), cx = Math.floor(W / 2), trunk = Math.max(2, Math.round(W * 0.07)), tiers = Math.max(4, Math.round(H / 15));
  for (let y = H - Math.round(H * 0.16); y < H; y++) for (let x = -trunk; x <= trunk; x++) set(f, cx + x, y, T('earth', (x < -trunk * 0.3 ? 4 : x < trunk * 0.5 ? 6 : 7) + dim * 0.7));
  const top = 2, bot = H - Math.round(H * 0.08);
  for (let i = tiers - 1; i >= 0; i--) {
    const k = (i + 1) / tiers, y0 = top + (bot - top) * Math.max(0, i - 0.55) / tiers, y1 = top + (bot - top) * k, hw = (W / 2 - 2) * Math.pow(k, 0.85) * (0.88 + 0.2 * hash(i, 1, v)), sk = (hash(i, 2, v) - 0.5) * 3, teeth = 3 + Math.round(hw / 5), ph = hash(i, 3, v) * 6;
    for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
      const u = x / hw, tt = (u * 0.5 + 0.5) * teeth + ph, saw = tt - Math.floor(tt), drop = (1 - Math.abs(saw * 2 - 1)) * (2.5 + hw * 0.14) - Math.abs(u) * (y1 - y0) * 0.16, yb = y1 + drop - 2, yt = y0 + Math.abs(u) ** 1.25 * (y1 - y0) * 0.94;
      for (let y = Math.floor(yt); y <= yb; y++) {
        const t = (y - y0) / (y1 - y0 + 3), strand = vn((x + y * (u < 0 ? 0.7 : -0.7)) * 0.42 + 40, y * 0.22, v * 7 + i);
        let s = 5.1 + u * 1.7 - (strand - 0.5) * 3.4 - (t - 0.45) * 1.8 + (yb - y < 1.6 ? 1.2 : 0);
        if (t < 0.34 && i > 0) s += 1.6; // the shade of the bough above
        s = s < 3 ? 2 : s < 4.4 ? 4 : s < 5.8 ? 5 : s < 7 ? 6 : 7;
        set(f, cx + x + sk, y, T('pine', s + dim));
      }
    }
  }
  return ink(f, dim > 1.5 ? 'ink0' : 'ink1');
}
// A bare tree: a leaning trunk that forks into broken branches. char: burnt black with a few live embers.
function bare(W, H, v, { char = false, dim = 0 } = {}) {
  const f = blank(W, H), R = char ? 'ink' : 'shroud', seg = (x, y, a, len, r, d) => {
    const n = Math.ceil(len); let px = x, py = y, aa = a;
    for (let i = 0; i <= n; i++) { const q = i / n, rr = Math.max(0.5, r * (1 - q * 0.45)); aa += (hash(i, d, v + 3) - 0.5) * 0.16; if (px < W * 0.1 || px > W * 0.9) return; px += Math.sin(aa); py -= Math.cos(aa);
      for (let oy = -Math.ceil(rr); oy <= rr; oy++) for (let ox = -Math.ceil(rr); ox <= rr; ox++) if (ox * ox + oy * oy <= rr * rr + 0.3) { const s = char ? (ox < -rr * 0.3 ? 1 : ox < rr * 0.4 ? 4 : 6) : (ox < -rr * 0.35 ? 3 : ox < rr * 0.4 ? 5 : 7); set(f, px + ox, py + oy, T(R, s + dim)); }
      if (d < 3 && i > n * 0.4 && (hash(i, d + 9, v) < 0.075 || i === n) && px > W * 0.14 && px < W * 0.86 && py > H * 0.1) { const sd = hash(i, d + 5, v) < 0.5 ? -1 : 1; seg(px, py, aa + sd * (0.5 + hash(i, 6, v) * 0.6), len * (0.42 + hash(i, 7, v) * 0.22), rr * 0.62, d + 1); } }
  };
  const r = Math.max(2.2, W * 0.06); seg(W / 2 + 0, H - 2, (hash(1, 1, v) - 0.5) * 0.3, H * 0.46, r, 0);
  for (const [dx, l] of [[-1, 6], [1, 7]]) for (let i = 0; i < l; i++) for (let k = 0; k < 3 - i / 3; k++) set(f, W / 2 + dx * (r * 0.6 + i), H - 1 - k, T(R, (dx < 0 ? 4 : 6) + dim));
  if (char) for (let i = 0; i < 5; i++) { const x = Math.round(W / 2 + (hash(i, 21, v) - 0.5) * r * 2), y = Math.round(H * (0.5 + hash(i, 22, v) * 0.45)); if (at(f, x, y) >= 0) { set(f, x, y, 'ember2'); if (at(f, x, y - 1) >= 0) set(f, x, y - 1, 'ember3'); } }
  return ink(f, 'ink0');
}
// A round bush of leaf clusters.
function bush(W, H, v, ramp = 'pine', dim = 0, berries = null) {
  const f = blank(W, H), n = 7 + Math.round(W / 6), bl = [];
  for (let i = 0; i < n; i++) { const a = hash(i, 1, v) * Math.PI, d = Math.sqrt(hash(i, 2, v)); bl.push([W / 2 + Math.cos(a) * d * (W / 2 - 6), H - 3 - Math.sin(a) * d * (H - 9) - 2, 3.4 + hash(i, 3, v) * W * 0.07]); }
  bl.sort((a, b) => a[1] - b[1]);
  for (const [bx, by, r] of bl) for (let y = Math.floor(by - r); y <= Math.min(H - 2, by + r); y++) for (let x = Math.floor(bx - r); x <= bx + r; x++) { const dx = (x - bx) / r, dy = (y - by) / r, d = dx * dx + dy * dy + (vn(x * 0.8, y * 0.8, v) - 0.5) * 0.55; if (d > 1) continue; const s = dx * 1.5 + dy * 2 + (vn(x * 0.7, y * 0.6, v + 4) - 0.5) * 1.8; set(f, x, y, T(ramp, (s < -1.3 ? 2 : s < -0.2 ? 4 : s < 1 ? 5 : 7) + dim)); }
  if (berries) for (let i = 0; i < 6; i++) { const [bx, by] = bl[Math.floor(hash(i, 8, v) * bl.length)]; if (at(f, Math.round(bx), Math.round(by)) >= 0) { set(f, bx, by, berries); set(f, bx, by + 1, berries.slice(0, -1) + 3); } }
  return ink(f);
}
// Fern: arching fronds from one root.
function fern(v, ramp = 'pine') {
  const f = blank(26, 18), n = 7;
  for (let i = 0; i < n; i++) { const a = -1.25 + i / (n - 1) * 2.5, len = 11 + hash(i, 1, v) * 3; let x = 13, y = 16; for (let k = 0; k < len; k++) { const q = k / len; x += Math.sin(a) * (0.6 + q * 0.7); y -= Math.cos(a) * 1.15 - q * q * 1.7; const s = (a < 0 ? 3 : 5) + (k % 2); set(f, x, y, T(ramp, s)); if (k > 2 && k % 2 === 0) { set(f, x - 1, y + 1, T(ramp, s + 1)); set(f, x + 1, y + 1, T(ramp, s + 2)); } } }
  return ink(f, 'ink2');
}
// Grass: a tuft of blades. ramp by region; tall ones for the banks, short ones to fringe a path.
function tuft(v, h = 9, n = 6, ramp = 'grass', lit = 2) {
  const W = 8 + n, f = blank(W, h + 2);
  for (let i = 0; i < n; i++) { const x0 = 3 + (i / (n - 1)) * (W - 7), l = h * (0.55 + hash(i, 1, v) * 0.45), a = (x0 - W / 2) * 0.09 + (hash(i, 2, v) - 0.5) * 0.35; for (let k = 0; k < l; k++) { const q = k / l; set(f, x0 + a * k * (0.4 + q), h + 1 - k, T(ramp, q > 0.72 ? lit : q > 0.3 ? lit + 2 : lit + 4)); } }
  return f;
}
function flowers(v, c) { const f = tuft(v, 8, 6); for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(hash(i, 9, v) * (f.w - 4)), y = 1 + Math.floor(hash(i, 10, v) * 4); set(f, x, y, `${c}1`); set(f, x + 1, y, `${c}2`); set(f, x, y + 1, `${c}3`); } return f; }
// Scattered bits, drawn flat: fallen leaves, pebbles, twigs.
function litter(v, cols, n = 9) { const f = blank(26, 14); for (let i = 0; i < n; i++) { const x = 2 + Math.floor(hash(i, 1, v) * 21), y = 2 + Math.floor(hash(i, 2, v) * 9), c = cols[Math.floor(hash(i, 3, v) * cols.length)], fl = hash(i, 4, v) < 0.5; set(f, x, y, c); set(f, x + 1, y, c); set(f, x + (fl ? 1 : 0), y + 1, c); if (fl) set(f, x + 2, y + 1, c); } return f; }
function pebbles(v) { const f = blank(22, 13); for (let i = 0; i < 4; i++) { const x = 3 + Math.floor(hash(i, 1, v) * 14), y = 2 + Math.floor(hash(i, 2, v) * 7), w = 2 + Math.floor(hash(i, 3, v) * 3); for (let a = 0; a <= w; a++) for (let b = 0; b < 3; b++) if (!((a === 0 || a === w) && b === 0)) set(f, x + a, y + b, b === 0 ? 'stone1h' : b === 1 ? (a < w - 1 ? 'stone2' : 'stone3') : 'stone4'); } return ink(f, 'ink2'); }
function mushrooms(v) { const f = blank(18, 14); for (const [x, y, r] of [[5, 8, 2], [11, 6, 3], [14, 10, 1]]) { for (let k = 0; k < 4; k++) { set(f, x, y + k, 'bone2'); if (r > 1) set(f, x + 1, y + k, 'bone3'); } for (let a = -r; a <= r + 1; a++) { set(f, x + a, y, 'crimson2'); if (Math.abs(a - 0.5) < r) set(f, x + a, y - 1, a < 1 ? 'crimson1' : 'crimson2'); if (r > 2 && Math.abs(a - 0.5) < 2) set(f, x + a, y - 2, 'crimson1'); } set(f, x - 1 + (v % 2), y - 1, 'bone0'); } return ink(f); }
function stump(v) { const f = blank(30, 24); for (let y = 6; y < 22; y++) { const hw = 8 + Math.max(0, y - 16) * 0.8; for (let x = -hw; x <= hw; x++) set(f, 15 + x, y, T('earth', x < -hw * 0.4 ? 3 : x < hw * 0.3 ? 5 : 7) ); } for (let i = 0; i < 6; i++) { const x = 8 + Math.floor(hash(i, 1, v) * 14); for (let y = 11; y < 21; y++) set(f, x, y, 'earth3h'); } for (let y = -4; y <= 4; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x / 8, y / 4); if (d <= 1) set(f, 15 + x, 6 + y, d > 0.86 ? 'earth3' : Math.floor(d * 7) % 2 ? 'sand2' : 'sand1h'); } for (let x = 6; x < 13; x++) if (hash(x, 3, v) < 0.8) { set(f, x, 13, 'grass2'); set(f, x, 14, 'grass3'); if (hash(x, 4, v) < 0.5) set(f, x, 15, 'grass3h'); } return ink(f); }
function log(v) { const W = 56, f = blank(W, 24); for (let x = 6; x < 50; x++) for (let y = -7; y <= 7; y++) { const s = y + (vn(x * 0.25, y * 0.8, v) - 0.5) * 5; set(f, x, 13 + y, T('earth', s < -4 ? 2 : s < 0 ? 4 : s < 4 ? 6 : 7)); } for (let y = -7; y <= 7; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x / 4, y / 7); if (d <= 1) set(f, 49 + x, 13 + y, d > 0.8 ? 'earth3' : Math.floor(d * 6) % 2 ? 'sand2' : 'sand1h'); } for (let x = 8; x < 42; x++) { const m = vn(x * 0.2, 1, v) * 7 - 1; for (let y = 0; y < m; y++) set(f, x, 6 + y, y < 1 ? 'grass1h' : y < m - 1 ? 'grass2h' : 'grass3h'); } return ink(f); }
// A gnarl of roots breaking the earth, laid flat.
function roots(v) { const f = blank(40, 20); for (let i = 0; i < 4; i++) { let x = 4 + hash(i, 1, v) * 8, y = 4 + i * 4, a = (hash(i, 2, v) - 0.5) * 0.6; for (let k = 0; k < 22 + hash(i, 3, v) * 8; k++) { a += (hash(k, i, v) - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a) * 0.6; set(f, x, y, 'earth2'); set(f, x, y + 1, 'earth3'); set(f, x, y + 2, 'earth4'); } } return f; }

const V = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i));
export default { wild: {
  // Sizes 0 to 4, two or three shapes each; _b is the back of the forest, falling into the dark.
  pine0: V(3, (i) => pine(26, 38, i + 1)), pine1: V(3, (i) => pine(38, 62, i + 5)), pine2: V(3, (i) => pine(50, 88, i + 9)), pine3: V(3, (i) => pine(60, 116, i + 13)), pine4: V(3, (i) => pine(70, 146, i + 17)),
  pine0b: V(2, (i) => pine(26, 38, i + 1, 1.6)), pine1b: V(2, (i) => pine(38, 62, i + 5, 1.6)), pine2b: V(2, (i) => pine(50, 88, i + 9, 1.6)), pine3b: V(2, (i) => pine(60, 116, i + 13, 1.6)), pine4b: V(2, (i) => pine(70, 146, i + 17, 1.6)),
  bare0: V(3, (i) => bare(30, 40, i + 1)), bare1: V(3, (i) => bare(46, 66, i + 5)), bare2: V(3, (i) => bare(66, 96, i + 9)), bare3: V(3, (i) => bare(84, 126, i + 13)),
  char0: V(3, (i) => bare(30, 40, i + 21, { char: true })), char1: V(3, (i) => bare(46, 66, i + 25, { char: true })), char2: V(3, (i) => bare(66, 96, i + 29, { char: true })), char3: V(3, (i) => bare(84, 126, i + 33, { char: true })),
  bush: V(4, (i) => bush(30 + i * 5, 22 + i * 2, i + 1, i % 2 ? 'grass' : 'pine', 1, i === 2 ? 'crimson1' : null)), bushD: V(3, (i) => bush(28 + i * 6, 20 + i * 2, i + 7, 'pine', 2)), bushA: V(3, (i) => bush(28 + i * 5, 18 + i * 2, i + 11, 'shroud', 2)),
  fern: V(3, (i) => fern(i + 1, 'grass')), tuft: V(5, (i) => tuft(i + 1, 8 + (i % 3) * 2, 5 + (i % 3), 'grass', 1)), tall: V(4, (i) => tuft(i + 11, 15, 9, 'grass', 3)), fringe: V(6, (i) => tuft(i + 21, 6, 5 + (i % 3), 'grass', 2)),
  tuftA: V(4, (i) => tuft(i + 31, 8, 6, 'sand', 4)), tuftS: V(4, (i) => tuft(i + 41, 10, 7, 'moss', 3)), flower: V(4, (i) => flowers(i + 1, ['violet', 'bone', 'gold', 'rose'][i])),
  leaves: V(4, (i) => litter(i + 1, ['earth1', 'earth2', 'brick2', 'gold3'])), needles: V(3, (i) => litter(i + 9, ['earth2h', 'earth3', 'grass3'], 14)), pebbles: V(4, (i) => pebbles(i + 1)), mushrooms: V(2, mushrooms), stump: V(2, stump), log: V(2, log), roots: V(3, (i) => roots(i + 1)),
} };
