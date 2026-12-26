// Round 198: one elite for each region of the open world, found only there (REGION_ELITE in index.html): the Gibbeted
// (the moor), the Eel-Keeper (the fen), the Field-Hand (the Ashfields), the Salt Bride (the Saltreach) and the Bookbinder
// (the Abbey Isle). Each has its walk, its three attack frames, its hit frames, its own end (`<id>_end`, five frames, the
// last one stays on the ground), what it hides in (sheet `arrive`: gibbet, creel, scarecrow, saltcairn, lectern, four frames
// each: still, stirring, bursting, left empty) and what it throws (wcage, weel, wsickle, wpage).
import { Fig, chain, ell, poly, rect, ring, mat, bands, pleats, C, leg, arm, hand, robe, cape, links, sag, stage, eyes, torso, lerp, sin, cos, PI } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';

const W = 200, H = 176, GY = 164, CX = 84, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 0, 0, 0), FL = { flat: true, cast: 0, line: false };
const hh = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const RUST = mat('roof', 1, 3, 5, 7, 8), RUSTD = mat('roof', 4, 5, 7, 8, 8), STRAW = mat('sand', 1, 2, 4, 5, 7), STRAWD = mat('sand', 3, 5, 6, 7, 8), SALT = mat('cloth', 0, 0, 1, 3, 5), SALTD = mat('cloth', 1, 2, 4, 5, 7), PAGE = mat('bone', 0, 1, 2, 4, 5), PAGED = mat('bone', 2, 3, 5, 6, 7), WICK = mat('wood', 1, 2, 4, 6, 7), WICKD = mat('wood', 3, 4, 6, 7, 8), EEL = mat('slate', 2, 4, 6, 7, 8), LID = mat('wood', 3, 5, 6, 7, 8), HIDE = mat('shroud', 1, 2, 3, 5, 7), REED = mat('pine', 1, 3, 4, 6, 7), REEDD = mat('pine', 3, 4, 5, 7, 8), INKY = mat('shroud', 2, 3, 5, 6, 8);
const line = (F, p, c, id) => F.line(p, c, id);

// ===================================================== the Gibbeted ===
// A hanged body too long for its cage, still in it: the bars are bent out round its shoulders, the legs come through the
// floor of it, and the chain it hung by drags behind.
function cageBars(F, x, top, bot, w, wb, back, M = RUST) { // six uprights from the crown out over the shoulders and in to the floor
  const at = (u, y) => { const v = (y - top) / (bot - top), r = v < 0.34 ? w * sin((v / 0.34) * PI / 2) ** 0.8 : w + (wb - w) * ((v - 0.34) / 0.66) ** 1.5; return x + u * r; };
  for (const u of back ? [-0.62, 0.05, 0.62] : [-1, -0.36, 0.36, 1]) { const p = []; for (let k = 0; k <= 10; k++) { const y = top + (bot - top) * k / 10; p.push([at(u, y), y + (back ? -1.4 : 1.6) * (1 - u * u), back ? 1.1 : 1.35]); } F.piece(chain(p), back ? RUSTD : M, { cast: back ? 0 : 1 }); }
  for (const v of [0.2, 0.46, 0.74, 1]) { const y = top + (bot - top) * v, r = Math.abs(at(1, y) - x), p = []; for (let k = 0; k <= 8; k++) { const a = PI * k / 8; p.push([x - cos(a) * r, y + (back ? -1 : 1) * sin(a) * r * 0.24, back ? 1.1 : 1.5]); } F.piece(chain(p), back ? RUSTD : M, { cast: back ? 0 : 1 }); if (!back) for (const k of [2, 6]) F.dot(p[k][0], p[k][1] - 0.6, 'roof0'); }
}
function gibbeted(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 8, 3.4, 13, 45, 34), M = HIDE, top = sh - 33, cb = hip + 3;
  F.piece(ring([bx, top - 5], 5, 5, 1.8), RUST); links(F, PV(w, k, sag([bx - 3, top - 7], [cx - 42, gy - 3], 10, 18), sag([bx - 3, top - 7], [cx - 42, gy - 3], 18, 18), sag([bx - 3, top - 7], [cx - 45 - s * 3, gy - 2], 15, 18)), C.ironD, 2.1); // the chain it hung by
  leg(F, [cx + 6, hip], [cx + 6 + G.f.x, gy - 4 - G.f.up], { thigh: M, shin: M, r: [4.4, 3.5, 2.4], shift: 1, toe: 9 });
  cageBars(F, bx, top, cb, 19, 13, true);
  // far arm out between the bars
  const h1 = PV(w, k, [bx + 24, sh - 22], [bx + 41, sh + 30], [bx + 26, sh + 37 + s * 1.6]);
  arm(F, [bx + 11, sh + 4], h1, { sleeve: M, fore: M, r: [4, 3.4, 2.4], len: [21, 21], shift: 1, side: 1, hand: M, kind: 'claw', hk: 1.8, nail: 'ink3', brace: C.ironD });
  if (k) links(F, [h1, [h1[0] + 12, gy - 16], [h1[0] + 22, gy - 2]], C.iron, 2.2);
  // the body: a hanged man's shirt, ribs, a rope still round the neck
  robe(F, cx, hip - 6, hip + 17, 9, 14, C.slateD, { n: 7, jag: 6, sway: -s * 2 - G.X || -s * 2 });
  const B = torso(F, bx, sh, cx, hip, 12, 8.4, M, { bev: 6 }); for (let i = 0; i < 5; i++) { F.fold([[bx - 9 + i * 0.4, sh + 4 + i * 5], [bx - 2, sh + 7 + i * 5], [bx + 1, sh + 6 + i * 5]], 1, B); F.fold([[bx + 3, sh + 6 + i * 5], [bx + 9 - i * 0.4, sh + 3 + i * 5]], 1, B); }
  F.piece(poly([[bx - 12, sh - 1], [bx - 3, sh - 3], [bx - 1, sh + 14], [bx - 4, sh + 22], [bx - 7, sh + 15], [bx - 10, sh + 25], [bx - 13, sh + 10]]), C.slateD, { bev: 2 });
  const hx = bx + 3 + (PV(w, k, 0, 3, 0)), hy = sh - 13 + (PV(w, k, 0, 3, 0));
  F.piece(chain([[bx + 1, sh - 1, 4], [hx, hy + 6, 3.4]]), M); 
  F.piece(poly([[hx - 9, hy + 8], [hx - 10, hy - 2], [hx - 7, hy - 10], [hx + 1, hy - 13], [hx + 8, hy - 9], [hx + 10, hy - 1], [hx + 8, hy + 7], [hx + 3, hy + 12], [hx - 4, hy + 12]], { smooth: true }), C.sack, { bev: 6 }); // the hood they hanged it in
  F.fold([[hx - 6, hy - 9], [hx - 7, hy + 0], [hx - 4, hy + 9]], 1); F.fold([[hx + 1, hy - 12], [hx - 1, hy - 6]], 1);
  { const v = F.piece(poly([[hx - 1, hy - 7], [hx + 5, hy - 8], [hx + 8, hy - 2], [hx + 7, hy + 5 + (PV(w, k, 0, 2, 0))], [hx + 3, hy + 8 + (PV(w, k, 0, 3, 0))], [hx - 1, hy + 4], [hx - 3, hy - 2]], { r: 0.6 }), VOID, { cast: 0 }); eyes(F, hx + 3, hy, { shape: 'halves', eye: 'moss0', glow: 'moss2', on: v, flare: k }); }
  F.piece(chain([[hx - 7, hy + 10, 1.8], [hx, hy + 12.6, 1.9], [hx + 7, hy + 9, 1.8]]), C.rope); F.piece(chain([[hx - 6, hy + 11, 1.5], [bx - 9, sh + 8, 1.4], [bx - 10 - s, sh + 19, 1.6]]), C.rope);
  leg(F, [cx - 5, hip], [cx - 5 + G.b.x, gy - 3 - G.b.up], { thigh: M, shin: M, r: [4.8, 3.8, 2.6], toe: 9.5 });
  cageBars(F, bx, top, cb, 20, 14, false); F.piece(ell([bx, top], 5, 2.6), RUST);
  // the near arm
  const h2 = PV(w, k, [bx - 20, sh - 24], [bx + 30, gy - 13], [bx - 23 - s * 1.8, sh + 39]);
  arm(F, [bx - 13, sh + 5], h2, { sleeve: M, fore: M, r: [4.6, 3.8, 2.6], len: PV(w, k, [22, 21], [27, 27], [22, 21]), side: PV(w, k, -1, 1, 1), hand: M, kind: 'claw', hk: 2, nail: 'ink3', brace: C.iron });
  links(F, PV(w, k, sag([h2[0] + 1, h2[1] + 4], [h2[0] - 17, h2[1] + 26], 3, 8), [h2, [h2[0] + 14, gy - 5], [h2[0] + 27, gy - 2]], sag([h2[0], h2[1] + 2], [h2[0] - 6 - s * 3, gy - 2], 1, 8)), C.iron, 2.2);
  return F.frame(cx, gy);
}
function cageDown(i) { // the cage comes down round it and rolls on its side; the door swings open on nothing but a hand
  const F = new Fig(W, H), cx = CX, gy = GY, M = HIDE, a = [0.1, 0.5, 1.15, 1.5, 1.5][i], y0 = gy - [4, 5, 8, 14, 14][i], R = (x, y) => [cx + (x * cos(a) - y * sin(a)), y0 + (x * sin(a) + y * cos(a))], Q = (p) => p.map(([x, y, r]) => [...R(x, y), r]);
  const L = [58, 60, 62, 62, 62][i], half = (u, y) => { const v = -y / L; return u * (v > 0.66 ? 20 * sin(((1 - v) / 0.34) * PI / 2) ** 0.8 : 14 + 6 * (v / 0.66)); };
  const bars = (list, dy, r, MM) => { for (const u of list) { const p = []; for (let q = 0; q <= 8; q++) p.push([half(u, -L * q / 8), -L * q / 8 + dy * (1 - u * u), r]); F.piece(chain(Q(p)), MM); } };
  if (i > 2) F.piece(ell([cx + 22, gy - 1], 40, 5), mat('ink', 3, 2, 2, 1), FL);
  bars([-0.6, 0.1, 0.6], -2, 1.1, RUSTD);
  if (i < 4) { const sl = [0, 6, 14, 20][i]; F.piece(chain(Q([[2, -12, 9], [-2, -30 + sl, 9.5], [0, -44 + sl, 6]])), C.slateD); F.piece(chain(Q([[-3, -14, 5], [0, -34 + sl, 6]])), M); F.piece(ell(R(1, -50 + sl), 9, 10, a), C.sack, { bev: 6 }); const p = R(4, -49 + sl), v = F.piece(ell(p, 5, 6.4, a), VOID, { cast: 0 }); if (i < 3) eyes(F, ...p, { shape: 'halves', eye: 'moss0', glow: 'moss2', dim: i > 0, on: v }); }
  else { F.piece(chain(Q([[0, -10, 6], [4, -24, 5]])), C.slateD); F.piece(ell(R(8, -30), 7, 5, a), C.sack); }
  bars([-1, -0.36, 0.36, 1], 2, 1.4, RUST); for (const v of [0, 0.3, 0.62]) F.piece(chain(Q([[half(-1, -L * v), -L * v, 1.6], [0, -L * v + 4, 1.6], [half(1, -L * v), -L * v, 1.6]])), RUST); F.piece(ring(R(0, -L - 4), 5, 5, 1.8), RUST);
  { const p = i > 2 ? [cx + 14, gy - 4] : R(-16, -24), q = i > 2 ? [cx - 6, gy - 1] : [p[0] - 8, gy - 4]; F.piece(chain([[...p, 3], [...lerp(p, q, 0.5), 2.6], [...q, 2]]), M); hand(F, q, M, 'claw', i > 2 ? PI - 0.2 : 1.8, { k: 1.8, nail: 'ink3' }); }
  links(F, sag([cx + (i > 2 ? 78 : 30), gy - 2], [cx + (i > 2 ? 104 : 56), gy - 1], 1, 8), C.ironD, 2.1);
  return F.frame(cx, gy);
}

