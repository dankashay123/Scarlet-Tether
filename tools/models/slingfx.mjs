// Round 252: what the Ossuarist throws, drives in and sets down (sheet `slingfx`), in inked pieces: bones out of the
// charnel vaults, lead, leaded glass and the casket the lights are kept in.
//   fly (anchor in the middle): knuckle 8 (plain, one a set, one a premium skin) · great 8 · lead 8 · shard 16 headings ·
//   boxfly 8 · jaw 8 · skull 8 · bola 8 · glass 2 · die 6 · coin 6 · seed 4 · sliver 8 (1 to 8 in a foe)
//   stand (anchor at the foot): stake 8 · post 3 · wall 15 · box 4 · rib 20 · tree 7; flat: seal 4 · face 6 · floorglass 2
import { Fig, chain, ell, poly, rect, ring, join, cut, both, half, smooth, mat, glow, C, sin, cos, PI, skullAt } from './kit.mjs';
import { IDX, FINE } from '../palette.mjs';

const { hypot, abs, round, floor, max, min, atan2 } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const B = (r, a = 0, b = 1, c = 3, d = 5) => mat(r, a, b, c, d, min(8, d + 1), { bright: 1, shiny: 1 });
// Old ivory, a step paler than the bones that lie about: it has to stand out on a dark floor.
const IV = mat('bone', 0, 0, 1, 3, 5), IVD = mat('bone', 1, 2, 3, 5, 6), ASH = mat('iron', 0, 0, 1, 3, 5), LEAD = mat('slate', 0, 1, 3, 5, 6, { shiny: 1 }), LEADD = mat('slate', 3, 4, 6, 7, 8), WIRE = B('gold', 0, 1, 3, 5), RED = B('blood', 0, 1, 3, 5), LEAF = B('blood', 0, 2, 3, 5), AMB = glow('ember', 0, 1, 3), HOT = glow('gold', 0, 1, 3), BLK = mat('ink', 8, 7, 5, 3), DARK = mat('shroud', 6, 6, 7, 8), LIME = glow('flame', 0, 2, 4), TEAL = B('teal', 0, 1, 3, 5), VIO = B('violet', 0, 2, 4, 6), HORN = mat('shroud', 3, 4, 6, 7);
const RAIN = ['violet', 'ember', 'gold', 'sea', 'holy', 'violet', 'rose'].map((r) => B(r, 0, 1, 3, 5));
const hash = (...v) => { let h = 2166136261; for (const q of v) { h ^= round(q * 97) + 0x9e37; h = Math.imul(h, 16777619); h ^= h >>> 13; } return ((h >>> 0) % 9973) / 9973; };
const air = (F, pts, c) => F.line(pts, c, null); // a thread or a glint with nothing behind it
const at = (p, a) => (l, n = 0) => [p[0] + cos(a) * l - sin(a) * n, p[1] + sin(a) * l + cos(a) * n];
const fr = (w, h, ax, ay, fn) => { const F = new Fig(w, h); F.light = false; fn(F); return F.frame(ax, ay); };
// Along a heading, foreshortened up and down the screen like every weapon in flight.
const turned = (i, size, len, fn) => fr(size, size, size / 2, size / 2, (F) => { const a = i / 16 * PI * 2, x = cos(a), y = sin(a) * 0.55, l = hypot(x, y); fn(F, at([size / 2, size / 2], atan2(y / l, x / l)), len * (0.62 + 0.38 * abs(x))); });
// Tumbling flat to the view: n frames, one whole turn.
const spun = (i, n, size, fn) => fr(size, size, size / 2, size / 2, (F) => { const a = i / n * PI * 2 + 0.3; fn(F, at([size / 2, size / 2], a), a, i); });

