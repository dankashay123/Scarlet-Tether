// Round 193: the building kit. Walls, roofs, doors and rocks drawn straight in pixels, the way the piece renderer
// (ink.mjs) draws figures: every stone, plank and shingle is placed one by one, with its own tone, a lit top-left edge
// and a dark lower edge. Nothing is a smooth form with noise on it (that read as camouflage).
//   const A = new Art(w, h);
//   A.stones(rect(20, 58, 96, 101), { bw: 11, bh: 6 });  A.shingles(pg([...]), {...});  A.hole(...);  return A.frame();
// Shapes are tests (x, y) => inside. Tones are steps 0 (light) to 8 (dark) of a palette ramp. Sizes are final pixels.
import { IDX, FINE } from '../palette.mjs';

export const { sin, cos, PI, floor, round, abs, hypot, max, min } = Math;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export const noise = (x, y, s = 0) => { const X = floor(x), Y = floor(y), u = x - X, v = y - Y, k = (t) => t * t * (3 - 2 * t), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return a + (b - a) * k(u) + (c - a) * k(v) + (a - b - c + d) * k(u) * k(v); };
export const rect = (x0, y0, x1, y1) => { const f = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1; f.bb = [x0, y0, x1, y1]; return f; };
export const pg = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), f = (x, y) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) k = !k; } return k; }; f.bb = [floor(min(...xs)), floor(min(...ys)), Math.ceil(max(...xs)), Math.ceil(max(...ys))]; return f; };
export const oval = (cx, cy, rx, ry) => { const lim = rx > 2.5 && ry > 2.5 ? 0.985 : 1, f = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= lim; f.bb = [floor(cx - rx), floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry)]; return f; };
// A doorway or window: straight sides, a pointed (or round) head.
export const arch = (cx, base, hw, h, round_ = false) => { const sp = base - h + (round_ ? hw : hw * 1.5), f = (x, y) => { const ax = abs(x - cx); if (y > base || ax > hw) return false; if (y >= sp) return true; return round_ ? hypot(ax, y - sp) <= hw : hypot(ax + hw * 0.6, y - sp) <= hw * 1.6 + 0.2; }; f.bb = [floor(cx - hw), floor(base - h) - 1, Math.ceil(cx + hw), base]; return f; };
export const but = (a, ...b) => { const f = (x, y) => a(x, y) && !b.some((q) => q(x, y)); f.bb = a.bb; return f; };
export const and = (a, b) => { const f = (x, y) => a(x, y) && b(x, y); f.bb = a.bb; return f; };

// Leaves lying over one another: the nearest of a jittered grid of leaf points; returns a tone offset.
export const leaf = (x, y, size, seed) => { let d1 = 99, d2 = 99, k = 0, lx = 0, ly = 0; const X = floor(x / size), Y = floor(y / size); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const px = (X + i + 0.15 + hash(X + i, Y + j, seed) * 0.7) * size, py = (Y + j + 0.15 + hash(X + i, Y + j, seed + 1) * 0.7) * size, a = hash(X + i, Y + j, seed + 2) * 3.1, dx = x - px, dy = y - py, u = dx * cos(a) + dy * sin(a), v = -dx * sin(a) + dy * cos(a), d = hypot(u * 0.72, v * 1.25); if (d < d1) { d2 = d1; d1 = d; k = hash(X + i, Y + j, seed + 3); lx = dx; ly = dy; } else if (d < d2) d2 = d; } return (k - 0.5) * 1.8 + (d2 - d1 < 0.55 ? 1.8 : lx + ly < -0.8 ? -1 : 0); };

