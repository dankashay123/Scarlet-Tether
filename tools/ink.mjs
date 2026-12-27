// Round 193: the piece renderer. A figure is built the way a pixel artist builds one: from separate flat pieces laid
// back to front (a boot, a shin, a thigh, a belt, a glove), each with its own dark outline, its own colours and three
// or four hard tones, plus hand-placed stamps for hands and buckles. Pieces of one limb go inside F.limb(), so no line parts them.
//
//   const F = new Fig(w, h);                       // a frame, in model units (1 unit = 1 art pixel)
//   F.piece(chain([[x, y, r], ...]), C.leather);   // a limb: a line of circles, each its own radius
//   F.piece(poly([[x, y], ...]), C.robe, { tex: pleats(...) });
//   F.line([[x, y], ...], 'ink');                  // a crease or strap edge, kept inside what is already drawn
//   F.stamp(x, y, ART, KEY);                       // hand-drawn pixels from rows of characters
//   return F.frame(ax, ay);
//
// Colours: mat(ramp, hi, lit, base, shade[, deep]) picks steps 0 (light) to 8 (dark) of a palette ramp.
// Light comes from the top left. setModelK and setPose (sdf.mjs) are honoured, so deaths and flinches still work.
import { IDX as PIDX, FINE, RGB } from './palette.mjs';
// Colour names: the palette's own (gold0 to gold4, gold1h), plus ramp5 to ramp8 for steps counted on the fine ramp.
export const IDX = { ...PIDX }; for (const r in FINE) for (let i = 5; i < 9; i++) IDX[r + i] ??= PIDX[FINE[r][i]];
import { getModelK, getPose } from './sdf.mjs';

// Palette index to [ramp, step].
const STEP = {}; for (const r in FINE) FINE[r].forEach((nm, i) => { STEP[PIDX[nm]] ??= [r, i]; });
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = Math.hypot;
const L = (() => { const v = [-0.56, -0.68, 0.47], d = hyp(...v); return v.map((c) => c / d); })();
export const OUT = IDX.outline;
// A material: tones from light to dark as palette indices. o.line: the colour of its own outline.
// GRIM: the bright ramps sit a step or two darker than asked, so cloth and flesh stay as sombre as the places they walk.
const GRIM = { crimson: 1, violet: 1.6, moss: 1.4, rot: 2.2, gold: 0.8, rose: 1.4, skin: 1, pine: 0.6, cloth: 0.6, teal: 0.8, brick: 0.8, blood: 0.6 };
export function mat(ramp, hi, lit, base, shade, deep = Math.min(8, shade + 1), o = {}) {
  const G = o.bright ? 0 : GRIM[ramp] || 0, t = [hi, lit, base, shade, deep].map((s, i) => IDX[FINE[ramp][clamp(Math.round(s + G * (i ? 1 : 0.5)), 0, 8)]]);
  return { t, line: o.line ? IDX[o.line] ?? o.line : OUT, ramp, ...o, lineI: undefined };
}
// A light that shines by itself: one bright middle, a rim round it.
// A material whose five tones are named one by one; it folds and outlines as `ramp`.
export const tone = (ramp, ...n) => ({ ...mat(ramp, 0, 1, 2, 4), t: n.map((q) => IDX[q]) });
export const glow = (ramp, a = 0, b = 2, c = 4) => ({ t: [IDX[FINE[ramp][a]], IDX[FINE[ramp][a]], IDX[FINE[ramp][b]], IDX[FINE[ramp][c]], IDX[FINE[ramp][c]]], line: IDX[FINE[ramp][Math.min(8, c + 3)]], ramp, lamp: true });

