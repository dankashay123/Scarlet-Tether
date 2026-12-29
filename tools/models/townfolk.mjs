// The people of Vael: named townsfolk, walkers, children, crows, and the heroes' busts. Round 193: drawn in separate
// inked pieces (ink.mjs, kit.mjs) with hand-drawn heads. Exports { sheetName: { animName: () => frames } }; characters
// face right and each frame carries ax/ay at the feet.
import { Fig, chain, ell, poly, rect, join, cut, ring, mat, bands, C, leg, hand, robe, joint, sin, cos, lerp, hyp, eyes } from './kit.mjs';
import { SKINS, PREMIUM, bust } from './hero.mjs';

// ----------------------------------------------------------------- heads ---
// Nobody in Vael has a face either (the owner's rule; the story says why: docs/STORY.md). Under the hat, the hair or the
// veil there is darkness, and one faint light or two, the colour and shape of the person.
const DARK = mat('ink', 2, 1, 1, 0, 0);
const HAIR = { dark: C.ink, brown: C.leather, grey: mat('iron', 1, 2, 4, 6), ginger: mat('roof', 1, 2, 4, 6), white: mat('cloth', 0, 1, 2, 4), black: C.inkD };
const SKM = { skin: C.skin, pale: C.skin, red: mat('skin', 1, 2, 3, 5), old: mat('sand', 0, 1, 2, 4) };

