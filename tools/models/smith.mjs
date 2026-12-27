// The Bloodsmith's animations (round 232): sheet `smith`, one more a set and premium skin, and `smithw` (one a skin that has its
// own hammer), the hammer by itself grown once and twice, frame for frame (`<anim>1`, `<anim>2`): the game lays it over the
// small one in the figure's hands as the smith's health falls.
import { SKINS } from './hero.mjs';
import { smithModel, HAMMER } from './smithbody.mjs';
import { flinch, dashing, falling } from './base.mjs';

const STANCE = { fh: [9, 9.5, 3], swing: -1.2, bh: [-2, 13.5, 1] };
export const smithAnims = (skin, more = {}) => { const M = (o) => smithModel({ skin, ...STANCE, ...o, ...more }); return {
  idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = Math.sin(i / 8 * Math.PI * 2); return M({ ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], bend: [0.4, 0.4], cape: k * 0.8 - 0.4, fh: [9 + k * 0.4, 9.5 - k * 0.4, 3], swing: -1.2 + k * 0.05, bh: [-2 - k * 0.4, 13.5 + k * 0.3, 1] }); }),
  // A heavy walk: the weight rolls from foot to foot, the hammer carried low behind the front hand.
  run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const t = i / 8, AMP = 6.4, HT = 3.4, w = Math.sin(t * Math.PI * 2);
    const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: HT * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
    const b = leg(t + 0.5), f = leg(t);
    return M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x - 1.4, f.x + 1.4], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4, lean: 1.8, fh: [6 + w * 3, 10 - Math.abs(w), 2.5], swing: -0.62 + w * 0.12, bh: [1 - w * 5.4, 11.5 - Math.abs(w) * 1.5, 1], nod: [0.4, 0] });
  }),
  // The first blow: the hammer hauled up behind the head and brought down in front.
  swing: () => [
    M({ bob: 1, lean: -3.6, legs: [-8, 5], bend: [2, 0], fh: [-2, -10, 1], swing: -2.3, bh: [9, -3, 4], cape: 1, nod: [0.6, 0.4] }),
    M({ bob: 0, lean: 1, legs: [-9, 7], lift: [0, 2.4], fh: [6, -11, 2], swing: -1.35, bh: [7, 2, 4], cape: -3, nod: [1, 0.2] }),
    M({ bob: 4, lean: 5.4, legs: [-13, 10], fh: [13, 1, 3], swing: 0.12, bh: [3, 9, 2], cape: -8, nod: [1.6, 1.4] }),
    M({ bob: 6, lean: 6, legs: [-13, 10], bend: [0, 2], fh: [10, 9.5, 3], swing: 0.72, bh: [1, 10, 2], cape: -9, nod: [2, 2.6] }),
    M({ bob: 6, lean: 5.4, legs: [-13, 10], bend: [0, 2], fh: [9.6, 10, 3], swing: 0.78, bh: [0, 11, 2], cape: -6, nod: [1.8, 2.8] }),
    M({ bob: 4, lean: 3.4, legs: [-10, 8], bend: [0, 1], fh: [9, 9.8, 3], swing: 0.4, bh: [-1, 12, 1], cape: -3, nod: [1.2, 1.4] }),
    M({ bob: 2, lean: 1.4, legs: [-7, 6], fh: [9, 9.4, 3], swing: -0.4, bh: [-2, 13, 1], cape: -2, nod: [0.6, 0.6] }),
    M({ bob: 1, lean: 0.4, legs: [-4, 4], bend: [0.6, 0.6], swing: -1, cape: -1 }),
  ],
  // The second: from low behind the hip, round and up.
  swing2: () => [
    M({ bob: 4, lean: -2.4, legs: [-5, 8], bend: [1, 2], fh: [-6, 9, 1], swing: 2.5, bh: [8, 3, 4], cape: 2, nod: [0.6, 1] }),
    M({ bob: 4, lean: 2, legs: [-9, 8], bend: [0, 2], fh: [3, 12, 3], swing: 1.35, bh: [5, 5, 4], cape: -5, nod: [1.4, 1.6] }),
    M({ bob: 3, lean: 5.4, legs: [-13, 9], fh: [14, 4, 3], swing: 0.05, bh: [-1, 7, 2], cape: -9, nod: [1.6, 1] }),
    M({ bob: 1, lean: 4.4, legs: [-12, 8], fh: [11, -7, 3], swing: -1, bh: [-5, 8, 1], cape: -8, nod: [1, -0.6] }),
    M({ bob: 1, lean: 3, legs: [-11, 7], lift: [1.6, 0], fh: [7, -10, 2], swing: -1.7, bh: [-5, 9, 1], cape: -5, nod: [0.6, -0.8] }),
    M({ bob: 1, lean: 1.8, legs: [-8, 6], fh: [8, -4, 3], swing: -1.6, bh: [-4, 11, 1], cape: -3, nod: [0.4, 0] }),
    M({ bob: 2, lean: 1, legs: [-6, 5], fh: [9, 4, 3], swing: -1.35, bh: [-3, 12.5, 1], cape: -2, nod: [0.3, 0.3] }),
    M({ bob: 1, lean: 0.4, legs: [-4, 4], bend: [0.6, 0.6], cape: -1 }),
  ],
  // Round and round with the hammer at arm's length (Open Furnace, the wide blows). One turn; the game mirrors him halfway.
  spin: () => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const th = k / 8 * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    return M({ bob: k % 2 ? 2 : 1, bend: [1.2, 1.2], legs: [-6 - sn, 6 + sn], lean: -c * 1.6, cape: sn * 7 - 3, fh: [c * 12, 2 + sn * 2, 2 + sn * 4], swing: c >= 0 ? sn * 0.3 : Math.PI - sn * 0.3, bh: [-c * 8 + 2, 5 - sn * 2, 1 - sn * 4], nod: [c * 0.6, 0.6] }); }),
  // A rite: the free fist drawn back, then opened toward the foes; the furnace leads.
  cast: () => [
    M({ bob: 2, lean: -3.4, legs: [-7, 4], bend: [2, 0], fh: [3, 9, 3], swing: -0.7, bh: [-7, 3, 0], cape: 1, nod: [0.6, 0.8] }),
    M({ bob: 1, lean: 3, legs: [-10, 7], fh: [-2, 10, 1], swing: 2.4, bh: [16, 1, 4], cape: -5, nod: [1, 0.2] }),
    M({ bob: 3, lean: 4, legs: [-11, 8], bend: [0, 1.4], fh: [-3, 10, 1], swing: 2.5, bh: [17, 3, 4], cape: -6, nod: [1.4, 1] }),
    M({ bob: 2, lean: 1.4, legs: [-6, 5], fh: [6, 10, 3], swing: -0.4, bh: [4, 9, 4], cape: -3, nod: [0.6, 0.6] }),
  ],
  // The hammer brought down with both hands and all his weight (Falling Hammer, the shrine, the great rites).
  slam: () => [
    M({ bob: 0, lean: -2, legs: [-7, 7], lift: [0, 1], fh: [-1, -12, 3.4], swing: -2, bh: [11, -13, 4], cape: 2, nod: [0.4, -0.6] }),
    M({ bob: 7, lean: 5, legs: [-12, 11], bend: [2, 3], fh: [8, 9, 3], swing: 0.95, bh: [20, 9, 4], cape: 5, nod: [2, 3] }),
    M({ bob: 7, lean: 5, legs: [-12, 11], bend: [2, 3], fh: [8, 9.6, 3], swing: 1, bh: [20, 9.6, 4], cape: 1, nod: [2, 3.4] }),
    M({ bob: 4, lean: 2.6, legs: [-9, 8], bend: [1, 1], fh: [9, 9, 3], swing: 0.3, bh: [6, 10, 4], cape: -2, nod: [1.2, 1.6] }),
  ],
  // Off the ground, knees up, the hammer over his head.
  leap: () => [
    M({ bob: -2, lean: 2, legs: [-7, 6], lift: [3, 7], bend: [2, 3], fh: [0, -13, 3.4], swing: -2, bh: [12, -13, 4], cape: 5, nod: [1, -0.6] }),
    M({ bob: -2, lean: 3, legs: [-6, 7], lift: [6, 4], bend: [3, 2], fh: [2, -13, 3.4], swing: -1.7, bh: [14, -12, 4], cape: 8, nod: [1.4, 0.6] }),
  ],
  // The free arm: wound up and flung (the hook, the leash, the spear).
  throw: () => [
    M({ bob: 2, lean: -4.4, legs: [-8, 5], lift: [0, 2], bend: [2, 1], fh: [7, 8, 3], swing: -0.4, bh: [-9, -5, 0], cape: 2, nod: [0.8, 0.4] }),
    M({ bob: 3, lean: 5.4, legs: [-13, 9], fh: [-4, 9, 1], swing: 2.5, bh: [18, -2, 4], cape: -7, nod: [1.4, 1] }),
    M({ bob: 4, lean: 5, legs: [-12, 9], bend: [0, 1.5], fh: [-3, 10, 1], swing: 2.5, bh: [14, 8, 4], cape: -8, nod: [1.6, 1.8] }),
    M({ bob: 2, lean: 1.4, legs: [-6, 5], fh: [7, 10, 3], swing: -0.5, cape: -3 }),
  ],
  // Anvil Charge: head down behind the near shoulder, short heavy steps.
  charge: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8, w = Math.sin(t * Math.PI * 2), c = Math.cos(t * Math.PI * 2);
    return M({ bob: 4 + (i % 4 < 2 ? 2 : 0), ph: i / 2, legs: [-3 - w * 10, 3 + w * 10], lift: [Math.max(0, -c) * 4, Math.max(0, c) * 4], bend: [1, 1], cape: -9, lean: 8, fh: [-8, 7, 1], swing: 2.75, bh: [11, 4 + w, 3.4], nod: [2.6, 4] }); }),
  hit: () => flinch(M, [
    { bob: 2, lean: -5, legs: [-9, 6], lift: [0, 2], bend: [1.5, 0], cape: 3, blink: true, fh: [8, 2, 3], swing: -1.7, bh: [-6, 4, 0], nod: [2.6, 1.8] },
    { bob: 4, lean: -3.6, legs: [-10, 4], bend: [2, 1], cape: 1, fh: [8, 8, 3], swing: -0.9, bh: [-4, 10, 1], nod: [2, 2] },
    { bob: 2, lean: -1.2, legs: [-7, 4], bend: [1, 0], cape: -1, nod: [0.8, 0.8] },
  ], { legs: [-2, 2], bend: [0.4, 0.4], cape: -0.4 }, STANCE),
  die: () => falling(M, [
    { lean: -3, legs: [-5, 3], cape: 3, blink: true, fh: [7, 1, 3], swing: -1.9, bh: [-6, 2, 0] },
    { bob: 5, bend: [2, 2], legs: [-4, 4], lean: 1, cape: 2, blink: true, fh: [8, 11, 3], swing: 0.6, bh: [2, 10, 2], nod: [1, 1.6] },
    { bob: 8, bend: [3, 3], legs: [-5, 5], lean: 2, cape: 2, blink: true, fh: [8, 11.5, 3], swing: 1.1, bh: [4, 11, 3], nod: [1.6, 2.6] },
  ], STANCE),
  dash: () => dashing(M, [
    { bob: 4, lean: 6, legs: [-13, 6], lift: [0, 3], bend: [0, 2], cape: -6, fh: [-2, 9, 1], swing: 2.2, bh: [8, 5, 3.4], nod: [2, 1.4] },
    { bob: 7, lean: 9, legs: [-16, 11], lift: [4, 2], cape: -9, fh: [-7, 7, 1], swing: 2.8, bh: [12, 4, 3.4], nod: [2.6, 3] },
    { bob: 5, lean: 1.6, legs: [-8, 11], bend: [2, 1], cape: -7, fh: [2, 10, 1], swing: 1.6, bh: [4, 9, 3], nod: [1.2, 1.4] },
  ], { legs: [-2, 2], bend: [0.4, 0.4], cape: -0.4 }, STANCE),
}; };
// The hammer alone, at its second and third size.
const grown = (skin) => { const out = {}; for (const w of [1, 2]) for (const [a, fn] of Object.entries(smithAnims(skin, { weapon: w, layer: true }))) out[a + w] = fn; return out; };
const mine = Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'smith');
export default { smith: smithAnims(null), smithw: grown(null), ...Object.fromEntries(mine.flatMap((k) => [[`smith_${k}`, smithAnims(k)], ...(HAMMER[k] ? [[`smithw_${k}`, grown(k)]] : [])])) };
