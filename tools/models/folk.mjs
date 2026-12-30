// Round 225: the people of Vael alive (sheet `folk`). For each of them: `<id>_idle` (8, breathing), `<id>_say` (8, a hand that talks), `<id>_bow`
// (5), `<id>_task` (what they do when nobody speaks to them; TASK in index.html says how fast) and, for those who come into the story's scenes,
// `<id>_walk` (8). Frame 0 of an idle is the figure as it stands in the sheets `town` and `town2`.
import { Fig, chain, ell, poly, rect, mat, bands, C, sin, cos } from './kit.mjs';
import { person, walk, CAST, HOLD, PROP } from './townfolk.mjs';

export const PI2 = Math.PI * 2, N = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i)), mix = (a, b, t) => a + (b - a) * t, ease = (u) => u * u * (3 - 2 * u);
// A value that runs through keys [[time, value], ...], time 0 to 1.
export const key = (K, t) => { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mix(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0] || 1))); return K[K.length - 1][1]; };

// ------------------------------------------------------------ what they work with ---
// a birch broom, swept across the front of the body; pose.a leans the stick
HOLD.broom = ({ tx, sh, pose }) => [tx + 6 + (pose.a || 0) * 5, sh + 9];
PROP.broom = ({ F, G, pose }, h) => { const a = pose.a || 0, x1 = h[0] + 4 + a * 11, y1 = G - 7; F.piece(chain([[h[0] - 5 - a * 5, h[1] - 14, 0.95], [x1, y1, 1]]), C.wood); F.piece(poly([[x1 - 2, y1 - 2], [x1 + 2, y1 - 2], [x1 + 6 - a * 3, G + 0.4], [x1 - 5 - a * 3, G + 0.4]]), C.sand, { bev: 2 }); for (const d of [-3, 0, 3]) F.line([[x1 + d * 0.4, y1], [x1 + d - a * 3, G - 1]], 'sand4'); F.piece(chain([[x1 - 2.4, y1 - 1, 0.8], [x1 + 2.4, y1 - 1, 0.8]]), C.rope); };
// an open ledger on the forearm, and the quill in the other hand
HOLD.ledger = ({ tx, sh }) => [tx + 7, sh + 8.4];
PROP.ledger = ({ F, sp }, h) => { const x = h[0] - 4, y = h[1] - 8.4; F.piece(poly([[x - 1.4, y + 1.4], [x + 7, y + 3], [x + 16, y + 0.6], [x + 16, y + 8], [x + 7, y + 11], [x - 1.4, y + 9]]), sp.bookM || C.crimson); F.piece(poly([[x, y], [x + 6.6, y + 1.8], [x + 6.6, y + 9.4], [x, y + 7.4]]), C.cream, { cast: 0 }); F.piece(poly([[x + 7.4, y + 1.8], [x + 14.8, y - 0.6], [x + 14.8, y + 6.4], [x + 7.4, y + 9.4]]), C.cream, { cast: 0 }); for (const d of [2, 4, 6]) { F.line([[x + 1, y + d], [x + 5.4, y + d + 1.1]], 'sand4'); F.line([[x + 8.6, y + d + 1], [x + 13.2, y + d - 0.4]], 'sand4'); } };
// the smith's hammer on the end of a swing; pose.a is the arm's angle
HOLD.strike = ({ tx, sh, sp, pose }) => { const a = pose.a ?? 1; return [tx - 3 * (sp.wide || 1) + cos(a) * 14.4, sh + 3.6 + sin(a) * 14.4]; };
PROP.strike = ({ F, pose }, h) => { const a = (pose.a ?? 1) - 0.7, u = (x, y) => [h[0] + x * cos(a) - y * sin(a), h[1] + x * sin(a) + y * cos(a)]; F.piece(chain([[...u(-2, 0), 1.1], [...u(11, 0), 1.1]]), C.wood); F.piece(poly([u(8.4, -5), u(13, -5), u(13, 5), u(8.4, 5)]), C.iron, { bev: 2 }); };
// a thing in the near hand and a rag that goes round it
HOLD.wipe = ({ tx, sh }) => [tx + 7.6, sh + 8.6];
PROP.wipe = ({ F, sp }, h) => { if (sp.relic) { F.piece(ell([h[0] + 2.4, h[1] - 4.4], 3.2, 3), C.bone || C.cream); F.piece(rect(h[0] + 0.8, h[1] - 2, 3.4, 3), C.gold, { cast: 0 }); F.piece(chain([[h[0] - 0.4, h[1] - 7.4, 0.8], [h[0] + 5.2, h[1] - 7.4, 0.8]]), C.gold, { cast: 0 }); } else { F.piece(rect(h[0] - 0.4, h[1] - 5.6, 6.2, 7.6, 0.6), C.wood, { tex: (x) => (Math.floor(x) % 3 === 0 ? 1 : 0) }); F.line([[h[0], h[1] - 3], [h[0] + 5, h[1] - 3]], 'iron2'); } };
const rag = ({ F }, x, y) => { F.piece(poly([[x - 3, y - 2], [x + 2.6, y - 2.6], [x + 3.4, y + 1.4], [x + 1, y + 5], [x - 2, y + 2.6]], { r: 0.8 }), C.linen || C.cream, { bev: 1.4 }); };
// hands held over a fire, or raised to it
HOLD.warm = ({ tx, sh }) => [tx + 9, sh + 5];
// a flail of cords over the shoulder
HOLD.lash = ({ tx, sh, pose }) => { const a = pose.a || 0; return [tx + 8 - a * 15, sh + 9 - a * 13]; };
PROP.lash = ({ F, pose }, h) => { const a = pose.a || 0, over = a > 0.5, L = (d) => (over ? [[h[0] - 1, h[1] - 2], [h[0] - 5, h[1] + 4], [h[0] - 5 + d * 0.8, h[1] + 13]] : [[h[0] + 1, h[1] + 2], [h[0] + 3 + d * 0.5, h[1] + 7], [h[0] + 2 + d, h[1] + 13]]); for (const d of [-2.6, 0, 2.6]) { F.piece(chain(L(d).map((q) => [...q, 0.55])), C.leather, { cast: 0 }); F.piece(ell(L(d)[2], 0.9), C.blood || C.crimson, { cast: 0 }); } F.piece(chain([[h[0] + 1, h[1] - 2, 1], [h[0] - (over ? 1 : -1), h[1] + 3, 1]]), C.leatherD); };

