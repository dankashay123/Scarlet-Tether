// Round 219: the regions' landmarks that were hardly there, drawn as places somebody built, used or feared. Each goes into
// its region's own sheet: the moor's tor, its tall cairn and dug earth; the fen's dam and sunken chapel; the Ashfields'
// burnt rick, plague pit and dead cart; the Saltreach's hung nets and the wreck's ribs.
import { Art, rect, pg, oval, arch, hash as hh, noise as nz, sin, cos, PI, abs, round, floor, min, max, hypot } from './build.mjs';

// ================================================================ tor ===
// Granite worn into stacks of rounded slabs, as frost leaves it: every slab lit along its top, dark where it rests.
function slab(A, cx, y0, w, h, seed, base) {
  const P = [], x0 = cx - w / 2, x1 = cx + w / 2, r = min(7, h * 0.42), a = 1 + hh(seed, 1) * 3, b = 1 + hh(seed, 2) * 3, n = 7;
  P.push([x0 + a, y0 + h - 2], [x0 - 1, y0 + h * 0.6], [x0 + b * 0.4, y0 + r], [x0 + r, y0 + 1]); for (let i = 1; i < n; i++) P.push([x0 + w * i / n, y0 + (hh(i, seed) - 0.5) * 3.4]); P.push([x1 - r, y0 + 1 + b * 0.5], [x1 - a * 0.3, y0 + r + 1], [x1 + 1, y0 + h * 0.66], [x1 - b, y0 + h - 1]); for (let i = n - 1; i > 0; i--) P.push([x0 + w * i / n, y0 + h - 1 + (hh(i, seed, 4) - 0.5) * 2]);
  const f = pg(P), j1 = cx - w * (0.05 + hh(seed, 5) * 0.2), j2 = cx + w * (0.2 + hh(seed, 6) * 0.12); let top = {};
  A.rim(f); A.each(f, (x, y) => { top[x] ??= y; const d = y - top[x], u = (x - cx) / (w / 2), r = nz(x * 0.13, y * 0.17, seed), q = nz(x * 0.45, y * 0.4, seed + 9);
    let s = base + u * 1.1 + d / h * 1.5 + (r > 0.62 ? 0.9 : r < 0.32 ? -0.7 : 0) + (q > 0.78 ? 1.2 : 0); if (d < 1.4) s = base - 2; else if (d < 4) s -= 1.1; if (!f(x, y + 3)) s += 1.5;
    const w1 = sin(y * 0.35 + seed) * 1.2; if (abs(x - j1 - w1) < 0.8 || (w > 46 && abs(x - j2 + w1) < 0.8)) s = base + 3.2; else if (abs(x - j1 - w1 - 1) < 0.8) s -= 0.9; if (u > 0.74) s += 0.9; A.set(x, y, 'stone', s); });
  return f;
}
function tor() {
  const W = 214, H = 150, A = new Art(W, H), g = 142;
  const stack = (cx, list, seed, base) => { let y = g; list.forEach(([w, h, dx], i) => { y -= h; slab(A, cx + dx, y, w, h + 2, seed + i * 7, base + (i % 2) * 0.35); }); };
  stack(158, [[84, 26, 2], [80, 14, -2], [66, 21, -5], [70, 12, -1], [44, 17, -8]], 41, 4.9);
  stack(54, [[88, 24, 0], [70, 12, 6], [64, 20, 2], [40, 13, 9]], 11, 4.2);
  stack(104, [[84, 30, 0], [76, 24, 2], [80, 12, -3], [66, 27, 1], [70, 13, -2], [48, 20, 3], [30, 9, -2]], 71, 3.9);
  // the gap somebody slept in, and what burned there
  const c = pg([[80, g + 1], [82, g - 16], [92, g - 24], [104, g - 22], [110, g - 8], [111, g + 1]]); A.fill(c, 'ink', 0.6); A.each(c, (x, y) => { if (y > g - 5) A.set(x, y, 'earth', 7.4); else if (!c(x + 3, y)) A.set(x, y, 'stone', 6.6); });
  for (const [x, y, rx, ry] of [[14, g - 2, 13, 8], [30, g + 1, 9, 5], [198, g - 3, 12, 8], [184, g + 1, 8, 5], [124, g + 1, 9, 5], [70, g + 1, 7, 4]]) A.rock(x, y, rx, ry, { seed: x, base: 4.4 + x / 200 });
  for (const [x0, x1, y] of [[18, 104, g - 60], [104, 196, g - 40]]) A.moss(rect(x0, y - 30, x1, g + 2), { h: 40, seed: x0, amt: 0.42 });
  A.each(rect(0, 0, W - 1, g), (x, y, i) => { if (A.r[i] === 'stone' && nz(x * 0.2, y * 0.24, 33) > 0.79) { A.r[i] = 'sand'; A.s[i] = max(3, A.s[i] - 0.4); } });
  A.grass(4, 78, g + 5, { seed: 3, h: 8 }); A.grass(112, 209, g + 5, { seed: 5, h: 8 }); return A.frame();
}

