// The three heroes and everyone built on their body (the Husk, the Lost Saint). Round 193: drawn in separate inked
// pieces (tools/ink.mjs, kit.mjs) instead of one sculpted lump: cape, coat tails, legs, coat panels, tabard, belt, mantle,
// hood, face, arms, weapon, each with its own outline. Poses keep the old numbers (feet at y 62, body centre at cx).
//   HEROES[id]: a body (mats, eyes, gown, slim, face); SKINS[id]: a set's cloth plus its own pieces; PREMIUM: shop skins.
// A body or a skin may carry hooks, each given J (the figure and where its parts are): back (behind the cape), body
// (over the coat), head (over the hood), hand (over the front hand).
import { Fig, chain, ell, poly, rect, ring, mat, glow, bands, pleats, C, leg, hand as handP, robe, cape as capeP, joint, wing, links, sag, candle, sin, cos, PI, lerp, hyp } from './kit.mjs';
import { setModelK } from '../sdf.mjs';
import { smithModel } from './smithbody.mjs';
import { slingModel } from './slingbody.mjs';

export const OX = 22, OY = 24; // room round the old 72 x 68 frame for capes, wings and blades
const UP = 5; // how much longer the legs are than in the first model (round 193)
// Cloth and metal by the names the skins use.
export const HM = {
  crimson: C.crimson, crimsonDark: C.crimsonD, cloth: C.white, shroud: C.brown, leather: C.leather, gold: C.gold, iron: C.iron, wood: C.wood, void: mat('ink', 6, 5, 3, 1), ink: C.inkD, inkRobe: mat('ink', 8, 7, 5, 3),
  helm: mat('iron', 1, 3, 4, 6, 7, { shiny: 1 }), slateDark: C.slateD, slateRobe: C.slate, stone: C.stoneD, flag: mat('flag', 0, 1, 3, 5), silver: C.steel, steel: C.iron, sandRobe: C.linen, cream: C.cream, creamDark: C.creamD, mossRobe: C.moss, mossDark: C.mossD,
  brickRobe: C.brick, roofDark: mat('roof', 2, 4, 5, 7), tealRobe: C.teal, tealDark: C.tealD, bronze: C.bronze, blueRobe: mat('holy', 5, 6, 7, 8), blueDark: mat('holy', 7, 7, 8, 8), glassRobe: mat('holy', 0, 2, 4, 6), violetRobe: C.violet, violetDark: C.violetD, violet: mat('violet', 0, 1, 2, 4),
  rotRobe: C.rotD, smoulder: C.ember, rust: C.rust, rustDark: mat('roof', 2, 4, 5, 7), char: C.char, potIron: mat('iron', 2, 3, 5, 7, 8, { shiny: 1 }), vial: C.flame, shardGlow: C.spirit, rose: C.rose, roseGlow: glow('rose', 0, 2, 4), tealGlow: glow('teal', 0, 1, 3), white: mat('cloth', 0, 0, 1, 3), charred: C.char, molten: mat('ember', 1, 2, 4, 6), horn: C.boneD,
  psyRed: mat('crimson', 0, 1, 2, 4), psyOrange: mat('ember', 0, 2, 3, 5), psyGold: mat('gold', 0, 1, 2, 4), lime: mat('flame', 0, 2, 3, 5), psyBlue: mat('holy', 0, 2, 3, 5), psyViolet: mat('violet', 0, 1, 2, 4), psyRose: mat('rose', 0, 1, 2, 4),
  skin: C.skin, duskRobe: mat('stone', 3, 5, 6, 8), duskScarf: mat('stone', 0, 1, 3, 5), duskFlap: mat('stone', 1, 2, 4, 6), husk: C.stone, huskDark: C.stoneD, huskTrim: C.creamD, lostRobe: C.brick, lostDark: mat('roof', 3, 5, 6, 8), lostTrim: C.goldD, sackRobe: C.creamD, sackDark: C.brownD, sackHood: C.sand, hoop: C.rust, oilskin: mat('sea', 4, 5, 6, 8), oilDark: mat('slate', 4, 5, 6, 8), oilCape: mat('sea', 5, 6, 7, 8), buoy: C.rust, netCord: C.rope, panes: mat('crimson', 3, 4, 6, 7), panesDark: mat('ink', 7, 6, 4, 2), lead: C.ironD, halo: mat('gold', 0, 0, 1, 3), ember: C.ember,
  // Round 239, the orchard's: bark, old wood split to its red heart, dead leaves, straw, waxed cloth.
  bark: mat('shroud', 2, 3, 5, 6), barkDark: mat('shroud', 4, 5, 6, 8), barkPlate: mat('shroud', 0, 2, 4, 6, 7), redLeaf: mat('blood', 1, 2, 4, 6), oxblood: mat('roof', 3, 4, 6, 7), heart: mat('crimson', 1, 2, 4, 6), straw: mat('sand', 1, 2, 4, 5), waxed: mat('gold', 4, 5, 6, 8), pineRobe: mat('pine', 3, 4, 6, 7), pineDark: mat('pine', 5, 6, 7, 8), veil: mat('sand', 1, 2, 4, 6),
};
const VOID = mat('ink', 0, 0, 0, 0, 0);
// A red leaf from its stem at (x, y), lying along a.
const leafP = (F, x, y, a, l = 5.4, M0 = HM.redLeaf) => { const c = Math.cos(a), n = Math.sin(a), p = (u, v) => [x + c * u - n * v, y + n * u + c * v], id = F.piece(poly([p(0, 0), p(l * 0.42, -l * 0.36), p(l, 0), p(l * 0.42, l * 0.36)]), M0, { cast: 0, bev: 1.2 }); F.line([p(0.6, 0), p(l * 0.75, 0)], 'blood6', id); };
const M = (n) => { const m = HM[n]; if (!m) throw new Error(`hero: no material ${n}`); return m; };
// A trim colour for a one-pixel line, from a material's name.
const TRIM = { creamDark: ['bone2', 'bone4'], cream: ['bone1', 'bone3'], gold: ['gold1', 'gold3'], silver: ['iron0', 'iron2'], leather: ['wood1', 'wood3'], wood: ['wood1', 'wood3'], iron: ['iron1', 'iron3'], bronze: ['gold2', 'gold4'], smoulder: ['ember0', 'ember2'], shardGlow: ['violet0', 'violet2'], violet: ['violet0', 'violet2'], vial: ['flame0', 'flame2'], molten: ['ember1', 'ember3'], roseGlow: ['rose0', 'rose2'], psyGold: ['gold0', 'gold2'], duskScarf: ['stone1', 'stone3'], slateDark: ['slate1', 'slate3'], huskTrim: ['bone2', 'bone4'], hoop: ['roof0', 'roof2'], netCord: ['sand1', 'sand3'], lead: ['iron2', 'iron4'], lostTrim: ['gold2', 'gold4'], straw: ['sand1', 'sand3'], waxed: ['gold3', 'gold5'], bark: ['shroud1', 'shroud4'], heart: ['crimson0', 'crimson2'], crimson: ['crimson1', 'crimson3'] };
export const trimC = (n) => TRIM[n] || ['gold1', 'gold3'];

// ------------------------------------------------------------------- eyes ---
// No Saint has a face (the owner's rule): the hood holds darkness and two faint lights, a shape for each class.
const GLINT = {
  saint: [['b....b', 'cb..bc'], ['ab.......ba', '.bab...bab.', '..cb...bc..']],
  vesper: [['b...b', 'cb.bc'], ['ab.....ba', '.bb...bb.', '..c...c..']],
  anchoress: [['b..b', 'c..c'], ['.a...a.', '.b...b.', '.b...b.', '.c...c.']],
  husk: [['b...', 'c..c'], ['bb.....', 'cb...c.', '.c...c.']],
  unsent: [['b.b.b', 'c.c.c'], ['a..a..a', 'b..b..b', 'b..b..b', 'c.....c']],
  harbour: [['.bb..', 'c..bb'], ['.aab....', 'b...b...', '...b...b', '....baa.']],
  glass: [['a..', '.b.', '.bc'], ['a....', 'ab...', '.a..b', '.bb..', '..b..', '...c.', 'c..c.']],
  lost: [['b...b', 'b...b', 'c....'], ['a.....a', 'b.....b', 'b.....b', 'c.....c', 'c......']],
};
const glint = (F, fc, kind, [a, b, c], blink) => { const big = F.k > 1.2, r = GLINT[kind][big ? 1 : 0], w = r[0].length; if (blink) return; F.raw(fc[0] - (w / 2 - 0.5) / F.k, fc[1] - (r.length / 2 + (big ? 0 : 0.6)) / F.k, r, { a, b, c }); };

