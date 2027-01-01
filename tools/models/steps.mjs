// Round 274: the stairs of the House, all of one make (sheet `joist`): treads of the loom's carved wood with a red runner sewn down the middle, a
// piece of night in every riser, red thread for a rail, and pale hands that hold up what stands on nothing. `stair` the one in the Underfloor,
// `vstair` the one that hangs in Vael, `gap` the square sawn into the boards, `newel` a post whose fingers burn, `step` one tread seen from the
// side (the way up behind a loading screen). Eight frames each (the gap and the step: one).
import { Fig, chain, ell, poly, rect, mat, tone, C, sin, cos, PI, lerp } from './kit.mjs';
import { hash as hh } from './build.mjs';
import { hand5 } from './palm.mjs';

const NIGHT = tone('ink', 'ink3', 'ink2', 'ink1', 'ink0', 'ink0'), WD = mat('wood', 2, 3, 5, 6, 7), WL = mat('wood', 1, 2, 4, 5, 7), WB = mat('wood', 4, 5, 6, 7, 8), GLV = mat('cloth', 0, 0, 1, 3, 4), SLV = mat('slate', 4, 5, 6, 7, 8), VEL = mat('crimson', 2, 3, 5, 6, 7), RUN = mat('crimson', 1, 2, 3, 5, 6), RUND = mat('crimson', 3, 4, 5, 6, 7), LIT = tone('gold', 'gold0', 'gold0', 'gold0', 'gold1', 'gold2'), ROOT = C.brownD, BURNT = mat('shroud', 5, 6, 7, 8, 8), BURNTL = mat('shroud', 3, 4, 6, 7, 8);
const eight = (fn) => () => Array.from({ length: 8 }, (_, i) => fn(i * PI / 4, i));
function stars(F, id, seed, n, [x0, y0, x1, y1], t = 0) { for (let k = 0; k < n; k++) { const x = x0 + hh(k, 1, seed) * (x1 - x0), y = y0 + hh(k, 2, seed) * (y1 - y0), q = hh(k, 3, seed), off = q > 0.7 && Math.floor(t + k) % 4 === 0; F.dot(x, y, off ? 'violet4' : q > 0.8 ? 'cloth0' : q > 0.55 ? 'holy1' : q > 0.3 ? 'violet2' : 'slate3', id); } }
const thread = (F, pts, c = 'crimson1') => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c1, d] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(c1 - a), Math.abs(d - b))) || 1; for (let q = 0; q <= n; q++) F.dot(a + (c1 - a) * q / n, b + (d - b) * q / n, c); } };
const rope = (a, b, sag, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, p = lerp(a, b, q); return [p[0], p[1] + sin(q * PI) * sag]; });
// A small flame standing on (x, y).
function flame(F, x, y, t, k = 1) { const s = sin(t * 2 + x), h = (6.4 + sin(t + x * 2) * 1.2) * k; F.piece(poly([[x, y - h], [x + 1.5 * k + s * 0.4, y - h * 0.45], [x + 1.3 * k, y], [x - 1.3 * k, y], [x - 1.6 * k + s * 0.4, y - h * 0.4]], { smooth: 3 }), tone('gold', 'cloth0', 'gold0', 'gold0', 'gold1', 'gold2'), { bev: 1.6, line: 'ember2', cast: 0 }); }
// A hand out of a sleeve that comes out of nowhere, as at the loom: the palm at p, pointing along a, thumb side d.
function reach(F, p, a, d, pose, t, k = 1.1, len = 30) {
  const P = (u, v = 0) => [p[0] + (cos(a) * u - sin(a) * v * d) * k, p[1] + (sin(a) * u + cos(a) * v * d) * k], L = -len;
  const id = F.piece(poly([P(L, -6), P(-20, -7), P(-9, -8.4), P(-9, 8.4), P(-20, 7.6), P(L, 5.6), P(L + 3, 2.6), P(L - 2, 0), P(L + 3, -3)], { r: 1 }), SLV, { bev: 4 }); F.fold([P(L + 3, -1), P(-11, 2)], 1, id); F.fold([P(L + 4, 4), P(-11, 5.6)], 1, id); for (const q of [L + 1, L + 5]) for (const v of [-4, 0, 4]) if ((q + v) % 2) F.dot(...P(q, v), 'violet2');
  F.piece(chain([[...P(-10.4, -7.6), 2 * k], [...P(-10.4, 7.6), 2 * k]]), VEL, { bev: 1.6 }); F.piece(chain([[...P(-7.6, -7), 0.9], [...P(-7.6, 7), 0.9]]), C.gold, { cast: 0 }); F.piece(ell(P(-6.6, 0), 2 * k, 6 * k, a), C.inkD, { cast: 0 });
  hand5(F, P(0), a, GLV, { pose, k, s: d, wag: t / 6.283 });
}
// One tread, seen from the front: its top, its rounded lip with the runner over it, and the night behind it. (x, y) the middle of the lip.
function tread(F, x, y, w, k, o) {
  const { t, seed = 0, tilt = 0, gone = false, lit = 0, old = 0, rise = 6 } = o, z = (u) => y + u / w * tilt, rw = w * 0.5, M = old > 1 ? BURNT : old ? WB : WD;
  if (!gone) { const id = F.piece(poly([[x - w + 1, z(-w) + 1], [x + w - 1, z(w) + 1], [x + w - 1, z(w) + 2 + rise], [x - w + 1, z(-w) + 2 + rise]]), NIGHT, { flat: true, line: 'ink0' }); stars(F, id, seed + k * 7, Math.round(w * 0.5), [x - w + 2, y + 3, x + w - 2, y + 2 + rise], t);
    for (const s of [-1, 1]) { F.piece(poly([[x + s * (w - 1), z(s * w) + 1], [x + s * (w - 5), z(s * w) + 1], [x + s * (w - 3.4), z(s * w) + 2 + rise], [x + s * (w - 1), z(s * w) + 2 + rise]]), M, { bev: 1, cast: 0 }); } // the bracket at either end
    if (!o.bare) { F.piece(poly([[x - rw, y + 1], [x + rw, y + 1], [x + rw, y + 2 + rise], [x - rw, y + 2 + rise]]), RUND, { cast: 0, line: false }); F.line([[x - rw, y + 2], [x - rw, y + 1 + rise]], 'gold3'); F.line([[x + rw - 1, y + 2], [x + rw - 1, y + 1 + rise]], 'gold3'); } }
  const top = F.piece(poly([[x - w + 2, z(-w) - 5], [x + w - 2, z(w) - 5], [x + w + 1, z(w)], [x - w - 1, z(-w)]]), M, { bev: 1.4, shift: -1, tex: (a, b) => (hh(Math.round(a / 9), Math.round(b), seed + k) > 0.82 ? 1 : 0) });
  if (!o.bare) { const r = F.piece(poly([[x - rw + 1, y - 5], [x + rw - 1, y - 5], [x + rw + 0.6, y], [x - rw - 0.6, y]]), RUN, { on: top, line: false, bev: 1 }); for (let u = -Math.floor(rw / 6) * 6; u <= rw - 3; u += 6) { F.dot(x + u, y - 3, 'gold2', r); F.dot(x + u + 3, y - 2, 'crimson4', r); } F.line([[x - rw, y - 1], [x - rw + 1, y - 5]], 'gold1'); F.line([[x + rw - 1, y - 1], [x + rw - 2, y - 5]], 'gold1'); }
  F.piece(chain([[x - w, z(-w) + 0.6, 1.5], [x + w, z(w) + 0.6, 1.5]]), old > 1 ? BURNTL : old ? WD : WL, { bev: 1.4 });
  if (!o.bare) { F.piece(chain([[x - rw + 1, y + 0.6, 1.5], [x + rw - 1, y + 0.6, 1.5]]), RUN, { cast: 0, line: false, bev: 1.2, shift: -1 }); for (const s of [-1, 1]) F.dot(x + s * rw - (s > 0 ? 1 : 0), y, 'gold0'); }
  if (lit) { for (let u = -w + 2; u < w - 1; u++) if (hh(Math.floor(u / 3), k, 3) < lit) F.dot(x + u, z(u) - 0.6, Math.abs(u) < rw ? 'gold0' : 'gold1'); }
  for (const s of [-1, 1]) if (old < 2) F.dot(x + s * (w - 3), z(s * w) - 3, 'gold1');
}
// A slim turned post on the end of a tread; its top is where the thread passes.
function post(F, x, y, h, old) { F.piece(chain([[x, y, 1.3], [x, y - h, 1]]), old ? WB : WL, { bev: 1.2 }); F.piece(ell([x, y - h * 0.45], 2, 1.7), old ? WB : WD, { cast: 0, bev: 1 }); F.piece(ell([x, y - h - 1], 1.7, 1.7), old ? C.goldD : C.gold, { cast: 0, bev: 1.2 }); return [x, y - h]; }
// The great post at the foot: carved like the loom's, and on it a hand, held up, with a flame on every finger.
function newel(F, x, gy, h, t, d, o = {}) {
  const y1 = gy - h, M = o.old ? WB : WD;
  F.piece(rect(x - 8, gy - 6, 16, 6, 1.2), M, { bev: 2.4 }); F.piece(rect(x - 6.4, gy - 9, 12.8, 3.6, 0.8), o.old ? WD : WL, { bev: 1.6 });
  F.piece(poly([[x - 4.6, gy - 9], [x - 3.4, gy - 14], [x - 5, gy - 19], [x - 3.6, y1 + 9], [x - 5.4, y1 + 5], [x - 5.4, y1 + 1], [x + 5.4, y1 + 1], [x + 5.4, y1 + 5], [x + 3.6, y1 + 9], [x + 5, gy - 19], [x + 3.4, gy - 14], [x + 4.6, gy - 9]], { r: 0.6 }), M, { bev: 3.4 });
  for (const y of [gy - 13, y1 + 10]) F.piece(chain([[x - 4.2, y, 1.3], [x + 4.2, y, 1.3]]), C.goldD, { bev: 1.2 }); for (let y = gy - 20; y > y1 + 14; y -= 5) F.stamp(Math.round(x) - 1, Math.round(y) - 3, ['.l.', 'l.l', '.l.'], { l: o.old ? 'wood4' : 'wood1' });
  if (o.broken) { F.piece(poly([[x - 5, y1 + 4], [x - 4, y1 - 3], [x - 2, y1], [x, y1 - 6], [x + 2, y1 - 1], [x + 5, y1 + 4]]), C.char, { bev: 1.4 }); return [x, y1 + 6]; }
  F.piece(chain([[x - 5.4, y1 + 0.6, 1.8], [x + 5.4, y1 + 0.6, 1.8]]), C.gold, { bev: 1.6 }); F.piece(chain([[x, y1 - 1, 3.6], [x, y1 - 5, 3]]), VEL, { bev: 2 }); F.piece(chain([[x - 3.2, y1 - 5.4, 0.9], [x + 3.2, y1 - 5.4, 0.9]]), C.gold, { cast: 0 });
  const k = 0.92, py = y1 - 11; hand5(F, [x, py], -PI / 2, GLV, { pose: 'spread', k, s: d });
  for (const [u, v] of [[14.4, -6.6], [16.4, -2.6], [15.6, 3.2], [11.6, 8.2]]) { const X = x + v * d * k * 1.06, Y = py - u * k + 2; flame(F, X, Y, t + v, 0.86); }
  for (const [a, l] of [[-4, 6], [2, 9], [5, 5]]) { F.line([[x + a * 0.8, y1 - 3], [x + a * 0.9, y1 - 3 + l]], 'bone1'); F.dot(x + a * 0.9, y1 - 2 + l, 'bone0'); } // the wax runs down
  return [x + d * 4, y1 + 6];
}
// Round 275: one leg of the House, as the Whole Weight sets it down: a great turned post with lit windows in it, a red thread wound round it, an iron shoe.
function leg() {
  const F = new Fig(64, 196), x = 32, gy = 190; F.piece(poly([[x - 15, -4], [x + 15, -4], [x + 14, 60], [x + 17, 72], [x + 14, 84], [x + 14, 150], [x + 20, 166], [x - 20, 166], [x - 14, 150], [x - 14, 84], [x - 17, 72], [x - 14, 60]], { r: 1 }), WD, { bev: 9, tex: (a, b) => (hh(Math.round(a / 2), Math.round(b / 17), 5) > 0.8 ? 1 : 0) });
  for (const y of [70, 74, 148, 153]) F.piece(chain([[x - 15, y, 1.9], [x, y + 2, 1.9], [x + 15, y, 1.9]]), WL, { bev: 1.6, cast: 0 });
  for (const [y, k] of [[22, 1], [102, 1.1]]) { F.piece(poly([[x - 6 * k, y + 17], [x - 6 * k, y + 4], [x, y - 3], [x + 6 * k, y + 4], [x + 6 * k, y + 17]], { r: 0.6 }), C.goldD, { bev: 1.6 }); F.piece(poly([[x - 4 * k, y + 15], [x - 4 * k, y + 5], [x, y], [x + 4 * k, y + 5], [x + 4 * k, y + 15]]), LIT, { flat: true, line: 'wood7' }); F.line([[x, y + 1], [x, y + 15]], 'wood6'); F.line([[x - 4, y + 9], [x + 4, y + 9]], 'wood6'); }
  for (let t = 0; t < 4; t++) { const y = 2 + t * 38; F.piece(chain([[x - 15, y + 8, 1.1], [x - 6, y + 13, 1.3], [x + 6, y + 19, 1.3], [x + 15, y + 23, 1.1]]), RUN, { bev: 1 }); }
  F.piece(poly([[x - 21, 164], [x + 21, 164], [x + 25, gy - 6], [x + 22, gy], [x - 22, gy], [x - 25, gy - 6]], { r: 1.4 }), C.iron, { bev: 5 }); F.piece(chain([[x - 21, 166, 2.2], [x, 169, 2.4], [x + 21, 166, 2.2]]), C.gold, { bev: 2 }); for (const u of [-17, -6, 6, 17]) { F.dot(x + u, 177, 'iron1'); F.dot(x + u + 1, 178, 'iron6'); } F.line([[x - 20, gy - 5], [x + 20, gy - 5]], 'iron5');
  return F.frame(x, gy);
}
// A square of the House's underside: carved boards, the hatch in it, its light, and fingers over the rim. (x, y) the middle of its lower edge.
function hatch(F, x, y, w, t, o = {}) {
  const e = o.wide || 14, rag = (n) => (o.wide ? (hh(n, 2, 91) - 0.5) * 9 : 0), L = [], R = []; for (let q = 0; q < 6; q++) { const v = y - 17 + q * 3.7, u = w + e + q * 1.1; R.push([x + u + rag(q), v], [x + u + rag(q) * 0.4 + (o.wide ? 3 : 0), v + 1.8]); L.unshift([x - u + rag(q + 9) * 0.4 - (o.wide ? 3 : 0), v + 1.8], [x - u + rag(q + 9), v]); }
  const B = F.piece(poly([...R, ...L]), WB, { bev: 3, tex: (a, b) => (Math.round(b - y + 60) % 6 === 0 ? 1 : hh(Math.round(a / 7), Math.round(b), 6) > 0.85 ? 1 : 0) }); for (const s of [-1, 1]) for (let q = w + 14; q < w + e - 3; q += 17) for (const v of [-13, -4]) { F.dot(x + s * q, y + v, 'iron3', B); F.dot(x + s * q + 1, y + v, 'iron5', B); F.dot(x + s * q, y + v + 1, 'iron6', B); }
  F.piece(poly([[x - w + 4, y - 20], [x + w - 4, y - 20], [x + w - 1, y - 12], [x - w + 1, y - 12]]), WD, { bev: 2 }); for (const u of [-0.55, 0.55]) F.piece(chain([[x + w * u, y - 19, 1.2], [x + w * u, y - 13, 1.2]]), C.goldD, { bev: 1 }); // the lid, held up
  F.piece(poly([[x - w + 1, y - 13], [x + w - 1, y - 13], [x + w + 4, y - 1], [x - w - 4, y - 1]]), LIT, { flat: true, line: 'gold2' }); F.piece(poly([[x - w + 5, y - 11], [x + w - 5, y - 11], [x + w - 2, y - 2], [x - w + 2, y - 2]]), tone('gold', 'cloth0', 'cloth0', 'cloth0', 'gold0', 'gold0'), { flat: true, line: false });
  F.piece(chain([[x - w - 5, y + 0.4, 2.2], [x + w + 5, y + 0.4, 2.2]]), WL, { bev: 1.8 }); for (const s of [-1, 1]) { F.piece(chain([[x + s * (w + 1), y - 13, 1.7], [x + s * (w + 5.4), y, 1.9]]), WL, { bev: 1.6 }); F.piece(ell([x + s * (w + 5.4), y + 0.4], 3, 3), C.gold, { bev: 1.8 }); }
}
const roots = (F, L) => { for (const [x, y, l, d] of L) F.piece(chain([[x, y, 1.9], [x + d * 0.4, y + l * 0.35, 1.4], [x + d * 0.1, y + l * 0.7, 1], [x + d, y + l, 0.5]]), ROOT, { cast: 0 }); };

