// The Anchoress's animation set (round 71): the third playable class, built on
// the Saint's body (saintModel with hero 'anchoress'): violet robes, a long
// veil, a reliquary held up in her palm. Her shards are drawn in the game.
import { saintModel as base, SKINS } from './hero.mjs';
import { posedFrame } from './base.mjs';
const saintModel = (o) => base({ ...o, hero: 'anchoress' });

const A = (f) => f;
const anims = (skin) => ({
    // An 8-frame idle (round 62): a slow breath (whole chunky pixels), the cape
    // stirring, the halo rising and settling, a blink near the end.
    idle: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => A(saintModel({ skin, ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], halo: [0, -1, -1, -2, -2, -1, -1, 0][i], cape: Math.sin(i / 8 * Math.PI * 2) * 1.2 - 0.4, aim: [0, 0, 0.5, 1, 1, 0.5, 0, 0][i], blink: i === 6 }))),
    // An 8-frame walk: the planted foot slides back along the ground while
    // the other swings forward in an arc, knee bent; the body is lowest just
    // after each contact and highest as the legs pass.
    run: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const t = i / 8, AMP = 6.5, H = 3.6;
      const leg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: AMP - 4 * AMP * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -AMP + 2 * AMP * e, up: H * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
      const b = leg(t + 0.5), f = leg(t);
      // Bob a whole chunky pixel (2 px) through contact and recoil; a 1 px bob
      // re-cuts the 2x2 blocks and the Saint shimmers.
      return A(saintModel({ skin, bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4, lean: 1 }));
    }),
    // Hand-posed reactions. cast: wind up, then thrust the palm (rites);
    // hit: recoil with the arm up; die: stagger, kneel, fall forward, the
    // halo knocked loose and rolling to the floor.
    // A 4-frame cast (round 62): gather the hand in, draw it up, thrust, settle.
    cast: () => [
      A(saintModel({ skin, lean: -1, reach: -0.6, aim: 2, cape: -1, halo: -1 })),
      A(saintModel({ skin, lean: -1.6, reach: -0.3, aim: -5, legs: [-1, 1], cape: 0, halo: -2 })),
      A(saintModel({ skin, lean: 1.5, reach: 1, legs: [-3, 2], cape: -4, halo: 1 })),
      A(saintModel({ skin, lean: 0.6, reach: 0.4, aim: 1, legs: [-2, 1], cape: -2, halo: 0 })),
    ],
    // A 3-frame raise (round 72): she lifts the reliquary high while her shards fire.
    raise: () => [
      A(saintModel({ skin, lean: -0.6, aim: -3, reach: 0.1, cape: -1, halo: -1 })),
      A(saintModel({ skin, lean: -1, aim: -6, reach: 0.4, legs: [-1, 1], cape: -2, halo: -2 })),
      A(saintModel({ skin, lean: -0.6, aim: -4, reach: 0.2, cape: -1, halo: -1 })),
    ],
    // A 3-frame flinch: knocked back, arm up; caught; recovering.
    hit: () => [
      A(saintModel({ skin, lean: -2.5, aim: -3, legs: [-2, 1], cape: 2, halo: -2, blink: true })),
      A(saintModel({ skin, lean: -1.6, aim: -2, legs: [-1, 1], cape: 2, halo: -2 })),
      A(saintModel({ skin, lean: -1, aim: -1, cape: 1, halo: -1 })),
    ],
    die: () => {
      const kneel = () => saintModel({ skin, bob: 6, bend: [3, 3], legs: [-2, 3], lean: 1.5, cape: 2, aim: 6, blink: true, haloAt: [9, -6] });
      return [
        A(saintModel({ skin, lean: -2.5, aim: -2, legs: [-3, 1], cape: 3, halo: -3, blink: true })),
        A(saintModel({ skin, bob: 4, bend: [2, 2], legs: [-2, 2], lean: -1, cape: 2, aim: 3, blink: true, haloAt: [6, -14] })),
        A(kneel()),
        posedFrame(() => saintModel({ skin, bob: 6, bend: [3, 3], legs: [-2, 3], lean: 1.5, cape: 2, aim: 6, blink: true, haloAt: [80, 0] }), A(kneel()), { rot: 1.4, dx: 4, dy: 2 }), // keeps its own feet anchor
      ];
    },
    dash: () => [
      A(saintModel({ skin,  lean: 2, legs: -4, lift: [1, 0], cape: -6, halo: 1 })),
      A(saintModel({ skin,  lean: 3, legs: -6, lift: [2, 1], cape: -9, halo: 2 })),
      A(saintModel({ skin,  lean: 1.5, legs: -3, lift: [0, 1], cape: -5, halo: 1 })),
    ],
});
// One sheet per vestment set skin: saint_nails, saint_font and so on.
export default { anchoress: anims(null), ...Object.fromEntries(Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === 'anchoress').map((k) => [`anchoress_${k}`, anims(k)])) };
