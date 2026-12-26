// Round 211: what a season lays on Vael. `fall(f, kind)` returns a frame of the same size that holds only what fell on
// picture `f`: snow (`s`: thick on every roof, a lip and icicles at the eaves, a cap on every ledge) or ash (`a`: thin and
// grey, lying in streaks). The game draws it over the plain sheet (`dressTown`), so a season costs one small extra picture
// a sheet. Roofs come from Art.shingles and Art.thatch, which note where they laid tiles (`up`).
import { IDX, FINE } from './palette.mjs';
import { noise as nz, hash as hh } from './models/build.mjs';
const R = (ramp, s) => IDX[FINE[ramp][Math.max(0, Math.min(8, Math.round(s)))]];
export const FALLS = ['city', 'town', 'town2', 'street', 'moor', 'fen', 'ash', 'salt', 'wild', 'camp', 'offer', 'port']; // round 212: the regions too
const FIGURE = /(walk|kid|odile|vane|pell|crier|hollis|barkeep|beggar|enchanter|plushseller|cat)/, NONE = /^(wallside|wallfoot|quay|setts|bridge|yard|chalk|fence|street\d|gravebed|puddle|worn|decal|heather|lily|scum|plaguepit|rick|netline|ashpatch|saltpan|leaves|needles|pebbles|roots|flower|fringe|frog|crab|pot~|lampole~|furnace~|kiln)/;
export function fall(name, f, kind) {
  const { w, h, px } = f, out = new Int16Array(w * h).fill(-1), ink = IDX.outline, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : px[y * w + x]), snow = kind === 's';
  if (NONE.test(name)) return { w, h, px: out };
  const lit = (s) => (snow ? (s < 1 ? R('iron', 0) : s < 2 ? R('iron', 1) : s < 3 ? R('iron', 2) : R('iron', 3.4)) : s < 1 ? R('stone', 0) : s < 2 ? R('stone', 1) : s < 3 ? R('stone', 2) : R('stone', 4)), put = (x, y, s) => { if (x >= 0 && y >= 0 && x < w && y < h) out[y * w + x] = lit(s); };
  const thin = FIGURE.test(name), up = f.up;
  // Roofs: what lies there covers the tiles except where it slid off, and ends in a lip over the eave.
  if (up) for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!up[y * w + x] || at(x, y) < 0) continue; let t = 0; while (up[(y - t - 1) * w + x]) t++; let b = 0; while (y + b + 1 < h && up[(y + b + 1) * w + x]) b++;
      const lay = (Y) => (snow ? nz(x * 0.055, Y * 0.09, 41) * 0.65 + nz(x * 0.19, Y * 0.24, 42) * 0.35 : nz(x * 0.026, Y * 0.17, 41) * 0.7 + nz(x * 0.16, Y * 0.3, 42) * 0.3), n = lay(y), k = n - (snow ? 0.4 : 0.6) + (b < 6 ? 0.1 : 0) + (t < 5 ? 0.16 : 0); if (k < 0) continue;
      const above = k < 0.03 ? 1.4 : 0, below = lay(y + 1) - (snow ? 0.4 : 0.6) + (b < 7 ? 0.1 : 0) + (t < 4 ? 0.16 : 0) < 0; // the edge that stands over bare tiles is in shade
      const right = !up[y * w + x + 1]; put(x, y, below || right ? 3 : (b < 3 ? 1 : nz(x * 0.035, y * 0.13, 44) > (snow ? 0.6 : 0.5) ? 1 : 0) + above * 0.5);
      if (b === 0 && y + 1 < h && k > 0.02) { put(x, y + 1, 1); if (y + 2 < h) put(x, y + 2, 3); if (snow && hh(x, y, 46) > 0.8 && hh(x - 1, y, 46) <= 0.8) { const l = 3 + Math.floor(hh(x, y, 47) * 7); for (let j = 0; j < l && y + 3 + j < h; j++) out[(y + 3 + j) * w + x] = R(j > l - 3 ? 'holy' : 'iron', j > l - 3 ? 3 : 1); } } }
  // Every other ledge: from the top of each column down, a cap as deep as the ledge is broad.
  for (let x = 0; x < w; x++) { let y = 0; while (y < h && at(x, y) < 0) y++; if (y >= h) continue; const top = y; let run = 0; while (at(x, y + run) >= 0) run++; if (run < 4) continue; if (up && (up[(y + 1) * w + x] || up[(y + 2) * w + x])) { if (snow) put(x, top, 0); continue; }
    const hgt = (d) => { let q = top - 6; while (q < top + 7 && at(x + d, q) < 0) q++; return q - top; }, L = hgt(-1), Rr = hgt(1), steep = Math.max(L, Rr) > 3; let bw = 1; for (const s of [-1, 1]) for (let j = 1; j < 6; j++) { const q = [top - 1, top, top + 1].some((v) => at(x + s * j, v) >= 0 && at(x + s * j, v - 3) < 0); if (!q) break; bw++; }
    let d = thin ? 1 : Math.min(bw < 3 ? 1 : bw < 6 ? 2 : 3 + Math.round(nz(x * 0.14, top * 0.05, 48) * 2.4), run >> 1); if (steep) d = Math.min(d, 1); if (!snow) d = d > 2 ? 2 : nz(x * 0.3, top * 0.1, 49) > 0.42 ? 1 : 0; if (thin && nz(x * 0.4, 3, 50) < 0.35) continue;
    for (let j = 0; j < d; j++) if (at(x, top + j) >= 0) put(x, top + j, j === d - 1 && d > 1 ? 3 : j === 0 ? 0 : 1); }
  return { w, h, px: out };
}
