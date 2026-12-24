// The Undercroft: floors, walls, wall decor and props, sculpted and lit.
// Floors and walls are height fields (relief lit per pixel); props are SDF
// models (tools/sdf.mjs). Everything is sized for the v5 360 px view.
import { render, noise3, LIGHT } from '../sdf.mjs';
import { MATS } from './base.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const fbm = (x, y, s = 0) => noise3(x, y, s) * 0.7 + noise3(x * 2.1, y * 2.1, s + 7) * 0.3;
const frame = (w, h) => ({ w, h, px: new Int16Array(w * h).fill(-1) });
const put = (f, x, y, name) => { if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = IDX[name]; };
const shade = (ramp, s) => FINE[ramp][clamp(Math.round(s), 0, 8)];

// ------------------------------------------------------- height fields ---
// field(x, y) -> { h, ramp, tone, min, max } or null (transparent).
// Light comes from the same top-left as the SDF models; tone shifts the band.
function relief(w, h, field, { k = 1.4, contrast = 1.25 } = {}) {
  const f = frame(w, h);
  const H = (x, y) => { const c = field(x, y); return c && c.h !== undefined ? c.h : 0; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = field(x + 0.5, y + 0.5); if (!c) continue;
    if (c.name) { f.px[y * w + x] = IDX[c.name]; continue; }
    const dx = (H(x + 1, y + 0.5) - H(x, y + 0.5)) * k, dy = (H(x + 0.5, y + 1) - H(x + 0.5, y)) * k;
    const nl = Math.hypot(dx, dy, 1), n = [-dx / nl, -dy / nl, 1 / nl];
    const ndl = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
    let v = clamp((ndl + 0.2) / 1.2, 0, 1);
    v = 0.5 + (v - 0.5) * contrast + (c.tone || 0);
    const s = clamp(Math.round((1 - v) * 8), c.min ?? 0, c.max ?? 8);
    f.px[y * w + x] = IDX[shade(c.ramp, s)];
  }
  return f;
}

// The back wall: a 16x64 column cut into cap / upper / mid / lower tiles.
// Teal ashlar in courses of 8 px, a brick moulding at the foot.
function wallColumn() {
  return relief(16, 64, (x, y) => {
    if (y < 16) { // the wall's top seen from above, with a brick lip at the front
      if (y >= 11) { const t = Math.floor(y - 11); return { h: 4 - t * 0.5 + fbm(x * 0.3, y) * 0.2, ramp: 'brick', tone: t === 0 ? 0.25 : t < 3 ? 0 : -0.2, min: 1, max: 7 }; }
      return { h: fbm(x * 0.2, y * 0.2) * 0.4, ramp: 'teal', tone: -0.28, min: 5, max: 8 };
    }
    const fy = y - 16;
    if (fy >= 40) { // moulding ledge then the floor shadow
      if (fy >= 46) return { name: fy >= 47 ? 'ink2' : 'ink3' };
      const t = Math.floor(fy - 40); return { h: [3, 2.6, 2, 1.4, 0.8, 0.2][t] + fbm(x * 0.4, fy) * 0.15, ramp: 'brick', tone: [0.32, 0.12, 0, -0.08, -0.18, -0.32][t] + ((x & 3) === 0 && t > 1 && t < 5 ? -0.12 : 0), min: 1, max: 8 };
    }
    const course = Math.floor(fy / 8), off = course % 2 ? 8 : 0, bx = ((x + off) % 16 + 16) % 16, by = fy % 8;
    if (by >= 7 || bx >= 15) return { name: 'teal4' };
    const d = Math.min(bx, by, 14 - bx, 6 - by);
    const id = Math.floor((x + off) / 16) * 7 + course;
    const hh = 1.6 * sstep(0, 1.4, d) + fbm(x * 0.35 + id, fy * 0.35) * 0.45 - (hash(id, 3) < 0.18 && bx > 9 && by < 3 ? 0.9 : 0);
    return { h: hh, ramp: 'teal', tone: (hash(id, 1) - 0.5) * 0.12 - fy * 0.004, min: 1, max: 7 };
  }, { k: 1.2 });
}
function wallTiles() {
  const col = wallColumn(), cut = (y0) => { const f = frame(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) f.px[y * 16 + x] = col.px[(y0 + y) * 16 + x]; return f; };
  const top = relief(16, 16, (x, y) => ({ h: fbm(x * 0.25, y * 0.25, 9) * 0.6, ramp: 'ink', tone: -0.1, min: 4, max: 6 }));
  // [top, cap, upper, lower, mid] (index 4 was added for the taller v5 wall)
  return [top, cut(0), cut(16), cut(48), cut(32)];
}

// ---------------------------------------------------------------- props ---
const FLAME = { flameCore: { ramp: 'ember', glow: 0 }, flameMid: { ramp: 'ember', glow: 2 }, flameOut: { ramp: 'ember', glow: 4 }, flameEdge: { ramp: 'ember', glow: 6 } };
export const MM = { ...MATS, ...FLAME, statue: { ramp: 'pot', spec: 0.06 }, statueDark: { ramp: 'pot', bias: -0.1 }, plinth: { ramp: 'brick', spec: 0.04 }, wax: { ramp: 'cloth', min: 1, max: 6, spec: 0.2 }, darkIron: { ramp: 'iron', bias: -0.25, spec: 0.5 } };
// A tongue of fire rising from (x, y): layered glow shells, swaying.
// Flames are painted by hand after rendering: a teardrop in four bands.
export function flame(S, x, y, z, size, sway, tall) { (S.flames ||= []).push([x, y, size, sway, tall]); }
function flame2D(fr, x, y, size, sway, tall) {
  const H = size * 2.6 + tall;
  for (let py = Math.floor(y - H - 1); py <= Math.ceil(y + size); py++) for (let px = Math.floor(x - size - 2); px <= Math.ceil(x + size + 2); px++) {
    const cy = py + 0.5, t = clamp((y - cy) / H, 0, 1), cx = x + sway * t * t;
    const r = cy > y ? Math.sqrt(Math.max(0, size * size - (cy - y) ** 2)) : size * Math.pow(1 - t, 0.85) * (1 + 0.15 * Math.sin(t * 3));
    const q = Math.abs(px + 0.5 - cx) / Math.max(r, 0.01);
    if (q > 1 || r < 0.35) continue;
    const k = q * 0.7 + t * 0.55;
    put(fr, px, py, k < 0.3 ? 'ember0' : k < 0.5 ? 'gold0' : k < 0.72 ? 'ember1' : k < 0.9 ? 'ember2' : 'ember3');
  }
}
export const R = (S, w, h, M, o) => { const fr = render(S, w, h, M, o); for (const fl of S.flames || []) flame2D(fr, ...fl); return fr; };

// ------------------------------------------------------ pickups and shots ---
function water(v) { // 16x16, tiles seamlessly; ripples drift with v
  const T = Math.PI * 2 / 16;
  return relief(16, 16, (x, y) => {
    const h = Math.sin(x * T + v * 1.57) * Math.sin(y * T * 2 - v * 1.57) * 0.5 + Math.sin((x - y) * T + v * 1.57) * 0.15;
    if (h > 0.42) return { name: h > 0.48 ? 'teal1' : 'teal2' };
    return { h, ramp: 'teal', tone: -0.3, min: 4, max: 8 };
  }, { k: 1.2, contrast: 1.2 });
}

export default {
  hall: {
    wall: wallTiles,
  },
  loot: {
    water: () => [0, 1, 2, 3].map(water),
  },
};