// --------------------------------------------------------------- knuckles ---
// A knucklebone: two knobs at either end, one end the heavier, a waist between. k its size.
const knob = (q, k = 1) => join(ell(q(-2.9 * k, -1.7 * k), 2 * k), ell(q(-2.9 * k, 1.7 * k), 2.1 * k), ell(q(3 * k, -1.4 * k), 1.75 * k), ell(q(3 * k, 1.5 * k), 1.75 * k), chain([[...q(-2.6 * k), 2.1 * k], [...q(0.3 * k), 1.6 * k], [...q(2.8 * k), 1.8 * k]]));
const bone = (F, q, M = IV, k = 1, o = {}) => { const id = F.piece(knob(q, k), M, { bev: 1.7 * k, ...o }); const [x, y] = q(-0.2 * k, 0.4 * k); F.dot(x, y, M.ramp === 'bone' ? 'bone3' : M.t[3], id); return id; };
const wrap = (F, q, u, w, M, id, th = 0.8) => F.piece(chain([[...q(u, -w), th], [...q(u, w), th]]), M, { cast: 0 });
const KNUCKLE = {
  // A picked bone, the napkin still round it (round 282).
  fbones: (F, q) => { bone(F, q, IV, 1.15); wrap(F, q, -0.2, 1.8, C.crimson, 0, 1); },
  // The Keeper's: undyed linen bound round it, a cap of tin.
  vaultcoat: (F, q) => { bone(F, q); wrap(F, q, -0.2, 1.7, C.linen, 0, 1); F.piece(ell(q(3.4), 1.5, 1.9), C.steel, { cast: 0 }); },
  // An iron nail driven through it.
  stakes: (F, q) => { F.piece(poly([q(1.2, -6.4), q(1.3, 3), q(0, 8.6), q(-1.3, 3), q(-1.2, -6.4)]), C.steel, { cast: 0 }); bone(F, q, IV, 0.9); F.piece(chain([[...q(-1.9, -6.2), 1.1], [...q(1.9, -6.2), 1.1]]), C.iron, { cast: 0 }); },
  // A light sealed in gold and glass.
  lights: (F, q, a) => { F.piece(knob(q, 1.06), WIRE, { bev: 1.4 }); F.piece(poly([q(-2.8, -1.4), q(0, -1.1), q(2.8, -1.2), q(2.8, 1.2), q(0, 1.1), q(-2.8, 1.5)]), AMB, { cast: 0, line: false }); wrap(F, q, 0, 1.3, C.goldD, 0, 0.5); },
  // A chip of a shoulder blade.
  bonewall: (F, q) => { const id = F.piece(poly([q(-5, -0.8), q(-2, -3), q(3.6, -4), q(5, 0.4), q(1.6, 4.2), q(-1.8, 2.2)]), ASH, { bev: 1.6 }); F.line([q(-3.6, -0.6), q(3, -0.4)], 'white', id); F.line([q(-2, 1), q(2, 2)], 'iron4', id); },
  // A finger bone, a red thread flying from it.
  rattle: (F, q, a, i) => { const s = i % 2 ? 1 : -1; air(F, [q(-1.6, 1), q(-4.6, 3 * s), q(-6.6, 3.4 * s), q(-8.6, 1.6 * s)], 'blood1'); F.piece(join(chain([[...q(-4.4), 1.9], [...q(-1.2), 1.2], [...q(2.6), 1.2], [...q(4.2), 1.6]])), IV, { bev: 1.4 }); wrap(F, q, -1.4, 1.3, RED, 0, 0.7); wrap(F, q, 0.6, 1.1, RED, 0, 0.5); },
  // A bone die, worn round.
  dice: (F, q) => { const id = F.piece(poly([q(-4, -4), q(4, -4), q(4, 4), q(-4, 4)], { r: 1.2 }), IV, { bev: 1.6 }); for (const [u, v] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [-2, 0], [2, 0]]) F.dot(...q(u, v), 'crimson2', id); },
  // A seed in its red coat, a leaf already out.
  sowing: (F, q) => { F.piece(poly([q(-3, -0.4), q(-6, -3.4), q(-8.4, -2), q(-6.4, 0.4)]), B('pine', 0, 1, 3, 5), { cast: 0 }); const id = F.piece(poly([q(-4, 0), q(-1.6, -3), q(2.2, -2.8), q(5.2, 0), q(2.2, 2.8), q(-1.6, 3)], { smooth: true }), RED, { bev: 1.8 }); F.line([q(-3, -0.4), q(3.6, -0.2)], 'blood5', id); },
  // The premium skins. Light feathers on a bone; black in a gold ring; every colour; green fire; a small sun; white and
  // sea glass in a set ring; charred, still burning inside.
  enlightened: (F, q) => { for (const s of [1, -1]) F.piece(poly([q(-1, s * 0.6), q(-4.6, s * 4.2), q(-7.4, s * 4.8), q(-5.6, s * 1.6)]), VIO, { cast: 0, bev: 1 }); bone(F, q, mat('cloth', 0, 0, 1, 3, 5)); wrap(F, q, 0.2, 2, WIRE, 0, 0.8); },
  void: (F, q) => { F.piece(knob(q, 1.24), WIRE, { bev: 1 }); const id = F.piece(knob(q, 0.86), BLK, { bev: 1.6, cast: 0, line: false }); F.line([q(-3.4, 1), q(-1, -0.2), q(1.4, 0.6), q(3.4, -0.8)], 'rose1', id); },
  psychedelic: (F, q) => { bone(F, q, RAIN[1], 1.1); const K = knob(q, 1.1), on = F.n; [0, 2, 3, 4, 5, 6].forEach((m, k) => { const u = -5 + k * 1.75; F.piece(both(K, poly([q(u, -6), q(u + 1.8, -6), q(u + 1.8, 6), q(u, 6)])), RAIN[m], { cast: 0, line: false, bev: 1.4 }); }); F.dot(...q(-3.4, -2), 'white'); },
  dread: (F, q) => { for (const [l, n] of [[-8.4, -1], [-7, 2.4], [-6.4, -3.2]]) F.piece(poly([q(-1.6, -2 + n * 0.3), q(l, n), q(-1.6, 2 + n * 0.3)]), LIME, { cast: 0 }); const id = bone(F, q); F.line([q(-3, 0), q(-0.6, 0.6), q(2.4, -0.4)], 'flame2', id); },
  radiant: (F, q) => { for (let k = 0; k < 8; k++) { const a = k * PI / 4, r = k % 2 ? 5.4 : 7.2; F.piece(poly([q(cos(a - 0.4) * 2.6, sin(a - 0.4) * 2.6), q(cos(a) * r, sin(a) * r), q(cos(a + 0.4) * 2.6, sin(a + 0.4) * 2.6)]), C.gold, { cast: 0 }); } bone(F, q, B('gold', 0, 0, 1, 3), 0.86); },
  // Round 272: a bud in blossom; a fist; a square with nothing in it; a porcelain joint on its thread.
  elegy: (F, q) => { F.piece(poly([q(-3, 0.6), q(-7, 2.8), q(-8, 0.4), q(-5, -0.8)]), B('pine', 0, 1, 3, 5), { cast: 0 }); for (let k = 0; k < 5; k++) { const a = k * PI * 0.4; F.piece(ell(q(cos(a) * 3, sin(a) * 3), 2.5, 2.3), mat('rose', 0, 0, 1, 3), { cast: 0 }); } F.dot(...q(0, 0), 'gold0'); F.dot(...q(1, 0), 'gold1'); },
  throng: (F, q) => { const M = mat('rot', 0, 1, 3, 5); F.piece(chain([[...q(-7), 1.7], [...q(-2), 2.2]]), M); F.piece(ell(q(1.6), 4, 3.6), M, { bev: 2 }); for (let k = 0; k < 4; k++) F.piece(chain([[...q(3.4, -2.7 + k * 1.8), 1.1], [...q(5, -2.5 + k * 1.7), 0.9]]), M, { cast: 0 }); },
  unmade: (F, q) => { F.piece(poly([q(-3.8, -3.8), q(3.8, -3.8), q(3.8, 3.8), q(-3.8, 3.8)]), mat('ink', 1, 1, 0, 0), { flat: true, line: 'white' }); F.piece(poly([q(-7.8, -1.2), q(-5.8, -1.2), q(-5.8, 0.8), q(-7.8, 0.8)]), mat('ink', 1, 1, 0, 0), { flat: true, line: 'white', cast: 0 }); },
  puppet: (F, q, a, i) => { const s = i % 2 ? 1 : -1; air(F, [q(-3, 0), q(-5.4, 2.4 * s), q(-8, 2.6 * s)], 'blood1'); const id = F.piece(ell(q(0), 4.4, 4.2), mat('cloth', 0, 0, 1, 3, 5), { bev: 2.6 }); F.line([q(-2, -2.4), q(0, 0), q(-0.6, 2.6)], 'ink2', id); F.piece(ell(q(0.8, 0), 1.1), C.gold, { cast: 0 }); },
  divine: (F, q) => { bone(F, q, mat('cloth', 0, 0, 1, 3, 5), 1.08); F.piece(poly([q(-2, -0.7), q(2, -0.7), q(2, 0.8), q(-2, 0.8)]), glow('sea', 0, 1, 3), { cast: 0, line: false }); F.piece(ring(q(0), 1.8, 4.6, 1.1, atan2(q(1)[1] - q(0)[1], q(1)[0] - q(0)[0])), WIRE, { cast: 0 }); },
  demonic: (F, q) => { for (const s of [1, -1]) F.piece(poly([q(2.6, s * 1.4), q(4.4, s * 4.8), q(1.4, s * 3)]), HORN, { cast: 0 }); const id = bone(F, q, HORN, 1.12); F.line([q(-4, -1), q(-1.6, 0.4), q(0.6, -0.4), q(3.6, 0.8)], 'ember0', id); F.line([q(-4, 0.2), q(-1.6, 1.4), q(1, 0.6)], 'ember2', id); },
};
const knuckle = (id) => (i) => spun(i, 8, 20, (F, q, a) => (KNUCKLE[id] ? KNUCKLE[id](F, q, a, i) : bone(F, q)));
// The leaded knuckle: twice the size, two straps of lead with a rivet each.
const great = (i) => spun(i, 8, 34, (F, q) => { const id = bone(F, q, IV, 2.1); F.fold([q(-7, 1), q(-3, 1.6)], 1, id); for (const u of [-2.4, 2]) { F.piece(poly([q(u - 1.3, -4), q(u + 1.3, -4), q(u + 1.3, 4), q(u - 1.3, 4)]), LEAD, { cast: 0 }); F.dot(...q(u, 0), 'slate0'); } });
// A ball of lead, letters cut round it and a band struck through: they go round as it rolls.
const LET = [['aa.', 'a.a', 'aa.', 'a..'], ['a.a', 'a.a', '.a.', '.a.'], ['aaa', '.a.', '.a.', 'aaa'], ['a..', 'aaa', 'a..', 'aa.']];
const lead = (i) => fr(18, 18, 9, 9, (F) => { const id = F.piece(ell([9, 9], 7, 7), LEAD, { bev: 5 }), a = i / 8 * PI * 2; for (const y of [5, 13]) F.line([[2, y], [5, y + 1], [12, y + 1], [16, y]], 'slate5', id); for (let k = 0; k < 5; k++) { const t = a + k / 5 * PI * 2, x = 9 + sin(t) * 6.2; if (cos(t) < 0.25) continue; LET[k % 4].forEach((r, j) => { for (let q = 0; q < 3; q++) if (r[q] === 'a' && (cos(t) > 0.6 || q !== 1)) { F.dot(x - 1.5 + q * (cos(t) > 0.6 ? 1 : 0.6), 7.2 + j, 'slate7', id); } }); } F.dot(6, 4, 'white', id); F.dot(7, 4, 'white', id); F.dot(5, 5, 'white', id); });
const shard = (i) => turned(i, 20, 13, (F, q, L) => { const f = L / 2, id = F.piece(poly([q(-f, -0.6), q(-f * 0.5, -1.9), q(f * 0.2, -1.6), q(f, 0), q(f * 0.1, 1.5), q(-f * 0.7, 1.7), q(-f * 0.6, 0.4)]), IV, { bev: 1.2 }); F.line([q(-f * 0.4, 0.2), q(f * 0.5, 0.2)], 'bone3', id); });

