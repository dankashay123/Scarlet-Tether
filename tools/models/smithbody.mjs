// The Bloodsmith's body (round 232). Broad and low where the Saints are tall: a squat iron helm with a furnace door, plates
// over a leather apron, a round barred furnace let into the chest, and a hammer whose head is blood gone hard. Poses use the
// numbers of saintModel (bob, legs, lift, bend, cape, lean, nod, fh, bh, swing, blink), so the helpers in base.mjs work here.
// weapon: how far the hammer has grown (0, 1, 2); layer: draw the whole figure, keep only the hammer (sheet smithw).
import { Fig, chain, ell, poly, rect, ring, mat, glow, bands, pleats, C, leg, hand as handP, cape as capeP, joint, links, sag, sin, cos, PI, lerp, hyp } from './kit.mjs';
import { HM, SKINS, OX, OY } from './hero.mjs';

const M = (n) => { const m = typeof n === 'string' ? HM[n] : n; if (!m) throw new Error(`smith: no material ${n}`); return m; };
const BLOOD = mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), HOT = glow('blood', 0, 1, 3), COAL = mat('ink', 5, 4, 3, 1);
// What each skin's hammer is made of: cr the crystal, core its light, edge the bright line, haft, band the metal that holds the head.
export const HAMMER = {
  base: { cr: BLOOD, core: ['blood0', 'blood1'], edge: 'blood0', haft: C.iron, band: C.bronze },
  cinder: { cr: mat('blood', 2, 3, 5, 7, 8, { shiny: 1, bright: 1 }), core: ['gold0', 'ember1'], edge: 'ember0', haft: C.ironD, band: C.char, kind: 'crack' },
  anvil: { cr: C.iron, core: ['blood0', 'blood1'], edge: 'iron0', haft: C.ironD, band: C.steel, kind: 'block' },
  vein: { cr: mat('crimson', 0, 1, 3, 5, 6, { shiny: 1, bright: 1 }), core: ['blood0', 'crimson0'], edge: 'crimson0', haft: C.bone, band: C.boneD, kind: 'thorn' },
  furnace: { cr: BLOOD, core: ['gold0', 'gold1'], edge: 'blood0', haft: C.woodD, band: C.gold, kind: 'cage' },
  redchain: { cr: BLOOD, core: ['blood0', 'blood1'], edge: 'blood0', haft: C.ironD, band: C.iron, kind: 'hook' },
  apron: { cr: mat('blood', 1, 2, 4, 6, 7, { bright: 1 }), core: ['blood1', 'blood2'], edge: 'blood1', haft: C.wood, band: C.ironD },
  enlightened: { cr: mat('violet', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), core: ['white', 'violet0'], edge: 'violet0', haft: mat('ink', 8, 7, 5, 3), band: C.violet, kind: 'crack' },
  void: { cr: mat('ink', 8, 6, 4, 2), core: ['rose0', 'rose1'], edge: 'rose1', haft: C.goldD, band: C.gold, kind: 'crack' },
  psychedelic: { cr: mat('rose', 0, 1, 3, 5, 6, { shiny: 1, bright: 1 }), core: ['gold0', 'holy0'], edge: 'gold0', haft: mat('violet', 0, 1, 2, 4), band: mat('holy', 0, 2, 3, 5), kind: 'thorn' },
  dread: { cr: mat('flame', 1, 2, 4, 6, 7, { bright: 1 }), core: ['flame0', 'flame1'], edge: 'flame0', haft: C.bone, band: C.boneD, kind: 'thorn' },
  radiant: { cr: mat('gold', 0, 1, 2, 4, 6, { shiny: 1, bright: 1 }), core: ['white', 'gold0'], edge: 'white', haft: C.violet, band: C.gold, kind: 'cage' },
  divine: { cr: mat('teal', 0, 0, 2, 4, 6, { shiny: 1, bright: 1 }), core: ['white', 'teal0'], edge: 'white', haft: mat('cloth', 0, 1, 2, 4), band: C.gold, kind: 'cage' },
  demonic: { cr: C.char, core: ['gold0', 'ember1'], edge: 'ember1', haft: C.boneD, band: C.bone, kind: 'crack' },
};
export const HAFT = [16, 18.5, 21];
// The hammer, held at g, its haft along a. The head is one crystal, longer and rougher as it grows; the biggest is toothed like a saw.
function hammer(F, g, a, size, W) {
  const d = [cos(a), sin(a)], P = (l, n = 0) => [g[0] + d[0] * l - d[1] * n, g[1] + d[1] * l + d[0] * n], L = HAFT[size];
  F.piece(chain([[...P(-6), 1.3], [...P(L), 1.3]]), W.haft, { tex: bands(4, 0.6) }); F.piece(ell(P(-6.6), 1.9), W.band);
  const H = [ // the outline of the head: [along the haft, across it]
    [[-4.2, -6], [-3.4, -8.2], [2.6, -8.8], [4.6, -7], [4.2, -2.4], [3.4, 0], [4.2, 2.6], [4.4, 6.6], [2, 8.4], [-3, 7.8], [-4.4, 5.6], [-3.6, 0.2]],
    [[-4.6, -8], [-3, -11.6], [0.6, -10.4], [2.4, -13], [4.4, -8.4], [6.4, -6], [4.8, -1.6], [6.6, 1.8], [5, 5], [6.6, 9], [2.6, 10.6], [0.2, 13], [-2.6, 9.6], [-5, 7.6], [-4, 1]],
    [[-5.6, -9], [-4.4, -14], [-1, -12.8], [0.6, -17], [3.6, -13.4], [8.4, -13.8], [6.8, -9.4], [10.6, -7.4], [7.6, -4], [11.4, -0.6], [7.8, 1.8], [11, 5.4], [7.4, 7], [9.6, 11.4], [5, 11.8], [3.4, 16.4], [0, 13], [-3.6, 14.6], [-5.4, 9.6], [-5, 1.4]],
  ][size], k = W.kind === 'block' ? 0.94 : 1, pts = H.map(([l, n]) => P(L + l * k, n * k));
  const id = F.piece(poly(pts, { th: 4 }), W.cr, { bev: 3.4 }), s = 1 + size * 0.42;
  // Facets: edges that run from the middle to the corners, lit on one side.
  for (const [l, n, l2, n2, c] of [[-1, -1, 1.6, -7, W.edge], [-1, -1, -2.6, 5.4, 'outline'], [-1, -1, 2.6, 2.4, W.edge], [2.6, 2.4, 0.6, 6.8, W.edge], [1.6, -7, 3, -3, 'outline']]) F.line([P(L + l * s, n * s), P(L + l2 * s, n2 * s)], c === 'outline' ? W.cr.ramp !== 'ink' ? `${W.cr.ramp}4` : 'ink0' : c, id);
  if (W.kind === 'crack') for (const q of [[[-1, -5], [1, -2], [-0.4, 1], [1.4, 4.6]], [[1, -2], [3, 0.4]]]) F.line(q.map(([l, n]) => P(L + l * s, n * s)), W.core[1], id);
  if (W.kind === 'block') { F.piece(chain([[...P(L - 3 * s, -3.4 * s), 1], [...P(L + 3.2 * s, -3.4 * s), 1]]), W.band, { cast: 0 }); F.piece(chain([[...P(L - 3 * s, 3.4 * s), 1], [...P(L + 3.2 * s, 3.4 * s), 1]]), W.band, { cast: 0 }); F.piece(ell(P(L), 1.9 * s), HOT, { cast: 0 }); }
  if (W.kind === 'cage') for (const n of [-4.4, 0, 4.4]) F.piece(chain([[...P(L - 3.4 * s, n * s), 0.8], [...P(L + 3.6 * s, n * s), 0.8]]), W.band, { cast: 0 });
  if (W.kind === 'thorn') for (const [n, l] of [[-5, 4], [0, 5], [4.6, 4]]) F.piece(poly([P(L + 2.4 * s, (n - 1.2) * s), P(L + 2.4 * s + l, n * s), P(L + 2.4 * s, (n + 1.2) * s)]), W.cr, { cast: 0 });
  if (W.kind === 'hook') { F.piece(chain([[...P(L, 5.4 * s), 1.2], [...P(L + 1, 8.8 * s), 1.2], [...P(L - 3.4 * s, 10 * s), 1], [...P(L - 6 * s, 7.6 * s), 0.5]]), C.steel); F.piece(ring(P(L, -1), 2.2 * s, 2.2 * s, 1.2), W.band, { cast: 0 }); }
  if (W.kind !== 'cage' && W.kind !== 'block') { F.piece(chain([[...P(L - 4.2 * s, -2.2), 1.1], [...P(L - 4.2 * s, 2.2), 1.1]]), W.band); }
  const c = P(L + 0.6, -0.6); F.dot(c[0], c[1], W.core[0], id); F.dot(c[0] + 1, c[1], W.core[1], id); F.dot(c[0], c[1] + 1, W.core[1], id);
  return id;
}