// ------------------------------------------------------------ the body ---
// One townsperson, about 46 px tall. sp: robe, sleeve, legs, boot (materials), len ('long', 'tunic', 'coat'), wide,
// belly, head (HEAD name), skin, hair, hairCut, hat, beard, apron, tabard, stole, belt, collar, prop, hunch, body(J).
const W = 84, H = 84, G = 76, CX = 38;
// Round 225: a pose may also hold `lean` (the trunk goes forward or back), `nod` [x, y] (the head), `grip` [x, y] (how far the near hand has
// moved from where it holds its prop), `far` [x, y] (the far hand, counted from its shoulder), `palm` (that hand open), `a` (the angle of a prop).
export function person(sp, pose = {}) {
  const { bob = 0, swing = 0, t = 0, legs = null, lift = [0, 0], lean: L0 = 0, nod = [0, 0], grip = [0, 0], far = null, palm = null } = pose, F = new Fig(W, H).soft(), B = bob, k = sp.wide || 1, hu = sp.hunch || 0, cx = CX - hu;
  const skin = SKM[sp.skin || 'skin'], robeM = sp.robe, sl = sp.sleeve || robeM, lean = hu * 1.7, tx = cx + lean + L0, sh = G - 34 + B + hu * 0.8 + Math.abs(L0) * 0.22, hip = G - 20 + B;
  const J = { pose, F, cx, tx, sh, hip, B, G, t, sp, k, hair: HAIR[sp.hair || 'dark'], swing };
  const hold = (HOLD[sp.prop] || (() => [tx - 0.6 + swing * 5, hip + 1.6 - Math.abs(swing) * 0.8]))(J).map((v, i) => v + grip[i]), back = far ? [tx + 4.6 * k + far[0], sh + 3 + far[1]] : sp.both ? [hold[0] - 3, hold[1] + 1.4] : [tx + 5.6 * k - swing * 5, hip + 0.4 - Math.abs(swing) * 0.8];
  // Round 206: the body stands turned three quarters toward us. The near shoulder lies on the chest, a little back from its
  // middle; the far one shows past the front of it. Neither ever starts behind the back.
  const NS = [tx - 3 * k, sh + 3.6], FS = [tx + 4.6 * k, sh + 3];
  J.h = hold; const sway = legs ? (legs[1] - legs[0]) * 0.32 : 0, breath = sin(B * 1.6) * 0.5, y0 = sp.len === 'long' ? G - 2 + B * 0.3 : sp.len === 'coat' ? G - 8.6 + B * 0.6 : G - 14 + B * 0.7;
  if (sp.back) sp.back(J);
  if (sp.cape) CAPE(J, y0, sway + breath);
  const arm = (S, h, sf, side, kind = 'fist') => { const e = joint(S, h, 7.6, 7.6, side), l = hyp(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], wr = [h[0] - u[0] * 1.6, h[1] - u[1] * 1.6], bare = sp.rolled; F.piece(chain([[...e, bare ? 2.4 : 2.6], [...wr, bare ? 1.9 : 2.3]]), bare ? skin : sl, { shift: sf }); hand(F, h, sp.gloves || skin, kind, kind === 'open' ? (pose.pa ?? Math.atan2(u[1], u[0])) : Math.atan2(u[1], u[0]), { shift: sf }); const up = F.piece(chain([[...S, 3.5 * k], [...e, 2.8]]), sl, { shift: sf }); if (!sf) F.fold([[S[0] - 1.6, S[1] + 2.4], [e[0] - 0.6, e[1] - 1.4]], 1, up); if (sp.wraps) for (const q of [0.3, 0.62]) { const m = lerp(e, wr, q); F.piece(chain([[m[0] - u[1] * 2.2, m[1] + u[0] * 2.2, 0.7], [m[0] + u[1] * 2.2, m[1] - u[0] * 2.2, 0.7]]), sp.wraps, { shift: sf, cast: 0, line: false }); } F.piece(chain([[...lerp(e, wr, bare ? -0.02 : 0.9), 0.1], [...lerp(e, wr, bare ? 0.08 : 0.98), bare ? 2.7 : 2.4]]), sp.cuff || sl, { shift: sf, cast: 0 }); };
  arm(FS, back, 1, pose.fs ?? 1, palm && far ? 'open' : 'fist');
  // legs, then the robe or tunic
  if (sp.len !== 'long') for (const [i, s] of [[0, -1], [1, 1]]) { const sw = legs ? legs[i] : s * 2.6; leg(F, [cx + s * 2.2 * k, hip], [cx + s * 0.8 + sw, G - 2.7 - lift[i]], { thigh: sp.legs || C.brownD, shin: sp.legs || C.brownD, boot: sp.bare ? null : sp.boot || C.leatherD, foot: sp.bare ? skin : sp.boot || C.leatherD, cuff: sp.bare ? null : sp.cuffB || C.tan, r: [2.8, 2.1, 1.7], len: [10, 9.6], shift: s < 0 ? 1 : 0, toe: 4.8 }); }
  else for (const [i, s] of [[0, -1], [1, 1]]) { const sw = legs ? legs[i] : s * 2.4, x = cx + s * 1.4 + sw, y = G - lift[i]; F.piece(poly([[x - 2.6, y - 3.4], [x + 2, y - 3.4], [x + 4.6, y - 1.4], [x + 4.8, y], [x - 2.6, y]]), sp.boot || C.leatherD, { shift: s < 0 ? 1 : 0 }); }
  const st = legs ? (legs[1] - legs[0]) * 0.18 : 0, y1 = sp.len === 'long' ? G - 2 + B * 0.3 : sp.len === 'coat' ? G - 8.6 + B * 0.6 : G - 14 + B * 0.7, w1 = (sp.len === 'long' ? 9 : 7.4) * k + Math.abs(st) * 0.5;
  const R = robe(F, cx, hip - 3, y1, 5 * k, w1, sp.skirt || robeM, { n: 6, jag: sp.rag || 0, trim: sp.trim, sway: -st }); if (sp.hem) F.line([[cx - w1 + 0.6 - st, y1 - 2.4], [cx - st, y1 - 1.6], [cx + w1 - 0.6 - st, y1 - 2.4]], sp.hem, R);
  if (sp.open) { const w = sp.openW || 2.6, x = cx + 1.8 - st * 0.5, U = F.piece(poly([[x - w * 0.6, hip - 2], [x + w * 0.7, hip - 2], [x + w - st * 0.5, y1 - 0.6], [x - w - st * 0.5, y1 - 0.6]]), sp.open, { on: R, bev: 1.4 }); if (sp.edge) { F.line([[x - w * 0.6 - 1, hip - 2], [x - w - 1 - st * 0.5, y1 - 1]], sp.edge, R); F.line([[x + w * 0.7 + 1, hip - 2], [x + w + 1 - st * 0.5, y1 - 1]], sp.edge, R); } J.U = U; }
  // trunk
  const by = sp.belly || 0, T = F.piece(poly([[tx - 6.4 * k, sh + 4], [tx - 5 * k, sh + 1.6], [tx - 2 * k, sh - 0.4], [tx + 2.6 * k, sh - 0.4], [tx + 5.4 * k, sh + 1.4], [tx + 6.8 * k, sh + 4.6], [tx + 6.6 * k + by, sh + 8.6], [cx + 5.2 * k + by, hip - 1], [cx - 5 * k, hip - 1], [tx - 6 * k, sh + 9]], { r: 1 }), robeM, { bev: 4, shift: 1 }); J.T = T; J.R = R;
  F.fold([[tx - 4 * k, sh + 5], [tx - 2.6 * k, hip - 3]], 1, T);
  if (sp.body) sp.body(J);
  if (sp.tabard) { const q = F.piece(poly([[tx - 3.6, sh + 1], [tx + 4.6, sh + 1], [cx + 5.4 - st, G - 13 + B * 0.6], [cx + 1 - st, G - 11 + B * 0.6], [cx - 3.6 - st, G - 13 + B * 0.6]]), sp.tabard, { bev: 2.4 }); F.stamp(tx - 1, sh + 5, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }, { on: q }); }
  if (sp.apron) { const y0 = sp.apronHigh ? sh + 4 : hip - 2, a = F.piece(poly([[tx - (sp.apronHigh ? 3 : 4), y0], [tx + 5, y0], [cx + 6 + by, hip], [cx + 6 + by * 0.8 - st, y1 - 1.6], [cx - 4.4 - st, y1 - 1.6], [cx - 4.6, hip]]), sp.apron, { bev: 2.4 }); F.piece(rect(cx - 1.6 - st * 0.4, hip + 4.6, 5.6, 4), sp.apron, { on: a, line: 'outline' }); if (sp.apronHigh) { F.line([[tx - 3, y0], [tx - 2, sh]], 'wood6'); F.line([[tx + 5, y0], [tx + 3.4, sh]], 'wood6'); } }
  if (sp.belt) { F.piece(chain([[cx - 5.4 * k, hip - 1.6, 1.2], [cx, hip - 0.9, 1.25], [cx + 5.6 * k + by, hip - 1.6, 1.2]]), sp.belt, sp.belt === C.rope ? { tex: bands(3, 0.9) } : {}); if (sp.belt === C.rope) F.piece(chain([[cx + 3, hip - 0.4, 0.9], [cx + 3.4 - st, hip + 7, 1]]), C.rope, { tex: bands(3, 0) }); else { F.piece(rect(cx + 0.6, hip - 2.8, 2.8, 2.8), C.gold, { cast: 0 }); F.dot(cx + 1.6, hip - 1.4, 'outline'); } }
  if (sp.strap) { const q = F.piece(chain([[tx - 4.6 * k, sh + 2, 1.1], [tx + 0.4, sh + 8, 1.15], [cx + 5 * k, hip - 1.4, 1.1]]), sp.strap); F.dot(tx + 1, sh + 8.4, 'gold1', q); F.dot(tx + 2, sh + 9.4, 'gold2', q); }
  if (sp.pouch) { const x = cx - 6.6 * k, y = hip - 0.6; F.piece(rect(x, y, 5.2, 5.4, 1), sp.pouch, { bev: 1.6 }); F.piece(poly([[x - 0.4, y - 0.6], [x + 5.6, y - 0.6], [x + 5, y + 2], [x + 2.6, y + 3], [x, y + 2]]), sp.pouch, { cast: 0.4, shift: -1 }); F.dot(x + 2.4, y + 2.4, 'gold1'); }
  if (sp.stole) for (const d of [-2.6, 2.8]) { const q = F.piece(poly([[tx + d - 1.4, sh], [tx + d + 1.4, sh], [cx + d + 1.7 - st, y1 - 5], [cx + d - 1.7 - st, y1 - 5]]), sp.stole, { bev: 1.6 }); F.stamp(cx + d - 1 - st, y1 - 9, ['.r.', 'rrr', '.r.'], { r: 'crimson3' }, { on: q }); }
  // head
  const hx = tx + 1.2 + lean * 0.7 + L0 * 0.5 + nod[0], hy = sh - 8.4 + hu * 1.3 + nod[1], X = Math.round(hx - 6), Y = Math.round(hy - 6); Object.assign(J, { hx, hy, X, Y });
  F.piece(chain([[tx + 0.4, sh + 0.6, 2.8], [hx - 0.6, hy + 4, 2.8]]), skin, { shift: 1 }); if (sp.collar) F.piece(poly([[tx - 4.4, sh + 1.6], [tx - 2.6, sh - 1.6], [tx + 4, sh - 1.6], [tx + 5.4, sh + 1.4], [tx + 1.2, sh + 4.4]], { r: 0.8 }), sp.collar);
  if (sp.mantle && !sp.over) MANTLE(J, sway * 0.4);
  if (sp.behind) sp.behind(J);
  const hc = HAIR[sp.hair || 'dark'];
  F.piece(poly([[hx - 6, hy - 2], [hx - 4, hy - 6], [hx + 1, hy - 7], [hx + 5.4, hy - 5], [hx + 6.4, hy - 0.6], [hx + 5.4, hy + 3.4], [hx + 2, hy + 6.4], [hx - 2, hy + 6], [hx - 5, hy + 3]], { smooth: true }), DARK, { bev: 3 });
  if (sp.under) sp.under(J); else eyes(F, hx + 1.4, hy + 0.2, { eye: sp.glow?.[0] || 'gold1', glow: sp.glow?.[1] || 'ember3', shape: sp.eyes || 'far', dim: sp.dim });
  if (sp.beard) { const L = sp.beard === 'long' ? 6 : sp.beard === 'full' ? 3 : 1, b = F.piece(poly([[hx - 5.4, hy + 1.6], [hx - 3.4, hy + 3.6], [hx - 1, hy + 2.2], [hx + 2.4, hy + 2.6], [hx + 5.4, hy + 2], [hx + 6.6, hy + 4], [hx + 5.6, hy + 7 + L * 0.4], [hx + 2, hy + 8 + L], [hx - 2.4, hy + 7 + L * 0.5], [hx - 5.2, hy + 4.4]], { r: 0.6 }), hc, { bev: 2.4 }); F.fold([[hx - 2, hy + 5], [hx - 1, hy + 8 + L * 0.6]], 1, b); F.fold([[hx + 2.6, hy + 6], [hx + 2, hy + 8 + L]], 1, b); }
  if (sp.cut) CUT[sp.cut](J, hc); if (sp.hat) HAT[sp.hat](J);
  (PROP[sp.prop] || (() => {}))(J, hold); arm(NS, hold, 0, pose.ns ?? sp.side ?? 1); if (sp.pad) { const [a, b] = NS, q = F.piece(poly([[a - 5, b + 1.6], [a - 4.4, b - 3], [a - 0.6, b - 4.6], [a + 3.2, b - 2.6], [a + 3.6, b + 1.6], [a - 0.6, b + 3]], { r: 1 }), sp.pad, { bev: 2 }); F.fold([[a - 4.4, b + 0.4], [a + 3.2, b + 0.2]], 2, q); } if (sp.over) { MANTLE(J, sway * 0.4); if (sp.hat === 'hood') HAT.hood(J); } if (sp.front) sp.front(J, hold);
  return F.frame(cx, G);
}
// Round 235: what gives them shoulders. A short cape over the shoulders with a cut edge and a band along it (sp.mantle: material, sp.edge its band,
// sp.ragged; sp.over: it lies over the near arm), and a long cape down the back (sp.cape, sp.lining).
function MANTLE({ F, tx, sh, k, sp }, q = 0) {
  const y = sh + (sp.mantleY || 0), rag = sp.ragged ? 1.6 : 0, n = 7, X = (a) => tx + a * k;
  // the far half first, then the near one: they part over the chest
  const far = F.piece(poly([[X(1.6), y - 2], [X(4.6), y - 1.4], [X(7.4), y + 1], [X(9), y + 5.2], [X(8.4) - q, y + 8.4 + rag], [X(6.2) - q, y + 7.4], [X(4.2) - q, y + 8.4], [X(3.2), y + 3]], { r: 0.4 }), sp.mantle, { shift: 1, bev: 2 }); if (sp.edge) F.line([[X(9) - q, y + 7], [X(6.2) - q, y + 6], [X(4.4) - q, y + 7], [X(3.4), y + 3]], sp.edge, far);
  const bot = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [X(2.6 - 12.4 * u) - q, y + 5.2 + 5.4 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.16)) + (i % 2 ? rag : -rag * 0.5)]; });
  const id = F.piece(poly([[X(2.4), y - 2.4], [X(2.8), y + 1], ...bot, [X(-10.2) - q * 0.6, y + 4.4], [X(-8), y + 0.6], [X(-4), y - 1.8]], { r: 0.4 }), sp.mantle, { bev: 2.6 });
  F.fold([[X(-7), y + 1], [X(-6.6) - q, y + 9]], 1, id); F.fold([[X(-3.4), y - 0.6], [X(-2.6) - q, y + 9]], 1, id); F.fold([[X(-5.4), y + 0.6], [X(-5) - q, y + 8]], -1, id);
  if (sp.edge) { F.line([[X(2), y - 1.6], [X(2.4), y + 1], ...bot.map(([a, b], i) => [a + (i === n - 1 ? 1 : 0), b - 1.4])], sp.edge, id); }
  if (sp.clasp) { F.piece(ell([X(2.8), y + 0.6], 1.6, 1.5), sp.clasp, { cast: 0.4 }); F.dot(X(2.4), y, 'gold0'); }
}
function CAPE({ F, tx, sh, cx, k, sp, G }, y1, q = 0) {
  const y = Math.min(G - 3, y1 + (sp.capeY || 0)), x = cx - 9.6 * k - q, J = sp.rag || sp.ragged ? 1.8 : 0.5, id = F.piece(poly([[tx + 2, sh], [tx - 5 * k, sh + 0.6], [tx - 8.4 * k, sh + 4.4], [x - 0.4, sh + 17], [x - 2.4, y - 5], [x - 3, y], [x - 0.8, y + 1 - J], [x + 1.4, y + 1.2], [x + 3.6, y + 0.6 - J], [x + 6.4, y + 0.8], [cx + 3, y - 1]]), sp.cape, { bev: 3 });
  F.fold([[tx - 6 * k, sh + 4], [x + 1, sh + 18], [x, y - 1]], 1, id); F.fold([[tx - 4 * k, sh + 8], [x + 4, y - 8], [x + 3.4, y - 1]], 1, id);
  if (sp.lining) F.piece(poly([[x + 3.4, sh + 16], [x + 5.6, sh + 14], [x + 8, y], [x + 4, y]]), sp.lining, { on: id, cast: 0 }); if (sp.edge) F.line([[x - 2.4, y - 2], [x + 1.4, y - 1], [x + 6.6, y - 1.4]], sp.edge, id);
}
// ------------------------------------------------------- hair and hats ---
const CUT = {
  short: ({ F, hx, hy }, M) => { const id = F.piece(poly([[hx - 6.4, hy + 1.6], [hx - 7.4, hy - 3], [hx - 4.6, hy - 7.6], [hx + 0.6, hy - 9], [hx + 5.4, hy - 7], [hx + 7, hy - 3.6], [hx + 4.4, hy - 4.4], [hx + 1, hy - 3.4], [hx - 2.6, hy - 4], [hx - 4.2, hy - 1], [hx - 4.4, hy + 1.6]], { r: 0.5 }), M, { bev: 2.4 }); F.fold([[hx - 5, hy - 6], [hx - 0.4, hy - 5]], 1, id); F.fold([[hx - 2, hy - 8], [hx + 3.6, hy - 5]], 1, id); },
  shaggy: ({ F, hx, hy }, M) => { const id = F.piece(poly([[hx - 5, hy + 5], [hx - 6.6, hy + 3.4], [hx - 8.6, hy + 4.4], [hx - 7.8, hy - 0.4], [hx - 9, hy - 2.4], [hx - 6.8, hy - 6.6], [hx - 3.6, hy - 9.4], [hx - 0.4, hy - 8.4], [hx + 3.4, hy - 9.8], [hx + 5, hy - 7.2], [hx + 7.6, hy - 5.6], [hx + 6.4, hy - 2], [hx + 4.4, hy - 4], [hx + 2, hy - 1.8], [hx - 0.4, hy - 4], [hx - 3, hy - 1.4], [hx - 4.2, hy + 0.6], [hx - 3.6, hy + 3]]), M, { bev: 2.4 }); F.fold([[hx - 6, hy - 5], [hx - 5, hy + 2]], 1, id); F.fold([[hx - 2, hy - 8], [hx - 1, hy - 4]], 1, id); F.fold([[hx + 2.4, hy - 8], [hx + 3.6, hy - 4.4]], 1, id); },
  long: ({ F, hx, hy }, M) => { const id = F.piece(poly([[hx - 4.4, hy + 9], [hx - 7.6, hy + 11], [hx - 9.4, hy + 7], [hx - 8, hy - 2], [hx - 5.4, hy - 7.6], [hx + 0.6, hy - 9.4], [hx + 5.6, hy - 6.8], [hx + 6.6, hy - 2], [hx + 4, hy - 4.6], [hx, hy - 4.8], [hx - 3.4, hy - 1.6], [hx - 4.4, hy + 3]], { r: 0.8 }), M, { bev: 2.6 }); F.fold([[hx - 5, hy - 5], [hx - 6.6, hy + 2], [hx - 6.6, hy + 9]], 1, id); F.fold([[hx - 1, hy - 7.4], [hx - 4.6, hy - 2]], 1, id); },
};
const HAT = {
  tall: ({ F, hx, hy }) => { F.piece(poly([[hx - 5.6, hy - 5], [hx - 6.6, hy - 17], [hx - 1, hy - 18.4], [hx + 5, hy - 17], [hx + 5, hy - 5]]), C.ink, { bev: 3 }); F.piece(chain([[hx - 5.6, hy - 7, 1.4], [hx, hy - 6.2, 1.5], [hx + 5, hy - 7, 1.4]]), C.crimson); F.piece(rect(hx + 0.4, hy - 8.6, 3, 3.2), C.gold, { cast: 0 }); F.piece(ell([hx - 0.2, hy - 4.6], 9.4, 2), C.ink); F.piece(poly([[hx - 5.4, hy - 8], [hx - 9.4, hy - 15], [hx - 8, hy - 20], [hx - 5.6, hy - 14]], { r: 0.5 }), C.white); },
  kettle: ({ F, hx, hy }) => { F.piece(poly([[hx - 6.6, hy - 3.4], [hx - 6, hy - 8], [hx - 0.4, hy - 11], [hx + 5.4, hy - 8], [hx + 6.2, hy - 3.4]], { r: 1 }), C.iron, { bev: 3.4 }); F.line([[hx - 0.4, hy - 10.4], [hx + 0.4, hy - 4]], 'iron1'); F.piece(ell([hx - 0.2, hy - 3.4], 9.6, 2.1), C.iron); for (const d of [-6, -2, 2, 6]) F.dot(hx + d, hy - 4, 'iron0'); F.line([[hx - 5, hy - 1], [hx - 4, hy + 5], [hx, hy + 7]], 'wood5'); },
  mitre: ({ F, hx, hy }) => { F.piece(poly([[hx - 7, hy - 3.6], [hx - 7.4, hy - 11], [hx - 0.6, hy - 20], [hx + 6.6, hy - 11], [hx + 6.6, hy - 3.6]]), C.white, { bev: 4 }); F.piece(poly([[hx - 1.6, hy - 4], [hx - 1.6, hy - 17], [hx - 0.4, hy - 18.6], [hx + 1.2, hy - 17], [hx + 1.2, hy - 4]]), C.gold); F.piece(chain([[hx - 7, hy - 4.4, 1.5], [hx, hy - 3.6, 1.6], [hx + 6.6, hy - 4.6, 1.5]]), C.gold); F.dot(hx - 0.4, hy - 5, 'crimson1'); for (const d of [-4.6, 3.4]) F.stamp(hx + d - 1, hy - 10, ['.g.', 'ggg', '.g.'], { g: 'gold2' }); },
  nun: ({ F, hx, hy, tx, sh, sp }) => { const V = F.piece(poly([[hx - 5, hy - 7.4], [hx, hy - 9.4], [hx + 5.4, hy - 7.6], [hx + 6.4, hy - 4.8], [hx + 1, hy - 5.6], [hx - 3.4, hy - 3.4], [hx - 5.4, hy + 2], [hx - 5, hy + 9], [hx - 4, hy + 15], [hx - 9.6, hy + 17], [hx - 11, hy + 9], [hx - 9, hy - 1]], { r: 1 }), sp.veil || C.slateD, { bev: 3 }); F.fold([[hx - 5, hy - 5], [hx - 7.4, hy + 3], [hx - 7.4, hy + 13]], 1, V); F.fold([[hx - 8, hy], [hx - 9, hy + 13]], 1, V); F.line([[hx - 4.6, hy + 1], [hx - 4.4, hy - 3], [hx + 1, hy - 5.6], [hx + 5.8, hy - 4.6]], 'cloth0', V); F.line([[hx - 9.4, hy + 14.4], [hx - 4.8, hy + 13]], sp.edge || 'slate1', V); },
  scarf: ({ F, hx, hy, sp }) => { const V = F.piece(poly([[hx - 5.4, hy + 5], [hx - 7.6, hy + 1], [hx - 7.4, hy - 4], [hx - 3.4, hy - 8.8], [hx + 2.4, hy - 9], [hx + 6.6, hy - 5], [hx + 5.4, hy - 3.6], [hx + 1, hy - 4.6], [hx - 3, hy - 2.4], [hx - 4.4, hy + 3]], { r: 0.8 }), sp.veil, { bev: 2.8 }); F.fold([[hx - 1, hy - 8], [hx - 5, hy - 2]], 1, V); F.piece(poly([[hx - 5.4, hy + 4], [hx - 10, hy + 3.4], [hx - 11, hy + 7], [hx - 7, hy + 7]]), sp.veil); F.piece(ell([hx - 5.4, hy + 4.4], 1.6), sp.veil); for (const [a, b] of [[-3, -6], [1, -7], [-6, -1]]) F.dot(hx + a, hy + b, 'cloth0', V); },
  hood: ({ F, hx, hy, sp }) => { const V = F.piece(cut(poly([[hx - 10, hy - 5], [hx - 6.4, hy - 7.6], [hx - 1.6, hy - 10], [hx + 3.2, hy - 9.4], [hx + 7.2, hy - 5.4], [hx + 8, hy + 1], [hx + 6.4, hy + 7.4], [hx, hy + 9.4], [hx - 6, hy + 8], [hx - 8.4, hy + 2], [hx - 7.8, hy - 3]], { r: 1 }), ell([hx + 1.6, hy + 0.8], 5.2, 6.6)), sp.veil, { bev: 2.6 }); F.fold([[hx - 4, hy - 7], [hx - 6.4, hy], [hx - 5, hy + 6]], 1, V); F.piece(cut(ell([hx + 1.6, hy + 0.8], 6.5, 7.9), ell([hx + 1.7, hy + 0.9], 4.9, 6.2)), sp.rim || sp.veil, { cast: 0.5, bev: 1, shift: sp.rim ? 0 : -1 }); F.fold([[hx + 0.4, hy - 8.8], [hx - 3.4, hy - 5.4]], 1, V); if (sp.stitch) for (const [x, y] of [[-3.8, -2], [-4.4, 1.6], [-3.6, 5], [-0.6, -5.8]]) F.dot(hx + x, hy + y, sp.stitch, 'any'); },
};
// ------------------------------------------------- what they hold, where ---
export const HOLD = {
  mugup: ({ tx, sh, sp }) => [tx + 8.6 - sp.up * 1.4, sh + 7.4 - sp.up * 10.4],
  candle: ({ tx, sh }) => [tx + 8.6, sh + 5.4],
  can: ({ tx, hip }) => [tx + 8.4, hip - 1.4], needle: ({ tx, sh }) => [tx + 8.4, sh + 6], hammer: ({ cx, hip, swing }) => [cx - 7.6 + swing, hip + 1.4], bell: ({ tx, sh }) => [tx + 11, sh - 1], spear: ({ tx, sh }) => [tx + 9.4, sh + 7], wick: ({ tx, sh }) => [tx + 9.4, sh + 7], whip: ({ tx, hip, swing }) => [tx + 7.4 + swing * 2, hip - 1], mug: ({ tx, sh }) => [tx + 8.6, sh + 7.4],
  rosary: ({ tx, sh }) => [tx + 5.4, sh + 7.4], plush: ({ tx, sh }) => [tx + 7.4, sh + 9], bowl: ({ tx, sh }) => [tx + 8.6, sh + 10.4], book: ({ tx, sh }) => [tx + 6.4, sh + 9],
};
export const PROP = {
  // Tack's needle, and the red thread that hangs from it to the cloth over the arm
  needle: ({ F, t }, h) => { F.piece(chain([[h[0] - 1, h[1] + 1, 0.6], [h[0] + 1, h[1] + 8 + t, 0.6], [h[0] - 3, h[1] + 13 + t, 0.6], [h[0] - 9, h[1] + 9, 0.6]]), C.crimson, { cast: 0 }); F.piece(chain([[h[0] - 2, h[1] + 2, 0.7], [h[0] + 9, h[1] - 9, 0.5]]), C.steel, { cast: 0 }); },
  // the watering can; pose.a tips it, and from half way on it pours
  can: ({ F, G, t, pose }, h) => { const a = (pose.a || 0) * 0.62, u = (x, y) => [h[0] + x * cos(a) - y * sin(a), h[1] + x * sin(a) + y * cos(a)]; F.piece(chain([[...u(5, 9), 0.9], [...u(11, 4.4), 0.8], [...u(13, 2.4), 1.7]]), C.ironD); F.piece(poly([u(-4.6, 4), u(4.6, 4), u(5.6, 13), u(-5.6, 13)], { r: 0.8 }), C.iron, { bev: 2.4 }); F.line([u(-4.8, 6), u(4.8, 6)], 'iron2'); F.piece(chain([[...u(-4, 4), 0.7], [...u(-3, -0.4), 0.7], [...u(3, -0.4), 0.7], [...u(4, 4), 0.7]]), C.ironD, { cast: 0 });
    if ((pose.a || 0) > 0.6) { const [x, y] = u(14.4, 3); for (let k = 0; k < 9; k++) { const q = ((k * 3 + (t || 0) * 2) % 18) / 18, yy = y + q * (G - y); F.dot(x + q * 3 + (k % 3) - 1, yy, k % 3 ? 'sea2' : 'sea0'); } } },
  mugup: (J, h) => PROP.mug(J, h),
  // a candle in its dish, for those who walk about indoors at night (inside.mjs)
  candle: ({ F }, h) => { F.piece(ell([h[0] + 1.6, h[1] + 0.4], 3, 1.2), C.ironD); F.piece(rect(h[0] + 0.8, h[1] - 5.4, 2, 5.4), C.wax || C.white); F.dot(h[0] + 1.4, h[1] - 7, 'gold0'); F.dot(h[0] + 1.4, h[1] - 8, 'gold0'); F.dot(h[0] + 1.4, h[1] - 9, 'ember1'); },
  hammer: ({ F }, h) => { F.piece(chain([[h[0] + 0.4, h[1] - 3, 1.1], [h[0] - 1.6, h[1] + 9, 1.1]]), C.wood); F.piece(poly([[h[0] - 6, h[1] + 7.4], [h[0] + 2.6, h[1] + 8.8], [h[0] + 1.8, h[1] + 13], [h[0] - 6.8, h[1] + 11.6]]), C.iron); },
  bell: ({ F, t }, h) => { const a = t % 2 ? 0.3 : -0.2, u = (x, y) => [h[0] + x * cos(a) - y * sin(a), h[1] + x * sin(a) + y * cos(a)]; F.piece(chain([[...u(0, 1), 1.1], [...u(0, -4), 1.1]]), C.wood); F.piece(ell(u(0, -14.6), 1.4), C.ironD); F.piece(poly([u(-1.8, -4), u(1.8, -4), u(3, -9), u(4.8, -13), u(-4.8, -13), u(-3, -9)]), C.gold, { bev: 2.4 }); },
  // the lamplighter's pole: a hooked wick at the end of it, always burning
  wick: ({ F, G }, h) => { F.piece(chain([[h[0], G - 1, 1.05], [h[0], G - 56, 0.9]]), C.woodD || C.wood, { tex: bands(9, 0.9) }); F.piece(chain([[h[0], G - 55, 1.1], [h[0] + 2, G - 59, 1], [h[0] + 5, G - 59, 0.9]]), C.goldD); F.piece(poly([[h[0] + 3, G - 60], [h[0] + 4, G - 64], [h[0] + 5.4, G - 68], [h[0] + 7, G - 63], [h[0] + 7, G - 60]]), C.gold); },
  spear: ({ F, G }, h) => { F.piece(chain([[h[0], G - 1, 1.05], [h[0], G - 54, 1]]), C.wood, { tex: bands(9, 0.9) }); F.piece(poly([[h[0] - 2.4, G - 54], [h[0] - 2.8, G - 58], [h[0], G - 66], [h[0] + 2.8, G - 58], [h[0] + 2.4, G - 54]]), C.steel); F.line([[h[0], G - 63], [h[0], G - 55]], 'iron4'); F.piece(poly([[h[0] + 0.6, G - 53], [h[0] + 9, G - 51], [h[0] + 6.4, G - 48], [h[0] + 9, G - 45], [h[0] + 0.6, G - 44]]), C.crimson); },
  whip: ({ F, t }, h) => { for (const d of [-2, 0, 2]) { F.piece(chain([[h[0] + 1, h[1] + 3, 0.5], [h[0] + 2 + d, h[1] + 7, 0.5], [h[0] + 2.4 + d * 1.6 + t, h[1] + 12, 0.7]]), C.leather, { cast: 0 }); F.dot(h[0] + 2.4 + d * 1.6 + t, h[1] + 12, 'blood1', 'any'); } F.piece(chain([[h[0], h[1] - 2, 1], [h[0] + 1, h[1] + 3, 1]]), C.leatherD); },
  mug: ({ F }, h) => { F.piece(ring([h[0] + 6.6, h[1] - 1], 2.4, 2.6, 1.2), C.ironD); F.piece(rect(h[0] - 0.4, h[1] - 4.6, 6.2, 7.6, 0.6), C.wood, { tex: (x) => (Math.floor(x) % 3 === 0 ? 1 : 0) }); F.line([[h[0], h[1] - 2], [h[0] + 5, h[1] - 2]], 'iron2'); F.piece(join(ell([h[0] + 1, h[1] - 5], 2), ell([h[0] + 3.6, h[1] - 5.6], 2.2)), C.white); },
  plush: ({ F }, h) => { const x = h[0] + 2, y = h[1] - 5; F.piece(poly([[x - 3, y + 2], [x + 3, y + 2], [x + 4.6, y + 9], [x - 4.6, y + 9]]), C.crimson); F.piece(ell([x, y], 4.2, 4), C.crimson); F.piece(ell([x + 0.8, y + 0.4], 2.4, 2.6), C.inkD, { flat: true, cast: 0 }); F.dot(x, y, 'flame0'); F.dot(x + 2, y, 'flame0'); F.piece(ring([x - 0.4, y - 5.6], 3.4, 1.7, 1), C.gold); },
  bowl: ({ F }, h) => { F.piece(poly([[h[0] - 1.6, h[1] - 2.6], [h[0] + 7, h[1] - 2.6], [h[0] + 5.2, h[1] + 1.8], [h[0] + 0.4, h[1] + 1.8]], { r: 0.5 }), C.wood); F.piece(ell([h[0] + 2.7, h[1] - 2.8], 4.4, 1.2), C.woodD); F.dot(h[0] + 2, h[1] - 3, 'gold1'); F.dot(h[0] + 4, h[1] - 3, 'gold2'); },
  book: ({ F, sp }, h) => { const x = h[0] - 1, y = h[1] - 6; F.piece(rect(x, y, 7.4, 9, 0.4), sp.bookM || C.crimson); F.piece(rect(x + 6, y + 0.8, 1.6, 7.4), C.cream, { cast: 0 }); F.stamp(x + 1.4, y + 2, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }); },
};
export const beads = ({ F }, h) => { for (let k = 0; k < 6; k++) F.dot(h[0] + 0.4 + (k % 2) * 0.8, h[1] + 2.4 + k * 1.4, k % 2 ? 'wood2' : 'bone1'); F.stamp(h[0] - 0.6, h[1] + 10.4, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }); };
const wimple = ({ F, hx, hy }) => { F.piece(poly([[hx - 6.8, hy + 3], [hx - 7, hy - 3], [hx - 3.6, hy - 7.8], [hx + 2, hy - 8.4], [hx + 6.6, hy - 5], [hx + 7, hy + 2], [hx + 5.6, hy + 7.6], [hx + 7.4, hy + 11], [hx, hy + 13], [hx - 7.4, hy + 11], [hx - 5.6, hy + 7]], { r: 1 }), C.white, { bev: 2.4 }); };
const buttons = ({ F, tx, sh, T }, c = 'gold1') => { for (let i = 0; i < 4; i++) F.dot(tx + 2.6, sh + 4 + i * 2.6, c, T); F.line([[tx + 1.2, sh + 1], [tx + 1, sh + 13]], 'outline', T); };