// ----------------------------------------------------------------- stakes ---
// A shin bone sharpened at both ends and bound with nails and red thread. 0 to 2 driven up, 3 standing, 4 struck, 5 to 7
// breaking. A crumb of broken paving round its foot.
const FOOT = (F, x, y, w) => { for (const [dx, dy, r] of [[-w, 0.2, 1.7], [w, 0.4, 1.6], [-w * 0.45, 1.6, 1.8], [w * 0.5, 1.7, 1.5]]) F.piece(poly([[x + dx - r * 1.3, y + dy + 0.6], [x + dx - r * 0.3, y + dy - r], [x + dx + r * 1.2, y + dy - r * 0.2], [x + dx + r * 0.8, y + dy + r * 0.8]]), C.stoneD, { cast: 0 }); };
const shaft = (x, y0, y1, w) => poly([[x - w * 0.86, y1], [x - w * 0.62, y0 + (y1 - y0) * 0.55], [x - w * 0.9, y0 + 9], [x - w * 1.5, y0 + 6.4], [x - w * 0.7, y0 + 4], [x + 0.6, y0 - 1], [x + w * 0.9, y0 + 4.4], [x + w * 1.4, y0 + 7], [x + w * 0.8, y0 + 9.6], [x + w * 0.6, y0 + (y1 - y0) * 0.55], [x + w * 0.9, y1]]);
const stake = (i) => fr(26, 52, 13, 47, (F) => { const hot = i === 4;
  if (i < 5) { const h = [14, 30, 44, 41, 41][i], M = hot ? mat('bone', 0, 0, 0, 1, 3) : IV, y0 = 47 - h, id = F.piece(half(shaft(13, y0, max(y0 + 41, 50), 3.6), (x, y) => y - 47.4), M, { bev: 2 }); F.line([[12, y0 + 8], [12, min(44, y0 + 32)]], hot ? 'white' : 'bone0', id); F.line([[14.6, y0 + 12], [14.6, min(45, y0 + 26)]], 'bone4', id);
    for (const [y, m] of [[15, RED], [17.4, RED], [26, C.iron]]) if (y0 + y < 44) F.piece(chain([[10, y0 + y + 0.6, 1.1], [16, y0 + y - 0.4, 1.1]]), m, { cast: 0 }); if (y0 + 17 < 40) F.line([[16, y0 + 17], [17.6, y0 + 20], [17, y0 + 24]], 'blood1', null); if (y0 + 26 < 44) for (const s of [-1, 1]) F.piece(chain([[13 + s * 3, y0 + 25.8, 0.9], [13 + s * 6.4, y0 + 24, 0.5]]), C.steel, { cast: 0 });
    if (hot) for (const [x, y] of [[5, 12], [21, 10], [4, 22], [22, 24], [7, 5], [19, 4]]) air(F, [[x, y], [x + (x < 13 ? -2 : 2), y - 1]], 'gold0');
    if (i < 3) for (const [x, y, r] of [[5, 41 - i * 3, 1.4], [21, 40 - i * 4, 1.6], [8, 36 - i * 5, 1]]) F.piece(poly([[x - r, y], [x, y - r], [x + r, y + 0.4], [x, y + r]]), C.stoneD, { cast: 0 }); }
  else { const t = i - 5; F.piece(poly([[9.6, 47], [10, 39], [11.4, 34 + t], [12.6, 37 + t], [14, 33 + t * 1.4], [15.4, 38], [16.2, 47]]), IV, { bev: 2 }); F.piece(chain([[10, 41, 1.1], [16, 40.4, 1.1]]), C.iron, { cast: 0 });
    const P = [[13, 8, 0.2, 6], [9, 20, -0.7, 5], [18, 24, 0.9, 5], [7, 32, 2.2, 3.6], [20, 14, -0.4, 3.4]]; for (const [x, y, a, l] of P.slice(0, 5 - t)) { const q = at([13 + (x - 13) * (1 + t * 0.55), y + t * t * 4 - 2], a + PI / 2 + t * 0.7); F.piece(poly([q(-l), q(-l * 0.4, -2.2), q(l), q(l * 0.1, 2)]), t > 1 ? IVD : IV, { cast: 0, bev: 1.4 }); } }
  FOOT(F, 13, 47, 6.6); });

// ------------------------------------------------------------- the four posts ---
// Gilded cathedral posts: a stepped base, a turned shaft, a niche with a light and a pinnacle.
const post = (i) => fr(40, 100, 20, 94, (F) => { const br = i === 2, Y = 94;
  F.piece(ell([20, Y - 1.6], 12.6, 4), C.goldD); F.piece(ell([20, Y - 5], 10, 3.4), C.gold); F.piece(poly([[12.6, Y - 6], [13.6, Y - 14], [26.4, Y - 14], [27.4, Y - 6]]), C.gold, { bev: 3 }); F.piece(chain([[12.8, Y - 14.6, 1.6], [27.2, Y - 14.6, 1.6]]), C.goldD, { cast: 1 });
  const top = br ? 46 : 14, id = F.piece(br ? poly([[15.4, 80], [15.2, 52], [17.6, 47], [19.4, 52], [21.6, 44], [23, 50], [24.8, 47], [24.6, 80]]) : poly([[15.4, 80], [15.4, 42], [24.6, 42], [24.6, 80]]), C.gold, { bev: 3.4 });
  for (let y = 78; y > (br ? 54 : 46); y -= 6) F.line([[15, y], [18, y - 1.6], [24, y - 5]], 'gold5', id); for (let y = 77; y > (br ? 54 : 46); y -= 6) F.line([[16, y - 1], [19, y - 2.6]], 'gold0', id);
  F.piece(chain([[14, 62, 1.8], [26, 62, 1.8]]), C.goldD, { cast: 1 }); F.piece(ell([20, 62], 2, 2), RED, { cast: 0 });
  if (!br) { F.piece(chain([[13, 42.6, 1.8], [27, 42.6, 1.8]]), C.goldD); F.piece(poly([[13.6, 41], [13.6, 26], [26.4, 26], [26.4, 41]]), C.gold, { bev: 2 }); F.piece(poly([[16.4, 40], [16.4, 32], [20, 27.6], [23.6, 32], [23.6, 40]]), i ? HOT : AMB, { cast: 0 }); F.line([[20, 28], [20, 40]], 'gold6');
    F.piece(poly([[11.6, 26.4], [20, 12], [28.4, 26.4]]), C.gold, { bev: 2.4 }); F.line([[15, 24], [20, 16], [25, 24]], 'gold5'); for (const x of [12.4, 27.6]) { F.piece(poly([[x - 1.8, 28], [x, 17.6], [x + 1.8, 28]]), C.goldD, { cast: 0 }); F.piece(ell([x, 17], 1.2), C.gold, { cast: 0 }); } F.piece(chain([[20, 13, 1.2], [20, 5, 0.8]]), C.gold, { cast: 0 }); F.piece(chain([[17, 8, 0.8], [23, 8, 0.8]]), C.gold, { cast: 0 }); }
  else { for (const [x, y, a, k] of [[9, 40, -0.7, 1], [30, 30, 0.8, 1.1], [18, 22, 0.3, 1.2], [33, 52, 1.6, 0.7], [6, 58, 2, 0.7]]) { const q = at([x, y], a); F.piece(poly([q(-5 * k, -2.4 * k), q(3 * k, -3 * k), q(6 * k, 0), q(1 * k, 3 * k), q(-4 * k, 2 * k)]), k > 0.8 ? C.gold : C.goldD, { cast: 0 }); } F.piece(poly([[22, 14], [25, 8], [28, 15], [24, 18]]), AMB, { cast: 0 }); }
  if (i === 1) { for (const [a, l] of [[-2.5, 8], [-2, 9], [-1.1, 9], [-0.6, 8], [2.9, 7], [0.25, 7]]) { const q = at([20, 34], a); F.piece(poly([q(10, -1), q(10 + l, 0), q(10, 1)]), HOT, { cast: 0, line: false }); } F.line([[17, 78], [19, 70], [17, 64]], 'white', id); F.line([[22, 58], [21, 50], [23, 45]], 'white', id); } });