const STILL = typeof process !== 'undefined' && process.env.STILL; // for previews: moving parts drawn into the picture
export class Art {
  constructor(w, h) { this.w = w; this.h = h; this.r = new Array(w * h).fill(null); this.s = new Float32Array(w * h); }
  set(x, y, r, s) { x = round(x); y = round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.r[i] = r; this.s[i] = s; }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.r[y * this.w + x] != null; }
  dot(x, y, name) { this.set(x, y, name, 0); } // a palette name, as is
  each(f, fn) { const [x0, y0, x1, y1] = f.bb; for (let y = max(0, y0); y <= min(this.h - 1, y1); y++) for (let x = max(0, x0); x <= min(this.w - 1, x1); x++) if (f(x, y)) fn(x, y, y * this.w + x); return this; }
  shade(f, k) { return this.each(f, (x, y, i) => { if (this.r[i] != null) this.s[i] += typeof k === 'function' ? k(x, y) : k; }); }
  clear(f) { return this.each(f, (x, y, i) => { this.r[i] = null; }); }
  // Courses of cut stone (or brick): uneven blocks, dark joints, some cracked, chipped or gone.
  stones(f, { ramp = 'stone', bw = 11, bh = 6, base = 4, seed = 0, worn = 0.08, gone = 0.02, k = null, vary = 1.5 } = {}) {
    const [x0, y0, x1, y1] = f.bb, ys = []; for (let y = y0 - floor(hash(1, seed) * 3), j = 0; y <= y1; j++) { const h = max(3, bh + floor(hash(j, seed, 3) * 3) - 1); ys.push([y, h, j]); y += h; }
    for (const [y, h, j] of ys) for (let x = x0 - floor(hash(j, seed, 4) * bw), n = 0; x <= x1; n++) {
      const w = max(4, round(bw * (0.65 + hash(n, j, seed + 5) * 0.8))), t = base + (hash(n, j, seed + 6) - 0.5) * vary, q = hash(n, j, seed + 7), hole = q < gone, crack = q > 1 - worn, cx = x + 2 + floor(hash(n, j, seed + 8) * (w - 4));
      for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
        const X = x + u, Y = y + v; if (!f(X, Y) || X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
        const joint = v === h - 1 || u === w - 1, corner = (u === 0 || u === w - 2) && (v === 0 || v === h - 2) && hash(n * 4 + (u ? 1 : 0), j * 2 + (v ? 1 : 0), seed) > 0.5;
        let s = t; if (joint || corner) s = base + 2.6; else if (hole) s = 7.4 - (v === h - 2 ? 1.6 : 0); else { if (v === 0) s -= 1; else if (u === 0) s -= 0.6; if (v === h - 2) s += 0.8; else if (u === w - 2) s += 0.6; if (crack && abs(X - cx - floor((v * 3) / h * (n % 2 ? 1 : -1))) < 1) s = base + 2.2; }
        this.set(X, Y, ramp, s + (k ? k(X, Y) : 0));
      }
      x += w;
    }
    return this;
  }
  // Boards, upright or level: each its own tone and length, grain lines, nail heads, a dark gap between.
  planks(f, { ramp = 'wood', w = 6, base = 5, seed = 0, level = false, k = null, nails = true, broken = 0, len = 40 } = {}) {
    const [x0, y0, x1, y1] = f.bb;
    return this.each(f, (x, y) => { const p = level ? y - y0 : x - x0, q = level ? x - x0 : y - y0, L = level ? x1 - x0 : y1 - y0, b = floor(p / w), u = p - b * w, off = floor(hash(b, seed, 2) * len), seg = floor((q + off) / len), t = base + (hash(b, seg, seed) - 0.5) * 1.6;
      if (broken && hash(b, seed, 9) < broken && q > L * (0.4 + hash(b, seed, 10) * 0.5) + (u % 2) * 2) return;
      let s = t; if (u === w - 1) s = base + 2.8; else if (u === 0) s -= 0.8; else if (hash(b * 7 + u, floor((q + off) / 7), seed + 1) > 0.72) s += 0.9; if ((q + off) % len === 0) s = base + 2.4; if (nails && u === floor(w / 2) && ((q + off) % len === 2 || (q + off) % len === len - 2)) s = 8;
      this.set(x, y, ramp, s + (k ? k(x, y) : 0)); });
  }
  // Slates or tiles in overlapping rows counted up from the eave; sag bends the rows, gone leaves holes to the dark.
  roofed(f, ramp) { this.up ||= new Array(this.w * this.h).fill(null); this.each(f, (x, y, i) => { this.up[i] = ramp; }); } // where snow can lie (round 211, tools/snow.mjs)
  shingles(f, { ramp = 'slate', row = 5, w = 6, base = 4, seed = 0, gone = 0.02, k = null, sag = () => 0, slant = () => 0, round_ = true } = {}) {
    const [x0, , , y1] = f.bb;
    this.roofed(f, ramp); return this.each(f, (x, y) => { const Y = y1 - y + sag(x), j = floor(Y / row), v = row - 1 - (floor(Y) - j * row), X = x - x0 + slant(x, y) + (j % 2 ? w / 2 : 0) + 400, n = floor(X / w), u = floor(X - n * w), t = base + (hash(n, j, seed) - 0.5) * 1.7, end = round_ && (u === 0 || u === w - 1) ? row - 2 : row - 1;
      let s = t; if (hash(n, j, seed + 3) < gone) s = 7.6; else if (v >= end) s = base + 2.4; else if (u === w - 1) s = base + 1.6; else if (v === 0) s += 0.9; else if (v === end - 1) s -= 0.9; else if (u === 0) s -= 0.3;
      this.set(x, y, ramp, s + (k ? k(x, y) : 0)); });
  }
  // Thatch, turf or hay: bundles hanging in courses, strand by strand, ragged at every lower edge.
  thatch(f, { ramp = 'sand', row = 11, base = 5, seed = 0, k = null, sag = () => 0, slant = () => 0, strand = 1.2 } = {}) {
    const [x0, , , y1] = f.bb;
    this.roofed(f, ramp); return this.each(f, (x, y) => { const c = round(x - x0 + slant(x, y)) + 300, Y = y1 - y + sag(x) + hash(c, 1, seed) * 5 + noise(c * 0.2, 2, seed) * 4, j = floor(Y / row), v = Y - j * row, g = hash(c, j, seed + 1);
      let s = base + (noise(c * 0.35, j * 3, seed + 2) - 0.5) * 1.6 + (g > 0.76 ? 1.3 : g < 0.2 ? -1 : 0) * (strand / 1.2); if (v < 1.4) s = base + 2.8; else if (v < 3) s -= 1; else if (v > row - 2.5) s += 1;
      this.set(x, y, ramp, s + (k ? k(x, y) : 0)); });
  }
  // Rock in broken beds: ledges that catch the light, shadow under each, cracks down through them.
  strata(f, { ramp = 'stone', base = 4, bed = 9, seed = 0, k = null, tilt = 0.06, crackN = 7 } = {}) {
    const [x0, y0, x1] = f.bb, W = x1 - x0;
    return this.each(f, (x, y) => { const q = y - y0 + (x - x0) * tilt + noise(x * 0.12, 0, seed) * 5, j = floor(q / bed), v = q - j * bed, nx = x + hash(j, seed, 4) * 40, cr = floor(nx / (W / crackN) + noise(y * 0.1, j, seed) * 0.4), cr2 = floor((nx + 1) / (W / crackN) + noise(y * 0.1, j, seed) * 0.4), t = base + (hash(cr, j, seed + 1) - 0.5) * 2.4;
      let s = t; if (v < 1.2) s -= 1.6; else if (v < 2.6) s -= 0.7; else if (v > bed - 1.2) s = base + 3; else if (v > bed - 2.8) s += 1.2; if (cr !== cr2 && v > 1) s = base + 2.8; else if (hash(cr, j, seed + 6) > 0.6 && noise(x * 0.4, y * 0.25, seed + 8) > 0.7) s += 1;
      this.set(x, y, ramp, s + (k ? k(x, y) : 0)); });
  }
  // A loose stone: facets split along a ridge, lit from the top left.
  rock(cx, cy, rx, ry, { ramp = 'stone', base = 4, seed = 0 } = {}) {
    const n = 7, P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + hash(i, seed) * 0.5, r = 0.82 + hash(i, seed, 1) * 0.3; P.push([cx + cos(a) * rx * r, cy + sin(a) * ry * r * (sin(a) > 0 ? 0.85 : 1)]); }
    const f = pg(P), px = cx + rx * (0.1 + hash(seed, 3) * 0.25), py = cy - ry * 0.15;
    this.each(f, (x, y) => { const a = Math.atan2((y - py) / ry, (x - px) / rx), side = a > -2.9 && a < -0.75 ? -1.3 : a >= -0.75 && a < 0.6 ? 0.9 : a >= 0.6 && a < 2.2 ? 1.8 : 0; this.set(x, y, ramp, base + side + (noise(x * 0.5, y * 0.5, seed) > 0.72 ? 0.8 : 0)); });
    this.rim(f); return f;
  }
  // A dark line round a shape, only where it covers other things or nothing.
  rim(f, ramp = 'ink', s = 0) { const [x0, y0, x1, y1] = f.bb; for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (!f(x, y) && (f(x + 1, y) || f(x - 1, y) || f(x, y + 1) || f(x, y - 1))) this.dot(x, y, 'ink0'); return this; }
  fill(f, ramp, s, k = null) { return this.each(f, (x, y) => this.set(x, y, ramp, s + (k ? k(x, y) : 0))); }
  // A beam or post from a to b, w thick: a lit edge, grain, a dark edge.
  beam(a, b, w, { ramp = 'wood', base = 5, seed = 0, rim = true } = {}) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = w / 2, lit = -uy * -0.56 + ux * -0.68 > 0 ? 1 : -1;
    const f = pg([[a[0] - uy * h, a[1] + ux * h], [b[0] - uy * h, b[1] + ux * h], [b[0] + uy * h, b[1] - ux * h], [a[0] + uy * h, a[1] - ux * h]]);
    if (rim) this.rim(f); return this.each(f, (x, y) => { const t = (x - a[0]) * ux + (y - a[1]) * uy, v = (-(x - a[0]) * uy + (y - a[1]) * ux) * lit / h, g = hash(round(v * w), floor(t / 8), seed); this.set(x, y, ramp, base - (v > 0.45 ? 1.2 : 0) + (v < -0.4 ? 1.6 : 0) + (g > 0.75 ? 0.9 : 0)); });
  }
  // A round thing seen from the side (bell, post, pot): r(y) is its half width.
  turned(cx, y0, y1, r, { ramp, base = 4, spec = 1, k = null } = {}) { const f = (x, y) => y >= y0 && y <= y1 && abs(x - cx) <= r(y); let m = 0; for (let y = y0; y <= y1; y++) m = max(m, r(y)); f.bb = [floor(cx - m), y0, Math.ceil(cx + m), y1]; this.rim(f); return this.each(f, (x, y) => { const u = (x - cx) / max(1, r(y)); this.set(x, y, ramp, base + (u < -0.72 ? 0.8 : u < -0.3 ? -1.8 * spec : u < 0.15 ? -0.4 : u < 0.6 ? 1.2 : 2.6) + (k ? k(x, y) : 0)); }); }
  // An opening: black inside, a lit sill, the far jamb catching light; fire puts a low glow in it, eyes something watching.
  hole(f, { fire = 0, eyes = null, jamb = 'stone', depth = 2 } = {}) {
    const [x0, y0, x1, y1] = f.bb, cx = (x0 + x1) / 2;
    this.each(f, (x, y) => { let r = 'ink', s = 1; if (!f(x + depth, y)) { r = jamb; s = 5.4; } else if (!f(x, y - depth - 1) || !f(x - 1, y)) s = 0; else if (fire) { const u = (y1 - y) / (y1 - y0) + abs(x - cx) / (x1 - x0) * 0.7 + (noise(x * 0.5, y * 0.4, x0) - 0.5) * 0.4; if (u < fire) { r = 'ember'; s = clamp(2 + u / fire * 5.4, 2, 7.6); } } this.set(x, y, r, s); });
    if (eyes) { const [ex, ey, col = 'flame1', gap = 3] = eyes; this.dot(ex, ey, col); this.dot(ex + gap, ey, col); }
    return this;
  }
  bars(f, { w = 5, ramp = 'ink', s = 2, cross = true } = {}) { const [x0, y0, x1, y1] = f.bb, m = round((y0 + y1) / 2); return this.each(f, (x, y) => { if ((x - x0) % w === w - 1 || (cross && y === m)) this.set(x, y, ramp, s); }); }
  // A plank door on iron straps.
  door(f, { base = 5, seed = 0, straps = 2, ring = 1 } = {}) { const [x0, y0, x1, y1] = f.bb; this.planks(f, { base, seed, w: 4, nails: false, len: 60 }); this.each(f, (x, y) => { if (!f(x, y - 1) || !f(x - 1, y) || !f(x, y - 2)) this.set(x, y, 'ink', 1); }); for (let i = 0; i < straps; i++) { const y = round(y0 + (y1 - y0) * (0.3 + i * 0.4)); this.each(f, (x, Y) => { if (Y === y || Y === y + 1) this.set(x, Y, 'iron', Y === y ? 5 : 7); }); } if (ring) { const y = round((y0 + y1) / 2) + 1; this.dot(x1 - 3, y, 'gold2'); this.dot(x1 - 3, y + 1, 'gold3'); } return this; }
  // Stones set round an opening.
  surround(f, { w = 4, ramp = 'stone', base = 3, seed = 0, seg = 5 } = {}) { const [x0, y0, x1, y1] = f.bb, cx = (x0 + x1) / 2, cy = y0 + (x1 - x0) * 0.75, near = (x, y) => { for (let d = 1; d <= w; d++) for (let a = 0; a < 12; a++) if (f(x + cos(a * PI / 6) * d, y + sin(a * PI / 6) * d)) return d; return 0; }, g = (x, y) => !f(x, y) && y <= y1 && near(x, y) > 0; g.bb = [x0 - w, y0 - w, x1 + w, y1];
    this.each(g, (x, y) => { const d = near(x, y), t = y > cy ? y : Math.atan2(y - cy, x - cx) * (x1 - x0) * 0.62 + 200, n = floor(t / seg), j = floor(t) % seg === 0; this.set(x, y, ramp, j ? base + 2.6 : base + (hash(n, x > cx ? 1 : 0, seed) - 0.5) * 1.4 + (d === w ? -0.9 : 0) + (d === 1 ? 1.5 : 0)); }); return this.rim(g); }
  // Moss and damp creeping up from the foot and hanging from ledges, in clumps with a lit top.
  moss(f, { h = 12, seed = 0, amt = 0.5, ramp = 'grass', base = 6 } = {}) { const y1 = f.bb[3], bare = (x, y) => /^(ink|ember|gold|iron)/.test(this.r[y * this.w + x]); const on = (x, y) => f(x, y) && this.has(x, y) && !bare(x, y) && noise(x * 0.15, y * 0.19, seed) > 1 - amt * (0.12 + 1.1 * clamp(1 - (y1 - y) / h, 0, 1)); this.each(f, (x, y, i) => { if (!on(x, y)) return; this.r[i] = ramp; this.s[i] = !on(x, y - 1) ? base - 1.6 : !on(x, y + 1) ? base + 1.6 : base + (hash(x, y, seed) > 0.8 ? -0.8 : 0); }); return this; }
  // Ivy: small leaves laid over one another, lit at the top left of the mass.
  ivy(f, { ramp = 'pine', base = 5, seed = 0 } = {}) { this.each(f, (x, y) => { let s = base + leaf(x, y, 3.8, seed); if (!f(x - 1, y - 2)) s -= 1.2; else if (!f(x + 1, y + 2)) s += 1.8; this.set(x, y, ramp, s); }); return this.rim(f); }
  // Dark streaks run down from (x, y).
  stain(x, y, l, seed = 0, d = 1.3) { for (let i = 0; i < l; i++) { const X = round(x + (noise(i * 0.2, seed, 3) - 0.5) * 2); if (this.has(X, y + i)) this.s[(y + i) * this.w + X] += d; if (i < l * 0.5 && this.has(X + 1, y + i)) this.s[(y + i) * this.w + X + 1] += d * 0.7; } return this; }
  // A tree without leaves: trunk, boughs and twigs, bark in long splits, one dark line round the whole.
  tree(cx, g, hgt, r, { ramp = 'wood', base = 5, seed = 0, depth = 5, lean = 0, spread = 0.55, fork = 0.42, droop = 0, knot = true } = {}) {
    const segs = [], tips = [], grow = (x, y, a, l, w, d, k) => { let px = x, py = y, ang = a; const n = 3; for (let i = 0; i < n; i++) { ang += (hash(k, i, seed) - 0.5) * 0.36 + droop * (depth - d) * 0.05 * (ang > 0 ? 1 : -1); const nx = px + sin(ang) * l / n, ny = py - cos(ang) * l / n, w0 = w * (1 - i * 0.12), w1 = w * (1 - (i + 1) * 0.12); segs.push([px, py, nx, ny, w0, w1, d]); if (d < depth && d > 0 && w > 1.6 && hash(k, i, seed + 4) > 0.62) grow(nx, ny, ang + (hash(k, i, seed + 5) > 0.5 ? 0.9 : -0.9), l * 0.42, w * 0.4, d - 2, k * 5 + i + 11); px = nx; py = ny; }
      if (d <= 0 || w < 0.7) { tips.push([px, py]); return; } const q = hash(k, 7, seed) > 0.5 ? 1 : -1; grow(px, py, ang + q * spread * (0.6 + hash(k, 8, seed) * 0.7), l * (0.66 + hash(k, 9, seed) * 0.16), w * 0.6, d - 1, k * 2 + 1); grow(px, py, ang - q * spread * (0.5 + hash(k, 3, seed) * 0.8), l * (0.6 + hash(k, 2, seed) * 0.2), w * 0.52, d - 1, k * 2 + 2); };
    grow(cx, g, lean, hgt * fork, r, depth, 1);
    { let x0 = cx, x1 = cx, y0 = g; for (const q of segs) { x0 = min(x0, q[2] - q[5]); x1 = max(x1, q[2] + q[5]); y0 = min(y0, q[3] - q[5]); } const L = min(1, (cx - 3) / (cx - x0 || 1)), R = min(1, (this.w - 4 - cx) / (x1 - cx || 1)), V = min(1, (g - 3) / (g - y0 || 1)), fx = (x) => cx + (x - cx) * (x < cx ? L : R), fy = (y) => g - (g - y) * V; for (const q of segs) { q[0] = fx(q[0]); q[2] = fx(q[2]); q[1] = fy(q[1]); q[3] = fy(q[3]); } for (const t of tips) { t[0] = fx(t[0]); t[1] = fy(t[1]); } } // squeezed to fit the frame
    for (const [dx, l] of [[-1.7, 0.55], [1.65, 0.5], [-0.8, 0.4], [0.9, 0.4]]) segs.unshift([cx + dx * r, g + (abs(dx) < 1 ? 2 : 0), cx + dx * 0.35 * r, g - r * l * 1.5, r * 0.24, r * 0.52, depth]);
    const cap = ([ax, ay, bx, by, w0, w1]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = max(w0, w1) + 1, f = (x, y) => { const t = clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1); return hypot(x - ax - dx * t, y - ay - dy * t) <= max(0.5, w0 + (w1 - w0) * t); }; f.bb = [floor(min(ax, bx) - m), floor(min(ay, by) - m), Math.ceil(max(ax, bx) + m), min(this.h - 1, Math.ceil(max(ay, by) + m))]; return f; };
    segs.sort((a, b) => a[6] - b[6] || a[4] - b[4]); for (const s of segs) this.rim(cap(s)); // rims first, so joints run together
    for (const s of segs) { const [ax, ay, bx, by, w0, w1] = s, dx = bx - ax, dy = by - ay, L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; this.each(cap(s), (x, y) => { const t = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1), w = max(0.6, w0 + (w1 - w0) * t), nx = (x - ax - dx * t) / w, ny = (y - ay - dy * t) / w, u = nx * 0.8 + ny * 0.6, v = (-(x - ax) * uy + (y - ay) * ux), n = noise(v * 0.7 + 40, ((x - ax) * ux + (y - ay) * uy) * 0.12 + s[6] * 7, seed); this.set(x, y, ramp, base + u * 1.9 + (w > 2 ? (n > 0.62 ? 1.7 : n < 0.3 ? -0.9 : 0) : 0)); }); }
    if (knot && r > 5) { const kx = cx + lean * hgt * 0.2 + r * 0.1, ky = g - hgt * 0.24; for (const [a, b, q] of [[3.4, 5.4, 7], [2, 4, 0]]) this.each(oval(kx, ky, a, b), (x, y) => this.set(x, y, q ? ramp : 'ink', q)); this.dot(round(kx) - 1, round(ky), 'ember2'); this.dot(round(kx) + 1, round(ky) - 1, 'ember2'); }
    return tips;
  }
  // Leaves in clumps, back ones dark, front ones lit at the top left, ragged at the edge with gaps between.
  leaves(clumps, { ramp = 'grass', base = 5, seed = 0, size = 4 } = {}) {
    clumps.forEach(([cx, cy, r, b = 0], k) => { const f = (x, y) => { const d = hypot(x - cx, (y - cy) * 1.15), a = Math.atan2(y - cy, x - cx); return d < r * (0.8 + noise(a * 3 + 9, k, seed) * 0.34) && !(d > r * 0.6 && hash(floor(x / 2), floor(y / 2), seed + k) > 0.86); }; f.bb = [floor(cx - r * 1.2), floor(cy - r * 1.2), Math.ceil(cx + r * 1.2), Math.ceil(cy + r * 1.2)]; this.rim(f);
      this.each(f, (x, y) => { const dx = (x - cx) / r, dy = (y - cy) / r; this.set(x, y, ramp, base + b + (dx * 0.8 + dy * 1.5) * 1.5 + leaf(x + k * 17, y + k * 9, size * 0.92, seed + k)); }); });
    return this;
  }
  // Hung cloth: folds down its length, a torn lower edge.
  cloth(x0, x1, y0, y1, { ramp = 'blood', base = 6, seed = 0, folds: n = 0.45, torn = 10 } = {}) { const f = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 - noise(x * 0.3, 1, seed) * torn - (hash(x, seed) > 0.8 ? torn * 0.4 : 0) && !(y > y1 - torn * 3 && noise(x * 0.35, y * 0.16, seed + 5) > 0.78); f.bb = [x0, y0, x1, y1]; this.rim(f); this.each(f, (x, y) => { const w = sin((x - x0) * n + sin(y * 0.05 + seed) * 1.2); this.set(x, y, ramp, base - w * 1.1 + (y < y0 + 3 ? 1 : 0) + (y - y0) / (y1 - y0) * 1.1 + (x > x1 - 2 ? 1 : 0) + (x === x0 ? -0.7 : 0)); }); return f; }
  // Grass blades along a line, rooted at y.
  grass(x0, x1, y, { h = 5, seed = 0, ramp = 'grass', n = 0.7, base = 5 } = {}) { for (let x = x0; x <= x1; x++) { if (hash(x, seed) > n) continue; const l = 2 + floor(hash(x, seed, 1) * h), d = hash(x, seed, 2) < 0.5 ? -1 : 1; for (let i = 0; i < l; i++) this.set(x + (i > l * 0.6 ? d : 0), y - i, ramp, base + 1.6 - i / l * 2.6 + hash(x, seed, 3)); } return this; }
  // Round 206: what moves. part() draws a piece on a layer of its own (n frames of it for a fire or a wheel); the game lays
  // it over the picture and moves it by its kind (`MOVES` in index.html). still: the first frame is drawn into the picture
  // too (a fire whose place is wholly covered by every frame). wick() marks the tip of a candle.
  part(kind, draw, { n = 1, still = false, line = true } = {}) { const fr = []; for (let i = 0; i < n; i++) { const B = new Art(this.w, this.h); draw(B, i); fr.push(B.frame({ line })); } (this.parts ||= []).push({ kind, fr }); if (still || STILL) draw(this, 0); return this; }
  wick(x, y) { (this.wicks ||= []).push([round(x), round(y)]); return this; }
  frame(o = {}) {
    const { w, h } = this, px = new Int16Array(w * h).fill(-1), X = { ...(this.up ? { up: Uint8Array.from(this.up, (q, i) => (q && (this.r[i] === q || /^(grass|moss)$/.test(this.r[i])) ? 1 : 0)) } : {}), ...(this.parts ? { parts: this.parts } : {}), ...(this.wicks ? { wicks: this.wicks } : {}) };
    for (let i = 0; i < w * h; i++) if (this.r[i] != null) px[i] = IDX[this.r[i]] !== undefined ? IDX[this.r[i]] : IDX[FINE[this.r[i]][clamp(round(this.s[i]), 0, 8)]];
    if (o.line !== false) { const out = Int16Array.from(px); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (px[y * w + x] >= 0) continue; if ((x && px[y * w + x - 1] >= 0) || (x < w - 1 && px[y * w + x + 1] >= 0) || (y && px[(y - 1) * w + x] >= 0) || (y < h - 1 && px[(y + 1) * w + x] >= 0)) out[y * w + x] = IDX.outline; } return { w, h, px: out, ...X }; }
    return { w, h, px, ...X };
  }
}
