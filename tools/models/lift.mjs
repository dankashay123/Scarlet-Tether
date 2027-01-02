// Round 282: the way to the Long Table (part of the sheet `relic`): a kitchen lift let down out of the House into the Underfloor. `lift` (4 frames:
// the bell on its crown hanging still and struck), `liftc` the cover over the seat (0 down, 1 raised a hand), `tsmall` the five hosts' trophies for the
// holes in its posts, `shaft` what goes past outside while it is pulled up (a floor of the House seen from the lift, four kinds), `cab` the lift from within.
import { Art, rect, pg, arch, but, hash as hh, noise } from './build.mjs';
import { Fig, chain, ell, poly, mat, C } from './kit.mjs';
import { SILV, SILVD, GLOVE, LINEN } from './table.mjs';
const { sin, cos, PI, abs, floor } = Math, WD = { ramp: 'wood', nails: false };

function night(A, f, sd) { A.fill(f, 'ink', 1, (x, y) => (noise(x * 0.1, y * 0.1, sd) > 0.6 ? 1.3 : 0)); A.each(f, (x, y) => { const q = hh(x, y, sd); if (q > 0.982) A.dot(x, y, q > 0.996 ? 'cloth1' : q > 0.99 ? 'holy3' : 'violet4'); }); }
const rope = (A, x, y0, y1) => { for (let y = y0; y <= y1; y++) for (let d = -2; d <= 1; d++) A.set(x + d, y, d === -2 ? 'ink' : 'sand', d === -2 ? 1 : 4.4 + (((y + d * 2) % 6) + 6) % 6 * 0.45 + d * 0.5); };
function lift(k) {
  const W = 132, H = 226, g = 220, A = new Art(W, H), cx = 65.5, T = 92; // T: where the crown begins
  for (const s of [-1, 1]) rope(A, Math.round(cx + s * 30), 0, T + 4); rope(A, 66, 0, 62);
  for (const x of [12, 114]) { const f = rect(x, g - 6, x + 6, g); A.rim(f); A.fill(f, 'wood', 6.4, (X) => (X - x) * 0.3); }
  const body = rect(6, T + 8, 125, g - 5); A.rim(body); A.planks(body, { ...WD, w: 8, level: true, base: 5.8, seed: 12, len: 50 });
  const crown = pg([[14, T + 9], [22, T], [44, T - 7], [cx, T - 10], [87, T - 7], [109, T], [117, T + 9]]); A.rim(crown); A.planks(crown, { ...WD, w: 7, level: true, base: 5, seed: 4 });
  for (let x = 24; x < 108; x += 8) { const y = T + 3 - 6 * (1 - ((x - cx) / 44) ** 2); A.dot(x, y, 'gold1'); A.dot(x, y + 1, 'gold4'); }
  // the seat: an arch lined with night, a silver tray on a white cloth
  const n = arch(cx, 198, 32.5, 89, true); A.each(rect(30, T + 10, 101, 198), (x, y) => { if (!n(x, y) && (n(x + 2, y) || n(x - 2, y) || n(x, y + 2))) A.set(x, y, 'gold', y < 140 ? 3.2 : 5); }); night(A, n, 41); A.shade(n, (x, y) => 0);
  A.each(rect(33, 184, 98, 198), (x, y) => { if (!n(x, y)) return; const hem = y > 192, f = sin(x * 0.55) + sin(x * 0.23 + 1); A.set(x, y, 'cloth', y === 184 ? 0.4 : hem ? 3.4 + f * 0.7 : 1.6 + (y - 184) * 0.12 + f * 0.25); if (y === 191) A.set(x, y, 'crimson', 4); });
  // the holes of the trophies, three to a post
  for (const [x, y] of HOLES) { const f = rect(x, y, x + 20, y + 25); A.rim(f, 'wood', 8); night(A, f, x + y); A.each(rect(x, y, x + 20, y + 1), (X, Y) => A.set(X, Y, 'ink', 0)); A.each(rect(x, y + 24, x + 20, y + 25), (X, Y) => A.set(X, Y, 'wood', Y === y + 24 ? 3.2 : 5)); }
  for (const y of [T + 8, 202]) { const f = rect(3, y, 128, y + 5); A.rim(f); A.fill(f, 'wood', 3.6, (x, Y) => (Y - y) * 0.8 + (hh(x >> 3, y, 2) - 0.5)); for (let x = 7; x < 126; x += 8) A.dot(x, y + 2, 'gold2'); }
  A.each(rect(8, 209, 123, 213), (x, y) => { if ((x + y) % 7 === 0) A.shade(rect(x, y, x, y), 1); });
  // the bell on a bent iron over the crown
  { const s = [0, 4, 0, -4][k], bx = cx, by = T - 30; for (let a = 0; a <= 18; a++) { const u = a / 18, x = cx - 14 + sin(u * PI * 0.5) * 14, y = T - 9 - sin(u * PI / 2) * 22 - (1 - cos(u * PI / 2)) * 2; A.set(x, y, 'iron', 4); A.set(x + 1, y, 'iron', 6.5); }
    const f = (x, y) => { const Y = y - by, X = x - bx - s * Y / 18; return Y >= 0 && Y <= 17 && abs(X) <= (Y < 3 ? 3 + Y : Y < 12 ? 6 + Y * 0.18 : 6 + Y * 0.18 + (Y - 12) * 0.8); }; f.bb = [bx - 18, by, bx + 18, by + 17]; A.rim(f); A.fill(f, 'gold', 3.2, (x, y) => (x - bx - s * (y - by) / 18) * 0.34 + (y - by > 14 ? 1 : 0)); A.each(f, (x, y) => { if (y - by === 12) A.set(x, y, 'gold', 6.5); }); const c = bx + s * 1.25; for (let d = 0; d < 9; d++) A.set(c + d % 3 - 1, by + 18 + floor(d / 3), 'iron', 4 + d % 3); }
  return { ...A.frame(), ax: 66, ay: g };
}
const HOLES = [[9, 109], [102, 109], [9, 139], [102, 139], [9, 169], [102, 169]];
// The cover that stands on the tray: small, with a gold knob.
function liftc(u) { const F = new Fig(64, 62), x = 32, y = 52 - u * 9; if (u) F.piece(ell([x, 54], 20, 3), mat('ink', 1, 1, 0, 0, 0), { flat: true, line: false }); F.piece(ell([x, y + 2], 25, 4), SILVD, { bev: 2 }); F.piece(poly([[x - 22, y], [x - 21.4, y - 13], [x - 16, y - 24], [x - 7, y - 30], [x + 7, y - 30], [x + 16, y - 24], [x + 21.4, y - 13], [x + 22, y]], { r: 2 }), SILV, { bev: 9 }); F.piece(chain([[x - 22, y, 1.5], [x, y + 2, 1.5], [x + 22, y, 1.5]]), SILVD, { bev: 1 }); F.line([[x - 15, y - 6], [x - 13, y - 15], [x - 8, y - 23]], 'iron0'); F.piece(ell([x, y - 33], 3.4, 3.2), C.gold, { bev: 2 }); return F.frame(x, 54); }
const WAX = mat('bone', 0, 0, 1, 2, 4), W2 = mat('wood', 1, 2, 4, 5, 7);
const SM = [
  (F, x, y) => { F.piece(poly([[x - 2.4, y], [x - 3.4, y - 14], [x - 2, y - 20], [x + 2.8, y - 16], [x + 3, y]], { r: 0.6 }), SILV, { bev: 1.6 }); F.piece(chain([[x - 5, y - 0.6, 1.2], [x + 5, y - 0.6, 1.2]]), C.gold, { bev: 0.8 }); F.line([[x, y - 12], [x + 1, y - 6]], 'crimson3'); },
  (F, x, y) => { for (const [d, h, M] of [[-5, 7, WAX], [5, 5, mat('stone', 3, 4, 5, 6, 8)], [0, 12, mat('crimson', 1, 2, 3, 5, 6)]]) { F.piece(chain([[x + d, y - 1, 2.3], [x + d, y - h, 2.1]]), M, { bev: 1.2 }); F.line([[x + d, y - h - 2], [x + d, y - h - 4]], 'ink1'); } },
  (F, x, y) => { for (const s of [-1, 1]) { const M = s < 0 ? C.gold : SILV, X = x + s * 4.6; F.piece(chain([[X - 2.6, y - 0.6, 1], [X + 2.6, y - 0.6, 1]]), M, { bev: 0.6 }); F.piece(chain([[X, y - 1, 1], [X, y - 7, 1]]), M, { bev: 0.6 }); F.piece(poly([[X - 3.6, y - 16], [X + 3.6, y - 16], [X + 3, y - 10], [X, y - 7], [X - 3, y - 10]], { r: 0.6 }), M, { bev: 1.6 }); } },
  (F, x, y) => { for (const s of [-1, 1]) { F.piece(chain([[x + s * 4.6, y - 7, 1.1], [x + s * 5, y, 1]]), W2, { bev: 0.7 }); F.piece(chain([[x + s * 4.6, y - 7, 1.1], [x + s * 4.2, y - 19, 1.1]]), W2, { bev: 0.7 }); } F.piece(poly([[x - 4, y - 10], [x - 4, y - 17], [x, y - 20], [x + 4, y - 17], [x + 4, y - 10]], { r: 0.6 }), C.crimson, { bev: 1.4 }); F.piece(poly([[x - 6, y - 8], [x + 6, y - 8], [x + 6.6, y - 5.4], [x - 6.6, y - 5.4]], { r: 0.6 }), W2, { bev: 1 }); },
  (F, x, y) => { F.piece(poly([[x - 4, y], [x - 4.4, y - 6], [x + 4.4, y - 6], [x + 4, y]], { r: 0.8 }), LINEN, { bev: 1.2 }); F.limb(() => { for (const [d, h] of [[-3.6, 14], [-1.2, 18], [1.2, 18.6], [3.6, 15]]) F.piece(chain([[x + d * 0.9, y - 9, 1.5], [x + d * 1.1, y - h, 1.2]]), GLOVE, { bev: 0.9 }); F.piece(chain([[x + 3.6, y - 8, 1.6], [x + 7, y - 11.4, 1.2]]), GLOVE, { bev: 0.9 }); F.piece(ell([x, y - 8], 4.6, 3.8), GLOVE, { bev: 1.8 }); }); },
  (F, x, y) => { for (const s of [-1, 1]) F.piece(poly([[x + s, y - 9], [x + s * 4, y - 9], [x + s * 5, y], [x + s * 3, y - 1.6], [x + s, y]], { r: 0.4 }), LINEN, { bev: 0.8 }); F.piece(ell([x, y - 11.4], 6.4, 6), C.crimson, { bev: 2 }); F.line([[x - 2.6, y - 11.4], [x, y - 14], [x + 2.6, y - 11.4], [x, y - 8.8], [x - 2.6, y - 11.4]], 'crimson5'); },
];
const tsmall = () => SM.map((f) => { const F = new Fig(26, 28); f(F, 13, 24); return F.frame(13, 24); });
// One floor of the House as it goes by: the cut through the boards, and in the opening what stands there.
function shaft(v) {
  const W = 300, H = 180, A = new Art(W, H), cx = 149.5; A.planks(rect(0, 0, W - 1, H - 1), { ...WD, w: 12, level: true, base: 6.6, seed: 20 + v, len: 70 });
  for (const y of [2, 168]) { const f = rect(0, y, W - 1, y + 9); A.rim(f); A.fill(f, 'wood', 4.4, (x, Y) => (Y - y) * 0.45 + (hh(x >> 4, y, v) - 0.5)); for (let x = 6; x < W; x += 16) { A.dot(x, y + 4, 'iron3'); A.dot(x + 1, y + 5, 'ink1'); } }
  const o = arch(cx, 158, 88, 130, true); A.each(rect(56, 22, 243, 160), (x, y) => { if (!o(x, y) && (o(x + 4, y) || o(x - 4, y) || o(x, y + 4))) A.set(x, y, 'wood', 3.4 + (o(x + 2, y) || o(x - 2, y) || o(x, y + 2) ? 1.8 : 0)); });
  const lamp = [[cx, 60], [96, 84], [cx, 62], [204, 90]][v]; A.each(o, (x, y) => { const d = Math.hypot(x - lamp[0], (y - lamp[1]) * 1.1), q = d + noise(x * 0.06, y * 0.06, v) * 6; A.set(x, y, q < 90 ? 'crimson' : 'ink', q < 20 ? 3.6 : q < 42 ? 5 : q < 66 ? 6.4 : q < 90 ? 7.8 : 1); }); { const [X, Y] = lamp, fl = pg([[X - 3, Y + 4], [X - 4, Y - 2], [X - 1, Y - 11], [X + 1, Y - 6], [X + 4, Y - 1], [X + 3, Y + 4]]); A.each(fl, (x, y) => A.set(x, y, y > Y && abs(x - X) < 2 ? 'gold' : 'ember', y > Y && abs(x - X) < 2 ? 0 : 1.4)); A.each(rect(X - 2, Y + 5, X + 2, Y + 15), (x, y) => A.set(x, y, 'bone', x < X ? 3 : 5)); }
  const S = (f, s = 0) => A.each(f, (x, y) => { if (o(x, y)) A.set(x, y, 'ink', s); });
  if (v === 0) { S(rect(62, 138, 238, 143)); for (const x of [78, 216]) S(rect(x, 143, x + 7, 158)); for (const x of [92, 126, 172, 206]) { S(rect(x - 8, 104, x + 8, 138)); S(arch(x, 110, 8, 16, true)); } for (const x of [110, 150, 190]) { S(rect(x - 1, 122, x + 1, 138)); S(rect(x - 4, 114, x + 4, 122)); } }
  if (v === 1) { for (let i = 0; i < 6; i++) { const x = 130 + i * 20, l = 40 + hh(i, 2, 5) * 46; S(rect(x, 20, x, 60)); S(pg([[x - 6, 60], [x + 6, 60], [x + 9, 60 + l], [x - 9, 60 + l]])); } S(rect(74, 130, 118, 158)); S(rect(92, 84, 98, 132)); }
  if (v === 2) { S(rect(62, 150, 238, 158)); for (const s of [-1, 1]) S(pg([[cx + s * 84, 158], [cx + s * 30, 158], [cx + s * 42, 96], [cx + s * 64, 78], [cx + s * 84, 88]])); }
  if (v === 3) { for (let i = 0; i < 9; i++) S(rect(62 + i * 14, 152 - i * 9, 82 + i * 14, 158)); for (let i = 0; i < 9; i++) S(rect(70 + i * 14, 120 - i * 9, 71 + i * 14, 152 - i * 9)); }
  return { ...A.frame({ line: false }), ax: 0, ay: 0 };
}
// From within: two posts, a rail over and the floor with its white cloth; the middle is open.
function cab() {
  const W = 190, H = 190, A = new Art(W, H), g = 172; for (const x of [2, W - 20]) { const f = rect(x, 14, x + 17, g); A.rim(f); A.fill(f, 'wood', 4.6, (X) => (X - x) * 0.18 + (hh(X >> 2, 3, 5) - 0.5)); for (let y = 24; y < g - 6; y++) { const k = (y * 0.45) % 19; if (k < 7) A.set(x + k * 2, y, 'crimson', 3.8 + k * 0.3); } A.each(rect(x + 2, 16, x + 15, 19), (X, Y) => A.set(X, Y, 'gold', 3 + (Y - 16))); }
  { const f = pg([[0, 16], [20, 6], [95, 1], [170, 6], [189, 16], [189, 20], [0, 20]]); A.rim(f); A.planks(f, { ...WD, w: 8, level: true, base: 4.6, seed: 7 }); for (let x = 12; x < W - 8; x += 9) A.dot(x, 15, 'gold2'); }
  { const f = rect(0, g - 2, W - 1, g + 7); A.rim(f); A.fill(f, 'wood', 3.8, (x, y) => (y - g) * 0.4 + (hh(x >> 3, 1, 3) - 0.5)); A.each(rect(22, g - 5, W - 23, g + 11), (x, y) => { const q = sin(x * 0.5) + sin(x * 0.21 + 1), e = y - g; if (e > 7 + q * 1.6) return; A.set(x, y, 'cloth', e < -3 ? 0.6 : e < 1 ? 1.6 : 2.8 + q * 0.7); if (e === 4) A.set(x, y, 'crimson', 4.4); }); }
  return { ...A.frame(), ax: 95, ay: g };
}
void but;
export default { relic: { lift: () => [0, 1, 2, 3].map(lift), liftc: () => [liftc(0), liftc(1)], tsmall, shaft: () => [0, 1, 2, 3].map(shaft), cab: () => [cab()] } };
