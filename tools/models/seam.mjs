// Round 216: the Seams (sheet `seam`). `crack`: a tear in the floor somebody has sewn shut (0), pulling at its stitches (1),
// half open (2), open (3 to 6, the light in it moves), sewn again for good (7). `way`: the same in a wall, held open by threads
// tied to nails: shut (0), open on pale light (1 to 4), open on something deeper (5 to 8). `plinth`: whole, empty. `bind`: the
// threads over what stands on it. `needle`: the bone needle that sews the place shut. And who does the sewing (sheet
// `mon_guest`, `seamstress_*`): a pincushion for a head, a gown of patches, shears, a needle as long as she is tall.
import { Art, hash, noise, floor, round, abs, sin, cos, PI, min, max, clamp } from './build.mjs';
import { block } from './masonry.mjs';
import { chain, ell, poly, mat, pleats, C, arm, robe, stage, eyes, torso, sag } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';

// ---- the crack in the floor
const CW = 156, CH = 78, CX = 78, CY = 40, L = 66;
const mid = (x) => CY + (noise(x * 0.09, 2, 5) - 0.5) * 11 + (noise(x * 0.3, 7, 5) - 0.5) * 3;
const gape = (x, o, s) => { const u = abs(x - CX) / L; return u >= 1 ? -1 : (1 - u * u) ** 0.75 * (s < 0 ? 13 : 16) * o + (o > 0.05 ? (noise(x * 0.42, s * 3, 9) - 0.5) * 5 * min(1, o * 2) * (1 - u) : 0); };
const STITCH = [-56, -44, -33, -21, -9, 3, 15, 26, 38, 49], LAST = [9, 0, 6]; // the last three to hold
const line = (A, x0, y0, x1, y1, bow, fn) => { const n = max(abs(x1 - x0), abs(y1 - y0)) * 1.5 | 0; for (let i = 0; i <= n; i++) { const t = i / (n || 1); fn(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t + 4 * bow * t * (1 - t)), t); } };
const thread = (A, x0, y0, x1, y1, bow = 0, dark = 0) => { line(A, x0, y0, x1, y1, bow, (x, y) => A.set(x, y + 1, 'ink', 1)); line(A, x0, y0, x1, y1, bow, (x, y, t) => A.set(x, y, dark ? 'ink' : t < 0.16 || t > 0.86 ? 'blood' : 'bone', dark ? 3 + (x % 3) : t < 0.16 || t > 0.86 ? 3 : 1.5 + ((x + y) % 3))); };
const holeAt = (A, x, y) => { for (const [dx, dy] of [[-1, 0], [0, 0], [1, 0], [0, 1]]) A.set(x + dx, y + dy, 'ink', 1); A.set(x - 1, y - 1, 'stone', 1.6); A.set(x, y - 1, 'stone', 1.2); A.set(x + 1, y - 1, 'stone', 2.4); };
function crack(k) {
  const A = new Art(CW, CH), o = [0.03, 0.2, 0.62, 1, 1, 1, 1, 0.02][k], ph = k >= 3 && k < 7 ? k - 3 : 0, shut = k === 7;
  const T = (x) => mid(x) - gape(x, o, -1), B = (x) => mid(x) + gape(x, o, 1);
  // the lips: paving that has gone up in a welt along the tear
  for (let x = CX - L; x <= CX + L; x++) { const u = 1 - abs(x - CX) / L, w = 2 + 5 * u ** 0.5 + (noise(x * 0.25, 1, 3) - 0.5) * 3, t = round(T(x)), b = round(B(x));
    for (let j = 1; j <= w; j++) { const v = j / w, ck = hash(floor(x / 5 + j * 0.3), 4, 8) > 0.8 && j > 1; A.set(x, t - j, 'stone', (v < 0.35 ? 4.8 : v < 0.75 ? 2.6 : 3.8) + (ck ? 1.8 : 0) + (hash(x, j, 2) > 0.94 ? 1 : 0)); A.set(x, b + j, 'stone', (v < 0.3 ? 1.6 : v < 0.6 ? 3.4 : 5.4) + (ck ? 1.6 : 0) + (hash(x, j, 3) > 0.94 ? 1 : 0)); }
    if (o < 0.1) { A.set(x, t, 'ink', 0.6); A.set(x, t + 1, 'ink', shut ? 1 : 0.4); if (!shut && u > 0.1 && hash(x, 5) > 0.5) A.set(x, t + 1, 'violet', 4); continue; }
    // down inside: the cut edge of the floor, earth, nothing, then the light that is under everything
    for (let y = t; y <= b; y++) { const d = y - t, e = b - y, H = b - t, wob = noise(x * 0.12 + ph * 0.9, y * 0.2, 11 + ph) * 5; if (d < 3) A.set(x, y, 'stone', 5 + d * 0.9 + (x % 9 === 0 ? 1.5 : 0)); else if (d < 7 && d < H * 0.45) A.set(x, y, 'earth', 6 + (d - 3) * 0.6 + (hash(x, y, 4) > 0.85 ? -1 : 0)); else { const g = e + wob - 2; A.set(x, y, g < 3 ? 'violet' : g < 6.5 ? 'violet' : g < 11 ? 'violet' : 'ink', g < 3 ? 1.6 : g < 6.5 ? 3.4 : g < 11 ? 5.8 : g < 15 ? 2.4 : 0.8); } } }
  // short cracks running out into the paving
  for (const [x, s, l] of [[-50, -1, 9], [-18, -1, 12], [21, -1, 10], [44, 1, 9], [6, 1, 11], [-34, 1, 10], [60, -1, 7]]) { let X = CX + x, Y = (s < 0 ? T(X) - 4 : B(X) + 4); for (let i = 0; i < l * (0.5 + o / 2); i++) { A.set(X, Y, 'ink', 1); A.set(X + 1, Y + (s > 0 ? 0 : 1), 'stone', 5.6); X += hash(i, x, 2) > 0.45 ? Math.sign(x || 1) : 0; Y += s; } }
  // the stitches: taut while it holds, broken ends hanging in it once it has not
  STITCH.forEach((d, i) => { const x = CX + d, xb = x + (i % 2 ? 6 : -5), y0 = round(T(x)) - 6, y1 = round(B(xb)) + 6, held = o < 0.3 || (o < 0.8 ? i % 2 === 0 : LAST.includes(i)); holeAt(A, x, y0); holeAt(A, xb, y1);
    if (held) { thread(A, x, y0, xb, y1, 0, shut); if (o < 0.1) { holeAt(A, xb, y0); holeAt(A, x, y1); thread(A, xb, y0, x, y1, 0, shut); } }
    else { const s = sin(ph * PI / 2 + i) * 1.6, l = 9 + hash(i, 3) * 9; line(A, x, y0, x + s, y0 + 5 + l, 0, (a, b, t) => A.set(a + round(sin(t * 5 + i + ph * 0.8) * t * 1.8), b, t > 0.8 ? 'blood' : 'bone', t > 0.8 ? 3 : 2 + t * 2)); line(A, xb, y1, xb + (i % 2 ? 7 : -7), y1 + 3 + (i % 3), 2, (a, b, t) => A.set(a, b, t > 0.7 ? 'blood' : 'bone', 2.4 + t * 2)); } });
  return A.frame({ line: false });
}