// ------------------------------------------------ in the Underfloor ---
function stair(t, i) {
  const F = new Fig(200, 204), cx = 100, gy = 196, n = 11, at = (k) => { const q = k / (n - 1); return [cx + sin(q * PI * 2) * -5, gy - 9 - k * 13.7 + (k > 5 ? Math.round(sin(t + k * 0.8) * 0.9) : 0), 43 - k * 2]; };
  const [hx, hy] = [cx, 30]; roots(F, [[hx - 41, 28, 28, -5], [hx + 42, 28, 36, 4], [hx + 37, 28, 18, 3]]); hatch(F, hx, hy, 26, t);
  { const x = hx + 5, y = hy + 9 + sin(t) * 0.7; F.piece(poly([[x - 4, hy - 9], [x + 7, hy - 8], [x + 6.4, y - 7], [x - 5, y - 7]]), SLV, { bev: 2.6 }); F.piece(chain([[x - 5, y - 6.6, 1.5], [x + 6, y - 6.6, 1.5]]), VEL, { bev: 1.3 }); hand5(F, [x + 0.6, y], PI / 2 - 0.1, GLV, { pose: 'rest', k: 0.86, s: 1, wag: t / 6.283 }); } // somebody up there has laid an arm over the rim
  const railL = [], railR = [], top = at(n - 1); for (const s of [-1, 1]) for (const u of [0.96, 0.62]) thread(F, [[top[0] + s * top[2] * u, top[1]], [hx + s * 24 * u, hy + 2]], u > 0.8 ? 'crimson1' : 'crimson3');
  const HOLD = { 9: [1, -0.1, 'pinch'], 8: [-1, 0.24, 'pinch'], 6: [1, 0.2, 'open'] };
  for (let k = n - 1; k >= 0; k--) { const [x, y, w] = at(k), up = k > 5;
    tread(F, x, y, w, k, { t: i, seed: 30, tilt: up ? (hh(k, 5) - 0.5) * 3 : 0, rise: up ? 3 : 8.4, lit: k > 7 ? 0.85 : k > 4 ? 0.4 : 0 });
    if (k % 2 === 0) { railL.push(post(F, x - w + 1.5, y - 2, 15 - k * 0.4)); railR.push(post(F, x + w - 1.5, y - 2, 15 - k * 0.4)); } else { railL.push([x - w + 1.5, y - 14 + k * 0.3]); railR.push([x + w - 1.5, y - 14 + k * 0.3]); }
    const h = HOLD[k]; if (h) { const [s, a, pose] = h; reach(F, [x + s * (w + 5), y + (pose === 'open' ? 5 : 1)], s > 0 ? PI + a : -a, s > 0 ? -1 : 1, pose, t, 1, 27); } }
  for (const R of [railL, railR]) for (let q = 0; q < R.length - 2; q += 2) { const P = rope(R[q], R[q + 2], 2.4 + sin(t + q) * 0.7); thread(F, P, 'crimson1'); thread(F, P.map(([x, y]) => [x, y + 1]), 'crimson4'); }
  const b = at(0); for (const s of [-1, 1]) { const p = newel(F, b[0] + s * (b[2] + 9), gy, 36, t + s, s), R = s < 0 ? railL : railR; thread(F, rope(R[R.length - 1], p, 2), 'crimson1'); }
  // the runner's end lies on the boards, unravelling
  { const rw = b[2] * 0.5; F.piece(poly([[b[0] - rw, gy - 1], [b[0] + rw, gy - 1], [b[0] + rw + 1.6, gy + 5], [b[0] - rw - 1.6, gy + 5]]), RUND, { bev: 1, line: 'outline' }); F.line([[b[0] - rw - 1, gy + 3], [b[0] + rw + 1, gy + 3]], 'gold2'); for (let u = -rw; u <= rw; u += 3) F.line([[b[0] + u, gy + 5], [b[0] + u * 1.05 + (hh(u, 4) - 0.5) * 2, gy + 7]], 'crimson2'); }
  for (let k = 0; k < 9; k++) { const q = (k / 9 + i / 8) % 1, y = 34 + q * 120, x = cx + (hh(k, 21) - 0.5) * (30 + q * 40) + sin(q * 9) * 2; F.dot(x, y, k % 3 ? 'gold1' : 'gold0'); }
  return F.frame(cx, gy);
}