// ===================================================== the Eel-Keeper ===
// A wicker trap as big as a man, on wading legs, in a coat of cut reed. Its mouth opens at the belly and the catch hangs
// out of it. Under the hat there is only the lure.
const wick = (x, y) => ((Math.floor(y / 3) + (Math.floor(x / 4) & 1)) & 1 ? 1 : 0) - (Math.floor(x) % 4 === 0 ? 1 : 0);
const eel = (F, p, r, M = EEL, tail = 0.8) => { const n = p.length; F.piece(chain(p.map((q, i) => [q[0], q[1], i === n - 1 ? r * 1.15 : r * (0.45 + tail * 0.55 * i / n) + r * 0.25])), M, { bev: r }); const e = p[n - 1]; F.dot(e[0], e[1] - 1, 'moss0'); };
function eelkeeper(t = 0, atk = -1) {
  const { F, G, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 7, 2.6, 13, 35, 42), wv = t * PI / 2;
  const reedCape = (x, y, r0, r1, len, n, M, sd) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, l = len * (0.86 + hh(i, sd) * 0.24); F.piece(poly([[x + u * r0 - 2, y], [x + u * r0 + 2, y], [x + u * r1 + 1.6 - s * 1.4, y + l * 0.8], [x + u * r1 - s * 2, y + l], [x + u * r1 - 1.8 - s * 1.4, y + l * 0.8]]), M, { shift: hh(i, sd + 1) < 0.4 ? 1 : 0, bev: 1.4 }); } };
  // the gleave (an eel spear) in the far hand
  const h1 = PV(w, k, [bx + 20, sh - 8], [bx + 38, sh + 19], [bx + 28, sh + 22 + s]), a = PV(w, k, -1.9, 0.42, -1.45 + s * 0.03), P = (l, q = 0) => [h1[0] + cos(a) * l - sin(a) * q, h1[1] + sin(a) * l + cos(a) * q];
  leg(F, [cx + 9, hip], [cx + 9 + G.f.x, gy - 4 - G.f.up], { thigh: C.leatherD, shin: C.leatherD, boot: C.leatherD, r: [6, 5.4, 4.4], shift: 1, toe: 8, cuff: C.leather });
  leg(F, [cx - 8, hip], [cx - 8 + G.b.x, gy - 3 - G.b.up], { thigh: C.leather, shin: C.leather, boot: C.leather, r: [6.4, 5.8, 4.6], toe: 8.4, cuff: C.tan });
  F.piece(chain([[...P(-34), 1.6], [...P(38), 1.5]]), C.wood); { const e = P(38); for (const q of [-7, -2.4, 2.4, 7]) F.piece(chain([[...e, 1.4], [...P(44, q), 1.4], [...P(60 - Math.abs(q), q * 1.15), 0.9]]), C.iron, { cast: 0 }); F.piece(chain([[...P(41, -7), 1.3], [...P(41, 7), 1.3]]), C.ironD); }
  arm(F, [bx + 17, sh + 6], h1, { sleeve: REEDD, fore: C.drown, r: [6, 4.8, 3.2], len: [16, 16], shift: 1, side: 1, hand: C.drown, kind: 'fist', hk: 1.8, wrap: true });
  // the trap: ribs of wicker over hoops, wide at the hips, narrow at the neck
  const body = F.piece(poly([[bx - 13, sh], [bx + 13, sh], [bx + 23, sh + 13], [cx + 27, hip - 14], [cx + 23, hip + 3], [cx, hip + 8], [cx - 23, hip + 3], [cx - 27, hip - 14], [bx - 23, sh + 13]], { smooth: true }), WICK, { bev: 12, tex: wick });
  for (const [u, r] of [[0.22, 22], [0.5, 26.4], [0.82, 26]]) { const y = sh + (hip - sh) * u, x = bx + (cx - bx) * u, p = []; for (let q = 0; q <= 8; q++) { const an = PI * q / 8; p.push([x - cos(an) * r, y + sin(an) * 6, 1.8]); } F.piece(chain(p), WICKD); }
  // the mouth of it, and what is still in there
  const mx = cx + 6, my = hip - 14; F.piece(ell([mx, my], 15, 13), WICKD, { bev: 3, tex: (x, y) => (Math.floor(Math.atan2(y - my, x - mx) * 5) & 1 ? 1 : 0) }); const V = F.piece(ell([mx + 0.6, my + 0.6], 10.6, 9), VOID, { cast: 0 }); eyes(F, mx - 1, my - 2, { shape: 'scatter', eye: 'teal0', glow: 'teal2', on: V, flare: k });
  const out = PV(w, k, 12, 26, 12); for (const [i, dx, dy, r] of [[0, 4, 24, 3], [1, -5, 30, 2.6], [2, 10, 19, 2.6]]) { const p = [], e = PV(w, k, [mx + dx, my + dy], [mx + 20 + i * 8, my + 2 + i * 9], [mx + dx, my + dy]); for (let q = 0; q <= 7; q++) { const u = q / 7; p.push([mx - 3 + i * 3 + (e[0] - mx + 3 - i * 3) * u + sin(u * 7 + wv + i * 2) * (PV(w, k, 3.4, 2, 3.4)) * u, my + 2 + (e[1] - my - 2) * u ** 0.8 + (PV(w, k, 0, sin(u * PI) * 5, 0))]); } eel(F, p, r, i === 1 ? C.scale : EEL); } void out;
  // the coat of reed, two layers, open in front
  reedCape(bx - 13, sh - 1, 8, 17, 38, 7, REEDD, 3); reedCape(bx + 14, sh - 1, 5, 9, 27, 4, REEDD, 9); reedCape(bx - 1, sh - 7, 15, 23, 20, 12, STRAWD, 5); F.piece(chain([[bx - 15, sh - 4, 2.4], [bx, sh - 0.6, 2.6], [bx + 15, sh - 4, 2.4]]), C.rope);
  // the hat and the lure under it
  const hx = bx + 3 + (PV(w, k, 0, 4, 0)), hy = sh - 13 + (PV(w, k, 0, 3, 0)); F.piece(poly([[hx - 9, hy + 11], [hx - 9, hy - 2], [hx + 9, hy - 2], [hx + 9, hy + 10], [hx, hy + 13]], { smooth: true }), REEDD); const v2 = F.piece(poly([[hx - 6, hy + 8], [hx - 7, hy - 2], [hx + 8, hy - 2], [hx + 7, hy + 7], [hx + 1, hy + 10]]), VOID, { cast: 0 }); eyes(F, hx + 1, hy + 5, { shape: 'far', eye: 'teal0', glow: 'teal2', on: v2, flare: k });
  F.piece(poly([[hx - 25, hy + 1], [hx - 12, hy - 7], [hx, hy - 19], [hx + 11, hy - 7], [hx + 24, hy + 0], [hx + 11, hy + 3.6], [hx - 12, hy + 4]]), STRAW, { bev: 7, tex: (x, y) => (Math.floor(Math.atan2(y - hy + 19, x - hx) * 9) & 1 ? 1 : 0) }); F.fold([[hx - 22, hy + 1], [hx, hy + 1.6], [hx + 21, hy]], 1); F.piece(ell([hx, hy - 18], 2.2), C.rope);
  { const lx = hx + 17, ly = hy + 17 + s; line(F, [[hx + 17, hy + 2], [lx, ly - 3]], 'sand6'); F.piece(ell([lx, ly], 3), C.flame, { cast: 0 }); F.dot(lx - 0.6, ly - 0.6, 'white'); } // the light it draws them with
  // the near arm drags a string of the catch
  const h2 = PV(w, k, [bx - 21, sh - 11], [bx + 22, sh + 27], [bx - 29 - s, sh + 31]); arm(F, [bx - 18, sh + 7], h2, { sleeve: REED, fore: C.drown, r: [6.6, 5.2, 3.4], len: PV(w, k, [18, 17], [24, 24], [18, 17]), side: PV(w, k, -1, 1, 1), hand: C.drown, kind: 'fist', hk: 1.9, wrap: true });
  if (!k) for (let i = 0; i < 3; i++) { const x = h2[0] + (i - 1) * 4.4, p = []; for (let q = 0; q <= 5; q++) p.push([x + sin(q * 1.2 + i + wv) * 1.6 - s * q * 0.3, h2[1] + 3 + q * (4.6 + i * 0.7)]); eel(F, p, 2.2, i === 1 ? EEL : C.scale); }
  return F.frame(cx, gy);
}
function creelDown(i) { // the trap gives at the ribs; the catch goes; the hat comes down on what is left of the coat
  const F = new Fig(W, H), cx = CX, gy = GY, h = [44, 30, 18, 11, 9][i], w = [27, 31, 34, 36, 36][i]; F.piece(ell([cx, gy - 1], w + 5, 6), mat('teal', 5, 6, 7, 8), FL);
  F.piece(poly([[cx - w * 0.6, gy - h - 6], [cx + w * 0.5, gy - h - 4], [cx + w, gy - h * 0.5], [cx + w - 2, gy], [cx, gy + 2], [cx - w + 1, gy], [cx - w, gy - h * 0.5]], { smooth: true }), WICK, { bev: 8, tex: wick }); F.piece(poly([[cx - 14, gy - h + 3], [cx + 3, gy - h - 1], [cx + 16, gy - h + 5], [cx + 11, gy - 3], [cx - 8, gy - 2]], { smooth: true }), VOID, { cast: 0 });
  for (let q = 0; q < 9; q++) { const x = cx - w * 0.8 + q * w * 0.2, a = -PI / 2 + (hh(q, 4) - 0.5) * (0.6 + i * 0.5), l = 9 + hh(q, 5) * 11; F.piece(chain([[x, gy - h * 0.6, 1.3], [x + cos(a) * l, gy - h * 0.6 + sin(a) * l * (1 - i * 0.12), 0.9]]), q % 2 ? WICKD : WICK, { cast: 0 }); }
  if (i < 4) for (let q = 0; q < 3 + (i < 3 ? 2 : 0); q++) { const d = q % 2 ? 1 : -1, x0 = cx + d * 4, r = 10 + i * 13 + q * 5, p = []; for (let z = 0; z <= 6; z++) { const u = z / 6; p.push([x0 + d * r * u, gy - (h * 0.4) * (1 - u) ** 2 + 1 + q * 1.4 + sin(u * 8 + q + i) * 2]); } eel(F, p, 2.4, q % 2 ? EEL : C.scale); }
  for (let q = 0; q < 10; q++) { const x = cx - 24 + q * 5; F.piece(poly([[x - 2, gy - h - 2 + (q % 3)], [x + 2, gy - h - 2 + (q % 3)], [x + 3 + (q - 5) * 0.9, gy - h * 0.25 + 1], [x - 1 + (q - 5) * 0.9, gy - h * 0.2 + 2]]), q % 2 ? STRAWD : REEDD, { bev: 1.4 }); }
  const hx = cx - 3 + i * 2, hy = gy - h - [14, 10, 6, 5, 4][i], tl = [0, 0.1, 0.18, 0.12, 0.12][i], R = (x, y) => [hx + x * cos(tl) - y * sin(tl), hy + x * sin(tl) + y * cos(tl)]; F.piece(poly([R(-25, 1), R(-12, -7), R(0, -19), R(11, -7), R(24, 0), R(11, 3.6), R(-12, 4)]), STRAW, { bev: 7, tex: (x, y) => (Math.floor(Math.atan2(y - hy + 19, x - hx) * 9) & 1 ? 1 : 0) }); if (i < 3) { const p = R(18, 14 - i * 3); F.piece(ell(p, 2.6), C.flame, { cast: 0 }); }
  return F.frame(cx, gy);
}