// ---- the way out: the same tear, upright, held open
const WW = 92, WH = 116, WX = 46, WG = 110;
function way(k) {
  const A = new Art(WW, WH), deep = k > 4, ph = (k - 1) % 4, o = k ? 1 : 0.06, top = 10, c = (y) => WX + (noise(y * 0.07, 3, 21) - 0.5) * 7, hw = (y, s) => { const u = (y - top) / (WG - top); return (sin(PI * clamp(u, 0, 1) ** 0.72) ** 0.8 * 17 + (u > 0.8 ? (u - 0.8) * 52 : 0)) * o + (noise(y * 0.35, s * 5, 22) - 0.5) * 3 * o; };
  for (let y = top; y <= WG; y++) { const x0 = round(c(y) - hw(y, -1)), x1 = round(c(y) + hw(y, 1)), u = (y - top) / (WG - top), w = 3 + 6 * sin(PI * clamp(u * 0.9 + 0.08, 0, 1)) + (noise(y * 0.2, 9, 5) - 0.5) * 2;
    for (let x = x0; x <= x1; x++) { const e = min(x - x0, x1 - x), wob = noise(x * 0.2, y * 0.09 - ph * 0.7, 31) * 5, g = e * 1.1 + wob - 3 + u * 2; if (!k) A.set(x, y, 'ink', 0.6); else if (deep) A.set(x, y, g < 1.5 ? 'ink' : g < 10 ? 'violet' : 'crimson', g < 1.5 ? 1 : g < 4 ? 6.6 : g < 7 ? 5 : g < 10 ? 3.6 : 5.6); else A.set(x, y, g < 1 ? 'violet' : g < 11 ? 'holy' : 'holy', g < 1 ? 5.4 : g < 4 ? 6.6 : g < 7 ? 5 : g < 11 ? 3.6 : g < 15 ? 2.4 : 1.4); }
    // the lips fold back like cloth, wet along the edge
    for (let j = 1; j <= w; j++) { const v = j / w, fold = noise(y * 0.12, j * 0.5, 7) * 2 - 1; A.set(x0 - j, y, j === 1 ? 'blood' : 'stone', j === 1 ? 5.4 : (v < 0.45 ? 2.4 : v < 0.8 ? 4 : 5.6) + fold); A.set(x1 + j, y, j === 1 ? 'blood' : 'stone', j === 1 ? 6.4 : (v < 0.4 ? 4 : v < 0.75 ? 5 : 6.6) + fold); } }
  // threads: across it while it is shut; out to nails in the wall once it is open
  for (let i = 0; i < 7; i++) { const y = 20 + i * 12, xl = round(c(y) - hw(y, -1)) - 5, xr = round(c(y + 3) + hw(y + 3, 1)) + 5;
    if (!k) { thread(A, xl, y, xr, y + 4); thread(A, xl, y + 5, xr, y - 1); continue; }
    for (const [x, Y, s] of [[xl, y, -1], [xr, y + 3, 1]]) { const nx = clamp(x + s * (12 + (i % 3) * 2), 3, WW - 4), ny = Y - 6 + (i % 2) * 3 + round(sin(ph * PI / 2 + i) * 0.6); if (y > 92) continue; holeAt(A, x, Y); thread(A, x, Y, nx, ny); for (const [a, b, q] of [[-1, 0, 2], [0, 0, 1], [1, 0, 4], [-1, 1, 5], [0, 1, 6], [1, 1, 7], [0, 2, 7]]) A.set(nx + a, ny + b, 'iron', q); } }
  return A.frame({ line: false });
}