// ------------------------------------------------------------------ seals ---
// A seal of lead lying open like a trap: two halves on a hinge, a red cord, a sign pressed in it.
const seal = (i) => fr(34, 24, 17, 14, (F) => { const spent = i === 3, M = spent ? LEADD : LEAD, red = spent ? 'blood5' : 'blood2'; air(F, [[1, 16], [4, 19], [8, 18]], red); air(F, [[26, 19], [30, 20], [33, 17]], red);
  if (i !== 2) { F.piece(poly([[12, 5.6], [22, 5.6], [24, 21.4], [10, 21.4]]), LEADD, { bev: 1 });
    for (const q of [-1, 1]) { const Z = [[17 + q * 5, 3.6]]; for (let k = 0; k < 6; k++) { const y = 4.4 + k * 2.9; Z.push([17 + q * (7.4 + (k % 5 ? 1.6 : 0.6)), y], [17 + q * (k % 5 ? 5.6 : 4.8), y + 1.5]); } Z.push([17 + q * 6, 22.4], [17 + q * 11, 21], [17 + q * 14.6, 16.6], [17 + q * 14.8, 10], [17 + q * 11.4, 5]); F.piece(poly(Z), M, { bev: 1.8, shift: q > 0 ? 1 : 0 }); F.line([[17 + q * 10.6, 7], [17 + q * 12.4, 11], [17 + q * 12.2, 16], [17 + q * 10, 19]], q < 0 && !spent ? 'white' : 'slate6'); }
    // Between the open jaws its sign: a cross pressed in the lead, lit while it waits.
    const c = spent ? 'slate8' : 'gold0', d = spent ? 'slate8' : 'ember1'; for (const [x, y0, y1, k] of [[16, 8, 19, d], [17, 8, 19, c]]) F.line([[x, y0], [x, y1]], k); F.line([[14, 12], [19, 12]], d); F.line([[14, 11], [19, 11]], c); if (spent) F.line([[25, 6], [22, 11], [25, 15], [23, 21]], 'ink0'); if (i === 1) { air(F, [[26, 3], [26, 11]], 'white'); air(F, [[22, 7], [30, 7]], 'white'); } }
  else { for (const s of [1, -1]) { F.piece(poly([[17, 20], [17 + s * 12, 18], [17 + s * 13.6, 12], [17 + s * 9, 4], [17 + s * 1, 1.4]]), M, { bev: 2.4, shift: s > 0 ? 1 : 0 }); F.line([[17 + s * 10.4, 17], [17 + s * 11.4, 12], [17 + s * 7.6, 5.4]], s < 0 ? 'slate0' : 'slate5'); } const Z = [], Y = []; for (let k = 0; k <= 6; k++) { const y = 2 + k * 3; Z.push([17 + (k % 2 ? 3 : -3), y]); } F.line(Z.map(([x, y]) => [x + 1, y]), 'ember2'); F.line(Z, 'gold0'); } });

// ------------------------------------------------------------------- wall ---
// Three pieces of a wall pushed up out of the floor. 0 long bones, 1 ribs, 2 shoulder blades; bone * 5 + stage.
const longB = (F, x0, y0, x1, y1, r, M = IV) => { const u = atan2(y1 - y0, x1 - x0), n = [-sin(u) * r * 0.8, cos(u) * r * 0.8], S = join(chain([[x0, y0, r], [(x0 + x1) / 2, (y0 + y1) / 2, r * 0.76], [x1, y1, r]]), ell([x0 + n[0], y0 + n[1]], r * 1.05), ell([x0 - n[0], y0 - n[1]], r * 1.05)); return F.piece(S, M, { bev: 1.6 }); };
const wall = (n) => { const p = floor(n / 5), s = n % 5, up = [26, 13, -2, 0, 0][s]; return fr(30, 46, 15, 42, (F) => { const cutY = (S) => half(S, (x, y) => y - 42.6), K = F.piece.bind(F); F.piece = (S, M, o) => K(cutY(S), M, o); const Y = (y) => y + up;
  if (s < 4) { F.piece(poly([[5, 42], [5.6, Y(20)], [24.4, Y(20)], [25, 42]]), DARK, { flat: true });
    if (p === 0) { for (const [x, y, l, m] of [[7.4, 13, 0.6, IVD], [14.6, 8, -0.4, IVD], [22, 12, 0.3, IVD]]) longB(F, x, Y(y), x + l, 46 + up, 2.2, m); for (const [x, y, l] of [[10.8, 9.6, -0.6], [18.6, 6.4, 0.6]]) longB(F, x, Y(y), x + l, 46 + up, 2.4); }
    if (p === 1) for (const [x, y, l, m] of [[21.6, 13, 1, IVD], [16.2, 8, 1, IVD], [11, 12, 1, IVD], [18.8, 10.4, 0, IV], [13, 6.4, 0, IV], [7, 11, 0, IV]]) F.piece(chain(smooth([[x - 1.6, Y(46)], [x - 2.8, Y(32)], [x - 1.6, Y(20)], [x + 1.4, Y(y + 3)], [x + 4.2, Y(y)]], 5).map(([a, b], k, A) => [a, b, 2.7 - k / A.length * 1.7])), m, { cast: l ? 0 : 1, bev: 2 }); // ribs in a row, all bent one way
    if (p === 2) { for (const x of [7.4, 13, 18.4, 23]) longB(F, x, Y(24), x + 0.4, 46 + up, 2.2, IVD); const id = F.piece(poly([[4.8, Y(15)], [9, Y(7.6)], [15.4, Y(10)], [16, Y(22)], [12, Y(38)], [8, 46 + up]]), IV, { bev: 2.6 }); F.line([[7.6, Y(14)], [11.6, Y(20)], [11, Y(32)]], 'bone3', id); const j = F.piece(poly([[25.4, Y(13)], [21, Y(5.4)], [14, Y(8.4)], [13.4, Y(20)], [17.4, Y(37)], [22, 46 + up]]), ASH, { bev: 2.6 }); F.line([[22, Y(12)], [18, Y(18)], [18.6, Y(32)]], 'iron4', j); longB(F, 6, Y(33), 24, Y(30), 1.8, IVD); }
    F.piece(chain([[5, Y(27), 1], [25, Y(26), 1]]), C.iron, { cast: 1 }); for (const x of [8, 21]) F.dot(x, Y(26), 'iron0'); }
  else { F.piece(poly([[6, 42], [7, 35], [10, 31], [12, 36], [15, 29], [18, 35], [21, 32], [24, 42]]), IVD, { bev: 1.8 }); for (const [x, y, a, l] of [[8, 14, 0.5, 6], [20, 9, -0.9, 6.4], [15, 20, 1.4, 5], [25, 23, 0.2, 4.4], [5, 26, -0.4, 4]]) { const q = at([x, y], a); if (p === 2) F.piece(poly([q(-l), q(-1, -3), q(l * 0.8, -1.4), q(0.6, 2.6)]), l > 5 ? IV : ASH, { cast: 0 }); else if (p === 1) F.piece(chain([[...q(-l), 0.9], [...q(-l * 0.2, -2), 1.5], [...q(l, 0.6), 1.2]]), IV, { cast: 0 }); else longB(F, ...q(-l * 0.8), ...q(l * 0.8), 1.7); } }
  FOOT(F, 15, 42, 8.6); }); };