// ===================================================== the Field-Hand ===
// The scarecrow that was left out in the burnt fields. It walks on the pole it was nailed to; the sleeves end in sickles.
const straw = (F, x, y, a, n, l, sp = 0.9, M = STRAW) => { for (let i = 0; i < n; i++) { const q = a + (i / Math.max(1, n - 1) - 0.5) * sp * 2 + (hh(i, Math.round(x + y)) - 0.5) * 0.3, L = l * (0.7 + hh(i, 7) * 0.5); F.piece(chain([[x, y, 1.1], [x + cos(q) * L, y + sin(q) * L, 0.6]]), i % 3 === 1 ? STRAWD : M, { cast: 0 }); } };
const sickle = (F, p, a, k = 1, M = C.steel) => { const P = (l, q) => [p[0] + (cos(a) * l - sin(a) * q) * k, p[1] + (sin(a) * l + cos(a) * q) * k]; F.piece(chain([[...P(-6, 0), 1.6], [...P(5, 0), 1.5]]), C.woodD); const o = [], n = []; for (let i = 0; i <= 9; i++) { const u = i / 9, an = -PI / 2 + u * PI * 1.12, r = 13, w = 3.8 * sin(PI * (0.12 + u * 0.88)) ** 0.8; o.push(P(8 + cos(an) * r, 11 + sin(an) * r)); n.unshift(P(8 + cos(an) * (r - w), 11 + sin(an) * (r - w))); } F.piece(poly([...o, ...n]), M, { bev: 1.6 }); };
function fieldhand(t = 0, atk = -1) {
  const { F, s, cx, gy, sh, bx, w, k, m } = start(t, atk, 3, 3, 10, 52, 30), hop = PV(w, k, 0, 0, Math.abs(sin(t * PI / 2)) * 4), y = -hop, S = sh + y, lean = PV(w, k, -4, 10, s * 2), bX = bx + lean * 0.4, foot = [cx - 1, gy - (PV(w, k, 0, 0, hop))], hipY = sh + 30 + y;
  // the pole, sharpened, through the coat and out over the head
  F.piece(chain([[foot[0], foot[1], 1.4], [cx, gy - 12 + y, 2.6], [bX, S - 6, 2.4], [bX + lean * 0.3, S - 33, 2]]), LID, { tex: bands(9, 0.4) });
  const coat = C.char, coat2 = mat('shroud', 5, 6, 7, 8);
  // arms along the bar; at a blow they come off it
  const yk = PV(w, k, -16, 10, s * 2), eF = PV(w, k, [bX + 35, S + yk], [bX + 38, S + 14], [bX + 35, S + yk]), eN = PV(w, k, [bX - 35, S - yk * 0.6 + (-20)], [bX + 20, S + 24], [bX - 35, S - yk * 0.6 + (2)]);
  if (!k) F.piece(chain([[bX - 33, S + 2 + (PV(w, k, -8, 0, 0)), 2.2], [bX + 33, S + 2 + (PV(w, k, -8, 0, 0)), 2.2]]), LID, { tex: (x) => (Math.floor(x) % 9 === 0 ? 1 : 0) });
  const sl = (a, b, sf, r = 5) => { F.piece(poly([[a[0], a[1] - r], [lerp(a, b, 0.55)[0], lerp(a, b, 0.55)[1] - r - 0.6], [b[0], b[1] - r - 1], [b[0] + (b[0] > a[0] ? 2 : -2), b[1] + 3], [lerp(a, b, 0.8)[0], b[1] + r + 9], [lerp(a, b, 0.7)[0], b[1] + r], [lerp(a, b, 0.5)[0], lerp(a, b, 0.5)[1] + r + 6], [lerp(a, b, 0.35)[0], a[1] + r + 1], [a[0], a[1] + r + 2]]), coat, { shift: sf, bev: 3 }); F.fold([[a[0], a[1] + 1], [b[0], b[1] + 1]], 1); straw(F, b[0], b[1], b[0] > a[0] ? 0.1 : PI - 0.1, 7, 11, 0.8); };
  sl([bX + 9, S + 3], eF, 1); sickle(F, [eF[0] + 8, eF[1] + 1], PV(w, k, -1.2, 0.8, 0.1 + s * 0.05), 1.15);
  // the legs hang empty but for straw
  for (const [dx, sf, d] of [[6, 1, 1], [-6, 0, -1]]) { const x = cx + dx, sw = -s * 4 * d; F.piece(poly([[x - 6, hipY - 3], [x + 6, hipY - 3], [x + 5 + sw * 0.6, hipY + 14], [x + 4 + sw, hipY + 25], [x + sw, hipY + 21], [x - 4 + sw, hipY + 27], [x - 5 + sw * 0.6, hipY + 13]]), coat2, { shift: sf, bev: 3 }); straw(F, x + sw, hipY + 22, PI / 2, 5, 9, 0.5); }
  // the coat: burnt through at the hem, tied with rope, stuffing out of the seams
  robe(F, cx + lean * 0.1, hipY - 12, hipY + 14, 11, 18, coat, { n: 7, jag: 7, sway: -s * 3 }); const B = torso(F, bX, S + 1, cx, hipY - 9, 14, 11, coat, { bev: 7 }); F.fold([[bX + 2, S], [cx + 2, hipY - 10]], 1, B); for (const [dx, dy] of [[-5, 8], [5, 14], [-3, 20]]) { F.piece(rect(bX + dx - 3, S + dy - 3, 6, 6), dx > 0 ? C.brick : C.brown, { bev: 1 }); }
  straw(F, bX + 2, S + 6, PI / 2, 6, 8, 0.7); straw(F, cx - 12, hipY - 5, PI * 0.8, 5, 8, 0.6); F.piece(chain([[cx - 12, hipY - 10, 1.8], [cx, hipY - 8, 1.9], [cx + 12, hipY - 10, 1.8]]), C.rope); F.piece(chain([[cx + 3, hipY - 8, 1.4], [cx + 5 - s * 2, hipY + 6, 1.4]]), C.rope);
  for (const [dx, dy] of [[-15, 9], [-8, 13], [9, 12], [15, 8]]) F.dot(cx + dx - s * 3, hipY + dy, 'ember1');
  // the sack, tied shut, burst along one seam, a coal alight in it
  const hx = bX + lean * 0.3 + 2, hy = S - 13 + (PV(w, k, 0, 2, 0)), tl = PV(w, k, 0.12 + s * 0.05, 0.25, 0.12 + s * 0.05), R = (x, q) => [hx + x * cos(tl) - q * sin(tl), hy + x * sin(tl) + q * cos(tl)]; straw(F, hx - 1, hy + 11, PI / 2, 9, 8, 1.3);
  F.piece(poly([R(-10, 8), R(-12, -2), R(-9, -11), R(0, -14), R(9, -11), R(12, -2), R(9, 8), R(0, 11)], { smooth: true }), C.sack, { bev: 7, tex: (x, q) => ((Math.floor(x) + Math.floor(q)) % 4 === 0 && Math.floor(x) % 2 === 0 ? 1 : 0) }); const v = F.piece(poly([R(1, -10), R(5, -9), R(6, -3), R(8, 3), R(4, 8), R(0, 5), R(2, 0), R(-1, -4)]), VOID, { cast: 0 }); eyes(F, ...R(3.4, -0.6), { shape: 'candle', eye: 'gold0', glow: 'ember1', on: v, flare: k }); for (let i = 0; i < 4; i++) { const p = R(-3 + (i % 2), -8 + i * 4.4), q = R(9, -7 + i * 4); line(F, [p, [p[0] + 3, p[1]]], 'ink3'); line(F, [q, [q[0] - 2, q[1]]], 'ink3'); }
  F.piece(chain([[...R(-8, 9.4), 1.6], [...R(0, 11.4), 1.7], [...R(8, 9.4), 1.6]]), C.rope);
  F.piece(poly([R(-19, -8), R(-10, -11), R(-9, -21), R(4, -27, 1), R(9, -18), R(9, -12), R(19, -11), R(10, -6), R(-9, -5)]), coat2, { bev: 4 }); F.piece(chain([[...R(-9, -11), 1.5], [...R(9, -12), 1.5]]), C.brick); straw(F, ...R(6, -21), -0.9, 4, 7, 0.6);
  sl([bX - 9, S + 3], eN, 0, 5.4); sickle(F, [eN[0] + (PV(w, k, -8, 7, -8)), eN[1] + 1], PV(w, k, -1.9, 0.95, PI - 0.15), PV(w, k, 1.1, 1.25, 1.1));
  return F.frame(cx, gy);
}
function strawDown(i) { // it burns from the head down, and the cross is what is left standing
  const F = new Fig(W, H), cx = CX, gy = GY, burn = mat('shroud', 6, 7, 8, 8), P = i > 2 ? burn : LID; F.piece(ell([cx, gy], 13 + i * 5, 4 + i * 0.6), mat('ink', 4, 3, 2, 1), FL);
  F.piece(chain([[cx, gy, 2.2], [cx + 1, gy - 50, 2.6], [cx + 2, gy - [88, 86, 80, 72, 66][i], 1.8]]), P, { tex: bands(9, 0.4) }); const ty = gy - 66; F.piece(chain([[cx - [34, 33, 30, 22, 17][i], ty + (i > 2 ? 3 : 0), 2], [cx + 1, ty, 2.4], [cx + [33, 32, 28, 26, 19][i], ty - (i > 2 ? 2 : 0), 1.8]]), P);
  if (i < 3) { const h = [36, 25, 12][i]; robe(F, cx, ty - 2, ty + h, 12, 16 - i * 2, i ? burn : C.char, { n: 6, jag: 8 }); for (const d of [-1, 1]) F.piece(poly([[cx + d * 8, ty - 4], [cx + d * (30 - i * 6), ty - 3], [cx + d * (24 - i * 5), ty + 9 - i * 2], [cx + d * 9, ty + 5]]), i ? burn : C.char); }
  if (i < 2) { const hx = cx + 2, hy = ty - 13 + i * 2; F.piece(ell([hx, hy], 11 - i * 2, 12 - i * 2), i ? burn : C.sack, { bev: 6 }); const v = F.piece(ell([hx + 1, hy], 5 + i * 2, 7 + i), VOID, { cast: 0 }); eyes(F, hx + 1, hy, { shape: 'candle', eye: 'gold0', glow: 'ember1', on: v, flare: true }); }
  if (i < 4) for (let q = 0; q < 9 - i; q++) { const x = cx - 17 + q * 4.6 + hh(q, i) * 3, top = i < 2 ? ty - 24 + i * 6 + Math.abs(q - 4) * 7 : ty + 4 + (i - 2) * 34 + Math.abs(q - 3) * 3, l = 9 + hh(q, i + 3) * 10; F.piece(poly([[x - 3, top + l * 0.7], [x - 1, top - l * 0.3], [x + 0.6, top - l], [x + 2.4, top - l * 0.1], [x + 3.2, top + l * 0.7], [x, top + l]]), q % 2 ? C.ember : C.hot, { cast: 0 }); }
  const n = [0, 5, 10, 15, 17][i]; for (let q = 0; q < n; q++) { const x = cx - 19 + hh(q, 1) * 38, y = gy - 1 - hh(q, 2) * (3 + i * 1.4) * (1 - Math.abs(x - cx) / 24); F.piece(ell([x, y], 3 + hh(q, 3) * 2.4, 2), q % 3 ? burn : mat('stone', 4, 5, 6, 7), { cast: 0 }); } if (i > 1) for (const [a, b] of [[-9, -3], [4, -4], [11, -1], [-3, -1]]) F.dot(cx + a, gy + b, i > 3 ? 'ember3' : 'ember1');
  if (i > 1) { sickle(F, [cx - 30, gy - 12], 0.25, 1, C.ironD); sickle(F, [cx + 14, gy - 13], -0.2, 1, C.ironD); }
  return F.frame(cx, gy);
}

