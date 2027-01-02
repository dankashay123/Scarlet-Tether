// Round 280: what puts the Underfloor in order (part of the sheet `joist`): the red runner from the gap to the House's stair and the aisle that
// crosses it (`runner`, `aisle`, `across` where they meet, `aend` an end with its fringe), the mats the stations stand on (`mat`: 0 for one
// person, 1 for a wing) and the case the ten keepsakes and the last arms are kept in (`kcase`; its holes are KCASE in index.html).
import { Art, rect, pg, arch, hash as hh, noise } from './build.mjs';
const { sin, cos, PI, abs, floor } = Math;

// Cloth seen from above: short threads one way, a darker one now and then.
const weave = (x, y, sd) => (noise(x * 0.16, y * 0.3, sd) - 0.5) * 1.1 + (hh(x >> 1, y, sd) > 0.84 ? 0.7 : 0) + ((x + y) % 4 === 0 ? 0.35 : 0);
// The pattern in the middle: lozenges one in the other, 32 long. u along, v across from the middle.
const loz = (u, v) => { const d = abs(((u % 32) + 32) % 32 - 16) + abs(v) * 1.2; return d < 3.4 ? 2 : d < 10.6 && d > 8.4 ? 1 : d > 18.6 && abs(v) < 15 ? 3 : 0; };
function cloth(A, x, y, u, v, hw) { // v: from the middle, hw: half the width
  const e = hw - abs(v); if (e < 0) return; if (e < 1) return A.set(x, y, 'ink', 1); if (e < 3) return A.set(x, y, 'gold', e < 2 ? 4.6 : 5.6); if (e < 4) return A.set(x, y, 'crimson', 8); if (e >= 6 && e < 7) return A.set(x, y, 'gold', 6.4);
  const p = e > 7 ? loz(u, v) : 0; A.set(x, y, 'crimson', 5.7 + weave(x, y, 4) + (p === 2 ? 1.3 : p === 1 ? 1.3 : p === 3 ? 0.7 : 0) + (e < 9 ? 0.4 : 0));
}
function runner() { const A = new Art(60, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 60; x++) cloth(A, x, y, y, x - 29.5, 30); return A.frame(); }
function aisle() { const A = new Art(32, 38); for (let y = 0; y < 38; y++) for (let x = 0; x < 32; x++) cloth(A, x, y, x, y - 18.5, 19); return A.frame(); }
// Where the two cross there are no edges, only a star in gold thread.
function across() { const A = new Art(60, 38), cx = 29.5, cy = 18.5; for (let y = 0; y < 38; y++) for (let x = 0; x < 60; x++) { const u = abs(x - cx), v = abs(y - cy), c = Math.max(u / 30, v / 19), corner = 30 - u < 7 && 19 - v < 7; let r = 'crimson', s = 5.7 + weave(x, y, 9); const star = Math.min(u * 0.34 + v * 1.5, u * 1.5 + v * 0.34); if (star < 5.4) { r = 'gold'; s = 3.6 + (x - cx + y - cy) * 0.12 + (star > 4 ? 1.4 : 0); } if (corner && c < 2) { const a = 30 - u, b = 19 - v, m = Math.max(a, b); if (m < 1) { r = 'ink'; s = 1; } else if (m < 3) { r = 'gold'; s = 5; } else if (m < 4) { r = 'crimson'; s = 8; } else if (m >= 6 && m < 7) { r = 'gold'; s = 6.4; } } A.set(x, y, r, s); } return A.frame(); }
function aend() { const A = new Art(18, 38); for (let y = 0; y < 38; y++) { for (let x = 8; x < 18; x++) { if (x < 9) A.set(x, y, 'ink', 1); else if (x < 11) A.set(x, y, 'gold', 5); else cloth(A, x, y, x - 18, y - 18.5, 19); } if (y % 2 && y > 1 && y < 37) { const l = 4 + floor(hh(y, 3, 7) * 4); for (let k = 0; k < l; k++) A.set(7 - k, y + (k > 3 && hh(y, 5, 1) > 0.5 ? 1 : 0), 'gold', 5 + k * 0.35); } } return A.frame(); }
// A mat cut out of the same night the loom weaves: stars, one line drawn from one to the next, a red hem sewn on by hand.
function mat(v) {
  const w = v ? 236 : 176, h = 62, A = new Art(w, h), cx = (w - 1) / 2, cy = (h - 1) / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = Math.min(x, y, w - 1 - x, h - 1 - y), cut = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y); if (cut < 5) continue;
    if (e < 1 || cut < 6) A.set(x, y, 'ink', 1); else if (e < 6 || cut < 12) A.set(x, y, 'crimson', 6 + weave(x, y, 2) * 0.8 + (e < 2 ? -0.8 : 0) + (y > h - 4 ? 0.8 : 0)); else if (e < 7 || cut < 13) A.set(x, y, 'gold', 5.6); else if (e < 8 || cut < 14) A.set(x, y, 'ink', 1);
    else { const n = noise(x * 0.05, y * 0.08, 5 + v), q = hh(x, y, 31 + v); A.set(x, y, 'violet', 7.7 + (n > 0.58 ? -0.6 : 0) + weave(x, y, 6) * 0.5); if (q > 0.988) A.dot(x, y, q > 0.9965 ? 'cloth1' : 'violet3'); }
  }
  for (let x = 12; x < w - 12; x += 9) for (const y of [4, h - 5]) { A.dot(x, y, 'cloth3'); A.dot(x + 1, y, 'cloth4'); } // the stitches of the hem
  // the line from star to star, the same on both sides of the middle
  const P = (v ? [[18, 24], [44, 38], [66, 34], [92, 42], [117.5, 38]] : [[18, 22], [40, 36], [62, 33], [87.5, 42]]); for (const s of [0, 1]) for (let k = 0; k < P.length; k++) { const X = (p) => (s ? w - 1 - p[0] : p[0]), a = P[k], b = P[k + 1]; if (b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 3; i < n - 2; i++) if (i % 4 < 2) A.dot(X(a) + (X(b) - X(a)) * i / n, a[1] + (b[1] - a[1]) * i / n, 'holy4'); } for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) A.dot(X(a) + dx, a[1] + dy, dx || dy ? 'holy3' : 'cloth0'); }
  return { ...A.frame(), ax: w >> 1, ay: h >> 1 };
}
// The case: ten holes lined with night, a taller one in the middle for the arms. Loom wood, gold lips, a red thread wound round the posts.
const HOLES = [[10, 24], [50, 24], [170, 24], [210, 24], [10, 68], [50, 68], [90, 68], [130, 68], [170, 68], [210, 68]];
function kcase() {
  const W = 256, H = 126, g = 120, A = new Art(W, H), cx = 127.5, WD = { ramp: 'wood', nails: false };
  for (const x of [14, 84, 166, 236]) { const f = rect(x, g - 6, x + 6, g); A.rim(f); A.fill(f, 'wood', 6.4, (X) => (X - x) * 0.3); }
  const body = rect(4, 16, 251, g - 5); A.rim(body); A.planks(body, { ...WD, w: 9, level: true, base: 5.8, seed: 3, len: 60 });
  const crown = pg([[78, 17], [84, 9], [104, 3], [127.5, 0.5], [151, 3], [171, 9], [177, 17]]); A.rim(crown); A.planks(crown, { ...WD, w: 8, level: true, base: 5, seed: 8 });
  for (const [x, y] of HOLES) { const f = rect(x, y, x + 35, y + 37); A.rim(f, 'wood', 8); night(A, f, x + y); A.each(rect(x, y, x + 35, y + 2), (X, Y) => A.set(X, Y, 'ink', 0)); A.each(rect(x, y + 36, x + 35, y + 37), (X, Y) => A.set(X, Y, 'wood', Y === y + 36 ? 3.4 : 5)); }
  const n = arch(cx, 61, 37.5, 56, true); const nf = (x, y) => n(x, y); nf.bb = [90, 8, 165, 61]; A.each(rect(87, 5, 168, 61), (x, y) => { if (!nf(x, y) && (nf(x + 2, y) || nf(x - 2, y) || nf(x, y + 2))) A.set(x, y, 'gold', y < 30 ? 3.4 : 5); }); night(A, nf, 77); A.each(rect(90, 60, 165, 61), (X, Y) => A.set(X, Y, 'wood', Y === 60 ? 3.4 : 5));
  for (const [a, b, y] of [[3, 86, 13], [169, 252, 13], [1, 254, 107]]) { const f = rect(a, y, b, y + 5); A.rim(f); A.fill(f, 'wood', 3.6, (x, Y) => (Y - y) * 0.8 + (hh(x >> 3, y, 2) - 0.5)); for (let x = a + 4; x < b - 2; x += 8) A.dot(x, y + 2, 'gold2'); } // rails with their nails
  for (const [x] of [[4], [247]]) { const f = rect(x, 19, x + 4, 106); A.fill(f, 'wood', 4.2, (X) => (X - x) * 0.7); for (let y = 24; y < 104; y++) { const k = (y * 0.5) % 9; if (k < 4.6) A.set(x + k, y, 'crimson', 3.6 + k * 0.3); } } // the thread round the outer posts
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { A.dot(cx + s * (44 + i * 9), 15 + (i ? 0 : -1), 'gold1'); }
  return { ...A.frame(), ax: W >> 1, ay: g };
}
function night(A, f, sd) { A.fill(f, 'ink', 1, (x, y) => (noise(x * 0.1, y * 0.1, sd) > 0.6 ? 1.3 : 0)); A.each(f, (x, y) => { const q = hh(x, y, sd); if (q > 0.982) A.dot(x, y, q > 0.996 ? 'cloth1' : q > 0.99 ? 'holy3' : 'violet4'); }); }
void sin; void cos; void PI;
export default { runner: () => [runner()], aisle: () => [aisle()], across: () => [across()], aend: () => [aend()], mat: () => [mat(0), mat(1)], kcase: () => [kcase()] };
