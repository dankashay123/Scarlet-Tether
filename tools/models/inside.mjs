// Round 207: the people behind Vael's lit windows (sheet `inside`). They are the town's own people (person() in
// townfolk.mjs) seen against candlelight: four dark tones, a thin warm edge where the light comes round them, the light
// under the hood as on the street. Only head to waist is kept (`TALL` rows), the feet are below the sill. Every frame's
// anchor is the crown of the head, `ay` 0, so the game hangs a figure from the top of the pane (drawWins in index.html).
import { Fig, chain, ell, poly, C, robe, hand } from './kit.mjs';
import { person, child, walk, CAST } from './townfolk.mjs';
import { IDX, RGB } from '../palette.mjs';

const TALL = 34, lum = (i) => { const [r, g, b] = RGB[i]; return r * 0.34 + g * 0.5 + b * 0.16; };
// Against the light: a figure's own shading kept, squeezed into dark tones; `keep` colours (eyes, a flame) stay as they are.
const DARKS = ['ink0', 'ink1', 'roof4', 'crimson4', 'roof3'].map((n) => IDX[n]), RIM = IDX.ember4, WARM = [IDX.roof3, IDX.brick3, IDX.brick2, IDX.ember3];
function against(f, keep = [], flame = null) {
  const kept = new Set(keep.map((n) => IDX[n])), at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? -1 : f.px[y * f.w + x]);
  let top = 0; out: for (; top < f.h; top++) for (let x = 0; x < f.w; x++) if (at(x, top) >= 0) break out;
  let x0 = f.w, x1 = 0; for (let y = top; y < Math.min(f.h, top + TALL); y++) for (let x = 0; x < f.w; x++) if (at(x, y) >= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  let fl = null; if (flame) for (let y = top; y < f.h && !fl; y++) for (let x = 0; x < f.w; x++) if (at(x, y) === IDX.gold0) { fl = [x, y]; break; }
  const w = x1 - x0 + 1, h = TALL, px = new Int16Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = at(x + x0, y + top); if (v < 0) continue; const L = lum(v), edge = at(x + x0 - 1, y + top) < 0 || at(x + x0 + 1, y + top) < 0 || at(x + x0, y + top - 1) < 0, near = !edge && (at(x + x0 - 2, y + top) < 0 || at(x + x0 + 2, y + top) < 0);
    let o = kept.has(v) ? v : edge ? DARKS[0] : near && L > 40 ? RIM : DARKS[L < 26 ? 0 : L < 60 ? 1 : L < 100 ? 2 : L < 160 ? 3 : 4];
    if (fl && !kept.has(v) && !edge) { const d = Math.hypot(x + x0 - fl[0], (y + top - fl[1]) * 0.9); if (d < 13 && L > 30) o = WARM[Math.max(0, Math.min(3, Math.floor(4.2 - d * 0.34 + (L - 110) * 0.012)))]; }
    px[y * w + x] = o;
  }
  return { w, h, px, ax: f.ax - x0, ay: 0 };
}
const GL = (sp) => sp.glow || ['gold1', 'ember3'], as = (sp, fr) => fr.map((f) => against(f, [...GL(sp), ...(sp.prop === 'candle' ? ['gold0', 'ember1'] : [])], sp.prop === 'candle'));
const HOODED = { ...CAST.pell, back: null, prop: null, body: null, belly: 0, wide: 1, glow: ['gold1', 'ember2'], eyes: 'slash' }, CARRY = { ...CAST.peasant2, back: null, prop: 'candle', apron: null, body: null, glow: ['gold1', 'ember2'] }, OLD = { ...CAST.beggar, behind: null, body: null, prop: null, glow: ['ember1', 'ember2'], hunch: 3 },
  NUN = { ...CAST.odile, body: CAST.odile.body, front: null, prop: 'candle', both: false }, HAT = { ...CAST.lamplighter, prop: null, front: null, hat: null, cut: 'shaggy' }, DRINK = { ...CAST.lamplighter, prop: null, front: null, hat: null, cut: 'shaggy' }, PRAY = { ...CAST.odile, hat: 'hood', veil: C.brownD, behind: null, front: null };

// Come to the glass and turned to the street: a hood from the front, the same both sides but for the hand that takes the
// curtain. t: 0-1 standing, 2 the head tipped to one side, 3-4 the arm going up to the curtain.
function facing(t) {
  const F = new Fig(48, 56).soft(), cx = 24, g = 54, tip = t === 2 ? 2 : 0, B = t % 2, sh = 27 + B;
  robe(F, cx, 34 + B, g, 8, 11, C.brown, { n: 6 }); F.piece(poly([[cx - 11, 32 + B], [cx - 8, sh], [cx - 3, sh - 2], [cx + 3, sh - 2], [cx + 8, sh], [cx + 11, 32 + B], [cx + 9, 44], [cx - 9, 44]], { r: 1.4 }), C.brown);
  F.piece(chain([[cx + 8, sh + 3, 3], [cx + 9.6, sh + 10, 2.8], [cx + 6, sh + 17, 2.2]]), C.brown);
  const H = t >= 3 ? [cx - 15, t === 3 ? sh - 2 : sh - 9] : [cx - 6, sh + 17]; F.piece(chain(t >= 3 ? [[cx - 8, sh + 3, 3], [cx - 14, sh + 5, 2.8], [H[0], H[1] + 2, 2.1]] : [[cx - 8, sh + 3, 3], [cx - 9.6, sh + 10, 2.8], [H[0], H[1], 2.2]]), C.brown); if (t >= 3) hand(F, H, C.skin, 'open', -1.6);
  const hx = cx + tip, hy = 17 + B + (tip ? 1 : 0), p = (x, y) => [hx + x + tip * -y * 0.05, hy + y]; F.piece(poly([p(0, -11), p(5, -9), p(8.4, -3), p(8.6, 3), p(6, 9), p(0, 11), p(-6, 9), p(-8.6, 3), p(-8.4, -3), p(-5, -9)], { r: 1.4 }), C.leather); F.piece(ell([hx, hy + 1], 5, 6.6), C.inkD, { flat: true });
  for (const s of [-1, 1]) for (const [a, b] of [[2, 0], [2, 1], [3, 0]]) F.dot(hx - 0.5 + s * (a - 0.5), hy + b - (s > 0 ? tip * 0.5 : 0), a === 3 ? 'ember2' : 'gold1');
  return against(F.frame(cx, g), ['gold1', 'ember2']);
}
const drink = () => [0, 0.45, 1, 0.45].map((u, i) => { const f = person({ ...DRINK, prop: 'mugup', up: u }, { bob: i === 2 ? -1 : 0 }); return against(f, GL(DRINK)); });
export default { inside: {
  hood: () => as(HOODED, walk(HOODED)), carry: () => as(CARRY, walk(CARRY)), nun: () => as(NUN, walk(NUN)), old: () => as(OLD, walk(OLD)), man: () => as(HAT, walk(HAT)),
  drink, pray: () => [0, 1, 2, 1].map((b) => against(person({ ...PRAY, hunch: 1 + b * 0.8 }, { bob: b }), GL(PRAY))), look: () => [0, 1, 2, 3, 4].map(facing), kid: () => [0, 1, 2, 3].map((t) => against(child(t, t < 0 ? 1 : 0), ['gold0', 'ember2'])),
} };
