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
// Round 211: the six broken pictures (`pic`, the order of WIN_PIC in index.html), 128 px each. A picture is a map of panels: `at(x, y)`
// answers [panel, ramp, tone 0 to 4]; wherever two panels meet runs lead, and every panel gets its own streaks. The game cuts the pieces
// out of it. All of them stand in the middle, read from |x|, and show things, never a person's face.
const N = 128, H = (x, y, k) => { let v = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s, k) => { const a = floor(x / s), b = floor(y / s), u = x / s - a, v = y / s - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (H(a, b, k) * (1 - p) + H(a + 1, b, k) * p) * (1 - q) + (H(a, b + 1, k) * (1 - p) + H(a + 1, b + 1, k) * p) * q; };
const step = (ramp, t) => { const i = Math.max(0, min(8, Math.round(t * 2))); return IDX[`${ramp}${i >> 1}${i & 1 ? 'h' : ''}`]; };
const hyp = Math.hypot, seg = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))); return hyp(x - x1 - dx * t, y - y1 - dy * t); };
function glass(at, paint) {
  const f = { w: N, h: N, px: new Int16Array(N * N).fill(-1) }, M = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) M.push(at(x - 63.5, y - 63.5));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const m = M[y * N + x], o = (u, v) => { const X = x + u, Y = y + v; return X >= 0 && Y >= 0 && X < N && Y < N && M[Y * N + X][0] !== m[0]; };
    if (o(1, 0) || o(0, 1) || o(1, 1)) { f.px[y * N + x] = IDX.outline; continue; } if (o(-1, 0) || o(0, -1)) { f.px[y * N + x] = IDX.iron4; continue; }
    const id = [...m[0]].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), st = noise(x * 0.5 + y * 0.2, y * 1.2 - x * 0.3, 6, id); let t = m[2] + (H(id, 3, 1) - 0.5) * 0.9 - (st > 0.68 ? 0.8 : 0) + (st < 0.25 ? 0.5 : 0); if (o(-2, 0) || o(0, -2)) t -= 0.7; if (H(x, y, id) > 0.993) t = 0.5; f.px[y * N + x] = step(m[1], t); }
  if (paint) paint((x, y, c) => { const X = Math.round(x + 63.5), Y = Math.round(y + 63.5); if (X >= 0 && Y >= 0 && X < N && Y < N) f.px[Y * N + X] = IDX[c]; }); return f;
}
const ray = (x, y, n, o = 0) => floor(((Math.atan2(y, x) / 6.28319 + 1 + o) % 1) * n), both = (x, id) => id + (x < 0 ? 'L' : 'R');
const PICS = {
  // A great bell under water: bands of current, bubbles, weed at its foot.
  bell: () => glass((x, y) => { const X = abs(x);
    if (X < 5 && y < -34) return ['yoke', 'iron', 1.8]; if (hyp(X - 7, y + 34) < 5 || (X < 12 && y > -39 && y < -30)) return ['crown', 'gold', 2.6];
    const w = y < -30 ? 0 : y < 4 ? 13 + (y + 30) * 0.12 + Math.max(0, y + 6) * 0.3 : 20 + (y - 4) * (y - 4) * 0.022; if (y >= -30 && y < 27 && X < w) return [y > 18 ? 'lip' : y > -12 && y < -5 ? 'band' : X < w * 0.38 ? 'mid' : both(x, 'side'), 'gold', y > 18 ? 1.4 : y > -12 && y < -5 ? 3 : X < w * 0.38 ? 1.2 : x < 0 ? 1.9 : 2.9];
    if (X < 5 && y < 38 && y >= 27) return ['clapper', 'iron', 1.6]; if (y > 36 + Math.sin(X * 0.3) * 6 - (X > 24 ? (X - 24) * 0.6 : 0) && y > 30) return [both(x, `weed${floor(X / 13)}`), 'moss', 2 + (floor(X / 13) % 2)];
    const b = floor((y + Math.sin(X * 0.13) * 7 + 200) / 17); return [both(x, `w${b}${floor((X + b * 9) / 30)}`), b % 3 ? 'holy' : 'sea', 2.6 + (b % 2) * 0.7]; }, (P) => { for (const [x, y, r] of [[30, -20, 3], [38, -34, 2], [28, 6, 2], [44, -6, 3]]) for (const s of [-1, 1]) for (let a = 0; a < 12; a++) P(s * x + Math.cos(a * 0.524) * r, y + Math.sin(a * 0.524) * r, 'holy1'); for (let y = -24; y < 16; y++) if (y < -13 || y > -4) { P(-7, y, 'gold0'); P(-6, y, 'gold1'); } for (let k = 0; k < 9; k++) P(-12 + k * 3, -9, 'gold0'); }),
  // Seven candles, the tallest in the middle, each in its own light.
  candles: () => glass((x, y) => { const X = abs(x), L = [[0, -22, 6], [16, -10, 5], [30, 2, 5], [43, 13, 4.5]]; for (const [i, [cx, top, w]] of L.entries()) { const d = X - cx, fy = top - 9; if (hyp(d, (y - fy) * 0.62 + (y < fy ? 0 : 0)) < 4.2 - (y < fy ? (fy - y) * 0.12 : 0) && y > fy - 12) return [both(i ? x : 1, `f${i}`), 'ember', 0.7]; if (abs(d) < w && y >= top && y < 40) return [both(i ? x : 1, `c${i}`), 'bone', 1 + (d > 1 ? 0.8 : 0)]; }
    if (y >= 40 && y < 47 && X < 52) return ['shelf', 'wood', 2]; if (y >= 47) return [both(x, `foot${floor(X / 18)}`), 'crimson', 2.6 + floor(X / 18) % 2]; const r = hyp(x, y + 30), k = ray(x, y + 30, 16, 1 / 32); return [r < 21 ? `halo${k >> 1}` : `r${k}${floor(r / 34)}`, r < 21 ? 'gold' : k % 2 ? 'gold' : 'crimson', r < 21 ? 1.8 : k % 2 ? 2.9 : 3.1]; }, (P) => { for (const [cx, top] of [[0, -22], [16, -10], [30, 2], [43, 13]]) for (const s of cx ? [-1, 1] : [1]) { P(s * cx, top - 1, 'outline'); P(s * cx, top - 2, 'outline'); for (let k = 0; k < 5; k++) P(s * cx, top - 6 - k, 'white'); for (let k = 0; k < 9; k++) P(s * cx - 3, top + 2 + k, 'bone0'); } }),
  // A grave torn open: two hands at its edge, the headstone behind, the light of something under the earth.
  grave: () => glass((x, y) => { const X = abs(x), HAND = seg(X, y, 17, 30, 22, 6) < 4 ? 'arm' : hyp((X - 23) * 1.1, y - 1) < 6 ? 'palm' : [[17, -9], [21, -12], [25, -12], [29, -9]].some(([a, b]) => seg(X, y, 23, 0, a, b) < 1.9) || seg(X, y, 20, 3, 13, -1) < 1.9 ? 'fing' : null; if (HAND) return [both(x, HAND === 'arm' ? 'arm' : 'hand'), 'bone', HAND === 'arm' ? 2 : 1.4];
    if (y > 12 && y < 46 && X < 30 + (y - 12) * 0.35) return [y < 22 ? 'deep1' : y < 34 ? `deep2${floor(X / 14)}` : `deep3${floor(X / 14)}`, 'flame', y < 22 ? 4 : y < 34 ? 3.7 : 2.8]; if (X < 13 && y > -46 && y <= 12 || hyp(x, y + 46) < 13 && y <= -46) return [X < 3.5 || abs(y + 34) < 3.5 && X < 9 ? 'cross' : 'stone', X < 3.5 || abs(y + 34) < 3.5 && X < 9 ? 'gold' : 'stone', X < 3.5 || abs(y + 34) < 3.5 ? 1.6 : 1.6];
    if (y > 8 - Math.max(0, 9 - abs(X - 40)) * 0.8) { const v = y + Math.sin(X * 0.16) * 3.5, j = floor((v - 8) / 15), i = floor((X + j * 13) / 27); return [both(x, `earth${j}${i}`), 'earth', 2.2 + (i + j) % 2 * 0.8]; } const k = ray(x, y - 10, 18, 1 / 36); return [`sky${k}${floor(hyp(x, y - 10) / 38)}`, k % 3 ? 'holy' : 'violet', 3.4]; }, (P) => { for (let y = -40; y < 8; y++) P(-10, y, 'stone0'); }),
  // The sun gone black, with its crown of fire.
  eclipse: () => glass((x, y) => { const r = hyp(x, y); if (r < 22) return ['sun', 'ink', 0.3]; if (r < 27) return [`rim${ray(x, y, 12)}`, 'gold', 0.9]; const k = ray(x, y, 24, 1 / 48), long = k % 2 === 0, tip = long ? 58 : 44, a = abs(((Math.atan2(y, x) / 6.28319 + 1 + 1 / 48) % (1 / 24)) * 24 - 0.5) * 2; if (r < 27 + (tip - 27) * (1 - a * 0.9)) return [`ray${k}`, long ? 'blood' : 'ember', long ? 1.3 : 1.7]; const q = ray(x, y, 12, 1 / 24); return [`sky${q}${r > 56 ? 1 : 0}`, q % 2 ? 'holy' : 'violet', 3.5 + (r > 56 ? 0.3 : 0)]; }, (P) => { for (let a = 0; a < 200; a++) { const u = a / 200 * 6.28319; P(Math.cos(u) * 20, Math.sin(u) * 20, 'blood3'); if (u > 3.4 && u < 5) P(Math.cos(u) * 18, Math.sin(u) * 18, 'blood2'); } }),
  // A sheaf under a scythe's blade.
  sower: () => glass((x, y) => { const X = abs(x); const ear = (cx, cy, l, tilt) => { const u = (X - cx) * Math.cos(tilt) - (y - cy) * Math.sin(tilt), v = (X - cx) * Math.sin(tilt) + (y - cy) * Math.cos(tilt); return abs(v) < l && abs(u) < 5.5 * Math.sqrt(1 - (v / l) ** 2) ? floor((v + l) / 7) : -1; };
    for (const [i, E] of [[0, -26, 16, 0], [15, -18, 14, 0.35], [28, -4, 13, 0.7]].entries()) { const e = ear(...E); if (e >= 0) return [both(i ? x : 1, `ear${i}${e}`), 'gold', 0.9 + (e % 2) * 0.8]; } if (y > 8 && y < 16 && X < 11) return ['cord', 'crimson', 1.6];
    if (y > -14 && y < 44 && X < (y < 12 ? 9 + (12 - y) * 0.75 : 9 + (y - 12) * 0.62)) return [both(x, `st${floor(X / 6)}${y < 12 ? 'a' : 'b'}`), 'sand', 1.6 + (floor(X / 6) % 2) * 0.9]; const r = hyp(x, y - 6); if (r > 46 && r < 54 - abs(x) * 0.02 && y < 4) return ['blade', 'iron', 0.8]; if (y > 34 + Math.sin(X * 0.2) * 2) { const j = y > 50 + Math.sin(X * 0.12) * 3 ? 1 : 0, i = floor((X + j * 11) / 24); return [both(x, `f${i}${j}`), 'moss', 2.2 + ((i + j) % 2) * 0.7]; } const k = ray(x, y - 6, 14, 1 / 28); return [`s${k}${r > 46 ? 1 : 0}`, k % 2 ? 'flame' : 'pine', 3 + (r > 46 ? 0.4 : 0)]; }, (P) => { for (const s of [-1, 1]) for (const [a, b, c, d] of [[2, -42, 5, -52], [18, -32, 24, -41], [36, -12, 45, -18]]) for (let k = 0; k <= 10; k++) P(s * (a + (c - a) * k / 10), b + (d - b) * k / 10, 'gold1'); for (let a = 0; a < 90; a++) { const u = Math.PI + a / 90 * Math.PI; P(Math.cos(u) * 48, 6 + Math.sin(u) * 48, 'white'); } }),
  // Eight nails and one red thread between them.
  thread: () => glass((x, y) => { const K = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = -Math.PI / 2 + k * 0.7854; return [Math.cos(a) * 43, Math.sin(a) * 43]; }); for (const [i, [a, b]] of K.entries()) { if (Math.max(abs(x - a), abs(y - b)) < 6) return [`head${i}`, 'iron', 0.8]; } for (let i = 0; i < 8; i++) { const p = K[i], q = K[(i + 3) % 8]; if (seg(x, y, ...p, ...q) < 2.2) return ['thread', 'blood', 0.9]; } const r = hyp(x, y); if (r < 15) return ['heart', 'gold', 1.4]; if (r < 48) { const k = ray(x, y, 8, 1 / 16); return [`in${k}${r < 26 ? 0 : 1}`, k % 2 ? 'crimson' : 'violet', 2.9 + (r < 26 ? -0.5 : 0)]; } const k = ray(x, y, 16, 1 / 32); return [`out${k}`, k % 2 ? 'blood' : 'gold', k % 2 ? 3 : 2.9]; }, (P) => { for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * 0.7854, X = Math.cos(a) * 43, Y = Math.sin(a) * 43; for (let i = 0; i < 3; i++) { P(X - 3 + i, Y - 3, 'white'); } } /* round 269: square nail heads (white balls with a dot were eyes) */ }),
};
export default { window: { emb: () => EMBLEMS.map(([id, r]) => emblem(id, r)), pic: () => Object.values(PICS).map((f) => f()) } };