// ---- plinth, threads, needle
function plinth(k) {
  const A = new Art(52, 46), g = 42; block(A, 4, 47, g - 12, 7, 5, { base: 5, seed: 3, j: 13 }); block(A, 9, 42, g - 29, 9, 13, { base: 4.4, seed: 8, j: 17 });
  for (let x = 13; x < 39; x += 1) { const y = g - 12 + round(sin(x * 0.8)); A.set(x, y, 'bone', 3 + (x % 3)); if (x % 6 === 0) { A.set(x, y - 2, 'ink', 1); A.set(x + 1, y + 2, 'ink', 1); A.set(x, y - 1, 'bone', 3); } } // a line of stitches round the block, as if it had been cut open once
  if (k) for (const [x, l, s] of [[13, 9, -1], [20, 6, 1], [31, 8, -1], [38, 10, 1]]) line(A, x, g - 24, x + s * 3, g - 24 + l, 0, (a, b, t) => A.set(a + round(sin(t * 5) * 1.3), b, t > 0.75 ? 'blood' : 'bone', 3));
  else for (const x of [12, 39]) holeAt(A, x, g - 23);
  return A.frame({ line: false });
}
// Over a thing on the plinth: threads from its corners, over and round, to a knot.
function bind(k) { const A = new Art(52, 60), s = k; for (const [a, b, c, d] of [[8, 54, 36, 10], [44, 54, 16, 9], [8, 40, 44, 26], [44, 41, 8, 25], [13, 56, 26, 5], [39, 56, 26, 5]]) thread(A, a, b, c, d, s ? 1 : 0); for (const [x, y] of [[25, 6], [26, 5], [27, 6], [26, 7], [24, 5], [28, 5], [26, 4]]) A.set(x, y, 'blood', 3); return A.frame({ line: false }); }
function needle() {
  const A = new Art(24, 132), g = 128, cx = (y) => 12 + sin((y - 6) / 122 * PI) * 3.4 - 1.6, r = (y) => (y < 26 ? 3.3 - abs(y - 15) * 0.1 : 2.4 * (1 - (y - 26) / 104) ** 0.7 + 0.3);
  A.turned(12, 6, g, (y) => r(y), { ramp: 'bone', base: 4 }); const B = new Art(24, 132); for (let y = 0; y < 132; y++) for (let x = 0; x < 24; x++) { const s = round(cx(y) - 12), q = y * 24 + x - s; if (x - s >= 0 && x - s < 24 && A.r[q] != null) { B.set(x, y, A.r[q], A.s[q] + (noise(y * 0.13, 3, 4) > 0.72 ? 1.4 : 0)); } }
  for (let y = 10; y < 20; y++) for (let x = -1; x < 1; x++) B.set(round(cx(y)) + x, y, 'ink', 0.6); for (let y = 96; y < g; y++) if (hash(y, 3) > 0.3) B.set(round(cx(y)) + (hash(y, 4) > 0.5 ? 0 : -1), y, 'blood', 3 + hash(y, 6) * 2); return B.frame();
}