// ----------------------------------------------------------------- casket ---
// A gilded house for the lights: a steep roof with a ridge, a gable toward us, one amber pane in it. lit 0 to 3.
const box = (i) => fr(34, 42, 17, 38, (F) => { const L = [0, 1, 2, 3][i], G = [glow('ember', 1, 3, 5), glow('ember', 0, 2, 4), glow('ember', 0, 1, 2), HOT][i];
  for (const x of [6.6, 18.6, 27]) F.piece(rect(x - 1.4, 35.6, 2.8, 2.6, 0.4), C.goldD); // feet
  F.piece(poly([[18, 20], [28.4, 18], [28.4, 34.6], [18, 37]]), C.goldD, { bev: 1.4 }); for (const x of [21.4, 25]) F.line([[x, 21.6], [x, 34]], 'gold6'); // the long side
  F.piece(poly([[11, 6], [21.6, 4], [30.6, 17.6], [19.4, 20.6]]), LEAD, { bev: 1.2 }); for (const k of [0.34, 0.68]) F.line([[11 + 8.4 * k, 6 + 14.6 * k], [21.6 + 9 * k, 4 + 13.6 * k]], 'slate6'); for (const [x, y] of [[15, 6.6], [18.6, 6], [17, 11], [21, 10], [20, 15.6], [25, 14.4]]) F.line([[x, y], [x + 1.6, y + 3]], 'slate6'); // the roof's lead
  F.piece(poly([[3.6, 20], [11, 7], [18.4, 20], [18.4, 37], [3.6, 37]]), C.gold, { bev: 2 }); F.piece(chain([[2.6, 21, 1.2], [11, 6.4, 1.2], [19.6, 21, 1.2]]), WIRE, { cast: 1 }); F.piece(chain([[11, 5.6, 1.3], [21.8, 3.6, 1.2]]), WIRE); F.piece(ell([11, 4], 1.5, 1.7), C.gold); F.piece(ell([22, 2.6], 1.3, 1.5), C.gold);
  F.piece(poly([[6, 33.6], [6, 22.4], [11, 15.4], [16, 22.4], [16, 33.6]]), C.goldD, { cast: 0 }); const p = F.piece(poly([[7.2, 32.6], [7.2, 23], [11, 17.6], [14.8, 23], [14.8, 32.6]]), G, { cast: 0, line: false }); F.line([[11, 18], [11, 32]], 'gold7', p); F.line([[7, 25], [15, 25]], 'gold7', p);
  F.line([[18, 28], [23, 27.6], [28, 26]], 'blood2'); F.piece(ell([23.4, 29], 1.9, 2.1), LEAD, { cast: 0 }); F.line([[24, 31], [25, 34]], 'blood2'); // its seal
  if (L > 1) for (const [x, y] of [[4, 12], [2, 26], [20, 13]].slice(0, L)) F.dot(x, y, 'gold0'); if (L > 2) for (const [x0, y0, x1, y1] of [[1, 19, 3, 21], [11, 9, 11, 12], [1, 31, 3, 30]]) air(F, [[x0, y0], [x1, y1]], 'gold0'); });
// The casket thrown: the same little house, end over end.
const boxfly = (i) => spun(i, 8, 44, (F, q, a) => { const p = (P, M, o) => F.piece(poly(P.map(([x, y]) => q(x, y))), M, o), l = (P, c) => F.line(P.map(([x, y]) => q(x, y)), c);
  p([[3, -3], [12, -5], [12, 9], [3, 11.6]], C.goldD, { bev: 1.4 }); l([[7.6, -3], [7.6, 9.6]], 'gold6'); p([[-4, -14.6], [5, -16.6], [14.4, -5], [4, -2.4]], LEAD, { bev: 1.2 }); l([[-1, -10.4], [8, -12.4]], 'slate6'); l([[1.6, -6.4], [11.4, -8.6]], 'slate6'); p([[-11, -3], [-4, -14.6], [3.4, -3], [3.4, 11.6], [-11, 11.6]], C.gold, { bev: 2 }); F.piece(chain([[...q(-11.8, -2.4), 1.2], [...q(-4, -15), 1.2], [...q(4.2, -2.4), 1.2]]), WIRE, { cast: 0 }); F.piece(ell(q(-4, -17), 1.5), C.gold, { cast: 0 });
  p([[-7.6, 8], [-7.6, -1], [-4, -6.4], [-0.4, -1], [-0.4, 8]], AMB, { cast: 0 }); l([[-4, -6], [-4, 8]], 'gold7'); l([[-7.4, 1], [-0.6, 1]], 'gold7'); F.piece(chain([[...q(12, 0), 0.8], [...q(16, 3), 0.7], [...q(15, 7), 0.5]]), RED, { cast: 0 }); });

// -------------------------------------------------------- jawbone and skull ---
// The runed jawbone: a crescent of old bone, letters cut along it, gold wire wound at both horns and the middle. No teeth.
const jaw = (i) => spun(i, 8, 42, (F, q) => { const O = [], I = []; for (let k = 0; k <= 14; k++) { const a = -2.15 + k / 14 * 4.3, t = abs(k - 7) / 7; O.push(q(cos(a) * 14.8 - 3, sin(a) * 14.8)); I.push(q(cos(a) * (6.6 + t * 5.4) - 3, sin(a) * (6.6 + t * 5.4))); } const id = F.piece(poly([...O, ...I.reverse()]), IV, { bev: 3 });
  for (const e of [-1, 1]) F.piece(poly([q(-9.6, e * 13.6), q(-14, e * 14), q(-14.6, e * 10.4), q(-11.4, e * 9.2)], { r: 0.8 }), IV, { cast: 0 }); // the two hinges
  const m = (a, r) => q(cos(a) * r - 3, sin(a) * r); for (const a of [-1.16, -0.78, -0.4, 0.4, 0.78, 1.16]) { F.line([m(a, 9), m(a, 13)], 'crimson2', id); F.line([m(a, a % 0.76 ? 12.4 : 10), m(a + 0.16, a > 0 ? 10.4 : 11.6)], 'crimson2', id); }
  for (const a of [-1.72, 0, 1.72]) for (const d of a ? [-0.09, 0.09] : [-0.13, 0.02, 0.17]) F.piece(chain([[...m(a + d, a ? 8.6 : 5.6), 0.7], [...m(a + d, 15.4), 0.7]]), WIRE, { cast: 0 }); });
// A broken dome with letters cut into it, turning as it goes.
const skull = (i) => fr(26, 26, 13, 13, (F) => { const a = i / 8 * PI * 2, q = at([13, 13], a), id = F.piece(half(ell([13, 13], 8, 7.2, a), (x, y) => (x - q(0, 4.4)[0]) * -sin(a) + (y - q(0, 4.4)[1]) * cos(a) - (hash(round((x * cos(a) + y * sin(a)) / 2), 3) - 0.5) * 2.4), IV, { bev: 3.4 });
  F.piece(poly([q(-4.6, 6.6), q(-4, 2.6), q(-1, 1.6), q(2, 2.6), q(5, 1.4), q(6, 6)]), DARK, { on: id, flat: true, line: 'bone5' }); F.line([q(2, -7), q(1, -4), q(3, -2), q(2, 1)], 'bone5', id);
  for (const u of [-5, -2.6]) { F.line([q(u, -3.4), q(u, -0.4)], 'crimson2', id); F.line([q(u, -2), q(u + 1.6, -3)], 'crimson2', id); } F.line([q(5, -3), q(5, 0)], 'crimson2', id); });
