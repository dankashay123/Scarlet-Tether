// Sculpted models for the sprite renderer (tools/sdf.mjs).
import { Scene, sphere, ellipsoid, capsule, box, skirt, rotZ, render, folds, bumpy, clip, dot, pline, setPose } from '../sdf.mjs';

export function torus(c, R, r, tilt, mat, o = {}) {
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  return { ...o, mat, bb: [c[0] - R - r, c[1] - R - r, c[2] - R - r, c[0] + R + r, c[1] + R + r, c[2] + R + r],
    f: (x, y, z) => { const px = x - c[0], py = y - c[1], pz = z - c[2]; const ry = py * ct - pz * st, rz = py * st + pz * ct; const q = Math.hypot(px, rz) - R; return Math.hypot(q, ry) - r; } };
}

// ------------------------------------------------------------ motion ---
// One leg of a planted-foot walk. p runs 0..1 over a full cycle: for the
// first half the foot is planted and slides back from +amp to -amp; for the
// second it swings forward in an arc, lifted by up to H, knee bent.
export function stride(p, amp, H) {
  p = ((p % 1) + 1) % 1;
  if (p < 0.5) return { x: amp - 4 * amp * p, up: 0, bend: 0 };
  const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u);
  return { x: -amp + 2 * amp * e, up: H * Math.sin(Math.PI * u), bend: Math.sin(Math.PI * u) };
}
// A smooth stand-in for `t % 2` (0 at even t, 1 at odd), so 8-frame walks
// built from half steps ease between the old 4-frame poses.
export const odd = (t) => (1 - Math.cos(t * Math.PI)) / 2;
// Read a looping 4-step table at a fractional step.
export const cyc = (arr, t) => { const n = arr.length, i = Math.floor(t) % n, f = t - Math.floor(t); return arr[i] + (arr[(i + 1) % n] - arr[i]) * f; };
// Body bob for a 4-step walk: 2 (one chunky art pixel, down) through each
// contact and recoil, 0 as the legs pass. Bobs must move whole 2x2 blocks:
// a 1 px or fractional shift re-cuts every block and the sprite shimmers.
export const bobAt = (t) => (Math.floor(t * 2) % 4 < 2 ? 2 : 0);
// Walk frames from half steps: t = 0, 0.5, ... 3.5.
export const HALF = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];

// Hit reactions and deaths for any model. make() draws the model at rest;
// the same scene is re-rendered tipped back about its feet, so lighting and
// outlines stay right. Frames are cropped to their pixels, anchor at the feet.
export function posedFrame(make, ref, { rot = 0, dx = 0, dy = 0, mid = false }) {
  const pad = Math.ceil(Math.max(ref.w, ref.h) / 4) * 2;
  // mid: turn about the middle of the body instead of the feet.
  let top = ref.ay; if (mid) for (let i = 0; i < ref.px.length; i++) if (ref.px[i] >= 0) { top = Math.floor(i / ref.w); break; }
  setPose({ rot, pivot: [ref.ax, ref.ay - (ref.ay - top) / 2], dx, dy, pad });
  let f;
  try { f = make(); } finally { setPose(null); }
  let x0 = f.w, y0 = f.h, x1 = -1, y1 = -1;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y * f.w + x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const ax = ref.ax + pad, ay = ref.ay + pad;
  x0 = Math.min(x0, ax) & ~1; y0 = Math.min(y0, ay) & ~1;
  x1 = Math.max(x1, ax) + 1; y1 = Math.max(y1, ay) + 1; x1 += (x1 - x0) & 1; y1 += (y1 - y0) & 1;
  const w = x1 - x0, h = y1 - y0, px = new Int16Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x + x0, sy = y + y0; if (sx < f.w && sy < f.h) px[y * w + x] = f.px[sy * f.w + sx]; }
  return { w, h, px, ax: ax - x0, ay: ay - y0 };
}
// Round 76: the second wind-up frame of an attack: the wind-up pose reared
// back about the feet, so the tell reads from the body before the strike.
export const rear = (make, rot = -0.14, dx = -2, dy = 0) => posedFrame(make, make(), { rot, dx, dy });
// heavy: 0 (light, thrown about) .. 1 (an elite that barely rocks).
// flat: a creature already low to the ground rolls belly-up instead.
export function reactions(make, heavy = 0, flat = false) {
  const k = 1 - heavy * 0.55;
  return {
    hit: () => { const ref = make(); return [posedFrame(make, ref, { rot: -0.26 * k, dx: -2 }), posedFrame(make, ref, { rot: -0.12 * k, dx: -2 })]; },
    // Struck, buckling, then flat on its back.
    die: () => { const ref = make(); return flat ? [
      posedFrame(make, ref, { rot: -0.6, dx: -2, mid: true }),
      posedFrame(make, ref, { rot: -1.9, dx: -2, mid: true }),
      posedFrame(make, ref, { rot: -Math.PI, dx: -2, mid: true }),
    ] : [
      posedFrame(make, ref, { rot: -0.4, dx: -2 }),
      posedFrame(make, ref, { rot: -0.95, dx: -4 }),
      posedFrame(make, ref, { rot: -1.45, dx: -6, dy: 2 }),
    ]; },
  };
}