// ------------------------------------------------------------------- body ---
const pickJoint = (a, b, l1, l2, out) => { const p = joint(a, b, l1, l2, 1), q = joint(a, b, l1, l2, -1), s = (v) => v[1] + out * v[0]; return s(p) > s(q) ? 1 : -1; };
export function saintModel(pose = {}) {
  // reach: the front arm thrust forward (cast); haloAt: [dx, dy] knocks the halo loose; ph: the cape's ripple (0 to 4).
  const { bob = 0, legs = 0, lift = [0, 0], bend = [0, 0], cape = 0, lean = 0, aim = 0, blink = false, halo = 0, skin = null, reach = 0, haloAt = null, hero = null, swing = 0, swing2 = 2.2, fh = null, bh: bhT = null, ph = null, nod = [0, 0] } = pose; // nod: the head thrown ahead of (or behind) the shoulders, and dropped
  if (hero === 'smith') return smithModel(pose); // round 232: the Bloodsmith has a body of his own
  if (hero === 'sling') return slingModel(pose); // round 252: so has the Ossuarist
  const HR = hero ? HEROES[hero] : null, SK = skin ? SKINS[skin] : null, premium = !!(SK && SK.premium), kit = !HR ? 'saint' : HR.kit || null, bare = !(HR && HR.noSkin) && !premium && !kit; // round 234: kit, the armour only this class wears
  const K = { robe: 'crimson', robeDark: 'crimsonDark', tabard: 'cloth', hose: 'shroud', boot: 'leather', trim: 'gold', hood: 'crimson', cowl: 'crimson', cape: 'crimsonDark', capeHem: 'gold', cross: 'crimson', ...(kit === 'saint' ? { plate: 'steel', hand: 'cream', brace: 'leather' } : {}), ...(HR ? HR.mats : {}), ...(SK ? { ...(premium ? { plate: SK.mats.trim, hand: SK.mats.trim, brace: SK.mats.robeDark } : {}), ...SK.mats } : {}) };
  const gown = !!(HR && HR.gown), slim = !!(HR && HR.slim), handM = bare ? C.skin : M(K.hand || K.boot), plate = kit ? M(K.plate) : null, brace = M(K.brace || (bare ? 'leather' : K.trim));
  const legX = (Array.isArray(legs) ? legs : [-legs, legs]).slice();
  if (!lift[0] && !lift[1]) { const sp = (gown ? 0 : slim ? 6.6 : 6) * Math.max(0, 1 - Math.max(Math.abs(legX[0]), Math.abs(legX[1])) / 7); legX[0] -= sp; legX[1] += sp; }
  const F = new Fig(72 + OX * 2, 68 + OY + 6).soft(), cx = 34 + OX, B = bob + OY - UP, X = lean, g0 = 62 + OY, q = Math.max(-0.45, Math.min(1.35, -cape / 6)), sway = q * 1.6, [tr, trD] = trimC(K.trim);
  const hx = cx + 1.6 + X * 1.15 + nod[0], hy = 20 + B + nod[1];
  // The front hand: raised in a casting gesture (the crossbow floats, guided by it), or a hand target (fh).
  const fs = [cx + 5.6 + X, 31.4 + B], hd = fh ? [fs[0] + fh[0], fs[1] + fh[1]] : [cx + 11.6 + X + reach * 4, 33.6 + B + aim - reach * 1.8];
  // Round 206: he stands turned three quarters toward us, so this is his near arm: its shoulder lies on the chest under the
  // mantle and the arm passes in front of the coat (it used to start behind his back).
  const bs = [cx - 4.7 + X, 31.6 + B], bh = bhT ? [cx - 6 + X + bhT[0], 31.4 + B + bhT[1]] : [cx - 6.6 + X - sway * 2, 43.4 + B - Math.abs(sway)];
  const J = { F, cx, B, X, hx, hy, hand: hd, bh, hero, K, q, sway, ph: ph ?? cape * 0.4, blink, swing, swing2, gown, slim, premium, crown: !!SK?.crown, own: !!SK?.back };
  if (HR && HR.back) HR.back(J); if (SK && SK.back) SK.back(J);
  const HM0 = haloAt ? null : [hx - 0.6, hy - 13.6 + halo * 0.7], hasHalo = !SK?.crown && !(HR && HR.noHalo), hM = M((HR && HR.halo) || 'halo');
  // The cape streams out as he moves (cape -9 at a dash, +3 knocked back).
  capeP(F, [cx - 3 + X, 29 + B], gown ? 27 : 28, gown ? 5.6 : 6.2, J.ph, M(K.cape), { q: q * 1.05 + 0.1, hem: M(K.capeHem), teeth: SK?.rag || HR?.rag ? 4 : 3, rag: HR?.rag || 2, floor: g0 - 1.6 });
  // ---- arms
  const bell = gown ? 3.9 : 0;
  const arm = (s, h, far, side, near) => {
    const L1 = 7.4, L2 = 7.2, e = joint(s, h, L1, L2, side), l = hyp(h[0] - e[0], h[1] - e[1]) || 1, u = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], n = [-u[1], u[0]], wr = [h[0] - u[0] * 1.6, h[1] - u[1] * 1.6], sf = far ? 1 : 0, sl = M(far || (kit === 'vesper' && !near) ? K.robeDark : K.robe), at = (t, k = 0) => [e[0] + (wr[0] - e[0]) * t + n[0] * k, e[1] + (wr[1] - e[1]) * t + n[1] * k];
    if (!gown) {
      F.piece(chain([[...at(0.1), 2.1], [...wr, 1.7]]), brace, { shift: sf }); if (kit === 'vesper') for (const t of [0.24, 0.46, 0.68, 0.9]) F.line([at(t, -2), at(t + 0.1, 2)], far ? 'outline' : 'wood7'); else for (const t of [0.42, 0.78]) F.line([at(t, -1.8), at(t, 1.8)], far ? 'wood6' : t > 0.6 ? trD : 'wood5');
      handP(F, h, handM, fh || far ? 'fist' : 'open', Math.atan2(u[1], u[0]), { shift: sf, k: 0.95 });
      F.piece(chain([[...s, 2.9], [...e, 2.7]]), sl, { shift: sf }); if (kit === 'saint') { // a wide turned cuff at the elbow, piped along both edges
        const c = F.piece(poly([at(-0.16, -2.8), at(-0.16, 2.8), at(0.3, 3.5), at(0.3, -3.5)], { r: 0.3 }), M(K.robeDark), { shift: sf, bev: 1.4 }); F.line([at(0.26, -3.2), at(0.26, 3.2)], sf ? trD : tr, c); } else F.piece(chain([[...at(0.02, -2.7), 1], [...at(0.02, 2.7), 1]]), M(K.trim), { shift: sf, cast: 0 }); F.fold([[s[0] - 1, s[1] + 1], lerp(s, e, 0.85)], 1);
    } else {
      handP(F, h, handM, far ? 'fist' : 'open', Math.atan2(u[1], u[0]), { shift: sf, k: 0.9 });
      F.piece(chain([[...s, 2.6], [...e, 2.4]]), sl, { shift: sf }); const b = at(0.86); if (kit) F.piece(poly([[b[0] - n[0] * 2.4 - u[0], b[1] - n[1] * 2.4 - u[1]], [b[0] + n[0] * 3.4 - u[0], b[1] + n[1] * 3.4 - u[1]], [b[0] + n[0] * 3.2 + u[0] * 1.6, b[1] + n[1] * 3.2 + u[1] * 1.6 + 1.8], [b[0] - n[0] * 1.6 + u[0], b[1] - n[1] * 1.6 + u[1]]], { r: 0.4 }), M(K.cowl), { shift: sf + 1 }); F.piece(poly([at(-0.1, -2.3), at(-0.1, 2.3), [b[0] + n[0] * bell, b[1] + n[1] * bell + 0.8], [b[0] - n[0] * bell * 0.6, b[1] - n[1] * bell * 0.6]], { r: 0.5 }), sl, { shift: sf }); F.line([[b[0] + n[0] * bell, b[1] + n[1] * bell + 0.8], [b[0] - n[0] * bell * 0.6, b[1] - n[1] * bell * 0.6]], tr);
    }
    return { e, u };
  };
  const backFront = bhT && bhT[2] >= 2.9, bSide = pickJoint(bs, bh, 7.4, 7.2, backFront ? -0.2 : -0.6), drawBack = () => { if (HR && HR.weapon2) HR.weapon2(J); arm(bs, bh, false, bSide, true); };
  // ---- coat tail, legs, coat
  const hem = gown ? 60.8 : slim ? 50.6 : 52.8, hY = hem + OY - (gown ? 0 : 3.4) + bob * 0.4, wY = 41 + B, rm = M(K.robe), rd = M(K.robeDark), bw = slim ? 4.7 : 5;
  if (!gown) {
    F.piece(poly([[cx - 5 + X * 0.6, wY], [cx + 5 + X * 0.6, wY], [cx + 7.4 - sway, hY - 1], [cx + 1 - sway * 2, hY + 1.6], [cx - 5.4 - sway * 3, hY + 2 - Math.max(0, q) * 3], [cx - 9.4 - sway * 3, hY - Math.max(0, q) * 4]]), rd, { tex: pleats(cx - sway, wY, hY + 2, 5, 9, 5, 0.2) });
    for (const [side, sw, up, kb] of [[-1, legX[0], lift[0], bend[0]], [1, legX[1], lift[1], bend[1]]]) {
      const an = [cx + side * 1 + sw, g0 - 2.7 - up], hp = [cx + side * 2.6 + X * 0.3, 44.6 + B], sf = side < 0 ? 1 : 0;
      const kn = leg(F, hp, an, { thigh: M(K.hose), boot: M(K.boot), shin: M(K.hose), foot: M(K.boot), cuff: M(K.trim), r: [3.5, 2.8, 2.2], len: [10 + kb * 0.4, 10 + kb * 0.4], shift: sf, toe: 4.8, top: 0.14, sole: SK?.soles ? 'ember0' : undefined });
      if (kit === 'saint') { // a knee cop and a shin plate strapped over the boot
        const a = lerp(kn, an, 0.3), b = lerp(kn, an, 0.82); F.piece(poly([[a[0] - 0.6, a[1]], [a[0] + 2.8, a[1] - 0.4], [b[0] + 2.5, b[1]], [b[0] + 1, b[1] + 1.4], [b[0] - 0.2, b[1]]], { r: 0.3 }), plate, { shift: sf, bev: 1.4 }); F.line([[a[0] + 0.6, a[1] + 0.6], [b[0] + 0.6, b[1] - 0.4]], plate.t[sf ? 2 : 1]); F.line([[lerp(a, b, 0.55)[0] - 3, lerp(a, b, 0.55)[1]], [lerp(a, b, 0.55)[0] - 0.8, lerp(a, b, 0.55)[1]]], 'outline');
        F.piece(poly([[kn[0] - 1.6, kn[1] - 1], [kn[0] + 1, kn[1] - 2.6], [kn[0] + 3.4, kn[1] - 0.4], [kn[0] + 1.4, kn[1] + 2.2], [kn[0] - 1.2, kn[1] + 1.6]]), plate, { shift: sf, bev: 1.4 }); F.dot(kn[0] + 0.8, kn[1] - 0.6, sf ? trD : tr); F.dot(kn[0] - 0.4, kn[1] - 1.2, plate.t[sf ? 1 : 0]);
      } else if (kit === 'vesper') { // straps wound up the shin; on the near thigh a knife in its sheath
        for (const t of [0.34, 0.56, 0.78]) { const a = lerp(kn, an, t); F.line([[a[0] - 2.6, a[1] + 0.8], [a[0] + 2.6, a[1] - 0.6]], sf ? 'wood7' : 'wood2'); }
        if (side < 0) { const a = lerp(hp, kn, 0.62); F.piece(chain([[a[0] - 3.4, a[1] - 0.6, 0.9], [a[0] + 3, a[1] + 0.2, 0.9]]), C.leather, { cast: 0 }); F.piece(chain([[a[0] - 2.6, a[1] - 1.6, 1.2], [a[0] - 2, a[1] + 4.4, 0.7]]), C.leatherD, { cast: 0 }); F.dot(a[0] - 3, a[1] - 3.6, 'iron0'); F.dot(a[0] - 3, a[1] - 2.6, 'gold2'); }
      } else F.line([[an[0] - 1.6, an[1] - 3], [an[0] + 1.4, an[1] - 3]], sf ? trD : tr);
    }
    // The coat's front panels hang either side of the tabard.
    const pan = (x0, x1, y1, dx, sf) => { const id = F.piece(poly([[cx + x0 + X * 0.6, wY - 1], [cx + x1 + X * 0.6, wY - 1], [cx + x1 * (slim ? 1.5 : 1.75) + dx, hY + y1 * 0.4], [cx + (x0 + x1) * 0.85 + dx, hY + y1], [cx + x0 * (slim ? 1.7 : 1.8) + dx, hY - 0.6]]), rm, { shift: sf, bev: 2.4, tex: pleats(cx + (x0 + x1) / 2 * 1.3 + dx, wY, hY + 1, Math.abs(x1 - x0) / 2, Math.abs(x1 - x0) * 0.9, 3, 0.15) }); F.line([[cx + x1 * (slim ? 1.5 : 1.75) + dx, hY + y1 * 0.4 - 1.6], [cx + (x0 + x1) * 0.85 + dx, hY + y1 - 1.6], [cx + x0 * (slim ? 1.7 : 1.8) + dx, hY - 2.2]], tr, id); return id; };
    pan(2.2, 5.4, 0.8, -sway * 0.7, 1); pan(-5.6, 0.2, 1.4, -sway * 1.2, 0);
  } else {
    const st = (legX[1] - legX[0]) * 0.14; F.piece(poly([[cx + 1 + legX[1] * 0.6, g0 - 3], [cx + 5 + legX[1] * 0.6, g0 - 3], [cx + 8 + legX[1] * 0.6, g0 - 0.4], [cx + 1 + legX[1] * 0.6, g0 - 0.4]]), M(K.boot));
    robe(F, cx + X * 0.4, wY - 2, g0 - 0.8, 5, 9.6 + Math.abs(st), rd, { n: 6, trim: M(K.trim), sway: -sway * 0.8 - st }); const o = robe(F, cx + X * 0.4, wY - 2, g0 - 7, 5.2, 9 + Math.abs(st) * 0.6, rm, { n: 6, jag: 0, sway: -sway * 0.7 - st, ph: 0.25 }); F.line([[cx - 8 - sway * 0.6 - st, g0 - 9.4], [cx - sway * 0.6 - st, g0 - 8.2], [cx + 8 - sway * 0.6 - st, g0 - 9.4]], tr, o); if (kit) for (let i = -8; i <= 8; i += 3) F.dot(cx + i - sway * 0.7 - st, g0 - 4.6 - Math.abs(i) * 0.06, i % 2 ? tr : trD);
  }
  // ---- chest: a buttoned coat (or a laced bodice), a strap across it
  const ch = F.piece(poly([[cx - 7 + X, 31 + B], [cx - 3.6 + X, 28 + B], [cx + 4.4 + X, 28 + B], [cx + 7 + X, 31 + B], [cx + 5.8 + X, 36 + B], [cx + bw + X * 0.8, wY + 0.6], [cx - bw + X * 0.8, wY + 0.6], [cx - 6.2 + X, 36.4 + B]], { r: 0.8 }), rm, { bev: 3.6 });
  F.fold([[cx - 4.4 + X, 34 + B], [cx - 3 + X, 40 + B]], 1, ch); F.line([[cx + 2 + X, 31 + B], [cx + 1.8 + X * 0.8, wY]], 'outline', ch);
  if (kit === 'saint') { // the stole: two bands from the neck to the belt, a row of buttons between them
    for (const [x0, x1, sf] of [[-3.6, -2, 0], [4.4, 4.2, 1]]) { const id = F.piece(poly([[cx + x0 - 1.4 + X, 29 + B], [cx + x0 + 1.4 + X, 29 + B], [cx + x1 + 1.4 + X * 0.8, wY], [cx + x1 - 1.4 + X * 0.8, wY]]), M(K.tabard), { shift: sf, cast: 0, bev: 1.4 }); F.line([[cx + x0 + 1 + X, 31 + B], [cx + x1 + 1 + X * 0.8, wY]], sf ? trD : tr, id); }
    for (let i = 0; i < 4; i++) F.dot(cx + 1 + X * 0.9, 33 + B + i * 2, tr, ch);
  } else if (kit === 'vesper') { // a cuirass of hard leather laced up the middle
    const cu = F.piece(poly([[cx - 6 + X, 31 + B], [cx - 3 + X, 28.4 + B], [cx + 4 + X, 28.4 + B], [cx + 6.2 + X, 31 + B], [cx + 5 + X * 0.9, 36.4 + B], [cx + 4.8 + X * 0.8, wY], [cx + 1.6 + X * 0.8, wY + 1.6], [cx - 4.8 + X * 0.8, wY], [cx - 5.4 + X * 0.9, 36.4 + B]], { r: 0.5 }), plate, { bev: 2.8 }); F.line([[cx - 4.6 + X, 36.4 + B], [cx + 4.4 + X, 36.4 + B]], 'outline', cu); for (let i = 0; i < 4; i++) { F.dot(cx + 1 + X, 32 + B + i * 2.2, 'bone1', cu); F.dot(cx + 2.6 + X, 33 + B + i * 2.2, 'bone2', cu); }
  } else if (kit === 'anchoress') { // a bodice laced with silver under a gorget with one stone
    const bo = F.piece(poly([[cx - 4 + X, 30 + B], [cx + 5 + X, 30 + B], [cx + 4.2 + X * 0.9, 36 + B], [cx + 4.4 + X * 0.8, wY], [cx + 1.6 + X * 0.8, wY + 1.4], [cx - 4 + X * 0.8, wY], [cx - 4 + X * 0.9, 36 + B]]), M(K.tabard), { bev: 2, cast: 0 }); for (let i = 0; i < 4; i++) { F.dot(cx - 0.4 + X * 0.9, 34 + B + i * 2, tr, bo); F.dot(cx + 2.6 + X * 0.9, 34 + B + i * 2, tr, bo); F.dot(cx + 1 + X * 0.9, 35 + B + i * 2, trD, bo); }
  } else if (gown) for (let i = 0; i < 4; i++) { F.dot(cx + 0.6 + X, 33 + B + i * 2, tr, ch); F.dot(cx + 3 + X, 33 + B + i * 2, tr, ch); } else for (let i = 0; i < 4; i++) F.dot(cx + 3.4 + X, 32.6 + B + i * 2.2, tr, ch);
  if (!slim && !gown && !kit && !premium && !(HR && HR.noStrap)) { F.piece(chain([[cx - 6.4 + X, 31 + B, 1.1], [cx + 4.6 + X * 0.8, wY - 0.4, 1.1]]), C.leather, { cast: 1 }); for (const t of [0.25, 0.5, 0.75]) F.dot(cx - 6.4 + X + 11 * t, 31 + B + 9.4 * t, tr); }
  // ---- the tabard flap, its hem and its cross
  const sx = cx + 1.8 + X * 0.6, fl = (gown ? 55 : slim ? 50 : 52) + OY + bob * 0.4, tw = gown ? 2.7 : 3, dx = -sway * 1.4;
  const tb = F.piece(poly([[sx - tw + 0.4, wY], [sx + tw - 0.4, wY], [sx + tw + 0.5 + dx * 0.5, wY + 7], [sx + tw + 0.5 + dx, fl - 1.4], [sx + 0.2 + dx, fl + 1.4], [sx - tw - 0.2 + dx, fl - 1.4], [sx - tw + dx * 0.5, wY + 7]]), M(K.tabard), { bev: 2 });
  F.line([[sx - tw + dx, fl - 3.2], [sx + 0.2 + dx, fl - 0.6], [sx + tw + 0.4 + dx, fl - 3.2]], tr, tb); { const [c1, c2] = K.cross === K.tabard ? trimC(K.trim) : trimC(K.cross), y = wY + 5, x = Math.round(sx + dx * 0.5) - 1; if (kit && !slim) { F.line([[sx - tw + 0.6 + dx * 0.3, wY + 2], [sx - tw + dx, fl - 3.6]], trD, tb); F.line([[sx + tw - 0.4 + dx * 0.3, wY + 2], [sx + tw + 0.2 + dx, fl - 3.6]], trD, tb); F.stamp(x, y - 1, ['.a.', '.a.', 'aaa', '.a.', '.b.', '.b.'], { a: c1, b: c2 }, { on: tb }); } else if (!slim) F.stamp(x, y, ['.a.', 'aaa', '.a.', '.b.', '.b.'], { a: c1, b: c2 }, { on: tb }); else { F.fold([[sx, wY + 2], [sx + dx, fl]], 1, tb); if (kit) for (const m of [-1, 1]) F.line([[sx + m * (tw - 0.4) + dx * 0.3, wY + 2], [sx + m * tw + dx, fl - 3.6]], 'outline', tb); } }
  // ---- belt, buckle, pouch
  F.piece(chain([[cx - bw - 0.4 + X * 0.8, wY, 1.3], [cx + X * 0.8, wY + 0.7, 1.35], [cx + bw + 0.4 + X * 0.8, wY, 1.3]]), K.cross === 'leather' ? C.leatherD : C.leather); F.piece(rect(sx - 1.7, wY - 1, 3.4, 3), M(K.trim), { cast: 0 }); F.dot(sx - 0.4, wY + 0.2, 'outline');
  if (!gown) { F.piece(rect(cx - 5.6 + X * 0.7, wY + 1.2, 3.8, 4, 0.6), C.leather); F.line([[cx - 5.6 + X * 0.7, wY + 2.6], [cx - 2 + X * 0.7, wY + 2.6]], 'outline'); F.dot(cx - 3.8 + X * 0.7, wY + 3, tr); }
  if (kit === 'saint') { const x = cx - 5.4 + X * 0.7; for (const d of [0, 1.6, 3]) { F.line([[x + d, wY - 2.4], [x + d, wY + 1]], 'wood2'); F.dot(x + d, wY - 3, d === 1.6 ? 'crimson1' : 'bone1'); } }
  if (HR && HR.body) HR.body(J); if (SK && SK.body) SK.body(J);
  if (haloAt && hasHalo) F.piece(ring([cx + haloAt[0], g0 - 1.6 + haloAt[1]], 6, haloAt[1] > -3 && haloAt[1] < 0 ? 2.2 : 5, 1.7), hM);
  // ---- round 234, the shoulders: plates one under the other with a bright rim (the Saint), hard leather on one side (the Vesper)
  const pad = (m, sf) => {
    const p = (x, y) => [cx + X + m * x, y + B], N = kit === 'saint' ? 2 : 3;
    if (kit === 'vesper' && m > 0) return; if (kit === 'anchoress' || !kit) return;
    if (m > 0) { const id = F.piece(poly([p(5.4, 28.6), p(8, 27.8), p(10.8, 29.4), p(12.2, 32.4), p(9.8, 33.4), p(6.8, 32.8), p(5, 31)], { r: 0.6 }), plate, { shift: sf, bev: 2.2 }); F.line([p(5.4, 31.4), p(7, 32.2), p(9.8, 32.8), p(11.4, 32.2)], trD, id); return; }
    for (let i = N - 1; i >= 0; i--) { const o = i * (N === 2 ? 3.2 : 2.4), t = i * 0.6, id = F.piece(poly([p(2.6 + t, 27.4 + o), p(6.4, 25.8 + o), p(10 - t, 27 + o), p(12.4 - t * 1.6, 30.6 + o), p(9.6 - t, 31.8 + o), p(6, 31.4 + o), p(2.8 + t, 30.2 + o)], { r: 0.6 }), plate, { shift: sf, bev: 2.4 }); if (kit === 'vesper') F.fold([p(3 + t, 30 + o), p(6, 31 + o), p(9.6 - t, 31.2 + o), p(11 - t * 1.6, 30.6 + o)], 2, id); else F.line([p(3.6 + t, 30 + o), p(6, 30.8 + o), p(9.4 - t, 31.2 + o), p(11.4 - t * 1.6, 30.4 + o)], i ? trD : tr, id); if (!i && kit === 'saint') F.dot(...p(7.4, 28.6), 'outline', id); }
  };
  if (!backFront) { drawBack(); pad(-1, 0); }
  // ---- the mantle over the shoulders
  if (kit) { // a short collar, so the shoulders and the chest below it read as their own pieces
    const c = M(K.cowl), low = kit === 'anchoress' ? 1.6 : 0, id = F.piece(poly([[cx - 6.6 + X, 29.6 + B + low], [cx - 5.6 + X, 26 + B], [cx - 1 + X, 24.6 + B], [cx + 5 + X, 25 + B], [cx + 7.4 + X, 28.6 + B + low], [cx + 5 + X, 30.4 + B + low], [cx + 2.2 + X, 32.6 + B + low], [cx - 1.6 + X, 31.8 + B + low]], { r: 0.5 }), c, { bev: 2.4 });
    if (kit === 'anchoress') { F.line([[cx - 5.8 + X, 30 + B], [cx - 1.6 + X, 31.6 + B], [cx + 2.2 + X, 32.6 + B], [cx + 5 + X, 30.4 + B], [cx + 6.8 + X, 29 + B]], tr, id); for (const [x, y] of [[-4, 32.6], [-1.4, 34], [2.2, 35], [5, 32.8]]) F.dot(cx + x + X, y + B, tr); }
    else { F.fold([[cx - 3 + X, 26 + B], [cx - 3.6 + X, 30 + B]], 1, id); if (kit === 'saint') F.line([[cx - 6 + X, 28.6 + B], [cx - 1.6 + X, 30.6 + B], [cx + 2.2 + X, 31.2 + B], [cx + 5 + X, 29 + B], [cx + 7 + X, 27.4 + B]], tr, id); }
  } else {
  const cw = M(K.cowl), mn = F.piece(poly([[cx - 9 + X, 33 + B], [cx - 8 + X, 28.4 + B], [cx - 3.4 + X, 25.4 + B], [cx + 4.6 + X, 25.4 + B], [cx + 8.2 + X, 28.6 + B], [cx + 8.8 + X, 32.6 + B], [cx + 5.4 + X, 32 + B], [cx + 2.2 + X, 34.6 + B], [cx - 2 + X, 32.6 + B], [cx - 5.4 + X, 34.4 + B]]), cw, { bev: 2.6 });
  F.fold([[cx - 4 + X, 27 + B], [cx - 6 + X, 33 + B]], 1, mn); F.fold([[cx + 5 + X, 28 + B], [cx + 6 + X, 32 + B]], 1, mn); F.line([[cx - 8.4 + X, 31.8 + B], [cx - 5.4 + X, 33 + B], [cx - 2 + X, 31.2 + B], [cx + 2.2 + X, 33 + B], [cx + 5.4 + X, 30.6 + B], [cx + 8.2 + X, 31.2 + B]], tr, mn); }
  // ---- the head
  const upright = hasHalo && HM0; if (upright) { const h = ring(HM0, 8, 3.5, 1.5); F.piece(h, hM, { bev: 1.6 });  }
  const hm = M(K.hood), tip = !HR || HR.point, tq = Math.max(0, q), hood = F.piece(poly(tip ? [[hx - 10.6 - sway * 0.8, hy - 5 + tq], [hx - 6.4, hy - 7.4], [hx - 1.6, hy - 9.6], [hx + 3, hy - 9], [hx + 6.6, hy - 5.6], [hx + 8, hy - 0.4], [hx + 7.2, hy + 4.6], [hx + 4, hy + 8.4], [hx - 2, hy + 9], [hx - 6.4, hy + 7.2], [hx - 7.8, hy + 2.4], [hx - 7.6, hy - 2.6]] : [[hx - 7.8, hy - 2.6], [hx - 5, hy - 7.4], [hx + 0.6, hy - 9], [hx + 6, hy - 6], [hx + 8, hy - 0.4], [hx + 7.2, hy + 4.6], [hx + 4, hy + 8.4], [hx - 2, hy + 9], [hx - 6.4, hy + 7.2], [hx - 8, hy + 2.4]], { r: 1 }), hm, { bev: 4 });
  F.fold([[hx - 3, hy - 6.6], [hx - 5, hy - 1], [hx - 4.4, hy + 6]], 1, hood); F.fold([[hx - 7, hy - 5.4], [hx - 3.6, hy - 5.8]], 1, hood); if (tip) F.fold([[hx - 9, hy - 4.4 + tq], [hx - 5.4, hy - 3]], 1, hood);
  const fc = [hx + 2.7, hy + 1.1]; F.piece(ell(fc, 5.1, 6), M(K.trim), { dull: true }); F.piece(ell(fc, 4.1, 5), C.inkD, { flat: true, line: false, cast: 0, shift: 1 }); J.fc = fc;
  const ey = (SK && SK.eyes) || (HR && HR.eyes) || ['flame0', 'flame1', 'flame3']; F.piece(ell([fc[0] + 0.6, fc[1] + 0.8], 3.2, 3.8), VOID, { flat: true, line: false, cast: 0 }); glint(F, fc, HR ? HR.glint || 'saint' : 'saint', ey, blink);
  if (HR && HR.head) HR.head(J); if (SK && SK.head) SK.head(J);
  // The front arm, and what it holds.
  if (backFront) { drawBack(); pad(-1, 0); } if (HR && HR.weapon) HR.weapon(J);
  arm(fs, hd, false, pickJoint(fs, hd, 7.4, 7.2, fh ? -0.25 : 0.35)); pad(1, 1); F.piece(ell([cx + 3 + X, 30.4 + B], 1.7), M(K.trim), { cast: 0 }); F.dot(cx + 2.6 + X, 30 + B, trimC(K.cross)[0]);
  // A holy light over the raised palm; a cast flares it.
  if (!HR && !SK?.noLight) { const g = [hd[0] + 2.4, hd[1] - 4.4]; F.stamp(g[0] - 2, g[1] - 3, reach > 0.5 ? ['...h.....', 'h..w..h..', '.h.w.h...', '..www....', 'hwwwwwh.h', '..www....', '.h.w.h...', '...w...h.', '...h.....'] : ['..h..', '..w..', 'hwwwh', '..w..', '..h..'], { w: 'white', h: 'holy1' }); if (reach <= 0.5) for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) F.dot(g[0] + a, g[1] + b - 1, 'holy0'); }
  if (HR && HR.hand) HR.hand(J); if (SK && SK.hand) SK.hand(J);
  const out = F.frame(cx, g0); out.head = [hx * F.k, hy * F.k]; return out;
}
// A bust for the HUD and the character screens: the same figure at one and a half times the size, cut round the head.
export function bust(skin, hero, w = 34, h = 34) {
  setModelK(1.5); let f; try { f = saintModel({ skin, hero, bust: true, ...(hero === 'mendicant' ? { fh: [3, 14, 0], bh: [-3, 14, 0], swing: 1.5, swing2: 1.6 } : hero === 'smith' || hero === 'sling' ? { noWeapon: true, fh: [3, 14, 0], bh: [-3, 14, 0] } : { aim: 12 }) }); } finally { setModelK(1); }
  const x0 = Math.round(f.head[0] - w / 2 + 0.5), y0 = Math.round(f.head[1] - h / 2 - 1.5), px = new Int16Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0; if (X >= 0 && Y >= 0 && X < f.w && Y < f.h) px[y * w + x] = f.px[Y * f.w + X]; }
  return { w, h, px, ax: 0, ay: 0 };
}