// Three weights of bone on cords, whirling round nothing.
const bola = (i) => fr(42, 42, 21, 21, (F) => { const a0 = i / 8 * PI * 2 / 3 * 1; for (let k = 0; k < 3; k++) { const a = a0 + k * PI * 2 / 3, P = []; for (let s = 0; s <= 6; s++) { const t = s / 6; P.push([21 + cos(a - (1 - t) * 0.6) * 12 * t, 21 + sin(a - (1 - t) * 0.6) * 12 * t]); } F.piece(chain(P.map(([x, y]) => [x, y, 0.8])), RED, { cast: 0 }); } for (let k = 0; k < 3; k++) { const a = a0 + k * PI * 2 / 3, q = at([21 + cos(a) * 13.6, 21 + sin(a) * 13.6], a + PI / 2); bone(F, q, IV, 1.05); wrap(F, q, 0, 1.8, C.iron, 0, 0.8); } F.piece(chain([[20, 22, 1.1], [22.4, 20.4, 1.1]]), RED, { cast: 0 }); });

// ------------------------------------------------------------------ glass ---
const PANE = ['gold', 'rose', 'violet', 'teal', 'ember'];
const st = (r, s) => IDX[FINE[r][clamp(round(s), 0, 8)]];
// Fills w x h by pane: at(x, y) gives [id, ramp, step] or null; a lead came runs where two panes meet.
const leaded = (w, h, ax, ay, pick, o = {}) => { const px = new Int16Array(w * h).fill(-1), Q = new Array(w * h), g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : Q[y * w + x]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Q[y * w + x] = pick(x + 0.5, y + 0.5);
  const came = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g(x, y); if (!c) continue; const r = g(x + 1, y), d = g(x, y + 1); if (!r || !d || r[0] !== c[0] || d[0] !== c[0]) came[y * w + x] = 1; const l = g(x - 1, y), u = g(x, y - 1); if (!l || !u) came[y * w + x] = 1; if (o.thick && o.thick(c, r, d)) { if (x) came[y * w + x - 1] = 1; if (y) came[(y - 1) * w + x] = 1; } }
  const isC = (x, y) => x < 0 || y < 0 || x >= w || y >= h || came[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g(x, y); if (!c) continue; const i = y * w + x; if (came[i]) { px[i] = !isC(x - 1, y - 1) && !isC(x, y - 1) ? IDX.slate6 : IDX.ink0; continue; } let s = c[2]; if (isC(x - 1, y) || isC(x, y - 1)) s -= 1.4; else if (isC(x + 1, y) || isC(x, y + 1)) s += 1.3; px[i] = st(c[1], s); }
  return { w, h, px, ax, ay }; };
// A leaded pane out of a broken window: cold lead, four colours, a point at the top.
const glass = (i) => { const w = 22, h = 26, f = leaded(w, h, 11, 13, (x, y) => { const u = abs(x - 11), top = u * 0.9 + 1; if (u > 10 || y < top || y > 25) return null; const dia = abs(u) / 6 + abs(y - 14) / 7.6; if (dia < 1) return ['m' + (x < 11) + (y < 14), 'gold', (x < 11 ? 1 : 2) + (y > 14 ? 1.4 : 0)]; const q = (y < 14 ? 0 : 2) + (x < 11 ? 0 : 1); return ['c' + q, ['violet', 'rose', 'teal', 'violet'][q], 2 + (y > 14 ? 1 : 0) + hash(q, 4)]; });
  if (i) for (const [x, y] of [[4, 9], [5, 8], [6, 7], [7, 6], [5, 10], [6, 9], [7, 8], [8, 7], [15, 19], [16, 18], [17, 17], [10, 12], [9, 13]]) if (f.px[y * w + x] >= 0) f.px[y * w + x] = IDX.white; return f; };
// The great window. Seen from above and foreshortened: x, y in the frame become (r, a) on the round of it. From the rim in:
// a gilt border, a ring of small quarries, twelve petals that end in points with a round light in each, and in the middle a
// flower of six long leaves meeting in a point (never a disc: it must not look back).
const FW = 340, FH = 212;
const floorglass = (k) => { const cx = FW / 2, cy = FH / 2, S12 = PI / 6;
  const pick0 = (X, Y) => { const x = (X - cx) / (FW / 2), y = (Y - cy) / (FH / 2), r = hypot(x, y); if (r > 0.995) return null; let a = atan2(y, x); if (a < 0) a += PI * 2; const lit = -(x * 0.8 + y * 0.9) * 1.3; // the light comes from the upper left
    const n = floor(a / S12) % 12, u = (a - (n + 0.5) * S12) / S12 * 2; // -1..1 within a petal
    const v = hash(n, 7) * 0.8;
    if (r > 0.955) return ['rim', 'gold', 3.4 - lit * 1.2 + (r > 0.976 ? 1.4 : 0)];
    if (r > 0.87) { const m = floor(a / (PI / 24)); return ['b' + m, m % 4 === 0 ? 'gold' : m % 4 === 2 ? 'rose' : 'violet', (m % 4 === 0 ? 2 : 3.6) - lit + hash(m, 2)]; }
    // The round lights in the points between two petals.
    const n2 = round(a / S12) % 12, a2 = n2 * S12, dx = x - cos(a2) * 0.785, dy = y - sin(a2) * 0.785, d2 = hypot(dx, dy); if (d2 < 0.076) { const b = floor((atan2(dy, dx) - a2 + PI * 4 + PI / 4) / (PI / 2)) % 4; return ['q' + n2 + b, n2 % 2 ? 'teal' : 'gold', (n2 % 2 ? 2 : 1.4) - lit + (b % 2) * 1.2]; }
    // The middle: six leaves of glass laid point to point, their tips out between the petals.
    const n6 = floor((a + S12) / (S12 * 2)) % 6, u6 = a + S12 - (n6 + 0.5) * S12 * 2, w6 = r < 0.17 ? S12 : S12 * (1 - (r - 0.17) / 0.26) ** 1.25; if (r < 0.43 && abs(u6) < w6) return ['f' + n6 + (u6 < 0 ? 'a' : 'b'), n6 % 2 ? 'ember' : 'gold', (u6 < 0 ? 0.6 : 2.6) + n6 % 2 * 0.6 - lit * 0.7];
    if (r > 0.15) { const t = (r - 0.15) / 0.72, w = t < 0.66 ? 0.1 + 1.24 * t ** 0.9 : 0.95 * Math.sqrt(max(0, 1 - ((t - 0.66) / 0.34) ** 2)); // the petal's half width: a point toward the middle
      if (abs(u) < w) { const e = abs(u) / w, c = n % 3; const inner = e < 0.54 && t > 0.34 && t < 0.87; const band = floor(t * 5 - e * 0.35);
        if (inner) { const T5 = (t - 0.34) * 5.66, dia = e / 0.54 + abs((T5 % 1) - 0.5) * 2, cell = floor(T5); if (dia < 0.86) return ['i' + n + '_' + cell, 'gold', 1 - lit * 0.9 + cell * 0.2]; return ['I' + n + '_' + (u < 0 ? 0 : 1) + '_' + floor(T5 + 0.5), ['rose', 'ember', 'rose'][c], (c === 1 ? 3.3 : 4.2) - lit + v + (u < 0 ? 0 : 0.8)]; }
        return ['p' + n + '_' + band + (u < 0 ? 'l' : 'r'), ['violet', 'teal'][n % 2], 3.8 - n % 2 * 1.6 - lit + v + (band % 2) * 0.9 + (u < 0 ? 0 : 0.6)]; }
      const side = u < 0 ? n : (n + 1) % 12; return ['s' + side + '_' + (r > 0.785 ? 1 : 0) + (r < 0.42 ? 'x' : ''), r < 0.42 ? 'rose' : 'slate', (r < 0.42 ? 4 : 6) - lit + hash(side, 5)]; }
    return ['f0', 'gold', 3]; };
  // Cracked: the glass is broken along a few crooked lines that run out from two blows, whole panes gone.
  const f = leaded(FW, FH, cx, cy, pick0, { thick: (c, r, d) => { const h = (q) => q && /^[pIi]/.test(q[0]), t = (q) => q && q[0][0]; return [r, d].some((q) => q && ((h(c) !== h(q)) || (/^p/.test(c[0]) && /^p/.test(q[0]) && c[0].split('_')[0] !== q[0].split('_')[0]))); } });
  // Streaks blown into the glass, and light lying on it.
  const isL = (v) => v === IDX.ink0 || v === IDX.slate6; const back = {}; for (const r of PANE) FINE[r].forEach((n, s) => { back[IDX[n]] = [r, s]; });
  for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++) { const i = y * FW + x, v = f.px[i]; if (v < 0 || isL(v) || !back[v]) continue; const [r, s] = back[v], z = hash(floor((x + y * 1.7) / 7), 11) > 0.86 && hash(floor((x - y) / 9), 12) > 0.4; if (z) f.px[i] = st(r, s - 1); }
  if (k) { const seedR = (n) => { let q = n * 7919 + 13; return () => (q = (q * 16807) % 2147483647) / 2147483647; }, out = Int16Array.from(f.px); const R = seedR(5), lines = [];
    for (const [sx, sy, m] of [[128, 78, 8], [226, 138, 7]]) for (let j = 0; j < m; j++) { let a = j / m * PI * 2 + R() * 0.5, x = sx, y = sy; const L = []; for (let s = 0; s < 60; s++) { L.push([x, y]); if (s % 4 === 0) a += (R() - 0.5) * 0.9; x += cos(a) * 2.6; y += sin(a) * 1.7; if (f.px[floor(y) * FW + floor(x)] === undefined || f.px[floor(y) * FW + floor(x)] < 0) break; } lines.push(L); }
    const gone = new Set(); for (const L of lines) for (const [x, y] of L) if (R() > 0.955) { const c = pick0(x, y); if (c && !/^rim/.test(c[0])) gone.add(c[0]); } for (const [x, y] of [[128, 78], [226, 138], [133, 84], [220, 134], [122, 72]]) { const c = pick0(x, y); if (c) gone.add(c[0]); }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = pick0(x + 0.5, y + 0.5), i = y * FW + x; if (c && gone.has(c[0]) && !isL(out[i])) { const up = y && x && (isL(f.px[i - 1]) || isL(f.px[i - FW])); out[i] = up ? IDX.ink0 : hash(floor(x / 3), floor(y / 2)) > 0.93 ? st(c[1], 2) : IDX.ink1; } }
    for (const L of lines) for (let q = 0; q < L.length - 1; q++) { const [x0, y0] = L[q], [x1, y1] = L[q + 1]; for (let s = 0; s < 4; s++) { const x = floor(x0 + (x1 - x0) * s / 4), y = floor(y0 + (y1 - y0) * s / 4), i = y * FW + x; if (out[i] >= 0) { out[i] = IDX.ink0; if (out[i + FW] >= 0 && !isL(out[i + FW])) out[i + FW] = IDX.white; } } }
    f.px = out; }
  return f; };

