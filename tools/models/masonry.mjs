// Round 203: what carries weight, built the way the floor is seen: every block shows its top as well as its front, round
// shafts meet the block in a curve, and nothing ends in a flat line. (The owner: pillars looked like stickers laid on the
// ground.) `block` and `disc` are the parts; wins over the older sets by name. Colours stay on the ramps the stratum
// remaps know. The dark line under every foot is taken off in sprites.mjs (`seat`); the game lays the shadow there.
import { Art, rect, pg, oval, arch, but, and, noise as nz, hash as hh, sin, PI, abs, round, floor, min, max } from './build.mjs';
import { statue, hood } from './vael.mjs';
import { skull, bone, candle } from './chapel.mjs';

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
const TURN = (fn) => [fn(0), fn(-1), fn(1)];

// A cut block: its top (d rows, lit), a bright worn edge, its front (h rows) with an optional joint every `j` pixels.
export function block(A, x0, x1, y, d, h, { base = 4, ramp = 'stone', seed = 0, j = 0, chip = 0.5 } = {}) {
  const yb = y + d + h - 1, sk = d > 5 ? 2 : d > 3 ? 1 : 0, f = (x, Y) => x >= x0 + (Y < y + d ? max(0, sk - floor((Y - y) / 2)) : 0) && x <= x1 - (Y < y + d ? max(0, sk - floor((Y - y) / 2)) : 0) && Y >= y && Y <= yb; f.bb = [x0, y, x1, yb]; A.rim(f);
  A.each(f, (x, Y) => {
    const top = Y < y + d, wear = nz(x * 0.22 + seed, Y * 0.4, seed + 3) > 0.7, u = (x - x0) / (x1 - x0); let s;
    if (top) s = base - 2.7 + u * 0.8 + (Y === y ? 0.9 : 0) + (wear ? 0.8 : 0) + (hh(x, Y, seed) > 0.965 ? 1.6 : 0);
    else { const v = Y - y - d; s = base + 1.1 + u * 1.3 + (v === 0 ? -2 : v === h - 1 ? 1.5 : v === h - 2 ? 0.6 : 0) + (x === x0 ? -0.8 : x >= x1 - 1 ? 1 : 0) + (wear ? 0.8 : 0) + (hh(x, Y, seed) > 0.97 ? 1.4 : 0); if (j && v > 0 && (x - x0 + seed * 3) % j === 0) s = base + 3.4; else if (j && v > 0 && (x - x0 + seed * 3) % j === 1) s -= 0.7; }
    A.set(x, Y, ramp, s);
  });
  // A corner knocked off.
  if (hh(seed, 9) < chip) { const s = hh(seed, 8) > 0.5 ? 1 : 0, cx = s ? x1 : x0; for (let k = 0; k < 3; k++) for (let i = 0; i < 3 - k; i++) A.set(cx - (s ? i : -i), y + d + k, ramp, base + (i + k > 1 ? 2.6 : 1.4)); }
  return f;
}
// A round step: an ellipse on top, h rows of side under it.
export function disc(A, cx, cy, rx, ry, h, { base = 4, ramp = 'stone' } = {}) {
  const e = (x) => ry * Math.sqrt(max(0, 1 - ((x - cx) / (rx + 0.5)) ** 2)), f = (x, y) => abs(x - cx) <= rx && y >= cy - e(x) && y <= cy + e(x) + h; f.bb = [floor(cx - rx), floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry + h)]; A.rim(f);
  A.each(f, (x, y) => { const u = (x - cx) / rx, top = y <= cy + e(x); A.set(x, y, ramp, top ? base - 2 + u * 1 : base + (u < -0.7 ? 0.4 : u < -0.1 ? -0.5 : u < 0.4 ? 0.8 : 2) + (y <= cy + e(x) + 1 ? -1.4 : y > cy + e(x) + h - 1 ? 1.6 : 0)); }); return f;
}
// A shaft: a curve at its foot, drums or flutes, lit from the left, a crack.
export function shaft(A, cx, y0, y1, r, { ramp = 'stone', base = 4, seed = 0, flute = 3, drum = 0, foot = 3, top = null } = {}) {
  const e = (x) => foot * Math.sqrt(max(0, 1 - ((x - cx) / (r + 0.5)) ** 2)), f = (x, y) => abs(x - cx) <= r && y >= (top ? top(x) : y0) && y <= y1 + e(x); f.bb = [cx - r, y0, cx + r, y1 + foot]; A.rim(f);
  A.each(f, (x, y) => { const u = (x - cx) / r, q = drum ? round(y - e(x) - y0 + 400) % drum : 5, fl = flute ? (x - cx + 60) % flute : 1;
    A.set(x, y, ramp, base + (u < -0.85 ? 0.9 : u < -0.35 ? -1.5 : u < 0.15 ? -0.2 : u < 0.6 ? 1.1 : 2.3) + (flute && fl === 0 ? 1.1 : flute && fl === 1 ? -0.4 : 0) + (q === drum - 1 ? 2.2 : q === 0 && drum ? -0.8 : 0) + (nz(x * 0.25, y * 0.12, seed) > 0.74 ? 0.9 : 0) + (y > y1 + e(x) - 2 ? 1.3 : 0)); });
  let X = cx - r * 0.5 + hh(seed, 1) * r; for (let y = y0 + 5 + floor(hh(seed, 2) * 10), i = 0; i < 10 + hh(seed, 3) * 12 && y < y1; i++, y++) { A.set(X, y, 'ink', 3); A.set(X + 1, y, ramp, base - 1); X += (hh(i, seed, 5) - 0.42) * 1.4; }
  return f;
}
// The head of a column: a flare under a square block whose top shows.
function capital(A, cx, y, w, r, seed) {
  const f = (x, Y) => Y >= y + 8 && Y <= y + 13 && abs(x - cx) <= r + (y + 13 - Y) * (w - r) / 6; f.bb = [cx - w, y + 8, cx + w, y + 13]; A.rim(f);
  A.each(f, (x, Y) => { const k = floor((x - cx + 60) / 4), u = (x - cx) / w; A.set(x, Y, 'stone', 4.6 + u * 1.7 + ((x - cx + 60) % 4 === 0 ? 1.8 : (x - cx + 60) % 4 === 1 ? -1.2 : 0) + (Y - y - 8) * 0.3 + (hh(k, seed) - 0.5)); });
  A.fill(rect(cx - r, y + 14, cx + r, y + 14), 'stone', 7); block(A, cx - w, cx + w, y, 4, 4, { base: 3.8, seed });
}

