// Round 232: what the Bloodsmith throws, lays and calls up (sheet `smithfx`), in inked pieces. Everything is blood that has
// set hard: saws, spires, a lance, a hook, plates, nails, and the empty shape left behind by a blink.
//   saw 4 turning · spire 5 rising out of the floor (frame 4 stands) · hook, lance, nail 16 headings · drop 4 (the Blood
//   Drop on the floor) · plate 3 (the Carapace's, circling) · shrine 2 (spiked ribs over the smith: behind, in front)
//   effigy 1 (the smith's own shape, all blood)
import { Fig, chain, ell, poly, ring, mat, glow, C, sin, cos, PI } from './kit.mjs';
import { smithModel } from './smithbody.mjs';

const { hypot, abs } = Math;
const B = mat('blood', 0, 2, 4, 6, 7, { shiny: 1, bright: 1 }), BD = mat('blood', 2, 4, 5, 7, 8, { shiny: 1 });
const at = (p, a) => (l, n = 0) => [p[0] + cos(a) * l - sin(a) * n, p[1] + sin(a) * l + cos(a) * n];
const fr = (w, h, ax, ay, fn) => { const F = new Fig(w, h); F.light = false; fn(F); return F.frame(ax, ay); };
// Along a heading, foreshortened up and down the screen like every weapon in flight.
const turned = (i, size, len, fn) => fr(size, size, size / 2, size / 2, (F) => { const a = i / 16 * PI * 2, x = cos(a), y = sin(a) * 0.55, l = hypot(x, y); fn(F, at([size / 2, size / 2], Math.atan2(y / l, x / l)), len * (0.62 + 0.38 * abs(x))); });