// ------------------------------------------------------------------- ribs ---
// The great ribcage: ribs that come up out of the floor and bend over. frame = lean (0 stands at the far left and bends to
// the right, 2 straight toward us, 4 at the far right) * 4 + grown (0 to 3, 3 whole).
const rib = (n) => { const ln = floor(n / 4), g = [0.3, 0.66, 1.04, 1][n % 4], d = [1, 0.6, 0.12, -0.6, -1][ln], H = 80; return fr(64, 92, 32, 87, (F) => { const q = (t) => { const s = t * g; return [32 + d * (-9 * sin(s * PI * 0.72) + 32 * s ** 3.1) , 87 - H * (s * 1.16 - 0.2 * s * s * (0.6 + abs(d) * 0.4) - 0.06 * abs(d) * s ** 4) + 0]; }, P = []; for (let k = 0; k <= 16; k++) { const t = k / 16, r = (5.6 - 1.2 * sin(t * PI)) * (1 - t ** 2.4) * (0.6 + 0.4 * g) + 0.5; P.push([...q(t), r]); }
  const id = F.piece(half(chain(P), (x, y) => y - 87.6), IV, { bev: 4 }); const off = (t, o) => { const [x, y] = q(t); return [x + o, y]; }; F.line([0.06, 0.2, 0.36, 0.52, 0.68, 0.84].map((t) => off(t, -1.6 + d * 0.6)), 'white', id); F.line([0.1, 0.24, 0.4, 0.55].map((t) => off(t, 2)), 'bone4', id);
  for (const t of [0.3, 0.62]) { const [x, y] = q(t); F.line([[x - 4, y - 1], [x - 1, y + 0.6], [x + 4, y - 0.6]], 'bone5', id); }
  if (g > 0.5) { for (const t of [0.15, 0.19]) { const [x, y] = q(t); F.piece(chain([[x - 5.6, y + 0.8, 1.2], [x + 5.6, y - 0.8, 1.2]]), C.iron, { cast: 0 }); } }
  FOOT(F, 32, 87, 8.4); }); };

// ------------------------------------------------------------ dice and coin ---
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// A cube turned in space: rx, ry its turns; every face that looks at us is laid down flat, lit by where it faces.
const FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 6], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 1], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 4], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 3], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 5], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 2]];
const cube = (F, c, s, rx, ry, rz = 0) => { const R = ([x, y, z]) => { let X = x * cos(ry) + z * sin(ry), Z = -x * sin(ry) + z * cos(ry), Y = y * cos(rx) - Z * sin(rx); Z = y * sin(rx) + Z * cos(rx); return [X * cos(rz) - Y * sin(rz), X * sin(rz) + Y * cos(rz), Z]; };
  const L = FACES.map(([n, u, v, p]) => [R(n), R(u), R(v), p]).filter(([n]) => n[2] > 0.08).sort((a, b) => a[0][2] - b[0][2]);
  for (const [n, u, v, p] of L) { const P = (a, b, k = 1) => [c[0] + (n[0] + u[0] * a + v[0] * b) * s, c[1] + (n[1] + u[1] * a + v[1] * b) * s], lit = -n[0] * 0.55 - n[1] * 0.75 + n[2] * 0.35, id = F.piece(poly([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], { r: 0.3 }), IV, { flat: true, cast: 0, shift: lit > 0.62 ? -1 : lit > 0.2 ? 0 : 1, line: 'bone6' });
    if (n[2] > 0.3) for (const [a, b] of PIPS[p]) { const [x, y] = P(a * 0.52, b * 0.52); if (p === 1) { F.line([P(-0.4, 0), P(0.4, 0)], 'blood2', id); F.line([P(0, -0.4), P(0, 0.4)], 'blood2', id); } else F.dot(x - 0.3, y - 0.3, 'crimson4', id); } }
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const i = y * F.w + x; if (F.px[i] < 0) continue; const e = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X < 0 || Y < 0 || X >= F.w || Y >= F.h || F.px[Y * F.w + X] < 0; }); if (e) F.ed = [...(F.ed || []), i]; } for (const i of F.ed || []) F.px[i] = IDX.outline; };
const die = (i) => fr(20, 20, 10, 10, (F) => cube(F, [10, 10], 4.6, 0.62 + 0.24 * sin(i * 2.1), 0.44 + i * PI * 0.31, i * PI / 3));
// Lying still, one face up: a square slab seen from above, its front below it.
const face = (i) => fr(21, 20, 10, 15, (F) => { F.piece(poly([[3.6, 9], [17.4, 9], [17, 16.6], [4, 16.6]], { r: 0.8 }), IVD, { bev: 1.4 }); const id = F.piece(poly([[4.4, 3], [16.6, 3], [17.8, 11.6], [3.2, 11.6]], { r: 1 }), mat('bone', 0, 0, 0, 1, 3), { bev: 1.2 }); const p = i + 1; if (p === 1) { F.piece(poly([[9.6, 4.6], [11.4, 4.6], [11.4, 6.4], [14, 6.4], [14, 8.2], [11.4, 8.2], [11.4, 10], [9.6, 10], [9.6, 8.2], [7, 8.2], [7, 6.4], [9.6, 6.4]]), RED, { cast: 0, line: false, on: id }); } else for (const [a, b] of PIPS[p]) { const x = 10 + a * (4 + b * 0.4), y = 7 + b * 2.7; F.piece(rect(x - 0.6, y - 0.6, 2.2, 1.7), mat('crimson', 4, 4, 5, 6), { cast: 0, line: false, flat: true }); } });
const coin = (i) => fr(18, 18, 9, 9, (F) => { const w = abs(cos(i * PI / 6)) * 6.4, e = max(w, 1); if (w > 1 && w < 6.3) F.piece(ell([9 + (i < 3 ? 1.6 : -1.6), 9], e, 6.4), C.goldD); const id = F.piece(ell([9, 9], e, 6.4), WIRE, { bev: 1.6 }); if (w > 2.6) { const k = w / 6.4; F.piece(ring([9, 9], e - 1.6 * k, 4.9, 0.8), C.gold, { cast: 0, line: false, shift: 1, on: id }); F.line([[9 - 0.5, 5.6], [9 - 0.5, 12]], 'gold6', id); F.line([[9 - 2.6 * k, 8], [9 + 2.2 * k, 8]], 'gold6', id); } else F.line([[8.6, 4], [8.6, 13]], 'gold0', id); if (!i) { F.dot(5, 5, 'white', id); F.dot(6, 4, 'white', id); } });