// ====================================================== the Salt Bride ===
// She waited on the shore until the salt took her. The gown has gone to crystal; the veil is a net and still moves.
const spar = (F, x, y, a, l, w, M = SALT, o = {}) => { const c = cos(a), q = sin(a), P = (u, v) => [x + c * u - q * v, y + q * u + c * v]; const id = F.piece(poly([P(0, -w), P(l * 0.74, -w * 0.86), P(l, 0), P(l * 0.74, w * 0.86), P(0, w)]), M, { bev: w, ...o }); F.fold([P(1, 0), P(l * 0.8, 0)], 1, id); return id; };
const net = (x, y) => ((Math.floor(x + y) % 5 === 0 || Math.floor(x - y + 500) % 5 === 0) ? -1 : 0);
function saltbride(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 3, 1, 4, 47, 27), VEIL = mat('slate', 0, 1, 2, 4, 5), sw = PV(w, k, 0, -6, s * 2), by = m ? 0 : 0;
  // the train of the veil
  cape(F, [bx - 4, sh - 20], 88, 14, t, VEIL, { q: PV(w, k, 0.42, 0.6, 0.42), teeth: 6, rag: 4, floor: gy - 1 });
  for (const [x, a, l, r] of [[-31, -2.5, 15, 3], [-36, -2.0, 11, 2.4], [-22, -2.3, 19, 3.4]]) spar(F, cx + x - sw, gy - 1, a, l, r, SALTD, { shift: 1 });
  const h1 = PV(w, k, [bx + 14, sh - 17], [bx + 33, sh - 1], [bx + 15, sh + 17]); arm(F, [bx + 8, sh + 3], h1, { sleeve: SALTD, fore: SALT, r: [3.6, 3, 1.9], len: [15, 15], shift: 1, side: 1, hand: SALT, kind: 'open', hk: 1.4 });
  // the gown: a bell of crusted tiers
  const y1 = gy, G1 = robe(F, cx, hip - 8, y1, 9, 27, SALT, { n: 9, sway: -sw, belly: 0.3, bow: 5 }); void G1; for (const [u, ww] of [[0.34, 16], [0.62, 21.4]]) { const y = hip - 8 + (y1 - hip + 8) * u; const pts = []; for (let i = 0; i <= 10; i++) { const q = i / 10 * 2 - 1; pts.push([cx - sw * u + q * ww, y + 5 * (1 - q * q) + (i % 2 ? 3 : 0)]); } F.piece(poly([[cx - sw * u - ww, y - 5], [cx - sw * u, y - 1], [cx - sw * u + ww, y - 5], ...pts.reverse()]), SALTD, { bev: 2 }); }
  for (const [x, a, l, r] of [[-25, -2.25, 17, 3.2], [-19, -1.9, 23, 3.4], [-12, -1.75, 13, 2.6], [23, -0.95, 16, 3.2], [17, -1.25, 22, 3.4], [10, -1.45, 12, 2.6], [-3, -1.6, 8, 2.2], [28, -0.6, 9, 2.4], [-29, -2.6, 9, 2.4]]) spar(F, cx + x - sw, gy + (Math.abs(x) < 16 ? 1 : 0), a, l, r, hh(x, 3) < 0.4 ? SALTD : SALT);
  // bodice, laced with weed
  const B = torso(F, bx, sh, cx, hip - 5, 10.5, 7, SALT, { bev: 5 }); for (let i = 0; i < 4; i++) { line(F, [[bx - 1, sh + 6 + i * 4], [bx + 5, sh + 8 + i * 4]], 'moss4'); line(F, [[bx + 5, sh + 6 + i * 4], [bx - 1, sh + 8 + i * 4]], 'moss4'); } F.fold([[bx - 7, sh + 4], [cx - 5, hip - 6]], 1, B); F.piece(chain([[cx - 7, hip - 6, 1.6], [cx, hip - 4, 1.7], [cx + 7, hip - 6, 1.6]]), C.mossD);
  // the head: under the veil a hollow with a cold light; a crown of driftwood and shell
  const hx = bx + 2 + (PV(w, k, 0, 3, 0)), hy = sh - 13 + (PV(w, k, 0, 1, 0)); F.piece(chain([[bx + 1, sh, 3], [hx, hy + 6, 2.8]]), SALTD);
  F.piece(ell([hx, hy], 9.4, 11), SALT, { bev: 6 }); const v = F.piece(poly([[hx - 2, hy - 7], [hx + 4, hy - 8], [hx + 7, hy - 2], [hx + 6, hy + 5 + (PV(w, k, 0, 2, 0))], [hx + 2, hy + 9 + (PV(w, k, 0, 3, 0))], [hx - 2, hy + 4]], { r: 0.6 }), VOID, { cast: 0 }); eyes(F, hx + 2, hy, { shape: 'weep', eye: 'holy0', glow: 'holy2', on: v, flare: k });
  F.piece(poly([[hx - 1, hy - 11], [hx - 8, hy - 9], [hx - 12, hy + 0], [hx - 14 - sw * 0.4, hy + 14], [hx - 18 - sw * 0.6, hy + 31], [hx - 9 - sw * 0.5, hy + 27], [hx - 5, hy + 33], [hx - 3, hy + 14], [hx - 4, hy + 0]], { smooth: true }), VEIL, { bev: 3, tex: net });
  for (const [dx, a, l] of [[-7, -2.2, 10], [-3, -1.8, 14], [2, -1.45, 16], [6, -1.05, 12], [9, -0.7, 8]]) F.piece(chain([[hx + dx, hy - 9 + Math.abs(dx) * 0.2, 1.7], [hx + dx + cos(a) * l * 0.6, hy - 9 + sin(a) * l * 0.6, 1.3], [hx + dx + cos(a - 0.25) * l, hy - 9 + sin(a - 0.25) * l, 0.8]]), C.tan); F.piece(chain([[hx - 9, hy - 7, 1.7], [hx, hy - 10, 1.9], [hx + 9, hy - 7, 1.7]]), C.woodD); F.piece(ell([hx + 1, hy - 10], 2.4, 2), SALT);
  // the near arm; at rest it holds a wreath of weed
  const h2 = PV(w, k, [bx - 12, sh - 20], [bx + 30, sh + 8], [bx + 9, sh + 21]); if (m) { F.piece(ring([bx + 13, sh + 26], 8, 8, 3), C.mossD); for (let i = 0; i < 6; i++) F.piece(ell([bx + 13 + cos(i) * 6.6, sh + 26 + sin(i) * 6.6], 1.5), i % 2 ? SALT : C.tealD, { cast: 0 }); }
  arm(F, [bx - 8, sh + 3], h2, { sleeve: SALT, fore: SALT, r: [4, 3.2, 2], len: PV(w, k, [15, 15], [19, 19], [15, 15]), side: PV(w, k, -1, 1, 1), hand: SALT, kind: 'open', hk: 1.5, bell: 6 }); for (const [dx, dy, a] of [[-12, 1, -2.4], [-9, -2, -2], [-14, 5, -2.9]]) spar(F, bx + dx, sh + dy, a, 9, 2);
  void by; return F.frame(cx, gy);
}
function saltDown(i) { // it cracks across, the top slides off, and there is a heap of salt with a net over it
  const F = new Fig(W, H), cx = CX, gy = GY, VEIL = mat('slate', 0, 1, 2, 4, 5), h = [66, 52, 30, 15, 13][i], w = [25, 27, 31, 36, 37][i]; F.piece(ell([cx, gy - 1], w + 6, 5.4), mat('cloth', 3, 4, 5, 6), FL);
  const id = F.piece(poly([[cx - w * 0.36, gy - h], [cx - w * 0.1, gy - h - 3 + (i === 1 ? 6 : 0)], [cx + w * 0.14, gy - h + 3], [cx + w * 0.4, gy - h - 1], [cx + w * 0.72, gy - h * 0.45], [cx + w, gy], [cx, gy + 2], [cx - w, gy], [cx - w * 0.7, gy - h * 0.46]], { smooth: i > 2 }), SALT, { bev: 9, tex: i < 3 ? pleats(cx, gy - h, gy, w * 0.4, w, 8) : null }); if (i < 3) for (const p of [[[cx - 8, gy - h + 5], [cx - 3, gy - h * 0.6], [cx - 9, gy - h * 0.4], [cx - 2, gy - 6]], [[cx + 7, gy - h + 8], [cx + 3, gy - h * 0.55], [cx + 11, gy - h * 0.3]]]) line(F, p, 'cloth6', id);
  for (let q = 0; q < 8 + i * 2; q++) { const x = cx - w + hh(q, 2) * w * 2, d = (x - cx) / w; spar(F, x, gy + 1 - (1 - Math.abs(d)) * h * 0.24 * hh(q, 4), -PI / 2 + d * 0.9 + (hh(q, 5) - 0.5) * 0.5, 7 + hh(q, 6) * (i > 2 ? 7 : 12), 2 + hh(q, 7) * 1.4, q % 3 ? SALT : SALTD); }
  { const y = gy - h - (i < 3 ? 1 : 5), p = i < 3 ? [[cx - 15, y + 4], [cx - 4, y - 2], [cx + 4, y + 5], [cx - 4, gy - 8], [cx - 16, gy - 3], [cx - 24, gy - 5]] : [[cx - 27, gy - 3], [cx - 15, y + 5], [cx - 2, y], [cx + 13, y + 4], [cx + 24, gy - 5], [cx + 11, gy - 2], [cx + 3, gy - 6], [cx - 8, gy - 1], [cx - 17, gy - 5]]; F.piece(poly(p, { smooth: true }), VEIL, { bev: 3, tex: net }); }
  if (i > 2) { for (const [x, a, l] of [[20, -0.5, 9], [24, -0.9, 7], [16, -0.2, 11]]) F.piece(chain([[cx + x, gy - 1, 1.5], [cx + x + cos(a) * l, gy - 1 + sin(a) * l, 0.8]]), C.tan); }
  return F.frame(cx, gy);
}

