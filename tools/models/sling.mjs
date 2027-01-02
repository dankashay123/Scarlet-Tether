// The Ossuarist's animations (round 252): sheet `sling`, one more a set and premium skin. The body is in slingbody.mjs.
import { SKINS } from './hero.mjs';
import { slingModel } from './slingbody.mjs';
import { flinch, dashing, falling, posedFrame } from './base.mjs';
import { acting } from './mood.mjs'; // round 279

const PI = Math.PI, STANCE = { fh: [4.6, 9.6], bh: [0.4, 12.4] }; // the sling hangs from the front hand; the near hand at the belt
export const slingAnims = (skin) => { const M = (o) => slingModel({ skin, ...STANCE, ...o }); return {
  idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = Math.sin(i / 8 * PI * 2); return M({ ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], cape: k - 0.4, fh: [4.6, 9.6 - k * 0.3], bh: [0.4, 12.4 + k * 0.3], blink: i === 6 }); }),
  // A long, stooping walk: the near arm swings against the legs, the sling after the front hand.
  run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const t = i / 8, AMP = 7.4, HT = 3.8, w = Math.sin(t * PI * 2), c = Math.cos(t * PI * 2);
    const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: HT * Math.sin(PI * u), bend: 1.6 * Math.sin(PI * u) }; };
    const b = leg(t + 0.5), f = leg(t);
    return M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4.2, lean: 2.6, nod: [0.8, 0.8], fh: [5 + w * 3.4, 8.6 - Math.abs(w)], bh: [-0.4 - w * 5.4, 12.4 - Math.abs(w) * 1.4], sl: [-4.4 - c * 3, 14] });
  }),
  dash: () => dashing(M, [
    { bob: 3, lean: 4, legs: [-12, 5], lift: [0, 3], bend: [0, 2], cape: -5, nod: [1.6, 1], fh: [9, 7], bh: [-6, 8], sl: [-7, 13] },
    { bob: 6, lean: 6.4, legs: [-15, 10], lift: [4, 2], cape: -9, nod: [2.4, 2.4], fh: [13, 5], bh: [-9, 7], sl: [-11, 10] },
    { bob: 4, lean: 1, legs: [-6, 9], bend: [2, 1], cape: -7, nod: [1.4, 1.6], fh: [7, 8], bh: [-5, 9], sl: [4, 14] },
  ], { cape: -0.4, sl: [0, 15] }, STANCE, { sl: [0, 15] }),
  hit: () => flinch(M, [
    { bob: 2, lean: -5.4, legs: [-8, 6], lift: [0, 2.4], bend: [1.5, 0], cape: 3, nod: [3, 2.4], blink: true, fh: [8, -1], bh: [-3, 8], sl: [11, -10] },
    { bob: 4, lean: -4, legs: [-10, 3], bend: [2, 1], cape: 1, nod: [2.2, 2.4], fh: [6, 5], bh: [2, 8], sl: [9, 12] },
    { bob: 2, lean: -1.4, legs: [-7, 3], bend: [1, 0], cape: -1, nod: [1, 1], fh: [5, 9], bh: [2, 9], sl: [-3, 14.6] },
  ], { cape: -0.4, sl: [0, 15] }, STANCE, { sl: [0, 15] }),
  die: () => { const P = [
    { lean: -2.6, legs: [-4, 2], cape: 3, blink: true, nod: [1, 0.6], fh: [7, 2], bh: [3, 6], sl: [9, 11] },
    { bob: 4, bend: [2, 2], legs: [-3, 3], lean: -0.6, cape: 2, blink: true, fh: [6, 8], bh: [4, 8], nod: [1, 1.6], sl: [4, 14] },
    { bob: 7, bend: [3, 3], legs: [-3, 4], lean: 1.6, cape: 2, blink: true, fh: [7, 10], bh: [3, 11], nod: [1.6, 2.6], sl: [9, 9] },
  ], fr = falling(M, P, { ...STANCE, sl: [0, 15] }), down = (rot) => posedFrame(() => M({ ...P[2], fh: [11, -2], sl: [2, -14] }), M(P[2]), { rot, dx: 4, dy: 2 });
    fr[8] = down(1.5); fr[9] = down(1.4); return fr; }, // on the floor the sling lies out before the hand
  // A rite: the hand gathered in, drawn up, then thrust out with the whole weight behind it.
  cast: () => [
    M({ bob: 2, lean: -2, bend: [1, 1], legs: [-5, 3], fh: [4, 7], bh: [2, 11], cape: 1, nod: [1, 1], sl: [-2, 15] }),
    M({ bob: 1, lean: -4, legs: [-7, 3], bend: [1.5, 0], fh: [8, -4], bh: [1, 10], cape: 3, nod: [-0.4, -0.4], sl: [4, 14] }),
    M({ bob: 4, lean: 4, legs: [-11, 8], bend: [0, 1.5], fh: [16, -1.6], bh: [-6, 9], cape: -8, nod: [1.2, 1], sl: [5, 13] }),
    M({ bob: 2, lean: 2.4, legs: [-7, 5], fh: [11, 5], bh: [-2, 11.6], cape: -4, nod: [0.6, 0.6], sl: [-3, 14.6] }),
  ],
  // The throw: once round over the head (0 to 3), let go with the whole body behind it (4), carried through and back.
  throw: () => [
    M({ bob: 2, lean: -1.4, legs: [-6, 4], bend: [1, 0], fh: [7.4, -15], bh: [5, 8], cape: 0, nod: [-0.4, 1.4], arc: [-0.4, 1.9] }),
    M({ bob: 2, lean: -2.4, legs: [-7, 4], bend: [1.4, 0], fh: [7.4, -15], bh: [6, 6], cape: 1, nod: [-0.4, 1.4], arc: [1, 3.8] }),
    M({ bob: 2, lean: -3.4, legs: [-7, 5], lift: [0, 1.6], bend: [1.8, 0], fh: [8, -15], bh: [8, 4], cape: 2, nod: [0, 1.2], arc: [2.6, 5.9] }),
    M({ bob: 3, lean: -5, legs: [-8, 6], lift: [0, 3], bend: [2.4, 1], fh: [6.4, -15], bh: [11, 1], cape: 3, nod: [0.4, 1.6], arc: [4.6, 9.3] }),
    M({ bob: 4, lean: 5.6, legs: [-13, 9], bend: [0, 1.6], fh: [15.4, -3.6], bh: [-4, 10], cape: -8, nod: [1.2, 1.2], sl: [16, -3], load: 0 }),
    M({ bob: 5, lean: 6, legs: [-13, 9], bend: [0, 2], fh: [13, 6], bh: [-6, 9], cape: -8, nod: [1.8, 1.8], sl: [11, 11], load: 0 }),
    M({ bob: 3, lean: 3.4, legs: [-10, 7], bend: [0, 1], fh: [7, 10], bh: [-3, 11], cape: -4, nod: [1.2, 1.2], sl: [-7, 12.6], load: 0 }),
    M({ bob: 1, lean: 1, legs: [-6, 4], fh: [4.8, 9.8], bh: [0, 12], cape: -2, nod: [0.4, 0.4], sl: [-3, 14.6] }),
  ],
  // The sling kept going over the head, on the walk.
  whirl: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8, w = Math.sin(t * PI * 2), c = Math.cos(t * PI * 2), a = i * PI * 0.75; // three turns a loop
    return M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [-2 - w * 5, 2 + w * 5], lift: [Math.max(0, -c) * 3, Math.max(0, c) * 3], bend: [1, 1], cape: -3, lean: 1, nod: [-0.4, 1.6], fh: [7 + Math.cos(a) * 0.8, -15.6 + (i % 2) * 0.6], bh: [3 - w * 2, 10.6], arc: [a - 4.6, a] }); }),
  // A backflip over whoever stands behind: crouch, off the ground, over the head, down on both feet.
  vault: () => { const ref = M({}), t = { plain: true, bob: 0, lift: [7, 9], bend: [3, 3], fh: [7, 7], bh: [6, 7], cape: -2, nod: [1.4, 2.4], lean: 2, sl: [9, 9] }, at = (o, rot, dx, dy) => posedFrame(() => M(o), ref, { rot, dx, dy, mid: true });
    return [
      M({ bob: 8, lean: 3.4, legs: [-7, 7], bend: [3, 3], fh: [-3, 10], bh: [-8, 7], cape: -3, nod: [1.8, 2.4], sl: [-11, 7] }),
      at({ ...t, legs: [-4, 3], lift: [4, 10], fh: [11, 1], bh: [2, 8], sl: [9, 11] }, -0.8, -4, -12),
      at({ ...t, legs: [-4, 5] }, -2.6, -10, -22),
      at({ ...t, legs: [-3, 6], lift: [6, 9] }, -4.5, -14, -16),
      M({ bob: 9, lean: 3, legs: [-9, 9], bend: [3, 3], fh: [9, 5], bh: [-9, 5], cape: 5, nod: [2, 3], sl: [12, -6] }),
      M({ bob: 3, lean: 1, legs: [-6, 6], bend: [1, 1], cape: 1, nod: [0.8, 1], sl: [4, 14] }),
    ]; },
  // Low on one leg, the coat behind, the free hand throwing dust back.
  slide: () => [
    M({ bob: 10, lean: -3, legs: [-5, 14], lift: [0, 1], bend: [-5, 0], fh: [9, 3], bh: [-6, 8], cape: -7, nod: [2, 2], sl: [4, 14], dust: 1 }),
    M({ bob: 12, lean: -4.6, legs: [-7, 18], lift: [0, 0.6], bend: [-8, 0], fh: [10, 1], bh: [-11, 4], cape: -9, nod: [2.6, 2.4], sl: [9, 9], dust: 2 }),
    M({ bob: 12, lean: -4, legs: [-7, 17], lift: [0, 0], bend: [-8, 0], fh: [10, 2], bh: [-12, 6], cape: -8, nod: [2.6, 2.6], sl: [7, 11], dust: 2 }),
    M({ bob: 6, lean: 1.6, legs: [-8, 9], bend: [2, 1], fh: [7, 7], bh: [-5, 9], cape: -4, nod: [1.6, 1.6], sl: [-6, 13] }),
  ],
  // A pane of stained glass held up over the head.
  raise: () => [
    M({ bob: 4, lean: 0.6, legs: [-6, 5], bend: [1, 1], fh: [15.4, -4], bh: [4, -4], cape: -1, nod: [0.4, 1.2], belted: true, pane: 0.7 }),
    M({ bob: 1, lean: -1.4, legs: [-6, 5], fh: [10.6, -17.6], bh: [-3.6, -17.6], cape: 1, nod: [-0.4, 5], belted: true, pane: 1 }),
    M({ bob: 2, lean: -1.4, legs: [-6, 5], fh: [10.6, -17.6], bh: [-3.6, -17.6], cape: 0, ph: 2, nod: [-0.4, 5], belted: true, pane: 1 }),
    M({ bob: 3, lean: 0.4, legs: [-5, 4], fh: [14.6, -7], bh: [3.4, -7], cape: -1, nod: [0.2, 1.2], belted: true, pane: 0.8 }),
  ],
  // Turned back to the casket: a hand on its lid, the lid thrown open, the light out, and shut again.
  unlatch: () => [
    M({ bob: 2, lean: -1, legs: [-6, 4], bend: [1, 1], fh: [5, 9], bh: [-5, -5], cape: 0, nod: [-0.6, 0.8] }),
    M({ bob: 1, lean: 2, legs: [-7, 6], fh: [8, 6], bh: [-6, -2.4], cape: -2, nod: [0.8, 0.6], lid: 1, sl: [4, 14] }),
    M({ bob: 2, lean: 2.4, legs: [-7, 6], fh: [8, 7], bh: [-6, -2], cape: -3, ph: 2, nod: [1, 1], lid: 0.95, sl: [2, 14.6] }),
    M({ bob: 1, lean: 0, legs: [-5, 4], fh: [5, 9], bh: [-5, -5], cape: -1, nod: [0, 0.6] }),
  ],
}; };
const mine = Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'sling');
export default { sling: slingAnims(null), ...Object.fromEntries(mine.map((k) => [`sling_${k}`, acting('sling', slingAnims(k))])) };