// ------------------------------------------------------------- red seed, tree ---
const seed = (i) => fr(14, 16, 7, 8, (F) => { const s = [0, 0.5, 1, 0.5][i], q = at([7, 8], -PI / 2 + (i - 1.5) * 0.3), id = F.piece(poly([q(-4.6), q(-2, -3), q(2, -2.8), q(5.6, 0), q(2, 2.8), q(-2, 3)], { smooth: true }), RED, { bev: 1.8 }); F.line([q(-3, 0.4), q(3, 0.4)], 'blood5', id); F.dot(...q(0.6, -1.4), 'white', id); F.dot(...q(-0.8, -1.4), s ? 'blood0' : 'white', id); });
// A little tree of bone. 0 to 2 growing, 3 and 4 standing (the leaves stir), 5 and 6 breaking.
const tree = (i) => fr(56, 70, 28, 65, (F) => { const g = [0.3, 0.62, 0.92, 1, 1, 1, 1][i], br = i > 4, sw = i === 4 ? 1 : 0, Y = 65, p = (x, y) => [28 + x * g, Y - y * g];
  const limb = (P, r0, r1, M = IV) => F.piece(half(chain(smooth(P.map(([x, y]) => p(x, y)), 5).map(([x, y], k, A) => [x, y, (r0 + (r1 - r0) * k / (A.length - 1)) * (0.5 + g * 0.5)])), (x, y) => y - 65.6), M, { bev: 2 });
  for (const s of [-1, 1]) limb([[0, 4], [s * 6, 2], [s * 12, -1]], 2.4, 1, IVD);
  if (br) { F.piece(poly([[23.4, 65], [24.4, 52], [26, 46], [27.6, 50], [29.6, 43], [31, 50], [32.6, 65]]), IV, { bev: 2.4 }); const t = i - 5; for (const [x, y, a, l] of [[16, 26, 0.6, 8], [40, 22, -0.8, 9], [28, 14, 0.2, 7], [10, 42, 1.4, 5], [46, 44, 0.3, 6]].slice(0, 5 - t * 2)) { const q = at([28 + (x - 28) * (1 + t * 0.3), y + t * 12], a + t); longB(F, ...q(-l * 0.8), ...q(l * 0.8), 1.8); } for (const [x, y, a] of [[8, 18, 0.4], [48, 14, 2], [20, 6, 1], [36, 34, 2.6], [12, 54, 0.2], [44, 58, 1.2], [30, 28, 0.6]]) { const q = at([28 + (x - 28) * (1 + t * 0.12), y + t * 7 * (y < 50)], a + t); F.piece(poly([q(-3), q(0, -1.8), q(3.4), q(0, 1.8)]), LEAF, { cast: 0 }); } FOOT(F, 28, 65, 8); return; }
  limb([[-1, 28], [-8, 36], [-17, 40]], 2, 0.8, IVD); limb([[1, 24], [9, 32], [18, 34]], 2, 0.8, IVD); limb([[0, 0], [1.4, 14], [-1.4, 28], [1, 42], [0, 53]], 4.4, 1, IV); limb([[0, 36], [-5, 45], [-11, 52]], 1.6, 0.7); limb([[0.4, 40], [7, 46], [12, 53]], 1.6, 0.7);
  for (const h of [12, 26, 38]) if (g > 0.5) { const [x, y] = p([1.4, -1.2, 0.6][[12, 26, 38].indexOf(h)], h); F.piece(ell([x, y], (h < 20 ? 4.6 : 3.4) * g, 1.6 * g), IV, { cast: 0 }); } // the knuckles of its trunk
  if (i > 0) { const V = [[-17, 40], [-14, 45], [-19, 35], [-11, 53], [-7, 57], [-15, 50], [0, 56], [4, 60], [-4, 61], [12, 55], [16, 51], [8, 59], [18, 35], [21, 40], [15, 41], [-8, 46], [9, 47], [20, 30], [-12, 38]].slice(0, i === 1 ? 6 : 19); V.forEach(([x, y], k) => { const [X, Yy] = p(x, y), q = at([X + (k % 2 ? sw : -sw) * 0.8, Yy + (k % 3 ? 0 : sw)], k * 2.4 + sw * 0.4), l = i === 1 ? 2.6 : 4; F.piece(poly([q(-l), q(-0.4, -l * 0.6), q(l), q(-0.4, l * 0.6)]), LEAF, { cast: 0, shift: k % 3 === 0 ? 1 : 0, bev: 1.2 }); if (k % 2) F.dot(X - 1, Yy - 1, 'blood0'); }); }
  FOOT(F, 28, 65, 8); });
// Bone slivers stuck in a foe: n of them, fanned, on clear ground.
const sliver = (i) => fr(20, 18, 10, 9, (F) => { const P = [[10, 9, -2.2, 8], [12, 10, -0.8, 8], [7, 10, -2.7, 6.6], [10, 8, -1.45, 7.6], [14, 11, -0.35, 6], [6, 12, 2.9, 5.6], [12, 8, -1.1, 7], [9, 11, -1.9, 6]].slice(0, i + 1); P.forEach(([x, y, a, l], k) => { const q = at([x, y], a), id = F.piece(poly([q(-1.6, -0.7), q(l * 0.5, -1.35), q(l), q(l * 0.5, 1.2), q(-1.6, 0.7)]), IV, { cast: 0, bev: 1 }); F.dot(...q(-1.4), 'blood2'); }); });

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i)), T = (f) => K(16, f);
export const KNUCKLES = Object.keys(KNUCKLE);
export default { slingfx: { knuckle: K(8, knuckle()), ...Object.fromEntries(KNUCKLES.map((k) => ['knuckle_' + k, K(8, knuckle(k))])), great: K(8, great), lead: K(8, lead), shard: T(shard), stake: K(8, stake), post: K(3, post), seal: K(4, seal), wall: K(15, wall), box: K(4, box), boxfly: K(8, boxfly), jaw: K(8, jaw), skull: K(8, skull), bola: K(8, bola), glass: K(2, glass), floorglass: K(2, floorglass), rib: K(20, rib), die: K(6, die), face: K(6, face), coin: K(6, coin), seed: K(4, seed), tree: K(7, tree), sliver: K(8, sliver) } };