// ======================================================= the Bookbinder ===
const leaf = (F, x, y, a, l, w, M = PAGE, o = {}) => { const c = cos(a), q = sin(a), P = (u, v) => [x + c * u - q * v, y + q * u + c * v]; const id = F.piece(poly([P(0, -w), P(l, -w * 0.9), P(l * 0.93, w * 0.2), P(l * 1.02, w), P(0, w)]), M, { bev: 1, ...o }); for (let i = 1; i < 4; i++) line(F, [P(l * 0.16, -w + w * 0.5 * i), P(l * (0.86 - (i % 2) * 0.2), -w * 0.94 + w * 0.5 * i)], 'bone5', id); return id; };
function board(F, P, M = C.crimsonD, o = {}) { // a book's board: leather, a sunk panel, corners, a clasp
  const id = F.piece(poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]), M, { bev: 2, ...o }); line(F, [P(0.12, 0.1), P(0.88, 0.1), P(0.88, 0.9), P(0.12, 0.9), P(0.12, 0.1)], 'crimson8', id); for (const [a, b, c, d] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) F.piece(poly([P(a, b), P(a + c * 0.24, b), P(a, b + d * 0.15)]), C.goldD, { cast: 0 }); { const p = P(0.5, 0.5); F.piece(ell(p, 3.2), C.goldD); F.dot(p[0] - 0.5, p[1] - 0.5, 'gold7'); } return id;
}
function bookbinder(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 4, 1.4, 5, 44, 24), sw = PV(w, k, 1, -5, s * 2), S = sh + (PV(w, k, 5, 2, 5)), B = bx + 4; // stooped
  // the boards on its back, opening as it moves
  const op = PV(w, k, 1, 0.8, 0.42 + s * 0.05), brd = (d, sf) => { const x0 = B - 9 + d * 2, y0 = S - 17, X = d < 0 ? -26 - op * 12 : 13 + op * 15, lift = d < 0 ? -9 * op - 3 : -11 * op; return board(F, (u, v) => [x0 + X * u, y0 + lift * u + v * (52 - u * 3)], C.crimsonD, { shift: sf }); };
  for (let i = 0; i < 5; i++) { const u = i / 4; leaf(F, B - 6, S - 13 + i * 9, -0.5 + u * 0.7 - op * 0.3, 21 + op * 11, 4.6, i % 2 ? PAGED : PAGE, { shift: 1 }); } brd(1, 1); for (let i = 0; i < 6; i++) leaf(F, B - 9, S - 14 + i * 8.4, PI + 0.42 - i * 0.12 + op * 0.2, 27 + op * 9 - i, 4.6, i % 2 ? PAGED : PAGE); brd(-1, 0);
  F.piece(chain([[B - 9, S - 17, 3], [B - 10, S + 8, 3.2], [B - 9, S + 35, 3]]), C.crimson); for (const y of [-10, 2, 14, 27]) F.piece(chain([[B - 12.4, S + y, 1.3], [B - 6, S + y, 1.3]]), C.goldD);
  // the far hand and its needle
  const h1 = PV(w, k, [bx + 23, S - 16], [bx + 38, S + 3], [bx + 23, S + 15 + s]); arm(F, [B + 6, S + 4], h1, { sleeve: PAGED, fore: INKY, r: [4.4, 3.6, 1.8], len: [16, 17], bell: 7, shift: 1, side: 1, hand: INKY, kind: 'claw', hk: 1.8 }); 
  // the habit: rows of leaves from the hem up
  robe(F, cx, hip - 6, gy, 10, 19, C.brownD, { sway: -sw, n: 6, belly: 0.4 });
  for (let r = 0; r < 5; r++) { const y = gy - 11 - r * 10, u = r / 4, ww = 21 - u * 10, n = 7 - (r > 2 ? 1 : 0), x0 = cx - sw * (1 - u) + (B - cx) * u; for (let i = 0; i < n; i++) { const q = (i + (r % 2) * 0.5) / (n - 0.5) * 2 - 1; if (Math.abs(q) > 1.02) continue; leaf(F, x0 + q * ww, y - 3, PI / 2 - q * 0.16 + (hh(i, r) - 0.5) * 0.2 - s * 0.05, 15, 4.4, hh(i, r + 9) < 0.34 ? PAGED : PAGE); } }
  F.piece(chain([[cx - 10, hip - 3, 1.6], [cx + 1, hip - 1, 1.7], [cx + 11, hip - 3, 1.6]]), C.crimson); F.piece(chain([[cx + 4, hip - 1, 1.2], [cx + 6 - s, hip + 13, 1.2], [cx + 5 - s * 2, hip + 25, 1.3]]), C.crimson);
  F.piece(poly([[B - 13, S + 9], [B - 11, S - 1], [B - 3, S - 5], [B + 7, S - 3], [B + 11, S + 5], [B + 9, S + 15], [B - 1, S + 19], [B - 11, S + 17]], { smooth: true }), C.brownD, { bev: 6 }); for (let i = 0; i < 4; i++) leaf(F, B - 9 + i * 5.4, S + 1 + (i % 2), PI / 2 + 0.12 - i * 0.1, 14, 3.8, i % 2 ? PAGED : PAGE);
  // the head: an open book, its spine for a crown
  const hx = B + 8 + (PV(w, k, 0, 4, 0)), hy = S - 11 + (PV(w, k, 0, 1, 0)), v = F.piece(poly([[hx - 7, hy + 9], [hx - 8, hy - 7], [hx, hy - 12], [hx + 8, hy - 7], [hx + 7, hy + 9], [hx, hy + 12]]), VOID, { cast: 0 }); eyes(F, hx + 0.6, hy + 1, { shape: 'column', eye: 'gold0', glow: 'ember2', on: v, flare: k });
  const fl = PV(w, k, 1.6, 3, 0); for (const d of [-1, 1]) { for (let i = 2; i >= 0; i--) F.piece(poly([[hx + d * 1, hy - 14 + i], [hx + d * (9 - i * 1.6 + fl), hy - 8 + i], [hx + d * (11 - i * 2.2 + fl * 1.6), hy + 11 - i], [hx + d * (6 - i * 1.4 + fl), hy + 10 - i], [hx + d * (4 - i * 0.6), hy - 5]]), i ? PAGE : PAGED, { bev: 1.4, shift: d > 0 ? 1 : 0 }); F.piece(poly([[hx, hy - 17], [hx + d * (11 + fl), hy - 11], [hx + d * (14 + fl * 1.8), hy + 12], [hx + d * (11 + fl * 1.6), hy + 13], [hx + d * (8 + fl), hy - 8], [hx, hy - 13]]), C.crimson, { bev: 2, shift: d > 0 ? 1 : 0 }); F.dot(hx + d * (12 + fl * 1.6), hy + 9, 'gold2'); } F.piece(chain([[hx - 1, hy - 15, 2.4], [hx + 1, hy - 15, 2.4]]), C.goldD);
  // the near hand, the thread and the needle between them
  const h2 = PV(w, k, [bx + 1, S - 21], [bx + 33, S + 16], [bx + 13, S + 24]); arm(F, [B - 8, S + 6], h2, { sleeve: PAGE, fore: INKY, r: [5, 4, 2], len: PV(w, k, [15, 16], [21, 21], [15, 16]), bell: 8, side: PV(w, k, -1, 1, 1), hand: INKY, kind: 'claw', hk: 1.9 });
  line(F, sag(h1, h2, PV(w, k, 6, 3, 6), 8), 'blood1'); { const a = PV(w, k, -1.1, 0.1, -0.5); F.piece(chain([[h1[0] - cos(a) * 3, h1[1] - sin(a) * 3, 1.1], [h1[0] + cos(a) * 17, h1[1] + sin(a) * 17, 0.6]]), C.steel); }
  return F.frame(cx, gy);
}
function bookDown(i) { // the leaves come loose, the boards fall to, and a shut book lies there
  const F = new Fig(W, H), cx = CX, gy = GY, h = [58, 42, 24, 11, 11][i], op = [1, 1.1, 0.9, 0.35, 0][i];
  for (let q = 0; q < 5 + i * 4; q++) { const d = hh(q, 3) * 2 - 1, r = 18 + i * 9; leaf(F, cx + d * r, gy - 1 + hh(q, 4) * 4 - 2, hh(q, 5) * 6.28, 9 + hh(q, 6) * 4, 3.4, q % 2 ? PAGE : PAGED, { cast: 0 }); }
  if (i < 3) { for (const d of [-1, 1]) { for (let q = 0; q < 5; q++) leaf(F, cx, gy - 5 - q * h / 5.4, d > 0 ? -0.35 - q * 0.05 * op : PI + 0.35 + q * 0.05 * op, 23 + op * 8 - q, 4.2, q % 2 ? PAGE : PAGED); board(F, (u, v) => [cx + d * (4 + 34 * op * u), gy - h - 4 - 7 * u + v * (h + 2)], C.crimsonD, { shift: d > 0 ? 1 : 0 }); } robe(F, cx, gy - h, gy, 7, 15, C.brownD, { n: 5, jag: 3 }); for (let q = 0; q < 8; q++) leaf(F, cx - 11 + q * 3.2, gy - h + 4 + (q % 3) * h * 0.24, PI / 2 + (hh(q, 8) - 0.5) * 0.8, 13, 4, q % 2 ? PAGE : PAGED);
    if (i < 2) { const hx = cx + 6, hy = gy - h - 8, v = F.piece(ell([hx, hy], 7, 9), VOID, { cast: 0 }); eyes(F, hx, hy, { shape: 'column', eye: 'gold0', glow: 'ember2', dim: i > 0, on: v }); for (const d of [-1, 1]) F.piece(poly([[hx, hy - 15], [hx + d * 12, hy - 8], [hx + d * 16, hy + 12], [hx + d * 10, hy + 12], [hx + d * 7, hy - 5], [hx, hy - 11]]), C.crimson, { bev: 2 }); } }
  else { // lying shut on its side
    const T = gy - 3, k = op * 16; F.piece(poly([[cx - 30, T - 2], [cx + 28, T - 2], [cx + 32, T + 4], [cx - 27, T + 4]]), C.crimsonD, { bev: 2 }); F.piece(poly([[cx - 27, T - 11 - k * 0.2], [cx + 27, T - 11 - k], [cx + 30, T - 1], [cx - 25, T - 1]]), PAGE, { bev: 2, tex: (x, y) => (Math.floor(y) % 2 ? 1 : 0) }); F.piece(poly([[cx - 31, T - 13], [cx + 28, T - 13 - k], [cx + 32, T - 8 - k], [cx - 27, T - 8]]), C.crimson, { bev: 2 }); F.piece(chain([[cx - 29, T - 11, 3], [cx - 27, T + 2, 3]]), C.crimson); for (const x of [-14, 12]) { F.piece(rect(cx + x, T - 13 - k * (0.5 + x / 60), 4, op ? 5 : 17), C.goldD); } F.piece(ell([cx + 1, T - 11 - k * 0.5], 5, 2), C.goldD); }
  return F.frame(cx, gy);
}

