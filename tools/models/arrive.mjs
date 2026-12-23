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
export default { arrive: { coffin: () => [0, 1, 2, 3, 4].map(coffin), hole: () => [hole(0), hole(1)] } };
