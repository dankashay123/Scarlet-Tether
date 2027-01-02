// The Vesper's animation set (round 118; arms posed by hand targets since round 122; the sheet keeps
// the id 'mendicant'): the assassin, built on the Saint's body (saintModel with hero 'mendicant'), a
// blade in each hand. swing cuts with the front blade, then the back one.
import { saintModel, SKINS } from './hero.mjs';
import { flinch, dashing, falling } from './base.mjs';
import { acting } from './mood.mjs'; // round 279

const H = 'mendicant';
const A = (f) => f;
// Round 122: hands are placed with fh / bh (relative to each shoulder: forward, down, toward the camera) and
// the elbows bend to reach them, so every cut moves the whole arm. The stance: the front blade low and
// forward, the back hand low behind him with its blade trailing (round 192: the ready pose of the owner's sheet).
const STANCE = { fh: [8.5, 6, 3], swing: -0.95, bh: [-4.5, 9.5, 1], swing2: 2.75 };
const anims = (skin) => { const M = (o) => saintModel({ hero: H, skin, ...STANCE, ...o }); return {
  // An 8-frame idle: knees a little bent, breath, the blades shifting in the hands.
  idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = Math.sin(i / 8 * Math.PI * 2); return A(M({ ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], bend: [0.6, 0.6], legs: [-2, 2], halo: [0, -1, -1, -2, -2, -1, -1, 0][i], cape: k * 1.2 - 0.4, fh: [8.5 + k * 0.6, 6 - k * 0.6, 3], swing: -0.95 + k * 0.08, bh: [-4.5 - k * 0.4, 9.5 + k * 0.4, 1], swing2: 2.75 + k * 0.06 })); }),
  // The 8-frame walk with the arms pumping against the legs, blades held low and trailing.
  run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const t = i / 8, AMP = 6.5, HT = 3.6, w = Math.sin(t * Math.PI * 2);
    const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: HT * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
    const b = leg(t + 0.5), f = leg(t);
    return A(M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4, lean: 1.6, fh: [3 + w * 5, 9 - Math.abs(w) * 1.5, 2.5], swing: 2.3 + w * 0.2, bh: [3 - w * 5, 8 - Math.abs(w) * 1.5, -1 - w * 2], swing2: 2.5 - w * 0.2 }));
  }),
  // Two cuts per attack (eight frames): the front blade raised behind the head, its cut across, its
  // follow-through low while the back hand cocks; the back blade's backhand cut across the chest,
  // its follow-through high, then back to the stance.
  swing: () => [ // round 194: his weight goes back, then all of it through each cut; the feet drive a long lunge
    A(M({ bob: 2, lean: -3.6, legs: [-7, 3], bend: [2, 0], fh: [-5, -10, 1], swing: -2.7, bh: [8, 3, 5], swing2: -0.5, cape: 2, nod: [1, 0.6] })),
    A(M({ bob: 4, lean: 5, legs: [-12, 8], fh: [13.5, 0, 3], swing: 0.25, bh: [4, 6, 4], swing2: -1.3, cape: -7, halo: 1, nod: [1.4, 1] })),
    A(M({ bob: 5, lean: 6, legs: [-12, 9], bend: [0, 1.5], fh: [5, 12, 4], swing: 1.9, bh: [-6, -1, -1], swing2: -2.6, cape: -9, nod: [1.6, 2.4] })),
    A(M({ bob: 4, lean: 3, legs: [-11, 8], bend: [0, 1.5], fh: [3, 11, 3], swing: 1.8, bh: [-9, -8, -2], swing2: -2.9, cape: -6, nod: [1.4, 1.4] })),
    A(M({ bob: 4, lean: 6.4, legs: [-13, 9], fh: [0, 9, 2], swing: 1.6, bh: [14, 0, 4.5], swing2: 0.05, cape: -8, halo: 1, nod: [1.6, 1.2] })),
    A(M({ bob: 2, lean: 4, legs: [-11, 8], fh: [1, 10, 2], swing: 1.5, bh: [11, -10, 4.5], swing2: -1.1, cape: -5, nod: [1, -0.4] })),
    A(M({ bob: 2, lean: 1.6, legs: [-7, 5], fh: [5, 9, 2.5], swing: 0.8, bh: [8, -2, 5], swing2: -1.8, cape: -2, nod: [0.6, 0.4] })),
    A(M({ bob: 2, bend: [1, 1], lean: 0.3, legs: [-4, 3], cape: 0, halo: 1 })),
  ],
  // Round 235: the finishing cut, every third attack: both blades hauled up behind the head, brought down across each other, held low.
  cross: () => [
    A(M({ bob: 3, lean: -4, legs: [-6, 2], bend: [2.4, 1], fh: [-4, -9, 1], swing: -2.5, bh: [-8, -7, -2], swing2: -2.9, cape: 3, nod: [0.6, 0.6] })),
    A(M({ bob: 0, lean: -2.6, legs: [-9, 5], lift: [0, 3], fh: [0, -13, 2], swing: -1.9, bh: [-4, -13, -1], swing2: -2.2, cape: 1, halo: -2, nod: [0.4, -1] })),
    A(M({ bob: 3, lean: 5, legs: [-12, 8], fh: [13, -3, 3], swing: -0.3, bh: [13, -7, 4.5], swing2: -0.7, cape: -7, nod: [1.6, 0.6] })),
    A(M({ bob: 7, lean: 7.4, legs: [-14, 10], bend: [0, 2.4], fh: [9, 10, 4], swing: 1.5, bh: [14, 5, 4.5], swing2: 0.45, cape: -10, halo: 1, nod: [2.2, 3] })),
    A(M({ bob: 7, lean: 7, legs: [-14, 10], bend: [0, 2.4], fh: [-1, 11, 3], swing: 2.4, bh: [11, 10, 4.5], swing2: 1, cape: -8, halo: 1, nod: [2.2, 3] })),
    A(M({ bob: 5, lean: 5, legs: [-12, 8], bend: [0, 2], fh: [-3, 11, 3], swing: 2.5, bh: [8, 10, 4.5], swing2: 1.3, cape: -5, nod: [1.6, 2] })),
    A(M({ bob: 3, lean: 2.4, legs: [-8, 6], bend: [0.6, 1], fh: [3, 9, 3], swing: 0.9, bh: [2, 9, 3], swing2: 2, cape: -2, nod: [0.8, 0.8] })),
    A(M({ bob: 2, bend: [1, 1], lean: 0.6, legs: [-4, 3], cape: 0, halo: 1 })),
  ],
  // The Thousand Cuts: stabs so fast the arms blur, front and back blade in turn, high and low.
  flurry: () => [
    A(M({ lean: 2, legs: [-3, 3], bend: [1, 1], fh: [13, -3, 3], swing: -0.1, bh: [4, 4, 4], swing2: -1.4, cape: -4 })),
    A(M({ lean: 2.2, legs: [-3, 3], bend: [1, 1], fh: [6, 4, 3], swing: 0.4, bh: [13, 3, 4.5], swing2: 0.15, cape: -5, halo: 1 })),
    A(M({ lean: 2, legs: [-3, 3], bend: [1, 1], fh: [13, 4, 3], swing: 0.35, bh: [5, -2, 4], swing2: -1, cape: -4 })),
    A(M({ lean: 2.2, legs: [-3, 3], bend: [1, 1], fh: [6, -2, 3], swing: -0.4, bh: [13, -4, 4.5], swing2: -0.2, cape: -5, halo: 1 })),
  ],
  // A whirl (the Whirlwind, Cinder Whirl, Wire Sweep, whirls): arms flung wide, the blades
  // going round the body. Eight frames make one turn; the game turns him to the other side halfway.
  spin: () => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const th = k / 8 * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    return A(M({ bob: k % 2 ? 2 : 0, bend: [1.2, 1.2], legs: [-3 - sn, 3 + sn], lean: c * 0.6, cape: sn * 7 - 2, halo: k % 2 ? -1 : 0,
      fh: [c * 12 + 2, -1 + sn * 1.5, 2 + sn * 5], swing: c >= 0 ? 0.1 - sn * 0.25 : Math.PI - 0.1 + sn * 0.25, bh: [-c * 11 + 4, -0.5 - sn * 1.5, -sn * 5 + 1], swing2: c >= 0 ? Math.PI - 0.1 - sn * 0.25 : 0.1 + sn * 0.25 })); }),
  // A throw (Fan of Knives, Knife Belt): the front arm cocked behind the head, flung forward, followed through.
  throw: () => [
    A(M({ bob: 2, lean: -4, legs: [-7, 4], lift: [0, 2], bend: [2, 1], fh: [-7, -8, 0], swing: -2.6, bh: [10, 1, 5], swing2: -0.3, cape: 2, nod: [1, 0.4] })),
    A(M({ bob: 4, lean: 5.4, legs: [-13, 8], fh: [14, -3, 3], swing: -0.15, bh: [-3, 5, 3], swing2: -2.6, cape: -7, halo: 1, nod: [1.4, 1] })),
    A(M({ bob: 5, lean: 5, legs: [-12, 8], bend: [0, 1.5], fh: [8, 9, 3], swing: 1.3, bh: [-5, 3, 3], swing2: -2.8, cape: -8, nod: [1.6, 2] })),
    A(M({ bob: 2, lean: 1.4, legs: [-6, 4], cape: -3 })),
  ],
  // Blades struck together over the head (Steel Chime), then thrown apart.
  clash: () => [
    A(M({ lean: -0.8, legs: [-2, 2], bend: [1, 1], fh: [3, -10, 3], swing: -2.2, bh: [9, -9, 4.5], swing2: -0.9, cape: -1, halo: -1 })),
    A(M({ lean: 0, legs: [-2, 2], fh: [5.5, -12, 3.5], swing: -1.3, bh: [6, -12, 4.5], swing2: -1.8, cape: -1, halo: -2 })),
    A(M({ bob: 2, bend: [1.5, 1.5], legs: [-4, 4], fh: [12, -3, 3], swing: -0.2, bh: [-7, -4, -2], swing2: -2.9, cape: 2 })),
    A(M({ lean: 0.4, legs: [-2, 2], cape: -1 })),
  ],
  // A rite cast: a great cross cut, both blades from high to low.
  cast: () => [
    A(M({ bob: 1, lean: -4, legs: [-6, 3], bend: [2, 0], fh: [-3, -11, 1], swing: -2.3, bh: [-6, -10, -1], swing2: -2.7, cape: 2, halo: -1, nod: [0.4, -0.6] })),
    A(M({ bob: 2, lean: 2.4, legs: [-9, 6], fh: [11, -7, 3], swing: -0.6, bh: [11, -4, 4.5], swing2: -0.9, cape: -4, nod: [1, 0.4] })),
    A(M({ bob: 6, lean: 6, legs: [-13, 9], bend: [0, 2], fh: [5, 12, 4], swing: 1.9, bh: [10, 10, 4.5], swing2: 0.9, cape: -9, halo: 1, nod: [1.8, 2.6] })),
    A(M({ bob: 3, lean: 2, legs: [-7, 5], cape: -4, nod: [0.8, 0.8] })),
  ],
  // A 3-frame flinch: arms thrown up and out.
  hit: () => flinch(M, [ // round 194: folded round the blow, a foot thrown back to catch him; round 220: six frames
    { bob: 2, lean: -6, legs: [-8, 6], lift: [0, 2.4], bend: [1.5, 0], cape: 3, halo: -2, blink: true, fh: [6, -7, 2], swing: -1.3, bh: [-7, -4, -1], swing2: -2.7, nod: [3, 2.4] },
    { bob: 4, lean: -4.4, legs: [-10, 3], bend: [2, 1], cape: 1, halo: -2, fh: [7, 2, 2], swing: -0.3, bh: [-5, 1, 1], swing2: 2.9, nod: [2.2, 2.4] },
    { bob: 2, lean: -1.4, legs: [-7, 3], bend: [1, 0], cape: -1, halo: -1, nod: [1, 1] },
  ], { legs: [-2, 2], bend: [0.6, 0.6], cape: -0.4 }, STANCE),
  die: () => falling(M, [ // round 220: ten frames
    { lean: -2.5, legs: [-3, 1], cape: 3, halo: -3, blink: true, fh: [2, -4, 2], swing: -0.9, bh: [-5, -3, -1], swing2: 2.8 },
    { bob: 4, bend: [2, 2], legs: [-2, 2], lean: -1, cape: 2, blink: true, haloAt: [6, -14], fh: [6, 10, 3], swing: 1.2, bh: [0, 9, 1], swing2: 1.4 },
    { bob: 6, bend: [3, 3], legs: [-2, 3], lean: 1.5, cape: 2, blink: true, haloAt: [9, -6], fh: [6, 13, 3], swing: 1.5, bh: [2, 12, 1], swing2: 1.7 },
  ], STANCE),
  // The dash: bent low, both blades trailing behind.
  dash: () => dashing(M, [ // round 194: off the back foot, stretched flat behind his own shoulder, then a skid; round 220: eight frames
    { bob: 4, lean: 6, legs: [-13, 5], lift: [0, 3], bend: [0, 2], cape: -6, halo: 1, fh: [-5, 7, 1], swing: 2.8, bh: [-9, 4, -3], swing2: 3.0, nod: [2, 1.4] },
    { bob: 7, lean: 9, legs: [-16, 10], lift: [4, 2], cape: -9, halo: 2, fh: [-9, 4, 1], swing: 3.05, bh: [-12, 1, -3], swing2: 3.2, nod: [2.8, 3] },
    { bob: 5, lean: 1.6, legs: [-7, 10], bend: [2, 1], cape: -7, halo: 1, fh: [-3, 8, 1], swing: 2.5, bh: [-8, 5, -3], swing2: 2.8, nod: [1.4, 1.6] },
  ], { legs: [-2, 2], bend: [0.6, 0.6], cape: -0.4 }, STANCE),
}; };
// One sheet per vestment set (round 50), like the Saint's: mendicant_nails and so on.
export default { mendicant: anims(null), ...Object.fromEntries(Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'mendicant').map((k) => [`mendicant_${k}`, acting('mendicant', anims(k))])) };