// A cairn as tall as two men, a pole through it and rags knotted on by whoever came past.
function hcairn() {
  const W = 84, H = 128, A = new Art(W, H), g = 121, cx = 40; A.beam([cx + 2, g - 60], [cx + 5, 8], 3.4, { ramp: 'wood', base: 5, seed: 4 });
  for (let j = 0; j < 9; j++) { const y = g - 3 - j * 8.4, hw = 33 - j * 3 - (j > 5 ? 3 : 0) + (j % 3 === 1 ? 2.5 : 0), n = max(2, [5, 5, 5, 4, 4, 3, 3, 2, 2][j]); for (let k = 0; k < n; k++) { const t = n === 1 ? 0 : k / (n - 1) * 2 - 1, u = t * (hw - 5) + (hh(j, k) - 0.5) * 3; A.rock(cx + u, y + (hh(k, j, 2) - 0.5) * 2, 7.4 - j * 0.22 + hh(j, k, 3) * 2, 5.4, { seed: j * 9 + k, base: 3.9 + (u > 6 ? 1 : 0) + (hh(j, k, 4) - 0.5) * 0.9 }); } }
  const rag = (x, y, l, ramp, b, s) => A.part('cloth', (B) => { const f = pg([[x, y], [x + 4, y + 1], [x + 7 + l * 0.3, y + l], [x + 3 + l * 0.3, y + l - 3], [x + l * 0.3, y + l + 2], [x + 1, y + 5]]); B.rim(f); B.fill(f, ramp, b, (X, Y) => sin((X + Y) * 0.9 + s) * 0.9); });
  rag(cx + 5, 10, 20, 'blood', 5.6, 1); rag(cx + 4, 20, 15, 'bone', 4.6, 2); rag(cx + 3, 30, 17, 'slate', 5, 3); for (const y of [11, 21, 31]) A.fill(rect(cx + 2, y, cx + 7, y + 1), 'sand', 5);
  A.moss(rect(4, g - 44, 78, g + 2), { h: 34, seed: 7, amt: 0.44 }); A.grass(4, 78, g + 4, { seed: 6, h: 6 }); return A.frame();
}
// Earth thrown up beside a hole, the spade left standing in it.
function spoil(v) {
  const W = 72, H = 58, A = new Art(W, H), g = 53, top = (x) => g - 27 * Math.pow(max(0, 1 - ((x - 34) / 31) ** 2), 0.8) - nz(x * 0.2, v, 4) * 4;
  const m = (x, y) => y >= top(x) && y <= g && abs(x - 34) < 31; m.bb = [2, 18, 66, g]; if (!v) { A.beam([46, 30], [53, 6], 2.6, { base: 4.8 }); A.beam([50, 6], [57, 8], 2.4, { base: 4.6 }); }
  A.each(m, (x, y) => { const d = y - top(x), q = nz(x * 0.24, y * 0.3, v + 2); A.set(x, y, 'earth', 5.2 + (x - 34) * 0.035 + (d < 2 ? -1.3 : 0) + (q > 0.64 ? 1.4 : q < 0.34 ? -1 : 0) + (hh(x >> 1, y >> 1, v) > 0.9 ? 1.6 : 0)); }); A.rim(m);
  for (const [x, y, q] of v ? [[14, g - 3, 5], [25, g - 12, 3], [48, g - 6, 3.4], [58, g - 1, 4]] : [[11, g - 1, 4], [20, g - 9, 3], [40, g - 5, 3.6], [44, g - 15, 2.6], [61, g - 2, 5]]) A.rock(x, y, q, q * 0.7, { seed: x + v, base: 4.6 }); return A.frame();
}

