// The Ossuarist's body (round 252). A keeper of the Choir's charnel vaults: tall and thin, bent under a gilded casket shaped like a
// small house, in a long split coat of cold sea-grey with a short shoulder cape and a deep pointed hood. Finger-bones hang over the
// hood's opening; behind them one amber light in the shape of a finger-bone. A braided sling in the front hand.
// Poses use the numbers of saintModel (bob, legs, lift, bend, cape, lean, nod, fh, bh, blink, ph), so the helpers in base.mjs work.
// Its own: sl [x, y] where the sling's pouch is, from the hand (null: it hangs); arc [from, to] the blur of a sling whirled over the
// head, load (0: the pouch is empty and the cords fly), lid how far the casket stands open (0 to 1), pane a sheet of stained glass
// held over the head, dust thrown from the near hand, hunch how bent the back is.
import { TABLE_SLING } from './tablesets.mjs';
import { Fig, chain, ell, poly, rect, ring, mat, glow, bands, pleats, C, leg, hand as handP, cape as capeP, joint, sin, cos, PI, lerp, hyp } from './kit.mjs';
import { IDX } from '../ink.mjs';
import { HM, SKINS, OX, OY, trimC } from './hero.mjs';
import { mood } from './mood.mjs';

const M = (n) => { const m = typeof n === 'string' ? HM[n] : n; if (!m) throw new Error(`sling: no material ${n}`); return m; };
const GILT = mat('gold', 1, 3, 4, 6, 7, { shiny: 1 }), DARK = mat('ink', 1, 1, 0, 0, 0), NONE = mat('ink', 0, 0, 0, 0, 0), LEAD = mat('iron', 2, 3, 5, 6, 7), AMBER = glow('gold', 0, 1, 3);
// The light in the hood, small (in play) and large (on the bust).
export const KNUCKLE = [['.a.a.', '..aa.', '..b..', '.bb..', '.c.c.'], ['...aa.aa', '...aaaa.', '....aa..', '...ab...', '...bb...', '..bb....', '.bbbb...', 'cc.cc...']]; // a finger-bone of light
// What each skin's sling is made of: cord its two shades and outline cloth, pouch, stone what lies in it (material, and the kind of
// thing: knuckle, nail, pane, rib, die, seed, coal, star, eyeless orb), trail the blur's shades from bright to faint.
const K1 = (cord, pouch, stone, kind, trail, o = {}) => ({ cord, pouch, stone, kind, trail, ...o });
export const SLING = {
  fbones: TABLE_SLING,
  base: K1(C.rope, C.leather, C.bone, 'knuckle', ['bone1', 'sand1', 'sand3']),
  vaultcoat: K1(C.linenD, C.tan, C.bone, 'knuckle', ['bone1', 'sand1', 'sand3']),
  stakes: K1(C.leatherD, C.leatherD, C.steel, 'nail', ['iron0', 'iron2', 'pine3']),
  lights: K1(C.gold, C.violetD, AMBER, 'orb', ['gold0', 'ember1', 'rose3']),
  bonewall: K1(C.boneD, C.boneD, C.bone, 'rib', ['bone0', 'bone2', 'stone2']),
  rattle: K1(mat('crimson', 0, 1, 3, 5), C.sand, C.bone, 'knuckle', ['bone0', 'crimson1', 'crimson3'], { beads: true }),
  dice: K1(mat('crimson', 2, 3, 4, 6), C.leatherD, C.cream, 'die', ['bone0', 'crimson1', 'gold3']),
  sowing: K1(mat('moss', 1, 2, 4, 6), mat('shroud', 2, 3, 5, 6), mat('crimson', 0, 0, 2, 4, 5, { bright: 1 }), 'seed', ['crimson0', 'blood2', 'moss3'], { leaf: true }),
  enlightened: K1(C.violet, mat('ink', 8, 7, 5, 3), C.spirit, 'orb', ['white', 'violet0', 'violet2'], { ringed: true }),
  void: K1(C.goldD, mat('ink', 6, 5, 3, 1), glow('rose', 0, 2, 4), 'orb', ['rose0', 'rose2', 'violet3'], { hollow: true }),
  psychedelic: K1(mat('holy', 0, 2, 3, 5), mat('rose', 0, 1, 2, 4), C.hot, 'star', ['gold0', 'rose1', 'holy2']),
  dread: K1(C.ironD, C.boneD, C.flame, 'coal', ['flame0', 'flame2', 'flame4'], { links: true }),
  radiant: K1(C.gold, mat('violet', 0, 1, 2, 4), C.hot, 'star', ['white', 'gold0', 'gold2']),
  divine: K1(mat('cloth', 0, 0, 1, 3), C.gold, glow('sea', 0, 1, 3), 'orb', ['white', 'sea0', 'sea2'], { ringed: true }),
  elegy: K1(mat('cloth', 0, 1, 3, 5), mat('ink', 7, 5, 3, 1), mat('rose', 0, 0, 1, 3), 'seed', ['white', 'rose1', 'gold2'], { leaf: true }),
  throng: K1(C.rope, C.boneD, C.bone, 'knuckle', ['rot0', 'bone2', 'rot3'], { beads: true }),
  unmade: K1(mat('cloth', 0, 0, 1, 3), mat('ink', 3, 2, 1, 0), mat('ink', 1, 1, 0, 0), 'die', ['white', 'iron1', 'ink4']),
  puppet: K1(mat('blood', 1, 2, 4, 6), C.gold, mat('cloth', 0, 0, 1, 3), 'orb', ['white', 'blood1', 'blood3'], { ringed: true }),
  demonic: K1(C.char, C.boneD, C.ember, 'coal', ['gold0', 'ember1', 'ember3'], { links: true }),
};
// The sling from the fist at h: two cords spreading to a cupped pouch. sl: the pouch from the hand; bow: how much the cords sag.
function sling(F, h, sl, W, load, bow = 0) {
  const l = hyp(sl[0], sl[1]) || 1, d = [sl[0] / l, sl[1] / l], n = [-d[1], d[0]], P = (t, k = 0) => [h[0] + sl[0] * t + n[0] * (k + bow * 4 * t * (1 - t)), h[1] + sl[1] * t + n[1] * (k + bow * 4 * t * (1 - t))], w = load ? 2.2 : 3.6;
  const cord = (m, end) => { const pts = [0, 0.25, 0.5, 0.75, end].map((t) => P(t, m * w * Math.min(1, t * 1.3)));
    if (W.links) { for (let i = 1; i < 7; i++) { const t = i / 7 * end, p = P(t, m * w * Math.min(1, t * 1.3)); F.piece(ell(p, i % 2 ? 1.3 : 0.8, i % 2 ? 0.8 : 1.3, Math.atan2(d[1], d[0])), W.cord, { cast: 0 }); } return; }
    F.piece(chain(pts.map((p) => [...p, 0.66])), W.cord, { cast: 0 }); for (let i = 1; i < 6; i++) F.dot(...P(i / 6 * end, m * w * Math.min(1, i / 6 * end * 1.3)), W.cord.t[i % 2 ? 0 : 3]); };
  if (!load) { cord(-1, 1.12); cord(1, 0.94); const e = P(1.16, -w); F.piece(ell(e, 1.1), W.cord, { cast: 0 }); F.piece(poly([P(0.86, w - 2), P(0.86, w + 1.4), P(1.12, w + 2), P(1.2, w - 0.4), P(1.1, w - 2.4)], { r: 0.4 }), W.pouch); F.line([P(0.94, w - 1), P(1.1, w)], 'outline'); return P(1.1, 0); }
  cord(-1, 0.92); cord(1, 0.92);
  const c = P(1), q = (a, b) => [c[0] + d[0] * a + n[0] * b, c[1] + d[1] * a + n[1] * b], a = Math.atan2(d[1], d[0]), S = W.stone;
  if (W.kind === 'knuckle' || W.kind === 'rib') { F.piece(ell(q(-1, -1.2), 1.7), S, { cast: 0 }); F.piece(ell(q(-1, 1.4), 1.5), S, { cast: 0 }); if (W.kind === 'rib') F.piece(chain([[...q(-1, -3.8), 0.8], [...q(-2.2, 0), 0.9], [...q(-1, 3.8), 0.8]]), S, { cast: 0 }); }
  else if (W.kind === 'nail') { for (const k of [-1.6, 0, 1.6]) { F.piece(chain([[...q(-3.6, k * 1.4), 0.5], [...q(1, k), 0.7]]), S, { cast: 0 }); } }
  else if (W.kind === 'die') { F.piece(poly([q(-3.4, -1.8), q(-3, 2), q(1, 1.8), q(1, -2)]), S, { cast: 0 }); F.dot(...q(-2, -0.6), 'ink2'); F.dot(...q(-0.6, 0.8), 'ink2'); }
  else if (W.kind === 'seed') F.piece(poly([q(-4, 0), q(-1.6, -2), q(1, -1), q(1, 1), q(-1.6, 2)], { r: 0.3 }), S, { cast: 0 });
  else if (W.kind === 'star') { F.piece(ell(q(-1, 0), 2), S, { cast: 0 }); for (const b of [0, 1.57, 3.14, 4.71]) F.dot(c[0] - d[0] + cos(b) * 3.6, c[1] - d[1] + sin(b) * 3.6, W.trail[0]); }
  else if (W.kind === 'coal') { F.piece(ell(q(-0.8, 0), 2.3), S, { cast: 0 }); for (const [u, v] of [[-4, -1], [-5, 0.6], [-3.6, 1.8]]) F.dot(c[0] - d[0] * 0.8 + v, c[1] + u, W.trail[1]); }
  else { F.piece(ell(q(-0.6, 0), 2.4), S, { cast: 0 }); if (W.hollow) F.piece(ell(q(-0.6, 0), 1.2), NONE, { flat: true, line: false, cast: 0 }); }
  F.piece(poly([q(-1.4, -3.4), q(0.6, -2.4), q(1.2, 0), q(0.6, 2.4), q(-1.4, 3.4), q(1.4, 3.2), q(2.8, 0), q(1.4, -3.2)], { r: 0.5 }), W.pouch, { cast: 0 }); F.dot(...q(1.6, -1.6), W.pouch.t[0]);
  if (W.ringed) F.piece(ring(q(-0.6, 0), 4.6, 2, 0.9, a + 0.5), W.cord, { cast: 0 });
  if (W.beads) for (const t of [0.4, 0.66]) F.stamp(P(t, w)[0] - 0.5, P(t, w)[1] - 1, ['ab', 'bc'], { a: 'bone0', b: 'bone1', c: 'bone3' }, { line: true });
  if (W.leaf) F.stamp(P(0.45, -w)[0] - 3, P(0.45, -w)[1] - 1, ['.ab', 'abb', 'b..'], { a: 'crimson1', b: 'crimson3' }, { line: true });
  return c;
}
// The blur of a sling going round over the head: part of a flat ring about the hand, from angle a0 to a1 (the pouch is at a1).
// far: draw the half behind the head, else the half before it.
const AX = 18, AY = 6, ARM = [8, 8.4], UP = 5; // half the ring's width and height, the arm's two lengths, how far the ring lies over the hand
function blur(F, h, [a0, a1], W, far) {
  const n = 60, seen = (a) => (sin(a) < 0) === far;
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u; if (!seen(a)) continue; const c = u > 0.72 ? 0 : u > 0.4 ? 1 : 2; for (const [r, k] of [[1, 0], [0.92, 1], [0.82, 1]]) { if (r < 1 && u < (r < 0.9 ? 0.7 : 0.34)) continue; if (r < 0.9 && i % 3) continue; F.set(...F.fwd(h[0] + cos(a) * AX * r, h[1] + sin(a) * AY * r), W.ti[Math.min(2, c + k)]); if (r === 1 && u > 0.5) F.set(...F.fwd(h[0] + cos(a) * AX * r, h[1] + sin(a) * AY * r + 1), W.ti[Math.min(2, c + 1)]); } }
  // cords left behind for an eye's blink
  for (const [u, c] of [[0.86, 1], [0.7, 2]]) { const a = a0 + (a1 - a0) * u; if (seen(a)) for (let t = 0.3; t < 0.95; t += 0.07) F.set(...F.fwd(h[0] + 1.5 * (1 - t) + cos(a) * AX * t, h[1] + UP * (1 - t) + sin(a) * AY * t), W.ti[c]); }
}
// The casket: a little gilded house, turned to show its gable end and one long wall. c its middle, a its tilt.
export function casket(F, c, a, o) {
  const k = o.k || 1, co = cos(a), si = sin(a), P = (x, y) => [c[0] + (x * co - y * si) * k, c[1] + (x * si + y * co) * k], pg = (L, r) => poly(L.map(([x, y]) => P(x, y)), r ? { r } : {}), W = o.wall, R = o.roof, [l0, l1, l2] = o.light, open = o.lid || 0;
  // the long wall going back, and its half of the roof
  F.piece(pg([[-6, -3.4], [-10, -4.6], [-10, 7], [-6, 9]]), W, { shift: 1, bev: 1.4 }); F.line([P(-8, -3.4), P(-8, 7.4)], W.t[4]);
  if (open) { // the lid thrown back on its hinge, light standing out of the box
    const b = 1.9 * open, H = (x, y) => { const u = x + 8, v = y + 3.6; return P(-8 + u * cos(-b) - v * sin(-b), -3.6 + u * sin(-b) + v * cos(-b)); };
    F.piece(poly([H(-8, -3), H(0, -11.4), H(8, -3)]), R, { shift: 1, bev: 2 }); F.piece(poly([H(-5.4, -3.4), H(0, -9), H(5.4, -3.4)]), DARK, { flat: true, cast: 0, line: false }); F.line([H(-8, -3), H(0, -11.4), H(8, -3)], o.edge);
    const up = open > 0.7 ? 1 : 0.5; for (const [x, w, h, m] of [[-4, 1.6, 11, l2], [4.4, 1.3, 13, l2], [0.6, 2.4, 18, l2], [-1.4, 1.4, 14, l1], [2.4, 1.2, 15, l1], [0.4, 1, 10, l0]]) F.piece(poly([P(x - w, -3), P(x * 1.5 - w * 0.3, -3 - h * up), P(x * 1.5 + w * 0.5, -3 - h * up + 1.6), P(x + w, -3)]), { ...AMBER, t: Array(5).fill(m), lamp: true }, { flat: true, line: false, cast: 0 });
    for (const [x, y] of [[-7, -15], [6.4, -19], [-2, -22], [9, -12], [2.6, -25]]) if (up === 1 || y > -16) F.dot(...P(x, y * (up === 1 ? 1 : 0.6)), l0);
  } else F.piece(pg([[0, -11.8], [-4.4, -12.6], [-12, -5], [-8.4, -3]]), R, { shift: 1, bev: 1.6, tex: (x, y) => (Math.floor(((x - c[0]) * 0.72 + (y - c[1]) * 0.7) * 1 + 40) % 3 === 0 ? 1 : 0) });
  const w = F.piece(pg([[-6.6, -4], [6.6, -4], [6.6, 9], [-6.6, 9]]), W, { bev: 1.6 });
  if (!open) { const g = F.piece(pg([[-8.6, -2.8], [0, -11.8], [8.6, -2.8], [6.6, -2.4], [-6.6, -2.4]]), R, { bev: 2 }); F.line([P(-7.6, -3.2), P(0, -11), P(7.6, -3.2)], o.edge, g); F.piece(ell(P(0, -6), 1.3), W, { cast: 0 }); F.piece(ell(P(0, -13), 1.3), W, { cast: 0 }); }
  F.piece(pg([[-7.6, 7.6], [7.6, 7.6], [7.6, 10], [-7.6, 10]]), W, { cast: 0 }); F.line([P(-5.6, -2), P(-5.6, 7)], o.edge, w); F.line([P(5.4, -2), P(5.4, 7)], W.t[3], w);
  // the pane: a small pointed window, the light behind it, lead across it
  const pn = pg([[-3, 6.6], [-3, 0.6], [0, -2.6], [3, 0.6], [3, 6.6]]); F.piece(pn, { ...AMBER, t: [l0, l1, l1, l2, l2] }, { cast: 0, bev: 2.6 }); F.line([P(0, -2), P(0, 6)], 'gold7'); F.line([P(-2.6, 2.4), P(2.6, 2.4)], 'gold7'); F.dot(...P(-1.6, 3.6), l0); F.dot(...P(1.2, 4), l0);
  for (const [x, y] of [[-4.6, 8.6], [4.6, 8.6]]) F.dot(...P(x, y), o.edge);
}
// A sheet of stained glass in lead, held up at its two lower corners.
const GL = { a: mat('gold', 0, 0, 1, 3, 4), r: mat('rose', 0, 1, 2, 4, 5), v: mat('violet', 0, 0, 1, 3, 4), t: mat('teal', 0, 0, 1, 2, 4) };
function glassPane(F, x, y, k) {
  const P = (a, b) => [x + a, y + b * k], G = (m, ...p) => F.piece(poly(p.map(([a, b]) => P(a, b))), GL[m], { cast: 0, line: false, bev: 1.2 });
  F.piece(poly([P(-12, 1), P(-12, -14), P(-8, -20), P(0, -26), P(8, -20), P(12, -14), P(12, 1)]), LEAD, { bev: 1 });
  G('v', [-10.4, -0.6], [-10.4, -7], [-5, -0.6]); G('t', [-10.4, -8.6], [-10.4, -13.4], [-7, -18.4], [-6, -13]); G('v', [10.4, -0.6], [10.4, -7], [5, -0.6]); G('t', [10.4, -8.6], [10.4, -13.4], [7, -18.4], [6, -13]);
  G('r', [-8.6, -7.4], [-3.4, -0.8], [-1, -4], [-5.4, -11.4]); G('r', [8.6, -7.4], [3.4, -0.8], [1, -4], [5.4, -11.4]); G('t', [-1.8, -0.6], [0, -3], [1.8, -0.6]);
  G('a', [0, -5.4], [-4.2, -12], [0, -18], [4.2, -12]); G('v', [-5.4, -19.4], [-4.6, -14.4], [-0.8, -20], [-0.8, -23.4]); G('v', [5.4, -19.4], [4.6, -14.4], [0.8, -20], [0.8, -23.4]);
  for (const [a, b] of [[-1.4, -12.6], [-0.6, -14], [-7.4, -14.6], [-4.4, -7.4], [6.6, -14.4]]) F.dot(...P(a, b), 'white');
}

