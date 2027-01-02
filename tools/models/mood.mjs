// Round 279: what a premium skin does while its wearer acts. The big thing each of them has (wings, a dead sun, a tree full of candles, the
// puppeteer's hand) no longer stands there as if nothing had happened: it flares on a cast, flinches from a hit and goes out as they fall.
// `acting(hero, anims)` wraps a sheet's animations so that the model knows which frame of what it draws; `mood(F, t)` is what the hooks in
// premium*.mjs read from J: pow (1 at rest, up to 1.7 flared, near 0 cowed), cst (0 to 1: reaching out with the cast), jolt (1 to 0: struck),
//   wave (0, then how far out a cast's light has got),
// dead (0 to 1, and 1 for good once the body lies), t (the loop's clock; an action goes on slowly from 0, it never jumps).
const ACT = { hero: null, n: null, i: -1 };
const R = (...a) => a, Z = [0];
// [pow by frame, cst by frame, jolt by frame, dead by frame]; the last value holds for every frame after it
const CURVE = {
  cast: [R(0.8, 0.9, 1.7, 1.3), R(0, 0.25, 1, 0.5)],
  hit: [R(0.35, 0.45, 0.6, 0.75, 0.9, 1), Z, R(1, 0.8, 0.5, 0.3, 0.12, 0)],
  die: [R(0.3, 0.6, 0.75, 0.6, 0.45, 0.3, 0.15, 0), Z, R(0, 0.9, 0.5, 0.2, 0), R(0.5, 0.08, 0.2, 0.36, 0.52, 0.68, 0.84, 1)], // the first is the one the lying frames are measured by
  swing: [R(0.9, 1.25, 1.25, 1.15, 1.25, 1.2, 1.1, 1), R(0, 0.35, 0.3, 0.2, 0.35, 0.25, 0.1, 0)], cross: [R(0.75, 0.7, 1.2, 1.6, 1.5, 1.3, 1.1, 1), R(0, 0, 0.4, 0.9, 0.8, 0.5, 0.2, 0)],
  'smith.swing': [R(0.85, 0.8, 1, 1.35, 1.35, 1.2, 1.1, 1), R(0, 0, 0.2, 0.5, 0.5, 0.3, 0.1, 0)], heavy: [R(0.8, 0.7, 0.65, 1.2, 1.7, 1.5, 1.2, 1), R(0, 0, 0, 0.4, 1, 0.8, 0.4, 0.1)],
  flurry: [R(1.2), R(0.3)], spin: [R(1.25), Z], whirl: [R(1.15), Z], charge: [R(1.35), R(0.5)], slam: [R(0.75, 1.7, 1.5, 1.15), R(0, 1, 0.8, 0.2)], leap: [R(1.3, 1.4), Z], clash: [R(0.85, 1, 1.6, 1.1), R(0, 0, 0.8, 0.2)],
  throw: [R(0.8, 1.45, 1.3, 1.05), R(0, 0.8, 0.5, 0.1)], 'sling.throw': [R(0.9, 0.95, 1, 1.05, 1.45, 1.3, 1.1, 1), R(0, 0, 0, 0, 0.6, 0.4, 0.2, 0)], raise: [R(0.9, 1.35, 1.2), R(0, 0.2, 0.1)], 'sling.raise': [R(1, 1.5, 1.5, 1.1), R(0, 0.3, 0.3, 0)], unlatch: [R(0.95, 1.4, 1.35, 1.05), R(0, 0.3, 0.2, 0)],
};
CURVE['smith.swing2'] = CURVE['smith.swing'];
export const acting = (hero, anims) => Object.fromEntries(Object.entries(anims).map(([n, fn]) => [n, (...a) => { const was = { ...ACT }; Object.assign(ACT, { hero, n, i: -1 }); try { return fn(...a); } finally { Object.assign(ACT, was); } }]));
export function mood(F, t) {
  const c = ACT.n && (CURVE[`${ACT.hero}.${ACT.n}`] || CURVE[ACT.n]); if (!c) return { t, pow: 1, cst: 0, jolt: 0, dead: 0, lie: false, wave: 0 };
  const i = ++ACT.i, at = (L, z) => (L ? L[Math.min(i, L.length - 1)] : z), lie = ACT.n === 'die' && !!F.pose;
  const cst = at(c[1], 0), m = c[1].indexOf(Math.max(...c[1])); return { wave: cst > 0.45 && c[1].length > 1 && i >= m ? 0.8 + 0.28 * (i - m) : 0, t: i * 0.06, pow: lie ? 0 : at(c[0], 1), cst, jolt: lie ? 0 : at(c[2], 0), dead: lie ? 1 : at(c[3], 0), lie };
}