// ------------------------------------------------------------ the cast ---
export const CAST = {
  // Sister Odile: slate habit, white wimple, praying with a rosary.
  odile: { cape: C.slateD, mantle: C.slateD, over: false, edge: 'slate1', pouch: C.leather, sleeveW: 1, glow: ['holy0', 'holy3'], eyes: 'far', robe: C.slate, len: 'long', head: 'woman', skin: 'pale', noEar: true, hat: 'nun', behind: wimple, prop: 'rosary', both: true, front: beads, belt: C.leather, hem: 'slate1', iris: 'holy6', body: ({ F, tx, sh }) => F.piece(poly([[tx - 5.6, sh + 1], [tx + 6, sh + 1], [tx + 4.6, sh + 7], [tx + 0.4, sh + 9], [tx - 4, sh + 7]], { r: 0.8 }), C.white) },
  // Hollis the smith: broad, bald, bearded, scarred leather apron, hammer.
  hollis: { pad: C.leatherD, wraps: C.leatherD, gloves: C.leather, rim: C.tan, strap: C.leatherD, pouch: C.leather, stitch: 'sand2', hat: 'hood', veil: C.leatherD, glow: ['ember0', 'ember2'], eyes: 'bar', robe: C.linenD, sleeve: C.linenD, rolled: true, legs: C.slateD, wide: 1.28, belly: 1.6, apron: C.leather, apronHigh: true, head: 'heavy', hair: 'ginger', prop: 'hammer', skin: 'red', brow: 'ember6', side: -1, front: ({ F, tx, sh }) => { for (const [a, b] of [[1, 9], [3, 13], [-1, 15]]) F.dot(tx + a, sh + b, 'ink2'); } },
  // Brother Pell: brown habit, tonsure, rope belt, a tray's worth of relics on strings.
  pell: { mantle: C.brownD, over: true, edge: 'sand3', ragged: true, strap: C.rope, pouch: C.tan, open: C.linenD, stitch: 'sand2', hat: 'hood', veil: C.brownD, glow: ['gold0', 'gold3'], eyes: 'odd', robe: C.brown, len: 'long', head: 'heavy', hair: 'grey', prop: 'book', bookM: C.pine, belt: C.rope, belly: 2, wide: 1.1, collar: C.brownD, body: ({ F, tx, sh }) => { F.line([[tx - 4, sh + 2], [tx, sh + 9], [tx + 5, sh + 2]], 'sand2'); F.stamp(tx - 1, sh + 8, ['bb', 'kb', 'bb'], { b: 'bone0', k: 'ink1' }, { line: true }); F.dot(tx - 3, sh + 5, 'gold1'); F.dot(tx + 3, sh + 6, 'flame1'); } },
  // The Bookie: crimson waistcoat over a pale shirt, apron, mug.
  barkeep: { wraps: C.crimsonD, pouch: C.leather, cuff: C.crimsonD, pad: C.crimson, glow: ['ember1', 'ember3'], eyes: 'moons', robe: C.crimson, sleeve: C.white, legs: C.slateD, apron: C.white, head: 'heavy', cut: 'short', hair: 'brown', prop: 'mug', belly: 1.4, wide: 1.1, body: buttons, collar: C.white },
  // The town crier: crimson coat, tall black hat, handbell.
  crier: { cape: C.crimsonD, lining: C.gold, mantle: C.crimson, over: true, edge: 'gold1', clasp: C.gold, gloves: C.white, open: C.white, openW: 2, glow: ['gold0', 'ember2'], eyes: 'slash', robe: C.crimson, len: 'coat', legs: C.whiteD, boot: C.inkD, cuffB: C.gold, head: 'man', cut: 'short', hair: 'ginger', hat: 'tall', prop: 'bell', belt: C.leatherD, hem: 'gold1', cuff: C.gold, collar: C.white, body: buttons, brow: 'ember6', side: 1 },
  peasant: { strap: C.rope, pouch: C.leather, wraps: C.linen, mantle: C.mossD, ragged: true, over: true, edge: 'moss3', glow: ['gold1', 'ember3'], eyes: 'far', robe: C.sack, legs: C.slateD, head: 'man', cut: 'shaggy', hair: 'brown', belt: C.leather, hunch: 0.7, rag: 1.6, body: ({ F, tx, sh }) => F.stamp(tx - 4, sh + 8, ['.b.b', 'pppp', 'pppp', '.b.b'], { b: 'sand1', p: 'brick3' }), collar: C.linenD },
  peasant2: { mantle: C.brick, over: true, edge: 'cloth1', clasp: C.goldD, edge2: 1, glow: ['rose1', 'rose3'], eyes: 'far', robe: C.violet, len: 'long', head: 'woman', hat: 'scarf', veil: C.brick, apron: C.white, cut: null, hair: 'brown', noEar: true, body: ({ F, tx, sh, T }) => { for (let i = 0; i < 3; i++) F.line([[tx - 0.4, sh + 3 + i * 3], [tx + 3, sh + 5 + i * 3]], 'cloth1', T); } },
  guard: { cape: C.crimsonD, pad: C.steel, gloves: C.ironD, edge: 'gold2', glow: ['ember0', 'ember2'], eyes: 'bar', robe: C.iron, sleeve: C.iron, legs: C.crimsonD, boot: C.ironD, cuffB: C.steel, tabard: C.crimson, head: 'man', hat: 'kettle', beard: 'short', hair: 'brown', prop: 'spear', belt: C.leather, wide: 1.12, cuff: C.leather, noEar: true, body: ({ F, tx, sh, cx, hip, T, R }) => { for (let y = 0; y < 7; y++) for (let x = -3; x < 4; x++) F.dot(tx + x * 2 + (y % 2), sh + 2 + y * 2, 'iron5', T); }, front: ({ F, tx, sh }) => { F.piece(ell([tx - 6, sh + 1.6], 4, 3.2), C.steel); F.dot(tx - 7, sh + 1, 'white'); } },
  // Round 204: the lamplighter: a long coat gone stiff with tallow, a tall hat, candle stubs on his belt.
  lamplighter: { cape: C.inkD, mantle: C.slateD, over: true, edge: 'slate1', ragged: true, gloves: C.leatherD, open: C.linenD, glow: ['gold0', 'ember2'], eyes: 'halves', robe: C.slate, len: 'coat', legs: C.linenD, head: 'old', cut: 'short', hair: 'grey', hat: 'tall', prop: 'wick', belt: C.leatherD, hem: 'slate3', cuff: C.leather, collar: C.linenD, hunch: 1.4, front: ({ F, tx, sh }) => { for (const [a, b] of [[-4, 14], [-1, 15], [2, 15]]) { F.dot(tx + a, sh + b, 'bone0'); F.dot(tx + a, sh + b + 1, 'bone1'); F.dot(tx + a, sh + b + 2, 'bone2'); } } },
  penitent: { rim: C.leather, stitch: 'sand4', wraps: C.linen, mantle: C.brownD, ragged: true, glow: ['blood0', 'blood2'], eyes: 'weep', robe: C.skin, sleeve: C.skin, skirt: C.brown, rag: 3, bare: true, legs: C.skin, head: 'old', skin: 'pale', hat: 'hood', veil: C.brown, noEar: true, prop: 'whip', hunch: 1.2, belt: C.rope, body: ({ F, tx, sh, T }) => { for (const [a, b] of [[-5, 4], [-4, 8], [-5, 11], [2, 6]]) { F.line([[tx + a, sh + b], [tx + a + 3, sh + b + 1.4]], 'blood2', T); F.dot(tx + a + 1, sh + b + 2, 'blood3', T); } for (const y of [5, 8, 11]) F.fold([[tx + 0, sh + y], [tx + 4, sh + y + 0.6]], 1, T); } },
  priest: { cape: C.violetD, mantle: C.violetD, edge: 'gold1', rim: C.gold, over: true, clasp: C.gold, hat: 'hood', veil: C.violetD, glow: ['violet0', 'violet2'], eyes: 'cross', robe: C.violet, len: 'long', head: 'heavy', hair: 'dark', stole: C.gold, prop: 'rosary', both: true, front: beads, belly: 1.6, collar: C.white, hem: 'gold2' },
  // The Enchanter: deep teal, a hood, a gold stole, a book of recipes.
  enchanter: { cape: C.tealD, lining: C.violet, mantle: C.tealD, over: true, edge: 'gold1', rim: C.goldD, clasp: C.violet, pouch: C.leather, glow: ['violet0', 'violet2'], eyes: 'spiral', robe: C.teal, len: 'long', head: 'old', hat: 'hood', veil: C.tealD, noEar: true, stole: C.gold, prop: 'book', bookM: C.violetD, skin: 'pale', belt: C.leatherD, hem: 'gold1', hair: 'white', iris: 'violet2', front: ({ F, tx, sh }, h) => { for (const [a, b, c] of [[9, -5, 'violet0'], [6, -8, 'violet1'], [11, 1, 'violet1']]) F.dot(h[0] + a, h[1] + b, c); } },
  plushseller: { mantle: C.cream, over: true, edge: 'rose2', pouch: C.crimson, wraps: C.cream, strap: C.leather, glow: ['rose0', 'rose2'], eyes: 'moons', robe: C.rose, len: 'long', head: 'woman', cut: 'long', hair: 'ginger', apron: C.cream, prop: 'plush', collar: C.white, noEar: true },
  vane: { cape: C.whiteD, lining: C.crimson, mantle: C.crimson, over: true, edge: 'gold1', clasp: C.gold, glow: ['holy0', 'holy2'], eyes: 'slits', robe: C.white, len: 'long', head: 'old', skin: 'old', hat: 'mitre', stole: C.gold, prop: 'rosary', both: true, front: beads, hem: 'gold1', brow: 'cloth3', collar: C.cream },
  // Round 217: Tack, the Seamstress's apprentice: a patched smock grown out of, a tape round the neck, pins down one sleeve, a cap of red felt stuck
  // full of them, needle and thread always in hand.
  // Round 239: the Gardener, come up through the roots of the white tree: a red robe gone green at the hem, moss for a mantle, hands
  // of bark, and nothing under the hood but bark with one white blossom growing out of it.
  gardener: { mantle: C.mossD, over: true, ragged: true, edge: 'moss2', stitch: 'sand3', gloves: C.brown, wraps: C.brownD, robe: C.goreD, len: 'long', rag: 2.2, head: 'man', hat: 'hood', veil: C.goreD, rim: C.gore, noEar: true, prop: 'can', belt: C.rope, pouch: C.leather, strap: C.rope, hunch: 1.1, hem: 'moss4', boot: C.brownD,
    under: ({ F, hx, hy }) => { for (const [a, b, c, d, w, M] of [[-2.4, 5.4, -1.6, -5, 1.1, C.brownD], [0.8, 6, 1.4, -5.6, 1.3, C.brown], [3.8, 5, 3.4, -3.6, 1, C.brownD]]) F.piece(chain([[hx + a, hy + b, w], [hx + (a + c) / 2 + 0.6, hy + (b + d) / 2, w * 0.9], [hx + c, hy + d, w * 0.6]]), M, { cast: 0 }); },
    front: ({ F, hx, hy, tx, sh }) => { const B = (x, y) => { F.stamp(Math.round(x) - 1, Math.round(y) - 1, ['.a.', 'aga', '.b.'], { a: 'bone0', b: 'bone2', g: 'gold2' }); }; B(tx - 7, sh + 1); B(tx - 3, sh + 4.6); B(tx - 9, sh + 5); for (const [a, b, n] of [[-7, -5, 3], [-5, -7, 4], [-2, -9, 3], [-8, -2, 2]]) for (let k = 0; k < n; k++) F.dot(hx + a + k, hy + b, k % 2 ? 'moss2' : 'moss3'); } },
  tack: { rim: C.crimsonD, pouch: C.leather, wraps: C.crimsonD, glow: ['violet0', 'violet2'], eyes: 'seam', robe: C.linenD, len: 'coat', legs: C.slateD, head: 'man', hat: 'hood', veil: C.crimson, noEar: true, prop: 'needle', belt: C.leatherD, hunch: 0.5, collar: C.linen || C.cream, hem: 'crimson3', cuff: C.leather,
    body: ({ F, tx, sh, cx, hip, T }) => { F.stamp(tx - 5, sh + 9, ['.b.b.', 'pppp.', 'ppppb', 'pppp.', '.b.b.'], { b: 'bone1', p: 'slate3' }); F.piece(chain([[tx - 5, sh + 1.4, 1], [tx - 2.6, sh + 7, 1], [tx - 3, hip + 5, 1]]), C.gold, { cast: 0 }); F.piece(chain([[tx + 4.6, sh + 1.4, 1], [tx + 4, sh + 6, 1], [tx + 3.4, hip + 1, 1]]), C.gold, { cast: 0 }); for (let i = 0; i < 5; i++) { F.dot(tx - 3, sh + 6 + i * 3, 'outline'); F.dot(tx + 4, sh + 4 + i * 3, 'outline'); } void T; void cx; },
    front: ({ F, tx, sh, hx, hy }) => { for (const [a, b, c] of [[-4.6, 4, 'bone0'], [-5.4, 6.4, 'gold0'], [-4.2, 8.6, 'bone0']]) { F.dot(tx + a, sh + b, c); F.dot(tx + a - 1, sh + b + 1, 'iron3'); } for (const [a, b, c] of [[-6, -9, 'bone0'], [-2, -12, 'gold0'], [2.4, -11.4, 'bone0']]) { F.line([[hx + a, hy + b], [hx + a * 0.7, hy + b + 4]], 'iron1'); F.dot(hx + a, hy + b - 1, c); } } },
  beggar: { cape: C.brownD, mantle: C.slateD, over: true, ragged: true, wraps: C.linenD, strap: C.rope, glow: ['cloth1', 'stone4'], eyes: 'halves', robe: C.brownD, len: 'coat', rag: 4, bare: true, legs: C.brownD, head: 'old', skin: 'old', cut: 'shaggy', hair: 'grey', beard: 'long', prop: 'bowl', hunch: 2, blind: true, brow: 'iron3', behind: ({ F, hx, hy }) => { F.piece(ring([hx - 1, hy - 11.6], 6.4, 2.6, 1.6), C.goldD); F.stamp(hx + 2, hy - 13, ['##', '.#'], {}); }, body: ({ F, tx, sh }) => F.stamp(tx - 4, sh + 7, ['pppp', 'pppp', 'pppp'], { p: 'slate3' }) },
};
const idle = (id) => [0, 1].map((i) => person(CAST[id], { bob: i, t: i }));
// An 8-frame walk: the planted foot slides back, the other swings forward lifted. Frame 2 (legs passing) doubles as
// the standing pose.
export function walk(id) { const sp = typeof id === 'string' ? CAST[id] : id;
  const lg = (p) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return [4 - 16 * p, 0]; const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); return [-4 + 8 * e, 3 * Math.sin(Math.PI * u)]; };
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8, b = lg(t + 0.5), f = lg(t); return person(sp, { legs: [b[0], f[0]], lift: [b[1], f[1]], swing: -Math.cos(t * 2 * Math.PI) * 0.9, bob: i % 4 < 2 ? 1 : -1, t: 0 }); });
}