// ---------------------------------------------------------------- what everybody does ---
// Breath: the chest first, the head a little after it, the hands last. Half a pixel at a time, one pixel in all.
export const B = (t) => 0.5 - 0.5 * cos(t * PI2), idle = (sp, k = 1) => N(8, (t) => person(sp, { bob: B(t) * k, nod: [0, (B(t - 0.12) - B(t)) * 1.2], grip: [0, (B(t - 0.2) - B(t)) * 1.4], t: 0 }));
// Talking: the far hand comes up from the side, opens, turns over once and goes down again; the head follows the words.
export const say = (sp) => N(8, (t) => { const u = key([[0, 0], [0.25, 1], [0.7, 0.85], [1, 0]], t), w = sin(t * PI2 * 2) * u; return person(sp, { bob: 0.4 * B(t * 2), lean: 0.6 * u, nod: [0.5 * u, 0.7 * B(t * 2) * u], far: [mix(1, 9.6, u) + w * 0.9, mix(12.4, 4.6 - (sp.wide || 1), u) + w * 1.1], palm: u > 0.3, pa: -0.5 + w * 0.35, fs: 1 }); });
export const bow = (sp) => [0.15, 0.45, 0.8, 1, 1].map((u, i) => person(sp, { lean: 4.6 * u, nod: [1.4 * u, 2.6 * u + (i === 4 ? 0.4 : 0)], bob: 1.2 * u, grip: [0, 1.2 * u] }));
export const looks = (sp) => N(8, (t) => { const s = sin(t * PI2); return person(sp, { bob: B(t * 2) * 0.6, lean: s * 0.9, nod: [s * 1.5, Math.abs(s) * 0.4], grip: [s * 0.4, 0] }); });

