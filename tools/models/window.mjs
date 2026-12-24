// Round 210: the Window. Sheet `window`: `emb`, the little pictures painted on the panes, one a stat (the order of WIN_IDS in
// index.html), 17 px, cut from the talents' glyphs so a pane and a talent for the same thing look alike; pale glass in a dark line.
import { IDX } from '../palette.mjs';
import { TAL_G } from './glyphs.mjs';

const { abs, floor, min } = Math;
export const EMBLEMS = [['might', 'blood'], ['heavy', 'blood'], ['precise', 'blood'], ['bane', 'blood'], ['execute', 'blood'], ['quick', 'blood'],
  ['devout', 'holy'], ['ritepower', 'holy'], ['reckon', 'holy'], ['piety', 'holy'], ['again', 'holy'], ['chant', 'holy'],
  ['vigour', 'flame'], ['warding', 'flame'], ['mend', 'flame'], ['orbs', 'flame'], ['steadfast', 'flame'], ['grace', 'flame'],
  ['feet', 'gold'], ['quickdash', 'gold'], ['windstep', 'gold'], ['fortune', 'gold'], ['zeal', 'gold'], ['poise', 'gold']];
const SECOND = { blood: 'gold', holy: 'bone', flame: 'gold', gold: 'bone' };
function emblem(id, ramp, size = 17) {
  const g = TAL_G[id], f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = (size - 1) / 2, R = 7.4, hit = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { // four looks a pixel: thin strokes survive the small size
    const n = [0, 0, 0, 0]; for (const [u, w] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) n[g(abs(x - c + u) / R, (y - c + w) / R)]++;
    const k = n[3] > 1 ? 3 : n[1] + n[2] > 1 ? (n[2] >= n[1] ? 2 : 1) : 0; hit[y * size + x] = k;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const k = hit[y * size + x]; if (k === 1) f.px[y * size + x] = IDX[`bone${min(2, floor(y / 8))}`]; else if (k === 2) f.px[y * size + x] = IDX[`${SECOND[ramp]}${1 + floor(y / 9)}`]; else if (k === 3) f.px[y * size + x] = IDX.outline; }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!hit[y * size + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, w]) => { const X = x + u, Y = y + w; return X >= 0 && Y >= 0 && X < size && Y < size && hit[Y * size + X] % 3; })) f.px[y * size + x] = IDX.outline;
  return f;
}
export default { window: { emb: () => EMBLEMS.map(([id, r]) => emblem(id, r)) } };
