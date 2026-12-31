// Round 272: five looks for the portal at three times the price, larger and darker than the eight of portals.mjs (same sheets and
// frames: `open` 8, `home` 12, `back` 12, `floor` 4). Everything that moves in home and back closes after twelve frames.
//   sun     an eclipse hauled down over the floor, a door in its dark, halos turning round it
//   veil    two mourners taller than a house, holding a veil apart
//   ribs    an enormous Saint on its knees, open in front
//   hands   the arms of the forty-four, holding a hole open
//   absent  a door-shaped piece of the world that is not there; somebody is counting round it
import { Pic, curve, up, noise, cl, lerp, ease, mod, tone } from './portals.mjs';

const { abs, sin, cos, hypot, atan2, PI, max, min, round, floor, pow, sqrt } = Math, TAU = PI * 2, N = 12;
const W = 188, H = 186, CX = 94, FY = 176;
const pic = () => new Pic(W, H, CX, FY);
const flame = (p, x, y, s, f) => { const h = [6, 7, 6, 5][mod(f, 4)] * s, dx = [0, 1, 0, -1][mod(f, 4)]; for (let k = 0; k < h; k++) { const t = k / h, w = t < 0.35 ? 1.2 * s : 1.5 * s * (1 - t); for (let q = -w; q <= w; q++) p.set(x + q + (t > 0.5 ? dx : 0), y - k, abs(q) < w * 0.5 ? (t < 0.6 ? 'gold0' : 'gold1') : 'ember1'); } };
const kneeler = (p, x, s, d = 0) => { // somebody small on their knees, bowed toward the middle
  p.poly([[x - 9 * s, 0], [x - 8 * s, -7], [x - 3 * s, -15 - d], [x + 3 * s, -17 - d], [x + 6 * s, -12 - d], [x + 6 * s, -5], [x + 10 * s, 0]], (X, Y, e) => (e < 1.2 && (X - x) * s < 0 ? 'crimson2' : mod(floor((X - x) * 0.6 + Y * 0.15), 3) === 0 ? 'ink1' : 'crimson4'));
  p.each((X, Y) => { const h = hypot((X - x) - 6 * s, Y + 17 + d); return h < 4.6 ? (h > 3.4 ? (Y < -18 - d ? 'crimson2' : 'crimson3') : (X - x) * s > 5 ? 'ink0' : 'crimson3') : null; });
};