// ------------------------------------------------------------ in Vael ---
// It begins on the ashes of a burnt house as that house's own steps, turns into the other kind on the way up, and ends short of a square of
// somebody's floor that hangs in the air. A hand is held out of the light for whoever comes.
function vstair(t, i) {
  const F = new Fig(196, 246), cx = 98, gy = 236, n = 11, at = (k) => { return [cx - 7 + k * 1.1 + sin(k * 0.65) * 4, gy - 9 - k * 13.2 + (k > 4 ? Math.round(sin(t + k * 0.75)) : 0), 37 - k * 1.7 + (hh(k, 17) - 0.5) * (k < 4 ? 4 : 1)]; };
  F.piece(ell([cx - 4, gy - 3], 58, 8), mat('ink', 5, 4, 3, 2, 1), { bev: 3 }); for (let k = 0; k < 13; k++) { const x = cx - 54 + k * 8.2, h = 3 + hh(k, 3) * 7; F.piece(poly([[x, gy - 1], [x + 2, gy - h], [x + 6, gy - h * 0.6], [x + 9, gy - 1]]), C.char, { cast: 0 }); if (hh(k, 8) > 0.5) F.dot(x + 4, gy - 3, Math.floor(i / 2 + k) % 3 ? 'ember2' : 'ember1'); }
  for (const [a, b, c, d, r] of [[-56, -4, -34, -30, 2.6], [50, -3, 33, -24, 2.4], [-60, -10, -40, -4, 2]]) F.piece(chain([[cx + a, gy + b, r], [cx + c, gy + d, r * 0.8]]), C.char, { bev: 2 });
  const hx = cx + 4, hy = 50; roots(F, [[hx - 62, 44, 50, -6], [hx - 48, 46, 26, 4], [hx - 68, 44, 20, -3], [hx + 44, 46, 40, 5], [hx + 71, 44, 30, 4]]);
  { const x = hx + 58, y = 70 + sin(t) * 0.8; F.piece(chain([[x - 1, 42, 1.4], [x + 1, y + 4, 1]]), ROOT, { cast: 0 }); const id = F.piece(poly([[x - 4.6, y], [x + 4.6, y], [x + 8, y + 10], [x + 5, y + 34], [x - 5, y + 34], [x - 8, y + 10]], { r: 0.6 }), mat('wood', 3, 5, 6, 7, 8), { bev: 2.4 }); for (const q of [6, 18, 29]) F.piece(chain([[x - (q < 12 ? 7 : 6), y + q, 1], [x + (q < 12 ? 7 : 6), y + q, 1]]), C.ironD, { on: id }); F.piece(chain([[x - 7, y + 4, 0.9], [x - 8, y + 20, 0.8], [x - 5, y + 42, 0.4]]), ROOT, { cast: 0 }); } // somebody's coffin, on its way
  hatch(F, hx, hy, 25, t, { wide: 48 });
  const railL = [], railR = [], top = at(n - 1); for (const [u, v] of [[-0.95, -0.9], [-0.5, -0.5], [0.5, 0.5], [0.95, 0.9]]) thread(F, rope([top[0] + top[2] * u, top[1]], [hx + 24 * v, hy + 2], sin(t + u * 4) * 1.2), Math.abs(u) > 0.8 ? 'crimson1' : 'crimson3');
  const HOLD = { 9: [-1, 0.22, 'pinch'], 7: [1, -0.05, 'pinch'], 5: [-1, -0.2, 'open'] };
  for (let k = n - 1; k >= 0; k--) { const [x, y, w] = at(k), up = k > 4, old = k < 2 ? 2 : k < 4 ? 1 : 0;
    tread(F, x, y, w, k, { t: i, seed: 60, tilt: k < 3 ? [2.4, -2, 1][k] : up ? (hh(k, 5) - 0.5) * 3 : 0, rise: up ? 3 : 8.6, old, bare: k < 2, lit: k > 7 ? 0.85 : k > 4 ? 0.35 : 0 });
    if (k < 2) for (let q = 0; q < 7; q++) if (Math.floor(i / 2 + q + k) % 4) F.dot(x - w + 6 + hh(q, k, 12) * (w * 2 - 12), y + 1 + Math.floor(hh(q, k, 13) * 2), q % 3 ? 'ember2' : 'ember1');
    if (k === 2) { const rw = w * 0.5; for (let u = -rw + 1; u < rw; u += 2) F.line([[x + u, y + 8], [x + u + (hh(u, 6) - 0.5) * 3, y + 10 + hh(u, 7) * 7]], u % 4 ? 'crimson3' : 'crimson1'); } // where the runner burnt off
    if (k % 2 === 0 && k > 1) { railL.push(post(F, x - w + 1.5, y - 2, 14 - k * 0.35, old)); railR.push(post(F, x + w - 1.5, y - 2, 14 - k * 0.35, old)); }
    const h = HOLD[k]; if (h) { const [s, a, pose] = h; reach(F, [x + s * (w + 5), y + (pose === 'open' ? 5 : 1)], s > 0 ? PI + a : -a, s > 0 ? -1 : 1, pose, t, 1, 27); } }
  for (const R of [railL, railR]) for (let q = 0; q < R.length - 1; q++) { const P = rope(R[q], R[q + 1], 2.6 + sin(t + q) * 0.8); thread(F, P, 'crimson1'); thread(F, P.map(([x, y]) => [x, y + 1]), 'crimson4'); }
  { const b = at(0), pr = newel(F, b[0] + b[2] + 9, gy - 1, 35, t, 1, { old: true }), pl = newel(F, b[0] - b[2] - 9, gy - 1, 24, t, -1, { old: true, broken: true }); thread(F, rope(railR[railR.length - 1], pr, 4), 'crimson1'); thread(F, [railL[railL.length - 1], [pl[0] + 4, pl[1] - 8], [pl[0] + 3, pl[1] + 6 + sin(t)]], 'crimson1'); }
  // the hand out of the light
  { const x = hx + 1 + sin(t) * 0.8, y = hy + 16 + cos(t) * 0.8; F.piece(poly([[x - 6, hy - 6], [x + 6, hy - 6], [x + 7.6, y - 9], [x - 7.6, y - 9]]), SLV, { bev: 3 }); F.piece(chain([[x - 6.6, y - 9, 1.7], [x + 6.6, y - 9, 1.7]]), VEL, { bev: 1.4 }); F.piece(chain([[x - 5.4, y - 6.8, 0.8], [x + 5.4, y - 6.8, 0.8]]), C.gold, { cast: 0 }); hand5(F, [x, y - 1], PI / 2, GLV, { pose: 'open', k: 1, s: -1, wag: t / 6.283 }); }
  for (let k = 0; k < 14; k++) { const q = (k / 14 + i / 8) % 1, x = hx + (hh(k, 21) - 0.5) * (30 + q * 56); F.dot(x + sin(q * 9) * 2, 54 + q * 160, k % 3 ? 'gold1' : 'cloth1'); }
  return F.frame(cx, gy);
}