export const OSS = { robe: 'tealRobe', robeDark: 'tealDark', hood: 'tealRobe', cowl: 'tealRobe', inner: 'tealDark', trim: 'creamDark', wrap: C.cream, hand: 'leather', hose: 'slateDark', boot: 'leather', strap: C.leather, box: GILT, roof: mat('gold', 2, 4, 5, 7, 8, { shiny: 1 }), edge: 'gold0', light: ['gold0', 'gold1', 'ember1'], seal: LEAD, thread: 'crimson1', paper: C.cream };

export function slingModel(pose = {}) {
  const { bob = 0, legs = 0, lift = [0, 0], bend = [0, 0], cape = 0, lean = 0, blink = false, skin = null, fh = [4.6, 9.6], bh: bhT = [0.4, 12.4], ph = null, nod = [0, 0], sl = null, arc = null, belted = false, load = 1, lid = 0, pane = 0, dust = 0, plain = false, noWeapon = false, hunch = 1 } = pose;
  const SK = skin ? SKINS[skin] : null, premium = !!(SK && SK.premium), sm = (SK && SK.mats) || {};
  const pr = (n) => IDX[n];
  const K = premium ? { ...OSS, robe: sm.robe, robeDark: sm.robeDark, hood: sm.hood, cowl: sm.cowl, inner: sm.robeDark, trim: sm.trim, wrap: M(sm.tabard === 'void' ? sm.trim : sm.tabard), hand: sm.trim, hose: sm.hose || 'ink', boot: sm.boot || 'leather', strap: M(sm.robeDark), box: M(sm.trim), roof: M(sm.capeHem || sm.trim).lamp ? M(sm.trim) : M(sm.cape), edge: SK.eyes[0], light: SK.eyes, seal: M(sm.trim), thread: SK.eyes[1], paper: M(sm.tabard) } : { ...OSS, ...sm };
  const W0 = SLING[skin] || SLING.base, W = { ...W0, ti: W0.trail.map(pr) }, [tr, trD] = trimC(K.trim);
  const ox = OX + (noWeapon ? 0 : 14), oy = OY + (noWeapon ? 0 : 10), F = new Fig(72 + ox + OX + (noWeapon ? 0 : 20), 68 + oy + 6).soft(), cx = 34 + ox, B = bob + oy - 5, X = lean + hunch * 1.4, g0 = 62 + oy, q = Math.max(-0.45, Math.min(1.35, -cape / 6)), sway = q * 1.6, phase = ph ?? cape * 0.4, stir = sin(phase * PI / 2);
  const rm = M(K.robe), rd = M(K.robeDark), cw = M(K.cowl), hm = M(K.hood), short = !!K.short;
  const legX = (Array.isArray(legs) ? legs : [-legs, legs]).slice();
  if (!lift[0] && !lift[1]) { const sp = 5 * Math.max(0, 1 - Math.max(Math.abs(legX[0]), Math.abs(legX[1])) / 6); legX[0] -= sp; legX[1] += sp; }
  const hx = cx + 1.8 + X * 1.15 + nod[0], hy = 21 + B + nod[1], bc = [cx - 13.4 + X * 0.7, 30.4 + B], ba = -0.1 + lean * 0.022;
  const rise = (h) => Math.max(0, Math.min(3.4, (-h[1] - 5) * 0.5)), fs = [cx + 5 + X, 32 + B - rise(fh)], bs = [cx - 5 + X, 32 + B - rise(bhT)], hd = [fs[0] + fh[0], fs[1] + fh[1]], bh = [bs[0] + bhT[0], bs[1] + bhT[1]];
  const J = { F, cx, B, X, hx, hy, hand: hd, bh, hero: 'sling', K, q, sway, ph: phase, t: phase / 4, k: 0.9, blink, gown: false, slim: true, premium, box: bc, tilt: ba }; if (premium) Object.assign(J, mood(F, J.t));
  if (SK && SK.back) SK.back(skin === 'dread' ? { ...J, cx: cx + 9 } : J); // the scythe stands clear of the casket
  if (SK && SK.beside) SK.beside(J); // things strapped on behind the casket
  // ---- the coat's two long tails, blown back as he moves
  const wY = 41.4 + B, tl = short ? 9 : 17.4;
  for (const [dx, l, p, sf] of [[-3.4, 1, 0.9, 1], [0.6, 0.94, 0, 1]]) capeP(F, [cx + dx + X * 0.4, wY - 1], tl * l, 3.7, phase + p, rd, { q: q * 1.02 + 0.1, hem: K.hem ? M(K.hem) : undefined, teeth: K.rag ? 3 : 2, rag: K.rag || 1.6, floor: g0 - 1.6, shift: 0, folds: [[0.34, 1], [0.7, 1]] });
  casket(F, bc, ba, { wall: M(K.box), roof: M(K.roof), edge: K.edge, light: K.light.map(pr), lid, k: K.boxK || 1 }); if (SK && SK.box) SK.box(J);
  // ---- the legs: thin, in wound cloth, soft boots
  const hY = (short ? 47.6 : 54.4) + oy + bob * 0.3;
  for (const [side, sw, up, kb] of [[-1, legX[0], lift[0], bend[0]], [1, legX[1], lift[1], bend[1]]]) {
    const an = [cx + side * 0.9 + sw, g0 - 2.7 - up], hp = [cx + side * 2.2 + X * 0.2, 44.6 + B], sf = side < 0 ? 1 : 0;
    const kn = leg(F, hp, an, { thigh: M(K.hose), boot: K.bare ? undefined : M(K.boot), shin: K.bare ? K.wrap : M(K.hose), foot: K.bare ? K.wrap : M(K.boot), wrap: !!K.bare, r: [2.9, 2.3, 1.7], len: [10 + kb * 0.4, 10 + kb * 0.4], shift: sf, toe: 4.6, top: 0.42, sole: SK?.soles ? 'ember0' : undefined });
    if (!K.bare) for (const t of [0.5, 0.72, 0.92]) { const a = lerp(kn, an, t); F.line([[a[0] - 2, a[1] + 0.8], [a[0] + 2, a[1] - 0.6]], sf ? 'wood7' : t === 0.5 ? tr : 'wood2'); } else for (const t of [0.4, 0.66, 0.9]) { const a = lerp(kn, an, t); F.line([[a[0] - 1.8, a[1]], [a[0] + 1.8, a[1] - 1]], 'bone5'); }
  }
  // ---- the coat's front, parted: each panel swings with the leg behind it
  const pan = (x0, x1, y1, dx, sf) => { const id = F.piece(poly([[cx + x0 + X * 0.6, wY - 1], [cx + x1 + X * 0.6, wY - 1], [cx + x1 * 1.5 + dx, hY + y1 * 0.4], [cx + (x0 + x1) * 0.8 + dx, hY + y1], [cx + x0 * 1.5 + dx, hY - 0.8]]), rm, { shift: sf, bev: 2.2, tex: plain ? undefined : pleats(cx + (x0 + x1) / 2 * 1.25 + dx, wY, hY + 1, Math.abs(x1 - x0) / 2, Math.abs(x1 - x0) * 0.8, 3, 0.15) }); F.line([[cx + x1 * 1.5 + dx, hY + y1 * 0.4 - 1.6], [cx + (x0 + x1) * 0.8 + dx, hY + y1 - 1.6], [cx + x0 * 1.5 + dx, hY - 2.4]], sf ? trD : tr, id); return id; };
  const p1 = Math.max(-3, Math.min(4, legX[1] * 0.22)), p0 = Math.max(-4, Math.min(3, legX[0] * 0.2));
  pan(1.6, 5, 0.8, p1 - sway * 0.8, 1); const near = pan(-5.6, -0.4, 1.6, p0 - sway * 1.3, 0);
  // ---- the chest, drawn in at the waist, buttoned with little bones
  const ch = F.piece(poly([[cx - 6.4 + X, 31.4 + B], [cx - 3 + X, 28.4 + B], [cx + 4 + X, 28.4 + B], [cx + 6.4 + X, 31.4 + B], [cx + 5 + X * 0.95, 36.4 + B], [cx + 4.5 + X * 0.7, wY + 0.6], [cx - 4.7 + X * 0.7, wY + 0.6], [cx - 5.6 + X * 0.95, 36.4 + B]], { r: 0.7 }), rd, { bev: 3.4 });
  F.line([[cx + 2.6 + X, 31 + B], [cx + 2.2 + X * 0.7, wY]], 'outline', ch); for (let i = 0; i < 3; i++) F.dot(cx + 3.4 + X * 0.9, 34 + B + i * 2.2, tr, ch); F.fold([[cx - 3.6 + X, 34 + B], [cx - 3.4 + X, 40 + B]], 1, ch);
  // ---- the belt: strips of parchment and lead seals on red thread
  F.piece(chain([[cx - 4.9 + X * 0.7, wY, 1.2], [cx + X * 0.7, wY + 0.7, 1.25], [cx + 4.7 + X * 0.7, wY, 1.2]]), M(K.strap)); F.piece(rect(cx + 0.8 + X * 0.6, wY - 1, 3, 3), M(K.box), { cast: 0 }); F.dot(cx + 1.8 + X * 0.6, wY + 0.2, 'outline');
  if (K.paper) for (const [d, l, r] of [[-1.6, 9.6, 0]]) { const x = cx + d + X * 0.6, u = -sway * 0.9 + stir * 0.7 + p0 * 0.5, y = wY + 1.4, id = F.piece(poly([[x - 1.3, y], [x + 1.4, y], [x + 1.5 + u * 0.6, y + l * 0.6], [x + 1.3 + u, y + l], [x + u, y + l - 1.2], [x - 1.4 + u, y + l + 0.4], [x - 1.4 + u * 0.6, y + l * 0.6]]), M(K.paper), { bev: 0.8 }); for (let k = 2; k < l - 1; k += 2) F.line([[x - 0.7 + u * k / l, y + k], [x + (k % 4 ? 0.4 : 0.9) + u * k / l, y + k]], 'bone6', id); F.dot(x + r, y + 0.4, K.thread); }
  if (K.seal) for (const [d, l, m] of [[-4.6, 6.6, 1], [4.4, 5.4, 0.8]]) { const x = cx + d + X * 0.6, u = -sway * 0.8 * m + stir * 0.8 + (d > 0 ? p1 : p0) * 0.4; F.line([[x, wY + 1], [x + u, wY + l]], K.thread); F.piece(ell([x + u, wY + l + 1.4], 1.6, 1.7), M(K.seal), { cast: 0 }); F.dot(x + u - 0.4, wY + l + 1, M(K.seal).t[4]); }
  J.near = near; if (SK && SK.body) SK.body(J);
  // ---- an arm: a wide sleeve to the elbow, the forearm wound in white, a bound hand
  const REACH = pane === 1 ? [10.4, 10.4] : ARM, arm = (s, h, far, side) => F.limb(() => { // held right up, the arms are drawn out of the sleeves
    const [L1, L2] = REACH;
    const e = joint(s, h, L1, L2, side), l = hyp(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], n = [-u[1], u[0]], at = (t, k = 0) => [e[0] + (h[0] - e[0]) * t + n[0] * k, e[1] + (h[1] - e[1]) * t + n[1] * k], sf = far ? 1 : 0;
    F.piece(chain([[...at(0.05), 2], [...at(0.8), 1.6]]), M(K.wrap), { shift: sf }); for (const t of [0.34, 0.56, 0.78]) F.line([at(t, -1.6), at(t, 1.6)], M(K.wrap).t[3]); handP(F, h, M(K.hand), 'fist', Math.atan2(u[1], u[0]), { shift: sf, k: 0.95 });
    F.piece(chain([[...s, 2.7], [...e, 2.5]]), rm, { shift: sf }); const c = F.piece(poly([at(-0.24, -2.4), at(-0.24, 2.4), at(0.26, 3.2), at(0.26, -3)], { r: 0.3 }), rm, { shift: sf, bev: 1.6 }); F.line([at(0.2, -2.8), at(0.2, 3)], sf ? trD : tr, c); F.fold([[s[0] - 0.8, s[1] + 1], lerp(s, e, 0.85)], 1);
    return h;
  });
  const sideOf = (a, b, o) => { const s = (v) => v[1] + o * v[0]; return s(joint(a, b, ...REACH, 1)) > s(joint(a, b, ...REACH, -1)) ? 1 : -1; };
  const cl = (s, h) => { const D = hyp(h[0] - s[0], h[1] - s[1]), k = Math.min(1, (REACH[0] + REACH[1] - 0.2) / (D || 1)); return [s[0] + (h[0] - s[0]) * k, s[1] + (h[1] - s[1]) * k]; }, H1 = cl(fs, hd), H2 = cl(bs, bh); J.hand = H1; J.bh = H2;
  const raised = fh[1] < -5, back = bhT[0] < -4 && bhT[1] < 4, spin = arc && !noWeapon, O = [H1[0] - 1.5, H1[1] - UP];
  const hold = () => { if (noWeapon) return; if (belted) { sling(F, [cx + 5 + X * 0.6, wY + 1], [1.6 + stir - sway, 13], W, load, 0.6); return; } const v = spin ? [O[0] - H1[0] + cos(arc[1]) * AX * 0.94, O[1] - H1[1] + sin(arc[1]) * AY] : sl || [-sway * 2.4 + stir * 1.4, 15 - Math.abs(sway) * 0.8]; J.pouch = sling(F, [H1[0], H1[1] + 0.6], v, W, load, sl || spin ? 0 : stir * 0.5 - sway * 0.6); };
  const behind = spin && sin(arc[1]) < 0;
  if (spin) blur(F, O, arc, W, true);
  if (raised) { if (!belted && (behind || (!spin && sl && sl[0] < 0))) hold(); arm(fs, hd, true, sideOf(fs, hd, 0.3)); }
  if (!back && bhT[0] <= 5) arm(bs, bh, false, sideOf(bs, bh, -0.6));
  if (!raised || belted) hold(); if (!raised) { arm(fs, hd, true, sideOf(fs, hd, -0.25)); }
  // ---- the short cape over the shoulders, its hem cut in points
  const cp = [[-8, 36], [-8.4, 31.8], [-5.6, 27.6], [-1, 25.8], [5, 26.2], [8, 29.8], [8.2, 34], [6.8, 36.6], [4.2, 38.4], [1.6, 36], [-1, 39.2], [-3.6, 36.4], [-6, 38.8]].map(([a, b], i) => [cx + a + X - (i < 2 || i > 9 ? sway * 0.5 : 0), b + B - (i < 2 ? Math.max(0, q) * 1.6 : 0)]);
  const cape0 = F.piece(poly(cp, { r: 0.4 }), cw, { bev: 2.8 }); F.fold([cp[2], lerp(cp[2], cp[12], 0.7)], 1, cape0); F.fold([[cx - 1 + X, 29 + B], [cx - 1 + X, 35 + B]], 1, cape0); F.fold([[cx + 5 + X, 29 + B], [cx + 5.4 + X, 33 + B]], 1, cape0);
  F.line([cp[0], cp[12], cp[11], cp[10], cp[9], cp[8], cp[7], cp[6]].map(([a, b]) => [a, b - 1.2]), tr, cape0); if (SK && SK.cape) SK.cape(J); if (SK && SK.shoulder) for (const m of [1, -1]) { J.sh = [cx + X + m * 6.6, 28.6 + B]; SK.shoulder(J, m, m > 0 ? 1 : 0); }
  // the wide strap that carries the casket, with its buckle
  { const a = [cx - 6 + X, 28.4 + B], b = [cx + 4.2 + X * 0.75, wY - 1], s = F.piece(chain([[...a, 1.7], [...b, 1.6]]), M(K.strap)); for (const t of [0.2, 0.4, 0.8, 0.94]) F.dot(...lerp(a, b, t), tr, s); const m = lerp(a, b, 0.6); F.piece(rect(m[0] - 1.9, m[1] - 1.7, 3.8, 3.6), M(K.box), { cast: 0 }); F.dot(m[0] - 0.4, m[1], 'outline'); }
  if (back || bhT[0] > 5) arm(bs, bh, false, sideOf(bs, bh, back ? 0.6 : -0.6));
  // ---- the hood: deep, its point bent over behind, finger-bones on a thread across the opening
  const tq = Math.max(0, q), low = premium || K.flat, h = (a, b) => [hx + a, hy + b];
  const hood = F.piece(poly(low ? [h(-8.8 - sway * 0.6, -6 + tq), h(-5.4, -7.8), h(-1, -9.4), h(4, -8.6), h(7.4, -4.6), h(8.4, 0.4), h(7.2, 5), h(4, 8.6), h(-2, 9.2), h(-6.4, 7.4), h(-7.6, 2.4), h(-7.2, -2.6)] : [h(-11 - sway * 1.2, -8.6 + tq * 3 + stir * 0.5), h(-9.4 - sway * 0.7, -11.6 + tq * 2.4), h(-5, -11.8 + tq), h(0, -10.6), h(4.4, -8.4), h(7.8, -4.4), h(9, 0.6), h(7.4, 5.2), h(4, 8.8), h(-2, 9.4), h(-6.4, 7.4), h(-7.8, 2.4), h(-7.2, -3), h(-6.4, -6.4)], { r: 0.8 }), hm, { bev: 4 });
  if (!low) { F.fold([h(-9, -9 + tq * 2), h(-5.4, -8.6), h(-2.4, -6)], 1, hood); F.fold([h(-4.4, -10), h(0.6, -8)], -1, hood); } F.fold([h(-3, -6.6), h(-5, -1), h(-4.4, 6)], 1, hood); F.fold([h(-6.4, -2), h(-5.4, 4)], 1, hood);
  F.line([h(-6, 6.6), h(-2, 8.4), h(3.8, 7.8), h(6.8, 5)], trD, hood);
  const fc = [hx + 2.9, hy + 1]; J.fc = fc; F.piece(ell(fc, 5.4, 6.8), M(K.inner), { dull: true }); F.piece(ell(fc, 4.4, 5.8), DARK, { flat: true, line: false, cast: 0 });
  if (!blink) { const big = F.k > 1.2, r = KNUCKLE[big ? 1 : 0], [a, b, c] = SK?.eyes || ['gold0', 'gold1', 'ember2']; F.raw(fc[0] + 0.4 - (r[0].length / 2 - 0.5) / F.k, fc[1] + 1.6 - (r.length / 2) / F.k, r, { a, b, c }); }
  // strings of finger-bones from the brow of the hood: they hang down past the opening on either side, one short in the middle
  [[-4.8, -6.6, 15], [-2.6, -7.4, 6], [3, -7.4, 5], [5.4, -4.6, 13]].forEach(([a, b, l], i) => { const x = fc[0] + a, y = fc[1] + b; if (F.k > 1.2) { for (let t = 0; t < l; t += 5.2) for (const d of [1, 0]) F.piece(d ? chain([[x, y + t, 0.62], [x, y + t + 3, 0.62]]) : chain([[x - 0.5, y + t, 0.7], [x + 0.5, y + t, 0.7]]), i % 2 ? C.boneD : C.bone, { cast: 0 }); return; } for (let t = 0; t < l; t++) { const c = (t + i) % 4; if (c === 3) continue; const u = x + (stir * 0.5 - sway * 0.7) * (t / 12) ** 1.5 * 2; if (c === 0 && l > 6) F.dot(u + (i ? 1 : -1), y + t, K.fringeD || 'bone4'); F.dot(u, y + t, c === 2 ? K.fringeD || 'bone4' : K.fringe || 'bone1'); } });
  if (SK && SK.head) SK.head(J);
  if (spin) blur(F, O, arc, W, false);
  if (raised && !belted && !(behind || (!spin && sl && sl[0] < 0))) hold();
  if (pane) glassPane(F, (H1[0] + H2[0]) / 2, Math.min(H1[1], H2[1]) + 1, 0.6 + pane * 0.4);
  if (pane) for (const [h, sf] of [[H2, 0], [H1, 1]]) handP(F, h, M(K.hand), 'fist', -1.57, { shift: sf });
  if (dust) for (const [a, b, r] of [[-3, 1, 1.4], [-6, -1.4, 1.8], [-9.4, 1.6, 1.6], [-12, -2, 1.2], [-7, 3.6, 1.1], [-14.4, 1, 0.8]].slice(0, dust > 1 ? 6 : 4)) F.piece(ell([H2[0] + a * (dust > 1 ? 1.15 : 0.8), H2[1] + b], r, r * 0.8), C.creamD, { cast: 0, line: 'bone6' });
  if (SK && SK.hand) SK.hand(J);
  const out = F.frame(cx, g0); if (SK && SK.post) SK.post(J, out); out.head = [hx * F.k, hy * F.k]; out.at = { hand: H1.map((v, i) => v - [cx, g0][i]), pouch: J.pouch && J.pouch.map((v, i) => v - [cx, g0][i]), box: bc.map((v, i) => v - [cx, g0][i]), hood: [hx - cx, hy - g0], face: [fc[0] - cx, fc[1] - g0], top: hy - 11.8 - g0 }; return out;
}