// ================================================================ dam ===
// The Choir's dam: squared trunks laid between driven piles, a walk along the top, one gate with the water coming through.
function dam() {
  const W = 236, H = 96, A = new Art(W, H), g = 90, t = 40, gx = 118;
  const face = rect(8, t, 227, g); for (let j = 0; j < 5; j++) A.beam([8, t + 6 + j * 10], [227, t + 6 + j * 10], 10, { ramp: 'wood', base: 6.6 + j * 0.25, seed: j + 3, rim: true }); A.each(face, (x, y) => { const n = nz(x * 0.05, y * 0.2, 5); if (n > 0.6 && A.has(x, y)) A.shade(rect(x, y, x, y), 0.8); });
  for (const x of [16, 48, 80, 104, 132, 156, 188, 220]) { A.beam([x, g + 2], [x, t - (x === 104 || x === 132 ? 34 : 9)], 8, { ramp: 'wood', base: 5.6, seed: x }); for (const y of [t + 6, t + 34]) { A.fill(rect(x - 4, y, x + 4, y + 2), 'iron', 5.4); A.dot(x - 2, y + 1, 'iron1'); } }
  const walk = rect(4, t - 5, 231, t + 1); A.planks(walk, { w: 7, base: 4.6, seed: 8, nails: false }); A.fill(rect(4, t, 231, t + 1), 'wood', 7.4); A.rim(walk);
  // the gate frame, its beam and wheel
  A.beam([98, t - 32], [138, t - 32], 7, { base: 4.4, seed: 2 }); const gate = rect(108, t - 24, 128, t + 8); A.planks(gate, { w: 5, base: 5.2, seed: 12, ramp: 'shroud' }); A.rim(gate); for (const y of [t - 18, t - 2]) A.fill(rect(108, y, 128, y + 2), 'iron', 5); A.beam([gx, t - 32], [gx, t - 22], 2.4, { ramp: 'iron', base: 4.6 });
  const o = oval(gx, t - 33, 7, 6); A.rim(o); A.fill(o, 'iron', 5); A.fill(oval(gx, t - 33, 4.4, 3.6), 'ink', 1); A.fill(rect(gx - 6, t - 33, gx + 6, t - 33), 'iron', 4); A.fill(rect(gx, t - 38, gx, t - 28), 'iron', 4);
  const chute = rect(109, t + 8, 127, g); A.fill(chute, 'ink', 1.6);
  A.part('fall', (B, i) => { B.each(rect(109, t + 8, 127, g + 3), (x, y) => { const c = hh(x, 5), r = ((y * (0.5 + c * 0.2) - i * 1.5) % 12 + 12) % 12, e = min(x - 109, 127 - x); let s = 5 - c * 1.5 + (e < 2 ? 1.6 : 0); if (r < 2.4 + c * 2) s -= 2.6; if (y > g - 3) s = hh(x, i, y) > 0.45 ? 1 : 3; B.set(x, y, 'sea', s); }); }, { n: 8, still: true, line: false });
  for (const q of [rect(8, t + 8, 98, g), rect(138, t + 8, 227, g)]) A.moss(q, { h: 44, seed: 4, amt: 0.5 }); for (const x of [30, 64, 92, 146, 172, 204]) A.stain(x, t + 3, 20 + hh(x, 1) * 20, x);
  for (const [x, y] of [[6, g], [14, g + 2], [226, g + 1], [232, g - 2], [92, g + 2], [144, g + 2]]) A.rock(x, y, 8, 5, { seed: x, base: 4.8 }); return A.frame();
}
// ============================================================= sunken chapel ===
// The end wall of a chapel with nothing behind it: three tall windows, the middle one still glazed, the side walls gone
// to stumps, all of it standing in water.
function nave() {
  const W = 214, H = 156, A = new Art(W, H), g = 150, cx = 107;
  const top = (x) => { const u = abs(x - cx); return (u < 46 ? 14 + u * 0.72 : u < 72 ? 47 + (u - 46) * 0.5 : 60 + (u - 72) * 2.1) + nz(x * 0.24, 2, 6) * 9 + (x > 134 && x < 158 ? 16 : 0); };
  const wall = (x, y) => x >= 10 && x <= 203 && y >= top(x) && y <= g; wall.bb = [10, 12, 203, g]; A.stones(wall, { seed: 9, base: 4.4 }); A.each(wall, (x, y) => { const d = y - top(x); if (d < 2) A.shade(rect(x, y, x, y), -1.6); if (x > cx + 40) A.shade(rect(x, y, x, y), 0.5); }); A.rim(wall);
  const wins = [[cx, 15, 40, 112], [cx - 50, 11, 72, 114], [cx + 50, 11, 78, 114]];
  for (const [x, hw, y0, y1] of wins) { const f = arch(x, y1, hw, y1 - y0); A.surround(f, { w: 5, base: 3.4, seed: x }); A.fill(f, 'ink', 0.8); A.each(f, (X, Y) => { if (!f(X + 3, Y)) A.set(X, Y, 'stone', 6); }); A.beam([x, y0 + 4], [x, y1], 3, { ramp: 'stone', base: 4.6 }); }
  // the middle window keeps some of its glass
  { const [x, hw, y0, y1] = wins[0], f = arch(x, y1 - 2, hw - 3, y1 - y0 - 6); A.each(f, (X, Y) => { const a = floor((X - x) / 7), b = floor((Y - y0) / 9), q = hh(a, b, 3); if (abs(X - x) < 2 || q < 0.34) return; if (((X - x) % 7 + 7) % 7 === 0 || (Y - y0) % 9 === 0) { A.set(X, Y, 'iron', 7); return; } const R = ['violet', 'sea', 'blood', 'violet'][floor(hh(a, b, 8) * 4)]; A.set(X, Y, R, 3.4 + hh(a, b, 9) * 2 + ((X + Y) % 9 === 0 ? -1 : 0)); }); }
  for (const s of [-1, 1]) { const x = cx + s * 30, b = pg([[x - 7, g], [x - 6, 58], [x - 3, 50], [x + 4, 50], [x + 6, 58], [x + 7, g]]); A.stones(b, { seed: x, base: s < 0 ? 3.7 : 4.6 }); A.rim(b); }
  A.beam([36, 122], [66, 112], 4, { base: 5.6 }); for (const x of [24, 86, 128, 180]) A.stain(x, 100, 34, x);
  A.moss(rect(10, 70, 203, g), { h: 60, seed: 5, amt: 0.52 }); for (const [x0, x1, s] of [[8, 40, 3], [170, 206, 8]]) { const iv = (x, y) => wall(x, y) && y > 64 + nz(x * 0.3, s) * 16 && y < 104 + nz(x * 0.36, s + 1) * 44 && nz(x * 0.12, y * 0.08, s) > 0.36; iv.bb = [x0, 60, x1, 149]; A.ivy(iv, { seed: s, base: 5.4 }); }
  for (let k = 0; k < 13; k++) A.rock(12 + k * 16, g - 1 + (k % 3), 8 + hh(k, 3) * 4, 5, { seed: k + 40, base: 4.8 }); return A.frame();
}