// ----------------------------------------------------------------- blades ---
// A curved dagger: grip in the fist, crossguard, a blade broad in the belly with a bright edge.
function dagger(F, g, a, len, sf = 0, K) {
  const d = [cos(a), sin(a)], P = (l, n = 0) => [g[0] + d[0] * l - d[1] * n, g[1] + d[1] * l + d[0] * n], cu = (t) => -t * t * 3.2;
  F.piece(chain([[...P(-3.4), 1], [...P(1), 1]]), C.leatherD, { shift: sf }); F.piece(ell(P(-4), 1.3), C.gold, { shift: sf });
  const up = [], dn = []; for (const [t, w] of [[0, 1.2], [0.25, 1.5], [0.5, 1.7], [0.75, 1.5], [0.92, 0.9]]) { up.push(P(2 + t * (len - 2), cu(t) - w)); dn.unshift(P(2 + t * (len - 2), cu(t) + w)); }
  const id = F.piece(poly([...up, P(len + 1, cu(1) - 0.8), ...dn]), C.steel, { shift: sf, bev: 1.6 }); F.line([P(3, 0), P(2 + (len - 2) * 0.45, cu(0.45)), P(2 + (len - 2) * 0.8, cu(0.8))], sf ? 'iron4' : 'iron3', id);
  F.piece(chain([[...P(1.4, -2.6), 0.95], [...P(1.4, 2.6), 0.95]]), C.gold, { shift: sf });
}
const PANE = { a: mat('crimson', 2, 4, 5, 7), b: mat('teal', 3, 5, 6, 8), c: mat('gold', 3, 5, 6, 8), d: mat('violet', 3, 5, 6, 8) }; // old glass, dirty
// A gutting hook: a wooden grip, a shank and a barbed curl of iron.
function hookP(F, g, a, len, sf = 0) {
  const d = [cos(a), sin(a)], P = (l, n = 0) => [g[0] + d[0] * l - d[1] * n, g[1] + d[1] * l + d[0] * n];
  F.piece(chain([[...P(-3.6), 1.3], [...P(1.4), 1.2]]), C.wood, { shift: sf }); F.piece(chain([[...P(1.4), 0.9], [...P(len * 0.62), 0.95], [...P(len * 0.95, -1.2), 1], [...P(len * 1.08, -4), 1], [...P(len * 0.86, -6.4), 0.9], [...P(len * 0.62, -5.6), 0.5]]), C.steel, { shift: sf }); F.line([P(len * 0.62, -5.6), P(len * 0.76, -4.2)], 'iron1');
}
export const HEROES = {
  // The Vesper: slim, night-dark cloth, a scarf over the face, a blade in each hand (swing, swing2: their angles).
  mendicant: {
    kit: 'vesper', point: true, slim: true, glint: 'vesper', noHalo: true, over: true, eyes: ['crimson0', 'crimson1', 'crimson3'],
    mats: { robe: 'duskRobe', robeDark: 'inkRobe', hood: 'duskRobe', cowl: 'duskScarf', cape: 'inkRobe', capeHem: 'duskScarf', tabard: 'duskFlap', trim: 'duskScarf', cross: 'crimson', hose: 'inkRobe', boot: 'leather', plate: 'leather', hand: 'leather', brace: 'cream' },
    weapon2: ({ F, bh, swing2 }) => dagger(F, bh, swing2, 16, 0),
    weapon: ({ F, hand, swing }) => dagger(F, hand, swing, 17),
    // A crimson sash from the shoulder to the hip, throwing knives on it.
    body: ({ F, cx, X, B, K, q, ph, own }) => {
      // The scarf's two tails stream out behind, over the cloak (round 234).
      if (!own) { const w = Math.max(0, q), r = sin(ph * PI / 2) * 1.3; for (const [dy, l, sf] of [[4.4, 0.7, 1], [0, 1, 0]]) F.piece(chain([[cx - 4 + X, 28 + B, 1.5], [cx - 9 + X - w * 6, 31 + B + dy * 0.6 - w * 2 + r, 1.2], [cx - 9 - 3.4 * l + X - w * 13 * l, 31 + 9 * l + B + dy - w * 7 * l - r * 0.8, 1.35], [cx - 9 - 4 * l + X - w * 18 * l, 31 + 13 * l + B + dy - w * 9 * l + r, 1.1]]), M(K.cowl), { shift: sf }); }
      F.piece(chain([[cx + 5.4 + X, 30 + B, 1.3], [cx - 4.6 + X * 0.8, 41 + B, 1.3]]), M(K.cross === 'crimson' ? 'crimson' : K.cross)); for (const t of [0.42, 0.66, 0.9]) { const x = cx + 5.4 + X - 10 * t, y = 30 + B + 11 * t; F.stamp(x - 1, y - 2, ['s.', 's.', 'gg', 'l.'], { s: 'iron1', g: 'gold2', l: 'wood5' }); } F.piece(poly([[cx - 5.6 + X * 0.8, 41 + B], [cx - 2.8 + X * 0.8, 41.4 + B], [cx - 4 + X * 0.3, 50 + B], [cx - 6.8 + X * 0.3, 49 + B]]), M(K.cross === 'crimson' ? 'crimson' : K.cross)); },
    head: ({ F, fc, hx, hy, K, sway }) => { const c = M(K.cowl); F.piece(poly([[hx - 5.6, hy + 7], [fc[0] - 4.4, fc[1] + 3.2], [fc[0] - 0.6, fc[1] + 2.6], [fc[0] + 5, fc[1] + 3], [fc[0] + 4.6, fc[1] + 6], [fc[0] + 1, fc[1] + 8.6], [hx - 3, hy + 10.4]], { r: 0.6 }), c); F.fold([[fc[0] - 4, fc[1] + 4.6], [fc[0] + 0.4, fc[1] + 4], [fc[0] + 4.4, fc[1] + 4.2]], 1); F.fold([[fc[0] - 4.6, fc[1] + 7], [fc[0] + 2, fc[1] + 6.4]], 1); },
  },
  // The Anchoress: walled up in her cell and let out to fight. Violet robes, a long cream veil, a gilt reliquary.
  anchoress: {
    kit: 'anchoress', gown: true, glint: 'anchoress', eyes: ['violet0', 'violet1', 'violet3'],
    mats: { robe: 'violetRobe', robeDark: 'violetDark', hood: 'violetDark', cowl: 'cream', cape: 'violetDark', capeHem: 'silver', tabard: 'slateDark', trim: 'silver', cross: 'violet', hose: 'ink', boot: 'slateDark', plate: 'silver', hand: 'cream' },
    // Prayer beads from the belt.
    body: ({ F, cx, X, B, sway }) => { for (let i = 0; i < 8; i++) { const u = i / 7; F.dot(cx - 5 + X * 0.6 + u * 5, 43 + B + sin(u * PI) * 5, i % 2 ? 'wood1' : 'gold1'); } F.stamp(cx - 4 + X * 0.6, 48 + B, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }); },
    // The veil: from the crown of the hood down the back to the waist.
    head: ({ F, hx, hy, cx, X, B, q, K, premium, crown }) => { const w = Math.max(0, q), id = F.piece(poly([[hx - 2, hy - 9], [hx + 3, hy - 8], [hx - 0.6, hy - 6], [hx - 4, hy - 2], [hx - 5.6, hy + 6], [cx - 6.4 + X - w * 3, 34 + B], [cx - 8 + X - w * 7, 43 + B - w * 3], [cx - 10.6 + X - w * 8, 41 + B - w * 4], [cx - 12 + X - w * 8, 43.6 + B - w * 5], [cx - 11 + X - w * 4, 32 + B], [hx - 9, hy + 3], [hx - 7.6, hy - 5]], { r: 0.8 }), premium ? M(K.cape) : C.cream, { bev: 2.4 }); F.fold([[hx - 4, hy - 6], [hx - 6.6, hy + 2], [cx - 9 + X - w * 4, 38 + B - w * 2]], 1, id); F.line([[hx + 1.6, hy - 8], [hx - 2.4, hy - 5], [hx - 4.6, hy - 1.4], [hx - 6, hy + 6], [cx - 7.4 + X - w * 3, 34 + B], [cx - 9 + X - w * 7, 41.6 + B - w * 3]], premium ? 'outline' : 'bone4', id); if (!crown) { F.piece(chain([[hx - 1.6, hy - 6, 0.7], [hx + 1.6, hy - 6.6, 0.9], [hx + 7, hy - 3.6, 0.8]]), M(K.trim), { cast: 0 }); F.dot(hx + 1.6, hy - 7, 'violet0'); F.dot(hx + 1.6, hy - 6, 'violet2'); } },
    hand: ({ F, hand, K }) => { const [x, y] = [hand[0] + 1.8, hand[1] - 5]; F.piece(rect(x - 3.4, y - 2.6, 6.8, 6, 0.5), C.gold); F.piece(poly([[x - 4, y - 2.4], [x, y - 6.4], [x + 4, y - 2.4]]), C.gold, { shift: 1 }); F.stamp(x - 1, y - 1, ['vv', 'Vv', 'VV'], { v: 'violet0', V: 'violet1' }, { line: true }); F.stamp(x - 1, y - 9, ['.g.', 'ggg', '.g.'], { g: 'gold0' }); for (const [a, b, c] of [[4, -6, 'violet0'], [-5, -5, 'violet1'], [5, 0, 'violet1']]) F.dot(x + a, y + b, c); },
  },
  // Stratum IV: an earlier Saint's empty robe, faded to grey, in strips.
  husk: { glint: 'husk', noSkin: true, noStrap: true, point: true, noHalo: true, rag: 5, eyes: ['holy0', 'holy2', 'holy5'],
    mats: { robe: 'husk', robeDark: 'huskDark', hood: 'huskDark', cowl: 'husk', cape: 'huskDark', capeHem: 'huskTrim', tabard: 'huskDark', trim: 'huskTrim', cross: 'huskTrim', hose: 'ink', boot: 'ink', hand: 'cream' },
    body: ({ F, cx, X, B, sway }) => { for (const [d, y, l] of [[-7, 47, 9], [-3, 50, 8], [6, 48, 9]]) F.piece(poly([[cx + d - 1.4, y + B], [cx + d + 1.4, y + B], [cx + d + 0.6 - sway, y + B + l], [cx + d - 1 - sway, y + B + l - 2.4]]), M('husk')); F.piece(ell([cx - 1 + X, 36 + B], 2.6, 3.4, 0.3), C.inkD, { flat: true }); F.line([[cx - 3 + X, 33 + B], [cx + 1 + X, 39 + B]], 'stone3'); },
    hand: ({ F, hand }) => handP(F, hand, C.bone, 'claw', 0.5, { k: 1.1 }) },
  // Stratum IV: a Lost Saint, dull red, what is left of a face, a guttering light in the palm.
  lostSaint: { noSkin: true, noStrap: true, point: true, halo: 'lostTrim', rag: 4, glint: 'lost', eyes: ['ember0', 'ember2', 'ember3'],
    mats: { robe: 'lostRobe', robeDark: 'lostDark', hood: 'lostRobe', cowl: 'lostRobe', cape: 'lostDark', capeHem: 'lostTrim', tabard: 'huskDark', trim: 'lostTrim', cross: 'lostTrim', hose: 'ink', boot: 'leather', hand: 'cream' },
    body: ({ F, cx, X, B }) => links(F, sag([cx - 6 + X, 33 + B], [cx + 6 + X, 38 + B], 3, 6), C.ironD, 1.5),
    hand: ({ F, hand }) => F.piece(poly([[hand[0] - 0.4, hand[1] - 2], [hand[0] + 1, hand[1] - 5], [hand[0] + 2.4, hand[1] - 9], [hand[0] + 4, hand[1] - 5], [hand[0] + 4, hand[1] - 2]]), C.ember, { cast: 0 }) },
  // Round 217, the other Saints. Corvin, whom nobody sent: a robe sewn from flour sacks, a barrel hoop hammered into a halo, a hand crossbow
  // made of a door hinge, forty-odd tally strings on the belt.
  corvin: { noSkin: true, noStrap: true, point: true, halo: 'hoop', rag: 3, glint: 'unsent', eyes: ['sand0', 'gold1', 'gold4'],
    mats: { robe: 'sackRobe', robeDark: 'sackDark', hood: 'sackHood', cowl: 'sackRobe', cape: 'sackDark', capeHem: 'hoop', tabard: 'sackDark', trim: 'hoop', cross: 'huskTrim', hose: 'ink', boot: 'leather', hand: 'leather' },
    body: ({ F, cx, X, B, sway }) => { // patches with big stitches, the strings at the belt, a coil of rope on the far shoulder
      const P1 = F.piece(poly([[cx - 6 + X, 33 + B], [cx - 1.4 + X, 32.4 + B], [cx - 1 + X, 37 + B], [cx - 5.4 + X, 37.6 + B]]), C.brown, { cast: 0 }); for (const [a, b] of [[-6, 34], [-3.4, 32.4], [-1.2, 35], [-3.4, 37.4]]) F.line([[cx + a - 1 + X, b + B], [cx + a + 1 + X, b + 1 + B]], 'bone1', P1);
      F.piece(poly([[cx - 7.4 - sway, 48 + B], [cx - 3.6 - sway, 47.4 + B], [cx - 3.4 - sway, 51.4 + B], [cx - 7.6 - sway, 52 + B]]), C.brown, { cast: 0 }); for (const d of [-7, -4.6]) F.line([[cx + d - sway, 47.2 + B], [cx + d + 0.4 - sway, 49 + B]], 'bone1');
      for (const [d, l] of [[4.6, 9], [6, 7], [7.2, 10]]) { F.line([[cx + d + X * 0.6, 42 + B], [cx + d - sway * 0.8, 42 + l + B]], 'sand1'); for (let k = 2; k < l; k += 2.4) F.dot(cx + d - sway * 0.8 * k / l + X * 0.6 * (1 - k / l), 42 + k + B, 'sand3'); } },
    head: ({ F, hx, hy }) => { F.piece(chain([[hx - 7.6, hy - 1.6, 0.8], [hx - 1, hy - 7.4, 0.8], [hx + 6.6, hy - 4.6, 0.8]]), C.rope, { cast: 0 }); }, // a cord ties the hood down
    hand: ({ F, hand }) => { const [x, y] = hand; F.piece(chain([[x - 5, y + 1.6, 1.5], [x + 8, y - 1.4, 1.1]]), C.wood, { cast: 0 }); F.piece(chain([[x + 5.4, y - 6, 0.9], [x + 8.6, y - 1.6, 1.2], [x + 7, y + 3.6, 0.9]]), C.ironD); F.line([[x + 5.4, y - 6], [x + 1.4, y + 0.4], [x + 7, y + 3.6]], 'bone1'); F.line([[x + 1, y - 0.4], [x + 11, y - 2.6]], 'iron0'); } },
  // Bera, the harbour's Saint: oilskin, a net over the shoulder with cork floats, two gutting hooks.
  bera: { noSkin: true, noStrap: true, slim: true, noHalo: true, over: true, glint: 'harbour', eyes: ['teal0', 'teal1', 'teal4'],
    mats: { robe: 'oilskin', robeDark: 'oilDark', hood: 'oilskin', cowl: 'oilDark', cape: 'oilCape', capeHem: 'netCord', tabard: 'oilDark', trim: 'netCord', cross: 'netCord', hose: 'inkRobe', boot: 'leather', hand: 'leather' },
    body: ({ F, cx, X, B, sway }) => { // the net: cords crossing from the shoulder to the hip, corks along its edge
      const id = F.piece(poly([[cx + 6 + X, 28.6 + B], [cx + 2 + X, 27.6 + B], [cx - 6 + X, 38 + B], [cx - 8.4 - sway, 50 + B], [cx - 3 - sway, 49 + B], [cx + 1 + X, 40 + B]]), C.tealD, { cast: 1 });
      for (let k = 0; k < 6; k++) { F.line([[cx + 4 - k * 2.4 + X, 27 + k * 3.6 + B], [cx + 7 - k * 2.4 + X, 33 + k * 3.8 + B]], 'sand1', id); F.line([[cx + 7 - k * 2.4 + X, 28 + k * 3.6 + B], [cx - k * 2.4 + X, 33 + k * 3.8 + B]], 'sand2', id); }
      for (const [d, y] of [[-6.6, 38], [-8, 44], [-8.6, 50], [-3.4, 50]]) F.piece(ell([cx + d + (y > 40 ? -sway * 0.8 : X), y + B], 1.7), C.rust, { cast: 0 }); },
    head: ({ F, hx, hy, fc }) => { F.piece(poly([[hx - 9.4, hy - 2], [hx - 6, hy - 6.4], [hx + 1, hy - 8.6], [hx + 8.4, hy - 5], [fc[0] + 7.4, fc[1] - 4.4], [fc[0] + 1, fc[1] - 6], [hx - 4, hy - 3.4]]), M('oilskin'), { bev: 1.6 }); F.piece(poly([[fc[0] - 4.8, fc[1] + 3], [fc[0] + 4.8, fc[1] + 3], [fc[0] + 3.4, fc[1] + 8], [fc[0] - 4, fc[1] + 8.4]], { r: 0.6 }), C.rust); }, // the brim of a sou'wester, a neckerchief
    weapon2: ({ F, bh, swing2 }) => hookP(F, bh, swing2, 11, 1), weapon: ({ F, hand, swing }) => hookP(F, hand, swing, 12, 0) },
  // Ilse, who keeps the glass: a dark gown under a mantle of leaded panes, a cracked ring of glass behind the hood, a shard in the palm.
  ilse: { noSkin: true, gown: true, noHalo: true, glint: 'glass', eyes: ['rose0', 'rose1', 'rose3'],
    mats: { robe: 'panesDark', robeDark: 'inkRobe', hood: 'panesDark', cowl: 'lead', cape: 'inkRobe', capeHem: 'lead', tabard: 'panes', trim: 'lead', cross: 'lead', hose: 'ink', boot: 'ink', hand: 'leather' },
    back: ({ F, hx, hy }) => { const c = [hx - 0.6, hy - 1.4], N = 9; for (let k = 0; k < N; k++) { if (k === 6) continue; const a = k / N * PI * 2 - 1.8, b = a + PI * 2 / N - 0.1, p = (r, t) => [c[0] + cos(t) * r, c[1] + sin(t) * r]; F.piece(poly([p(9.4, a), p(13.6 + (k % 2), a + 0.04), p(13.2 + (k % 3) * 0.6, b), p(9.4, b)]), [PANE.a, PANE.b, PANE.c, PANE.d][k % 4], { bev: 1.2 }); } },
    body: ({ F, cx, X, B, sway }) => { // panes let into the skirt, set in lead
      for (const [d, y, m] of [[-6.4, 46, PANE.b], [-5.6, 52, PANE.a], [5.4, 47, PANE.d], [6, 53, PANE.c]]) { const x = cx + d - sway * (y - 40) * 0.1; F.piece(poly([[x - 1.8, y + B], [x, y - 2.6 + B], [x + 1.8, y + B], [x, y + 3.2 + B]]), m, { cast: 0, bev: 1 }); } },
    head: ({ F, cx, X, B }) => { const L = [[-9, 32, PANE.a], [-6, 34.4, PANE.c], [-2.4, 33.4, PANE.b], [1.6, 35, PANE.d], [5.2, 33, PANE.a], [8.2, 31.6, PANE.b]]; for (const [d, y, m] of L) F.piece(poly([[cx + d - 2 + X, y - 5 + B], [cx + d + 1.8 + X, y - 5 + B], [cx + d + 1.4 + X, y + B], [cx + d - 0.2 + X, y + 2.6 + B], [cx + d - 1.6 + X, y + B]]), m, { bev: 1, cast: 0 }); },
    hand: ({ F, hand }) => { const [x, y] = hand; F.piece(poly([[x + 1.6, y - 1], [x - 0.6, y - 6], [x + 2.6, y - 13], [x + 5, y - 6]]), PANE.a, { bev: 1.6 }); F.line([[x + 2.4, y - 12], [x + 1.4, y - 5], [x + 1.8, y - 2]], 'white'); } },
};