// ---------------------------------------------------------- children ---
// Two children playing Saint and Bellwright.
// A run, t from 0 to 4, in as many frames as asked for (round 225: eight).
export function child(t, v) {
  const F = new Fig(44, 50).soft(), g = 44, cx = 20, B = -Math.abs(Math.sin(t * Math.PI / 2)) * 1.4, st = -Math.cos(t * Math.PI / 2), robeM = v ? C.moss : C.crimson;
  F.piece(chain([[cx + 3.4, g - 15 + B, 1.9], [cx + 5 + st, g - 10 + B, 1.7]]), robeM, { shift: 1 });
  for (const s of [-1, 1]) leg(F, [cx + s * 1.4, g - 9 + B], [cx + s * 1 + s * st * 2.4 + s * 0.8, g - 2.6], { thigh: C.brownD, shin: C.brownD, boot: C.leatherD, foot: C.leatherD, r: [2, 1.7, 1.5], len: [4, 4], shift: s < 0 ? 1 : 0, toe: 3.6 });
  robe(F, cx, g - 13 + B, g - 5.6 + B * 0.6, 3.2, 5.4, robeM, { n: 4, sway: -st * 0.6 }); F.piece(poly([[cx - 4.2, g - 16 + B], [cx - 2, g - 18 + B], [cx + 3, g - 18 + B], [cx + 4.4, g - 16 + B], [cx + 3.4, g - 10 + B], [cx - 3.2, g - 10 + B]], { r: 0.6 }), robeM); F.piece(chain([[cx - 3.4, g - 11 + B, 0.9], [cx + 3.6, g - 11 + B, 0.9]]), C.rope);
  const h = v ? [cx - 6.4, g - 19 + B] : [cx - 5 - st, g - 9.6 + B];
  const hx = cx + 0.8, hy = g - 23 + B; F.piece(ell([hx, hy], 5, 4.8), DARK, { bev: 3 }); eyes(F, hx + 1.2, hy + 0.6, { eye: v ? 'flame0' : 'gold0', glow: v ? 'flame3' : 'ember2', shape: 'far' });
  const hm = v ? C.ink : C.leather, id = F.piece(poly([[hx - 5.4, hy + 2], [hx - 6.4, hy - 2.4], [hx - 3.6, hy - 6.6], [hx + 1, hy - 7.6], [hx + 5.4, hy - 5], [hx + 5.6, hy - 1.6], [hx + 3, hy - 3], [hx, hy - 1.8], [hx - 2.4, hy - 3], [hx - 3.8, hy + 0.6]], { r: 0.4 }), hm, { bev: 2 }); F.fold([[hx - 3, hy - 5], [hx + 2, hy - 4]], 1, id);
  if (!v) { F.line([[hx - 5, hy + 7], [hx - 5, hy - 9]], 'wood3'); F.piece(ring([hx - 0.6, hy - 9.8], 5, 2.2, 1.4), C.gold); }
  else F.piece(poly([[h[0] - 1.4, h[1] + 1], [h[0] + 1.4, h[1] + 1], [h[0] + 3.4, h[1] + 6.4], [h[0] - 3.4, h[1] + 6.4]]), C.gold);
  F.piece(chain([[cx - 3, g - 15 + B, 1.9], [...h, 1.6]]), robeM); F.piece(ell(h, 1.6), C.skin);
  return F.frame(cx, g);
}