// The great column: four shafts bound with iron, a ring to tie things to.
function column() {
  const A = new Art(29, 76), cx = 14; block(A, 0, 28, 57, 9, 8, { base: 4.4, seed: 2, j: 14 }); disc(A, cx, 59, 12, 4.4, 4, { base: 4.4 }); disc(A, cx, 57, 10, 3.6, 2, { base: 4 });
  shaft(A, cx, 14, 55, 8, { seed: 3, flute: 4, base: 4.2 }); capital(A, cx, 0, 13, 8, 4);
  const b = (x, y) => { const e = 3 * Math.sqrt(max(0, 1 - ((x - cx) / 9.5) ** 2)); return abs(x - cx) <= 9 && y >= 33 + e && y <= 36 + e; }; b.bb = [5, 33, 23, 39]; A.rim(b); A.fill(b, 'iron', 4.4, (x, y) => (x - cx) * 0.2 + (b(x, y - 1) ? 0 : -1.4) + (b(x, y + 1) ? 0 : 1.4)); for (const x of [cx - 5, cx + 5]) A.dot(x, 36, 'iron0h');
  const rg = but(oval(cx, 43, 3.6, 4), oval(cx, 43, 2, 2.4)); A.rim(rg); A.fill(rg, 'iron', 4, (x, y) => (x - cx + y - 43) * 0.4);
  A.moss(rect(0, 50, 28, 73), { h: 18, seed: 3, amt: 0.32, ramp: 'moss' }); return A.frame();
}
// The lesser pillar, whole and broken off short.
function pillar(v) {
  const A = new Art(24, 62), cx = 11; block(A, 0, 22, 45, 8, 7, { base: 4.4, seed: v ? 5 : 1, j: 0 }); disc(A, cx, 47, 9, 3.4, 3, { base: 4.2 });
  if (v) { const top = (x) => 9 + abs(x - 14) * 0.8 + hh(x, 3) * 3; shaft(A, cx, 6, 44, 7, { base: 4.4, seed: 8, drum: 13, top }); A.each(rect(0, 0, 23, 26), (x, y) => { if (A.has(x, y) && y >= top(x) && y < top(x) + 4 && abs(x - cx) < 7) A.set(x, y, 'stone', 2.4 + (y - top(x)) * 0.5 + hh(x, y, 2)); }); A.rock(3, 57, 4, 3, { ramp: 'stone', base: 5, seed: 4 }); A.rock(20, 58, 3, 2.4, { ramp: 'stone', base: 5, seed: 6 }); }
  else { shaft(A, cx, 13, 44, 7, { base: 4.4, seed: 5, drum: 13 }); capital(A, cx, 0, 11, 7, 2); }
  A.moss(rect(0, 38, 23, 59), { h: 16, seed: v + 2, amt: 0.34, ramp: 'moss' }); return A.frame();
}
// Half a pillar standing out of the back wall (baked into it, no line round the frame).
function pilaster() {
  const A = new Art(16, 64), cx = 8; block(A, 0, 15, 50, 5, 9, { base: 4.6, seed: 3, chip: 0 }); shaft(A, cx, 13, 50, 5, { seed: 6, base: 4.4, drum: 13, foot: 2 });
  const f = pg([[2, 13], [14, 13], [15.4, 8], [0, 8]]); A.fill(f, 'stone', 4.8, (x) => (x - 8) * 0.18 + (x % 4 === 0 ? 1.4 : 0)); block(A, 0, 15, 0, 3, 5, { base: 3.8, seed: 5, chip: 0 }); return A.frame({ line: false });
}