// ========================================================== burnt rick ===
// A rick bigger than a house, burnt through and still hot inside.
function rick(v) {
  const W = [128, 92][v], H = [108, 66][v], A = new Art(W, H), g = H - 6, cx = W / 2, hw = W / 2 - 8, hh0 = H - 16;
  const top = (x) => { const u = (x - cx) / hw; return abs(u) >= 1 ? 999 : g - hh0 * Math.pow(1 - Math.pow(abs(u), 2.4), 0.6) + nz(x * 0.12, v, 3) * 9 + (v ? (u > 0.1 ? 8 : 0) : (u > 0.3 && u < 0.62 ? 15 : 0)); };
  const f = (x, y) => y >= top(x) && y <= g; f.bb = [floor(cx - hw), 4, Math.ceil(cx + hw), g];
  A.beam([cx + 3, g - hh0 + 14], [cx + 7, 2], 3, { ramp: 'shroud', base: 7 });
  A.thatch(f, { ramp: 'shroud', base: 6.3, row: 13, seed: v + 5, slant: (x, y) => (x - cx) * (g - y) * 0.004, k: (x, y) => { const d = y - top(x); return (x - cx) / hw * 1.1 + (d < 3 ? -2.4 : d < 7 ? -1.2 : 0); } }); A.rim(f);
  // burnt hollow in places, and hot in there still
  for (const [bx, by, rx, ry] of v ? [[54, 44, 13, 8]] : [[46, 76, 21, 14], [92, 50, 6, 5]]) { const o = (x, y) => f(x, y) && hypot((x - bx) / rx, (y - by) / ry) + (nz(x * 0.34, y * 0.18, bx) - 0.5) * 1.1 + (hh(x, 3) - 0.5) * 0.3 < 0.95; o.bb = [bx - rx * 2, by - ry * 2, bx + rx * 2, by + ry * 2].map(round);
    A.each(o, (x, y) => { const d = hypot((x - bx) / rx, (y - by) / ry), u = (y - by) / ry; if (u < -0.35 || !o(x, y - 2)) { A.set(x, y, 'ink', 0.6); return; } const n = nz(x * 0.4, y * 0.5, by); A.set(x, y, n > 0.36 ? 'ember' : 'ink', n > 0.36 ? 6.4 - u * 2.2 - n * 2.6 + d : 1.6); }); }
  A.each(f, (x, y) => { const d = y - top(x); if (d < 9 && nz(x * 0.16, 4, v) > 0.4 && hh(x, v) * 9 > d) A.set(x, y, 'iron', 4.6 + d * 0.3); }); // ash along the crown
  for (let k = 0; k < (v ? 6 : 9); k++) { const x = 8 + k * (W - 16) / (v ? 5 : 8); A.beam([x - 5, g + hh(k, 1) * 3], [x + 6, g - 2 + hh(k, 2) * 4], 2, { ramp: 'shroud', base: 6.6, seed: k }); } return A.frame();
}
// ========================================================== plague pit ===
const wrapped = (A, x, y, l, ang, seed, b = 4.4, ramp = 'bone') => {
  const vx = cos(ang) * l, vy = sin(ang) * l * 0.8, L = hypot(vx, vy), ux = vx / L, uy = vy / L, wd = (t) => (t < 0.18 ? 3 + t * 9 : t < 0.42 ? 5.8 : 5.8 - (t - 0.42) * 4.4), P = [], R = []; for (let i = 0; i <= 8; i++) { const t = i / 8, X = x + vx * t, Y = y + vy * t, w = wd(t); P.push([X - uy * w, Y + ux * w * 0.8]); R.unshift([X + uy * w, Y - ux * w * 0.8]); }
  const f = pg([...P, ...R]); A.rim(f); A.each(f, (X, Y) => { const t = ((X - x) * ux + (Y - y) * uy) / L, v = (-(X - x) * uy + (Y - y) * ux) / max(1, wd(t)), q = (X - x - vx * t + Y - y - vy * t) / 6; A.set(X, Y, ramp, b + q * 1.5 + sin(t * 22 + v * 2 + seed) * 0.6 + (nz(X * 0.3, Y * 0.3, seed) > 0.7 ? 1.2 : 0)); });
  for (const t of [0.2, 0.46, 0.76]) for (let q = -wd(t); q <= wd(t); q += 0.7) { const X = x + vx * t - uy * q, Y = y + vy * t + ux * q * 0.8; if (f(round(X), round(Y))) A.set(X, Y, 'earth', 6.2); }
  if (hh(seed, 4) > 0.55) A.each(oval(x + vx * 0.34, y + vy * 0.34, 3, 2), (X, Y) => { if (f(X, Y)) A.set(X, Y, 'rot', 6.4); });
};
// An open pit, limed white round the edge: the dead in rows as they were laid, the last few only thrown in.
function plaguepit() {
  const W = 224, H = 116, A = new Art(W, H), cx = 112, cy = 60, wob = (x, y, s) => (nz(x * 0.07, y * 0.09, s) - 0.5);
  const lime = (x, y) => hypot((x - cx) / 109, (y - cy) / 55) + wob(x, y, 3) * 0.3 < 0.97; lime.bb = [0, 0, W - 1, H - 1]; const pit = (x, y) => hypot((x - cx) / 94, (y - cy) / 44) + wob(x, y, 8) * 0.16 < 0.96; pit.bb = [10, 8, W - 10, H - 6];
  A.each(lime, (x, y) => { const d = hypot((x - cx) / 109, (y - cy) / 55) + wob(x, y, 3) * 0.3, n = nz(x * 0.3, y * 0.36, 5); const side = nz(x * 0.028, y * 0.05, 9) + (x < cx ? 0.12 : -0.1); if (side < 0.5) { if (n < 0.8) A.set(x, y, 'earth', 5.4 + (n - 0.4) * 3); return; } if (d > 0.86 && n > 0.5 + (0.97 - d) * 4) return; A.set(x, y, 'bone', 4.6 + (d - 0.84) * 9 + (n > 0.62 ? 1 : n < 0.34 ? -0.8 : 0)); });
  A.fill(pit, 'earth', 7.6, (x, y) => (nz(x * 0.12, y * 0.2, 2) - 0.5) * 1.6); const back = {}; A.each(pit, (x, y) => { back[x] ??= y; const d = y - back[x]; if (d < 20) A.set(x, y, 'earth', 5.6 + d * 0.07 + (d < 2 ? -1.6 : 0) + ((d + floor(nz(x * 0.1, 1) * 6)) % 7 === 0 ? 1.4 : 0) + (nz(x * 0.4, y * 0.3, 7) > 0.7 ? 1.2 : 0)); else if (d < 23) A.set(x, y, 'ink', 1); });
  A.rim(pit);
  // They lie lengthwise and across each other, never upright side by side: two rows of pale pegs in an oval are a mouth.
  const L = [[34, 48, 44, 0.05], [84, 42, 42, -0.08], [66, 56, 46, 0.12], [30, 64, 40, -0.1], [112, 50, 40, 0.2], [74, 70, 46, -0.05], [46, 78, 42, 0.1], [104, 66, 38, 0.45], [122, 82, 42, 2.96]];
  L.forEach(([x, y, l, a], k) => wrapped(A, x, y, l, a, k + 20, 5 + (k * 3 % 4) * 0.45, ['shroud', 'sand', 'shroud', 'iron'][k % 4]));
  // the far end is already filled in
  const fill = (x, y) => pit(x, y) && x > 140 + (y - 40) * 0.24 + wob(x, y, 13) * 26 && y > back[x] + 9; fill.bb = pit.bb; A.each(fill, (x, y) => { const e = !fill(x - 1, y) || !fill(x, y - 1); A.set(x, y, 'earth', (e ? 4 : 5.2) + (nz(x * 0.14, y * 0.22, 14) - 0.5) * 2.4 + (x - 140) * 0.008 + (nz(x * 0.5, y * 0.5, 15) > 0.78 ? -1 : 0)); }); for (let k = 0; k < 6; k++) A.rock(156 + hh(k, 21) * 40, 46 + hh(k, 22) * 36, 3 + hh(k, 23) * 2, 2.4, { seed: k + 4, base: 5 });
  A.each(pit, (x, y) => { if (y > back[x] + 23 && nz(x * 0.11, y * 0.14, 31) > 0.72 && nz(x * 0.5, y * 0.5, 6) > 0.4) A.set(x, y, 'bone', 3.4 + hh(x, y, 2)); }); // lime thrown over them
  const lip = (x, y) => pit(x, y) && !pit(x, y + 4); lip.bb = pit.bb; A.each(lip, (x, y) => { if (y > cy) A.set(x, y, 'earth', 8); });
  for (let k = 0; k < 10; k++) { const a = 0.2 + k * 0.66, x = cx + cos(a) * 102, y = cy + sin(a) * 49; A.rock(x, y, 4 + hh(k, 2) * 2, 3, { seed: k, ramp: k % 3 ? 'stone' : 'bone', base: 4.4 }); }
  A.beam([20, 88], [60, 74], 6, { base: 4.8, seed: 6 }); A.beam([26, 94], [66, 80], 6, { base: 5.6, seed: 7 }); return A.frame();
}
function bodycart() {
  const W = 112, H = 70, A = new Art(W, H), g = 65; A.beam([70, 44], [108, g - 4], 4, { base: 5.4, seed: 2 }); for (let k = 0; k < 5; k++) wrapped(A, 14 + (k % 3) * 5 + (k > 2 ? 8 : 0), 32 - floor(k / 3) * 9 + (k % 3) * 2, 50 - k * 2, 0.02 + (hh(k, 1) - 0.5) * 0.2, k + 4, 3.8 + (k % 3) * 0.5);
  const b = pg([[8, 36], [76, 36], [74, 50], [12, 50]]); A.planks(b, { w: 5, base: 5, seed: 3, level: true }); A.rim(b); for (const x of [12, 34, 56, 74]) A.beam([x, 30], [x, 51], 3, { base: 4.4, seed: x });
  const o = oval(36, g - 14, 15, 15), i = oval(36, g - 14, 11.6, 11.6), ring = (x, y) => o(x, y) && !i(x, y); ring.bb = o.bb; for (let k = 0; k < 4; k++) { const a = k * PI / 4 + 0.2; A.beam([36 - cos(a) * 12, g - 14 - sin(a) * 12], [36 + cos(a) * 12, g - 14 + sin(a) * 12], 2.2, { base: 5.4 }); } A.rim(o); A.fill(ring, 'wood', 5, (x, y) => (x - 36 + y - g + 14) * 0.07); A.fill(oval(36, g - 14, 3, 3), 'iron', 4.4);
  A.beam([80, 46], [84, 8], 2.6, { base: 4.8 }); A.beam([83, 9], [92, 10], 2, { base: 5 }); A.part('bell', (B) => { B.turned(91, 11, 19, (y) => 1.6 + (y - 11) * 0.42, { ramp: 'gold', base: 5.4 }); B.dot(91, 20, 'ink0'); }); return A.frame();
}

