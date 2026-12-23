// Round 196: what rare and elite packs come out of (ARRIVE in index.html): an upright coffin, shut with chain, that is
// broken open from inside (5 frames: shut, ajar, lid leaning, lid falling, open with the lid on the floor), and the pit
// left in the floor by a body that dug its way up (`hole`, flat, anchored in its middle, two of them).
import { Fig, chain, ell, poly, rect, mat, bands, C, links, sag, sin, cos, PI } from './kit.mjs';

const hh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const LID = mat('wood', 3, 4, 6, 7, 8), CASE = mat('wood', 5, 6, 7, 8), IN = mat('shroud', 6, 7, 8, 8), CLOTH = mat('crimson', 5, 6, 7, 8), VOID = C.inkD, FL = { flat: true, cast: 0, line: false };
const W = 60, H = 104, G = 78; // the lid falls past the coffin's foot, so the foot line (ay) is above the frame's edge
// The coffin's six-sided outline round (cx), `k` narrows it.
const box = (cx, top, bot, k = 0) => [[cx - 9 + k * 0.6, top + k], [cx + 9 - k * 0.6, top + k], [cx + 16 - k, top + 17], [cx + 10 - k, bot - k], [cx - 10 + k, bot - k], [cx - 16 + k, top + 17]];
const lidFace = (F, P, o = {}) => { const m = (q) => q.map(([x, y]) => P(x, y)); F.piece(poly(m(box(0, 0, 64, 1))), LID, { tex: bands(7, 0.35), bev: 2, ...o }); F.piece(poly(m(box(0, 0, 64, 5))), LID, { shift: 1, cast: 0, tex: bands(7, 0.35) });
  F.piece(poly(m([[-1.6, 12], [1.6, 12], [1.6, 44], [-1.6, 44]])), C.bronze, { cast: 0 }); F.piece(poly(m([[-6, 20], [6, 20], [6, 23.4], [-6, 23.4]])), C.bronze, { cast: 0 }); for (const [x, y] of [[-8, 5], [8, 5], [-12.4, 17], [12.4, 17], [-8, 59], [8, 59]]) F.piece(ell(P(x, y), 1.1), C.iron, { cast: 0 }); };