// What the statues stand on: a stepped block with a sunk panel, its writing worn away.
function plinth(A, cx, g, w, seed, { die = 10, step = 5 } = {}) {
  block(A, cx - w - 2, cx + w + 2, g - step - 4, 5, step, { base: 4.6, seed, j: 18 }); const y = g - step - 2 - die - 7; block(A, cx - w, cx + w, y, 7, die, { base: 4.4, seed: seed + 1, chip: 0.8 });
  const p = rect(cx - w + 5, y + 9, cx + w - 5, y + 7 + die - 2); A.fill(p, 'stone', 6.4, (x, Y) => (Y === y + 9 || x === cx - w + 5 ? 1.2 : Y === y + 5 + die || x === cx + w - 5 ? -2.2 : 0)); for (let Y = y + 11; Y < y + 4 + die; Y += 2) for (let x = cx - w + 7; x < cx + w - 6; x++) if (hh(x >> 1, Y, seed) > 0.36) A.set(x, Y, 'stone', 4);
  return y + 4;
}
const warm = (A, y1) => A.each(rect(0, 0, A.w - 1, y1), (x, y, i) => { if (A.r[i] === 'stone') { A.r[i] = 'sand'; A.s[i] += 0.8; } });
const onPlinth = (w, h, cx, g, pw, seed, fig, o) => { const B = new Art(w, h), foot = plinth(B, cx, g, pw, seed, o), A = new Art(w, h); fig(A, foot + 1); warm(A, h - 1); // the figure is laid over the block it stands on
  // its own dark round the hem, on the block's top
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A.r[i] == null && y > foot - 4 && ((y && A.r[i - w] != null) || (x && A.r[i - 1] != null) || (x < w - 1 && A.r[i + 1] != null)) && B.r[i] != null) B.s[i] += 3; }
  for (let i = 0; i < w * h; i++) if (A.r[i] != null) { B.r[i] = A.r[i]; B.s[i] = A.s[i]; } else if (B.r[i] == null) { const x = i % w, y = floor(i / w); if ((x && A.r[i - 1] != null) || (x < w - 1 && A.r[i + 1] != null) || (y < h - 1 && A.r[i + w] != null)) { B.r[i] = 'ink'; B.s[i] = 0; } } return B; };

