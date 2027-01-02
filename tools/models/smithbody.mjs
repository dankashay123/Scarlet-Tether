// The Bloodsmith's body (round 232, drawn anew in round 233). A tall iron figure under a burnt red cloak: plates that sweep out
// from the neck, a narrow waist, a long split coat with a leather apron over it, a slim iron helm with a furnace door, three slits
// of heat in the breastplate, and a greatsword held in both hands. Its blade is dark iron; as the smith bleeds, the blood sets hard
// round the iron and the sword grows. Poses use the numbers of saintModel (bob, legs, lift, bend, cape, lean, nod, fh, bh, swing,
// blink), so the helpers in base.mjs work here.
// weapon: how far the sword has grown (0, 1, 2); layer: draw the whole figure, keep only the sword (sheet smithw);
// two: both hands on the grip (the default; the near hand's target is worked out); carry: the near hand alone holds it.
import { TABLE_SWORD } from './tablesets.mjs';
import { Fig, chain, ell, poly, rect, ring, mat, tone, glow, pleats, C, leg, hand as handP, cape as capeP, joint, sin, cos, PI, lerp, hyp } from './kit.mjs';
import { HM, SKINS, OX, OY } from './hero.mjs';
import { mood } from './mood.mjs';

const M = (n) => { const m = typeof n === 'string' ? HM[n] : n; if (!m) throw new Error(`smith: no material ${n}`); return m; };
const BLOOD = mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), HOT = glow('blood', 0, 1, 3), COAL = mat('ink', 5, 4, 3, 1), DARK = mat('iron', 3, 5, 6, 7, 8, { shiny: 1 });
// Round 235: the class's own metals and cloth: blackened plate with a bright edge, a cloak the colour of dying coals, its hem still alight.
const FORGED = mat('iron', 1, 3, 5, 6, 8, { shiny: 1 }), SOOT = mat('iron', 3, 5, 6, 7, 8, { shiny: 1 }), COALS = tone('roof', 'ember3', 'blood2', 'roof2', 'roof3', 'roof4'), EMBERS = tone('ember', 'ember1', 'ember2', 'ember3', 'ember4', 'roof3');
// What each skin's sword is made of: iron the blade itself, cr the blood round it, core the light in it, edge the bright line, haft
// the grip, band guard and pommel. kind: crack (heat runs through it), block (an executioner's broad square end), thorn (barbed),
// cage (bands of metal hold it), hook (a hook at the back of the tip, chain at the pommel).
export const SWORD = {
  hsilver: TABLE_SWORD,
  base: { iron: DARK, cr: BLOOD, core: ['blood0', 'blood1'], edge: 'blood0', haft: C.leather, band: C.bronze },
  cinder: { iron: C.char, cr: mat('blood', 2, 3, 5, 7, 8, { shiny: 1, bright: 1 }), core: ['gold0', 'ember1'], edge: 'ember0', haft: C.ironD, band: C.char, kind: 'crack' },
  anvil: { iron: C.iron, cr: mat('blood', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }), core: ['blood0', 'blood1'], edge: 'blood0', haft: C.ironD, band: C.steel, kind: 'block' },
  vein: { iron: C.boneD, cr: mat('crimson', 0, 1, 3, 5, 6, { shiny: 1, bright: 1 }), core: ['blood0', 'crimson0'], edge: 'crimson0', haft: C.crimsonD, band: C.bone, kind: 'thorn' },
  furnace: { iron: DARK, cr: BLOOD, core: ['gold0', 'gold1'], edge: 'blood0', haft: C.woodD, band: C.gold, kind: 'cage' },
  redchain: { iron: C.ironD, cr: BLOOD, core: ['blood0', 'blood1'], edge: 'blood0', haft: C.ironD, band: C.iron, kind: 'hook' },
  heartwood: { iron: mat('shroud', 3, 5, 6, 7, 8), cr: mat('crimson', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }), core: ['gold0', 'crimson0'], edge: 'crimson0', haft: C.woodD, band: mat('shroud', 1, 3, 5, 7, 8), kind: 'thorn' },
  apron: { iron: C.ironD, cr: mat('blood', 1, 2, 4, 6, 7, { bright: 1 }), core: ['blood1', 'blood2'], edge: 'blood1', haft: C.rope, band: C.ironD },
  enlightened: { iron: mat('ink', 8, 7, 5, 3), cr: mat('violet', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), core: ['white', 'violet0'], edge: 'violet0', haft: mat('ink', 8, 7, 5, 3), band: C.violet, kind: 'crack' },
  void: { iron: mat('ink', 6, 5, 3, 1), cr: mat('rose', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }), core: ['rose0', 'rose1'], edge: 'rose1', haft: C.goldD, band: C.gold, kind: 'crack' },
  psychedelic: { iron: mat('violet', 3, 5, 6, 7), cr: mat('rose', 0, 1, 3, 5, 6, { shiny: 1, bright: 1 }), core: ['white', 'sea0'], edge: 'sea0', haft: mat('cloth', 0, 1, 2, 4), band: mat('sea', 0, 1, 3, 5), kind: 'spore' },
  dread: { iron: C.boneD, cr: mat('flame', 1, 2, 4, 6, 7, { bright: 1 }), core: ['flame0', 'flame1'], edge: 'flame0', haft: C.bone, band: C.boneD, kind: 'thorn' },
  radiant: { iron: mat('cloth', 0, 0, 1, 3), cr: mat('gold', 0, 1, 2, 4, 6, { shiny: 1, bright: 1 }), core: ['ember0', 'gold1'], edge: 'white', haft: C.violet, band: C.gold, kind: 'sun' },
  divine: { iron: mat('sea', 0, 1, 2, 4, 5, { bright: 1 }), cr: mat('cloth', 0, 0, 1, 3, 5, { shiny: 1, bright: 1 }), core: ['white', 'sea0'], edge: 'gold1', haft: mat('cloth', 0, 1, 2, 4), band: C.gold, kind: 'mend' },
  // Round 272: birch and rose, a candle's edge; bone in dead skin; a slab with nothing in it; porcelain hung with thread.
  elegy: { iron: mat('ink', 7, 5, 3, 1), cr: mat('cloth', 0, 0, 1, 3, 5, { shiny: 1, bright: 1 }), core: ['gold0', 'ember1'], edge: 'white', haft: mat('cloth', 1, 2, 4, 6), band: C.gold, kind: 'spore' },
  throng: { iron: C.boneD, cr: mat('rot', 1, 2, 3, 5, 7, { bright: 1 }), core: ['blood1', 'blood2'], edge: 'rot0', haft: C.rope, band: mat('shroud', 0, 1, 3, 5), kind: 'thorn' },
  unmade: { iron: mat('ink', 1, 1, 0, 0), cr: mat('ink', 2, 1, 1, 0, 0), core: ['white', 'iron1'], edge: 'white', haft: mat('ink', 4, 3, 2, 0), band: mat('cloth', 0, 0, 1, 3), kind: 'block' },
  puppet: { iron: mat('crimson', 3, 4, 6, 7), cr: mat('cloth', 0, 0, 1, 3, 5, { shiny: 1, bright: 1 }), core: ['gold0', 'gold1'], edge: 'white', haft: C.wood, band: C.gold, kind: 'mend' },
  demonic: { iron: C.char, cr: mat('ember', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }), core: ['gold0', 'ember1'], edge: 'ember1', haft: C.boneD, band: C.bone, kind: 'crack' },
};
export const REACH = [38, 45, 52]; // from the front hand to the point, by size
// The greatsword, held at g, pointing along a. Two hands' length of grip behind the guard; the blade is one long wedge of iron with a
// fuller. Blood lies along both edges at first, then grows over the iron in facets, and at last stands out in teeth.
export function greatsword(F, g, a, size, W, len = REACH[size]) {
  const d = [cos(a), sin(a)], P = (l, n = 0) => [g[0] + d[0] * l - d[1] * n, g[1] + d[1] * l + d[0] * n], pt = (L) => L.map(([l, n]) => P(l, n)), sq = W.kind === 'block', w = [4, 4.5, 5][size] + (sq ? 0.8 : 0), G = 4.4, s0 = G + 3.4;
  // the blood
  const out = [];
  if (size === 0) out.push([s0 + 1, -w - 0.5], [len - 7, -w - 0.3], ...(sq ? [[len - 2.4, -w], [len - 1.4, w]] : [[len, 0]]), [len - 7, w + 0.3], [s0 + 1, w + 0.5]);
  else { // up one edge and down the other; the teeth lean toward the point
    const n = size === 1 ? 5 : 6, k = size === 1 ? 1.6 : 3.8, side = (m) => { const L = []; for (let i = 0; i < n; i++) { const x0 = s0 + (len - 9 - s0) * i / n, x1 = s0 + (len - 9 - s0) * (i + 1) / n, h = m * (w + 0.9 + k * (0.7 + 0.3 * sin(i * 2.6 + (m > 0 ? 1.7 : 0)))); L.push([x0 + 0.6, m * (w + 0.7)], [x1 - 0.4, h]); } return L; };
    out.push(...side(-1), [len - 7, -w - 0.8], ...(sq ? [[len - 1, -w - 0.4], [len, w * 0.3], [len - 3, w + 0.6]] : [[len, 0]]), [len - 8, w + 0.7], ...side(1).reverse()); }
  const id = F.piece(poly(pt(out), { th: 3 }), W.cr, { bev: 2.4 });
  if (W.kind === 'thorn') for (const [l, m] of [[s0 + 5, -1], [s0 + 12, 1], [s0 + 19, -1]]) if (l < len - 8) F.piece(poly([P(l, m * w), P(l + 5.4, m * (w + 4 + size)), P(l + 5, m * w)]), W.cr, { cast: 0 });
  // round 265: 'sun' burns along both edges, 'mend' is stone cracked and filled with gold, 'spore' grows caps
  if (W.kind === 'sun') for (let i = 0, l = s0 + 1; l < len - 9; i++, l += 4.6) for (const m of [-1, 1]) F.piece(poly([P(l, m * w), P(l + 3, m * (w + 2.6 + size * 0.8)), P(l + 7.4, m * (w + 1.6 + size * 0.6)), P(l + 5, m * w)], { r: 0.2 }), W.cr, { cast: 0, shift: m > 0 ? 1 : 0 });
  if (W.kind === 'spore') for (const [l, m, r] of [[s0 + 3, -1, 2.6], [s0 + 9, 1, 3.2], [s0 + 16, -1, 3.4], [s0 + 22, 1, 2.4]]) if (l < len - 8) { const R = r + size * 0.5, c = P(l, m * (w + 0.6)); F.piece(ell(c, R), W.cr, { cast: 0 }); F.dot(c[0] - 1, c[1] - 1, 'sea0'); F.dot(c[0], c[1] - 1, 'sea0'); F.dot(c[0] + 1, c[1] + 0.6, 'sea1'); }
  if (W.kind === 'mend') for (const q of [[[s0 + 3, -w], [s0 + 6, -w * 0.4], [s0 + 5, w * 0.5], [s0 + 8, w]], [[s0 + 14, w], [s0 + 13, w * 0.3], [s0 + 17, -w * 0.5], [s0 + 16, -w]], [[s0 + 21, -w], [s0 + 23, 0], [s0 + 22, w]]]) if (q[0][0] < len - 9) F.line(pt(q), 'gold2', id);
  if (W.kind === 'hook') F.piece(poly([P(len - 13, w), P(len - 11, w + 4.4), P(len - 15.4, w + 7.6), P(len - 13.4, w + 4.6), P(len - 16, w + 1)]), C.steel, { bev: 1.2 });
  // the iron: a wedge down the middle, lit on one side of its ridge
  const iw = w * [0.72, 0.62, 0.5][size], tip = len - [4.6, 8, 12][size], ir = F.piece(poly(pt([[G, -iw - 0.3], [tip - 5, -iw * 0.8], ...(sq ? [[tip + 1, -iw * 0.8], [tip + 1, iw * 0.8]] : [[tip, 0]]), [tip - 5, iw * 0.8], [G, iw + 0.3]]), { th: 2 }), W.iron, { bev: 1.8, cast: 0 });
  F.line(pt([[G + 2, 0], [tip - 3, 0]]), W.core[1], ir); for (let l = G + 4; l < tip - 5; l += 5) F.dot(...P(l, 0), W.core[0], ir); // blood runs in the fuller
  F.line(pt([[s0 + 2, -w + 0.1], [len - 7, -w * 0.9], [len - 1.4, -0.4]]), W.edge, id);
  if (size) for (const [l, m, k] of [[s0 + 4, -1, 1], [s0 + 13, 1, 1], [s0 + 22, -1, 1]]) if (l < len - 9) F.line(pt([[l, m * iw], [l + 3, m * (w + 0.5 * k)]]), W.edge, id); // facets
  if (W.kind === 'crack') F.line(pt([[s0 + 1, -1.4], [s0 + 6, 1.4], [s0 + 10, -1], [s0 + 15, 1.6], [s0 + 19, -0.6]].filter((q) => q[0] < tip - 2)), W.core[0], [ir, id]);
  if (W.kind === 'cage') for (let l = s0 + 3; l < len - 9; l += 7) F.piece(chain([[...P(l, -w - 0.7), 0.95], [...P(l, w + 0.7), 0.95]]), W.band, { cast: 0 });
  // grip, guard, pommel: the quillons bend toward the blade, a drop of blood set in the middle
  F.piece(chain([[...P(-8.4), 1.25], [...P(G - 0.6), 1.35]]), W.haft, { cast: 0 }); for (const l of [-6, -3.4, 0.4, 2.6]) F.line([P(l, -1.2), P(l + 0.8, 1.2)], 'outline');
  F.piece(ell(P(-9.4), 1.7), W.band); F.dot(...P(-9.4), W.core[1]);
  F.piece(chain([[...P(G + 2.2, -w - 3), 0.7], [...P(G + 0.4, -w - 1), 1], [...P(G), 1.2], [...P(G + 0.4, w + 1), 1], [...P(G + 2.2, w + 3), 0.7]]), W.band);
  F.piece(ell(P(G + 0.4), 2, 2), W.band, { cast: 0 }); const c = P(G + 0.4); F.dot(c[0] - 0.5, c[1] - 0.5, W.core[0]); F.dot(c[0] + 0.5, c[1] - 0.5, W.core[1]); F.dot(c[0] - 0.5, c[1] + 0.5, W.core[1]);
  if (W.kind === 'hook') for (let k = 0; k < 4; k++) F.piece(ell([P(-10.6)[0] - 0.4 - k * 0.5, P(-10.6)[1] + 2.2 + k * 2.4], k % 2 ? 0.9 : 1.5, 1.4), C.iron, { cast: 0 });
  return id;
}