const chainOn = (F, a, b, d) => links(F, sag(a, b, d * 0.25, 10), C.iron, 1.7);
function coffin(i) {
  const F = new Fig(W, H); F.light = false; const cx = 30, top = 12, bot = G - 1;
  F.piece(poly([[cx - 15, G + 1], [cx - 12, G - 5], [cx + 12, G - 5], [cx + 15, G + 1]]), C.stoneD, { bev: 2 }); // the block it stands on
  F.piece(poly(box(cx, top, bot - 2)), CASE, { bev: 2 });
  if (i) { F.piece(poly(box(cx, top, bot - 2, 3)), IN, { cast: 1 }); F.piece(poly(box(cx, top, bot - 2, 5)), VOID, { flat: true, cast: 0 });
    for (const [x, l, r] of [[cx - 8, 20, 1.4], [cx - 3, 12, 1], [cx + 6, 25, 1.5]]) F.piece(chain([[x, top + 6, r], [x + 1, top + 6 + l * 0.6, r], [x - 0.6, top + 6 + l, 0.5]]), CLOTH, { cast: 0 }); // torn lining
    for (const [x, y, l] of [[cx - 5, 40, 9], [cx - 1, 38, 12], [cx + 3, 41, 8]]) F.line([[x, y], [x + 1.4, y + l]], 'wood6'); } // scratches in the back board
  if (i === 0) { lidFace(F, (x, y) => [cx + x, top + y]); chainOn(F, [cx - 16, 30], [cx + 15, 36], 3); chainOn(F, [cx - 13, 54], [cx + 13, 50], 3); F.piece(rect(cx - 3, 36, 7, 7), C.bronze, { bev: 2 }); F.piece(rect(cx, 39, 1, 2), VOID, { flat: true, cast: 0 }); }
  if (i === 1) { const a = 0.1; lidFace(F, (x, y) => [cx + 4 + x * cos(a) - (y - 64) * -sin(a) * 0.6, top + 1 + y + x * sin(a)]); chainOn(F, [cx - 15, 31], [cx - 9, 47], 1); chainOn(F, [cx + 15, 37], [cx + 17, 54], 0); }
  if (i === 2) lidFace(F, (x, y) => [cx + 1 + x * 1.06, top + 8 + (y - 64) * 0.86 + 64]);
  if (i === 3) lidFace(F, (x, y) => [cx + 1 + x * 1.14, G + 6 + (y - 64) * 0.42 + 2]);
  if (i === 4) { lidFace(F, (x, y) => [cx + 2 + x * 1.12 + (y - 32) * 0.06, G + 13 + (y - 32) * 0.22]); chainOn(F, [cx - 25, G + 3], [cx - 16, G + 9], 1); chainOn(F, [cx + 19, G], [cx + 26, G + 5], 1); }
  return F.frame(cx, G);
}
const D = mat('ink', 1, 1, 1, 0), EARTH = mat('earth', 6, 7, 7, 8), SLAB = mat('stone', 4, 5, 6, 7), SLABD = mat('stone', 5, 6, 7, 8);
function hole(v) {
  const F = new Fig(76, 48); F.light = false; const cx = 38, cy = 24, ring = (rx, ry, q, s) => { const p = []; for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, r = q + hh(k, s + v * 9) * (1 - q); p.push([cx + cos(a) * rx * r, cy + sin(a) * ry * r]); } return poly(p); };
  for (let k = 0; k < 9; k++) { let a = k / 9 * PI * 2 + hh(k, 3 + v) * 0.5, x = cx + cos(a) * 20, y = cy + sin(a) * 11; const p = [[x, y, 0.8]]; for (let s = 0; s < 3; s++) { a += (hh(k * 7 + s, v) - 0.5) * 0.9; x += cos(a) * 6; y += sin(a) * 3.6; p.push([x, y, 0.6 - s * 0.12]); } F.piece(chain(p), D, FL); } // cracks run out of it
  F.piece(ring(26, 14, 0.8, 1), EARTH, FL); F.piece(ring(21, 10.6, 0.82, 2), D, FL);
  for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2 + hh(k, 5 + v) * 0.4, r = 1 + hh(k, 6 + v) * 0.22, x = cx + cos(a) * 24 * r, y = cy + sin(a) * 13 * r, w = 3.4 + hh(k, 7 + v) * 3.4, h = 2.2 + hh(k, 8 + v) * 1.8, t = (hh(k, 9 + v) - 0.5) * 1.2, P = (u, q) => [x + cos(t) * u - sin(t) * q, y + sin(t) * u * 0.7 + cos(t) * q]; F.piece(poly([P(-w, -h * 0.5), P(w * 0.2, -h), P(w, -h * 0.2), P(w * 0.7, h), P(-w * 0.6, h * 0.8)]), k % 3 ? SLAB : SLABD, { bev: 1.4 }); }
  return F.frame(cx, cy);
}
// Round 197: out in the open a pack comes out of the place itself. Four frames each: still, stirring, bursting, left open.
const TH = mat('sand', 1, 2, 4, 5, 7), THD = mat('sand', 3, 4, 5, 7, 8), REED = mat('grass', 1, 3, 4, 6, 7), REEDD = mat('pine', 3, 4, 5, 6, 7), CAT = mat('wood', 2, 3, 5, 6, 7), HULL = mat('wood', 2, 4, 5, 6, 8), HULLD = mat('wood', 5, 6, 7, 8), WET = mat('slate', 3, 5, 6, 7, 8), STN = mat('stone', 1, 3, 4, 6, 7), STND = mat('stone', 4, 5, 6, 7, 8), PIT = mat('ink', 1, 1, 1, 0);
// A bed of reeds: stems parted from the middle as something stands up in it.
function reeds(i) {
  const F = new Fig(84, 70), cx = 42, G0 = 62; F.light = false; const n = 46, open = [0, 0.12, 0.7, 0.9][i];
  F.piece(ell([cx, G0 - 1], 30, 6.6), mat('earth', 6, 7, 7, 8), FL); if (i > 1) F.piece(ell([cx, G0 - 2], 15, 5), PIT, FL);
  const st = []; for (let k = 0; k < n; k++) { const x = (hh(k, 1) - 0.5) * 60, row = hh(k, 2); st.push({ x, row, k, h: 30 + hh(k, 3) * 22 - Math.abs(x) * 0.34 }); } st.sort((a, b) => a.row - b.row);
  for (const { x, row, k, h } of st) { const side = x < 0 ? -1 : 1, near = Math.max(0, 1 - Math.abs(x) / 26), b = open * near, lean = side * (3 + hh(k, 4) * 4) * 0.5 + side * b * 34 + (i === 1 ? (k % 2 ? 3 : -2) : 0), hh2 = h * (1 - b * 0.55), x0 = cx + x + side * b * 7, y0 = G0 - 5 + row * 7, snap = i > 1 && near > 0.5 && k % 3 === 0;
    const M = row < 0.45 ? REEDD : REED, top = [x0 + lean, y0 - hh2]; if (snap) { F.piece(chain([[x0, y0, 1], [x0 + side * 2, y0 - 9, 0.9]]), M, { cast: 0 }); F.piece(chain([[x0 + side * 2, y0 - 9, 0.8], [x0 + side * 16, y0 - 4, 0.6]]), M, { cast: 0 }); continue; }
    F.piece(chain([[x0, y0, 1], [x0 + lean * 0.35, y0 - hh2 * 0.55, 0.9], [...top, 0.6]]), M, { cast: 0 }); if (k % 4 === 0) F.piece(chain([[top[0] - lean * 0.06, top[1] + 1, 1.5], [top[0] + lean * 0.05, top[1] - 6, 1.4]]), CAT, { cast: 0 }); else if (k % 3 === 0) F.piece(chain([[x0 + lean * 0.4, y0 - hh2 * 0.6, 0.9], [x0 + lean * 0.4 + side * 9, y0 - hh2 * 0.6 - 3, 0.7], [x0 + lean * 0.4 + side * 13, y0 - hh2 * 0.6 + 3, 0.4]]), M, { cast: 0 }); }
  return F.frame(cx, G0);
}
// A burnt haystack with a stake through it; whatever is in it tears the front out.
function hay(i) {
  const F = new Fig(84, 74), cx = 42, G0 = 64; F.light = false; const straw = (x, y) => { const v = Math.floor(x * 0.5 + hh(Math.floor(x), 3) * 5 + y * 0.16); return hh(Math.floor(x), Math.floor(y / 5) + i) < 0.24 ? 1 : v % 7 === 0 ? -1 : 0; };
  const tuft = (x, y, a, l, M = TH) => F.piece(poly([[x - 1.6, y], [x + cos(a) * l, y + sin(a) * l], [x + 1.6, y + 0.6]]), M, { cast: 0 }), bulge = i === 1 ? 4 : 0;
  if (i < 2) { F.piece(chain([[cx + 1, G0 - 40, 1.6], [cx + 4, G0 - 60, 1.3]]), C.woodD);
    F.piece(poly([[cx - 29, G0], [cx - 28 - bulge * 0.4, G0 - 16], [cx - 17, G0 - 38], [cx - 2, G0 - 49 - bulge * 0.5], [cx + 14, G0 - 40], [cx + 26 + bulge, G0 - 18], [cx + 29, G0]], { smooth: true }), TH, { bev: 9, tex: straw }); F.piece(poly([[cx - 16, G0 - 37], [cx - 2, G0 - 49], [cx + 13, G0 - 40], [cx + 8, G0 - 33], [cx - 3, G0 - 38], [cx - 10, G0 - 31]], { smooth: true }), mat('shroud', 3, 4, 5, 6, 7), { bev: 3, tex: straw });
    F.piece(chain([[cx - 24, G0 - 24, 1], [cx, G0 - 19 + bulge, 1], [cx + 23, G0 - 25, 1]]), C.rope, { cast: 0 }); if (i) { F.piece(poly([[cx - 5, G0 - 3], [cx - 6, G0 - 9], [cx - 2, G0 - 14], [cx - 5, G0 - 21], [cx + 1, G0 - 30], [cx + 1, G0 - 22], [cx + 5, G0 - 17], [cx + 3, G0 - 11], [cx + 7, G0 - 4]]), PIT, { flat: true, cast: 0 }); }
    for (let k = 0; k < 14; k++) tuft(cx - 27 + k * 4.2, G0 - 1 + (k % 2), -PI / 2 + (hh(k, 5) - 0.5) * 1.6, 4 + hh(k, 6) * 4, k % 3 ? TH : THD); }
  else { const h = i === 2 ? 30 : 15; F.piece(chain([[cx + 13, G0 - 6, 1.6], [cx + (i === 2 ? 19 : 27), G0 - (i === 2 ? 46 : 22), 1.3]]), C.woodD); for (const s of [-1, 1]) F.piece(poly([[cx + s * 33, G0 + 1], [cx + s * 31, G0 - h * 0.6], [cx + s * 21, G0 - h], [cx + s * 13, G0 - h * 0.7], [cx + s * 10, G0 + 1]], { smooth: true }), TH, { bev: 6, tex: straw }); F.piece(ell([cx, G0 - 1], 13, 4.6), PIT, FL); for (let k = 0; k < 26; k++) { const a = hh(k, 8) * PI * 2, r = 0.7 + hh(k, 9) * 0.55; tuft(cx + cos(a) * 28 * r, G0 + 2 + sin(a) * 6 * r, a + 0.5, 4 + hh(k, 7) * 5, k % 3 ? TH : THD); } if (i === 2) for (let k = 0; k < 12; k++) tuft(cx + (hh(k, 11) - 0.5) * 60, G0 - 30 - hh(k, 12) * 26, hh(k, 13) * 6, 6); }
  return F.frame(cx, G0);
}
// A small boat turned over on the shingle, its boards broken upward from beneath.
function wreck(i) {
  const F = new Fig(96, 68), cx = 48, G0 = 52; F.light = false; const up = i === 1 ? 3 : 0;
  if (i > 1) F.piece(ell([cx + 2, G0 - 3], 17, 6), PIT, FL);
  const hull = (x0, x1, top, sf = 0) => { const id = F.piece(poly([[x0, G0 - up], [x0 + 2, G0 - 9 - up], [x0 + (x1 - x0) * 0.22, G0 - top - up], [x0 + (x1 - x0) * 0.8, G0 - top + 1 - up], [x1 - 2, G0 - 8 - up], [x1, G0 - up]], { smooth: true }), HULL, { shift: sf, bev: 5, tex: bands(5, 0.02, 1) }); for (let y = 5; y < top; y += 5) F.line([[x0 + 3, G0 - y - up], [x1 - 3, G0 - y - up]], 'wood8', id); return id; };
  if (i < 2) { hull(cx - 41, cx + 41, 25); F.piece(chain([[cx - 36, G0 - 13 - up, 1.8], [cx - 20, G0 - 25 - up, 2], [cx + 20, G0 - 25 - up, 2], [cx + 38, G0 - 12 - up, 1.8]]), HULLD); F.piece(poly([[cx - 7, G0 - 15], [cx + 1, G0 - 18], [cx + 8, G0 - 14], [cx + 5, G0 - 7], [cx - 5, G0 - 8]].map(([x, y]) => [x, y - up])), PIT, { cast: 0, flat: true }); for (const [x, y] of [[-28, 8], [-27, 14], [18, 9], [26, 14], [27, 7]]) F.dot(cx + x, G0 - y - up, 'iron4'); if (i) F.piece(poly([[cx - 40, G0 + 1], [cx - 38, G0 - 4], [cx + 38, G0 - 4], [cx + 40, G0 + 1]]), PIT, { flat: true, cast: 0 }); }
  else { hull(cx - 43, cx - 13, 22); hull(cx + 17, cx + 42, 20); for (const [x, a, l] of [[-16, -2.1, 20], [-11, -1.8, i === 2 ? 26 : 12], [16, -1.1, 21], [21, -0.9, 16], [11, -1.4, i === 2 ? 24 : 9]]) { const p = [cx + x, G0 - 4], q = [p[0] + cos(a) * l, p[1] + sin(a) * l]; F.piece(poly([[p[0] - 2, p[1]], [q[0] - 1.6, q[1] + 2], [q[0] + 0.4, q[1] - 2], [q[0] + 2, q[1] + 1], [p[0] + 2.4, p[1]]]), HULLD); } for (const [x, y, a] of [[-22, 5, 0.2], [4, 7, -0.15], [30, 6, 0.4]]) F.piece(poly([[cx + x - 9, G0 + y - 9 * a], [cx + x + 9, G0 + y + 9 * a], [cx + x + 8, G0 + y + 3 + 9 * a], [cx + x - 10, G0 + y + 2.6 - 9 * a]]), HULLD, { tex: bands(4) }); }
  for (const [x, l] of [[-34, 7], [-30, 10], [33, 8], [37, 6]]) F.piece(chain([[cx + x, G0 - 14 - up, 1.2], [cx + x + 2, G0 - 14 + l - up, 1.4], [cx + x - 1, G0 - 12 + l * 1.4 - up, 0.6]]), C.mossD, { cast: 0 });
  return F.frame(cx, G0);
}
// A dry well, boarded and weighed down; the boards go first.
function well(i) {
  const F = new Fig(64, 70), cx = 32, G0 = 60; F.light = false; const ty = G0 - 21;
  F.piece(ell([cx, ty], 21, 8), STND, { bev: 2 }); F.piece(ell([cx, ty], 16, 5.4), PIT, { flat: true, cast: 0 }); 
  F.piece(poly([[cx - 21, ty], [cx - 14, ty + 5.6], [cx, ty + 8], [cx + 14, ty + 5.6], [cx + 21, ty], [cx + 22, G0 - 5], [cx + 13, G0], [cx, G0 + 2], [cx - 13, G0], [cx - 22, G0 - 5]], { smooth: false }), STN, { bev: 5, tex: (x, y) => { const r = Math.floor((y - ty + 40) / 6), u = x + (r % 2) * 5; return ((y - ty + 40) % 6) < 1 || ((u % 10) + 10) % 10 < 1 ? 2 : hh(Math.floor(u / 10), r) < 0.3 ? 1 : 0; } }); for (const [x, y] of [[-17, 8], [-15, 9], [9, 14], [11, 15], [13, 14]]) F.dot(cx + x, ty + y, 'moss4');
  const board = (x, y, l, a, M = LID) => { const c = cos(a), q = sin(a), P = (u, v) => [x + c * u - q * v, y + q * u + c * v]; F.piece(poly([P(-l, -2.4), P(l, -2.4), P(l, 2.4), P(-l, 2.4)]), M, { bev: 1, tex: bands(9, 0.4) }); for (const u of [-l + 3, l - 3]) F.dot(...P(u, 0), 'iron3'); };
  if (i === 0) { for (const [y, a] of [[-4, 0.02], [0.6, -0.03], [5, 0.02]]) board(cx, ty + y, 20, a); links(F, sag([cx - 20, ty + 2], [cx + 20, ty - 1], 5, 10), C.iron, 1.7); F.piece(poly([[cx - 6, ty - 1], [cx - 4, ty - 8], [cx + 3, ty - 9], [cx + 7, ty - 3], [cx + 4, ty + 1]]), STND, { bev: 2 }); }
  if (i === 1) { board(cx - 1, ty - 7, 20, 0.1); board(cx + 1, ty - 1, 20, -0.13); board(cx, ty + 4, 20, 0.06); links(F, sag([cx - 20, ty + 2], [cx + 20, ty - 6], 2, 10), C.iron, 1.7); }
  if (i === 2) { board(cx - 13, ty - 24, 13, -1.1); board(cx + 16, ty - 28, 12, 0.7); board(cx + 21, ty - 6, 11, 1.3); }
  if (i > 1) { board(cx - 19, G0 + 3, 12, 0.24, HULLD); board(cx + 18, G0 + 4, 11, -0.3, HULLD); for (const [x, y] of [[-9, 6], [6, 7]]) F.piece(poly([[cx + x - 4, G0 + y - 3], [cx + x, G0 + y - 5], [cx + x + 4, G0 + y - 2], [cx + x + 2, G0 + y]]), STND, { bev: 1 }); }
  return F.frame(cx, G0);
}
// A table tomb; its slab is pushed off from inside.
function tomb(i) {
  const F = new Fig(106, 62), cx = 45, G0 = 48; F.light = false; const ty = G0 - 20;
  F.piece(poly([[cx - 25, ty - 8], [cx + 25, ty - 8], [cx + 27, ty + 2], [cx - 27, ty + 2]]), STND, { bev: 1 }); if (i) F.piece(poly([[cx - 21, ty - 6], [cx + 21, ty - 6], [cx + 23, ty], [cx - 23, ty]]), PIT, { flat: true, cast: 0 });
  const B = F.piece(poly([[cx - 27, ty + 1], [cx + 27, ty + 1], [cx + 26, G0], [cx - 26, G0]]), STN, { bev: 2 }); for (const x of [-20, -7, 6]) { F.piece(poly([[cx + x, G0 - 3], [cx + x, G0 - 11], [cx + x + 3.5, G0 - 15], [cx + x + 7, G0 - 17], [cx + x + 10.5, G0 - 15], [cx + x + 14 - 1, G0 - 11], [cx + x + 13, G0 - 3]]), STND, { cast: 0, bev: 1 }); } F.piece(poly([[cx - 29, G0 - 3], [cx + 29, G0 - 3], [cx + 30, G0 + 1], [cx - 30, G0 + 1]]), STND, { bev: 1 }); F.line([[cx + 20, ty + 3], [cx + 17, ty + 9], [cx + 20, G0 - 4]], 'stone7', B);
  const slab = (dx, dy, a) => { const P = ([x, y]) => [cx + dx + x * cos(a) - y * sin(a), ty + dy + x * sin(a) + y * cos(a)], id = F.piece(poly([[-29, -9], [27, -9], [31, 2], [31, 6], [-31, 6], [-31, 2]].map(P)), STN, { bev: 2 }); F.line([P([-30, 2]), P([30, 2])], 'stone6', id); F.line([P([-16, -4]), P([16, -4])], 'stone5', id); F.line([P([-8, -7]), P([-8, -1])], 'stone5', id); for (const [x, y] of [[-24, -5], [-23, -6], [20, -2], [21, -2]]) F.dot(...P([x, y]), 'moss3'); };
  if (i === 0) slab(0, -2, 0); if (i === 1) slab(5, -4, 0.06); if (i === 2) slab(15, 3, 0.36); if (i === 3) { slab(17, 17, 0.2); }
  return F.frame(cx, G0);
}
const four = (f) => () => [0, 1, 2, 3].map(f);
export default { arrive: { reeds: four(reeds), hay: four(hay), wreck: four(wreck), well: four(well), tomb: four(tomb), coffin: () => [0, 1, 2, 3, 4].map(coffin), hole: () => [hole(0), hole(1)] } };