const statueSaint = (turn = 0) => { const B = onPlinth(40, 80, 20, 78, 14, 2, (A, g) => { statue(A, 20, g, 52, { col: 'gold1', seed: 3, turn }); A.beam([20, 32], [20, g - 1], 3, { ramp: 'iron', base: 5 }); A.beam([15, 34], [25, 34], 2.4, { ramp: 'gold', base: 5 }); }); B.moss(rect(0, 54, 39, 78), { h: 14, seed: 2, amt: 0.3, ramp: 'moss' }); return B.frame(); };
const statueAngel = (turn = 0) => { const B = onPlinth(40, 80, 20, 78, 14, 4, (A, g) => { for (const s of [-1, 1]) { const w = pg([[20 + s * 3, 27], [20 + s * 8, 15], [20 + s * 16, 8], [20 + s * 19, 15], [20 + s * 18, 33], [20 + s * 15, 29], [20 + s * 14, 41], [20 + s * 10, 35], [20 + s * 8, 45], [20 + s * 4, 41]]); A.rim(w); A.each(w, (x, y) => { const q = ((x - 20) * s * 0.8 + y * 0.4) / 4, n = floor(q), r = q - n; A.set(x, y, 'stone', (s < 0 ? 3.6 : 5.2) + (r < 0.25 ? -1.2 : r > 0.75 ? 2 : 0) + (hh(n, floor(y / 5), 2) - 0.5)); }); } statue(A, 20, g, 49, { col: 'holy0', seed: 5, turn }); }); B.stain(19, 20, 22, 2, 1.6); B.stain(21, 20, 18, 3, 1.6); return B.frame(); };
const statueKnight = (turn = 0) => { const B = onPlinth(40, 80, 20, 78, 14, 7, (A, g) => { const cx = 20, D = g - 55; const Y = (y) => y + D; const bd = pg([[14, Y(22)], [26, Y(22)], [29, Y(30)], [27, Y(42)], [29, Y(55)], [11, Y(55)], [13, Y(42)], [11, Y(30)]]); A.rim(bd); A.each(bd, (x, y) => { const u = (x - cx) / 9, q = y - D; A.set(x, y, 'stone', 4.2 + u * 1.8 + (q > 38 ? -sin((x - cx) * 1.1) : 0) + (q === 38 || q === 37 ? -1.6 : q === 39 ? 2 : 0)); });
  for (const s of [-1, 1]) { const p = oval(cx + s * 9, Y(25), 5, 5); A.rim(p); A.fill(p, 'stone', s < 0 ? 3 : 4.6, (x, y) => (y - Y(25)) * 0.4 + ((y & 3) === 0 ? 1.2 : 0)); A.beam([cx + s * 10, Y(28)], [cx + s * 2, Y(38)], 4, { ramp: 'stone', base: s < 0 ? 3.6 : 5 }); } A.beam([cx, Y(36)], [cx, Y(55)], 4, { ramp: 'iron', base: 5 }); A.beam([cx - 6, Y(36)], [cx + 6, Y(36)], 2.6, { ramp: 'gold', base: 5 }); A.fill(rect(cx - 1, Y(31), cx + 1, Y(35)), 'gold', 5);
  const h = pg([[14, Y(21)], [13, Y(12)], [16, Y(6)], [20, Y(4)], [24, Y(6)], [27, Y(12)], [26, Y(21)]]); A.rim(h); A.fill(h, 'stone', 3.8, (x) => (x - cx) * 0.28 + (x === cx ? -1 : 0)); if (turn) { const q = turn > 0 ? 21 : 13; A.fill(rect(q, Y(12), q + 6, Y(15)), 'ink', 0); A.dot(cx + turn * 4, Y(13), 'ember1'); A.dot(cx + turn * 5, Y(13), 'ember2'); A.fill(rect(cx + turn * 3, Y(16), cx + turn * 3, Y(21)), 'stone', 7); } else { A.fill(rect(15, Y(12), 25, Y(15)), 'ink', 0); for (const [x, c] of [[17, 1], [18, 2], [22, 1], [23, 2]]) A.dot(x, Y(13), `ember${c}`); } A.beam([cx + turn * 2, Y(5)], [cx + turn, Y(0)], 3, { ramp: 'stone', base: 3 }); }); return B.frame(); };
// The robed figure of the first room, votive candles at its feet.
const statue2 = (turn = 0) => { const B = onPlinth(36, 76, 18, 74, 13, 9, (A, g) => { statue(A, 18, g, 56, { col: 'blood1', seed: 7, turn }); }, { die: 6, step: 6 }); B.each(rect(0, 0, 35, 57), (x, y, i) => { if (B.r[i] === 'sand') { B.r[i] = 'bone'; } }); B.stain(17, 14, 26, 3, 0); for (const [x, l] of [[16, 20], [19, 27]]) for (let k = 0; k < l; k++) if (B.has(x, 15 + k)) B.set(x + (k > 14 ? 1 : 0), 15 + k, 'blood', 5 + (k % 3) * 0.7); candle(B, 6, 66, 4); candle(B, 30, 66, 6, { i: 1 }); return B.frame(); };