// ----------------------------------------------------------------- what each one does ---
const HOOK = { needle: (sp) => N(10, (t) => { const u = key([[0, 0], [0.35, 1], [0.55, 1], [0.8, 0], [1, 0]], t); return person(sp, { lean: 1.2, nod: [1.2, 1.6 - u * 0.6], grip: [u * 3.4, -u * 7], far: [4.6, 7.4], bob: u * -0.4 + 0.4, t: Math.round(u * 2) - 1 }); }) };
const S = (id, o) => ({ ...CAST[id], ...o });
export const TASKS = {
  odile: () => N(10, (t) => { const a = sin(t * PI2) * 0.95; return person(S('odile', { prop: 'broom', front: null, both: true }), { a, lean: 1.6 + a * 0.8, nod: [0.8, 1.2], bob: 0.6 - Math.abs(a) * 0.5, legs: [-3 - a * 0.6, 3 + a * 0.6] }); }),
  vane: () => N(12, (t) => { const turn = key([[0, 0], [0.62, 0], [0.76, 1], [0.9, 0], [1, 0]], t), w = t < 0.6 ? sin(t * PI2 * 5) : 0; return person(S('vane', { prop: 'ledger', front: ({ F, tx, sh }) => { const x = tx + 13 - turn * 6 + w * 0.8, y = sh + 3 - turn * 3; F.piece(chain([[x, y + 2, 0.5], [x + 3, y - 6, 0.9], [x + 5, y - 9, 0.4]]), C.white, { cast: 0 }); } }), { nod: [1, 1.5], far: [8.4 - turn * 6 + w * 0.8, 1.6 - turn * 2], bob: B(t) * 0.6 }); }),
  hollis: () => N(12, (t) => { const a = key([[0, 0.55], [0.12, 0.45], [0.5, -1.9], [0.62, -2.05], [0.76, 0.8], [0.84, 0.55], [1, 0.55]], t), up = key([[0, 0], [0.5, 1], [0.64, 1], [0.76, -1], [1, 0]], t); return person(S('hollis', { prop: 'strike', side: 1 }), { a, lean: 1 - up * 2, nod: [0.8, 0.8 - up * 0.6], bob: -up * 0.8 + 0.4, far: [6.4, 9.6], legs: [-4.4, 3.6], ns: a < -0.4 ? -1 : 1 }); }),
  pell: () => N(12, (t) => { const hi = key([[0, 0], [0.55, 0], [0.7, 1], [0.88, 1], [1, 0]], t), w = hi ? 0 : t * PI2 * 5; const x = 4.6 + cos(w) * 2.2 * (1 - hi), y = 5.6 + sin(w) * 1.8 * (1 - hi) + hi * 5; return person(S('pell', { prop: 'wipe', relic: true, front: (J) => rag(J, J.tx + 5 + x, J.sh + 3 + y) }), { grip: [hi * 2, -hi * 10], nod: [0.6, 1.2 - hi * 2], far: [x, y], bob: 0.3 }); }),
  barkeep: () => N(12, (t) => { const hi = key([[0, 0], [0.6, 0], [0.72, 1], [0.88, 1], [1, 0]], t), w = hi ? 0 : t * PI2 * 5; const x = 4.6 + cos(w) * 2.4 * (1 - hi), y = 5.6 + sin(w) * 1.6 * (1 - hi) + hi * 5; return person(S('barkeep', { prop: 'wipe', front: (J) => rag(J, J.tx + 5 + x, J.sh + 3 + y) }), { grip: [hi * 2.4, -hi * 8], nod: [0.4 + hi * 0.4, 1.4 - hi * 1.6], far: [x, y], bob: 0.3 }); }),
  crier: () => N(8, (t, i) => person(CAST.crier, { t: i, grip: [sin(t * PI2 * 2) * 1.4, -3 - Math.abs(sin(t * PI2 * 2)) * 2], lean: -0.8, nod: [0, -1], bob: B(t * 2) * 0.6 })),
  plushseller: () => HOOK.needle(S('plushseller', { prop: 'needle', front: ({ F, tx, sh }) => { const x = tx + 10, y = sh + 8; F.piece(poly([[x - 3, y + 1], [x + 3, y + 1], [x + 4, y + 7], [x - 4, y + 7]]), C.crimson); F.piece(ell([x, y - 1], 3.6, 3.4), C.crimson); F.piece(ell([x + 0.6, y - 0.6], 2, 2.2), C.inkD, { flat: true, cast: 0 }); } })),
  tack: () => HOOK.needle(CAST.tack),
  gardener: () => N(12, (t, i) => { const a = key([[0, 0], [0.22, 1], [0.8, 1], [0.95, 0], [1, 0]], t); return person(CAST.gardener, { a, t: i, grip: [a * 1.6, -a * 7], far: [8 + a, 5.4 - a * 3], lean: a * 1.4, nod: [a * 0.8, a * 1.2], bob: a * 0.5 }); }), // the can tipped over the roots
  enchanter: () => N(12, (t) => { const s = sin(t * PI2), c = cos(t * PI2); return person(S('enchanter', { prop: 'ledger', front: ({ F, tx, sh }, h) => { for (let i = 0; i < 4; i++) { const q = t * PI2 - i * 0.55; F.dot(tx + 13 + cos(q) * 4.4, sh - 1 + sin(q) * 2.8, ['violet0', 'violet1', 'violet2', 'violet3'][i]); } } }), { nod: [0.8 + c * 0.3, 1 + s * 0.4], far: [8 + c * 3, -1 + s * 2.4], palm: true, pa: -0.9, bob: B(t) * 0.6 }); }),
  priest: () => N(10, (t) => { const u = B(t); return person(S('priest', { prop: 'warm', both: false, front: null }), { grip: [0, -u * 7], far: [6.4, 3 - u * 7], palm: true, pa: -0.7 - u * 0.5, nod: [0.6, 1.4 - u * 2], bob: 0.6 - u * 0.6 }); }),
  beggar: () => N(8, (t) => { const s = sin(t * PI2 * 2) * (t < 0.6 ? 1 : 0); return person(CAST.beggar, { grip: [1.4 + s * 1.1, -1.6 - Math.abs(s)], lean: 0.6, nod: [0.8, -0.8], bob: 0.3 }); }),
  guard: () => looks(CAST.guard),
  penitent: () => N(12, (t) => { const a = key([[0, -0.5], [0.45, 1], [0.55, 1], [0.7, -0.6], [1, -0.5]], t); return person(S('penitent', { prop: 'lash' }), { a: Math.max(0, a), lean: 1.4 - Math.max(0, a) * 2 + (a < -0.5 ? 1.4 : 0), nod: [0.6, 1.6 - Math.max(0, a)], bob: a < -0.5 ? 1 : 0.3, ns: 1 }); }),
  peasant: () => N(10, (t) => { const u = Math.abs(sin(t * PI2)); return person(CAST.peasant, { far: [mix(5, 7.4, u), mix(-2, -10, u)], palm: false, fs: -1, lean: 1 + u * 0.6, nod: [0.8, -0.6 - u * 0.6], bob: -u * 1.4, legs: [-3.4, 3] }); }), // a fist over the pool
  peasant2: () => N(10, (t) => { const u = B(t * 2); return person(CAST.peasant2, { grip: [4.6 + u, -9 - u * 1.4], far: [3.6 + u, 1.4 - u * 1.2], palm: true, pa: -1.2, lean: 0.8, nod: [0.4, 0.4 + u * 0.5], bob: u * 0.7, ns: 1 }); }), // both hands together, near the hood
  lamplighter: () => N(8, (t) => { const u = key([[0, 0], [0.35, 1], [0.75, 1], [1, 0]], t); return person(CAST.lamplighter, { grip: [u * 2.4, -u * 4], far: [6.6 + u * 2, 6 - u * 3], lean: u * 1.2, nod: [0.4, -1.8 * u], bob: -u * 0.8 }); }),
};
const ALL = ['odile', 'vane', 'hollis', 'pell', 'barkeep', 'crier', 'plushseller', 'tack', 'enchanter', 'priest', 'beggar', 'guard', 'penitent', 'peasant', 'peasant2', 'lamplighter', 'gardener'], WALK = ['odile', 'vane', 'hollis', 'pell', 'barkeep', 'crier', 'gardener'];
const out = {};
for (const id of ALL) { out[`${id}_idle`] = () => idle(CAST[id], id === 'beggar' ? 0.8 : 1); out[`${id}_say`] = () => say(CAST[id]); out[`${id}_bow`] = () => bow(CAST[id]); out[`${id}_task`] = TASKS[id]; if (WALK.includes(id)) out[`${id}_walk`] = () => walk(id); }
export default { folk: out };