// ============================================================ net yard ===
// Nets hung to dry between masts twice a man's height: cork along the head rope, stones along the foot.
function netline(v) {
  const W = 172, H = 124, A = new Art(W, H), g = 119, P = [10, 86, 162]; for (const x of P) { A.beam([x, g], [x + (hh(x, v) - 0.5) * 4, 10], 5, { ramp: 'wood', base: 4.8, seed: x + v }); A.beam([x - 6, 14], [x + 6, 13], 2.4, { base: 5 }); A.rock(x - 5, g, 5, 3.4, { seed: x, base: 4.6 }); A.rock(x + 5, g + 1, 5, 3.2, { seed: x + 2, base: 5 }); }
  for (let k = 0; k < 2; k++) { const x0 = P[k] + 4, x1 = P[k + 1] - 4, m = (x0 + x1) / 2, ramp = [['earth', 'sand'], ['sand', 'slate']][v][k], sag = (x) => 16 + (1 - ((x - m) / (m - x0)) ** 2) * (8 + v * 3 + k * 2), gone = v && k;
    A.part('cloth', (B) => { const foot = (x) => (gone ? 62 : 92) + sin(x * 0.17 + v + k) * 5 - abs(x - m) * 0.12 + (gone && x > m ? 16 : 0); for (let x = x0; x <= x1; x++) { const a = round(sag(x)), b = round(foot(x)); const fold = sin((x - x0) * 0.42 + v * 2 + k) , tear = !gone && v === 0 && k === 1 && x > m - 12 && x < m + 10;
        for (let y = a; y <= b; y++) { const xx = x + round(fold * 1.4), deep = fold < -0.45; if (tear && hypot((x - m) / 9, (y - 60) / 15) + nz(x * 0.3, y * 0.2, 4) * 0.7 < 1) continue; if ((xx + y) % 4 === 0 || ((xx - y) % 4 + 4) % 4 === 0 || deep) B.set(x, y, ramp, (deep ? 7 : 4.6) + (y - a) * 0.014 + (fold > 0.6 ? -1.2 : 0)); }
        B.set(x, a, 'sand', 3.6); B.set(x, a + 1, 'sand', 6); if ((x - x0) % 9 === 3) { B.fill(rect(x - 1, a - 1, x + 2, a + 2), 'wood', 3, (X, Y) => (X - x + Y - a) * 0.7); } if ((x - x0) % 12 === 6) B.rock(x, b + 1, 3, 2.4, { seed: x, base: 4 }); else B.set(x, b, 'sand', 6); } }, { line: false }); }
  A.beam([P[0], 12], [P[0] - 8, g - 2], 1.2, { ramp: 'sand', base: 5, rim: false }); A.beam([P[2], 12], [P[2] + 8, g - 2], 1.2, { ramp: 'sand', base: 6, rim: false }); return A.frame();
}
// ============================================================== wreck ===
// A ship driven ashore and picked clean: the keel, the ribs of one side standing, planks still on at the stern.
function ribs() {
  const W = 262, H = 142, A = new Art(W, H), g = 134; A.beam([10, g - 8], [250, g - 4], 9, { ramp: 'shroud', base: 5.6, seed: 1 });
  const hgt = (k) => [52, 66, 78, 86, 90, 88, 80, 68, 40, 58][k]; const rib = (k, s) => { const x = 26 + k * 22.5; let p = [x, g - 8]; const top = hgt(k) * (s < 0 ? 1 : 0.2 + hh(k, 7) * 0.22); for (let i = 1; i <= 8; i++) { const t = i / 8, q = [s < 0 ? x - sin(t * PI * 0.62) * (13 + k * 0.5) + t * 9 : x + 10 + sin(t * PI * 0.4) * 6, g - 6 - t * top]; A.beam(p, q, 5.4 - t * 1.8, { ramp: 'shroud', base: s < 0 ? 5 : 4, seed: k * 3 + s }); p = q; } };
  for (let k = 0; k < 10; k++) rib(k, -1);
  for (let j = 0; j < 5; j++) A.beam([8 + j, g - 18 - j * 10], [96 - j * 11 + hh(j, 2) * 14, g - 20 - j * 11], 9, { ramp: 'wood', base: 6 + (j % 2) * 0.5, seed: j + 5 }); for (let j = 0; j < 2; j++) A.beam([120 + j * 14, g - 24 - j * 12], [206 - j * 20, g - 26 - j * 12], 7, { ramp: 'wood', base: 6.4, seed: j + 15 });
  const st = pg([[4, g - 4], [2, g - 78], [12, g - 92], [20, g - 88], [18, g - 4]]); A.planks(st, { w: 5, base: 5.4, seed: 4, ramp: 'shroud' }); A.rim(st);
  for (let k = 1; k < 10; k += 1) rib(k, 1); A.beam([240, g - 4], [256, g - 70], 8, { ramp: 'shroud', base: 5, seed: 6 });
  A.part('strand', (B) => { for (let q = 0; q < 3; q++) { const x = 128 + q * 3; for (let y = g - 88; y < g - 52 + q * 6; y++) B.set(x + round(sin(y * 0.14 + q) * 1.4), y, 'sand', 5.4 + q * 0.5); } }, { line: false });
  A.moss(rect(4, g - 40, 256, g), { h: 30, seed: 9, amt: 0.5 }); for (let k = 0; k < 12; k++) A.rock(14 + k * 21, g - 1 + (k % 2) * 2, 7 + hh(k, 1) * 5, 4.4, { seed: k, base: 4.8 }); return A.frame();
}

const V = (n, f) => () => Array.from({ length: n }, (_, i) => f(i));
export default {
  moor: { tor: V(1, tor), hcairn: V(1, hcairn), spoil: V(2, spoil) },
  fen: { dam: V(1, dam), nave: V(1, nave) },
  ash: { rick: V(2, rick), plaguepit: V(1, plaguepit), bodycart: V(1, bodycart) },
  salt: { netline: V(2, netline), ribs: V(1, ribs) },
};