function skullpillar() {
  const A = new Art(32, 62); block(A, 2, 29, 45, 7, 8, { base: 4.4, seed: 6, j: 14 }); for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) skull(A, 11.5 + k * 9, 47 - j * 8, 4.6, { seed: j * 3 + k, turn: k ? 1 : -1, base: 4 + k * 0.8 }); block(A, 5, 26, 13, 4, 3, { base: 3.8, seed: 2 }); skull(A, 16, 8, 7, { seed: 9, light: 'flame1' }); return A.frame();
}
function cairn(i) {
  const A = new Art(44, 60); block(A, 0, 43, 46, 7, 5, { base: 4.4, seed: 4, j: 15 }); [[4, 47], [3, 39], [3, 31], [2, 24], [1, 18]].forEach(([n, y], j) => { for (let k = 0; k <= n; k++) { const x = 22 + (k - n / 2) * 8.6; skull(A, x, y, 4.6, { seed: j * 7 + k, turn: ((k + j) % 3) - 1, base: 4 + j * -0.1 + (x > 26 ? 0.8 : 0), light: hh(j, k, 4) > 0.8 ? 'flame2' : null }); } }); for (const [x, y] of [[10, 34], [34, 34], [22, 12]]) candle(A, x, y, 3, { i: i + x }); return A.frame();
}
// The altar: a stone table under a red cloth, the cup in the middle, a candle at each end.
function altar() {
  const A = new Art(48, 44), b = rect(3, 20, 44, 41); A.stones(b, { base: 5, bw: 12, bh: 7, seed: 5 }); A.rim(b); for (const x of [6, 41]) { const p = rect(x - 3, 20, x + 3, 41); A.stones(p, { base: x < 9 ? 3.8 : 5.4, bw: 8, bh: 9, seed: x }); A.rim(p); } A.fill(rect(3, 20, 44, 21), 'ink', 1);
  A.cloth(14, 33, 18, 37, { ramp: 'crimson', base: 7, seed: 2, torn: 6 }); block(A, 0, 47, 7, 9, 4, { base: 3.8, seed: 8 }); const top = rect(12, 7, 35, 15); A.fill(top, 'crimson', 4.4, (x, y) => (x - 24) * 0.05 + (hh(x, y, 3) > 0.9 ? 1 : 0)); A.cloth(12, 35, 16, 22, { ramp: 'crimson', base: 6, seed: 4, torn: 2 }); A.fill(rect(12, 19, 35, 19), 'gold', 5); hood(A, 24, 28, 5, 'gold0');
  A.turned(24, 4, 12, (y) => (y < 8 ? 4 : y < 10 ? 1 : 3), { ramp: 'gold', base: 5 }); A.fill(oval(24, 4, 3, 1), 'blood', 5); candle(A, 6, 13, 6); candle(A, 41, 13, 5, { i: 1 }); for (const [x, l] of [[20, 16], [28, 10]]) for (let k = 0; k < l; k++) A.set(x, 10 + k, 'blood', 5 + (k % 3) * 0.6); return A.frame();
}
// A coffin lying on the floor, its foot toward us: the lid from above, the boards under its edge.
function coffin(v) {
  const A = new Art(32, 46), P = [[10, 2], [22, 2], [29, 11], [22, 35], [10, 35], [3, 11]], lid = pg(P), body = (x, y) => { for (let k = 0; k <= 8; k++) if (lid(x, y - k)) return true; return false; }; body.bb = [2, 2, 30, 44]; A.rim(body);
  A.each(body, (x, y) => A.set(x, y, 'wood', 6.4 + (x - 16) * 0.05 + ((x + 40) % 6 === 0 ? 1.4 : 0) + (body(x, y + 1) ? 0 : 1) + (lid(x, y - 2) ? 1.2 : 0)));
  A.planks(lid, { w: 5, base: 4.4, seed: v + 3, len: 26, nails: false }); A.each(lid, (x, y) => { if (!lid(x, y - 1) || !lid(x - 1, y)) A.set(x, y, 'wood', 1.8); else if (!lid(x, y + 1) || !lid(x + 1, y)) A.set(x, y, 'wood', 3); }); const i = pg([[11.5, 5], [20.5, 5], [25.6, 11.4], [20, 31.5], [12, 31.5], [6.4, 11.4]]); A.each(i, (x, y) => { if (!i(x - 1, y) || !i(x, y - 1)) A.set(x, y, 'wood', 7.4); else if (!i(x + 1, y) || !i(x, y + 1)) A.set(x, y, 'wood', 2.8); });
  for (const y of [11, 26]) { A.each(and(lid, rect(0, y, 31, y + 1)), (x, Y) => A.set(x, Y, 'iron', 4.6 + (Y - y) * 1.2 + (x > 22 ? 1 : 0))); }
  if (!v) { A.beam([16, 14], [16, 25], 2.4, { ramp: 'gold', base: 5 }); A.beam([12.4, 17], [19.6, 17], 2.2, { ramp: 'gold', base: 5 }); for (const [x, y] of [[11, 5], [21, 5], [27, 11], [5, 11], [11, 32], [21, 32]]) A.dot(x, y, 'iron1'); }
  else { const hl = pg([[11, 8], [18, 5], [23, 12], [21, 22], [17, 28], [12, 25], [9, 15]]); A.hole(hl, { depth: 0 }); for (const [a, b] of [[[9, 12], [15, 14]], [[22, 19], [16, 21]], [[12, 25], [15, 20]], [[20, 7], [17, 12]]]) A.beam(a, b, 2, { base: 5 }); for (let k = 0; k < 3; k++) A.beam([15 + k * 2, 24], [16 + k * 2.4, 18 + k], 1, { ramp: 'bone', base: 4 }); }
  A.fill(rect(13, 38, 19, 39), 'iron', 5, (x, y) => (y - 38) * 1.4); return A.frame();
}