// ------------------------------------------------ what they hide in ---
const PIT = mat('ink', 1, 1, 1, 0), EARTH = mat('earth', 6, 7, 7, 8);
function gibbet(i) { // a gallows post with a cage on it; the cage comes down
  const F = new Fig(96, 150), px = 26, G0 = 138, cx = 56; F.piece(ell([px, G0], 14, 4.6), EARTH, FL); F.piece(chain([[px, G0, 3.8], [px + 1, G0 - 118, 3.2]]), C.woodD, { tex: bands(13, 0.4) }); F.piece(chain([[px - 9, G0 - 116, 2.8], [cx + 8, G0 - 119, 2.6]]), C.woodD); F.piece(chain([[px + 1, G0 - 92, 2.2], [px + 21, G0 - 117, 2.2]]), LID); for (const [x, y] of [[-6, 0], [5, 1], [0, 3], [-11, 2]]) F.piece(ell([px + x, G0 + y - 1], 4, 3), C.rock, { bev: 2 });
  const sw = i === 1 ? 7 : 0, top = G0 - 101, X = cx + sw; links(F, i < 2 ? [[cx, G0 - 117], [X, top + 1]] : [[cx, G0 - 117], [cx + (i === 2 ? -4 : 0), G0 - 105]], C.iron, 2.1);
  if (i < 2) { F.piece(ring([X, top + 4], 4, 4, 1.7), RUST); cageBars(F, X, top + 8, top + 66, 17, 12, true); F.piece(chain([[X - 2, top + 63, 8], [X, top + 42, 10], [X + 1, top + 30, 7]]), C.slateD); F.piece(chain([[X - 7, top + 60, 3], [X + 7, top + 46, 3.6], [X + 5, top + 64, 2.6]]), HIDE); F.piece(ell([X + 2, top + 23], 9, 10), C.sack, { bev: 6 }); const v = F.piece(ell([X + 5, top + 24], 4.6, 6.4), VOID, { cast: 0 }); if (i) eyes(F, X + 5, top + 24, { shape: 'halves', eye: 'moss0', glow: 'moss2', on: v }); cageBars(F, X, top + 8, top + 66, 18, 13, false); F.piece(chain([[X - 13, top + 40, 3], [X - 19 - sw * 0.4, top + 56, 2.4], [X - 17, top + 70, 2]]), HIDE); hand(F, [X - 17, top + 71], HIDE, 'claw', 1.6, { k: 1.6 }); }
  return F.frame(px + 22, G0);
}
function creel(i) { // an eel trap as big as a cart, half sunk, a stake through its ring
  const F = new Fig(96, 70), cx = 48, G0 = 60, up = i === 1 ? 3 : 0; F.piece(ell([cx, G0 - 1], 37, 6.4), EARTH, FL); F.piece(chain([[cx - 32, G0 + 1, 1.8], [cx - 34, G0 - 36, 1.6]]), LID); line(F, [[cx - 34, G0 - 29], [cx - 24, G0 - 21 - up]], 'sand6');
  const tex = (x, y) => ((Math.floor((x - cx) / 4) + (Math.floor(y / 3) & 1)) & 1 ? 1 : 0) - (Math.floor(y) % 3 === 0 ? 1 : 0); if (i > 1) F.piece(ell([cx, G0 - 5], 25, 7), PIT, FL);
  if (i < 2) { F.piece(poly([[cx - 28, G0], [cx - 27, G0 - 17 - up], [cx - 14, G0 - 29 - up], [cx + 9, G0 - 31 - up], [cx + 27, G0 - 24 - up], [cx + 33, G0 - 9], [cx + 31, G0]], { smooth: true }), WICK, { bev: 10, tex }); for (const x of [-17, 0, 17]) F.piece(chain([[cx + x - 2, G0, 1.7], [cx + x - 3, G0 - 17, 1.7], [cx + x + 3, G0 - (x ? 27 : 30) - up, 1.6]]), WICKD); F.piece(ell([cx + 27, G0 - 13], 7, 10), WICKD, { bev: 2 }); const v = F.piece(ell([cx + 28, G0 - 12.6], 4.4, 7), VOID, { cast: 0 }); if (i) eyes(F, cx + 28, G0 - 13, { shape: 'far', eye: 'teal0', glow: 'teal2', on: v }); for (const [x, l] of [[-22, 10], [-9, 13], [12, 11], [20, 8]]) F.piece(chain([[cx + x, G0 - 24 - up, 1.4], [cx + x + 1, G0 - 24 + l - up, 1.6], [cx + x - 1, G0 - 20 + l - up, 0.6]]), C.mossD, { cast: 0 }); }
  else { for (const [x, a, l] of [[-28, -2, 25], [-20, -1.9, i === 2 ? 34 : 20], [-9, -1.7, i === 2 ? 30 : 14], [8, -1.4, i === 2 ? 33 : 16], [19, -1.2, i === 2 ? 30 : 21], [28, -0.9, 22]]) F.piece(chain([[cx + x, G0 - 1, 2], [cx + x + cos(a) * l * 0.6, G0 - 1 + sin(a) * l * 0.6, 1.7], [cx + x + cos(a) * l * 1.05 + (a < -1.57 ? -3 : 3), G0 - 1 + sin(a) * l, 1]]), WICK); F.piece(poly([[cx - 35, G0 + 1], [cx - 30, G0 - 11], [cx - 13, G0 - 8], [cx + 3, G0 - 3], [cx + 18, G0 - 9], [cx + 33, G0 - 11], [cx + 37, G0 + 1], [cx, G0 + 4]]), WICK, { bev: 5, tex }); }
  return F.frame(cx, G0);
}
function scarecrow(i) { // a scarecrow on its pole. Then only the hole the pole stood in
  const F = new Fig(110, 118), cx = 54, G0 = 106; F.piece(ell([cx, G0], 15, 4.4), EARTH, FL); if (i > 1) { F.piece(ell([cx, G0], 7, 2.6), PIT, FL); for (const [x, y] of [[-12, 1], [9, 2], [13, -1], [-8, 3]]) F.piece(ell([cx + x, G0 + y], 3.4, 2.2), mat('ink', 4, 5, 3, 2), { cast: 0 }); straw(F, cx - 5, G0 + 1, PI, 6, 14, 0.5); straw(F, cx + 8, G0 + 2, 0.2, 5, 11, 0.6); if (i === 2) straw(F, cx, G0 - 5, -PI / 2, 9, 20, 1.2); return F.frame(cx, G0); }
  const tl = i ? 0.09 : 0.05, ty = G0 - 58; F.piece(chain([[cx, G0, 2.4], [cx + 1, ty, 2.6], [cx + 2, ty - 28, 1.8]]), LID, { tex: bands(9, 0.4) }); F.piece(chain([[cx - 35, ty - (i ? 4 : 0), 2], [cx + 35, ty + (i ? 3 : 0), 2]]), LID);
  for (const d of [-1, 1]) { const y = ty + d * (i ? 3.4 : 0); F.piece(poly([[cx + d * 7, ty - 5], [cx + d * 32, y - 5], [cx + d * 34, y + 4], [cx + d * 25, y + 13], [cx + d * 20, y + 6], [cx + d * 14, y + 12], [cx + d * 8, ty + 6]]), C.char, { bev: 3 }); straw(F, cx + d * 33, y, d > 0 ? 0.1 : PI - 0.1, 6, 10, 0.8); }
  robe(F, cx, ty - 3, ty + 34, 11, 15, C.char, { n: 6, jag: 7 }); straw(F, cx + 2, ty + 3, PI / 2, 5, 8, 0.7); F.piece(chain([[cx - 11, ty + 13, 1.6], [cx + 11, ty + 13, 1.6]]), C.rope);
  const hx = cx + 1 + tl * 30, hy = ty - 13; F.piece(ell([hx, hy], 10.6, 11.6, tl), C.sack, { bev: 7 }); const v = F.piece(poly([[hx + 1, hy - 8], [hx + 5, hy - 5], [hx + 7, hy + 2], [hx + 3, hy + 6], [hx + 1, hy]]), VOID, { cast: 0 }); if (i) eyes(F, hx + 3, hy - 1, { shape: 'candle', eye: 'gold0', glow: 'ember1', on: v }); F.piece(poly([[hx - 18, hy - 6], [hx - 9, hy - 9], [hx - 8, hy - 18], [hx + 5, hy - 23], [hx + 9, hy - 10], [hx + 18, hy - 9], [hx + 9, hy - 5], [hx - 9, hy - 4]]), mat('shroud', 5, 6, 7, 8), { bev: 4 }); 
  return F.frame(cx, G0);
}
function saltcairn(i) { // a hump of salt the wind has built round something
  const F = new Fig(90, 78), cx = 44, G0 = 66; F.piece(ell([cx, G0 - 1], 36, 6), mat('cloth', 3, 4, 5, 6), FL);
  if (i < 2) { F.piece(poly([[cx - 27, G0], [cx - 22, G0 - 18], [cx - 13, G0 - 34], [cx - 3, G0 - 47], [cx + 8, G0 - 43], [cx + 17, G0 - 25], [cx + 27, G0]], { smooth: true }), SALT, { bev: 12 }); if (i) for (const p of [[[cx - 2, G0 - 44], [cx + 2, G0 - 32], [cx - 4, G0 - 22], [cx + 3, G0 - 11], [cx, G0 - 1]], [[cx + 2, G0 - 32], [cx + 12, G0 - 26]], [[cx - 4, G0 - 22], [cx - 14, G0 - 17]]]) line(F, p, 'ink2'); for (const [x, y, a, l] of [[-20, 0, -2.2, 17], [-13, -9, -1.9, 19], [18, 0, -0.9, 18], [12, -13, -1.1, 17], [-6, -30, -1.8, 13], [5, -33, -1.3, 12], [-25, 0, -2.6, 9], [25, 0, -0.6, 10], [2, 1, -1.5, 13], [-9, 1, -1.8, 9]]) spar(F, cx + x, G0 + y, a, l, 2.8, hh(x, 4) < 0.4 ? SALTD : SALT); }
  else { F.piece(ell([cx, G0 - 4], 17, 5.6), PIT, FL); for (const d of [-1, 1]) { const h = i === 2 ? 30 : 17; F.piece(poly([[cx + d * 30, G0 + 1], [cx + d * 27, G0 - h * 0.6], [cx + d * 20, G0 - h], [cx + d * 14, G0 - h * 0.5], [cx + d * 13, G0 + 1]]), SALT, { bev: 5 }); for (const [x, a, l] of [[16, -1.4, 15], [23, -1.0, 19], [30, -0.6, 11]]) spar(F, cx + d * x, G0, d > 0 ? a : PI - a, l * (i === 2 ? 1.2 : 0.8), 2.8, x === 23 ? SALTD : SALT); } for (let q = 0; q < 7; q++) spar(F, cx - 26 + q * 9, G0 + 3 + (q % 2) * 2, hh(q, 3) * 6.28, 6, 2, SALTD, { cast: 0 }); }
  return F.frame(cx, G0);
}
function lectern(i) { // a chained book on a stand, as tall as the reader was
  const F = new Fig(90, 92), cx = 45, G0 = 74, D = C.woodD; if (i > 1) { for (let q = 0; q < 9; q++) leaf(F, cx - 30 + q * 7, G0 + 2 + (q % 3) * 2 - 2, hh(q, 5) * 6.28, 10, 3.4, q % 2 ? PAGE : PAGED, { cast: 0 }); F.piece(poly([[cx - 15, G0], [cx - 11, G0 - 6], [cx + 11, G0 - 6], [cx + 15, G0]]), D, { bev: 2 }); F.piece(chain([[cx, G0 - 5, 4], [cx + 1, G0 - 20, 3.6], [cx - 2, G0 - 24, 2]]), D); if (i === 3) { F.piece(poly([[cx + 12, G0 - 1], [cx + 18, G0 - 15], [cx + 37, G0 - 9], [cx + 32, G0 + 3]]), C.wood, { bev: 2 }); links(F, sag([cx + 2, G0 - 20], [cx + 23, G0 - 5], 3, 8), C.iron, 1.7); } else for (let q = 0; q < 8; q++) leaf(F, cx + (hh(q, 6) - 0.5) * 50, G0 - 26 - hh(q, 7) * 34, hh(q, 8) * 6.28, 11, 3.6, q % 2 ? PAGE : PAGED, { cast: 0 }); return F.frame(cx, G0); }
  const o = i ? 5 : 0; F.piece(poly([[cx - 15, G0], [cx - 11, G0 - 6], [cx + 11, G0 - 6], [cx + 15, G0]]), D, { bev: 2 }); F.piece(chain([[cx, G0 - 5, 4], [cx, G0 - 34, 3.6]]), D); F.piece(ell([cx, G0 - 19], 6, 3), C.wood); F.piece(poly([[cx - 20, G0 - 34], [cx + 20, G0 - 34], [cx + 24, G0 - 28], [cx - 24, G0 - 28]]), C.wood, { bev: 2 });
  for (const d of [-1, 1]) { F.piece(poly([[cx, G0 - 36], [cx + d * 25, G0 - 39 - o], [cx + d * 23, G0 - 61 - o * 1.6], [cx, G0 - 57]]), C.crimsonD, { bev: 2, shift: d > 0 ? 1 : 0 }); for (let q = 0; q < 2 + i; q++) { const u = q * 2.4 * (i ? 1.7 : 1), id = F.piece(poly([[cx, G0 - 38], [cx + d * (22 - q), G0 - 42 - o - u], [cx + d * (20 - q), G0 - 62 - o - u], [cx + d * 9, G0 - 62 - u], [cx, G0 - 57]]), PAGE, { bev: 2, shift: d > 0 ? 1 : 0 }); if (q === 1 + i) for (let l = 0; l < 5; l++) line(F, [[cx + d * 4, G0 - 55 + l * 3.4 - u * 0.4], [cx + d * (17 - (l % 2) * 4), G0 - 57 + l * 3.4 - o * 0.7 - u]], 'bone5', id); } } if (i) { F.piece(ell([cx, G0 - 47], 3.4, 9), C.hot, { cast: 0 }); }
  links(F, sag([cx + 20, G0 - 36], [cx + 5, G0 - 14], 5, 9), C.iron, 1.7); return F.frame(cx, G0);
}
// ------------------------------------------------- what they throw ---
function wcage() { const F = new Fig(50, 78), cx = 25; F.piece(ring([cx, 6], 4.6, 4.6, 1.8), RUST); cageBars(F, cx, 11, 70, 19, 15, true); cageBars(F, cx, 11, 70, 20, 16, false); return F.frame(cx, 72); }
const weel = (i) => { const F = new Fig(40, 18), p = []; for (let q = 0; q <= 8; q++) p.push([4 + q * 3.7, 9 + sin(q * 0.95 + i * PI / 2) * 3.2 * (1 - q * 0.06)]); eel(F, p, 2.6); return F.frame(20, 9); };
const wsickle = (i) => { const F = new Fig(44, 44); sickle(F, [22 - cos(i * PI / 4) * 8 + sin(i * PI / 4) * 10, 22 - sin(i * PI / 4) * 8 - cos(i * PI / 4) * 10], i * PI / 4, 1.05); return F.frame(22, 22); };
const wpage = (i) => { const F = new Fig(26, 20), q = [1, 0.55, 0.2, 0.55][i]; const id = F.piece(poly([[4, 10 - 6 * q], [21, 9 - 7 * q], [22, 10 + 6 * q], [5, 11 + 7 * q]]), i === 2 ? PAGED : PAGE, { bev: 1 }); if (q > 0.4) for (let l = 0; l < 3; l++) line(F, [[7, 8 + (l - 0.6) * 4 * q], [18, 7.4 + (l - 0.6) * 4 * q]], 'bone5', id); return F.frame(13, 10); };

