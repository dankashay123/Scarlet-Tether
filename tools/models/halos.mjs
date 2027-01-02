// Round 266: the halos of the Plush stall and of the Wardens, each a thing of its own (they had been one ring in 22 colours).
// Sheet `halos`, one anim a halo by the id index.html knows it by, eight frames, the anchor in the middle of the ring. A ring is seen from a
// little above: what stands on its far side is drawn before it, what stands on the near side after it.
import { Fig, chain, ell, poly, rect, ring, mat, glow, bands, C, sin, cos, PI } from './kit.mjs';
import { flame, FIRE } from './premium.mjs';
import { haloTable } from './tableloot.mjs'; // round 282

const TAU = PI * 2, CX = 22, CY = 20, RX = 10, RY = 4.5, S = (t, p = 0) => sin(TAU * (t + p));
const B = (r, ...a) => mat(r, a[0], a[1], a[2], a[3], a[4] ?? a[3] + 1, { shiny: 1, bright: 1 });
const at = (a, r = 0, k = 1) => [CX + cos(a) * (RX * k + r), CY + sin(a) * (RY * k + r * 0.44)];
// A stretch of the ring from angle a to b; w its thickness.
const arc = (F, M, a, b, w = 1.35, o = {}) => { const n = Math.max(3, Math.round(Math.abs(b - a) / 0.26)), P = []; for (let i = 0; i <= n; i++) { const p = at(a + (b - a) * i / n, o.r || 0, o.k || 1); P.push([p[0], p[1] + (o.y || 0), typeof w === 'function' ? w(i / n) : w]); } return F.piece(chain(P), M, { cast: 0, bev: 1, ...o }); };
const back = (F, M, w, o) => arc(F, M, -PI, 0, w, o), front = (F, M, w, o) => arc(F, M, 0, PI, w, o);
// Things standing on the ring at n places, the far ones first, the ring between them.
const stand = (F, M, n, a0, fn, w, o) => { const A = Array.from({ length: n }, (_, i) => [a0 + i / n * TAU, i]).sort((p, q) => sin(p[0]) - sin(q[0])); for (const [a, i] of A) if (sin(a) < 0) fn(at(a), a, i); back(F, M, w, o); front(F, M, w, o); for (const [a, i] of A) if (sin(a) >= 0) fn(at(a), a, i); };
const wink = (F, t, M0 = 'white', p = 0) => { const a = -2.4 + ((t + p) % 1) * TAU, q = at(a); F.dot(q[0], q[1] - 0.6, M0); }; // a light that runs round it
const leaf = (F, p, a, l, M) => { const c = cos(a), n = sin(a), q = (u, v) => [p[0] + c * u - n * v, p[1] + n * u + c * v]; F.piece(poly([q(0, 0), q(l * 0.4, -l * 0.4), q(l, 0), q(l * 0.4, l * 0.4)]), M, { cast: 0, bev: 1 }); };
const star = (F, x, y, r, a, b) => { for (let i = 1; i <= r; i++) for (const [u, v] of [[i, 0], [-i, 0], [0, i], [0, -i]]) F.dot(x + u, y + v, i === r ? b : a); F.dot(x, y, 'white'); };