// -------------------------------------------------------------- crows ---
// Frames 0-1 perched (1 pecks), 2-3 in flight (wings up, wings down).
const CK = { a: 'ink5', b: 'ink4', c: 'ink3', d: 'ink2', y: 'gold1', Y: 'gold3', e: 'bone0' };
function crow(i) {
  const F = new Fig(26, 22).soft(), A = [
    ['........bbb..', '.......baeb..', '.......bbbbyy', '......bbbb.Y.', '...bbbbbbb...', '..babcbbbb...', '.baabccbbb...', '.babccccb....', 'bbbccccb.....', 'bb..dcd......', 'b...Y.Y......', '....YYYY.....'],
    ['.............', '....bbb......', '..bbabbb.....', '.babcbbbb....', '.bbccccbbb...', 'bbccccccbbb..', 'bb.cccccbaeb.', 'b...dcd..bbyy', '....Y.Y...by.', '....YYYY..Y..'],
    ['...bb.......', '..babb......', '..abbbb.....', '...abbbb....', '....abbbb...', '....cbbbbbb.', '.bbccbbbbaeb', 'bbbcccbbbbbyy', '.bb.cccccc.Y', '......cc....'],
    ['............', '.........bb.', '.bbbccbbbaeb', 'bbbcccbbbbbyy', '.bb.ccccbb.Y', '...bbbcccc..', '..babbbc....', '..abbbb.....', '...bbb......', '....b.......'],
  ][i];
  F.stamp(6, i < 2 ? 18 - A.length : 5, A, CK, { line: true }); return F.frame(i < 2 ? 12 : 13, i < 2 ? 18 : 15);
}