// Materials shared by every model: ramp, clamps (in 9 fine steps), shine.
export const MATS = {
  default: { ramp: 'stone' },
  crimson: { ramp: 'crimson', spec: 0.08 }, crimsonDark: { ramp: 'crimson', bias: -0.14, min: 2 },
  cloth: { ramp: 'cloth', max: 6, spec: 0.05 }, shroud: { ramp: 'shroud' }, leather: { ramp: 'wood', bias: -0.12, spec: 0.15 },
  gold: { ramp: 'gold', spec: 0.55, min: 0 }, iron: { ramp: 'iron', spec: 0.8 }, wood: { ramp: 'wood', spec: 0.1 },
  void: { ramp: 'ink', bias: -0.45, min: 4 }, faceSkin: { ramp: 'skin', bias: -0.12, min: 2 }, eyeGreen: { ramp: 'flame', glow: 1 }, eyeEmber: { ramp: 'ember', glow: 1 }, eyeHoly: { ramp: 'holy', glow: 1 }, eyeBlood: { ramp: 'blood', glow: 0 }, eyeViolet: { ramp: 'violet', glow: 0 },
  halo: { ramp: 'gold', spec: 0.9, bias: 0.15 },
  skin: { ramp: 'skin', spec: 0.1 }, rot: { ramp: 'rot', spec: 0.12 }, bone: { ramp: 'bone', spec: 0.2 }, stone: { ramp: 'stone', spec: 0.05 }, pot: { ramp: 'pot', spec: 0.15 },
  slate: { ramp: 'slate', spec: 0.1 }, violet: { ramp: 'violet', spec: 0.1 }, moss: { ramp: 'moss' }, ink: { ramp: 'ink', bias: -0.1, min: 2 }, teal: { ramp: 'teal' },
  blood: { ramp: 'blood', spec: 0.4 }, holy: { ramp: 'holy', spec: 0.5 }, flame: { ramp: 'flame', glow: 1 }, ember: { ramp: 'ember', glow: 1 }, emberLit: { ramp: 'ember', spec: 0.3, bias: 0.2 },
  brick: { ramp: 'brick' }, flag: { ramp: 'flag' }, sand: { ramp: 'sand' }, roof: { ramp: 'roof' },
  rose: { ramp: 'rose', spec: 0.5 },
  // The Anchoress (round 71): violet robes and her reliquary's glowing shards.
  violetRobe: { ramp: 'violet', bias: -0.25, spec: 0.06 }, violetDark: { ramp: 'violet', bias: -0.45, min: 4 }, shardGlow: { ramp: 'violet', glow: 1 },
};

// Round 122: two-bone reach. The elbow of an arm from shoulder s to hand h (upper arm a, forearm b), bent
// down (+y) and a little out of the screen; a hand out of reach is pulled in along the line.
// Cloths and metals for the weapon skins (weapon.mjs, vfx.mjs).
Object.assign(MATS, {
  blueRobe: { ramp: 'holy', bias: -0.4, min: 5, spec: 0.08 }, blueDark: { ramp: 'holy', bias: -0.55, min: 6 },
  bladeSteel: { ramp: 'iron', spec: 0.6, bias: 0.22, max: 5 },
  silver: { ramp: 'iron', spec: 0.7, min: 0, bias: 0.1 }, vial: { ramp: 'flame', glow: 1 },
  slateRobe: { ramp: 'slate', spec: 0.05 }, slateDark: { ramp: 'slate', bias: -0.15, min: 3 },
  cream: { ramp: 'bone', spec: 0.06 }, creamDark: { ramp: 'bone', bias: -0.12, min: 2 },
  wax: { ramp: 'bone', spec: 0.25, bias: 0.1 }, steel: { ramp: 'iron', spec: 0.6, bias: -0.1 },
  smoulder: { ramp: 'ember', glow: 3 },
  // Round 72: the Mendicant's and the Anchoress's own sets.
  mossRobe: { ramp: 'moss', bias: -0.15, spec: 0.05 }, mossDark: { ramp: 'moss', bias: -0.4, min: 3 },
  tealRobe: { ramp: 'teal', spec: 0.06 }, tealDark: { ramp: 'teal', bias: -0.25, min: 3 },
  brickRobe: { ramp: 'brick', bias: -0.15, spec: 0.05 }, roofDark: { ramp: 'roof', bias: -0.15, min: 2 },
  sandRobe: { ramp: 'sand', spec: 0.05 }, glassRobe: { ramp: 'holy', bias: -0.2, spec: 0.35, min: 2 }, glassGlow: { ramp: 'holy', glow: 1 },
  duskRobe: { ramp: 'stone', bias: -0.32, min: 5 }, duskScarf: { ramp: 'stone', bias: -0.05, min: 2 }, duskFlap: { ramp: 'stone', bias: 0.1, min: 2 },
  inkRobe: { ramp: 'ink', bias: 0.3, min: 1 }, rotRobe: { ramp: 'rot', bias: -0.2, spec: 0.05 }, bronze: { ramp: 'gold', bias: -0.2, spec: 0.5 },
});
Object.assign(MATS, {
  wing: { ramp: 'violet', bias: 0.28, spec: 0.25 }, wingDark: { ramp: 'violet', bias: -0.1, spec: 0.1 }, roseGlow: { ramp: 'rose', glow: 1 }, tealGlow: { ramp: 'teal', glow: 1 },
  lime: { ramp: 'flame', bias: 0.1, spec: 0.1 }, charred: { ramp: 'shroud', bias: -0.3, spec: 0.12, min: 3 }, molten: { ramp: 'ember', bias: -0.1, spec: 0.3 },
  psyRed: { ramp: 'crimson', bias: 0.2 }, psyOrange: { ramp: 'ember', bias: 0.1 }, psyGold: { ramp: 'gold', bias: 0.1 }, psyBlue: { ramp: 'holy', bias: 0.05 }, psyViolet: { ramp: 'violet', bias: 0.15 }, psyRose: { ramp: 'rose', bias: 0.15 },
  white: { ramp: 'cloth', bias: 0.15, spec: 0.1 }, horn: { ramp: 'bone', bias: -0.25, spec: 0.3 },
});
export const PSY = ['psyRed', 'psyOrange', 'psyGold', 'lime', 'psyBlue', 'psyViolet', 'psyRose'];