const LOOK = {
  // a plain ring of polished silver, a thinner one turning inside it, four points on it
  iron: (F, t) => { const M = B('iron', 0, 1, 2, 4); back(F, M, 1.1); const y = -7.4 + S(t) * 0.9; arc(F, M, 0, TAU, 0.75, { k: 0.6, y }); front(F, M, 1.1); for (const a of [-PI / 2, 0, PI / 2, PI]) { const p = at(a); star(F, p[0], p[1], 2, 'iron0', 'iron1'); } wink(F, t); },
  // hot iron with the fire still on it
  ember: (F, t) => { stand(F, glow('ember', 0, 1, 3), 8, 0.4, (p, a, i) => flame(F, p[0], p[1] + 0.4, 6.6 + (i % 3) * 1.4, 1.9, t, i * 0.23, FIRE), 0.9); },
  // no ring at all: eight stars that go round
  holy: (F, t) => { arc(F, glow('holy', 1, 2, 4), 0, TAU, 0.4); for (let i = 0; i < 6; i++) { const a = TAU * (i / 6 + t / 6), p = at(a); star(F, p[0], p[1], (i + (Math.floor(t * 8) >> 1)) % 2 ? 3 : 2, 'holy0', 'holy2'); } },
  // a moon bent into a ring, thick at the left, a star held in the gap
  violet: (F, t) => { arc(F, B('violet', 0, 1, 2, 4), -0.5, -TAU + 0.5, (u) => 0.45 + 1.5 * sin(u * PI)); const p = at(0); star(F, p[0], p[1] - 0.4, 2 + (Math.floor(t * 8) % 4 < 2 ? 1 : 0), 'violet0', 'violet1'); for (const [a, q] of [[-1.9, 0], [-0.9, 0.5], [2.4, 0.3]]) { const u = at(a, 2.6); if ((t + q) % 1 < 0.6) F.dot(u[0], u[1] - 2.6, 'violet0'); } },
  // a briar in flower
  rose: (F, t) => { stand(F, mat('moss', 2, 4, 5, 7), 6, 0.2, (p, a, i) => { if (i % 2) { F.piece(poly([[p[0] - 1, p[1]], [p[0] + cos(a) * 3, p[1] - 3.4], [p[0] + 1, p[1]]]), C.wood, { cast: 0 }); return; } F.piece(ell([p[0], p[1] - 1], 2.7, 2.3), B('rose', 0, 1, 3, 5), { cast: 0, bev: 1.4 }); F.line([[p[0] - 1, p[1] - 0.6], [p[0], p[1] - 1.8], [p[0] + 1, p[1] - 0.8]], 'rose4'); }, 1.2); const u = t; F.dot(CX - 7 - u * 3, CY + 4 + u * 9, 'rose1'); F.dot(CX - 6 - u * 3, CY + 4 + u * 9, 'rose2'); },
  // a wreath, its leaves stirring
  flame: (F, t) => { const M = [B('flame', 1, 2, 4, 6), B('flame', 2, 3, 5, 7)]; const A = Array.from({ length: 12 }, (_, i) => [i / 12 * TAU, i]).sort((p, q) => sin(p[0]) - sin(q[0])); back(F, C.moss, 0.9); front(F, C.moss, 0.9); for (const [a, i] of A) leaf(F, at(a), a * 0 + (cos(a) < 0 ? PI + 0.7 : -0.7) + S(t, i / 12) * 0.16 + (sin(a) > 0 ? 0.5 * Math.sign(cos(a) || 1) : 0), 5, M[i % 2]); },
  // the Bellwright: a bronze hoop, five bells swinging under it
  bone: (F, t) => { const Br = B('gold', 2, 3, 5, 7); back(F, Br, 1.1); front(F, Br, 1.1); for (const [a, k] of [[2.75, 0], [1.57, 0.33], [0.39, 0.66]]) { const p = at(a), s = S(t, k) * 1.6, q = (u, v) => [p[0] + u + s * v / 7, p[1] + v]; F.piece(poly([q(-1, 1), q(1, 1), q(1.8, 4), q(3.4, 7), q(-3.4, 7), q(-1.8, 4)]), B('gold', 0, 1, 3, 5), { cast: 0, bev: 1.4 }); F.dot(...q(s * 0.6, 8), 'gold5'); F.dot(...q(s * 0.6, 9), 'gold4'); } wink(F, t, 'gold0'); },
  // Mother Candlemass: a crown of lit candles on a ring of wax
  pot: (F, t) => { const W = B('bone', 0, 0, 1, 3); stand(F, W, 5, -PI / 2, (p, a, i) => { const h = 4 + (i * 7 % 3); F.piece(chain([[p[0], p[1], 1.25], [p[0], p[1] - h, 1.15]]), W, { cast: 0 }); flame(F, p[0], p[1] - h - 0.6, 4.2, 1.3, t, i * 0.31); if (sin(a) > 0) F.line([[p[0], p[1] + 1], [p[0], p[1] + 2 + i % 3]], 'bone1'); }, 1.1); },
  // the Cardinal: a sunburst of white bone needles, red at the tips
  cloth: (F, t) => { for (let i = 0; i < 9; i++) { const a = -PI + (i + 0.5) / 9 * PI, l = (i % 2 ? 11 : 7) + S(t, i / 9) * 0.8, p = at(a), d = [cos(a), sin(a) * 0.9 - 0.25], h = Math.hypot(...d), e = [p[0] + d[0] / h * l, p[1] + d[1] / h * l], n = [-d[1] / h, d[0] / h]; F.piece(poly([[p[0] - n[0] * 1.2, p[1] - n[1] * 1.2], e, [p[0] + n[0] * 1.2, p[1] + n[1] * 1.2]]), B('cloth', 0, 0, 1, 3), { cast: 0 }); F.dot(e[0] - d[0], e[1] - d[1], 'crimson1'); } back(F, B('cloth', 0, 0, 1, 3), 1.1); front(F, B('cloth', 0, 0, 1, 3), 1.1); },
  // the Charnel King: an iron crown of spikes, wet
  blood: (F, t) => { stand(F, B('blood', 1, 2, 4, 6), 7, -PI / 2, (p, a, i) => F.piece(poly([[p[0] - 1.6, p[1] + 0.6], [p[0] + cos(a) * 3.4, p[1] - (i % 2 ? 6 : 9)], [p[0] + 1.6, p[1] + 0.6]]), B('blood', 0, 1, 3, 5), { cast: 0 }), 1.1); for (const [x, p] of [[-6, 0], [4, 0.5]]) { const u = (t + p) % 1; F.dot(CX + x, CY + 5 + u * u * 9, 'blood1'); F.dot(CX + x, CY + 6 + u * u * 9, 'blood2'); } },
  // the Lady of Nails: nails laid head to point, their points outward
  stone: (F, t) => { stand(F, mat('stone', 1, 2, 4, 6), 10, 0, (p, a, i) => { const l = 5 + (i % 2) + S(t, i / 10) * 0.5, e = [p[0] + cos(a) * l, p[1] + sin(a) * l * 0.62 - 1], h = [p[0] - cos(a) * 1.6, p[1] - sin(a) * 0.8]; F.piece(chain([[...h, 0.9], [...e, 0.45]]), C.steel, { cast: 0 }); F.piece(ell(h, 1.2, 0.9), C.steel, { cast: 0 }); }, 1); },
  // the Tide-Bishop: a wave that chases itself round
  teal: (F, t) => { const M = B('teal', 0, 1, 2, 4, 6), Q = [], n = 30; for (let i = 0; i <= n; i++) { const a = i / n * TAU, p = at(a); Q.push([p[0], p[1], 0.9 + 0.35 * sin(a * 4 - TAU * t)]); } const crest = (far) => { for (let i = 0; i < 7; i++) { const a = (i + t) / 7 * TAU; if ((sin(a) < 0) !== far) continue; const p = at(a), d = cos(a) >= 0 ? 1 : -1, g = sin(a) >= 0 ? -1 : 1; F.piece(poly([[p[0] - 2.2, p[1] + 0.6], [p[0] - 0.4 * g, p[1] - 3.4], [p[0] + 2.6 * g, p[1] - 4], [p[0] + 1.6 * g, p[1] - 2], [p[0] + 2.2, p[1] + 0.6]], { r: 0.2 }), M, { cast: 0, bev: 1 }); F.dot(p[0] + 2 * g, p[1] - 4, 'cloth0'); } }; crest(true); F.piece(chain(Q), M, { cast: 0, bev: 1 }); crest(false); for (const [x, p] of [[-8, 0], [7, 0.4]]) { const u = (t + p) % 1; F.dot(CX + x, CY + 4 + u * u * 10, 'teal0'); F.dot(CX + x, CY + 5 + u * u * 10, 'teal1'); } },
  // the Organist: pipes in a half circle
  moss: (F, t) => { const M = B('moss', 0, 1, 3, 5), G = mat('moss', 2, 4, 5, 7); [[-9, 7], [-4.7, 11], [0, 14], [4.7, 11], [9, 7]].forEach(([x, h], i) => { const y = CY - RY * Math.sqrt(1 - (x / 10.2) ** 2), l = h + (i === (Math.floor(t * 8) >> 1) ? 1.4 : 0); F.piece(chain([[CX + x, y + 0.6, 1.35], [CX + x, y - l, 1.35]]), M, { cast: 0 }); F.dot(CX + x - 0.5, y - l, 'outline'); F.dot(CX + x + 0.5, y - l, 'outline'); F.dot(CX + x, y - 2.6, 'outline'); }); back(F, G, 1.1); front(F, M, 1.2); },
  // the Martyr: broken into five, the pieces drifting apart and together
  cracked: (F, t) => { const M = B('sand', 0, 1, 3, 5); [[-2.9, -1.8], [-1.5, -0.5], [-0.2, 0.7], [1.1, 1.7], [2.1, 3.1]].forEach(([a, b], i) => { arc(F, M, a, b, 1.5, { r: 0.9 + S(t, i * 0.2) * 0.9, y: S(t, i * 0.27) * 0.8 }); }); for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; F.dot(CX - 6 + i * 6, CY + 3 + u * 8, u < 0.6 ? 'sand1' : 'sand3'); } },
  // the Ossuarch: back bones on a string
  rot: (F, t) => { const n = 11, M = B('bone', 0, 1, 3, 5), A = Array.from({ length: n }, (_, i) => (i + t) / n * TAU).sort((p, q) => sin(p) - sin(q)); for (const a of A) { const p = at(a); F.piece(chain([[p[0], p[1], 1.1], [p[0] + cos(a) * 2.4, p[1] - 3 + sin(a), 0.5]]), M, { cast: 0 }); F.piece(ell(p, 1.9, 1.7), M, { cast: 1, bev: 1.2 }); } },
  // the Ash Widow: a ring that burns down on one side while a veil of ash hangs from it
  shroud: (F, t) => { const G = mat('shroud', 0, 2, 4, 6); for (const [x, l, p] of [[-7, 7, 0], [-3.6, 9, 0.3], [0, 10, 0.55], [3.6, 8.4, 0.8], [6.8, 6, 0.1]]) { const s = S(t, p) * 1.2; F.piece(chain([[CX + x, CY + 1.4, 1.5], [CX + x + s * 0.5, CY + 2 + l * 0.6, 1.2], [CX + x + s, CY + 2 + l, 0.5]]), mat('shroud', 1, 2, 4, 6), { cast: 0, shift: 1 }); } back(F, G, 1.1); front(F, G, 1.1); for (const a of [2.3, 2.7, 3.1]) { const p = at(a); F.dot(p[0], p[1], a === 2.7 ? 'gold0' : 'ember1'); F.dot(p[0] + 1, p[1] - 1, 'ember2'); } for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; F.dot(CX - 8 + S(t, i * 0.4), CY - 2 - u * 9, u < 0.4 ? 'ember1' : 'shroud3'); } },
  // the Doorkeeper: a key ring, five keys on it
  slate: (F, t) => { const M = B('slate', 0, 1, 2, 4), K = C.steel; back(F, M, 1); front(F, M, 1); [[2.7, 0, 9], [1.7, 0.3, 11], [0.6, 0.6, 9.4]].forEach(([a, k, l]) => { const p = at(a), s = S(t, k) * 1.3; F.piece(ring([p[0], p[1] + 2], 2.4, 2.2, 1), K, { cast: 0 }); F.piece(chain([[p[0] + s * 0.4, p[1] + 4.4, 0.75], [p[0] + s, p[1] + l, 0.75]]), K, { cast: 0 }); F.piece(rect(p[0] + s + 0.4, p[1] + l - 3.4, 2.4, 1.2), K, { cast: 0 }); F.piece(rect(p[0] + s + 0.4, p[1] + l - 0.8, 2.8, 1.2), K, { cast: 0 }); }); wink(F, t); },
  // the Hollow Saint: a black ring cut open, its own light leaking from the cracks
  ink: (F, t) => { const M = mat('ink', 8, 7, 5, 3, 1, { shiny: 1 }), L = glow('violet', 0, 0, 2); arc(F, L, 0, TAU, 1.5); [[-2.86, -2.2], [-1.66, -1.0], [-0.5, 0.26], [0.86, 1.4], [1.86, 2.36], [2.76, 3.06]].forEach(([a, b], i) => arc(F, M, a, b, 1.7, { r: 0.6 + S(t, i * 0.31) * 0.6, y: -0.2 + S(t, i * 0.31) * 0.7 })); for (let i = 0; i < 4; i++) { const u = (t + i / 4) % 1; F.dot(CX - 8 + i * 5.2, CY - 4 - u * 10, u < 0.5 ? 'violet0' : 'violet2'); if (u < 0.5) F.dot(CX - 8 + i * 5.2, CY - 3 - u * 10, 'violet1'); } },
  // the Tallyman: a barrel hoop with his strokes cut into it, four and one across
  wood: (F, t) => { const M = B('wood', 0, 2, 3, 5); back(F, M, 1.3); const id = front(F, M, 2.3); for (const a of [1.05, 1.3, 1.55, 1.8]) { const p = at(a); F.line([[p[0], p[1] - 2], [p[0], p[1] + 2]], 'wood7', id); } { const p = at(1.95), q = at(0.9); F.line([[p[0], p[1] + 1.4], [q[0], q[1] - 1.4]], 'crimson1', id); } for (const a of [0.25, 2.9]) { const p = at(a); F.dot(p[0], p[1], 'iron1'); } wink(F, t, 'wood0'); },
  // the Pruner: open shears all round, closing one after another
  brick: (F, t) => { stand(F, B('brick', 0, 1, 3, 5), 5, 0.32, (p, a, i) => { const o = 0.18 + 0.3 * (0.5 + 0.5 * S(t, i * 0.2)), d = -PI / 2 + cos(a) * 0.5; for (const m of [-1, 1]) { const g = d + m * o, e = [p[0] + cos(g) * 8, p[1] + sin(g) * 8], n = [-sin(g) * m, cos(g) * m]; F.piece(poly([[p[0], p[1]], [p[0] + cos(g) * 4 + n[0] * 1.3, p[1] + sin(g) * 4 + n[1] * 1.3], e]), C.steel, { cast: 0, bev: 0.8 }); } F.piece(ell(p, 1.5, 1.4), B('brick', 0, 1, 3, 5), { cast: 0 }); }, 1.2); },
  // the First Tree: a living branch bent into a ring, red leaves on it, one falling
  crimson: (F, t) => { const M = mat('shroud', 1, 3, 5, 7), R = B('blood', 0, 1, 3, 5), A = Array.from({ length: 9 }, (_, i) => [i / 9 * TAU + 0.2, i]).sort((p, q) => sin(p[0]) - sin(q[0])); back(F, M, 1.4, { tex: bands(3, 0.6) }); front(F, M, 1.5, { tex: bands(3, 0.6) }); for (const [a, i] of A) { const p = at(a), d = -PI / 2 + cos(a) * 1.1 + S(t, i / 9) * 0.14; F.piece(chain([[...p, 0.8], [p[0] + cos(d) * 3, p[1] + sin(d) * 3, 0.5]]), M, { cast: 0 }); leaf(F, [p[0] + cos(d) * 2.4, p[1] + sin(d) * 2.4], d + (i % 2 ? 0.4 : -0.4), 4.8, R); } leaf(F, [CX + 6 + sin(t * TAU) * 2, CY + 3 + t * 9], 1 + S(t) * 0.8, 3.6, R); },
};
LOOK.table = (F, t) => haloTable(F, t, { B, at, back, front, S });
LOOK.gold = (F, t) => { back(F, B('gold', 0, 1, 2, 4), 1.4); front(F, B('gold', 0, 1, 2, 4), 1.4); wink(F, t); };

export default { halos: Object.fromEntries(Object.entries(LOOK).map(([id, fn]) => [id, () => Array.from({ length: 8 }, (_, i) => { const F = new Fig(44, 40).soft(); fn(F, i / 8); return F.frame(CX, CY); })])) };