// ------------------------------------------------------------ set skins ---
const crownP = (F, hx, hy, Mt, tips, w = 7) => { F.piece(poly([[hx - w, hy - 3.6], ...tips.flatMap(([d, h], i) => [[hx + d - 1.7, hy - 5.6], [hx + d, hy - 6 - h]].concat(i === tips.length - 1 ? [[hx + d + 1.7, hy - 5.6]] : [])), [hx + w, hy - 4], [hx + 1, hy - 2.2]]), Mt, { bev: 2 }); };
const lamp = (F, x, y, r, M2) => { F.piece(ell([x, y], r), M2, { cast: 0 }); };
const sheath = (F, a, b, cap) => { F.piece(chain([[...a, 1.6], [...b, 1.1]]), C.leatherD); const u = Math.atan2(a[1] - b[1], a[0] - b[0]), p = [a[0] + cos(u) * 5, a[1] + sin(u) * 5]; F.piece(chain([[...a, 1], [...p, 1]]), C.leather); F.piece(chain([[a[0] - sin(u) * 2.4, a[1] + cos(u) * 2.4, 0.9], [a[0] + sin(u) * 2.4, a[1] - cos(u) * 2.4, 0.9]]), cap); F.piece(ell(p, 1.3), cap); };
const eyesOf = (a, b, c) => [a, b, c];
export const PREMIUM = {
  // Enlightened: night-black robes, lilac wings, a violet halo.
  enlightened: { premium: true, crown: true, noLight: true, eyes: eyesOf('violet0', 'violet1', 'violet3'),
    mats: { robe: 'inkRobe', robeDark: 'void', hood: 'inkRobe', cowl: 'violetDark', cape: 'void', capeHem: 'shardGlow', trim: 'violet', tabard: 'violetDark', cross: 'shardGlow', hose: 'ink', boot: 'ink' },
    back: ({ F, cx, X, B, hx, hy, q }) => { const f = q * 0.14; wing(F, [cx - 1 + X, 31 + B], -1.75 + f, -2.75 + f, 23, 5, C.violetD, C.violetD, { w: 2.1, shift: 1 }); wing(F, [cx - 4 + X, 32 + B], -1.95 + f, -3.3 + f, 25, 7, M('violet'), C.violet, { w: 2.2 }); F.piece(ring([hx - 1, hy - 12.6], 6.6, 3.4, 1.7), C.spirit); } },
  // The Void: black robes latticed in gold, a small gold crown, rose rings adrift.
  void: { premium: true, crown: true, noLight: true, eyes: eyesOf('rose0', 'rose1', 'rose3'),
    mats: { robe: 'inkRobe', robeDark: 'void', hood: 'void', cowl: 'void', cape: 'void', capeHem: 'gold', trim: 'gold', tabard: 'void', cross: 'roseGlow', hose: 'ink', boot: 'ink' },
    body: ({ F, cx, X, B, sway }) => { for (let i = 0; i < 3; i++) for (const d of [-5.6, -2.6]) { const x = cx + d + X * 0.7 - sway * i * 0.3, y = 34 + B + i * 6 + (d < -4 ? 3 : 0); F.stamp(x - 1, y - 1, ['.g.', 'g.g', '.g.'], { g: 'gold2' }); } },
    head: ({ F, hx, hy, cx, X, B }) => { crownP(F, hx, hy, C.gold, [[-4.6, 3.6], [0, 6], [4.6, 3.6]]); F.dot(hx - 0.4, hy - 5, 'rose1'); for (const [dx, dy, r] of [[-15, 24, 2.8], [14, 17, 2.2], [-12, 9, 2]]) F.piece(ring([cx + dx + X, dy + B], r, r, 1.1), M('roseGlow'), { cast: 0 }); } },
  // Psychedelic: robes in running bands of every colour, a ring of bright petals round the head.
  psychedelic: { premium: true, crown: true, noLight: true, eyes: eyesOf('gold0', 'rose0', 'rose2'),
    mats: { robe: 'psyRed', robeDark: 'psyViolet', hood: 'psyViolet', cowl: 'psyRose', cape: 'psyViolet', capeHem: 'roseGlow', trim: 'psyGold', cross: 'psyBlue', tabard: 'white', hose: 'psyBlue', boot: 'psyViolet' },
    back: ({ F, hx, hy }) => { for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2 - 0.3; F.piece(ell([hx - 0.5 + cos(a) * 10.4, hy - 0.6 + sin(a) * 10.4], 3.6, 2.6, a), M(PSY[k % 7])); } },
    body: ({ F, cx, X, B, gown, sway }) => { PSY.forEach((m, i) => { const y = 30 + B + i * 3.4, w = i < 3 ? 6 : 4.8 + (i - 3) * 1.1, x = cx - (i < 3 ? 0 : 2) + X * 0.7; for (let r = 0; r < 2; r++) { const mm = M(m), pts = []; for (let u = -w; u <= (i < 3 ? w : 1); u += 2) pts.push([x + u - (i > 3 ? sway * 0.3 * (i - 3) : 0), y + r + sin(u * 0.8) * 1.2]); for (let s = 0; s < pts.length - 1; s++) F.line([pts[s], pts[s + 1]], mm.t[r ? 2 : 1] === undefined ? 'gold1' : PSYC[i][r]); } }); } },
  // The Dread: a black cowl and shroud, green lights, a scythe across the back.
  dread: { premium: true, crown: true, noLight: true, rag: true, eyes: eyesOf('flame0', 'flame1', 'flame3'),
    mats: { robe: 'inkRobe', robeDark: 'void', hood: 'void', cowl: 'void', cape: 'void', capeHem: 'vial', trim: 'slateDark', tabard: 'void', cross: 'vial', hose: 'ink', boot: 'ink' },
    back: ({ F, cx, X, B }) => { const top = [cx + 4 + X, 6 + B]; F.piece(chain([[cx - 13 + X, 54 + B, 1.2], [...top, 1.2]]), C.wood, { tex: bands(4, 0.9) }); F.piece(poly([[top[0] + 2, top[1] - 1], [top[0] - 6, top[1] - 6.6], [top[0] - 16, top[1] - 5], [top[0] - 23, top[1] + 3], [top[0] - 14, top[1] - 0.6], [top[0] - 6, top[1] + 0.4], [top[0] + 0.6, top[1] + 3.4]], { r: 0.4 }), C.steel, { bev: 2.4 }); F.line([[top[0] - 1, top[1] + 1], [top[0] - 8, top[1] - 1.6], [top[0] - 16, top[1] - 1]], 'flame1'); },
    head: ({ F, cx, X, B }) => { for (const [dx, dy] of [[-15, 30], [14, 22], [10, 48]]) lamp(F, cx + dx + X, dy + B, 1.7, C.flame); } },
  // The Radiant: violet and teal under gold, a sunburst behind the head.
  radiant: { premium: true, crown: true, noLight: true, eyes: eyesOf('holy0', 'holy1', 'holy3'),
    mats: { robe: 'violetRobe', robeDark: 'violetDark', hood: 'rose', cowl: 'gold', cape: 'tealRobe', capeHem: 'gold', trim: 'gold', tabard: 'cream', cross: 'rose', hose: 'slateDark' },
    back: ({ F, hx, hy }) => { for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, r1 = k % 2 ? 15 : 20, c = [hx - 0.5, hy - 1]; F.piece(poly([[c[0] + cos(a - 0.14) * 8, c[1] + sin(a - 0.14) * 8], [c[0] + cos(a) * r1, c[1] + sin(a) * r1], [c[0] + cos(a + 0.14) * 8, c[1] + sin(a + 0.14) * 8]]), M('halo'), { cast: 0, shift: k % 2 }); } F.piece(ring([hx - 0.5, hy - 1], 10.6, 10.6, 1.9), C.gold); } },
  // The Divine: white and gold over a crimson flap, a great gold ring behind with teal stones.
  divine: { premium: true, crown: true, noLight: true, eyes: eyesOf('teal0', 'teal1', 'teal3'),
    mats: { robe: 'white', robeDark: 'creamDark', hood: 'white', cowl: 'gold', cape: 'cream', capeHem: 'gold', trim: 'gold', tabard: 'crimson', cross: 'gold', hose: 'creamDark', boot: 'bronze' },
    back: ({ F, hx, hy }) => { const c = [hx - 1.5, hy + 2]; F.piece(ring(c, 15.4, 15.4, 2.2), M('halo')); F.piece(ring(c, 12.4, 12.4, 1), C.goldD, { cast: 0 }); for (let k = 0; k < 6; k++) { const a = k * PI / 3 - PI / 6; F.piece(ell([c[0] + cos(a) * 14.6, c[1] + sin(a) * 14.6], 2.2), M('tealGlow'), { cast: 0 }); } } },
  // Demonic: charred robes with a molten hem, horns, wings of bone and ember.
  demonic: { premium: true, crown: true, noLight: true, soles: 'smoulder', rag: true, eyes: eyesOf('ember0', 'ember2', 'ember4'),
    mats: { robe: 'charred', robeDark: 'void', hood: 'void', cowl: 'crimsonDark', cape: 'void', capeHem: 'smoulder', trim: 'molten', tabard: 'crimsonDark', cross: 'smoulder', hose: 'ink', boot: 'ink' },
    back: ({ F, cx, X, B, q }) => { const R = [cx - 3 + X, 32 + B], f = q * 0.12, at = (a, l) => [R[0] + cos(a + f) * l, R[1] + sin(a + f) * l], A = [-1.8, -2.25, -2.7, -3.15], L = [25, 27, 24, 19]; F.piece(poly([R, at(A[0], L[0]), at(-2.02, 21), at(A[1], L[1]), at(-2.47, 21), at(A[2], L[2]), at(-2.92, 17), at(A[3], L[3]), at(-3.5, 6)]), M('molten'), { bev: 7 }); A.forEach((a, i) => { F.piece(chain([[...R, 1.6], [...at(a, L[i] * 0.6), 1.2], [...at(a, L[i] + 1.4), 0.6]]), C.char); F.piece(ell(at(a, L[i] + 1), 1), C.bone); }); },
    head: ({ F, hx, hy }) => { for (const s of [-1, 1]) F.piece(poly([[hx - 0.5 + s * 2.4, hy - 6], [hx - 0.5 + s * 6.4, hy - 4.4], [hx - 0.5 + s * 9, hy - 9], [hx - 0.5 + s * 7, hy - 15.6], [hx - 0.5 + s * 6, hy - 10]], { r: 0.4 }), C.bone, { tex: bands(3, 0.4), shift: s > 0 ? 1 : 0 }); } },
};
export const PSY = ['psyRed', 'psyOrange', 'psyGold', 'lime', 'psyBlue', 'psyViolet', 'psyRose'];
const PSYC = [['crimson1', 'crimson2'], ['ember1', 'ember2'], ['gold0', 'gold1'], ['flame1', 'flame2'], ['holy1', 'holy2'], ['violet1', 'violet2'], ['rose1', 'rose2']];
const GAMBLER = mat('roof', 2, 3, 5, 7);
export const SKINS = {
  // ---- The Vesper's own (ids kept from the class he was) ----
  // The Vesper's Wraps, his starter set: grey wraps, leather straps.
  rags: { hero: 'mendicant', mats: { robe: 'slateDark', robeDark: 'stone', hood: 'stone', cowl: 'flag', cape: 'stone', capeHem: 'leather', tabard: 'shroud', trim: 'leather', cross: 'wood' },
    body: ({ F, cx, X, B }) => { for (const d of [33, 36]) F.line([[cx - 5 + X, d + B], [cx + 1 + X, d + 1.4 + B]], 'cloth3'); F.stamp(cx - 6 + X * 0.5, 46 + B, ['.b.b', 'pppp', '.b.b'], { b: 'sand2', p: 'shroud1' }); } },
  // The Nightblade: black and silver, two sheathed blades crossed on the back.
  iron: { hero: 'mendicant', mats: { robe: 'inkRobe', robeDark: 'void', hood: 'inkRobe', cowl: 'slateDark', cape: 'inkRobe', trim: 'silver', capeHem: 'silver', tabard: 'slateDark', cross: 'silver', plate: 'steel', brace: 'slateDark' },
    back: ({ F, cx, B, X }) => { sheath(F, [cx + 6 + X, 20 + B], [cx - 8 + X, 42 + B], C.steel); sheath(F, [cx - 9 + X, 21 + B], [cx + 5 + X, 42 + B], C.steel); } },
  // The Dusk Walker: sand and leather, a long scarf streaming behind.
  road: { hero: 'mendicant', mats: { robe: 'sandRobe', robeDark: 'leather', hood: 'leather', cowl: 'sandRobe', cape: 'leather', trim: 'wood', capeHem: 'wood', tabard: 'creamDark', cross: 'crimson', boot: 'leather', plate: 'wood' },
    back: ({ F, cx, B, X, q, ph }) => { const w = Math.max(0, q), r = sin(ph * PI / 2) * 1.6; for (const [dy, l] of [[0, 1], [3, 0.8]]) F.piece(chain([[cx - 3 + X, 27 + B, 2], [cx - 10 + X - w * 3, 30 + B + dy - w * 2 + r, 2.1], [cx - 14 * l + X - w * 9, 38 * l + 6 * (1 - l) + B + dy - w * 9 - r, 1.7]]), C.crimson, { shift: dy ? 1 : 0 }); }, body: ({ F, cx, X, B }) => F.piece(chain([[cx - 7 + X, 30 + B, 1.7], [cx + 1 + X, 33 + B, 1.9], [cx + 7 + X, 30 + B, 1.6]]), C.crimson) },
  // The Viper's Fang: moss green and dark leather, vials of venom at the belt.
  alms: { hero: 'mendicant', mats: { robe: 'mossRobe', robeDark: 'mossDark', hood: 'mossDark', cowl: 'slateDark', cape: 'mossDark', trim: 'leather', capeHem: 'leather', tabard: 'slateDark', cross: 'gold', plate: 'mossRobe', brace: 'leather' }, eyes: ['flame0', 'flame1', 'flame3'],
    body: ({ F, cx, B, X }) => { for (const dx of [-6, -2.4, 5]) { F.piece(rect(cx + dx + X * 0.7 - 1.3, 43 + B, 2.8, 4.4, 0.8), C.flame, { cast: 0 }); F.dot(cx + dx + X * 0.7, 42 + B, 'wood2'); } F.stamp(cx - 6 + X, 34 + B, ['ss..', '.sss', '..ss'], { s: 'flame2' }); } },
  // The Bloodletter: rust red and steel, a bandolier of hooked knives.
  gaol: { hero: 'mendicant', mats: { robe: 'brickRobe', robeDark: 'roofDark', hood: 'roofDark', cowl: 'steel', cape: 'roofDark', trim: 'iron', capeHem: 'iron', tabard: 'slateDark', cross: 'leather', plate: 'iron', brace: 'leather' },
    body: ({ F, cx, B, X }) => { for (const t of [0.15, 0.4, 0.65]) { const x = cx + 4 + X - t * 11, y = 31 + B + t * 11; F.stamp(x - 1, y - 4, ['.ss', 'ss.', 's..', 'gg.', 'l..'], { s: 'iron0', g: 'iron3', l: 'wood4' }, { line: true }); } } },
  // The Whirling Veil: teal and bronze, a long veil falling from the hood.
  bell: { hero: 'mendicant', mats: { robe: 'tealRobe', robeDark: 'tealDark', hood: 'tealDark', cowl: 'bronze', cape: 'tealDark', trim: 'bronze', capeHem: 'bronze', tabard: 'cream', cross: 'bronze', plate: 'bronze' },
    head: ({ F, cx, B, X, hx, hy, q }) => { const w = Math.max(0, q), id = F.piece(poly([[hx - 2, hy - 8.4], [hx + 2, hy - 7], [hx - 3, hy - 2], [hx - 4.6, hy + 6], [cx - 7 + X - w * 3, 35 + B], [cx - 8 + X - w * 8, 46 + B - w * 6], [cx - 12 + X - w * 8, 44 + B - w * 7], [cx - 11 + X - w * 4, 32 + B], [hx - 9, hy + 3], [hx - 8, hy - 4]], { r: 0.8 }), M('tealRobe'), { bev: 2.4 }); F.fold([[hx - 4, hy - 5], [hx - 6.6, hy + 2], [cx - 9 + X - w * 5, 41 + B - w * 3]], 1, id); F.piece(chain([[hx - 4, hy - 7.6, 1], [hx + 1.6, hy - 6.6, 1.1], [hx + 6, hy - 3.6, 1]]), C.bronze); F.dot(hx + 1.6, hy - 7, 'teal0'); } },
  // ---- The Anchoress's own ----
  // The Anchorite's Shroud, her starter set: plain cream, a wooden cross.
  shroud: { hero: 'anchoress', mats: { robe: 'cream', robeDark: 'creamDark', hood: 'creamDark', cowl: 'cream', cape: 'creamDark', capeHem: 'wood', tabard: 'shroud', trim: 'wood', cross: 'wood' } },
  // The Glass Martyr: pale glass blue and silver, glass splinters round the head.
  glass: { hero: 'anchoress', mats: { robe: 'glassRobe', robeDark: 'blueDark', hood: 'blueRobe', cowl: 'silver', cape: 'blueDark', trim: 'silver', capeHem: 'silver', tabard: 'slateDark', cross: 'silver' },
    head: ({ F, hx, hy }) => { for (const [dx, dy, a] of [[-11, -3, -1], [-8, -10, -0.5], [10, -9, 0.6], [13, -2, 1]]) { const u = (x, y) => [hx + dx + x * cos(a) - y * sin(a), hy + dy + x * sin(a) + y * cos(a)]; F.piece(poly([u(0, -4.4), u(1.9, 0), u(0, 4), u(-1.9, 0)]), C.holy, { cast: 0 }); } } },
  // The Mother's Psalter: cream under a crimson hood, a red book at the hip.
  psalter: { hero: 'anchoress', mats: { robe: 'cream', robeDark: 'creamDark', hood: 'crimson', cowl: 'crimson', cape: 'crimsonDark', trim: 'gold', capeHem: 'gold', tabard: 'crimsonDark', cross: 'gold' },
    body: ({ F, cx, B, X }) => { const x = cx - 7.4 + X * 0.6, y = 43 + B; F.piece(rect(x, y, 7, 8.6, 0.5), C.crimson); F.piece(rect(x + 5.6, y + 1, 1.6, 7), C.cream, { cast: 0 }); F.stamp(x + 1, y + 2, ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }); F.line([[x + 3, y - 2], [x + 3, y]], 'wood2'); } },
  // The Veiled Lantern: black robes, a smoke-grey veil, a lit lantern at the hip.
  lantern: { hero: 'anchoress', mats: { robe: 'inkRobe', robeDark: 'void', hood: 'inkRobe', cowl: 'slateRobe', cape: 'inkRobe', trim: 'bronze', capeHem: 'bronze', tabard: 'slateDark', cross: 'ember' },
    body: ({ F, cx, B, X, sway }) => { const x = cx - 5 + X * 0.6 - sway, y = 46 + B; F.line([[cx - 4 + X * 0.7, 42 + B], [x, y]], 'gold4'); F.piece(poly([[x - 3, y + 1.4], [x, y - 1.6], [x + 3, y + 1.4]]), C.bronze); F.piece(rect(x - 2.6, y + 1.4, 5.2, 5.4), C.ember, { cast: 0 }); F.line([[x, y + 2], [x, y + 6]], 'gold5'); F.piece(rect(x - 3.2, y + 6.6, 6.4, 1.8), C.bronze, { cast: 0 }); } },
  // The Thorned Crucible: dark green-grey, a crown of thorns.
  thorn: { hero: 'anchoress', crown: true, mats: { robe: 'rotRobe', robeDark: 'mossDark', hood: 'mossDark', cowl: 'cream', cape: 'mossDark', trim: 'wood', capeHem: 'wood', tabard: 'slateDark', cross: 'wood' },
    head: ({ F, hx, hy }) => { for (const [d, a, l] of [[-7.4, -2.7, 4], [-5, -1.9, 4.4], [-1, -1.5, 4.8], [3, -1.2, 4.6], [6.6, -0.6, 4]]) { const p = [hx + d, hy - 4.6 - (1 - (d / 8) ** 2) * 1.4]; F.piece(poly([[p[0] - 1, p[1]], [p[0] + cos(a) * l, p[1] + sin(a) * l], [p[0] + 1.2, p[1]]]), C.wood); } F.piece(chain([[hx - 8, hy - 2.6, 1.4], [hx - 4, hy - 4.6, 1.5], [hx + 2, hy - 5, 1.5], [hx + 7.4, hy - 3, 1.4]]), C.woodD, { tex: bands(3, 0.8) }); F.dot(hx + 3, hy - 3, 'blood1'); F.dot(hx + 3, hy - 2, 'blood2'); } },
  // The Shattered Reliquary: deep violet under a silver mantle, three violet shards in the air round the head.
  reliquary: { hero: 'anchoress', mats: { robe: 'violetRobe', robeDark: 'violetDark', cowl: 'silver', cape: 'violetDark', trim: 'gold', capeHem: 'gold', cross: 'violet', hose: 'ink', tabard: 'slateDark' },
    head: ({ F, hx, hy }) => { for (const [dx, dy] of [[-12, -4], [12, -8], [-9, -14]]) F.piece(poly([[hx + dx, hy + dy - 4], [hx + dx + 2, hy + dy], [hx + dx, hy + dy + 3.6], [hx + dx - 2, hy + dy]]), C.spirit, { cast: 0 }); } },
  // ---- Round 239: the sets of the Red Orchard, one a class ----
  // The Red Bough (the Saint): bark-brown robes under a mantle of red leaves, a living branch grown in at the back.
  bough: { hero: 'saint', crown: true, noLight: true, mats: { robe: 'bark', robeDark: 'barkDark', hood: 'barkDark', cowl: 'redLeaf', cape: 'oxblood', capeHem: 'redLeaf', tabard: 'shroud', trim: 'wood', cross: 'heart', hose: 'slateDark', plate: 'barkPlate', brace: 'bark', hand: 'leather' }, eyes: ['gold0', 'ember1', 'ember3'],
    back: ({ F, cx, X, B }) => { const x = cx + X, r = (L) => F.piece(chain(L.map(([a, b, w]) => [x + a, b + B, w])), HM.barkPlate); r([[-3, 36, 2], [-9, 27, 1.8], [-12, 17, 1.4], [-10.6, 9, 0.9]]); r([[-11, 21, 1.2], [-16.4, 15, 0.7]]); r([[-11.6, 14, 1], [-7, 7, 0.6]]); for (const [a, b, t] of [[-17, 14, 2.6], [-13.4, 9.6, -2.2], [-10, 5.4, -1.6], [-6.4, 5.4, -0.9], [-16, 19.4, 3], [-13.6, 24.6, 2.7]]) leafP(F, x + a, b + B, t); },
    body: ({ F, cx, X, B, sway }) => { for (const [a, b, t] of [[-6.6, 33.6, 2.4], [-2.6, 35, 1.8], [1.6, 35.4, 1.5], [5.6, 34, 0.9]]) leafP(F, cx + a + X, b + B, t, 4.6); F.piece(chain([[cx - 5.4 + X * 0.8, 41 + B, 1.1], [cx + X * 0.8, 42 + B, 1.1], [cx + 5.4 + X * 0.8, 41 + B, 1.1]]), C.woodD, { tex: bands(3, 0.7) }); F.piece(ell([cx + 4.4 + X * 0.7 - sway * 0.4, 45.6 + B], 2.1, 2.2), mat('ember', 1, 3, 5, 7), { cast: 0 }); F.dot(cx + 4 + X * 0.7 - sway * 0.4, 43 + B, 'wood5'); },
    head: ({ F, hx, hy }) => { for (const [a, b, c, d] of [[-5, -5, -8.4, -11], [1, -7, 1.6, -13], [5, -5, 9, -10]]) { F.piece(chain([[hx + a, hy + b, 1.3], [hx + c, hy + d, 0.6]]), HM.barkPlate); leafP(F, hx + c, hy + d, Math.atan2(d - b, c - a), 4.4); } F.piece(chain([[hx - 7.6, hy - 3.2, 1.3], [hx, hy - 5.6, 1.4], [hx + 7.2, hy - 3.6, 1.3]]), HM.barkPlate, { tex: bands(3, 0.8) }); } },
  // The Pruning Hour (the Vesper): a gardener's dark pine coat and leather apron, a wide straw hat over the hood, long shears on the back.
  pruning: { hero: 'mendicant', mats: { robe: 'pineRobe', robeDark: 'pineDark', hood: 'pineDark', cowl: 'leather', cape: 'pineDark', capeHem: 'straw', tabard: 'leather', trim: 'straw', cross: 'heart', plate: 'leather', brace: 'leather', boot: 'bark' }, eyes: ['ember0', 'ember1', 'ember3'],
    back: ({ F, cx, X, B }) => { const x = cx + X; for (const [a, b, c, d] of [[-4, 40, -14.6, 14], [-10, 40.6, -8.4, 12.4]]) { const ux = c - a, uy = d - b, l = Math.hypot(ux, uy), nx = -uy / l, ny = ux / l, m = [a + ux * 0.46, b + uy * 0.46]; F.piece(chain([[x + a, b + B, 1.2], [x + m[0], m[1] + B, 1.2]]), C.woodD); F.piece(poly([[x + m[0] + nx * 1.6, m[1] + ny * 1.6 + B], [x + c, d + B], [x + m[0] - nx * 1.8, m[1] - ny * 1.8 + B]]), C.steel, { bev: 1.2 }); } },
    body: ({ F, cx, X, B, sway }) => { for (const [a, l] of [[-6, 6], [-3.4, 5]]) { F.piece(chain([[cx + a + X * 0.7, 43 + B, 0.9], [cx + a - sway * 0.5 + X * 0.7, 43 + l + B, 0.8]]), C.steel, { cast: 0 }); F.dot(cx + a + X * 0.7, 42 + B, 'wood2'); } F.line([[cx + 3 + X * 0.7, 43 + B], [cx + 5 + X * 0.6 - sway * 0.4, 48 + B]], 'sand1'); },
    head: ({ F, hx, hy, q }) => { const t = Math.max(0, q) * 1.4; F.piece(poly([[hx - 13.4, hy - 4 + t], [hx - 7, hy - 7.6], [hx + 1, hy - 8.6], [hx + 9, hy - 7], [hx + 14.2, hy - 3.6 - t * 0.4], [hx + 8, hy - 3.8], [hx + 1, hy - 4.4], [hx - 7, hy - 3.6]], { r: 0.8 }), HM.straw, { bev: 1.6, tex: bands(3.2, 0.7) }); F.piece(poly([[hx - 5.6, hy - 6.8], [hx - 4.4, hy - 12.4], [hx + 0.6, hy - 14], [hx + 5.2, hy - 12], [hx + 6.6, hy - 6.8], [hx + 0.6, hy - 7.6]], { r: 1 }), HM.straw, { bev: 2.4 }); F.piece(chain([[hx - 5.6, hy - 7.8, 1.1], [hx + 0.6, hy - 8.8, 1.1], [hx + 6.4, hy - 7.6, 1.1]]), HM.heart, { cast: 0 }); leafP(F, hx + 6.6, hy - 9.6, -0.9, 5); } },
  // The Quiet Hive (the Anchoress): waxed ochre cloth, a woven skep for a hood, bees that keep her company.
  hive: { hero: 'anchoress', crown: true, mats: { robe: 'waxed', robeDark: 'barkDark', hood: 'straw', cowl: 'veil', cape: 'bark', capeHem: 'straw', tabard: 'creamDark', trim: 'straw', cross: 'gold', plate: 'straw' }, eyes: ['gold0', 'ember0', 'ember2'],
    body: ({ F, cx, X, B, sway }) => { const x = cx - 6.4 + X * 0.6 - sway * 0.4, y = 45 + B; F.piece(rect(x - 2.4, y, 5, 5.6, 1), C.hot, { cast: 0 }); F.piece(rect(x - 2.8, y - 1.6, 5.8, 2.2, 0.5), C.leather, { cast: 0 }); F.line([[x - 1.4, y + 2], [x - 1.4, y + 4]], 'gold0'); },
    head: ({ F, hx, hy, ph }) => { for (const [i, w] of [[0, 8.6], [1, 8.4], [2, 7.2], [3, 5.4], [4, 3]]) F.piece(chain([[hx - 0.4 - w, hy - 3.4 - i * 3.2, 1.7], [hx + 0.4, hy - 4.8 - i * 3.2, 1.8], [hx + 0.8 + w, hy - 3.8 - i * 3.2, 1.7]]), HM.straw, { cast: i ? 0 : 1, shift: i > 2 ? -1 : 0, tex: bands(2.6, 0.7) }); F.piece(ell([hx + 0.4, hy - 19], 1.6, 1.4), HM.straw, { cast: 0 }); for (const [k, a] of [0, 2.2, 4.3].entries()) { const t = a + ph * PI / 2 * (k % 2 ? 1 : -1), bx = hx + cos(t) * 14, by = hy - 6 + sin(t * 1 + k) * 7; F.dot(bx, by, 'gold1'); F.dot(bx + 1, by, 'wood7'); F.dot(bx, by - 1, 'cloth1'); } } },
  // The Heartwood (the Bloodsmith): plates of split bark, the red wood showing where they part, dead branches for a crest.
  heartwood: { hero: 'smith', mats: { apron: 'barkDark', robe: 'bark', robeDark: 'barkDark', hood: 'barkPlate', cowl: 'barkPlate', cape: 'oxblood', capeHem: 'redLeaf', trim: 'wood', brace: 'barkPlate', door: 'barkDark', hose: 'barkDark', boot: 'barkDark', lamp: glow('crimson', 0, 1, 3), lampC: ['crimson0', 'crimson1', 'crimson3'] }, eyes: ['gold0', 'ember1', 'blood2'],
    back: ({ F, cx, X, B }) => { for (const L of [[[-7, 32, 2], [-13, 24, 1.6], [-14.6, 15, 0.8]], [[-13, 23, 1.2], [-18.6, 19, 0.6]]]) F.piece(chain(L.map(([a, b, w]) => [cx + a + X, b + B, w])), HM.barkPlate); for (const [a, b, t] of [[-14.8, 14, -1.8], [-19, 18.6, 2.8]]) leafP(F, cx + a + X, b + B, t, 5); },
    body: ({ F, cx, X, B, sway }) => { for (const l of [[[-3.4, 45.6], [-4, 49], [-3, 54]], [[0.6, 45.6], [0.2, 50], [1.4, 55]], [[4.6, 45.4], [4.8, 49], [4, 53]]]) { const p = l.map(([x, y]) => [cx + x + X * 0.7 - sway * (y - 43) / 12, y + B]); F.line(p, 'crimson3'); F.dot(p[1][0], p[1][1], 'crimson1'); } for (const [a, b] of [[-8.6, 49], [-7.6, 52.4]]) leafP(F, cx + a + X * 0.6 - sway * 0.6, b + B, 2.2, 4); },
    head: ({ F, hx, hy, cx, X, B }) => { for (const L of [[[-4, -7, 1.7], [-8, -13, 1.3], [-14, -16, 0.6]], [[-7.6, -12.6, 1.1], [-8, -19, 0.5]], [[3.6, -8, 1.6], [6, -14, 1.2], [11.4, -17, 0.6]], [[5.8, -13.6, 1], [4.4, -19.4, 0.5]]]) F.piece(chain(L.map(([a, b, w]) => [hx + a, hy + b, w])), HM.barkPlate); leafP(F, hx - 14.4, hy - 16.4, 2.7, 4.6); leafP(F, hx + 11.8, hy - 17.4, -0.6, 4.6); F.line([[hx - 5, hy - 5], [hx - 3.6, hy - 7.4]], 'crimson1'); F.line([[hx + 4, hy - 8], [hx + 5.6, hy - 5.4]], 'crimson2'); F.line([[cx - 7 + X, 31 + B], [cx - 5 + X, 35 + B], [cx - 6 + X, 38 + B]], 'crimson2'); } },
  // ---- The Bloodsmith's own (round 232; the body is in smithbody.mjs) ----
  // The Smith's Apron, the starter set: a linen shirt, dull iron, a ladle at the belt.
  apron: { hero: 'smith', mats: { robe: 'sandRobe', robeDark: 'shroud', cowl: 'potIron', cape: 'shroud', capeHem: 'leather', trim: 'leather', door: 'iron' },
    body: ({ F, cx, X, B, sway }) => { F.piece(chain([[cx - 6 + X * 0.7, 43 + B, 1.2], [cx - 7.4 - sway * 0.5, 51 + B, 1.1]]), C.wood); F.piece(ell([cx - 7.8 - sway * 0.6, 53 + B], 2.6, 2.2), C.ironD); F.stamp(cx + 3 + X * 0.6, 48 + B, ['pppp', 'pqqp', 'pqqp', 'pppp'], { p: 'wood1', q: 'wood3' }); } },
  // The Last Ember: burnt black, the heat still showing in the cracks.
  cinder: { hero: 'smith', soles: true, mats: { apron: 'charred', robe: 'inkRobe', robeDark: 'void', hood: 'charred', cowl: 'charred', cape: 'void', capeHem: 'smoulder', trim: 'rust', brace: 'charred', door: 'potIron', boot: 'ink', lamp: C.ember, lampC: ['gold0', 'ember0', 'ember2'] }, eyes: ['ember0', 'ember1', 'ember3'],
    body: ({ F, cx, X, B, sway }) => { for (const l of [[[-3, 46], [-1.6, 49], [-3.4, 52], [-2, 55]], [[4.6, 45.6], [3.6, 48], [5.4, 51]], [[1, 50], [2, 53], [0.6, 55.6]]]) { const p = l.map(([x, y]) => [cx + x + X * 0.7 - sway * (y - 43) / 12, y + B]); F.line(p, 'ember2'); F.dot(p[1][0], p[1][1], 'gold1'); } },
    head: ({ F, hx, hy, cx, X, B }) => { F.line([[hx - 5, hy - 5.6], [hx - 3.4, hy - 6.8], [hx - 1, hy - 6]], 'ember2'); F.line([[hx + 3, hy - 6.8], [hx + 5, hy - 5.4]], 'ember1'); for (const [x, y, h] of [[hx - 4, hy - 6.6, 3], [hx + 0.6, hy - 7.4, 4.4], [hx + 4.4, hy - 6.2, 2.6]]) F.piece(poly([[x - 1.2, y], [x + 0.4, y - h], [x + 1.4, y]]), C.ember, { cast: 0 }); } },
  // The Choir's Anvil: plate over plate, the horn and heel of an anvil across the helm.
  anvil: { hero: 'smith', mats: { apron: 'slateDark', robe: 'slateRobe', robeDark: 'slateDark', hood: 'iron', cowl: 'silver', cape: 'slateDark', capeHem: 'silver', trim: 'iron', brace: 'silver', door: 'potIron', hose: 'slateDark', boot: 'iron' },
    body: ({ F, cx, X, B, sway }) => { for (const [x, y, w] of [[-3.6, 45.4, 4.4], [4.6, 45.4, 4], [-4, 50, 4.4], [5, 50, 4]]) F.piece(poly([[cx + x - w + X * 0.6 - sway * (y - 43) / 14, y + B], [cx + x + w + X * 0.6 - sway * (y - 43) / 14, y + B], [cx + x + w * 0.8 + X * 0.6 - sway * (y - 40) / 14, y + 4.4 + B], [cx + x - w * 0.8 + X * 0.6 - sway * (y - 40) / 14, y + 4.4 + B]]), C.iron); },
    head: ({ F, hx, hy }) => F.piece(poly([[hx - 9, hy - 8.8], [hx - 1, hy - 10.4], [hx + 4, hy - 10.2], [hx + 12.6, hy - 9.4], [hx + 6.6, hy - 6.6], [hx + 4.6, hy - 5], [hx - 5, hy - 5], [hx - 6, hy - 6.8], [hx - 9, hy - 6.8]]), C.steel, { bev: 2 }) },
  // The Open Vein: bone plates and stained linen, with tubes of blood running out of the furnace.
  vein: { hero: 'smith', crest: C.bone, mats: { apron: 'cream', robe: 'crimson', robeDark: 'crimsonDark', hood: 'horn', cowl: 'horn', cape: 'crimsonDark', capeHem: 'crimson', trim: 'horn', brace: 'cream', door: 'potIron', hose: 'crimsonDark' },
    body: ({ F, cx, X, B, sway }) => { for (const [x, y, w, h] of [[-1, 49, 3, 5], [5, 47, 2, 6], [-3.6, 53, 1.6, 2]]) { const px = cx + x + X * 0.6 - sway * (y - 43) / 12; F.piece(poly([[px - w, y + B - 1], [px + w * 0.4, y + B - 2], [px + w, y + B], [px + w * 0.6, y + h * 0.6 + B], [px, y + h + B], [px - w * 0.7, y + h * 0.5 + B]]), C.crimson, { line: false, cast: 0 }); } },
    head: ({ F, cx, X, B }) => { const f = [cx + 1.6 + X, 39.2 + B]; for (const [a, b, c] of [[[-5, -3], [-11, -4], [-13, 4]], [[5, -3], [10, -6], [13, -1]], [[-4, 4], [-9, 6], [-8, 12]]]) { F.piece(chain([[f[0] + a[0], f[1] + a[1], 1.1], [f[0] + b[0], f[1] + b[1], 1.1], [f[0] + c[0], f[1] + c[1], 1.1]]), C.crimson); F.line([[f[0] + a[0], f[1] + a[1] - 0.6], [f[0] + b[0], f[1] + b[1] - 0.6]], 'blood0'); } } },
  // The Cracked Furnace: brass from helm to boots, a chimney on the helm, light through the seams.
  furnace: { hero: 'smith', mats: { apron: 'leather', robe: 'brickRobe', robeDark: 'roofDark', hood: 'bronze', cowl: 'bronze', cape: 'roofDark', capeHem: 'gold', trim: 'gold', brace: 'bronze', door: 'iron', lamp: C.ember, lampC: ['gold0', 'ember0', 'ember2'] }, eyes: ['gold0', 'ember0', 'ember2'],
    body: ({ F, cx, X, B, sway }) => { for (const [x, y] of [[-3.4, 47], [5.6, 47], [-3.6, 52], [5.8, 52]]) { const px = cx + x + X * 0.6 - sway * (y - 43) / 12; F.piece(rect(px - 1.8, y - 1.8 + B, 3.6, 3.6, 0.6), C.bronze); F.dot(px - 0.5, y - 0.5 + B, 'ember1'); } },
    head: ({ F, hx, hy }) => { F.piece(chain([[hx - 2, hy - 6, 2.6], [hx - 2.4, hy - 12, 2.4]]), C.bronze); F.piece(chain([[hx - 5, hy - 12.4, 1.1], [hx + 0.4, hy - 12.4, 1.1]]), C.gold); F.dot(hx - 2.6, hy - 14, 'ember2'); F.dot(hx - 3.6, hy - 14, 'ember3'); F.line([[hx + 3, hy - 7], [hx + 4.4, hy - 5.4], [hx + 3.6, hy - 4]], 'ember1'); } },
  // The Red Chain: dark iron wound in chains, hooks at the ends.
  redchain: { hero: 'smith', crest: true, mats: { apron: 'slateDark', robe: 'lostRobe', robeDark: 'lostDark', hood: 'potIron', cowl: 'potIron', cape: 'lostDark', capeHem: 'iron', trim: 'iron', brace: 'potIron', door: 'iron', hose: 'ink', boot: 'ink' },
    back: ({ F, cx, X, B, sway }) => { links(F, sag([cx - 8 + X, 30 + B], [cx - 15 - sway * 3, 54 + B], -3, 9), C.iron, 1.8); },
    body: ({ F, cx, X, B, sway }) => { links(F, sag([cx - 8 + X, 43 + B], [cx + 8 + X, 43 + B], 5, 8), C.iron, 1.8); links(F, [[cx + 6 + X * 0.6, 45 + B], [cx + 6.4 - sway * 0.6, 50 + B], [cx + 6 - sway, 54 + B]], C.iron, 1.6); F.piece(chain([[cx + 6 - sway, 55 + B, 1], [cx + 7.6 - sway, 58 + B, 1], [cx + 5 - sway, 59.4 + B, 1], [cx + 3.6 - sway, 57 + B, 0.5]]), C.steel); },
    head: ({ F, cx, X, B }) => { links(F, sag([cx - 9 + X, 29 + B], [cx + 10 + X, 32.6 + B], 2.4, 8), mat('blood', 1, 2, 4, 6, 7, { shiny: 1, bright: 1 }), 1.8); } },
  // ---- The Saint's own ----
  // Odile's Habit, the starter set: brown homespun under a cream collar, a rope belt.
  habit: { hero: 'saint', mats: { robe: 'shroud', robeDark: 'shroud', hood: 'shroud', cowl: 'cream', cape: 'shroud', tabard: 'creamDark', trim: 'leather', capeHem: 'leather', cross: 'gold', hose: 'slateDark', plate: 'leather', brace: 'shroud' },
    body: ({ F, cx, X, B, sway }) => { F.piece(chain([[cx - 5.6 + X * 0.8, 41 + B, 1.4], [cx + X * 0.8, 41.8 + B, 1.4], [cx + 5.6 + X * 0.8, 41 + B, 1.4]]), C.rope, { tex: bands(3, 0.9) }); F.piece(chain([[cx + 4 + X * 0.8, 42 + B, 1], [cx + 4.4 + X * 0.6 - sway, 50 + B, 1.1]]), C.rope, { tex: bands(3, 0) }); } },
  // The Hundred Nails: a gilt crown on the hood, iron shoulders, a quiver of nails.
  nails: { hero: 'saint', mats: { cowl: 'steel', plate: 'iron', cross: 'gold' }, crown: true,
    back: ({ F, cx, X, B }) => { for (const [d, h] of [[-2.4, 8], [0, 10], [2.4, 7.4]]) { F.piece(chain([[cx - 9 + X + d, 24 + B, 0.9], [cx - 12 + X + d, 24 - h + B, 0.9]]), C.steel); F.piece(chain([[cx - 13.4 + X + d, 24.4 - h + B, 0.9], [cx - 10.6 + X + d, 23.6 - h + B, 0.9]]), C.steel); } F.piece(chain([[cx - 9.4 + X, 23 + B, 3.6], [cx - 3 + X, 42 + B, 3]]), C.leather); F.piece(chain([[cx - 12.6 + X, 23.6 + B, 1.2], [cx - 5.8 + X, 21.6 + B, 1.2]]), C.gold); },
    head: ({ F, hx, hy }) => { crownP(F, hx, hy, C.gold, [[-5, 4], [0, 7.4], [5, 4]], 7.6); F.dot(hx - 0.6, hy - 5, 'blood1'); F.dot(hx - 0.6, hy - 4, 'blood2'); } },
  // The Penitent's Stride: a cream mantle and cape, smouldering soles and hem.
  stride: { hero: 'saint', mats: { cowl: 'cream', cape: 'cream', capeHem: 'smoulder', tabard: 'crimsonDark', cross: 'gold', hose: 'slateDark', plate: 'bronze' }, soles: 'smoulder', noLight: true,
    hand: ({ F, hand }) => F.piece(poly([[hand[0] + 0.6, hand[1] - 1.6], [hand[0] + 1.4, hand[1] - 4.4], [hand[0] + 3, hand[1] - 8], [hand[0] + 4.6, hand[1] - 4.4], [hand[0] + 4.4, hand[1] - 1.6]]), C.ember, { cast: 0 }) },
  // The Drowned Font: deep blue robes, silver trim, a glowing vial in hand.
  font: { hero: 'saint', mats: { robe: 'blueRobe', robeDark: 'blueDark', hood: 'blueRobe', cowl: 'blueRobe', cape: 'blueDark', trim: 'silver', capeHem: 'silver', cross: 'silver', hose: 'slateDark', tabard: 'cloth', plate: 'silver' }, noLight: true, eyes: ['holy0', 'holy1', 'holy3'],
    hand: ({ F, hand }) => { const x = hand[0] + 2, y = hand[1] - 4.6; F.piece(rect(x - 1.2, y - 5, 2.6, 4), C.steel); F.piece(ell([x, y], 3.4), C.flame, { cast: 0 }); F.dot(x - 2, y - 2, 'white'); F.piece(rect(x - 1.6, y - 6.4, 3.4, 1.8), C.wood, { cast: 0 }); } },
  // The Last Confessor: slate robes under a cream hood, a chain from the fist.
  confessor: { hero: 'saint', mats: { robe: 'slateRobe', robeDark: 'slateDark', hood: 'cream', cowl: 'cream', cape: 'creamDark', tabard: 'slateDark', cross: 'gold', hose: 'ink', plate: 'potIron' }, noLight: true,
    hand: ({ F, hand, sway }) => { const p = []; for (let i = 0; i < 9; i++) { const t = i / 8; p.push([hand[0] + 1 + sin(t * PI) * 4 + t * 2 - sway * t, hand[1] + 1.5 + t * 17]); } links(F, p, C.iron, 1.7); const e = p[8]; F.piece(ring([e[0], e[1] + 3], 2.8, 3, 1.4), C.ironD); } },
  // The Burning Choir: a white mantle and a crown of lit candles.
  choir: { hero: 'saint', mats: { cowl: 'cloth', tabard: 'cloth', cross: 'crimson', cape: 'crimson', plate: 'gold' }, crown: true, eyes: ['gold0', 'ember1', 'ember3'],
    head: ({ F, hx, hy, ph }) => { for (const [dx, h] of [[-5.4, 6], [-1.8, 8], [1.8, 8], [5.4, 6]]) candle(F, hx + dx, hy - 5.4 + Math.abs(dx) * 0.14, h, { r: 1.5, f: sin(ph * 1.6 + dx) * 0.7, fk: 1 }); F.piece(chain([[hx - 7.6, hy - 4, 1.4], [hx, hy - 5.4, 1.5], [hx + 7.4, hy - 4.4, 1.4]]), C.gold); } },
  // Round 252, the Ossuarist's sets. Their own keys (box, roof, light, seal, fringe, ...) are read in slingbody.mjs; `beside` lies
  // behind the casket, `box` on it, `cape` on the shoulders.
  // The Vaultkeeper's Coat: undyed linen, much mended, a casket of tin.
  vaultcoat: { hero: 'sling', mats: { robe: 'sandRobe', robeDark: 'shroud', hood: 'sandRobe', cowl: 'sandRobe', inner: 'shroud', trim: 'leather', hose: 'shroud', strap: C.tan, box: C.steel, roof: C.iron, edge: 'cloth0', seal: C.iron },
    body: ({ F, cx, X, B }) => { for (const [x, y] of [[-4.6, 47], [2.4, 49.6]]) { F.piece(poly([[cx + x + X * 0.4, y + B], [cx + x + 3 + X * 0.4, y - 0.6 + B], [cx + x + 3.2 + X * 0.4, y + 3 + B], [cx + x + 0.2 + X * 0.4, y + 3.4 + B]]), C.tan, { cast: 0 }); F.dot(cx + x + X * 0.4, y - 1 + B, 'sand7'); F.dot(cx + x + 3.4 + X * 0.4, y + 3.4 + B, 'sand7'); } } },
  // The Paupers' Stakes: a pine-dark coat, bone plates held on with iron nails, stakes strapped behind the casket.
  stakes: { hero: 'sling', mats: { robe: 'pineRobe', robeDark: 'pineDark', hood: 'pineRobe', cowl: 'pineRobe', inner: 'pineDark', trim: 'creamDark', hose: 'slateDark', box: C.ironD, roof: mat('pine', 3, 4, 5, 7, 8), edge: 'iron1', seal: C.iron, wrap: C.linenD },
    beside: ({ F, box: b }) => { for (const [x, l, k] of [[-5.4, 18, 1], [-1, 23, 0], [3.4, 19, 0]]) { const a = [b[0] + x + 1.6, b[1] + 6], e = [b[0] + x - 2.4, b[1] - l]; F.piece(poly([[a[0] - 1.4, a[1]], [e[0] - 1.3, e[1] + 5], [e[0], e[1]], [e[0] + 1.4, e[1] + 5], [a[0] + 1.4, a[1]]]), C.boneD, { shift: k }); F.line([[e[0] - 1.6, e[1] + 7], [e[0] + 1.8, e[1] + 6.4]], 'wood5'); } },
    cape: ({ F, cx, X, B }) => { for (const [x, y, w] of [[-5.6, 31, 3.6], [-6.4, 34, 3]]) { F.piece(poly([[cx + x - w + X, y + 1 + B], [cx + x + X, y - 2 + B], [cx + x + w + X, y + B], [cx + x + w - 0.6 + X, y + 2.4 + B], [cx + x - w + 0.6 + X, y + 3.4 + B]], { r: 0.4 }), C.bone); F.dot(cx + x + X, y + B, 'iron7'); F.dot(cx + x + X, y - 1 + B, 'iron1'); } },
    body: ({ F, cx, X, B }) => { for (let i = 0; i < 3; i++) F.piece(chain([[cx + 1.6 + i * 1.8 + X * 0.6, 40 + B, 0.9], [cx + 1.2 + i * 1.8 + X * 0.6, 46 + B, 0.5]]), C.steel, { cast: 0 }); } },
  // The Vault of Lights: night violet with panes of amber and rose sewn into it, bright gold.
  lights: { hero: 'sling', mats: { robe: mat('violet', 4, 5, 7, 8), robeDark: 'void', hood: mat('violet', 4, 5, 7, 8), cowl: mat('violet', 4, 5, 7, 8), inner: 'void', trim: 'gold', hose: 'ink', boot: 'ink', hand: 'inkRobe', strap: mat('ink', 7, 6, 4, 2), box: C.gold, roof: mat('gold', 0, 2, 3, 5, 6), edge: 'white', light: ['rose0', 'rose1', 'rose3'], seal: C.gold, wrap: mat('violet', 1, 2, 4, 5), thread: 'gold2', paper: null }, eyes: ['gold0', 'rose0', 'rose2'],
    body: ({ F, cx, X, B, sway }) => { const G = [mat('gold', 0, 0, 1, 2), mat('rose', 0, 1, 2, 3)]; for (const [x, y, k] of [[-4.6, 45, 0], [-1.6, 49, 1], [-5.4, 51.6, 1], [3.4, 48.6, 0]]) { const a = cx + x + X * 0.4 - sway * (y - 42) * 0.05, b = y + B; F.piece(poly([[a, b - 2.2], [a + 1.5, b], [a, b + 2.2], [a - 1.5, b]]), G[k], { cast: 0, bev: 0.8 }); } },
    cape: ({ F, cx, X, B }) => { for (const [x, y, k] of [[-5.4, 32.6, 0], [4.6, 33.6, 1]]) F.piece(poly([[cx + x + X, y - 2 + B], [cx + x + 1.5 + X, y + B], [cx + x + X, y + 2 + B], [cx + x - 1.5 + X, y + B]]), k ? C.rose : C.gold, { cast: 0, bev: 0.8 }); } },
  // The Bonewall: dark cloth under plates of rib and shoulder blade.
  bonewall: { hero: 'sling', mats: { robe: 'slateDark', robeDark: 'inkRobe', hood: 'slateDark', cowl: 'slateDark', inner: 'inkRobe', trim: 'creamDark', hose: 'ink', boot: 'slateDark', hand: 'horn', strap: C.leatherD, box: C.boneD, roof: C.bone, edge: 'bone0', seal: C.boneD, wrap: C.boneD, paper: null },
    body: ({ F, cx, X, B, sway }) => { for (let i = 0; i < 3; i++) { const y = 43.6 + B + i * 3.6, w = 4.6 - i * 0.4, x = cx - 3 + X * 0.5 - sway * i * 0.25; F.piece(chain([[x - w, y + 1.4, 0.9], [x - w * 0.3, y - 0.4, 1.1], [x + w * 0.7, y + 0.6, 0.8]]), C.bone, { cast: 0 }); } F.piece(chain([[cx - 1.6 + X * 0.5, 42 + B, 1.1], [cx - 1.2 + X * 0.4 - sway, 53 + B, 0.8]]), C.boneD, { cast: 0 }); },
    cape: ({ F, cx, X, B }) => { F.piece(poly([[cx - 10 + X, 32.6 + B], [cx - 7.6 + X, 28.4 + B], [cx - 2 + X, 27.4 + B], [cx - 1.6 + X, 30 + B], [cx - 4.6 + X, 37.4 + B], [cx - 7.6 + X, 37 + B]], { r: 0.8 }), C.bone, { bev: 2.4 }); F.fold([[cx - 7.6 + X, 31.4 + B], [cx - 3 + X, 29.4 + B]], -1); F.fold([[cx - 6.4 + X, 32 + B], [cx - 6 + X, 36 + B]], 1); } },
  // The Rattle Dance: short, tattered, wound feet, strings of finger-bones on red thread.
  rattle: { hero: 'sling', mats: { robe: 'veil', robeDark: 'sackDark', hood: 'veil', cowl: 'veil', inner: 'sackDark', trim: 'crimson', hose: 'shroud', bare: true, short: true, rag: 3, strap: mat('crimson', 2, 3, 5, 6), box: C.bronze, roof: mat('roof', 1, 3, 4, 6, 7), edge: 'gold2', seal: null, paper: null, wrap: C.creamD, hand: 'creamDark', thread: 'crimson1' },
    body: ({ F, cx, X, B, sway, ph }) => { const st = sin(ph * PI / 2) * 0.8; [[-5.4, 8], [-3.4, 11], [-1.2, 7], [2.6, 10], [4.8, 7.4]].forEach(([d, l], i) => { const x = cx + d + X * 0.6; for (let t = 1; t < l; t++) { const u = x + (st - sway) * t / l, c = (t + i) % 4, y = 41.6 + B + t; if (!c) F.dot(u, y, 'crimson1'); else { F.dot(u, y, c === 3 ? 'bone4' : 'bone0'); F.dot(u + 1, y, c === 3 ? 'bone5' : 'bone2'); } } }); },
    cape: ({ F, cx, X, B }) => { const a = [cx - 6.6 + X, 31.4 + B], b = [cx + 7 + X, 32.4 + B]; for (let i = 0; i <= 13; i++) { const t = i / 13, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + sin(t * PI) * 5; F.dot(x, y, 'crimson1'); if (i % 3 === 1) { F.dot(x, y + 1, 'bone0'); F.dot(x, y + 2, 'bone1'); F.dot(x, y + 3, 'bone4'); } } } },
  // The Loaded Dice: a gambler's coat gone brown, brass buttons, dice of bone on cords.
  dice: { hero: 'sling', mats: { robe: GAMBLER, robeDark: mat('roof', 4, 5, 7, 8), hood: GAMBLER, cowl: GAMBLER, inner: 'oxblood', trim: 'gold', hose: 'inkRobe', boot: 'ink', strap: C.leatherD, box: C.bronze, roof: mat('blood', 4, 5, 6, 7, 8), edge: 'gold1', seal: null, paper: null, wrap: C.linenD },
    body: ({ F, cx, X, B, sway, ph }) => { const st = sin(ph * PI / 2) * 0.8 - sway; for (let i = 0; i < 3; i++) { F.dot(cx - 1.6 + X * 0.4, 44.6 + B + i * 3, 'gold0'); F.dot(cx - 0.6 + X * 0.4, 45.4 + B + i * 3, 'gold4'); } [[-5.6, 3.6, 0], [4, 5, 1], [-2.4, 8, 2]].forEach(([d, l, k]) => { const x = cx + d + X * 0.6, u = x + st * l / 8, y = 41.6 + B + l; F.line([[x, 42 + B], [u, y - 1]], 'gold3'); F.stamp(u - 1, y, [['abb', 'bkb', 'bbc'], ['abk', 'bbb', 'kbc'], ['abb', 'bbk', 'bbc']][k], { a: 'white', b: 'bone1', c: 'bone4', k: 'bone6' }, { line: true }); }); },
    cape: ({ F, cx, X, B }) => { for (const [x, y] of [[-6, 33.6], [-3.4, 35], [6.4, 32.6]]) { F.dot(cx + x + X, y + B, 'gold0'); F.dot(cx + x + X, y + 1 + B, 'gold4'); } } },
  // The Red Orchard's: bark and red leaves, a bag of seed at the belt, a shoot out of the casket's roof.
  sowing: { hero: 'sling', mats: { robe: 'bark', robeDark: 'barkDark', hood: 'bark', cowl: 'redLeaf', inner: 'barkDark', trim: 'creamDark', hose: 'barkDark', boot: 'barkDark', strap: C.moss, box: mat('shroud', 1, 2, 4, 6, 7), roof: mat('blood', 1, 2, 4, 6, 7), edge: 'sand1', light: ['gold0', 'ember0', 'ember2'], seal: null, paper: null, wrap: C.sand, fringe: 'sand1', fringeD: 'sand4' }, eyes: ['gold0', 'ember0', 'crimson2'],
    beside: ({ F, box: b }) => { F.piece(chain([[b[0] - 2, b[1] - 6, 1.1], [b[0] - 4, b[1] - 16, 0.9], [b[0] - 2, b[1] - 21, 0.6]]), M('bark')); F.piece(chain([[b[0] - 3.6, b[1] - 14, 0.8], [b[0] - 9, b[1] - 18, 0.5]]), M('bark')); for (const [x, y, a] of [[-2, -22, -1.3], [-9, -18.6, -2.6], [-5, -17, -2], [0, -18, -0.5], [-8, -15, 2.8]]) leafP(F, b[0] + x, b[1] + y, a, 4.6, M('redLeaf')); },
    body: ({ F, cx, X, B, sway }) => { const x = cx - 4.6 + X * 0.6 - sway * 0.5, y = 47 + B; F.piece(poly([[x - 2.4, y - 3], [x + 2.4, y - 3], [x + 3.6, y + 2.4], [x + 1.6, y + 4.6], [x - 2, y + 4.6], [x - 3.6, y + 2.2]], { r: 0.8 }), C.sand); F.line([[x - 2, y - 1.8], [x + 2, y - 1.8]], 'moss3'); F.dot(x, y + 1.4, 'crimson1'); F.dot(x + 1, y + 2.4, 'crimson3'); },
    cape: ({ F, cx, X, B }) => { for (const [x, y, a] of [[-6, 35, 2], [-3, 36, 1.6], [0.6, 36, 1.4], [5, 35, 1]]) leafP(F, cx + x + X, y + B, a, 4.4, M('redLeaf')); } },
};
Object.assign(SKINS, PREMIUM);