// ------------------------------------------- the way back, and the posts ---
// A square sawn out of the boards: a rim of carved timber with gold corners, and the red stair going down into Vael's night.
function gap() {
  const F = new Fig(104, 62), cx = 52, x0 = 10, x1 = 94, y0 = 6, y1 = 52;
  F.piece(poly([[x0 - 2, y0 - 2], [x1 + 2, y0 - 2], [x1 + 6, y1 + 4], [x0 - 6, y1 + 4]]), WB, { bev: 3, tex: (x, y) => (hh(Math.round(x / 8), Math.round(y), 7) > 0.86 ? 1 : 0) });
  const id = F.piece(poly([[x0 + 5, y0 + 4], [x1 - 5, y0 + 4], [x1 - 3, y1 - 4], [x0 + 3, y1 - 4]]), NIGHT, { flat: true, line: 'outline' }); stars(F, id, 14, 22, [x0 + 6, y0 + 5, x1 - 6, y0 + 22]);
  for (let r = 0; r < 4; r++) for (let x = x0 + 4; x < x1 - 4;) { const w = 5 + Math.floor(hh(x, r, 41) * 8), h = 3 + Math.floor(hh(x, r, 42) * 5), y = y0 + 22 + r * 8; for (let v = -h; v < 6; v++) for (let u = 0; u < w; u++) F.dot(x + u, y + v, v === -h ? 'slate4' : r > 1 ? 'ink2' : 'ink1', id); for (let u = 2; u < w - 1; u += 3) if (hh(x + u, r, 43) < 0.42) F.dot(x + u, y - h + 2, hh(u, x, 44) < 0.4 ? 'gold0' : 'ember1', id); x += w + 1; }
  F.piece(poly([[x0 + 5, y0 + 4], [x1 - 5, y0 + 4], [x1 - 6, y0 + 8], [x0 + 6, y0 + 8]]), mat('shroud', 5, 6, 7, 8, 8), { bev: 1, on: id, line: 'outline' }); // the cut end of the boards
  for (let k = 4; k >= 0; k--) { const y = y0 + 12 + k * 7.6, w = 25 - k * 2.6, rw = w * 0.52; const a = F.piece(poly([[cx - w + 1, y - 4], [cx + w - 1, y - 4], [cx + w, y], [cx - w, y]]), k > 2 ? WB : WD, { bev: 1.2 }); const r = F.piece(poly([[cx - rw, y - 4], [cx + rw, y - 4], [cx + rw, y], [cx - rw, y]]), k > 2 ? RUND : RUN, { on: a, line: false }); void r; F.piece(chain([[cx - w, y + 0.4, 1.2], [cx + w, y + 0.4, 1.2]]), k > 2 ? WD : WL, { bev: 1.2 }); F.piece(chain([[cx - rw, y + 0.4, 1.2], [cx + rw, y + 0.4, 1.2]]), k > 2 ? RUND : RUN, { cast: 0, line: false }); for (const s of [-1, 1]) F.dot(cx + s * rw, y, k > 2 ? 'gold3' : 'gold1'); }
  F.piece(poly([[x0 - 3, y1 - 5], [x1 + 3, y1 - 5], [x1 + 6, y1 + 4], [x0 - 6, y1 + 4]]), WD, { bev: 2.4 }); F.line([[x0 + 2, y1], [x1 - 2, y1]], 'wood6'); for (let u = 0; u < 9; u++) F.stamp(cx - 36 + u * 9 - 1, y1 - 3, ['.l.', 'l.l', '.l.'], { l: 'wood1' });
  for (const [x, y] of [[x0, y0 + 1], [x1, y0 + 1], [x0 - 2, y1], [x1 + 2, y1]]) { F.piece(poly([[x - 5, y - 4], [x + 5, y - 4], [x + 5, y + 4], [x - 5, y + 4]]), C.gold, { bev: 1.8 }); F.dot(x, y, 'gold4'); }
  return F.frame(cx, y1 + 4);
}
const newels = eight((t) => { const F = new Fig(36, 66); newel(F, 18, 62, 34, t, 1); return F.frame(18, 62); });
// One tread from the side, for the way up behind a loading screen. The walker goes to the right and up.
function step() {
  const F = new Fig(44, 40), y = 12, id = F.piece(poly([[4, y + 2], [38, y + 2], [38, y + 18], [8, y + 18]]), NIGHT, { flat: true, line: 'ink0' }); stars(F, id, 5, 16, [8, y + 5, 37, y + 17]); F.piece(poly([[5, y + 2], [9, y + 2], [12, y + 18], [8, y + 18]]), WD, { bev: 1.4 }); F.piece(poly([[34, y + 2], [38, y + 2], [38, y + 18], [35, y + 18]]), WB, { bev: 1.4 });
  F.piece(rect(2, y - 2, 39, 5, 1), WD, { bev: 2 }); F.piece(rect(6, y - 4, 31, 3.4, 0.6), RUN, { bev: 1.2 }); F.line([[6, y - 1], [36, y - 1]], 'gold2'); for (let u = 8; u < 36; u += 4) F.dot(u, y - 3, 'gold1'); F.piece(ell([3.4, y + 0.4], 1.8, 2.6), C.gold, { bev: 1.4 }); return F.frame(4, y - 4);
}
export default { stair: eight(stair), vstair: eight(vstair), gap: () => [gap()], newel: newels, step: () => [step()], wleg: () => [leg()] };