const RIM = { gold: ['gold1', 'gold3'], iron: ['iron1', 'iron4'], rust: ['ember1', 'roof2'], leather: ['wood1', 'wood4'], horn: ['bone1', 'bone4'], violet: ['violet0', 'violet3'], shardGlow: ['violet0', 'violet3'], silver: ['iron0', 'iron3'], smoulder: ['ember0', 'ember3'], roseGlow: ['rose0', 'rose3'], psyGold: ['gold0', 'gold2'], vial: ['flame0', 'flame2'] };
export const SMITH = { apron: 'leather', robe: 'inkRobe', robeDark: 'void', hood: SOOT, cowl: FORGED, cape: COALS, capeHem: EMBERS, trim: C.gold, tabard: 'leather', cross: 'bronze', hose: 'ink', boot: SOOT, brace: SOOT, door: 'iron', lamp: HOT, lampC: ['blood0', 'blood1', 'blood2'] };

export function smithModel(pose = {}) {
  const { bob = 0, legs = 0, lift = [0, 0], bend = [0, 0], cape = 0, lean = 0, blink = false, skin = null, swing = -0.9, fh = [4, 9, 3], bh: bhT = null, ph = null, nod = [0, 0], weapon = 0, layer = false, noWeapon = false, two = true, carry = false } = pose;
  const SK = skin ? SKINS[skin] : null, premium = !!(SK && SK.premium), sm = (SK && SK.mats) || {};
  // A premium skin was cut for a robe: its robe is the apron here, its hood the helm, its cowl the plates.
  const K = premium ? { ...SMITH, apron: sm.tabard || sm.robe, robe: sm.robe, robeDark: sm.robeDark, hood: sm.hood, cowl: sm.cowl, cape: sm.cape, capeHem: sm.capeHem || sm.trim, trim: sm.trim, tabard: sm.tabard, cross: sm.cross, hose: sm.hose || 'ink', boot: sm.boot || 'leather', brace: sm.trim, door: sm.trim, lampC: SK.eyes, lamp: glow(SK.eyes[1].replace(/\d.*/, ''), 0, 1, 3) } : { ...SMITH, ...sm, ...pose.plain };
  const ox = noWeapon ? OX : OX + 20, oy = noWeapon ? OY : OY + 12, F = new Fig(72 + ox + (noWeapon ? OX : OX + 24), 68 + oy + 6).soft(), cx = 34 + ox, B = bob + oy - 5, X = lean, g0 = 62 + oy, q = Math.max(-0.45, Math.min(1.35, -cape / 6)), sway = q * 1.6, trim = M(K.trim), plate = M(K.cowl), W = SWORD[skin] || SWORD.base;
  const rimC = premium || (sm.trim && sm.trim !== 'bronze') ? RIM[K.trim] : ['gold3', 'gold5'];
  const legX = (Array.isArray(legs) ? legs : [-legs, legs]).slice();
  if (!lift[0] && !lift[1]) { const sp = 6 * Math.max(0, 1 - Math.max(Math.abs(legX[0]), Math.abs(legX[1])) / 7); legX[0] -= sp; legX[1] += sp; }
  const hx = cx + 1.4 + X * 1.15 + nod[0], hy = 17.8 + B + nod[1], phase = ph ?? cape * 0.4, d = [cos(swing), sin(swing)];
  const fs = [cx + 7.6 + X, 31.4 + B], bs = [cx - 7.8 + X, 31.6 + B], hd = [fs[0] + fh[0], fs[1] + fh[1]];
  // Where the near hand is: on the grip behind the front one, or where the pose puts it.
  const held = two && !carry && !noWeapon; let bh = held ? [hd[0] - d[0] * 5.6, hd[1] - d[1] * 5.6] : bhT ? [bs[0] + bhT[0], bs[1] + bhT[1]] : [cx - 11 + X - sway * 1.6, 45 + B];
  if (held) { const l = hyp(bh[0] - bs[0], bh[1] - bs[1]); if (l > 14.8) { const k = Math.min(5, l - 14.8); bs[0] += (bh[0] - bs[0]) / l * k; bs[1] += (bh[1] - bs[1]) / l * k * 0.6; } } // the shoulder follows a long reach
  const J = { F, cx, B, X, hx, hy, hand: carry ? bh : hd, bh, hero: 'smith', K, q, sway, ph: phase, t: phase / 4, k: 1.16, blink, swing, gown: false, slim: false, premium }; if (premium) Object.assign(J, mood(F, J.t));
  if (SK && SK.back) SK.back(J);
  // ---- the cloak: long, burnt away along its edge
  if (!SK?.noCape) capeP(F, [cx - 4.6 + X, 28 + B], 29, 9.8, phase, M(K.cape), { q: q * 0.98 + 0.26, hem: M(K.capeHem), teeth: 4, rag: 3.6, floor: g0 - 2 });
  if (SK && SK.tail) SK.tail(J);
  let w0 = 0, w1 = 0; const sword = () => { w0 = F.n; if (!noWeapon) greatsword(F, carry ? bh : hd, swing, weapon, W); w1 = F.n; };
  // An arm: mail to the elbow, then a plate vambrace that flares over the wrist, a plated fist.
  const arm = (s, h, far, side) => F.limb(() => {
    const L1 = 7.6, L2 = 7.6, e = joint(s, h, L1, L2, side), l = hyp(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], n = [-u[1], u[0]], at = (t, k = 0) => [e[0] + (h[0] - e[0]) * t + n[0] * k, e[1] + (h[1] - e[1]) * t + n[1] * k], sf = far ? 1 : 0;
    F.piece(chain([[...s, 3], [...e, 2.7]]), M(K.robe), { shift: sf }); F.fold([[s[0] - 1, s[1] + 1], lerp(s, e, 0.8)], 1);
    handP(F, h, M(K.brace), 'fist', Math.atan2(u[1], u[0]), { shift: sf + 1, k: 1.02 });
    F.piece(poly([at(0, -2.4), at(-0.18, 0), at(0, 2.4), at(0.74, 2.7), at(0.8, 0), at(0.74, -2.7)]), M(K.brace), { shift: sf, bev: 2 }); F.piece(chain([[...at(0.72, -2.4), 0.7], [...at(0.72, 2.4), 0.7]]), trim, { shift: sf, cast: 0 });
    return { e, u };
  });
  const near = !held && (!bhT || bhT[2] < 2.9 || carry), sideOf = (a, b, o) => { const s = (v) => v[1] + o * v[0]; return s(joint(a, b, 7.6, 7.6, 1)) > s(joint(a, b, 7.6, 7.6, -1)) ? 1 : -1; };
  // ---- the coat's tail, the legs in greaves, the coat's split front
  const wY = 41.6 + B, hY = 51 + oy + bob * 0.4, rm = M(K.robe), rd = M(K.robeDark);
  F.piece(poly([[cx - 5.4 + X * 0.6, wY - 1], [cx + 5.4 + X * 0.6, wY - 1], [cx + 8.4 - sway, hY - 1], [cx + 1 - sway * 2, hY + 1.6], [cx - 6 - sway * 3, hY + 2 - Math.max(0, q) * 3], [cx - 9.8 - sway * 3, hY - Math.max(0, q) * 4]]), rd, { tex: pleats(cx - sway, wY, hY + 2, 5.4, 9.4, 5, 0.2) });
  for (const [side, sw, up, kb] of [[-1, legX[0], lift[0], bend[0]], [1, legX[1], lift[1], bend[1]]]) {
    const an = [cx + side * 1.2 + sw, g0 - 2.8 - up], hp = [cx + side * 2.9 + X * 0.3, 45 + B], sf = side < 0 ? 1 : 0;
    const kn = leg(F, hp, an, { thigh: M(K.hose), boot: M(K.boot), shin: M(K.hose), foot: M(K.boot), r: [3.7, 3, 2.3], len: [9.9 + kb * 0.4, 9.9 + kb * 0.4], shift: sf, toe: 5.4, top: 0.1, sole: SK?.soles ? 'ember0' : undefined });
    F.piece(poly([[kn[0] - 2.6, kn[1] - 1.4], [kn[0] + 0.6, kn[1] - 3.4], [kn[0] + 3.4, kn[1] - 0.8], [kn[0] + 1.6, kn[1] + 2.4], [kn[0] - 1.6, kn[1] + 2]]), plate, { shift: sf, bev: 1.6 }); F.piece(chain([[an[0] - 2.4, an[1] - 3, 0.7], [an[0] + 2.2, an[1] - 3, 0.7]]), trim, { shift: sf, cast: 0 }); if (!sf) F.line([lerp(kn, an, 0.25), lerp(kn, an, 0.66)].map((v) => [v[0] - 1.2, v[1]]), 'iron2');
  }
  const pan = (x0, x1, y1, dx, sf) => { const id = F.piece(poly([[cx + x0 + X * 0.6, wY - 1], [cx + x1 + X * 0.6, wY - 1], [cx + x1 * 1.7 + dx, hY + y1 * 0.4], [cx + (x0 + x1) * 0.85 + dx, hY + y1], [cx + x0 * 1.75 + dx, hY - 0.6]]), rm, { shift: sf, bev: 2.4, tex: pleats(cx + (x0 + x1) / 2 * 1.3 + dx, wY, hY + 1, Math.abs(x1 - x0) / 2, Math.abs(x1 - x0) * 0.9, 3, 0.15) }); return id; };
  pan(2.4, 5.8, 0.6, -sway * 0.7, 1); pan(-6, -0.4, 1.2, -sway * 1.2, 0);
  // The leather apron between them, scorched at the foot.
  const sx = cx + 1.7 + X * 0.6, fl = 53.6 + oy + bob * 0.4, dx = -sway * 1.4, A = F.piece(poly([[sx - 3.4, wY], [sx + 3.4, wY], [sx + 4.4 + dx * 0.5, wY + 7], [sx + 4.4 + dx, fl - 1.8], [sx + 2.4 + dx, fl - 0.4], [sx + 1 + dx, fl - 1.8], [sx - 0.6 + dx, fl + 0.8], [sx - 2.4 + dx, fl - 0.8], [sx - 4 + dx, fl - 0.2], [sx - 4.2 + dx * 0.5, wY + 7]]), M(K.apron), { bev: 2.4 });
  F.fold([[sx - 1.6, wY + 3], [sx - 2.4 + dx, fl - 1]], 1, A); if (!SK) { const mx = sx + 0.6 + dx * 0.45; for (const y of [3.6, 6, 8.4]) { F.dot(sx - 3.6 + dx * y / 11, wY + y, 'gold2', A); F.dot(sx + 3.4 + dx * y / 11, wY + y, 'gold3', A); } F.line([[mx - 1, wY + 3.6], [mx + 1, wY + 3.6]], 'gold1', A); F.line([[mx, wY + 3.6], [mx, wY + 8]], 'gold2', A); } if (!premium) for (const [x, y] of [[-3, 9], [-2, 10], [1.6, 9.4], [2.6, 8.4], [0, 10.6], [-1, 11]]) F.dot(sx + x + dx * 0.9, wY + y, 'wood8', A);
  // ---- the breastplate, drawn in at the waist; a ridge down its middle and three slits with the fire behind them
  const ch = F.piece(poly([[cx - 8 + X, 30.6 + B], [cx - 4 + X, 27 + B], [cx + 5 + X, 27 + B], [cx + 8 + X, 30.6 + B], [cx + 7.4 + X * 0.95, 35 + B], [cx + 5.4 + X * 0.8, 39.4 + B], [cx + 1.8 + X * 0.8, 41 + B], [cx - 5 + X * 0.8, 39.2 + B], [cx - 7.2 + X * 0.95, 35 + B]], { r: 0.6 }), plate, { bev: 3.6 }); J.furnace = [cx + 1.6 + X, 35.6 + B];
  if (!SK?.noDoor) { const f = J.furnace, [a, b, c] = K.lampC; F.piece(ell([f[0], f[1]], 4.9, 4.3), trim, { bev: 1.2, cast: 0 }); F.piece(ell([f[0], f[1]], 3.7, 3.2), COAL, { flat: true, cast: 0, line: false }); // a round door in the breast, three bars, the fire behind them
    for (const [y, w] of [[-2, 1.8], [-1, 2.8], [0, 3.2], [1, 2.8], [2, 1.8]]) F.line([[f[0] - w, f[1] + y], [f[0] + w, f[1] + y]], y < 0 ? c : b); F.line([[f[0] - 1.6, f[1] + 1], [f[0] + 1.6, f[1] + 1]], a); F.dot(f[0] - 0.5, f[1], a); for (const x of [-2, 0.4, 2.6]) F.line([[f[0] + x, f[1] - 2.4], [f[0] + x, f[1] + 2.4]], 'outline'); }
  F.piece(poly([[cx - 5.2 + X * 0.8, 39 + B], [cx + 5.6 + X * 0.8, 39.2 + B], [cx + 5.4 + X * 0.7, wY + 0.6], [cx - 5.2 + X * 0.7, wY + 0.6]]), rm, { shift: 1, cast: 0 });
  // ---- belt, buckle, a pouch and the tongs
  F.piece(chain([[cx - 5.8 + X * 0.8, wY, 1.4], [cx + X * 0.8, wY + 0.7, 1.45], [cx + 5.8 + X * 0.8, wY, 1.4]]), C.leatherD); F.piece(rect(sx - 1.8, wY - 1.1, 3.6, 3.2), trim, { cast: 0 }); F.dot(sx - 0.4, wY + 0.2, 'outline');
  if (SK && SK.body) SK.body(J); else { const t = [cx - 4.6 + X * 0.7, wY + 1], u = -sway * 0.6; F.line([t, [t[0] - 1.4 + u, wY + 8]], 'iron2'); F.line([[t[0] + 1, t[1]], [t[0] + 1.6 + u, wY + 8]], 'iron4'); F.dot(t[0] - 0.4 + u, wY + 9, 'iron2'); F.dot(t[0] + 0.8 + u, wY + 9, 'iron4'); F.dot(t[0] + 0.4, wY + 4, 'iron1'); }
  if (near) { if (carry) sword(); arm(bs, bh, false, sideOf(bs, bh, -0.6)); }
  // ---- the helm: a slim iron pot with a ridge, its furnace door shut over the front, bars and fire in the window
  // Round 234: the cloak is gathered round the neck, held by a boss: over the shoulder plates while the sword trails, under the arms in a blow.
  const cowl = () => { const y = 29 + B, x = cx + X, g = F.piece(poly([[x - 6.4, y - 1.8], [x - 3, y - 3], [x + 4, y - 3], [x + 7.6, y - 1.8], [x + 7.2, y + 0.8], [x + 4.6, y + 2.8], [x + 1.4, y + 4.4], [x - 1.6, y + 3.8], [x - 5, y + 2.2], [x - 7, y + 0.4]], { r: 0.6 }), M(K.cape), { bev: 1.6 });
    F.fold([[x - 5.6, y + 0.4], [x - 1, y + 2.2], [x + 4, y + 1]], 1, g); F.fold([[x - 4.6, y - 1.4], [x + 0.4, y + 0.2], [x + 6, y - 1]], 1, g); F.piece(ell(x + 1.4, y + 3.6, 1.5, 1.5), trim, { cast: 0 }); };
  F.piece(poly([[hx - 5.4, hy + 5.6], [hx + 5.4, hy + 6], [hx + 7, hy + 10.4], [hx + 0.6, hy + 12.4], [hx - 7.6, hy + 10.2]], { r: 0.6 }), C.inkD, { bev: 1.8 }); // mail round the neck
  const over = !carry && !noWeapon && fh[1] > -4; if (!carry && !noWeapon && !over) cowl();
  // Round 235: a taller, darker helm; the nails the smith made stand out of its ridge like a mane.
  const hm = M(K.hood), h = (x, y) => [hx + x * 1.12, hy + 5 + (y - 5) * 1.12];
  if (SK ? SK.crest : true) for (const [x, y, a, l] of [[-6, -1.4, -3.02, 6.4], [-5.2, -5.4, -2.72, 8.4], [-2.6, -8, -2.36, 9.6], [1, -9, -1.98, 9]]) { const p = h(x, y), n = [-sin(a), cos(a)], id = F.piece(poly([[p[0] - n[0] * 1.9, p[1] - n[1] * 1.9], [p[0] + cos(a) * l, p[1] + sin(a) * l], [p[0] + n[0] * 1.9, p[1] + n[1] * 1.9]]), SK && SK.crest !== true ? SK.crest : C.steel, { cast: 0 }); F.fold([[p[0] + n[0] * 0.6, p[1] + n[1] * 0.6], [p[0] + cos(a) * l * 0.7, p[1] + sin(a) * l * 0.7]], 2, id); }
  const helm = F.piece(poly([h(-4.4, 6.2), h(-6.2, 1.6), h(-6.2, -3.6), h(-4, -7.4), h(0.4, -10), h(4.4, -7.2), h(6.4, -3.2), h(6.6, 1.6), h(5, 5.4), h(2.2, 7.8), h(-1.4, 7.6)], { r: 0.4 }), hm, { bev: 4.4 });
  const fc = [hx + 2.2, hy]; J.fc = fc; // the door: arched, hinged at the back, coming to a point at the chin
  F.piece(poly([[fc[0] - 5, fc[1] - 4.2], [fc[0] + 4.6, fc[1] - 4.2], [fc[0] + 4.8, fc[1] + 1.6], [fc[0] + 1.6, fc[1] + 7.4], [fc[0] - 1.6, fc[1] + 7.4], [fc[0] - 4.8, fc[1] + 3]]), M(K.door), { bev: 1.6, cast: 0, shift: premium ? 0 : 1 });
  // Round 277: one slit across and one down, fire behind both (a window with two bars: three bright blocks in a row, which were teeth on a pale helm).
  F.piece(rect(fc[0] - 4.2, fc[1] - 2.8, 8.4, 3.2), COAL, { flat: true, cast: 0 }); F.piece(rect(fc[0] - 1.6, fc[1] - 2, 4.2, 7.6), COAL, { flat: true, cast: 0, line: false });
  { const [a, b, c] = blink ? ['ink2', 'ink1', 'ink1'] : K.lampC, x0 = fc[0] - 3.4; for (let i = 0; i < 7; i++) { F.dot(x0 + i, fc[1] - 1.8, i > 1 && i < 6 ? b : c); F.dot(x0 + i, fc[1] - 0.8, i === 3 || i === 4 ? a : i > 0 && i < 6 ? b : c); } for (let i = 0; i < 5; i++) { F.dot(x0 + 3, fc[1] + 0.2 + i, i < 2 ? a : i < 4 ? b : c); F.dot(x0 + 4, fc[1] + 0.2 + i, i < 1 ? a : i < 3 ? b : c); } }
  F.dot(fc[0] - 4.4, fc[1] - 3, 'iron1'); F.dot(fc[0] - 4.4, fc[1] + 2, 'iron1');
  F.piece(chain([[...h(-6, -3.8), 0.8], [...h(0.2, -4.4), 0.85], [...h(6.2, -3.8), 0.8]]), trim, { cast: 0 }); F.line([h(0.8, -9.2), h(1.6, -5.4)], 'iron7', helm); F.line([h(-0.2, -8.8), h(0.6, -5.4)], 'iron2', helm); F.line([h(-5.6, -3), h(-5.6, 1.4)], 'iron3', helm); // brow band, the ridge, the light on its back
  if (SK && SK.head) SK.head(J);
  if (!carry) sword();
  // ---- the shoulders: three plates one under the other, sweeping out and down from the neck to a point
  const pad = (m, sf, k) => { const c = cx + X + (m < 0 ? bs[0] - cx - X + 7.8 : 0), y = 30.6 + B, p = (x, v) => [c + m * x * k, y + v]; if (SK && SK.shoulder) { J.sh = p(9, -2.4); SK.shoulder(J, m, sf); return; }
    for (let i = 2; i >= 0; i--) { const o = i * 2.6, t = i * 0.5, id = F.piece(poly([p(4 + t, -3.6 + o), p(8.4, -4 + o), p(12 - t, -1.4 + o), p(14.2 - i * 1.6, 1.4 + o), p(11 - t, 2.4 + o), p(7.6, 1.4 + o), p(4 + t, 1 + o)], { r: 0.5 }), plate, { shift: sf, bev: 2 }); if (i === 0) { if (rimC) F.line([p(4, 0.8), p(7.6, 1.2), p(11, 2.2), p(13.6, 1.4)], rimC[sf], id); F.dot(...p(8.4, -1.6), 'outline'); } } };
  arm(fs, hd, true, sideOf(fs, hd, -0.25)); pad(1, 1, 0.86); if (over) cowl(); if (!near) arm(bs, bh, false, sideOf(bs, bh, -0.3)); pad(-1, 0, 1); if (carry || noWeapon) cowl();
  if (SK && SK.hand) SK.hand(J);
  let mask = null; if (layer) { mask = new Uint8Array(F.px.length); for (let i = 0; i < mask.length; i++) mask[i] = (F.id[i] > w0 && F.id[i] <= w1) || (F.ln[i] > w0 && F.ln[i] <= w1) ? 1 : 0; }
  const out = F.frame(cx, g0); if (SK && SK.post) SK.post(J, out); if (mask) for (let i = 0; i < mask.length; i++) if (!mask[i]) out.px[i] = -1;
  out.head = [hx * F.k, hy * F.k]; return out;
}