// ------------------------------------------------------------- shapes ---
// A shape is { d(x, y): signed distance (negative inside), bb: [x0, y0, x1, y1], th: about half its thickness }.
export function chain(pts) {
  const n = pts.length; if (n === 1) return ell([pts[0][0], pts[0][1]], pts[0][2], pts[0][2]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), R = Math.max(...pts.map((p) => p[2]));
  return { th: R, bb: [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R], d: (x, y) => {
    let m = 1e9;
    for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], bx = b[0] - a[0], by = b[1] - a[1], l = bx * bx + by * by || 1e-6, t = clamp(((x - a[0]) * bx + (y - a[1]) * by) / l, 0, 1), v = hyp(x - a[0] - bx * t, y - a[1] - by * t) - (a[2] + (b[2] - a[2]) * t); if (v < m) m = v; }
    return m; } };
}
export function ell(c, rx, ry = rx, rot = 0) {
  const co = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry), m = Math.min(rx, ry);
  return { th: m, bb: [c[0] - R, c[1] - R, c[0] + R, c[1] + R], d: (x, y) => { const u = x - c[0], v = y - c[1], p = (u * co + v * s) / rx, q = (-u * s + v * co) / ry, k = hyp(p, q); if (k < 1e-6) return -m; const g = hyp(p / rx, q / ry) / k; return (k - 1) / g; } };
}
export function poly(pts, o = {}) {
  if (o.smooth) pts = smooth(pts, o.smooth === true ? 5 : o.smooth);
  const n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], r = o.r || 0;
  return { th: o.th ?? Math.min(bb[2] - bb[0], bb[3] - bb[1]) / 2 + r, bb: [bb[0] - r, bb[1] - r, bb[2] + r, bb[3] + r], d: (x, y) => {
    let m = 1e18, ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) { const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9), 0, 1), dx = wx - ex * t, dy = wy - ey * t, q = dx * dx + dy * dy; if (q < m) m = q; if ((ay > y) !== (by > y) && x < ex * (y - ay) / (by - ay) + ax) ins = !ins; }
    return (ins ? -1 : 1) * Math.sqrt(m) - r; } };
}
// A closed curve through the points (Catmull-Rom). A point with a third value of 1 stays a sharp corner.
export function smooth(pts, seg = 5) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) { const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], a = p1[2] ? p1 : p0, b = p2[2] ? p2 : p3;
    for (let k = 0; k < seg; k++) { const t = k / seg, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - a[q]) * t + (2 * a[q] - 5 * p1[q] + 4 * p2[q] - b[q]) * t2 + (3 * p1[q] - a[q] - 3 * p2[q] + b[q]) * t3))); } }
  return out;
}
export const rect = (x, y, w, h, r = 0) => poly([[x + r, y + r], [x + w - r, y + r], [x + w - r, y + h - r], [x + r, y + h - r]], { r });
export const join = (...s) => ({ th: Math.max(...s.map((q) => q.th)), bb: [Math.min(...s.map((q) => q.bb[0])), Math.min(...s.map((q) => q.bb[1])), Math.max(...s.map((q) => q.bb[2])), Math.max(...s.map((q) => q.bb[3]))], d: (x, y) => { let m = 1e9; for (const q of s) m = Math.min(m, q.d(x, y)); return m; } });
export const cut = (a, ...bs) => ({ ...a, d: (x, y) => { let m = a.d(x, y); for (const b of bs) m = Math.max(m, -b.d(x, y)); return m; } });
export const both = (a, b) => ({ ...a, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) });
export const half = (a, fn) => ({ ...a, d: (x, y) => Math.max(a.d(x, y), fn(x, y)) }); // keep where fn < 0
export const rotS = (s, c, a) => { const co = Math.cos(a), si = Math.sin(a), R = Math.max(...[[0, 1], [2, 1], [0, 3], [2, 3]].map(([i, j]) => hyp(s.bb[i] - c[0], s.bb[j] - c[1]))); return { ...s, bb: [c[0] - R, c[1] - R, c[0] + R, c[1] + R], d: (x, y) => { const u = x - c[0], v = y - c[1]; return s.d(c[0] + u * co + v * si, c[1] - u * si + v * co); } }; };
export const ring = (c, rx, ry, t, rot = 0) => { const a = ell(c, rx, ry, rot), b = ell(c, Math.max(0.3, rx - t), Math.max(0.3, ry - t), rot); return { ...a, th: t / 2, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; };

// ------------------------------------------------------------- textures ---
// tex(x, y) shifts the tone (+1 darker, -1 lighter). These are the ones used again and again.
// Pleats of a skirt or robe hanging from (cx, y0): n folds over its half width w(y).
export const pleats = (cx, y0, y1, w0, w1, n = 5, ph = 0, k = 1) => (x, y) => { const t = clamp((y - y0) / (y1 - y0), 0, 1), u = (x - cx) / (w0 + (w1 - w0) * t); const v = ((u * 0.5 + 0.5) * n + ph) % 1, f = (v + 1) % 1; if (t < 0.12) return 0; return f < 0.2 + 0.1 * t ? k : f > 0.72 && t > 0.3 ? -1 : 0; };
// Bands across a limb or a wrapped body: one dark row every `gap`, slanting by `sl`.
export const bands = (gap, sl = 0, ph = 0, k = 1) => (x, y) => { const v = ((y + x * sl + ph) % gap + gap) % gap; return v < 1 ? k : 0; };

// Round 198: monsters are shaded as one rounded body (FORM on: `mon_` sheets). See Fig.form().
const NOSOFT = typeof process !== 'undefined' && !!process.env.NOSOFT; let FORM = false; export const setForm = (v) => { FORM = v; };
// -------------------------------------------------------------- figure ---
export class Fig {
  constructor(w, h) {
    this.k = getModelK(); this.pose = getPose(); const p = this.pose, pad = p ? p.pad || 0 : 0;
    this.w = Math.round(w * this.k / 2) * 2 + pad * 2; this.h = Math.round(h * this.k / 2) * 2 + pad * 2;
    const n = this.w * this.h; this.px = new Int16Array(n).fill(-1); this.id = new Int16Array(n); this.tone = new Int8Array(n).fill(-1); this.mt = [null]; this.n = 0;
    this.ln = new Uint16Array(n); this.gr = [0]; this.grp = 0; this.gn = 0; // ln: which piece's outline a pixel is; gr: the limb a piece belongs to
  }
  soft() { this.body = !NOSOFT; return this; } // round 199: this figure takes form() whatever the sheet (heroes, townsfolk, pets)
  // Pieces laid down inside limb() are one limb: where two of them share a cloth or a skin, no line parts them.
  limb(fn) { const g = this.grp; this.grp = ++this.gn; const r = fn(); this.grp = g; return r; }
  // Model point to pixel space and back (the pose turns the whole figure about its feet).
  fwd(x, y) { x *= this.k; y *= this.k; const p = this.pose; if (!p) return [x, y]; const { rot = 0, pivot: [a, b], dx = 0, dy = 0, pad = 0 } = p, c = Math.cos(rot), s = Math.sin(rot), u = x - a, v = y - b; return [a + u * c - v * s + dx + pad, b + u * s + v * c + dy + pad]; }
  inv(X, Y) { const p = this.pose; if (!p) return [X / this.k, Y / this.k]; const { rot = 0, pivot: [a, b], dx = 0, dy = 0, pad = 0 } = p, c = Math.cos(rot), s = Math.sin(rot), u = X - a - dx - pad, v = Y - b - dy - pad; return [(a + u * c + v * s) / this.k, (b - u * s + v * c) / this.k]; }
  // Lay down one piece. o: tex, bev (how far its rounding reaches in from the edge), flat (no rounding: base tone only),
  // shift (whole piece darker/lighter: +1 for the far limb), line (false: no outline; else a colour), cast (pixels of
  // shadow it throws on what lies under it), on (a piece id or list: draw only over those pieces, e.g. a trim).
  piece(sh, M, o = {}) {
    const { w, h, k } = this, pts = [[sh.bb[0], sh.bb[1]], [sh.bb[2], sh.bb[1]], [sh.bb[0], sh.bb[3]], [sh.bb[2], sh.bb[3]]].map(([x, y]) => this.fwd(x, y));
    const x0 = clamp(Math.floor(Math.min(...pts.map((p) => p[0]))) - 2, 0, w), y0 = clamp(Math.floor(Math.min(...pts.map((p) => p[1]))) - 2, 0, h), x1 = clamp(Math.ceil(Math.max(...pts.map((p) => p[0]))) + 2, 0, w), y1 = clamp(Math.ceil(Math.max(...pts.map((p) => p[1]))) + 2, 0, h);
    const W = x1 - x0, H = y1 - y0, id = ++this.n; this.mt.push(M); this.gr.push(this.grp); if (W <= 0 || H <= 0) return id;
    const D = new Float32Array(W * H), at = (x, y) => D[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [mx, my] = this.inv(x + x0 + 0.5, y + y0 + 0.5); D[y * W + x] = sh.d(mx, my) * k; }
    const on = o.on == null ? null : new Set([].concat(o.on)), grow = o.grow || 0, T = new Int8Array(W * H).fill(-1);
    const bev = (o.bev ?? Math.min(sh.th * 0.95, 6)) * k, sf = (o.shift || 0) + (M.shift || 0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, d = D[i] - grow; if (d >= 0) continue; const I = (y + y0) * w + x + x0; if (on && !on.has(this.id[I])) continue;
      let t = 2;
      if (!o.flat && !M.lamp) { const u = clamp(-d / bev, 0, 1); let gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1); const g = hyp(gx, gy) || 1, s = (1 - u) * 0.94; gx = gx / g * s; gy = gy / g * s; const nl = gx * L[0] + gy * L[1] + Math.sqrt(1 - s * s) * L[2];
        t = nl > 0.9 && !o.dull ? (M.shiny ? 0 : 1) : nl > 0.62 ? 1 : nl > (o.dk ?? 0.12) ? 2 : 3; }
      else if (M.lamp) t = d < -bev * 0.62 ? 0 : d < -bev * 0.3 ? 2 : 3;
      if (o.tex) { const [mx, my] = this.inv(x + x0 + 0.5, y + y0 + 0.5); t += o.tex(mx, my, d) || 0; }
      T[i] = clamp(t + sf, 0, 4);
    }
    // One lone pixel of a tone takes its neighbours' (clean clusters), except where a texture put it there.
    if (!o.tex) for (let pass = 0; pass < 2; pass++) { const S = Int8Array.from(T), g = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : S[y * W + x]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = S[y * W + x]; if (v < 0) continue; const nb = [g(x - 1, y), g(x + 1, y), g(x, y - 1), g(x, y + 1)]; if (nb.includes(v)) continue; const c = nb.filter((q) => q >= 0); if (c.length) T[y * W + x] = c.sort((a, b) => c.filter((q) => q === b).length - c.filter((q) => q === a).length)[0]; } }
    const has = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T[y * W + x] >= 0;
    // The shadow it throws down and to the right on what is already there.
    const cast = o.cast ?? (o.line === false || on ? 0 : 1);
    if (cast) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (has(x, y)) continue; const I = (y + y0) * w + x + x0; if (this.tone[I] < 0 || this.tone[I] > 3) continue; for (let q = 1; q <= cast + 1; q++) if (has(x - Math.min(q, 1), y - q)) { this.tone[I]++; this.px[I] = this.mt[this.id[I]].t[this.tone[I]]; break; } }
    const line = o.line === undefined ? M.line : typeof o.line === 'string' ? IDX[o.line] : o.line;
    if (line !== false) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (has(x, y) || !(has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) continue; const I = (y + y0) * w + x + x0; if (on && !on.has(this.id[I])) continue; this.px[I] = line; this.tone[I] = -1; if (!on) { this.id[I] = 0; this.ln[I] = line === OUT ? id : 0; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = T[y * W + x]; if (t < 0) continue; const I = (y + y0) * w + x + x0; this.px[I] = M.t[t]; this.tone[I] = M.lamp ? -1 : t; this.id[I] = id; this.ln[I] = 0; }
    return id;
  }
  set(X, Y, c, on) { X = Math.floor(X); Y = Math.floor(Y); if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return; const I = Y * this.w + X; if (on === 'any' ? this.px[I] < 0 : on != null && ![].concat(on).includes(this.id[I])) return; this.px[I] = c; this.tone[I] = -1; this.ln[I] = 0; }
  // One hand-placed pixel (k x k at a model scale). c: a palette name; on: only over that piece.
  dot(x, y, c, on) { const v = typeof c === 'number' ? c : IDX[c], K = Math.max(1, Math.round(this.k)); if (v === undefined) throw new Error(`no colour ${c}`); const [X, Y] = this.fwd(Math.floor(x) + 0.5, Math.floor(y) + 0.5); for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.set(X - (K - 1) / 2 + i, Y - (K - 1) / 2 + j, v, on); }
  // A one-pixel line through points. c: a palette name, or a tone shift (number, small) of what is underneath.
  line(pts, c = 'outline', on = 'any') {
    const v = typeof c === 'number' ? c : IDX[c]; if (v === undefined) throw new Error(`no colour ${c}`);
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = this.fwd(pts[i][0], pts[i][1]), [bx, by] = this.fwd(pts[i + 1][0], pts[i + 1][1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let q = 0; q <= n; q++) this.set(ax + (bx - ax) * q / n, ay + (by - ay) * q / n, v, on); }
  }
  // Shift the tone along a line (a soft fold: +1 darker, -1 lighter), only on one piece.
  fold(pts, dt = 1, on = null) {
    const seen = new Set();
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = this.fwd(pts[i][0], pts[i][1]), [bx, by] = this.fwd(pts[i + 1][0], pts[i + 1][1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let q = 0; q <= n; q++) { const X = Math.floor(ax + (bx - ax) * q / n), Y = Math.floor(ay + (by - ay) * q / n), I = Y * this.w + X; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h || seen.has(I) || this.tone[I] < 0) continue; if (on != null && ![].concat(on).includes(this.id[I])) continue; seen.add(I); this.tone[I] = clamp(this.tone[I] + dt, 0, 4); this.px[I] = this.mt[this.id[I]].t[this.tone[I]]; } }
  }
  // Hand-drawn pixels: rows of characters, top left at (x, y). KEY maps a character to a palette name; '.' and ' ' are
  // clear, '#' is the outline. o: flip (mirror), on, rot (about the stamp's middle), line (true: outline it all round).
  stamp(x, y, art, key, o = {}) {
    const rows = Array.isArray(art) ? art : art.split('\n'), h = rows.length, w = Math.max(...rows.map((r) => r.length)); x = Math.round(x); y = Math.round(y);
    const cell = (i, j) => { if (j < 0 || j >= h || i < 0 || i >= w) return -1; const c = rows[j][o.flip ? w - 1 - i : i]; if (c === undefined || c === '.' || c === ' ') return -1; if (c === '#') return OUT; const v = key[c], q = typeof v === 'number' ? v : IDX[v]; if (q === undefined) throw new Error(`stamp: no colour for '${c}'`); return q; };
    const cx = x + w / 2, cy = y + h / 2, a = o.rot || 0, co = Math.cos(a), si = Math.sin(a), R = hyp(w, h) / 2 + 2;
    const c0 = this.fwd(cx, cy), RR = R * this.k + 1, hit = [];
    for (let Y = Math.max(0, Math.floor(c0[1] - RR)); Y < Math.min(this.h, c0[1] + RR); Y++) for (let X = Math.max(0, Math.floor(c0[0] - RR)); X < Math.min(this.w, c0[0] + RR); X++) {
      const [mx, my] = this.inv(X + 0.5, Y + 0.5), u = mx - cx, v = my - cy, i = Math.floor(u * co + v * si + w / 2 + 1e-6), j = Math.floor(-u * si + v * co + h / 2 + 1e-6), q = cell(i, j);
      if (q >= 0) hit.push([X, Y, q]);
    }
    if (o.line) for (const [X, Y] of hit) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.set(X + dx, Y + dy, OUT, o.on);
    for (const [X, Y, q] of hit) this.set(X, Y, q, o.on);
  }
  // Like stamp, but one character is always one pixel, whatever the model scale (faces on busts).
  raw(x, y, rows, key) { const [X, Y] = this.fwd(x, y).map(Math.round); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === '.' || c === ' ') continue; const q = c === '#' ? OUT : IDX[key[c]]; if (q === undefined) throw new Error(`raw: no colour for '${c}'`); this.set(X + i, Y + j, q); } }); }
  // The pixel's palette index at a model point (-1: empty).
  at(x, y) { const [X, Y] = this.fwd(x, y); return X >= 0 && Y >= 0 && X < this.w && Y < this.h ? this.px[Math.floor(Y) * this.w + Math.floor(X)] : -1; }
  // The last pass, which makes one figure of the pieces. The black line stays on the silhouette. Inside, a line between
  // two pieces takes the darkest shade of what it parts, a line across one cloth becomes a fold, and inside one limb it
  // goes altogether. Then the light: a bright edge on the top left, and the figure sinks into shadow toward its feet.
  unify() {
    const { w, h } = this, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [-1, -1], [1, -1], [-1, 1]], out = Int16Array.from(this.px), tone = Int8Array.from(this.tone), id = Int16Array.from(this.id);
    let y0 = h, y1 = 0, x0 = w, x1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (this.px[y * w + x] >= 0) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!this.ln[i]) continue;
      if (N4.some(([a, b]) => { const j = get(x + a, y + b); return j < 0 || this.px[j] < 0; })) continue;
      const own = this.ln[i], near = new Map(); for (const [a, b] of N8) { const j = get(x + a, y + b); if (j >= 0 && this.tone[j] >= 0) near.set(this.id[j], Math.max(near.get(this.id[j]) ?? 0, this.tone[j])); }
      if (!near.size) continue; const M = this.mt[own], ids = [...near.keys()], other = ids.filter((q) => q !== own && this.mt[q]); if (!M) continue;
      const same = other.length && other.every((q) => this.mt[q].ramp === M.ramp), up = get(x, y - 1), lf = get(x - 1, y), below = this.id[up] === own || this.id[lf] === own;
      if (!other.length) { out[i] = M.t[3]; tone[i] = 3; id[i] = own; }
      else if (same && other.every((q) => this.gr[q] && this.gr[q] === this.gr[own])) { const v = [...near.values()], t = Math.round(v.reduce((a, b) => a + b, 0) / v.length); out[i] = M.t[Math.min(t, 3)]; tone[i] = Math.min(t, 3); id[i] = own; }
      else if (same) { const t = below ? 4 : 3; out[i] = M.t[t]; tone[i] = t; id[i] = own; }
      else { const D = below ? this.mt[other[0]] : M; if (D.ramp !== 'ink') { out[i] = IDX[FINE[D.ramp]?.[8]] ?? OUT; } }
    }
    if ((FORM || this.body) && this.light !== false) { this.form(out, tone, id, [x0, y0, x1, y1]); this.px = out; return; }
    const H = y1 - y0 || 1;
    if (this.light !== false) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (tone[i] < 0) continue; const M = this.mt[id[i]]; if (!M || M.lamp || !STEP[out[i]]) continue;
      const v = (y - y0) / H + 0.05 * Math.sin(x * 0.45 + y * 0.12) + 0.1 * ((x - x0) / (x1 - x0 || 1) - 0.5), [r, st] = STEP[out[i]]; let d = v > 0.84 ? 2 : v > 0.56 ? 1 : 0; if (r === 'ink') d = -Math.min(d, 1);
      out[i] = IDX[FINE[r][clamp(st + d, 0, 8)]];
    }
    this.px = out;
  }
  // Round 198: the light over the whole body. Every piece already has its own tones; this adds the big shape they make
  // together: the figure is taken as one rounded mass (from the distance to its outline), and so is each stretch of one
  // colour in it (a robe, a sack, a bare back with its arms), both lit from the top left. Tones turn slowly from the lit
  // side through the middle to a deep side, with a thin line of light thrown back at the far edge, a soft shadow under
  // whatever hangs over the rest (a hood, an arm, a belt) and darker feet. It only moves a pixel along its own colour's
  // nine steps, in whole patches: no lines, and limbs of one cloth are never parted.
  form(out, tone, id, [x0, y0, x1, y1]) {
    const { w, h } = this, n = w * h, H = y1 - y0 || 1, hs = [-1, 1, -w, w];
    const inX = (i, d) => !(d === -1 && i % w === 0) && !(d === 1 && i % w === w - 1);
    // How far each pixel turns to the light, -1 to 1, in the rounded shape its patch (lab) makes; R: how deep the rounding goes.
    const turn = (lab, R, q0, thin) => {
      const D = new Float32Array(n), Z = new Float32Array(n); let K = new Float32Array(n);
      for (let i = 0; i < n; i++) if (lab[i]) D[i] = hs.some((d) => i + d < 0 || i + d >= n || !inX(i, d) || lab[i + d] !== lab[i]) ? 1 : 1e4;
      const rel = (i, j, c) => { if (lab[j] === lab[i] && D[j] + c < D[i]) D[i] = D[j] + c; };
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (D[i] > 1) { rel(i, i - 1, 1); rel(i, i - w, 1); rel(i, i - w - 1, 1.41); rel(i, i - w + 1, 1.41); } }
      for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (D[i] > 1) { rel(i, i + 1, 1); rel(i, i + w, 1); rel(i, i + w + 1, 1.41); rel(i, i + w - 1, 1.41); } }
      for (let i = 0; i < n; i++) if (D[i]) { const u = Math.min(1, D[i] / R); Z[i] = R * Math.sqrt(1 - (1 - u) * (1 - u)); K[i] = Math.min(D[i], 40); }
      const run = (A, q, max) => { for (const d of [1, w]) { const B = new Float32Array(n); for (let i = 0; i < n; i++) { if (!lab[i]) continue; let s = 0, c = 0; for (let k = -q; k <= q; k++) { const j = i + d * k; if (j < 0 || j >= n || (d === 1 && Math.floor(j / w) !== Math.floor(i / w)) || (max && lab[j] !== lab[i])) continue; if (max) s = Math.max(s, A[j]); else { s += lab[j] === lab[i] ? A[j] : 0; } c++; } B[i] = max ? s : s / (2 * q + 1); } A = B; } return A; };
      const S = run(run(Z, q0), Math.max(1, q0 - 1)); K = run(run(K, 5, true), 2); const o = new Float32Array(n);
      for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (!lab[i]) continue; const v = (j) => (lab[j] === lab[i] ? S[j] : S[i] * 0.55), gx = (v(i + 2) - v(i - 2)) / 4, gy = (v(i + 2 * w) - v(i - 2 * w)) / 4; o[i] = -(gx * L[0] + gy * L[1]) / hyp(gx, gy, 0.42) * clamp((K[i] - thin) / 4, 0, 1); }
      return [o, D, K];
    };
    const all = new Int32Array(n), lab = new Int32Array(n); let m = 0;
    for (let i = 0; i < n; i++) if (out[i] >= 0) all[i] = 1;
    const kin = (i) => (tone[i] < 0 || !this.mt[id[i]] ? '' : this.mt[id[i]].ramp);
    for (let i = 0; i < n; i++) { if (lab[i] || out[i] < 0 || !kin(i)) continue; const r = kin(i), st = [i]; lab[i] = ++m; while (st.length) { const j = st.pop(); for (const d of hs) { const k = j + d; if (k >= 0 && k < n && inX(j, d) && !lab[k] && out[k] >= 0 && kin(k) === r) { lab[k] = m; st.push(k); } } } }
    const [A, D, K] = turn(all, clamp(Math.min(x1 - x0, H) * 0.3, 6, 22), 3, 2.5), [P] = turn(lab, 9, 2, 2);
    // Under a piece that lies over this one (up and to the left, another limb): a soft shadow, deepest right under it.
    const O = new Float32Array(n), F = new Int8Array(n).fill(99);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (tone[i] < 0) continue; const me = id[i], g = this.gr[me]; let s = 0;
      for (let k = 1; k <= 7; k++) { const X = x - Math.round(k * 0.45), Y = y - k; if (X < 0 || Y < 0) break; const j = Y * w + X, q = id[j]; if (out[j] < 0) break; if (q > me && !(g && this.gr[q] === g) && kin(j) !== kin(i)) s += 1 - (k - 1) / 7; } O[i] = Math.min(1, s / 2.4); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (tone[i] < 0) continue; const M = this.mt[id[i]]; if (!M || M.lamp || !STEP[out[i]]) continue;
      const v = (y - y0) / H, a = A[i], p = P[i], k = clamp((K[i] - 2.5) / 4, 0, 1); let f = 0.25 + (a > 0 ? -2.1 : -5) * a + (p > 0 ? -1.3 : -2.4) * p; f += Math.max(0, v - 0.42) * 1.9 + O[i] * 1.4 * (0.4 + 0.6 * k); if (a < -0.3 && D[i] > 1 && D[i] < 3 && k > 0.5 && v < 0.85) f -= 2; // light thrown back at the far edge
      F[i] = clamp(Math.round(f), -2, 4); }
    // Clean patches: a shift that only one or two pixels share takes its neighbours'.
    for (let pass = 0; pass < 2; pass++) { const G = Int8Array.from(F), g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 99 : G[y * w + x]); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x, v = G[i]; if (v === 99) continue; const c = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (a || b) { const q = g(x + a, y + b); if (q !== 99) c.push(q); } if (c.filter((q) => q === v).length >= 3 || !c.length) continue; c.sort((a, b) => a - b); F[i] = c[c.length >> 1]; } }
    for (let i = 0; i < n; i++) { if (F[i] === 99) continue; const [r, st] = STEP[out[i]]; let d = F[i]; if (r === 'ink') d = -clamp(d, 0, 1); else { const M = this.mt[id[i]], q = (M.span ??= (() => { const v = M.t.slice(0, 4).map((c) => STEP[c]?.[1] ?? 4); return [Math.min(...v), Math.max(...v)]; })()); d = clamp(d, -Math.max(1, q[0]), Math.max(1, 8 - q[1]) + (d > 1 ? 1 : 0)); } out[i] = IDX[FINE[r][clamp(st + d, 0, 8)]]; } // a whole piece moves together and stops where its own darkest tone would run out, so folds stay folds
  }
  frame(ax, ay) { this.unify(); return { w: this.w, h: this.h, px: this.px, posed: !!this.pose, ax: Math.round(ax * this.k), ay: Math.round(ay * this.k) }; }
}
export { RGB };
