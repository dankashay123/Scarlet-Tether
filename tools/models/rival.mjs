// Round 217: the other Saints who go down on their own account (sheet `rival`): Corvin the Unsent, Bera of the harbour, Ilse who keeps the
// glass. The bodies are HEROES in hero.mjs. For each: `<id>_idle` (8), `_walk` (8), `_attack` (9), `_hit`, `_die`, and `pack`, what they carry off.
import { saintModel } from './hero.mjs';
import { posedFrame, blowPose, between } from './base.mjs';
import { Fig, chain, ell, poly, rect, C } from './kit.mjs';

const leg = (p, A = 6.5, H = 3.6) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return { x: A - 4 * A * p, up: 0, bend: 0 }; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return { x: -A + 2 * A * e, up: H * Math.sin(Math.PI * u), bend: 1.6 * Math.sin(Math.PI * u) }; };
const set = (id, base, run, atk) => { const M = (o) => saintModel({ hero: id, ...base, ...o }); return {
  [`${id}_idle`]: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = Math.sin(i / 8 * Math.PI * 2); return M({ ph: i / 2, bob: [0, 0, 1, 1, 1, 1, 0, 0][i], legs: [-2, 2], cape: k * 1.2 - 0.4, ...(base.fh ? { fh: [base.fh[0] + k * 0.5, base.fh[1] - k * 0.5, 3] } : { aim: (base.aim || 0) + k * 0.6 }) }); }),
  [`${id}_walk`]: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8, w = Math.sin(t * Math.PI * 2), b = leg(t + 0.5), f = leg(t); return M({ bob: i % 4 < 2 ? 2 : 0, ph: i / 2, legs: [b.x, f.x], lift: [b.up, f.up], bend: [b.bend, f.bend], cape: -4, lean: 1.6, ...run(w) }); }),
  [`${id}_attack`]: () => blowPose((o) => M(o), { ...base, legs: [-2, 2] }, ...atk), // round 220: nine frames
  [`${id}_hit`]: () => { const a = { bob: 2, lean: -5, legs: [-8, 6], lift: [0, 2.4], bend: [1.5, 0], cape: 3, halo: -3, blink: true, nod: [3, 2.4] }, b = { bob: 3, lean: -2.6, legs: [-8, 3], bend: [2, 1], cape: 1, halo: -2, nod: [1.6, 1.6] }; return [a, between(a, b, 0.5), b, between(b, { legs: [-2, 2] }, 0.6)].map((o) => M(o)); },
  [`${id}_die`]: () => { const K = { bob: 6, bend: [3, 3], legs: [-2, 3], lean: 1.5, cape: 2, blink: true, ...(base.fh ? { fh: [6, 13, 3], swing: 1.5, bh: [2, 12, 1], swing2: 1.7 } : { aim: 6 }) }; return [M({ lean: -2.5, legs: [-3, 1], cape: 3, halo: -3, blink: true }), M({ ...K, haloAt: [9, -6] }), posedFrame(() => M({ ...K, haloAt: [80, 0] }), M({ ...K, haloAt: [9, -6] }), { rot: 1.4, dx: 4, dy: 2 })]; },
}; };
// What one of them carries off: a sack tied at the neck, a lantern hook, a cup's rim showing.
function pack() {
  const F = new Fig(40, 34), g = 30; F.piece(poly([[9, g], [6, g - 9], [10, g - 17], [16, g - 20], [23, g - 19], [30, g - 11], [31, g - 3], [27, g]], { r: 1.4 }), C.sack, { bev: 4 }); F.fold([[14, g - 17], [11, g - 8], [13, g - 1]], 1); F.fold([[23, g - 17], [27, g - 8], [25, g - 1]], 1);
  F.piece(chain([[13, g - 19, 1.4], [20, g - 20.6, 1.5], [25, g - 18, 1.4]]), C.rope); F.piece(poly([[14, g - 20], [11, g - 26], [17, g - 23.6], [20, g - 27.4], [23, g - 23.4], [28, g - 25], [24, g - 19]], { r: 0.6 }), C.sack, { shift: 1 }); F.piece(ell([26.6, g - 21], 3, 1.8, 0.3), C.gold, { cast: 0 }); F.piece(rect(16, g - 9, 6, 5), C.leather, { cast: 0 });
  return F.frame(19, g);
}
export default { rival: {
  ...set('corvin', { aim: 1 }, (w) => ({ aim: 4 + w }), [{ bob: 2, lean: -3, reach: -0.4, aim: -6, legs: [-6, 3], bend: [1.4, 0], cape: 2, halo: -2 }, { bob: 3, lean: -1.4, reach: 0.6, aim: -2, legs: [-8, 5], cape: -1, halo: -1, nod: [0.6, 0.6] }, { bob: 3, lean: -2.6, reach: 1.1, aim: -4, legs: [-9, 6], bend: [1, 0], cape: 3, halo: 2, nod: [-0.4, 0] }]),
  ...set('bera', { fh: [8, 6, 3], swing: -0.6, bh: [-4.5, 9.5, 1], swing2: 2.5 }, (w) => ({ fh: [3 + w * 5, 9 - Math.abs(w) * 1.5, 2.5], swing: 2 + w * 0.2, bh: [3 - w * 5, 8 - Math.abs(w) * 1.5, -1 - w * 2], swing2: 2.3 - w * 0.2 }), [{ bob: 2, lean: -4, legs: [-7, 3], bend: [2, 0], fh: [-4, -10, 1], swing: -2.6, bh: [8, 3, 5], swing2: -0.4, cape: 2, nod: [1, 0.4] }, { bob: 3, lean: -2, legs: [-9, 4], bend: [2, 1], fh: [-2, -12, 1], swing: -2.1, bh: [10, 0, 5], swing2: -0.2, cape: 1 }, { bob: 5, lean: 6, legs: [-12, 9], bend: [0, 1.5], fh: [13, 5, 4], swing: 0.7, bh: [-6, 0, -1], swing2: -2.6, cape: -9, nod: [1.6, 1.8] }]),
  ...set('ilse', { aim: 1 }, () => ({ aim: 3 }), [{ bob: 1, lean: -3.4, reach: -0.4, aim: -9, legs: [-6, 2], cape: 3, nod: [-0.6, -0.4] }, { lean: -2, reach: 0.2, aim: -11, legs: [-4, 3], cape: 1, nod: [-0.6, -0.8] }, { bob: 4, lean: 4, reach: 1.4, aim: 0.5, legs: [-10, 7], cape: -7, nod: [1.4, 1] }]),
  pack: () => [pack()],
} };