// ---------------------------------- the first moments of an end, from the standing frame's own pixels ---
const blank = () => ({ w: W, h: H, ax: CX, ay: GY, px: new Int16Array(W * H).fill(-1) });
const over = (A, B) => { const o = { ...A, px: A.px.slice() }; for (let i = 0; i < o.px.length; i++) if (B.px[i] >= 0) o.px[i] = B.px[i]; return o; };
const sunk = (f, d) => { const o = blank(); for (let y = 0; y < GY + 2 - d; y++) for (let x = 0; x < W; x++) o.px[(y + d) * W + x] = f.px[y * W + x]; return o; }; // its legs go from under it
const waistCut = (x) => GY - 47 + Math.round(sin(x * 0.7) * 2 + (x - CX) * 0.3); // where the Bride breaks across
function topOff(f, dx, dy, rot, keep) { // what is above the cut, turned about the cut and moved; keep: the skirt under it stays
  const o = blank(), px = CX + 4, py = GY - 47, c = cos(rot), q = sin(rot); if (keep) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y >= waistCut(x)) o.px[y * W + x] = f.px[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - px - dx, Y = y - py - dy, u = Math.round(px + X * c + Y * q), v = Math.round(py - X * q + Y * c); if (u >= 0 && v >= 0 && u < W && v < waistCut(u) && y < GY + 3 && f.px[v * W + u] >= 0 && x < W && x >= 0) o.px[y * W + x] = f.px[v * W + u]; }
  return o;
}
const ends = {
  gibbeted: (i) => (i ? cageDown(i) : sunk(gibbeted(0), 16)), eelkeeper: (i) => (i < 2 ? over(sunk(eelkeeper(0), 12 + i * 20), eelsOut(i)) : creelDown(i)), fieldhand: strawDown,
  saltbride: (i) => (i === 0 ? topOff(saltbride(0), 5, 2, 0.12, true) : i === 1 ? topOff(saltbride(0), 24, 16, 0.75, true) : i === 2 ? over(saltDown(2), topOff(saltbride(0), 34, 41, 1.5, false)) : saltDown(i)), bookbinder: (i) => (i ? bookDown(i) : sunk(bookbinder(0), 14)),
};
function eelsOut(i) { const F = new Fig(W, H); for (let q = 0; q < 5; q++) { const d = q % 2 ? 1 : -1, r = 24 + i * 16 + q * 4, p = []; for (let z = 0; z <= 6; z++) { const u = z / 6; p.push([CX + d * (6 + r * u), GY - 10 * (1 - u) ** 2 + 1 + q * 1.2 + sin(u * 8 + q + i) * 2]); } eel(F, p, 2.4, q % 2 ? EEL : C.scale); } return F.frame(CX, GY); }

const SETS = { gibbeted, eelkeeper, fieldhand, saltbride, bookbinder };
const mon_wilds = {}, four = (f) => () => [0, 1, 2, 3].map(f);
for (const [id, fn] of Object.entries(SETS)) { const r = reactions(() => fn(0), 0.8); mon_wilds[`${id}_walk`] = () => HALF.map((t) => fn(t)); mon_wilds[`${id}_attack`] = () => blow(fn); mon_wilds[`${id}_hit`] = r.hit; mon_wilds[`${id}_die`] = r.die; mon_wilds[`${id}_end`] = () => [0, 1, 2, 3, 4].map(ends[id]); }
export default { mon_wilds, arrive: { gibbet: four(gibbet), creel: four(creel), scarecrow: four(scarecrow), saltcairn: four(saltcairn), lectern: four(lectern), wcage: () => [wcage()], weel: four(weel), wsickle: () => [0, 1, 2, 3, 4, 5, 6, 7].map(wsickle), wpage: four(wpage) } };
export { eel, sickle, spar, straw, leaf, cageBars, RUST, RUSTD, SALT, SALTD, PAGE, PAGED, WICK, WICKD, EARTH, PIT }; // round 199: for models/hunt.mjs