export const SMITH = { apron: 'leather', robe: 'rust', robeDark: 'rustDark', hood: 'potIron', cowl: 'iron', cape: 'rustDark', capeHem: 'char', trim: 'bronze', tabard: 'leather', cross: 'bronze', hose: 'ink', boot: 'leather', brace: 'iron', door: 'potIron', lamp: HOT, lampC: ['blood0', 'blood1', 'blood2'] };

export function smithModel(pose = {}) {
  const { bob = 0, legs = 0, lift = [0, 0], bend = [0, 0], cape = 0, lean = 0, blink = false, skin = null, swing = -0.9, fh = [9, 6, 3], bh: bhT = null, ph = null, nod = [0, 0], weapon = 0, layer = false, noWeapon = false } = pose;
  const SK = skin ? SKINS[skin] : null, premium = !!(SK && SK.premium), sm = (SK && SK.mats) || {};
  // A premium skin was cut for a robe: its robe is the apron here, its hood the helm, its cowl the plates.
  const K = premium ? { ...SMITH, apron: sm.robe, robe: sm.robe, robeDark: sm.robeDark, hood: sm.hood, cowl: sm.cowl, cape: sm.cape, capeHem: sm.capeHem || sm.trim, trim: sm.trim, tabard: sm.tabard, cross: sm.cross, hose: sm.hose || 'ink', boot: sm.boot || 'leather', brace: sm.trim, door: sm.trim, lampC: SK.eyes, lamp: glow(SK.eyes[0].replace(/\d.*/, ''), 0, 1, 3) } : { ...SMITH, ...sm, ...pose.plain };
  const F = new Fig(72 + OX * 2, 68 + OY + 6).soft(), cx = 34 + OX, B = bob + OY - 5, X = lean, g0 = 62 + OY, q = Math.max(-0.45, Math.min(1.35, -cape / 6)), sway = q * 1.6, trim = M(K.trim);
  const legX = (Array.isArray(legs) ? legs : [-legs, legs]).slice();
  if (!lift[0] && !lift[1]) { const sp = 7 * Math.max(0, 1 - Math.max(Math.abs(legX[0]), Math.abs(legX[1])) / 7); legX[0] -= sp; legX[1] += sp; }
  const hx = cx + 1.8 + X * 1.15 + nod[0], hy = 20.6 + B + nod[1], phase = ph ?? cape * 0.4;
  const fs = [cx + 9.4 + X, 32.4 + B], hd = [fs[0] + fh[0], fs[1] + fh[1]], bs = [cx - 9.4 + X, 32.6 + B], bh = bhT ? [bs[0] + bhT[0], bs[1] + bhT[1]] : [cx - 12 + X - sway * 1.6, 46.6 + B];
  const J = { F, cx, B, X, hx, hy, hand: hd, bh, hero: 'smith', K, q, sway, ph: phase, blink, swing, gown: false, slim: false, premium };
  if (SK && SK.back) SK.back(J);
  // Two short flues behind the shoulders: the furnace breathes through them.
  for (const [d, h, t] of [[-9.4, 17, -0.34], [-4.6, 14.6, -0.2]]) { const p = (l) => [cx + d + X + sin(t) * l, 34 + B - cos(t) * l]; F.piece(chain([[...p(0), 2], [...p(h), 1.9]]), M(K.cowl), { shift: 1 }); F.piece(chain([[...p(h - 0.6), 2.5], [...p(h + 0.8), 2.5]]), trim); F.dot(p(h + 1)[0] - 0.5, p(h + 1)[1] - 1, 'ink1'); }
  // A scorched hide over the back, short, its edge burnt away.
  capeP(F, [cx - 4 + X, 29 + B], 20, 8.4, phase, M(K.cape), { q: q * 0.9 + 0.08, hem: M(K.capeHem), teeth: 4, rag: 3.4, floor: g0 - 4 });
  const arm = (s, h, far, side, kind) => F.limb(() => {
    const L1 = 7.6, L2 = 7.8, e = joint(s, h, L1, L2, side), l = hyp(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], n = [-u[1], u[0]], at = (t, k = 0) => [e[0] + (h[0] - e[0]) * t + n[0] * k, e[1] + (h[1] - e[1]) * t + n[1] * k], sf = far ? 1 : 0;
    F.piece(chain([[...s, 3.9], [...e, 3.4]]), M(K.robe), { shift: sf }); F.fold([[s[0] - 1, s[1] + 2], lerp(s, e, 0.8)], 1);
    F.piece(chain([[...at(0.04), 3.3], [...at(0.8), 3]]), M(K.brace), { shift: sf }); for (const t of [0.12, 0.62]) F.piece(chain([[...at(t, -3.2), 0.9], [...at(t, 3.2), 0.9]]), trim, { shift: sf, cast: 0 });
    handP(F, h, M(K.brace), kind || 'fist', Math.atan2(u[1], u[0]), { shift: sf, k: 1.22 });
    return { e, u };
  });
  const near = !bhT || bhT[2] < 2.9; // the near arm hangs in front of the apron unless it is raised past the chest (bh[2] of 3 or more)
  const sideOf = (a, b, out) => { const s = (v) => v[1] + out * v[0]; return s(joint(a, b, 7.6, 7.8, 1)) > s(joint(a, b, 7.6, 7.8, -1)) ? 1 : -1; };
  // ---- the tunic's skirt behind, legs like posts
  const wY = 43 + B, hY = 50.6 + OY + bob * 0.4;
  F.piece(poly([[cx - 7 + X * 0.6, wY - 1], [cx + 7 + X * 0.6, wY - 1], [cx + 9.4 - sway, hY], [cx + 1 - sway * 2, hY + 1.4], [cx - 9.8 - sway * 2.4, hY + 0.4 - Math.max(0, q) * 2]]), M(K.robeDark), { tex: pleats(cx - sway, wY, hY + 2, 7, 10, 6, 0.2) });
  for (const [side, sw, up, kb] of [[-1, legX[0], lift[0], bend[0]], [1, legX[1], lift[1], bend[1]]]) {
    const an = [cx + side * 1.4 + sw, g0 - 3 - up], hp = [cx + side * 3.6 + X * 0.3, 46 + B], sf = side < 0 ? 1 : 0;
    leg(F, hp, an, { thigh: M(K.hose), boot: M(K.boot), shin: M(K.hose), foot: M(K.boot), cuff: trim, knee: M(K.cowl), r: [4.4, 3.8, 3], len: [9.4 + kb * 0.4, 9.4 + kb * 0.4], shift: sf, toe: 5.8, top: 0.2, sole: SK?.soles ? 'ember0' : undefined });
    F.piece(poly([[an[0] + 2, an[1] - 1], [an[0] + 4.6, an[1] - 0.2], [an[0] + 5.8, an[1] + 2.4], [an[0] + 1.6, an[1] + 2.4]]), M(K.cowl), { shift: sf, cast: 0 }); // an iron toe
  }
  // ---- the barrel of the chest, plates riveted over it
  const ch = F.piece(poly([[cx - 10 + X, 32 + B], [cx - 6 + X, 27.6 + B], [cx + 6.4 + X, 27.6 + B], [cx + 10 + X, 32 + B], [cx + 9 + X * 0.9, 38 + B], [cx + 7 + X * 0.8, wY + 1], [cx - 7 + X * 0.8, wY + 1], [cx - 9.4 + X * 0.9, 38 + B]], { r: 0.8 }), M(K.robe), { bev: 4 });
  F.fold([[cx - 7 + X, 34 + B], [cx - 5.6 + X, 41 + B]], 1, ch);
  // The apron: a bib strapped over the shoulders, a flap to the knees, burn marks and a mended corner.
  const ap = (y) => X * 0.8 - sway * Math.max(0, (y - 43) / 12), aY = 55 + OY - 19 + bob * -0.4, A = F.piece(poly([[cx - 4.6 + X, 30.6 + B], [cx + 7.6 + X, 30.6 + B], [cx + 8 + X * 0.9, 38 + B], [cx + 7 + X * 0.8, wY], [cx + 8.4 + ap(50), 50 + B], [cx + 8 + ap(55), aY + B - 1], [cx + 2 + ap(55), aY + B + 0.8], [cx - 5.4 + ap(55), aY + B - 1.4], [cx - 6.2 + ap(50), 50 + B], [cx - 5.6 + X * 0.8, wY], [cx - 6 + X * 0.9, 38 + B]], { r: 0.5 }), M(K.apron), { bev: 3 });
  F.fold([[cx - 1.6 + ap(46), 46 + B], [cx - 2.4 + ap(54), 54 + B]], 1, A); F.fold([[cx + 4.4 + ap(47), 47 + B], [cx + 5 + ap(54), 54 + B]], 1, A);
  for (const [x, y] of [[-3, 50], [5.4, 52], [0.6, 47.6], [6, 46.4]]) { F.dot(cx + x + ap(y), y + B, 'wood8', A); F.dot(cx + x + 1 + ap(y), y + B, 'wood7', A); F.dot(cx + x + ap(y), y + 1 + B, 'wood7', A); }
  // ---- belt with tongs and a ring of nails
  F.piece(chain([[cx - 7.4 + X * 0.8, wY, 1.7], [cx + 0.6 + X * 0.8, wY + 0.9, 1.75], [cx + 7.6 + X * 0.8, wY, 1.7]]), C.leatherD); F.piece(rect(cx - 0.8 + X * 0.8, wY - 1.2, 4.4, 4), trim, { cast: 0 }); F.dot(cx + 1 + X * 0.8, wY + 0.4, 'outline');
  if (SK && SK.body) SK.body(J); else { F.line([[cx - 5 + X * 0.7, wY + 1], [cx - 6 - sway * 0.6, wY + 8]], 'iron3'); F.line([[cx - 4 + X * 0.7, wY + 1], [cx - 4.4 - sway * 0.6, wY + 8]], 'iron5'); F.line([[cx - 6 - sway * 0.6, wY + 8], [cx - 5 - sway * 0.6, wY + 10]], 'iron3'); F.line([[cx - 4.4 - sway * 0.6, wY + 8], [cx - 5 - sway * 0.6, wY + 10]], 'iron5'); }
  // ---- the furnace in the chest: a ring of brass bolted through the plate, bars, and the light behind them
  const f = [cx + 1.6 + X, 39.2 + B]; F.piece(ell(f, 6.8, 6.6), trim, { bev: 2.4 }); F.piece(ell(f, 4.9, 4.7), COAL, { flat: true, cast: 0, line: 'outline' }); F.piece(ell([f[0], f[1] + 0.8], 4.2, 3.6), M(K.lamp), { cast: 0, line: false });
  for (const d of [-2, 0, 2]) F.line([[f[0] + d - 0.5, f[1] - 4.4], [f[0] + d - 0.5, f[1] + 4]], 'iron6'); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.5; F.dot(f[0] + cos(a) * 5.6 - 0.5, f[1] + sin(a) * 5.4 - 0.5, 'outline'); }
  J.furnace = f;
  if (near) arm(bs, bh, false, sideOf(bs, bh, -0.6));
  // ---- the head: a squat iron pot between the shoulders
  const hm = M(K.hood), helm = F.piece(poly([[hx - 7.4, hy + 6.6], [hx - 8.2, hy - 1], [hx - 7, hy - 5.6], [hx - 3.4, hy - 7.6], [hx + 3.4, hy - 7.6], [hx + 7, hy - 5.4], [hx + 8, hy - 0.6], [hx + 7.4, hy + 6.6], [hx + 1, hy + 8]], { r: 0.6 }), hm, { bev: 4 });
  F.piece(chain([[hx - 7.6, hy - 3.4, 0.95], [hx + 0.6, hy - 4.6, 1], [hx + 7.4, hy - 3.2, 0.95]]), trim, { cast: 1 }); for (const d of [-5.4, -1.6, 2.6, 6]) F.dot(hx + d - 0.5, hy - 4.4 - (1 - Math.abs(d) / 8), 'outline', undefined);
  const fc = [hx + 1.9, hy + 1.8]; J.fc = fc; // the door: hinged at the back, a latch in front, bars in its window
  F.piece(rect(fc[0] - 5.6, fc[1] - 4.2, 11, 8.8, 0.7), M(K.door), { shift: 1, bev: 1.4 }); F.piece(rect(fc[0] - 4, fc[1] - 2.8, 7.8, 5.8, 0.3), COAL, { flat: true, cast: 0 });
  if (!blink) F.piece(rect(fc[0] - 3.6, fc[1] - 1, 7, 3.6), M(K.lamp), { cast: 0, line: false, flat: true });
  { const [a, b, c] = blink ? ['ink2', 'ink1', 'ink1'] : K.lampC; for (let i = 0; i < 7; i++) { F.dot(fc[0] - 3.6 + i, fc[1] + 1.8, i % 3 === 1 ? a : b); F.dot(fc[0] - 3.6 + i, fc[1] + 0.8, i % 3 ? b : c); F.dot(fc[0] - 3.6 + i, fc[1] - 0.2, i % 2 ? c : b); } }
  for (const d of [-1.9, 0.5, 2.9]) F.line([[fc[0] + d - 0.5, fc[1] - 2.8], [fc[0] + d - 0.5, fc[1] + 2.8]], 'iron6');
  for (const y of [-2.6, 2.2]) F.piece(rect(fc[0] - 7.4, fc[1] + y - 0.8, 2.8, 1.8), trim, { cast: 0 }); F.piece(rect(fc[0] + 4.6, fc[1] - 0.8, 2, 2.2), trim, { cast: 0 });
  // What the helm sits in, and the shoulders: two lames each.
  F.piece(poly([[hx - 7.6, hy + 6], [hx + 0.6, hy + 8.2], [hx + 8, hy + 6], [hx + 8.6, hy + 9], [hx + 0.8, hy + 10.6], [hx - 8.4, hy + 9.2]], { r: 0.8 }), M(K.robe), { bev: 1.6 }); F.fold([[hx - 5, hy + 8], [hx + 0.6, hy + 9.2], [hx + 5.6, hy + 8]], 1); F.piece(poly([[hx - 8, hy + 6.4], [hx - 5, hy + 8], [hx - 9 - Math.max(0, q) * 6, hy + 15 - Math.max(0, q) * 5], [hx - 12 - Math.max(0, q) * 7, hy + 13.4 - Math.max(0, q) * 6]]), M(K.robe), { shift: 1 }); // a rag round the neck against the sparks
  if (SK && SK.head) SK.head(J);
  const pad = (x, y, w, sf) => { F.piece(ell([x, y + 2.8], w * 0.94, 3), M(K.cowl), { shift: sf + 1 }); F.piece(ell([x, y], w, 3.7), M(K.cowl), { shift: sf }); F.line([[x - w + 1.4, y + 2.2], [x, y + 3.4], [x + w - 1.4, y + 2.2]], sf ? 'iron6' : 'iron5'); F.line([[x - w * 0.5, y - 1.8], [x + w * 0.1, y - 2.8], [x + w * 0.7, y - 1.2]], sf ? 'iron5' : 'iron4'); F.dot(x + w * 0.5, y + 0.6, 'iron7'); };
   const w0 = F.n; if (!noWeapon) hammer(F, hd, swing, weapon, HAMMER[skin] || HAMMER.base); const w1 = F.n;
  if (!near) { pad(cx - 10.4 + X, 31.6 + B, 5, 0); arm(bs, bh, false, sideOf(bs, bh, -0.3)); }
  arm(fs, hd, false, sideOf(fs, hd, -0.25)); pad(cx + 10.8 + X, 31.6 + B, 4.4, 1); if (near) pad(cx - 10.4 + X, 31.6 + B, 5, 0);
  if (SK && SK.hand) SK.hand(J);
  let mask = null; if (layer) { mask = new Uint8Array(F.px.length); for (let i = 0; i < mask.length; i++) mask[i] = (F.id[i] > w0 && F.id[i] <= w1) || (F.ln[i] > w0 && F.ln[i] <= w1) ? 1 : 0; }
  const out = F.frame(cx, g0); if (mask) for (let i = 0; i < mask.length; i++) if (!mask[i]) out.px[i] = -1;
  out.head = [hx * F.k, hy * F.k]; return out;
}
