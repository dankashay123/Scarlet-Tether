// The Bloodsmith's animations (round 232): sheet `smith`, one more a set and premium skin, and `smithw` (one a skin that has its
// own sword), the sword by itself grown once and twice, frame for frame (`<anim>1`, `<anim>2`): the game lays it over the
// small one in the figure's hands as the smith's health falls.
import { SKINS } from './hero.mjs';
import { smithModel, SWORD } from './smithbody.mjs';
import { flinch, dashing, falling } from './base.mjs';
import { acting } from './mood.mjs'; // round 279

// At rest and running the near hand alone trails the sword behind (carry); for a blow both hands take it (T).
const STANCE = { carry: true, fh: [4.6, 10.6, 3], bh: [-3.6, 12, 1], swing: -3.56 };
export const smithAnims = (skin, more = {}) => { const M = (o) => smithModel({ skin, ...STANCE, ...o, ...more }), T = (o) => M({ carry: false, ...o }); return {
  idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = Math.sin(i / 8 * Math.PI * 2); return M({ ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], bend: [0.4, 0.4], cape: k * 0.8 - 0.4, fh: [4.6 - k * 0.3, 10.6 - k * 0.3, 3], bh: [-3.6 - k * 0.3, 12 - k * 0.3, 1], swing: -3.56 + k * 0.025 }); }),
  run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const t = i / 8, AMP = 7, HT = 3.8, w = Math.sin(t * Math.PI * 2);
    const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: HT * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
    const b = leg(t + 0.5), f = leg(t);
    return M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x - 1.2, f.x + 1.2], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4.6, lean: 3, fh: [4 + w * 5, 9 - Math.abs(w) * 1.6, 2.5], swing: -3.41 + w * 0.05, bh: [-4 - w * 1.4, 12.4, 1], nod: [0.8, 0.2] });
  }),
  // The first blow: hauled back over the shoulder, then down in front with the whole body.
  swing: () => [
    T({ bob: 1, lean: -3.4, legs: [-8, 5], bend: [2, 0], fh: [-7, -5, 1], swing: -2.5, cape: 1, nod: [0.6, 0.4] }),
    T({ bob: 0, lean: 0.6, legs: [-9, 7], lift: [0, 2.4], fh: [-2, -11, 2], swing: -1.5, cape: -3, nod: [1, 0.2] }),
    T({ bob: 4, lean: 5, legs: [-13, 10], fh: [6, -1, 3], swing: -0.05, cape: -8, nod: [1.6, 1.2] }),
    T({ bob: 6, lean: 5.6, legs: [-13, 10], bend: [0, 2], fh: [5, 7.4, 3], swing: 0.5, cape: -9, nod: [2, 2.4] }),
    T({ bob: 6, lean: 5.2, legs: [-13, 10], bend: [0, 2], fh: [4.8, 8, 3], swing: 0.55, cape: -6, nod: [1.8, 2.6] }),
    T({ bob: 4, lean: 3.4, legs: [-10, 8], bend: [0, 1], fh: [3, 5, 3], swing: -0.5, cape: -3, nod: [1.2, 1.4] }),
    T({ bob: 2, lean: 1.4, legs: [-7, 6], fh: [-1, 0, 3], swing: -1.7, cape: -2, nod: [0.6, 0.6] }),
    M({ bob: 1, lean: 0.2, legs: [-4, 4], bend: [0.6, 0.6], bh: [-5, 7, 1], swing: -2.7, cape: -1 }),
  ],
  // The second: from low behind the hip, round and up.
  swing2: () => [
    T({ bob: 4, lean: -1.6, legs: [-6, 8], bend: [1, 2], fh: [-9, 10, 1], swing: 2.72, cape: 2, nod: [0.6, 1] }),
    T({ bob: 4, lean: 2, legs: [-9, 8], bend: [0, 2], fh: [-3, 11.4, 3], swing: 1.5, cape: -5, nod: [1.4, 1.6] }),
    T({ bob: 3, lean: 5, legs: [-13, 9], fh: [6, 4, 3], swing: 0.16, cape: -9, nod: [1.6, 1] }),
    T({ bob: 1, lean: 4.2, legs: [-12, 8], fh: [4, -5.4, 3], swing: -0.86, cape: -8, nod: [1, -0.6] }),
    T({ bob: 1, lean: 3, legs: [-11, 7], lift: [1.6, 0], fh: [-1, -9, 2], swing: -1.8, cape: -5, nod: [0.6, -0.8] }),
    T({ bob: 1, lean: 1.8, legs: [-8, 6], fh: [-4, -5, 3], swing: -2.3, cape: -3, nod: [0.4, 0] }),
    M({ bob: 2, lean: 1, legs: [-6, 5], bh: [-5, 6, 1], swing: -2.85, cape: -2, nod: [0.3, 0.3] }),
    M({ bob: 1, lean: 0.4, legs: [-4, 4], bend: [0.6, 0.6], swing: -3.3, cape: -1 }),
  ],
  // Round 234, the third blow with the sword at its largest: hauled up off the back foot, held there, then brought down on the floor.
  heavy: () => [
    T({ bob: 3, lean: -4, legs: [-9, 6], bend: [2, 1], fh: [-7, -3, 1], swing: -2.75, cape: 2, nod: [0.4, 0.8] }),
    T({ bob: 0, lean: -2.6, legs: [-8, 7], lift: [0, 3.4], bend: [0, 2], fh: [-4, -11.4, 3.4], swing: -2.1, cape: 3, nod: [0.2, -0.8] }),
    T({ bob: -1, lean: -1.6, legs: [-8, 8], lift: [0, 4.4], bend: [0, 2], fh: [-3.4, -12.4, 3.4], swing: -2.2, cape: 4, nod: [0.4, -1] }),
    T({ bob: 3, lean: 4.6, legs: [-13, 10], fh: [6, -6.4, 3], swing: -0.75, cape: -7, nod: [1.4, 0.8] }),
    T({ bob: 8, lean: 6.4, legs: [-15, 12], bend: [2, 3], fh: [5, 6.6, 3], swing: 0.6, cape: -10, nod: [2.4, 3.2] }),
    T({ bob: 8, lean: 6, legs: [-15, 12], bend: [2, 3], fh: [4.8, 7.2, 3], swing: 0.64, cape: 3, nod: [2.4, 3.6] }),
    T({ bob: 6, lean: 4, legs: [-12, 10], bend: [1, 2], fh: [4, 7.6, 3], swing: 0.3, cape: -1, nod: [1.6, 2] }),
    T({ bob: 3, lean: 1.8, legs: [-8, 7], bend: [1, 1], fh: [0, 2, 3], swing: -1.5, cape: -2, nod: [0.8, 0.8] }),
  ],
  // Round and round with the sword at arm's length (Open Furnace, the wide blows). One turn; the game mirrors it halfway.
  spin: () => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const th = k / 8 * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    return T({ bob: k % 2 ? 2 : 1, bend: [1.2, 1.2], legs: [-7 - sn, 7 + sn], lean: -c * 1.8, cape: sn * 7 - 3, fh: [-3 + c * 8, 5 + sn * 2, 2 + sn * 4], swing: c >= 0 ? sn * 0.3 : Math.PI - sn * 0.3, nod: [c * 0.6, 0.6] }); }),
  // A rite: the sword lowered in the far hand, the near fist drawn back, then opened toward the foes.
  cast: () => [
    T({ two: false, bob: 2, lean: -3.2, legs: [-7, 4], bend: [2, 0], fh: [4, 9, 3], swing: 0.7, bh: [-7, 3, 0], cape: 1, nod: [0.6, 0.8] }),
    T({ two: false, bob: 1, lean: 3, legs: [-10, 7], fh: [-2, 12, 1], swing: 2.5, bh: [15, 0, 4], cape: -5, nod: [1, 0.2] }),
    T({ two: false, bob: 3, lean: 4, legs: [-11, 8], bend: [0, 1.4], fh: [-3, 12, 1], swing: 2.55, bh: [15.2, 2, 4], cape: -6, nod: [1.4, 1] }),
    M({ bob: 2, lean: 1.4, legs: [-6, 5], swing: -3.4, cape: -3, nod: [0.6, 0.6] }),
  ],
  // The sword brought down with both hands and the smith's whole weight (Falling Blade, the shrine, the great rites).
  slam: () => [
    T({ bob: 0, lean: -2, legs: [-7, 7], lift: [0, 1], fh: [-5, -11, 3.4], swing: -2.05, cape: 2, nod: [0.4, -0.6] }),
    T({ bob: 7, lean: 4.6, legs: [-12, 11], bend: [2, 3], fh: [4, 6, 3], swing: 0.72, cape: 5, nod: [2, 3] }),
    T({ bob: 7, lean: 4.6, legs: [-12, 11], bend: [2, 3], fh: [4, 6.6, 3], swing: 0.76, cape: 1, nod: [2, 3.4] }),
    T({ bob: 4, lean: 2.6, legs: [-9, 8], bend: [1, 1], fh: [4, 8.6, 3], swing: 0.2, cape: -2, nod: [1.2, 1.6] }),
  ],
  // Off the ground, knees up, the sword over the head.
  leap: () => [
    T({ bob: -2, lean: 2, legs: [-7, 6], lift: [3, 7], bend: [2, 3], fh: [-5, -12, 3.4], swing: -2.2, cape: 5, nod: [1, -0.6] }),
    T({ bob: -2, lean: 3, legs: [-6, 7], lift: [6, 4], bend: [3, 2], fh: [-3, -12, 3.4], swing: -1.8, cape: 8, nod: [1.4, 0.6] }),
  ],
  // The near arm: wound up and flung (the hook, the leash, the spear).
  throw: () => [
    T({ two: false, bob: 2, lean: -4.2, legs: [-8, 5], lift: [0, 2], bend: [2, 1], fh: [4, 8, 3], swing: 0.6, bh: [-9, -5, 0], cape: 2, nod: [0.8, 0.4] }),
    T({ two: false, bob: 3, lean: 5.4, legs: [-13, 9], fh: [-4, 11, 1], swing: 2.6, bh: [15.2, -2, 4], cape: -7, nod: [1.4, 1] }),
    T({ two: false, bob: 4, lean: 5, legs: [-12, 9], bend: [0, 1.5], fh: [-3, 11, 1], swing: 2.6, bh: [13, 7, 4], cape: -8, nod: [1.6, 1.8] }),
    M({ bob: 2, lean: 1.4, legs: [-6, 5], swing: -3.4, cape: -3 }),
  ],
  // Anvil Charge: the point leveled at whoever stands in the way, short heavy steps.
  charge: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8, w = Math.sin(t * Math.PI * 2), c = Math.cos(t * Math.PI * 2);
    return T({ bob: 4 + (i % 4 < 2 ? 2 : 0), ph: i / 2, legs: [-3 - w * 10, 3 + w * 10], lift: [Math.max(0, -c) * 4, Math.max(0, c) * 4], bend: [1, 1], cape: -9, lean: 7, fh: [2, 6 + w * 0.5, 3], swing: 0.06, nod: [2.2, 3.4] }); }),
  hit: () => flinch(M, [
    { bob: 2, lean: -5, legs: [-9, 6], lift: [0, 2], bend: [1.5, 0], cape: 3, blink: true, fh: [5, 3, 3], bh: [-7, 7, 1], swing: -3.1, nod: [2.6, 1.8] },
    { bob: 4, lean: -3.6, legs: [-10, 4], bend: [2, 1], cape: 1, fh: [6, 8, 3], bh: [-5, 11, 1], swing: -3.7, nod: [2, 2] },
    { bob: 2, lean: -1.2, legs: [-7, 4], bend: [1, 0], cape: -1, nod: [0.8, 0.8] },
  ], { legs: [-2, 2], bend: [0.4, 0.4], cape: -0.4 }, STANCE),
  die: () => falling(M, [
    { lean: -3, legs: [-5, 3], cape: 3, blink: true, fh: [6, 1, 3], bh: [-8, 5, 1], swing: -3 },
    { bob: 5, bend: [2, 2], legs: [-4, 4], lean: 1, cape: 2, blink: true, fh: [5, 10, 3], bh: [-5, 10, 1], swing: -3.5, nod: [1, 1.6] },
    { bob: 8, bend: [3, 3], legs: [-5, 5], lean: 2, cape: 2, blink: true, fh: [6, 10.4, 3], bh: [-6, 11, 1], swing: -3.36, nod: [1.6, 2.6] },
  ], STANCE),
  dash: () => dashing(M, [
    { bob: 4, lean: 6, legs: [-13, 6], lift: [0, 3], bend: [0, 2], cape: -6, fh: [6, 5, 3], bh: [-8, 9, 1], swing: -3.4, nod: [2, 1.4] },
    { bob: 7, lean: 9, legs: [-16, 11], lift: [4, 2], cape: -9, fh: [8, 3, 3], bh: [-12, 6, 1], swing: -3.28, nod: [2.6, 3] },
    { bob: 5, lean: 1.6, legs: [-8, 11], bend: [2, 1], cape: -7, fh: [6, 8, 3], bh: [-6, 11, 1], swing: -3.5, nod: [1.2, 1.4] },
  ], { legs: [-2, 2], bend: [0.4, 0.4], cape: -0.4 }, STANCE),
}; };
// The sword alone, at its second and third size.
const grown = (skin) => { const out = {}; for (const w of [1, 2]) for (const [a, fn] of Object.entries(smithAnims(skin, { weapon: w, layer: true }))) if (w > 1 || a !== 'heavy') out[a + w] = fn; return out; };
const mine = Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'smith');
export default { smith: smithAnims(null), smithw: grown(null), ...Object.fromEntries(mine.flatMap((k) => [[`smith_${k}`, acting('smith', smithAnims(k))], ...(SWORD[k] ? [[`smithw_${k}`, grown(k)]] : [])])) };