const LOOKS2 = {
  sun(i, kind, o) {
    const p = pic(), ph = i / N * TAU, k = ease(o * 1.1), cy = -84 + round(1.5 * sin(ph)), R = lerp(5, 40, k), sky = ['gold0', 'gold1', 'ember2', 'crimson3', 'crimson4'];
    // two ropes of red thread haul it down
    if (k > 0.5) for (const s of [-1, 1]) for (let q = 0; q <= 60; q++) { const u = q / 60, x = s * lerp(R - 4, 78, u), y = cy + 22 + (0 - cy - 24) * pow(u, 0.8) + 7 * sin(u * PI); p.set(x, y, q % 5 ? 'blood2' : 'blood0'); p.set(x, y + 1, 'blood4'); }
    // the far halves of the halos
    const halo = (front) => { for (const [rx, ry, tilt, n, sp, c] of [[60, 15, 0.32, 18, 1, 'gold'], [72, 20, -0.24, 11, -1, 'bone'], [52, 40, 0.9, 8, 1, 'gold']]) { const K = ease(o * 1.6 - 0.5); if (K <= 0) continue; for (let q = 0; q < 520; q++) { const a = q / 520 * TAU; if ((sin(a) > 0) !== front) continue; const X = cos(a) * rx * K, Y = sin(a) * ry * K, x = X * cos(tilt) - Y * sin(tilt), y = cy + X * sin(tilt) + Y * cos(tilt); p.set(x, y + 1, front ? 'gold4' : 'ink1'); p.set(x, y, front ? (cos(a - 2.2) > 0.4 ? `${c}0` : `${c}1`) : `${c}3`); }
      for (let q = 0; q < n; q++) { const a = (q + sp * i / N) / n * TAU; if ((sin(a) > 0) !== front) continue; const X = cos(a) * rx * K, Y = sin(a) * ry * K, l = q % 3 ? 5 : 9, ux = cos(a) * cos(tilt) - sin(a) * 0.6 * sin(tilt), uy = cos(a) * sin(tilt) + sin(a) * 0.6 * cos(tilt); for (let m = 0; m < l; m++) for (const w of m < l * 0.6 ? [0, 1] : [0]) p.set(X * cos(tilt) - Y * sin(tilt) + ux * m + w, cy + X * sin(tilt) + Y * cos(tilt) + uy * m, front ? (m < 2 ? `${c}2` : `${c}0`) : `${c}4`); } } };
    // the corona: tongues of fire, each its own length, all of them breathing
    p.each((x, y) => { const d = hypot(x, y - cy), a = atan2(y - cy, x); if (d < R - 1 || d > R + 44) return null; const n = 42, s = mod(a / TAU * n + 0.35 * sin(d * 0.16 - ph), n), b = floor(s), v = abs(s - b - 0.5) * 2, L = (9 + 22 * noise(b, 5) + (b % 6 === 0 ? 11 : 0) + 4 * sin(ph + noise(b, 7) * 9)) * k, q = (d - R) / L; if (q > 1 || v > 1.05 - q) return null; return q < 0.16 ? 'gold0' : q < 0.36 ? (v < 0.5 ? 'gold0' : 'gold1') : q < 0.58 ? (v < 0.4 ? 'gold1' : 'ember1') : q < 0.8 ? 'ember2' : 'crimson3'; });
    halo(false);
    p.each((x, y) => { const d = hypot(x, y - cy); if (d > R) return null; if (d > R - 1.4) return 'gold0'; if (d > R - 2.8) return 'ember2'; const g = noise(floor(x / 4), floor((y - cy) / 4)); return d > R - 7 && x + (y - cy) < -10 ? 'crimson4' : g > 0.86 ? 'ink1' : 'ink0'; });
    // the door in the dark of it: a pointed arch with a gold sill, steps of light down to the floor
    const D = ease((o - 0.45) * 2), dw = 17 * D, top = cy - 31, bot = cy + 27; if (D > 0.05) p.each((x, y) => { const a = abs(x), Y = (y - top) / 26, w = y < top + 26 ? dw * sqrt(cl(1 - (1 - Y) ** 2)) : dw; if (y < top || y > bot || a > w + 2.6) return null; if (a > w) return a > w + 1.4 ? 'gold3' : x < 0 ? 'gold0' : 'gold2'; return up(i, kind, sky, x * 1.12, (y - bot + 2) * 1.04); });
    if (k > 0.7) for (let q = 0; q < 7; q++) { const u = (q + 1) / 8, y = lerp(bot + 4, -2, u), w = 9 + 3.2 * q, b = round(sin(ph + q) * 0.8); for (let x = -w; x <= w; x++) { p.set(x, y + b, abs(x) > w - 2 ? 'ember2' : q % 2 ? 'gold1' : 'gold0'); p.set(x, y + b + 1, 'gold3'); if (q < 6) p.set(x, y + b + 2, 'crimson4'); } }
    halo(true); if (k > 0.6) { kneeler(p, -62, 1, round(sin(ph) * 0.6)); kneeler(p, 60, -1, round(sin(ph + 2) * 0.6)); kneeler(p, -82, 1); }
    if (k > 0.8) for (let n = 0; n < 14; n++) { const u = mod(i / N + noise(n, 3), 1), x = (n - 6.5) * 9 + 4 * sin(u * 7 + n), y = lerp(-2, cy + 34, u); p.set(x, y, u < 0.6 ? 'ember1' : 'gold0'); p.set(x, y + 1, 'ember2'); if (n % 3 === 0) p.set(x, y + 2, 'crimson2'); }
    return p;
  },
  veil(i, kind, o) {
    const p = pic(), ph = i / N * TAU, k = ease(o * 1.15), sky = ['violet0', 'violet1', 'violet2', 'violet3', 'violet4'], gr = lerp(0.35, 1, k);
    const fig = (s, seed) => { const sw = sin(ph + seed) * 1.4, Y = (y) => y * gr, bow = 6 * k, P = [[s * 88, 0], [s * 86, Y(-40)], [s * 80, Y(-78)], [s * 72, Y(-104)], [s * (60 - bow), Y(-118)], [s * (47 - bow), Y(-106)], [s * (44 - bow), Y(-84)], [s * 46, Y(-52)], [s * 42 + sw, Y(-22)], [s * 36 + sw, 0]];
      p.poly(P, (x, y, e) => { const u = abs(x), t = -y / (118 * gr), f = mod(u * 0.24 + 2.6 * sin(t * 2.4 + seed) + (1 - t) * 1.2 * sin(ph + u * 0.05), 1), hem = y > -5 - 3 * noise(floor(u / 4), seed); if (hem && noise(floor(u / 3), seed + 4) > 0.55 && y > -3) return 'none'; let v = f < 0.12 ? 4 : f < 0.34 ? 3 : f < 0.6 ? 2.2 : f < 0.8 ? 3 : 3.6; if (e < 1.8 && x * 1 + y * 0.4 < s * 60) v -= 1.2; if (t < 0.14) v += 0.8; return v < 1.6 ? 'violet3' : v < 2.6 ? 'ink4' : v < 3.4 ? 'ink3' : v < 3.9 ? 'ink2' : 'ink1'; });
      // the hood, bent down over the way through, with nothing in it
      const hx = s * (52 - bow), hy = Y(-128); p.poly([[hx + s * 19, hy + 26], [hx + s * 20, hy + 4], [hx + s * 12, hy - 14], [hx - s * 1, hy - 19], [hx - s * 13, hy - 9], [hx - s * 19, hy + 9], [hx - s * 15, hy + 22], [hx - s * 3, hy + 28]], (x, y, e) => { const f = mod((x - hx) * s * 0.16 + (y - hy) * 0.05, 1); return e < 1.7 ? (y < hy + 4 ? 'violet3' : 'ink4') : f < 0.2 ? 'ink1' : f < 0.55 ? 'ink3' : 'ink2'; });
      p.poly([[hx - s * 2, hy - 10], [hx - s * 11, hy - 4], [hx - s * 16, hy + 9], [hx - s * 12, hy + 20], [hx - s * 3, hy + 21], [hx + s * 3, hy + 8]], (x, y, e) => (e < 1.4 ? 'violet4' : 'ink0'));
      if (k > 0.7) for (let q = 0; q < 5; q++) { const l = 5 + 3 * noise(q, seed), x = hx - s * (9 - q * 2.2), y0 = hy + 15; for (let m = 0; m < l + 9 * mod(i / N + noise(q, 9), 1); m++) p.set(x, y0 + m + q, m % 4 === 3 ? 'holy2' : 'holy1'); } // what runs out of it
      // the arm: a sleeve long enough to touch the ground, a thin grey hand at its top
      const hand = [s * 14, Y(-112)], el = [s * 40, Y(-92)]; p.limb([[s * 62, Y(-98)], el, [s * 24, Y(-108)]], (t) => lerp(10, 5.5, t) * gr, 'ink', { n: 26, col: (u, l, lit) => (mod(l * 0.11 + u * 0.7, 1) < 0.2 ? 'ink1' : lit > 0.5 ? 'violet3' : lit > 0 ? 'ink4' : lit > -0.5 ? 'ink3' : 'ink2') });
      p.poly([[s * 50, Y(-96)], [s * 25, Y(-105)], [s * 24 + sw, Y(-74)], [s * 30 + sw * 1.4, Y(-52)], [s * 37, Y(-72)]], (x, y, e) => (e < 1.2 ? 'ink4' : mod(x * 0.2 + y * 0.03, 1) < 0.3 ? 'ink1' : 'ink2'));
      if (k > 0.35) { p.limb([[s * 27, Y(-107)], [s * 20, Y(-110)], hand], () => 2.4, 'rot', { col: (u, l, lit) => (lit > 0.2 ? 'bone1' : 'bone3') }); for (let q = 0; q < 4; q++) p.limb([[hand[0] + s * (3 - q * 2), hand[1] - 1], [hand[0] + s * (1 - q * 2.4), hand[1] - 5], [hand[0] - s * (1 + q * 2), hand[1] - 1], [hand[0] - s * (1 + q * 2), hand[1] + 4]], () => 1.1, 'rot', { n: 12, col: (u, l, lit) => (lit > 0 ? 'bone0' : 'bone2') }); }
      // candles that have burnt down on its shoulders
      if (k > 0.6) for (const [x, y, h, m] of [[74, -104, 7, 0], [66, -112, 10, 1], [80, -90, 5, 2]]) { const X = s * x, Z = Y(y); for (let q = 0; q < h; q++) for (let w = -1; w <= 1; w++) p.set(X + w, Z - q, w < 0 ? 'bone0' : w ? 'bone3' : 'bone1'); for (let q = 0; q < 4; q++) p.set(X - 2, Z + q, 'bone1'); flame(p, X, Z - h, 0.75, i + m + seed); } };
    // the way through, then the veil drawn aside in front of it
    const op = ease((o - 0.3) * 1.7), sag = (x) => Y0 + 9 * (1 - pow(x / 16, 2)) * 0.5, Y0 = -112 * gr; if (op > 0) p.each((x, y) => { const a = abs(x), w = lerp(0, 27, op) * (0.82 + 0.18 * cl(-y / 30)); return a < w && y < -1 && y > sag(x) + 2 ? (a > w - 1.4 ? 'holy1' : up(i, kind, sky, x, y + 4)) : null; });
    if (k > 0.3) for (const s of [-1, 1]) p.each((x, y) => { const X = x * s; if (y > 0 || y < Y0 + 1) return null; const t = (y - Y0) / -Y0, edge = lerp(lerp(13, 1, 0.5), lerp(4, 25, op), pow(sin(min(1, t * 1.2) * PI / 2), 1.4)) + 2 * sin(t * 7 - ph + s) * t, out = 15 + 26 * pow(t, 0.6) + 2 * sin(t * 5 + ph + s); if (X < edge || X > out) return null; const f = mod(X * 0.17 + 1.1 * sin(t * 4 - ph * 1 + s) + t * 0.7, 1), hole = noise(floor(X / 3), floor(y / 4)) > 0.965; if (hole) return 'violet4'; if (X < edge + 1.3) return 'white'; return f < 0.14 ? 'violet3' : f < 0.34 ? 'iron3' : f < 0.55 ? 'holy1' : f < 0.72 ? 'iron1' : f < 0.86 ? 'violet1' : 'iron2'; });
    fig(-1, 0); fig(1, 2.4); p.ink();
    if (k > 0.8) for (let n = 0; n < 9; n++) { const u = mod(i / N + noise(n, 1), 1), x = (n - 4) * 6 + 3 * sin(u * 6 + n), y = lerp(-8, -96, u); p.set(x, y, 'white'); p.set(x, y + 1, 'holy1'); }
    return p;
  },
  ribs(i, kind, o) {
    const p = pic(), ph = i / N * TAU, k = ease(o * 1.1), br = 1.6 * sin(ph), sky = ['rose0', 'crimson0', 'crimson2', 'crimson3', 'crimson4'], g = lerp(0.42, 1, k), Y = (y) => y * g;
    // a halo nailed up behind the hood, broken in two places
    if (k > 0.5) p.each((x, y) => { const d = hypot(x, y - Y(-128)), a = atan2(y - Y(-128), x); if (d < 27 || d > 32.5) { const n = mod(a / TAU * 16, 1); return d >= 32.5 && d < 41 && abs(n - 0.5) < 0.16 * (41 - d) / 9 + 0.03 && !(abs(a + 0.7) < 0.3) ? (d < 35 ? 'gold2' : 'gold1') : null; } if (abs(a + 0.7) < 0.17 || abs(a - 2.6) < 0.1) return null; return d < 28.4 ? 'gold0' : d > 31.2 ? 'gold4' : cos(a + 2.2) > 0.1 ? 'gold1' : 'gold3'; });
    // the robe: a mountain of red cloth on its knees
    p.poly([[-90, 0], [-84, Y(-14)], [-70, Y(-34)], [-62, Y(-66)], [-52, Y(-92)], [-32, Y(-108)], [-12, Y(-114)], [12, Y(-114)], [32, Y(-108)], [52, Y(-92)], [62, Y(-66)], [70, Y(-34)], [84, Y(-14)], [90, 0]], (x, y, e) => { const a = abs(x), t = cl(-y / (114 * g)), f = mod(a * 0.11 + 1.5 * sin(t * 3 + (x < 0 ? 0 : 1)) + 0.1 * sin(ph + a * 0.06) * (1 - t), 1); if (y > -3 && noise(floor(x / 3), 2) > 0.6) return 'none'; let v = f < 0.1 ? 4.2 : f < 0.3 ? 3.2 : f < 0.52 ? 2.3 : f < 0.76 ? 3 : 3.7; v += (x > 0 ? 0.6 : 0) + (1 - t) * 0.4 - (e < 2 && x < 0 ? 1 : 0); return v < 1.8 ? 'crimson1' : v < 2.6 ? 'crimson2' : v < 3.4 ? 'crimson3' : v < 4.2 ? 'crimson4' : 'ink1'; });
    // what is inside
    const op = ease((o - 0.25) * 1.6), cw = (y) => { const t = cl((y - Y(-98)) / (Y(-6) - Y(-98))); return 33 * op * pow(sin(PI * cl(t * 0.86 + 0.1)), 0.55); };
    p.each((x, y) => { const a = abs(x), w = cw(y); if (y < Y(-98) || y > Y(-5) || a > w + 7 * op) return null; const j = 1.6 * (noise(floor(y / 3), x < 0 ? 1 : 2) - 0.5); if (a > w + 4.5 * op + j) return x < 0 ? 'crimson1' : 'crimson3'; if (a > w + 2 + j) return mod(y + a, 5) < 1.6 ? 'blood3' : 'blood2'; if (a > w) return 'blood0'; return up(i, kind, sky, x, y + 11); });
    // the ribs, swung open like the leaves of a door, breathing
    if (op > 0.3) for (const s of [-1, 1]) for (let n = 0; n < 6; n++) { const y0 = Y(-92 + n * 13.4), w = cw(y0 + 4) + 5, out = (n < 5 ? 25 : 17) * op + br * (0.6 + n * 0.1), d = 10 + n * 1.6; const P = [[s * (w - 7), y0 + 3], [s * (w + out * 0.5), y0 - 6 - (5 - n) * 0.8], [s * (w + out), y0 + 3], [s * (w + out * 0.8 - 3), y0 + d + 3], [s * (w + out * 0.42 - 4), y0 + d + 9]]; p.limb(P, (t) => lerp(3.5, 1.1, t), 'bone', { n: 30, col: (u, l, lit, t) => (lit > 0.45 ? 'bone0' : lit > 0 ? 'bone1' : lit > -0.45 ? (t > 0.8 ? 'blood2' : 'bone2') : 'bone4') }); }
    // the spine of the opening: nails that held it shut, hanging by their threads
    if (k > 0.7) for (let n = 0; n < 4; n++) { const y = Y(-84 + n * 21), x = (n % 2 ? 1 : -1) * (cw(y) + 1), sw = 2 * sin(ph + n * 1.7); for (let q = 0; q < 9; q++) p.set(x + sw * q / 9, y + q, 'blood1'); for (let q = 0; q < 8; q++) { p.set(x + sw + sw * q / 14, y + 9 + q, q < 2 ? 'iron0' : 'iron2'); if (q < 2) { p.set(x + sw - 1, y + 9 + q, 'iron1'); p.set(x + sw + 1, y + 9 + q, 'iron3'); } } }
    // two hands holding the cloth aside
    for (const s of [-1, 1]) { p.limb([[s * 56, Y(-88)], [s * 74, Y(-60)], [s * 68, Y(-36)], [s * 50, Y(-34)]], (t) => lerp(12, 8, t) * g, 'crimson', { n: 34, col: (u, l, lit) => (mod(l * 0.09 + u * 0.5, 1) < 0.16 ? 'ink1' : tone('crimson', 2.7 - lit * 1.2 + (s > 0 ? 0.5 : 0))) }); if (k > 0.5) { p.limb([[s * 50, Y(-34)], [s * 43, Y(-35)]], () => 5, 'bone', { n: 8, col: (u, l, lit) => tone('shroud', 1.4 - lit * 1.4) }); for (let q = 0; q < 4; q++) p.limb([[s * 44, Y(-39 + q * 3.4)], [s * 37, Y(-41 + q * 3.8)], [s * 33, Y(-36 + q * 3.8)]], () => 1.6, 'bone', { n: 12, col: (u, l, lit) => tone('shroud', 1.2 - lit * 1.4) }); } }
    // the hood: fallen forward, one long split of dark in it
    { const hy = Y(-126), b = round(br * 0.6); p.poly([[-25, hy + 27 + b], [-27, hy + 3 + b], [-18, hy - 17 + b], [-3, hy - 25 + b], [6, hy - 24 + b], [20, hy - 15 + b], [27, hy + 4 + b], [24, hy + 27 + b], [10, hy + 35 + b], [-11, hy + 35 + b]], (x, y, e) => { const f = mod(abs(x) * 0.14 + (y - hy) * 0.03, 1); return e < 2 ? (x < 4 && y < hy + 8 ? 'crimson0' : 'crimson2') : f < 0.16 ? 'ink1' : f < 0.5 ? 'crimson3' : x < 0 ? 'crimson2' : 'crimson4'; });
      p.poly([[-15, hy + 26 + b], [-17, hy + 4 + b], [-8, hy - 11 + b], [1, hy - 14 + b], [10, hy - 10 + b], [17, hy + 5 + b], [14, hy + 26 + b], [0, hy + 33 + b]], (x, y, e) => (e < 1.6 ? 'crimson4' : 'ink0')); if (k > 0.7) for (let q = -9; q < 24; q++) { const x = 1.6 * sin(q * 0.5); p.set(x, hy + q + b, 'gold1'); if (q > -5 && q < 19 && mod(q + i, 4) < 3) p.set(x + 1, hy + q + b, 'ember1'); } }
    p.each((x, y) => (y > 0.6 ? 'none' : null)); p.ink();
    if (k > 0.8) for (let n = 0; n < 8; n++) { const u = mod(i / N + n * 0.27, 1), x = (n % 2 ? 1 : -1) * (8 + n * 3.2), y = lerp(Y(-9), 0, u * u); p.set(x, y - 1, 'blood1'); p.set(x, y, 'blood2'); }
    return p;
  },
  hands(i, kind, o) {
    const p = pic(), ph = i / N * TAU, k = ease(o * 1.1), cy = -72, sky = ['rot0', 'rot1', 'rot3', 'ink4', 'ink2'], RX = 32 * k, RY = 50 * k, rim = (a) => 1 + 0.07 * sin(a * 3 + 1) + 0.05 * sin(a * 7 + ph);
    const arm = (n, a, layer) => { const h = noise(n, 3), big = 0.85 + 0.35 * noise(n, 8), r0 = rim(a), hx = cos(a) * RX * r0, hy = cy + sin(a) * RY * r0, pull = 1.4 * sin(ph + n * 2.1), L = lerp(8, 38 + 16 * h, k), dir = a + 0.5 * (h - 0.5), ex = cos(dir) * L * 0.55 + (noise(n, 5) - 0.5) * 12, ey = sin(dir) * L * 0.55 + 6, sx = cos(dir) * L * 1.05, sy = sin(dir) * L * 0.9 + 4; const G = noise(n, 11), C = G > 0.72 ? 'shroud' : G > 0.36 ? 'rot' : 'bone', dk = layer ? 0 : 1.2, sl = ['crimson', 'violet', 'stone', 'crimson'][floor(noise(n, 13) * 4)];
      const S = [hx + sx, min(-3, hy + sy)], E = [hx + ex, min(-4, hy + ey)], Hn = [hx + cos(a) * (6 + pull), hy + sin(a) * (6 + pull)];
      p.limb([S, E, Hn], (t) => lerp(4.6, 2.3, t) * big, C, { n: 22, col: (u, l, lit, t) => { const v = 1.7 - lit * 1.5 + dk + (abs(t - 0.52) < 0.05 ? 0.6 : 0) + max(0, 0.5 - t) * 7; return v > 4.4 ? (v > 5.4 ? 'ink0' : 'ink1') : tone(C, v); } });
      // what is left of a sleeve
      if (h > 0.45) { const m = [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5)], m2 = [lerp(S[0], E[0], 0.86), lerp(S[1], E[1], 0.86)], dn = 9 + 7 * h; p.limb([m, m2], (t) => lerp(5.4, 4.4, t) * big, sl, { n: 8, col: (u, l, lit) => (mod(l * 0.3 + u, 1) < 0.22 ? `${sl}4` : tone(sl, 2.4 - lit * 1.3 + dk)) }); p.poly([[m[0] - 4, m[1] + 1], [m2[0] + 3, m2[1] + 2], [m2[0] + 1 + pull, min(-1, m2[1] + dn * 0.7)], [lerp(m[0], m2[0], 0.5) + pull, min(-1, m[1] + dn)], [m[0] - 2 + pull, min(-1, m[1] + dn * 0.6)]], (x, y, e) => (mod(x * 0.3 + y * 0.05, 1) < 0.3 ? `${sl}4` : `${sl}3`)); }
      // the hand: over the rim, holding on
      p.limb([[Hn[0], Hn[1]], [hx, hy]], () => 3.5 * big, C, { n: 6, col: (u, l, lit) => tone(C, 1.5 - lit * 1.5 + dk) }); const tx = -sin(a), ty = cos(a); for (let q = 0; q < 4; q++) { const f = (q - 1.5) * 2.3 * big, cu = 5.4 + 1.6 * sin(ph * (q % 2 ? 1 : 2) + n + q); p.limb([[hx + tx * f, hy + ty * f], [hx + tx * f * 1.2 - cos(a) * 3.4, hy + ty * f * 1.2 - sin(a) * 3.4], [hx + tx * f * 1.25 - cos(a) * cu * 1.3, hy + ty * f * 1.25 - sin(a) * cu * 1.3]], (t) => lerp(1.5, 0.9, t) * big, C, { n: 9, col: (u, l, lit, t) => (t > 0.85 ? `${C}3` : tone(C, 1.2 - lit * 1.4 + dk)) }); } };
    const A = Array.from({ length: 22 }, (_, n) => (n + 0.35 * noise(n, 1)) / 22 * TAU), all = A.map((a, n) => [n, a]).filter(([n]) => n / 22 < k * 1.25);
    all.filter(([n]) => n % 2).forEach(([n, a]) => arm(n, a, 0)); p.ink();
    p.each((x, y) => { if (y > -2) return null; const X = x / (RX || 1), Yy = (y - cy) / (RY || 1), d = hypot(X, Yy) / rim(atan2(Yy, X)); if (d > 1.12 + 0.06 * noise(floor(x / 3), floor(y / 3))) return null; if (d > 1.0) return 'ink0'; if (d > 0.95) return 'rot1'; if (d > 0.9) return 'rot3'; return o < 0.5 ? 'ink1' : up(i, kind, sky, x * 1.04, y - cy - 38 * k + 4); });
    all.filter(([n]) => n % 2 === 0).forEach(([n, a]) => arm(n, a, 1)); p.each((x, y) => (y > 0.6 ? 'none' : null)); p.ink();
    // and those that did not reach it, out of the floor
    if (k > 0.55) for (const [x, h, n] of [[-52, 24, 31], [-70, 15, 33], [50, 27, 36], [69, 17, 38], [-34, 13, 41], [33, 12, 43]]) { const s = x < 0 ? 1 : -1, w = 2 * sin(ph + n), t0 = [x + s * h * 0.3 + w, -h]; const Q = pic(); Q.limb([[x, 1], [x - s * 2, -h * 0.55], t0], (t) => lerp(3.3, 2.1, t), 'rot', { n: 14, col: (u, l, lit) => tone(n % 2 ? 'rot' : 'shroud', 1.8 - lit * 1.5) }); for (let q = 0; q < 4; q++) { const a = -PI / 2 + s * 0.25 + (q - 1.5) * 0.36; Q.limb([t0, [t0[0] + cos(a) * 5, t0[1] + sin(a) * 5], [t0[0] + cos(a + s * 0.3) * (9 + sin(ph + q + n)), t0[1] + sin(a + s * 0.3) * (9 + sin(ph + q + n))]], (t) => lerp(1.6, 0.8, t), 'rot', { n: 8, col: (u, l, lit) => tone(n % 2 ? 'rot' : 'shroud', 1.3 - lit * 1.5) }); } Q.each((a, b) => (b > 0 ? 'none' : null)); Q.ink(); for (let q = 0; q < p.px.length; q++) if (Q.px[q] >= 0) p.px[q] = Q.px[q]; }
    return p;
  },
  absent(i, kind, o) {
    const p = pic(), ph = i / N * TAU, k = ease(o * 1.1), sky = ['rose1', 'rose2', 'rose3', 'violet4', 'ink2'], C = 5, hw = 29, top = -118, inD = (x, y) => abs(x) < hw * k && y > top * k && y < -4;
    // the hole: cut in squares, its edge still coming away; what comes away goes up
    const edge = (X, Y) => { const dx = max(0, abs(X * C + 2.5) - hw), dy = max(0, top - (Y * C + 2.5), Y * C + 2.5 + 6); return hypot(dx, dy) / C; }, live = (X, Y) => { const d = edge(X, Y), n = noise(X * 3.1, Y * 1.7), t = 0.5 + 0.5 * sin(ph + n * 19); return k > 0.95 ? (d === 0 ? 1 : d < 5.5 && n * 5.2 + t * 0.9 < 3.1 - d * 0.62 ? 1 : 0) : (d < 5 && n < k * (1.2 - d * 0.16) ? 1 : 0); };
    const cell = (X, Y) => { if (Y * C > -6 || Y * C < top - 26) return 0; return live(X, Y); };
    p.each((x, y) => { const X = floor(x / C), Y = floor(y / C); if (!cell(X, Y)) return null; const u = x - X * C, v = y - Y * C, L = !cell(X - 1, Y) && u < 1, T = !cell(X, Y - 1) && v < 1, R = !cell(X + 1, Y) && u >= C - 1, B = !cell(X, Y + 1) && v >= C - 1; if (L || T) return 'white'; if (R || B) return 'iron3'; const a = abs(x), Yy = (y - top) / 34, w = y < top + 34 ? 21 * sqrt(cl(1 - (1 - Yy) ** 2)) : 21; if (y > top + 3 && a < w && y < -9) { if (a > w - 1.3) return 'iron1'; return up(i, kind, sky, x, y + 13); } return 'ink0'; });
    for (let n = 0; n < 26; n++) { const u = mod((i / N + noise(n, 1) * 3) / 1, 1), s = n % 2 ? 1 : -1, x = s * (hw + 4 + 26 * noise(n, 2)), y = -8 - 108 * noise(n, 3) - 26 * u, z = round(C * (1 - u * 0.75) * k); const col = ['stone2', 'crimson2', 'gold2', 'moss2', 'violet2', 'holy2', 'stone1'][floor(noise(n, 6) * 7)]; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) p.set(x + a, y + b, a === 0 || b === 0 ? 'white' : a === z - 1 || b === z - 1 ? 'ink1' : col); }
    // pieces of somewhere else hang where the frame of a door would be: each block is cut out of another place
    const block = (x, y, w, h, n) => { const b = round(1.5 * sin(ph + n * 1.3)); p.each((a, c) => { const X = a - x, Yy = c - y - b; if (X < 0 || Yy < 0 || X >= w || Yy >= h) return null; if (X < 1 || Yy < 1) return 'white'; if (X >= w - 1 || Yy >= h - 1) return 'ink0'; const q = n % 6; if (q === 0) return mod(Yy, 4) < 1 || mod(X + (mod(floor(Yy / 4), 2) ? 3 : 0), 7) < 1 ? 'crimson4' : 'crimson3'; if (q === 1) return Yy < h * 0.45 ? 'holy3' : Yy < h * 0.45 + 1 ? 'white' : mod(X + Yy * 2 + i, 6) < 2 ? 'sea1' : 'sea3'; if (q === 2) return mod(X, 4) < 1 ? 'wood4' : noise(floor(X / 4), floor(Yy / 3)) > 0.7 ? 'wood2' : 'wood3'; if (q === 3) return Yy > h - 4 ? 'moss3' : hypot(X - w / 2, Yy - 4) < 2.4 ? 'gold0' : 'violet4'; if (q === 4) return mod(X + Yy, 6) < 1.4 ? 'gold1' : 'stone4'; return noise(floor(X / 2), floor(Yy / 2)) > 0.6 ? 'bone2' : 'bone3'; }); };
    if (k > 0.5) [[-54, -104, 13, 15], [-61, -74, 15, 12], [-55, -44, 11, 17], [-63, -20, 14, 11], [42, -110, 14, 13], [46, -82, 12, 16], [44, -50, 15, 12], [47, -26, 12, 13], [-22, -139, 15, 11], [9, -143, 13, 12]].forEach(([x, y, w, h], n) => { if (k > 0.5 + n * 0.045) block(round(x * lerp(1.5, 1, k)), y, w, h, n); });
    // the count: strokes in fives, one struck through, going round and never arriving
    const m = 44; for (let q = 0; q < floor(m * cl(k * 1.4 - 0.4)); q++) { const u = mod((q + i / N * 5) / m, 1), a = u * TAU - PI / 2, x = cos(a) * 78, y = -68 + sin(a) * 74; if (y > -4) continue; const f = q % 5, on = noise(q, 4) > 0.15; if (f < 4) for (let c = -4; c <= 4; c++) p.set(x + c * 0.12, y + c, on ? (c < 0 ? 'white' : 'iron1') : 'iron3'); else for (let c = -13; c <= 1; c++) { const b = (q - (c + 13) / 14 * -0) && a + c * 0.013; p.set(cos(b) * 78, -68 + sin(b) * 74 + c * 0.35 + 2, 'blood1'); p.set(cos(b) * 78, -68 + sin(b) * 74 + c * 0.35 + 3, 'blood3'); } }
    return p;
  },
};
const FLOOR = {
  sun: (r, a, t) => (r < 0.34 ? (r > 0.28 ? 'gold0' : 'ink0') : mod(a / TAU * 24, 1) < 0.62 - r * 0.5 && r < 0.62 + 0.3 * noise(floor(mod(a / TAU * 24, 24)), 2) + 0.05 * sin(t * TAU + a * 3) ? (r < 0.55 ? 'gold1' : r < 0.75 ? 'ember2' : 'crimson3') : null),
  veil: (r, a, t) => { const v = mod(r * 3 + 0.2 * sin(a * 4 + t * TAU), 1); return r < 0.98 && v < 0.2 ? 'holy2' : v < 0.42 ? 'violet3' : r < 0.4 ? 'violet4' : null; },
  ribs: (r, a, t) => { const n = abs(mod(a / TAU * 14, 1) - 0.5) * 2; return r > 0.32 && r < 0.96 && n < 0.34 * (1.2 - r) ? 'blood3' : r < 0.3 + 0.05 * sin(a * 5 + t * TAU) ? (r < 0.18 ? 'crimson1' : 'crimson3') : null; },
  hands: (r, a, t, x, y) => { const n = noise(floor(a / TAU * 13), 4); return r < 0.5 + 0.35 * n + 0.04 * sin(t * TAU + n * 9) ? (r < 0.36 ? 'rot3' : mod(a / TAU * 13, 1) < 0.6 ? 'ink1' : null) : null; },
  absent: (r, a, t, x, y) => { const X = floor(x * 10), Y = floor(y * 5), n = noise(X + 20, Y + 9); return r < 0.95 && n + 0.12 * sin(t * TAU + n * 20) > 0.32 + r * 0.55 ? (n > 0.85 ? 'white' : n > 0.6 ? 'iron3' : 'ink0') : null; },
};
const ground = (id) => (i) => new Pic(150, 46, 75, 23).each((x, y) => { const X = x / 74, Y = y / 22, r = hypot(X, Y); return r > 1 ? null : FLOOR[id](r, atan2(Y, X), i / 4, X, Y); }).out();
const K = (n, fn) => () => Array.from({ length: n }, (_, i) => fn(i));
const OPEN = [0.06, 0.2, 0.34, 0.48, 0.62, 0.75, 0.87, 0.96];
export { LOOKS2 };
export default Object.fromEntries(Object.keys(LOOKS2).map((id) => [`portal_${id}`, {
  open: K(8, (i) => LOOKS2[id](i, OPEN[i] < 0.8 ? 'glow' : 'home', OPEN[i]).out()), home: K(N, (i) => LOOKS2[id](i, 'home', 1).out()), back: K(N, (i) => LOOKS2[id](i, 'back', 1).out()), floor: K(4, ground(id)) }]));
void curve;