// Laid into the paving (sheet floor): the setting a heavy thing stands in (a ring of cut stones, a dark joint round it),
// bands of the same stone that run between pillars, and a grave's edging. Flush with the floor: no line round them.
function setting(w, h, seed, { ring = 5, fill = 'dark' } = {}) {
  const A = new Art(w, h);
  A.each(rect(0, 0, w - 1, h - 1), (x, y) => {
    const e = min(x, y, w - 1 - x, h - 1 - y); if (e === 0) { if ((x < 2 || x > w - 3) && (y < 2 || y > h - 3)) return; A.set(x, y, 'stone', 8); return; }
    const side = min(x, w - 1 - x) < min(y, h - 1 - y), t = side ? y : x, L = side ? h : w, n = max(2, round(L / 13)), q = ((t + 0.5) / L * n), k = floor(q), j = abs(q - round(q)) * L / n < 0.6 && t > ring && t < L - ring - 1;
    if (e <= ring) { const id = hh(k, side ? (x < w / 2 ? 1 : 2) : (y < h / 2 ? 3 : 4), seed); A.set(x, y, 'stone', j ? 7.6 : 4.4 + (id - 0.5) * 1.6 + (e === 1 ? (x === 1 || y === 1 ? -1.4 : 0.8) : e === ring ? (x === ring || y === ring ? 1.4 : -0.9) : 0) + (nz(x * 0.2, y * 0.2, seed) > 0.68 ? 0.8 : 0)); }
    else A.set(x, y, fill === 'earth' ? 'earth' : 'stone', fill === 'earth' ? 5 + (nz(x * 0.4, y * 0.4, seed) > 0.55 ? 1.2 : 0) + (e === ring + 1 && (x === ring + 1 || y === ring + 1) ? 1.8 : 0) - (hh(x, y, seed) > 0.9 ? 1.4 : 0) : 6.6 + (e === ring + 1 && (x === ring + 1 || y === ring + 1) ? 1.2 : 0)); });
  return A.frame({ line: false });
}
const band = (v, up) => { const w = up ? 9 : 16, h = up ? 16 : 9, A = new Art(w, h); A.each(rect(0, 0, w - 1, h - 1), (x, y) => { const a = up ? x : y, b = up ? y : x; A.set(x, y, 'stone', a === 0 || a === 8 ? 7.8 : b === 15 ? 7.4 : 4.6 + (hh(v, up ? 5 : 2) - 0.5) * 1.4 + (a === 1 || b === 0 ? -1.3 : a === 7 || b === 14 ? 1 : 0) + (nz(x * 0.22 + v * 7, y * 0.3, 3) > 0.7 ? 0.8 : 0)); }); return A.frame({ line: false }); };

export default {
  floor: { set_s: K(3, (v) => setting(34, 24, v)), set_m: K(3, (v) => setting(44, 27, v + 4)), set_l: K(2, (v) => setting(68, 32, v + 8)), set_g: K(3, (v) => setting(26, 40, v + 12, { ring: 3, fill: 'earth' })), band_h: K(4, (v) => band(v, false)), band_v: K(4, (v) => band(v, true)), band_x: () => [setting(17, 17, 21, { ring: 3 })] },
  hall: { pillar: K(2, pillar), pilaster: () => [pilaster()], statue_saint: () => TURN(statueSaint), statue_angel: () => TURN(statueAngel), statue_knight: () => TURN(statueKnight) },
  props: { column: () => [column()], statue: () => TURN(statue2), skullpillar: () => [skullpillar()], cairn: K(2, cairn) },
  loot: { altar: () => [altar()], coffin: K(2, coffin) },
};