const own = (h) => Object.keys(SKINS).filter((k) => !SKINS[k].hero || SKINS[k].hero === h);
export default {
  town: { odile: () => idle('odile'), hollis: () => idle('hollis'), pell: () => idle('pell'), barkeep: () => idle('barkeep'), crier: () => idle('crier') },
  town2: {
    peasant_walk: () => walk('peasant'), peasant2_walk: () => walk('peasant2'), guard_walk: () => walk('guard'), penitent_walk: () => walk('penitent'), lamplighter_walk: () => walk('lamplighter'), priest_walk: () => walk('priest'),
    plushseller: () => idle('plushseller'), enchanter: () => idle('enchanter'), vane: () => idle('vane'), beggar: () => idle('beggar'), tack: () => idle('tack'), gardener: () => idle('gardener'),
    kid: () => [0, 1, 2, 3, 4, 5, 6, 7].map((t) => child(t / 2, 0)), kid2: () => [0, 1, 2, 3, 4, 5, 6, 7].map((t) => child(t / 2, 1)),
    crow: () => [0, 1, 2, 3].map(crow),
  },
  // The busts: the Saint's for each of his sets, and all three heroes' for each premium skin (bustAnim in index.html).
  ui: { portrait: () => [bust(null, null)], portrait_m: () => [bust(null, 'mendicant')], portrait_a: () => [bust(null, 'anchoress')], portrait_b: () => [bust(null, 'smith')], portrait_l: () => [bust(null, 'sling')], ...Object.fromEntries(own('saint').map((k) => [`portrait_${k}`, () => [bust(k, null)]])),
    ...Object.fromEntries(Object.keys(PREMIUM).flatMap((k) => [[`portrait_m_${k}`, () => [bust(k, 'mendicant')]], [`portrait_a_${k}`, () => [bust(k, 'anchoress')]], [`portrait_b_${k}`, () => [bust(k, 'smith')]], [`portrait_l_${k}`, () => [bust(k, 'sling')]]])) },
};