const saw = (i) => fr(26, 20, 13, 10, (F) => { const P = [], a0 = i / 4 * PI * 2 / 9; for (let k = 0; k < 9; k++) { const a = a0 + k * PI * 2 / 9; P.push([13 + cos(a) * 12, 10 + sin(a) * 8.6], [13 + cos(a + 0.46) * 8, 10 + sin(a + 0.46) * 5.8]); } F.piece(poly(P), B, { bev: 1.4 }); F.piece(ell([13, 10], 4.6, 3.2), C.ironD, { cast: 0 }); F.line([[10, 10], [16, 10]], 'ink0'); F.line([[13, 8], [13, 12]], 'ink0'); F.line([[13 + cos(a0) * 7, 10 + sin(a0) * 5], [13 + cos(a0) * 10, 10 + sin(a0) * 7]], 'white'); });
const spire = (i) => fr(26, 46, 13, 42, (F) => { const h = [0.24, 0.62, 1, 1.06, 1][i], S = (x, w, H, l) => F.piece(poly([[x - w, 42], [x - w * 0.6 + l * 0.4, 42 - H * h * 0.5], [x + l, 42 - H * h], [x + w * 0.7 + l * 0.5, 42 - H * h * 0.42], [x + w, 42]]), B, { bev: 1.4 }); S(6, 2.6, 17, -3); S(20, 2.8, 21, 3); S(13, 3.8, 38, 0.6); if (i > 1) F.line([[12, 42 - 28 * h], [12, 42 - 14 * h]], 'blood0'); F.piece(ell([13, 42], 11, 2.4), BD, { cast: 0 }); });
const hook = (i) => turned(i, 34, 16, (F, q, L) => { F.piece(ring(q(-6), 2.6, 2.4, 1), C.iron); F.piece(chain([[...q(-4), 1.2], [...q(L * 0.45), 1.4]]), C.steel); for (const s of [1, -1]) F.piece(poly([q(L * 0.2, s * 0.8), q(L * 0.62, s * 1.6), q(L * 0.6, s * 5), q(L * 0.2, s * 6.6), q(L * 0.36, s * 4), q(L * 0.3, s * 2)]), B, { cast: 0 }); F.piece(poly([q(L * 0.4, -1.6), q(L * 0.9), q(L * 0.4, 1.6)]), C.steel, { cast: 0 }); });
const lance = (i) => turned(i, 96, 88, (F, q, L) => { const h = L / 2; F.piece(poly([q(-h), q(-h * 0.5, -1.6), q(h * 0.3, -2.6), q(h * 0.62, -4.4), q(h), q(h * 0.62, 4.4), q(h * 0.3, 2.6), q(-h * 0.5, 1.6)]), B, { bev: 1.8 }); for (const u of [-0.3, 0.02, 0.3]) for (const s of [1, -1]) F.piece(poly([q(h * u, s * 1.4), q(h * u - 6, s * 5), q(h * u - 5, s * 1.4)]), BD, { cast: 0 }); F.line([q(-h * 0.2, -0.6), q(h * 0.7, -0.8)], 'white'); });
const nail = (i) => turned(i, 24, 15, (F, q, L) => { F.piece(poly([q(-L * 0.4, -1.3), q(L * 0.5), q(-L * 0.4, 1.3)]), B, { bev: 1 }); F.piece(poly([q(-L * 0.5, -2.6), q(-L * 0.36, -2.6), q(-L * 0.36, 2.6), q(-L * 0.5, 2.6)]), BD, { cast: 0 }); });
const drop = (i) => fr(13, 16, 6, 14, (F) => { const y = 9 - [0, 0.6, 1.2, 0.6][i]; F.piece(poly([[6.2, y - 7], [9.4, y - 0.6], [9.6, y + 2], [7.8, y + 4], [4.6, y + 4], [2.8, y + 2], [3, y - 0.6]], { smooth: true }), B, { bev: 1.6 }); F.dot(5, y - 1, 'white'); F.dot(5, y, 'blood0'); });
const plate = (i) => fr(14, 16, 7, 8, (F) => { const w = [5.4, 4.2, 2.6][i]; F.piece(poly([[7 - w, 4], [7, 1.4], [7 + w, 4], [7 + w * 0.8, 10], [7, 14.4], [7 - w * 0.8, 10]]), B, { bev: 1.6 }); F.piece(ell([7, 6], 1, 1), C.ironD, { cast: 0 }); if (i < 2) F.line([[7 - w + 2, 5], [7 - w + 2, 9]], 'blood0'); });
// Four ribs of iron with spikes, open at the chest; the far pair goes behind the body.
const shrine = (front) => fr(64, 64, 32, 58, (F) => { const s0 = front ? [-1, 1] : [1, -1]; for (const s of s0) for (const [y, w, k] of front ? [[24, 15, 1], [36, 16, 1], [48, 15, 1]] : [[14, 13, 0.8], [30, 17, 0.8], [44, 17, 0.8]]) { F.piece(poly([[32 + s * w, y - 1.6], [32 + s * (w + 10 * k), y - 7], [32 + s * (w + 1), y + 3]]), C.steel, { cast: 0 }); if (front) F.piece(chain([[32 + s * (w + 0.6), y - 1, 2.2], [32 + s * (w - 3), y + 5, 2], [32 + s * 5, y + 7, 1.4]]), C.iron, { cast: 0 }); } if (!front) for (const x of [-9, 0, 9]) F.piece(poly([[32 + x - 2.6, 12], [32 + x * 1.3, x ? 0.6 : -3 + 2], [32 + x + 2.6, 12]]), C.steel, { cast: 0 }); else for (const s of [-1, 1]) F.piece(ell([32 + s * 15.4, 36], 1.2), B, { cast: 0 }); });
// The shape left behind: the smith cast in blood, hollow, coming apart.
const HARD = { apron: B, robe: B, robeDark: BD, hood: B, cowl: BD, cape: BD, capeHem: BD, trim: BD, tabard: B, cross: BD, hose: BD, boot: BD, brace: BD, door: BD, lamp: mat('ink', 2, 2, 1, 0), lampC: ['ink1', 'ink1', 'ink2'] };
const effigy = () => { const f = smithModel({ hero: 'smith', noWeapon: true, plain: HARD, fh: [4, 13, 0], bh: [-4, 13, 0] }); return f; };

const K = (n, f) => () => Array.from({ length: n }, (_, i) => f(i)), T = (f) => K(16, f);
export default { smithfx: { saw: K(4, saw), spire: K(5, spire), hook: T(hook), lance: T(lance), nail: T(nail), drop: K(4, drop), plate: K(3, plate), shrine: () => [shrine(false), shrine(true)], effigy: () => [effigy()] } };
