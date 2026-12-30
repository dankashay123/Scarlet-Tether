// Round 198: lays the mirror image of a frame's left half over its right half, so an icon is the same on both sides.
// Round 269: a single white pixel is a gleam; mirrored it is two, and two dots side by side are eyes. Such a pair takes the colour beside it.
import { IDX } from './palette.mjs';
const W = IDX.white;
export const mir = (f) => {
  const px = f.px.slice(), w = f.w; for (let y = 0; y < f.h; y++) for (let x = 0; x < w >> 1; x++) px[y * w + w - 1 - x] = px[y * w + x];
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= f.h ? -1 : px[y * w + x]);
  for (let y = 0; y < f.h; y++) for (let x = (w >> 1) - 2; x >= 0 && w - 1 - 2 * x < 16; x--) {
    if (at(x, y) !== W) continue; const n = {}; let alone = true;
    for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (u || v) { const c = at(x + u, y + v); if (c === W) alone = false; else if (c >= 0 && c !== IDX.outline) n[c] = (n[c] || 0) + 1; }
    const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (alone && best) px[y * w + x] = px[y * w + w - 1 - x] = +best[0];
  }
  return { ...f, px };
};
