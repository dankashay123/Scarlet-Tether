// The Anchoress's animation set (round 71): the third playable class, built on
// the Saint's body (saintModel with hero 'anchoress'): violet robes, a long
// veil, a reliquary held up in her palm. Her shards are drawn in the game.
import { saintModel as base, SKINS } from './hero.mjs';
import { flinch, dashing, falling } from './base.mjs';
import { acting } from './mood.mjs'; // round 279
const saintModel = (o) => base({ ...o, hero: 'anchoress' });

const A = (f) => f;
const REST = { bh: [4.4, 9, 1] }; // the near hand at her waist, on the beads
const anims = (skin) => ({
    // An 8-frame idle (round 62): a slow breath (whole chunky pixels), the cape
    // stirring, the halo rising and settling, a blink near the end.
    idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => A(saintModel({ skin, ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], halo: [0, -1, -1, -2, -2, -1, -1, 0][i], cape: Math.sin(i / 8 * Math.PI * 2) * 1.2 - 0.4, aim: [0, 0, 0.5, 1, 1, 0.5, 0, 0][i], blink: i === 6, bh: [4.4, 9 + [0, 0, 0.4, 0.8, 0.8, 0.4, 0, 0][i], 1] }))),
    // An 8-frame walk: the planted foot slides back along the ground while
    // the other swings forward in an arc, knee bent; the body is lowest just
    // after each contact and highest as the legs pass.
    run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const t = i / 8, AMP = 6.5, H = 3.6, w = Math.sin(t * Math.PI * 2); // round 234: the near arm swings against the legs
      const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: H * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
      const b = leg(t + 0.5), f = leg(t);
      // Bob a whole chunky pixel (2 px) through contact and recoil; a 1 px bob
      // re-cuts the 2x2 blocks and the Saint shimmers.
      return A(saintModel({ skin, bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4, lean: 2, nod: [0.6, 0.6], bh: [2.4 - w * 5.4, 9.6 - Math.abs(w) * 1.6, 1], reach: w * 0.4, aim: 1.4 + w }));
    }),
    // Hand-posed reactions. cast: wind up, then thrust the palm (rites);
    // hit: recoil with the arm up; die: stagger, kneel, fall forward, the
    // halo knocked loose and rolling to the floor.
    // A 4-frame cast (round 62): gather the hand in, draw it up, thrust, settle.
    cast: () => [ // round 194: he sinks and gathers, rears back with the hand high, throws his whole weight behind the palm, settles
      A(saintModel({ skin, bob: 2, lean: -2, bend: [1, 1], legs: [-5, 3], reach: -0.8, aim: 5, cape: 1, halo: -1, nod: [1, 1], bh: [5, 8, 1] })),
      A(saintModel({ skin, bob: 1, lean: -3.6, reach: -0.4, aim: -10, legs: [-7, 2], bend: [1.5, 0], cape: 3, halo: -3, nod: [-0.6, -0.4], bh: [7, 5, 1] })),
      A(saintModel({ skin, bob: 4, lean: 4.2, reach: 1.5, aim: 0.5, legs: [-11, 8], bend: [0, 1.5], cape: -8, halo: 2, nod: [1.4, 1], bh: [-10, 5, 1] })),
      A(saintModel({ skin, bob: 2, lean: 2.4, reach: 0.7, aim: 2, legs: [-7, 5], cape: -4, halo: 1, nod: [0.6, 0.6], bh: [-5, 9, 1] })),
    ],
    // A 3-frame raise (round 72): she lifts the reliquary high while her shards fire.
    raise: () => [ // round 194: she draws up from the knees and holds it over her head
      A(saintModel({ skin, bob: 2, lean: 0.8, aim: 3, reach: -0.3, cape: -1, halo: -1, nod: [0.8, 1], bh: [6, 6, 1] })),
      A(saintModel({ skin, lean: -2.4, aim: -10, reach: 0.4, legs: [-4, 3], cape: 1, halo: -3, nod: [-0.8, -0.8], bh: [-2, 11, 1] })),
      A(saintModel({ skin, lean: -1, aim: -5, reach: 0.4, legs: [-2, 2], cape: -2, halo: -1, bh: [-5, 8, 1] })),
    ],
    // A 3-frame flinch: knocked back, arm up; caught; recovering.
    hit: () => flinch((o) => saintModel({ skin, ...o }), [ // round 194: the chest is driven back and the head whips over it; a foot thrown out behind catches him; up again; round 220: six frames
      { bob: 2, lean: -4.8, aim: -7, reach: 0.4, legs: [-8, 6], lift: [0, 2.4], bend: [1.5, 0], cape: 3, halo: -4, nod: [3, 2.4], blink: true, bh: [-7, -3, 1] },
      { bob: 4, lean: -3.6, aim: -1, reach: -0.3, legs: [-10, 3], bend: [2, 1], cape: 1, halo: -3, nod: [2.2, 2.4], bh: [5, 6, 1] },
      { bob: 2, lean: -1.4, aim: 2, legs: [-7, 3], bend: [1, 0], cape: -1, halo: -1, nod: [1, 1], bh: [2, 9, 1] },
    ], { cape: -0.4 }, REST),
    die: () => falling((o) => saintModel({ skin, ...o }), [ // round 220: ten frames
      { lean: -2.5, aim: -2, legs: [-3, 1], cape: 3, halo: -3, blink: true, bh: [6, 5, 1] },
      { bob: 4, bend: [2, 2], legs: [-2, 2], lean: -1, cape: 2, aim: 3, blink: true, haloAt: [6, -14], bh: [5, 8, 1] },
      { bob: 6, bend: [3, 3], legs: [-2, 3], lean: 1.5, cape: 2, aim: 6, blink: true, haloAt: [9, -6], bh: [6, 12, 1] },
    ], REST),
    dash: () => dashing((o) => saintModel({ skin, ...o }), [ // round 194: a push off the back foot, a long low stretch, the front foot planted and the cape overtaking; round 220: eight frames
      { bob: 3, lean: 4, aim: 4, legs: [-12, 5], lift: [0, 3], bend: [0, 2], cape: -5, halo: 1, nod: [1.6, 1], bh: [-7, 8, 1] },
      { bob: 5, lean: 6, reach: 0.5, aim: 2, legs: [-15, 10], lift: [4, 2], cape: -9, halo: 3, nod: [2.4, 2.4], bh: [-12, 4, 1] },
      { bob: 4, lean: 1, aim: 3, legs: [-6, 9], bend: [2, 1], cape: -7, halo: 0, nod: [1.4, 1.6], bh: [-6, 7, 1] },
    ], { cape: -0.4 }, REST),
});
// One sheet per vestment set skin: saint_nails, saint_font and so on.
export default { anchoress: anims(null), ...Object.fromEntries(Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'anchoress').map((k) => [`anchoress_${k}`, acting('anchoress', anims(k))])) };