// ---- the Seamstress
const W = 224, H = 184, GY = 170, SX = 96, start = stage(W, H, GY, SX), VOID = mat('ink', 1, 1, 0, 0, 0);
const PATCH = [mat('sand', 2, 3, 5, 6, 7), mat('crimson', 4, 5, 6, 7, 8), mat('cloth', 3, 4, 5, 6, 7), mat('shroud', 1, 2, 3, 4, 6), mat('skin', 3, 4, 5, 6, 7), mat('slate', 4, 5, 6, 7, 8)], GOWN = mat('shroud', 1, 2, 4, 5, 7), GOWND = mat('shroud', 3, 4, 5, 6, 8), SKIN = mat('cloth', 2, 3, 4, 5, 6), SKIND = mat('cloth', 4, 4, 5, 6, 7), CUSH = mat('crimson', 2, 3, 4, 5, 7);
const sew = (F, a, b, n) => { for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, u = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2 + 0.5; F.line([[x - cos(u) * 2, y - sin(u) * 2], [x + cos(u) * 2, y + sin(u) * 2]], i % 3 ? 'bone2' : 'bone3'); } };
function seamstress(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 4, 1, 5, 56, 34), sw = PV(w, k, 3, -9, s * 3), B = bx + (PV(w, k, -2, 9, 4)), S = sh + (PV(w, k, 1, 7, 1));
  // the far arm and the shears
  { const h = PV(w, k, [B + 24, S - 13], [B + 35, S + 26], [B + 22, S + 30 + s]), a = PV(w, k, -1.1, 0.3, 1.15), op = PV(w, k, 0.42, 0.12, 0.12), P = (u, z, q) => { const b = a + q * op; return [h[0] + cos(b) * u - sin(b) * z, h[1] + sin(b) * u + cos(b) * z]; };
    for (const q of [1, -1]) { F.piece(ell(P(-9, q * 5, q), 4.6, 3.4, a), C.ironD); F.piece(ell(P(-9, q * 5, q), 2.4, 1.6, a), VOID, { cast: 0 }); F.piece(poly([P(-5, q * 2, q), P(2, -q * 1.4, q), P(32, q * 0.4, q), P(24, q * 3.4, q), P(3, q * 3.2, q)]), q > 0 ? C.steel : C.iron); }
    F.piece(ell(h, 1.6, 1.6), C.goldD); arm(F, [B + 7, S + 6], P(-8, 0, 0), { sleeve: GOWND, fore: SKIND, r: [4, 3, 1.7], len: [21, 21], shift: 1, side: 1, hand: SKIND, kind: 'claw', hk: 1.6, bell: 6 }); }
  // the gown: patches of everything she has had to do with, sewn one over the other
  robe(F, cx - 1, hip - 6, gy, 9, 25, GOWND, { sway: -sw * 1.2, n: 8, belly: 0.25, jag: 4 }); const R = robe(F, cx, hip - 10, gy - 3, 10, 22, GOWN, { sway: -sw, n: 7, belly: 0.3, jag: 5, tex: pleats(cx, hip - 10, gy - 3, 10, 22, 6) });
  const at = (u, v) => [cx + u * (10 + 11 * v) - sw * v, hip - 8 + (gy - hip + 2) * v];
  for (const [u0, u1, v0, v1, i] of [[-0.9, -0.1, 0.62, 0.95, 0], [-0.2, 0.62, 0.7, 1, 1], [0.32, 0.95, 0.4, 0.72, 2], [-0.95, -0.35, 0.28, 0.6, 4], [-0.35, 0.38, 0.32, 0.68, 5], [0.05, 0.85, 0.08, 0.36, 3]]) { const q = [at(u0, v0 + 0.03), at(u1, v0), at(u1 + 0.04, v1 - 0.04), at(u0 - 0.03, v1)]; F.piece(poly(q), PATCH[i], { on: R, bev: 1.5, cast: 0 }); sew(F, q[0], q[1], 5); sew(F, q[1], q[2], 5); sew(F, q[3], q[0], 5); }
  torso(F, B, S, cx, hip - 5, 11, 9, GOWN, { bev: 5 }); F.piece(poly([[B - 3, S + 3], [B + 8, S + 5], [cx + 7, hip - 14], [cx - 3, hip - 12]]), PATCH[2], { bev: 2, cast: 0 }); sew(F, [B - 3, S + 3], [cx - 3, hip - 12], 5); sew(F, [B + 8, S + 5], [cx + 7, hip - 14], 4);
  // the belt: spools, and a tape that trails behind her
  F.piece(chain([[cx - 11, hip - 7, 1.7], [cx, hip - 5, 2], [cx + 11, hip - 7, 1.7]]), C.leatherD); for (const [x, M] of [[-8, C.crimson], [-1, C.creamD], [6, C.inkD]]) { F.piece(poly([[cx + x - 3, hip - 4], [cx + x + 3, hip - 4], [cx + x + 3, hip + 4], [cx + x - 3, hip + 4]]), M, { bev: 1 }); F.piece(ell([cx + x, hip - 4.4], 3.8, 1.3), C.wood); F.piece(ell([cx + x, hip + 4.6], 3.8, 1.3), C.woodD); }
  { const q = [[B + 9, S + 1], [B + 3, S - 4], [B - 9, S], [B - 14, S + 22 + s], [cx - 21 - sw, hip + 13], [cx - 25 - sw * 1.6, gy - 16 + s]]; F.piece(chain(q.map(([x, y]) => [x, y, 1.6])), mat('gold', 2, 3, 4, 5, 6), { cast: 0 }); }
  // the head: a pincushion, split down one seam; nothing in it but the light
  const hx = B + 5 + (PV(w, k, 1, 7, 0)), hy = S - 15 + (PV(w, k, -2, 3, 0)); F.piece(chain([[B + 1, S - 1, 3.6], [hx - 1, hy + 9, 3]]), SKIND);
  const pin = (a, l, c) => { const x = hx + cos(a) * 10.5, y = hy + sin(a) * 9.5; F.piece(chain([[x, y, 0.55], [x + cos(a) * l, y + sin(a) * l, 0.55]]), C.steel, { cast: 0 }); F.piece(ell([x + cos(a) * (l + 1), y + sin(a) * (l + 1)], 1.9, 1.9), c, { cast: 0 }); };
  [[-2.75, 9, C.gold], [-2.35, 13, C.cream], [-1.95, 8, C.teal], [-1.55, 14, C.crimson], [-1.1, 9, C.gold], [-0.7, 12, C.cream], [2.9, 7, C.crimson]].forEach((q) => pin(...q));
  const hd = F.piece(ell([hx, hy], 12, 11), CUSH, { bev: 6 }); for (const d of [-7, -2.4]) F.fold([[hx + d * 0.5, hy - 10.5], [hx + d * 1.3, hy], [hx + d * 0.6, hy + 10]], 2, hd); F.fold([[hx + 9, hy - 7], [hx + 11, hy], [hx + 8.4, hy + 7]], 2, hd);
  const v = F.piece(poly([[hx + 4, hy - 9], [hx + (PV(w, k, 7.4, 9, 7.4)), hy - 3], [hx + (PV(w, k, 7.6, 9.4, 7.6)), hy + 3], [hx + 4.4, hy + 9.4], [hx + (PV(w, k, 1.6, 0, 1.6)), hy + 3], [hx + (PV(w, k, 1.6, 0, 1.6)), hy - 3]], { smooth: 3 }), VOID, { cast: 0 }); eyes(F, hx + 4.6, hy, { shape: 'seam', eye: 'violet0', glow: 'violet1', faint: 'violet3', on: v, flare: k });
  for (const [x, y] of [[hx + 1.4, hy - 6], [hx + 0.6, hy + 6.4]]) F.line([[x, y], [x + 7, y + (y < hy ? 0.8 : -0.8)]], 'bone2');
  // the needle and its thread, in the near hand
  { const h = PV(w, k, [B - 17, S - 1], [B + 30, S + 13], [B + 8, S + 30 - s]), a = PV(w, k, 0.06, 0.14, 1.28), P = (u, z = 0) => [h[0] + cos(a) * u - sin(a) * z, h[1] + sin(a) * u + cos(a) * z]; const l0 = PV(w, k, -22, -26, -26), l1 = PV(w, k, 48, 62, 48);
    F.piece(chain([[...P(l0), 2.5], [...P(-12), 2.2], [...P(l1 * 0.6), 1.7], [...P(l1), 0.5]]), C.bone); F.line([P(l0 + 2), P(l0 + 8)], 'ink0'); F.line([P(l1 - 12), P(l1)], 'blood2'); F.line(sag(P(l0 + 4), [cx - 9, hip - 1], PV(w, k, 8, 5, 5), 9), 'crimson1');
    arm(F, [B - 8, S + 6], h, { sleeve: GOWN, fore: SKIN, r: [4.8, 3.6, 1.9], len: PV(w, k, [19, 19], [22, 22], [19, 19]), side: PV(w, k, -1, 1, 1), hand: SKIN, kind: 'fist', hk: 1.8, bell: 7 }); }
  return F.frame(cx, gy);
}
// Round 272: the spools she sews herself in with: a bone reel wound with red, a needle stuck through it, pulling tight (t 0 to 7), struck (h 1 to 4), running out (d 1 to 3).
function spool(t, h = 0, d = 0) {
  const A = new Art(44, 62), g = 56, cx = 21 + (h ? [0, 2, -2, 1, 0][h] : 0), top = g - 34 + d * 4, k = 1 - d * 0.3, w = 9.5 * k + 1.5, sway = Math.sin(t / 8 * PI * 2);
  A.turned(cx, g - 6, g, (y) => 11 - (g - y > 4 ? 1.4 : 0), { ramp: 'bone', base: 4.4 });
  for (let y = top + 5; y < g - 5; y++) { const v = (y - top - 5) / (g - 10 - top), R = w + sin(v * PI) * 2.6 * k; for (let x = -Math.ceil(R); x <= R; x++) { const u = x / R; if (abs(u) > 1) continue; const band = (y * 2 + x + Math.floor(t * 0.75)) % 6; A.set(round(cx + x), y, 'blood', 2.6 + (u + 1) * 1.7 + (band === 0 ? 1.6 : band === 1 ? -0.9 : 0) + (v > 0.86 ? 1 : 0)); } }
  A.turned(cx, top, top + 6, (y) => 10 - (y - top > 3 ? 1.4 : 0), { ramp: 'bone', base: 3.6 }); for (let x = -3; x <= 3; x++) A.set(cx + x, top + 1, 'ink', abs(x) < 3 ? 0.8 : 1.6);
  if (d < 2) line(A, cx - 17, top + 9, cx + 17, top + 22, 0, (x, y, q) => { if (q < 0.24 || q > 0.72) { A.set(x, y, 'iron', 2 + q * 3); A.set(x, y + 1, 'iron', 5.5); } });
  if (d === 0) line(A, cx + 2, top, cx + 3 + sway * 2, 2, sway * 1.2, (x, y, q) => { A.set(x, y, 'blood', 3 + (y % 4 === 0 ? 1.5 : 0)); }); else for (const s of [-1, 1]) line(A, cx + s * 6, g - 4, cx + s * (12 + d * 2), g - 1 + (s > 0 ? 1 : 0), 0.5, (x, y) => A.set(x, y, 'blood', 4));
  return A.frame();
}
const r = reactions(() => seamstress(0), 0.8), K = (n, f, x, y) => () => Array.from({ length: n }, (_, i) => Object.assign(f(i), { ax: x, ay: y }));
export default {
  seam: { crack: K(8, crack, CX, CY), way: K(9, way, WX, WG), plinth: K(2, plinth, 26, 41), bind: K(2, bind, 26, 55), needle: K(1, needle, 12, 128) },
  mon_guest: { seamstress_walk: () => HALF.map((t) => seamstress(t)), seamstress_attack: () => blow(seamstress), seamstress_hit: r.hit, seamstress_die: r.die,
    spool_walk: K(8, (i) => spool(i), 21, 57), spool_hit: K(4, (i) => spool(i, i + 1), 21, 57), spool_die: K(3, (i) => spool(i, 0, i + 1), 21, 57) },
};
