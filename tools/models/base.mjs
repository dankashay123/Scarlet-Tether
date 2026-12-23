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
const sub3 = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
function ik(s, h, a, b) {
  const d = sub3(h, s), L0 = Math.hypot(d[0], d[1], d[2]) || 1e-3, L = Math.min(L0, a + b - 0.05), u = [d[0] / L0, d[1] / L0, d[2] / L0];
  const t = (a * a - b * b + L * L) / (2 * L), k = Math.sqrt(Math.max(0, a * a - t * t));
  let n = [-u[1], u[0], 0]; if (n[1] < 0) n = [-n[0], -n[1], 0]; const nl = Math.hypot(n[0], n[1]) || 1; n = [n[0] / nl, n[1] / nl, 0.35];
  return [s[0] + u[0] * t + n[0] * k, s[1] + u[1] * t + n[1] * k, s[2] + u[2] * t + n[2] * k * 0.6];
}
// ---------------------------------------------------------- the Saint ---
// 72x68 frame, feet at y 62, facing right. Round 192: rebuilt for the fine grid after the owner's sprite sheet: a
// bigger head, a wide planted stance, a cape that streams, bracers, bare hands, a belt and a hanging tabard flap.
export const BODY_OX = 12; // the frame grew by 12 px on each side for capes and blades; anchors add this
// A flat ribbon of cloth along a polyline (a cape, a coat tail, a sash end): half-width by position, ripples across it.
export function ribbon(pts, hw, zc, mat, o = {}) {
  const n = pts.length - 1, seg = [], thick = o.thick ?? 0.9, amp = o.amp ?? 0.9, fr = o.freq ?? 1.15; let L = 0;
  for (let i = 0; i < n; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy) || 1e-3; seg.push([pts[i][0], pts[i][1], dx / l, dy / l, l, L]); L += l; }
  const R = Math.max(hw(0), hw(0.5), hw(1)) + 1, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { mat, bb: [Math.min(...xs) - R, Math.min(...ys) - R, zc - thick - amp - 1, Math.max(...xs) + R, Math.max(...ys) + R, zc + thick + amp + 1],
    f: (x, y, z) => {
      let b = 1e9, bs = 0, bl = 0;
      for (const [ax, ay, ux, uy, l, l0] of seg) { const px = x - ax, py = y - ay, t = Math.max(0, Math.min(l, px * ux + py * uy)), ex = px - ux * t, ey = py - uy * t, d = Math.hypot(ex, ey); if (d < b) { b = d; bs = (l0 + t) / L; bl = -px * uy + py * ux; } }
      const w = hw(bs), zz = zc + amp * Math.sin(bl * fr + bs * 5 + (o.ph || 0)) * (0.4 + bs * 0.8);
      return Math.max(b - w, Math.abs(z - zz) - thick) * 0.62;
    } };
}
// Round 192: cloth for the monsters. cloak: a cape from a point between the shoulders, streaming back and rippling with
// the walk (t runs 0 to 4), ragged at the end, o.hem for a trim. belt: a cord round the waist with its ends hanging.
export function cloak(S, [x, y], len, w, t, mat, o = {}) {
  const pts = [[x, y]], q = o.q ?? 0.45, a0 = t * Math.PI / 2, N = 8; let px = x, py = y;
  for (let i = 1; i <= N; i++) { const s = i / N, a = 0.16 + q * (0.6 + 0.6 * s) + 0.24 * Math.sin(a0 - s * 4.2) * s; px -= Math.sin(a) * len / N; py += Math.cos(a) * len / N; pts.push([px, py]); }
  const e = pts[N], p0 = pts[N - 2], ux = e[0] - p0[0], uy = e[1] - p0[1], l = Math.hypot(ux, uy), z = o.z ?? -4.4;
  const c = ribbon(pts, (s) => w * (0.62 + 0.5 * Math.min(1, s * 3)), z, mat, { amp: 1.1, freq: 6 / w, ph: a0 * 0.5 });
  const cut = (X, Y) => ((X - e[0]) * ux + (Y - e[1]) * uy) / l; // past the end
  S.add({ ...c, f: (X, Y, Z) => Math.max(c.f(X, Y, Z), (cut(X, Y) + (o.rag ?? 2.4) * (0.5 + 0.5 * Math.sin(((X - e[0]) * uy - (Y - e[1]) * ux) / l * (o.teeth ?? 1.5) + 1))) * 0.7) }, 0);
  if (o.hem) S.paint({ f: (X, Y, Z) => (Z < z + 2.4 && cut(X, Y) > -(o.rag ?? 2.4) - 1.6 && c.f(X, Y, Z) < 1 ? -1 : 1), mat: o.hem });
}
export function belt(S, [x, y], r, t, mat, o = {}) {
  const k = Math.sin(t * Math.PI / 2);
  S.add(torus([x, y, 0], r, 1.05, 0.12, mat), 0);
  const z = r * (o.zs ?? 1) + 0.8, kx = x + (o.dx ?? 1.5), L = o.len ?? 10;
  S.add(sphere([kx, y + 0.4, z], 1.5, o.knot || mat), 0);
  for (const [d, m] of [[-0.8, 1], [1.4, 0.72]]) S.add(capsule([kx + d * 0.5, y + 1, z], [kx + d - k * 1.6, y + L * m, z + 0.6], 0.95, 0.7, mat), 0);
  if (o.pouch) S.add(ellipsoid([x - r * 0.62, y + 2.4, r * 0.8], [2, 2.2, 1.5], o.pouch), 0);
}
// Grow a shape about a point (crowns and rings made for the old, smaller head).
const growAt = (p, c, k) => { const f = p.f; return { ...p, bb: p.bb.map((v, i) => c[i % 3] + (v - c[i % 3]) * k), f: (x, y, z) => k * f(c[0] + (x - c[0]) / k, c[1] + (y - c[1]) / k, c[2] + (z - c[2]) / k) }; };
export function saintModel(pose = {}) {
  // reach: the front arm thrust forward (cast); haloAt: [dx, dy] knocks the halo loose.
  // hero: a body from HEROES (the Vesper, the Anchoress, Stratum IV's lost Saints).
  const { bob = 0, legs = 0, lift = [0, 0], bend = [0, 0], cape = 0, lean = 0, aim = 0, blink = false, halo = 0, skin = null, reach = 0, haloAt = null, hero = null, swing = 0, swing2 = 2.2, fh = null, bh: bhT = null } = pose;
  const HR = hero ? HEROES[hero] : null, SK = skin ? SKINS[skin] : null, bareHands = !(HR && HR.noSkin) && !(SK && SK.premium);
  const K = { robe: 'crimson', robeDark: 'crimsonDark', tabard: 'cloth', hose: 'shroud', boot: 'leather', trim: 'gold', hood: 'crimson', cowl: 'crimson', cape: 'crimsonDark', capeHem: 'gold', cross: 'crimson', ...(HR ? HR.mats : {}), ...(SK ? SK.mats : {}) };
  K.hand = K.hand || (bareHands ? 'skin' : K.boot); K.brace = K.brace || (bareHands ? 'leather' : K.trim);
  const gown = !!(HR && HR.gown), slim = !!(HR && HR.slim);
  const legX = (Array.isArray(legs) ? legs : [-legs, legs]).slice();
  // Standing still, the feet stay planted apart.
  if (!lift[0] && !lift[1]) { const sp = (gown ? 0 : slim ? 6 : 4.6) * Math.max(0, 1 - Math.max(Math.abs(legX[0]), Math.abs(legX[1])) / 7); legX[0] -= sp; legX[1] += sp; }
  const S = new Scene(), cx = 22 + BODY_OX + (HR ? HR.ox : 0), B = bob, X = lean, FW = (HR ? HR.w : 48) + BODY_OX * 2;
  const hipY = 44.5 + B, kneeY = 52.6, footY = 61;
  // The cape: it hangs behind the shoulders at rest and streams out as he moves (cape -9 at a dash, +3 knocked back).
  const q = Math.max(-0.45, Math.min(1.35, -cape / 6)), root = [cx - 2.4 + X, 29.5 + B], cp = [root]; { const N = 9, len = gown ? 25 : 27; let px = root[0], py = root[1];
    for (let i = 1; i <= N; i++) { const s = i / N, a = 0.2 + q * (0.95 + 0.35 * s) + 0.16 * Math.sin(s * 5.2 + cape * 0.7) * (0.4 + Math.abs(q)); px -= Math.sin(a) * len / N; py += Math.cos(a) * len / N; cp.push([px, Math.min(py, 59.4)]); } }
  const capeW = (s) => (s < 0.12 ? 3.4 + s * 16 : 5.4 - 1.2 * s) * (1 - Math.max(0, s - 0.72) * (1.4 + q)) * (q > 0.5 ? 0.86 : 1);
  S.add(ribbon(cp, capeW, -4, K.cape, { amp: 1.2, freq: 1.05, ph: cape }), 0);
  { const e = cp[cp.length - 1], p0 = cp[cp.length - 3], ux = e[0] - p0[0], uy = e[1] - p0[1], l = Math.hypot(ux, uy); S.paint({ f: (x, y, z) => (z < -2 && ((x - e[0]) * ux + (y - e[1]) * uy) / l > -1.5 ? -1 : 1), mat: K.capeHem }); }
  // Legs: loose breeches, tall cuffed boots.
  if (!gown) for (const [side, sw, up, kb] of [[-1, legX[0], lift[0], bend[0]], [1, legX[1], lift[1], bend[1]]]) {
    const hz = side * 2.2, hx = cx + side * 1.1 + X * 0.25, ankle = [cx + side * 0.4 + sw, footY - 1.9 - up, hz];
    const knee = [(hx + ankle[0]) / 2 + 1 + kb + X * 0.35 + (side > 0 ? 0.9 : -0.4), kneeY + B * 0.5 - up * 0.5, hz + 0.6];
    S.add(capsule([hx, hipY, hz], [knee[0], knee[1] + 0.6, knee[2]], 3.5, 2.9, K.hose), 0.9);
    S.add(capsule([knee[0], knee[1] + 1.6, knee[2]], ankle, 2.35, 1.95, K.boot), 0.2);
    S.add(capsule([knee[0] + 0.1, knee[1] + 2, knee[2]], [knee[0] * 0.8 + ankle[0] * 0.2, knee[1] + 3.2, knee[2]], 2.75, 2.65, K.boot), 0.2);
    S.add(ellipsoid([ankle[0] + 1.5, ankle[1] + 0.8, hz], [3.5, 1.75, 2.3], K.boot), 0.6);
    S.paint({ f: (x, y, z) => Math.max(Math.abs(y - (ankle[1] - 0.6)) - 0.5, Math.hypot(x - ankle[0], z - hz) - 3), mat: K.trim });
    if (SK?.soles) S.paint({ f: (x, y, z) => Math.max(ankle[1] + 1.4 - y, Math.hypot(x - ankle[0] - 1.5, z - hz) - 3.6), mat: SK.soles });
  }
  // The coat: a chest, a belted waist, and skirts that swing with the stride.
  const sway = q * 1.6, bw = slim ? 1.12 : 1.16, hem = gown ? 60.6 : slim ? 50.4 : 52.6 + B * 0.4;
  S.add(ellipsoid([cx + X, 34.6 + B, 0], [5.3 * bw, 6.6, 4 * bw], K.robe), 0);
  const step = gown ? (legX[1] - legX[0]) * 0.12 : 0;
  S.add(folds(skirt(cx + 0.2 + X * 0.4, 39.5 + B, hem, 4.3 * bw, gown ? 8.8 + Math.abs(step) * 0.5 : slim ? 9 : 9.2, 0, 0.8, K.robe), { cx: cx + 0.2, n: 8, amp: gown ? 0.6 : 0.7, y0: 41, y1: hem, phase: 0.6 + step }), 0.8);
  if (!gown) S.add(ribbon([[cx - 3.6 + X * 0.4, 42 + B], [cx - 6 - sway * 1.6, 47 + B], [cx - 7.4 - sway * 4.2, 53.4 + B - Math.max(0, q) * 5]], (s) => 3.4 - s * 0.9, -1, K.robeDark, { amp: 0.7 }), 0.4); // the coat's tail
  // The tabard flap hanging from the belt.
  const sx = cx + 1.7 + X * 0.5, flap = gown ? 57.5 : slim ? 54 : 55.4;
  S.add(ribbon([[sx, 41 + B], [sx + 0.3 - sway * 0.5, 47 + B], [sx + 0.2 - sway * 1.7, flap + B * 0.4]], (s) => (gown ? 2.4 : 2.9) + s * 0.5, 6.2, K.tabard, { amp: 0.6, freq: 1.5, thick: 0.8 }), 0);
  S.paint({ f: (x, y, z) => Math.max(Math.abs(y - (flap - 1 + B * 0.4)) - 0.6, 4.6 - z, Math.abs(x - sx + sway) - 6), mat: K.trim });
  // Belt, buckle, pouch.
  S.add(torus([cx + X * 0.8, 41 + B, 0], 4.5 * bw, 1.15, 0.12, 'leather'), 0);
  S.add(box([sx, 41 + B, 5], [1.2, 1.1, 0.5], 0.3, K.trim), 0);
  if (!gown) S.add(ellipsoid([cx - 3.6 + X * 0.7, 43.4 + B, 4], [1.8, 2, 1.3], 'leather'), 0);
  // The cowl: a scarf lying in folds over the shoulders.
  S.add(ellipsoid([cx + X, 29.6 + B, 0], [8.6, 3.8, 5.2], K.cowl), 1);
  S.add(folds(torusFlat([cx + 0.9 + X, 27.6 + B, 0.6], 4.6, 2.1, 0.22, K.cowl), { cx: cx + X, n: 6, amp: 0.4, y0: 24, y1: 31, phase: 1 }), 0.3);
  // Arms: a loose sleeve to the elbow, a bracer, a hand. The far arm first.
  const arm = (s, h, e, far) => {
    const u = norm3(sub3(h, e)), wr = [h[0] - u[0] * 1.3, h[1] - u[1] * 1.3, h[2] - u[2] * 1.3];
    S.add(capsule(s, e, 2.7, 2.5, far ? K.robeDark : K.robe), 0.8);
    S.add(capsule([e[0] + u[0] * 1.2, e[1] + u[1] * 1.2, e[2] + u[2] * 1.2], wr, 2.1, 1.8, gown ? (far ? K.robeDark : K.robe) : K.brace), 0);
    if (gown) S.add(sphere(wr, 2.5, far ? K.robeDark : K.robe), 0.6);
    S.add(sphere(h, 1.75, K.hand), 0);
  };
  const bs = [cx - 6 + X, 30.4 + B, -2.8];
  const bh = bhT ? [bs[0] + bhT[0], bs[1] + bhT[1], bs[2] + bhT[2]] : [cx - 9 + X - sway * 1.5, 41.4 + B - Math.abs(sway), -2];
  arm(bs, bh, bhT ? ik(bs, bh, 7.2, 7) : [cx - 9.4 + X - sway * 0.6, 36 + B, -2.8], true);
  // The front arm: raised in a casting gesture (the crossbow floats, guided by this hand), or a hand target (fh).
  const fs = [cx + 5.8 + X, 30.6 + B, 2.8];
  const hand = fh ? [fs[0] + fh[0], fs[1] + fh[1], fs[2] + fh[2]] : [cx + 10.4 + X + reach * 4, 33.4 + B + aim - reach * 1.8, 6.4];
  arm(fs, hand, fh ? ik(fs, hand, 7.6, 7.2) : [cx + 7.4 + X + reach * 2.6, 38.6 + B - reach * 2, 5], false);
  S.add(sphere([cx + 4.4 + X, 30 + B, 4.4], 1.35, K.trim), 0); // the cloak pin
  // The head: a deep hood with a point, a hollow where a face should be (or a face, HR.face).
  const hx = cx + 1.6 + X * 1.15, hy = 20 + B;
  S.add(capsule([cx + X, 27 + B, 0], [hx, hy + 3, 0.3], 3.2, 4, K.hood), 1);
  const hood = ellipsoid([hx, hy, 0.4], [7.3, 6.9, 6.4], K.hood);
  S.add(hood, 1);
  if (!HR || HR.point) S.add(capsule([hx - 3.4, hy - 3.8, -1], [hx - 7.8 - sway * 0.8, hy - 5.8 + Math.max(0, q), -2.6], 3.6, 1, K.hood), 1.8);
  const fc = [hx + 3.1, hy + 1.3, 5], hoodD = hood.f, cut = ellipsoid(fc, [3.7, 4.3, 3.6], 'void');
  S.sub(cut, 0.3);
  S.paint({ f: (x, y, z) => { const e = cut.f(x, y, z); return Math.max(e - 0.85, -hoodD(x, y, z) - 0.7); }, mat: K.trim });
  if (HR && HR.face && !(SK && SK.premium)) S.add(ellipsoid([fc[0] - 0.4, fc[1] + 0.3, fc[2] - 2.6], [3.2, 3.6, 2.6], 'faceSkin'), 0);
  // Crosses worked into the tabard's top and the chest.
  if (!slim) for (const [yy, zz] of [[35.6 + B, 2], [49 + B, 4.4]]) S.paint({ f: (x, y, z) => Math.max(Math.min(Math.max(Math.abs(x - Math.round(sx)) - 1.6, Math.abs(y - Math.round(yy) + 1) - 0.6), Math.max(Math.abs(x - Math.round(sx)) - 0.6, Math.abs(y - Math.round(yy)) - 2.6)), zz - z), mat: yy > 40 ? K.cross : K.trim });
  // The cracked halo, seen from just above.
  if (!SK?.crown && !(HR && HR.noHalo)) S.add(torus(haloAt ? [cx + haloAt[0], 62 - 1.2 + haloAt[1], 2] : [hx - 0.6, hy - 11.8 + halo * 0.7, 0], 5.6, 0.95, haloAt ? 1.25 : 0.42, (HR && HR.halo) || 'halo'), 0);
  const J = { cx, B, X, hx, hy, hand, fc, swing, swing2, bh, hero, K };
  // A set's or a skin's own pieces were made for the old head: those round it grow with it.
  if (SK && SK.add) { const T = new Scene(); SK.add(T, J); for (const p of T.prims) { const mx = (p.bb[0] + p.bb[3]) / 2, my = (p.bb[1] + p.bb[4]) / 2; S.add(Math.hypot(mx - hx, my - hy) < 15 && my < hy + 5 && !p.fixed ? growAt(p, [hx, hy, 0], 1.2) : p, p.k, p.op); } for (const p of T.paints) S.paint(p); }
  if (HR) HR.add(S, J);
  const f = render(S, FW, 68, MATS, { ground: 62, contourDepth: 6, rich: process.env.NORICH ? false : { melt: 0.8, meltAdd: 0, detail: 1, fall: 0.1, shadow: 0.5 } });
  // Hand-placed eyes, two pixels wide with a dimmer pixel under each.
  const eye = SK && SK.eyes ? SK.eyes : HR ? HR.eyes : ['flame0', 'flame1', 'flame3'];
  for (const [ex, wd] of [[fc[0] - 1.9, 1], [fc[0] + 1.4, 1]]) for (let i = 0; i <= wd; i++) { if (blink) dot(f, ex + i, fc[1] + 0.4, eye[2]); else { dot(f, ex + i, fc[1] - 0.6, i ? eye[0] : eye[1]); dot(f, ex + i, fc[1] + 0.4, i ? eye[1] : eye[2]); } }
  // A holy light cupped in the raised palm; a cast flares it.
  if (!HR && !SK?.noLight) { const g = [hand[0] + 2, hand[1] - 2.6]; for (const [dx, dy, c] of [[0, 0, 'white'], [1, 0, 'holy0'], [0, -1, 'holy0'], [1, -1, 'holy1'], [-1, 0, 'holy1'], [0, 1, 'holy1'], [2, 0, 'holy2'], [0, -2, 'holy2'], ...(reach > 0.5 ? [[2, -1, 'white'], [3, 0, 'holy1'], [3, -2, 'holy0'], [1, -3, 'holy1'], [5, -1, 'holy2'], [2, 2, 'holy2']] : [])]) dot(f, g[0] + dx, g[1] + dy, c); }
  if (SK) SK.dots?.(f, J);
  if (HR && HR.dots) HR.dots(f, J);
  return f;
}
// A flat ring lying round the neck (the scarf): tilt as torus.
function torusFlat(c, R, r, tilt, mat) { const t = torus(c, R, r, tilt, mat), f = t.f; return { ...t, bb: [c[0] - R - r, c[1] - R, c[2] - R - r, c[0] + R + r, c[1] + R, c[2] + R + r], f }; }

// ------------------------------------------------------- set skins ---
// The vestment sets (docs/SETS.md) each dress the Saint at 4 pieces: new
// cloth materials (K in saintModel) plus one sculpted detail.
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
// A chain of links along a curve: alternate links stand at right angles.
function chain(S, pts, mat) {
  for (let i = 0; i < pts.length; i++) S.add(torus(pts[i], 1.25, 0.75, i % 2 ? 1.5 : 0.25, mat), 0);
}
// The second class (round 49; an assassin since round 118): the Vesper, slim
// and hooded in night-dark cloth with a scarf over the face and a blade in each
// hand. swing is the front blade's angle from the fist (0 points forward,
// negative raises it), swing2 the back blade's.
function blade(S, g, a, len, cv = 1) {
  const d = [Math.cos(a), Math.sin(a)], at = (t) => [g[0] + d[0] * t, g[1] + d[1] * t, g[2]];
  S.add(capsule(at(-2.4), at(1), 0.8, 0.8, 'leather'), 0);
  S.add(capsule([at(1.2)[0] - d[1] * 2, at(1.2)[1] + d[0] * 2, g[2]], [at(1.2)[0] + d[1] * 2, at(1.2)[1] - d[0] * 2, g[2]], 0.8, 0.8, 'gold'), 0); // the crossguard
  // Round 192: a curved blade, broad in the belly and sharp at the point.
  const cu = cv, pt = (t) => { const k = t * t * 3.4 * cu; return [at(1.8 + t * (len - 1.8))[0] + d[1] * k, at(1.8 + t * (len - 1.8))[1] - d[0] * k, g[2]]; }, ws = [1.1, 1.35, 1.45, 1.2, 0.35];
  for (let i = 0; i < 4; i++) S.add(capsule(pt(i / 4), pt((i + 1) / 4), ws[i], ws[i + 1], 'bladeSteel'), 0.3);
}
export const HEROES = {
  mendicant: {
    w: 64, ox: 8, point: true, slim: true, face: true, noHalo: true, eyes: ['crimson1', 'crimson1', 'crimson3'],
    mats: { robe: 'duskRobe', robeDark: 'inkRobe', hood: 'duskRobe', cowl: 'duskScarf', cape: 'inkRobe', capeHem: 'duskScarf', tabard: 'duskFlap', trim: 'duskScarf', cross: 'crimson', hose: 'inkRobe', boot: 'leather' },
    add: (S, J) => { const { hand, swing, swing2, bh, fc, K } = J;
      blade(S, [hand[0] + 0.4, hand[1] - 0.2, hand[2] + 0.6], swing, 17);
      blade(S, [bh[0] + 0.2, bh[1], bh[2] - 0.4], swing2, 16);
      // A crimson sash from the shoulder to the hip.
      S.paint({ f: (x, y, z) => Math.max(Math.abs((x - J.cx - J.X) * 0.9 + (y - 37 - J.B) * 0.75) - 1.1, -z + 0.5, Math.abs(y - 37 - J.B) - 8), mat: K.cross });
      // A scarf over the lower face: only the eyes show.
      S.add(ellipsoid([fc[0] - 0.2, fc[1] + 3, fc[2] - 1.2], [3.5, 2.2, 2.5], K.robe), 0);
    },
  },
};
// The third (round 71): the Anchoress, walled up in her cell and let out to
// fight. Slender, in violet robes under a long cream veil that falls down her
// back; she holds a small gilt reliquary, and its shards fight for her (they
// are drawn in the game, not on the sheet).
HEROES.anchoress = {
  w: 48, ox: 0, gown: true, face: true, eyes: ['violet3', 'violet3', 'violet4'],
  mats: { robe: 'violetRobe', robeDark: 'violetDark', hood: 'violetDark', cowl: 'cream', cape: 'violetDark', capeHem: 'silver', tabard: 'slateDark', trim: 'silver', cross: 'violet', hose: 'ink', boot: 'slateDark' },
  add: (S, { hx, hy, cx, B, X, hand }) => {
    // The veil: from the crown of the hood down the back to the waist.
    S.add(capsule([hx - 3.4, hy - 3.4, -2.2], [cx - 6.8 + X, 34 + B, -4], 2.2, 1.6, 'cream'), 1.2);
    S.add(capsule([cx - 6.8 + X, 34 + B, -4], [cx - 7.6 + X, 42 + B, -4.2], 1.6, 1.1, 'creamDark'), 0.8);
    // The reliquary in her raised palm: a gilt box with a violet window.
    const r = [hand[0] + 1.6, hand[1] - 3.4, hand[2] + 0.4];
    S.add(box(r, [2.4, 2.2, 2], 0.4, 'gold'), 0.3);
    S.add(capsule([r[0], r[1] - 2.4, r[2]], [r[0], r[1] - 3.8, r[2]], 0.8, 0.5, 'gold'), 0.2);
    S.paint({ f: (x, y, z) => Math.max(Math.hypot(x - r[0], y - r[1]) - 1.1, -(z - r[2] - 1.2)), mat: 'shardGlow' });
  },
  dots: (f, { hand }) => { dot(f, hand[0] + 1.6, hand[1] - 3.4, 'violet0'); dot(f, hand[0] + 2.6, hand[1] - 7.4, 'violet1'); dot(f, hand[0] + 0.4, hand[1] - 8.6, 'violet0'); },
};
// Round 117: materials for the premium skins sold in the shop.
Object.assign(MATS, {
  wing: { ramp: 'violet', bias: 0.28, spec: 0.25 }, wingDark: { ramp: 'violet', bias: -0.1, spec: 0.1 }, roseGlow: { ramp: 'rose', glow: 1 }, tealGlow: { ramp: 'teal', glow: 1 },
  lime: { ramp: 'flame', bias: 0.1, spec: 0.1 }, charred: { ramp: 'shroud', bias: -0.3, spec: 0.12, min: 3 }, molten: { ramp: 'ember', bias: -0.1, spec: 0.3 },
  psyRed: { ramp: 'crimson', bias: 0.2 }, psyOrange: { ramp: 'ember', bias: 0.1 }, psyGold: { ramp: 'gold', bias: 0.1 }, psyBlue: { ramp: 'holy', bias: 0.05 }, psyViolet: { ramp: 'violet', bias: 0.15 }, psyRose: { ramp: 'rose', bias: 0.15 },
  white: { ramp: 'cloth', bias: 0.15, spec: 0.1 }, horn: { ramp: 'bone', bias: -0.25, spec: 0.3 },
});
export const PSY = ['psyRed', 'psyOrange', 'psyGold', 'lime', 'psyBlue', 'psyViolet', 'psyRose'];
const eyes = (a, b) => (f, { fc }) => { for (const ex of [fc[0] - 1.9, fc[0] + 1.4]) for (const i of [0, 1]) { dot(f, ex + i, fc[1] - 0.6, a); dot(f, ex + i, fc[1] + 0.4, b); } };
// A fan of feathers (or wing bones) rising from the back: root, angles in degrees up from straight back, lengths.
const fan = (S, root, list, r0, r1, mat, k = 0.5) => { for (const [deg, len] of list) { const a = deg * Math.PI / 180; S.add(capsule(root, [root[0] - Math.cos(a) * len, root[1] - Math.sin(a) * len, root[2]], r0, r1, mat), k); } };
// The premium skins (`premium: true`, no `hero`: every class has each). They never come from gear: the shop sells them.
export const PREMIUM = {
  // Enlightened: night-black robes, lilac wings, a violet halo.
  enlightened: { premium: true, crown: true, noLight: true,
    mats: { robe: 'void', robeDark: 'void', hood: 'inkRobe', cowl: 'violetDark', cape: 'void', capeHem: 'shardGlow', trim: 'violet', tabard: 'violetDark', cross: 'shardGlow', hose: 'ink', boot: 'ink' },
    add: (S, { cx, B, X, hx, hy }) => {
      fan(S, [cx - 4 + X, 31 + B, -5], [[38, 15], [58, 19], [76, 20], [92, 17]], 2.1, 0.5, 'wingDark');
      fan(S, [cx - 3 + X, 30 + B, -3.4], [[30, 14], [50, 19], [68, 22], [86, 19], [102, 14]], 2.3, 0.5, 'wing');
      S.add(torus([hx - 1, hy - 12, 0], 4.8, 1.05, 0.55, 'shardGlow'), 0);
    }, dots: eyes('violet0', 'violet1') },
  // The Void: black robes latticed in gold, a small gold crown, rose rings adrift.
  void: { premium: true, crown: true, noLight: true,
    mats: { robe: 'void', robeDark: 'void', hood: 'void', cowl: 'void', cape: 'void', capeHem: 'gold', trim: 'gold', tabard: 'inkRobe', cross: 'roseGlow', hose: 'ink', boot: 'ink' },
    add: (S, { cx, B, X, hx, hy }) => {
      S.paint({ f: (x, y, z) => Math.max(Math.abs(((x + y) % 6 + 6) % 6 - 3) - 0.5, 30 + B - y, y - 53, -z + 0.5), mat: 'bronze' });
      S.add(torus([hx, hy - 4.4, 0.5], 4.2, 1.2, 0.3, 'gold'), 0.5);
      for (const [dx, h] of [[-3, 3.4], [0, 5], [3, 3.4]]) S.add(capsule([hx + dx, hy - 5.2, 2.2], [hx + dx * 1.1, hy - 5.2 - h, 2.2], 1.4, 0.6, 'gold'), 0.4);
      for (const [dx, dy, r] of [[-11, 24, 2.2], [9, 17, 1.8], [-8, 11, 1.6]]) S.add(torus([cx + dx + X, dy + B, 3], r, 0.75, Math.PI / 2, 'roseGlow'), 0);
    }, dots: eyes('rose0', 'rose1') },
  // Psychedelic: robes in running bands of every colour, a ring of bright petals round the head.
  psychedelic: { premium: true, crown: true, noLight: true,
    mats: { hood: 'psyViolet', cowl: 'psyRose', cape: 'psyViolet', capeHem: 'roseGlow', trim: 'psyGold', cross: 'psyBlue', tabard: 'white', hose: 'psyBlue', boot: 'psyViolet' },
    add: (S, { cx, B, X, hx, hy }) => {
      PSY.forEach((m, i) => S.paint({ f: (x, y) => { const v = (((y + Math.sin(x * 0.55) * 1.6 - B) / 3.3 % 7) + 7) % 7; return Math.max(Math.abs(v - i - 0.5) - 0.5, 27 + B - y, y - 57); }, mat: m }));
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 - 0.3; S.add(sphere([hx - 0.5 + Math.cos(a) * 7.2, hy - 2.5 + Math.sin(a) * 7.2, -2.6], 2, PSY[k % 7]), 0.3); }
    }, dots: eyes('gold0', 'rose0') },
  // The Dread: a black cowl and shroud, green lights, a scythe across the back.
  dread: { premium: true, crown: true, noLight: true,
    mats: { robe: 'inkRobe', robeDark: 'void', hood: 'void', cowl: 'void', cape: 'void', capeHem: 'vial', trim: 'slateDark', tabard: 'inkRobe', cross: 'vial', hose: 'ink', boot: 'ink' },
    add: (S, { cx, B, X }) => {
      const top = [cx - 4 + X, 9 + B, -4.6];
      S.add(capsule([cx - 10 + X, 52 + B, -4.6], top, 0.95, 0.95, 'steel'), 0.2);
      const pts = [top, [top[0] - 5, top[1] - 2.6, -4.6], [top[0] - 10, top[1] - 1.6, -4.6], [top[0] - 13.5, top[1] + 2.4, -4.6]];
      for (let i = 0; i < 3; i++) S.add(capsule(pts[i], pts[i + 1], 1.7 - i * 0.45, 1.25 - i * 0.45, 'silver'), 0.5);
      for (const [dx, dy] of [[-12, 30], [10, 22], [7, 46]]) S.add(sphere([cx + dx + X, dy + B, 3], 1.15, 'vial'), 0);
    }, dots: eyes('flame0', 'flame1') },
  // The Radiant: violet and teal under gold, a sunburst behind the head.
  radiant: { premium: true, crown: true, noLight: true,
    mats: { robe: 'violetRobe', robeDark: 'violetDark', hood: 'rose', cowl: 'gold', cape: 'tealRobe', capeHem: 'gold', trim: 'gold', tabard: 'cream', cross: 'rose', hose: 'slateDark' },
    add: (S, { hx, hy }) => {
      const c = [hx - 0.5, hy - 2, -3.2];
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r1 = k % 2 ? 9.5 : 12.5; S.add(capsule([c[0] + Math.cos(a) * 5.5, c[1] + Math.sin(a) * 5.5, c[2]], [c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1, c[2]], 1.15, 0.35, 'halo'), 0.2); }
      S.add(torus(c, 6, 1, Math.PI / 2, 'gold'), 0.2);
    }, dots: eyes('holy0', 'holy1') },
  // The Divine: white and gold over a crimson skirt, a great gold ring behind with teal stones.
  divine: { premium: true, crown: true, noLight: true,
    mats: { robe: 'white', robeDark: 'creamDark', hood: 'white', cowl: 'gold', cape: 'cream', capeHem: 'gold', trim: 'gold', tabard: 'crimson', cross: 'gold', hose: 'cream', boot: 'bronze' },
    add: (S, { hx, hy }) => {
      const c = [hx - 1.5, hy + 4, -4];
      S.add(torus(c, 11, 1.15, Math.PI / 2, 'halo'), 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 - Math.PI / 4; S.add(sphere([c[0] + Math.cos(a) * 11, c[1] + Math.sin(a) * 11, c[2] + 0.4], 1.5, 'tealGlow'), 0); }
    }, dots: eyes('teal0', 'teal1') },
  // Demonic: charred robes with a molten hem, horns, wings of bone and ember.
  demonic: { premium: true, crown: true, noLight: true, soles: 'smoulder',
    mats: { robe: 'charred', robeDark: 'void', hood: 'void', cowl: 'crimsonDark', cape: 'void', capeHem: 'smoulder', trim: 'molten', tabard: 'crimsonDark', cross: 'smoulder', hose: 'ink', boot: 'ink' },
    add: (S, { cx, B, X, hx, hy }) => {
      const root = [cx - 4 + X, 31 + B, -4.4];
      fan(S, root, [[24, 17], [52, 19], [82, 16]], 1.5, 0.5, 'charred', 0.3);
      for (const [deg, len] of [[38, 15], [67, 15]]) { const a = deg * Math.PI / 180; S.add(capsule(root, [root[0] - Math.cos(a) * len, root[1] - Math.sin(a) * len, root[2] - 0.4], 2.4, 1.2, 'molten'), 1.2); }
      for (const s of [-1, 1]) { const b = [hx - 0.5 + s * 3, hy - 6.5, s * 1.6], m = [hx - 0.5 + s * 5.6, hy - 10.5, s * 2]; S.add(capsule(b, m, 1.5, 1.1, 'horn'), 0.4); S.add(capsule(m, [m[0] - s * 1.2, m[1] - 4, m[2]], 1.1, 0.35, 'horn'), 0.3); }
    }, dots: eyes('ember0', 'ember2') },
};
export const SKINS = {
  // ---- The Vesper's own (round 72; assassin looks since round 119; ids kept) ----
  // The Vesper's Wraps, his starter set: grey wraps, leather straps.
  rags: { hero: 'mendicant', mats: { robe: 'slateDark', robeDark: 'stone', hood: 'stone', cowl: 'flag', cape: 'stone', capeHem: 'leather', tabard: 'shroud', trim: 'leather', cross: 'wood' } },
  // The Nightblade: black and silver, two sheathed blades crossed on the back.
  iron: { hero: 'mendicant', mats: { robe: 'inkRobe', robeDark: 'void', hood: 'inkRobe', cowl: 'slateDark', cape: 'inkRobe', trim: 'silver', capeHem: 'silver', tabard: 'slateDark', cross: 'silver' },
    add: (S, { cx, B, X }) => { for (const k of [-1, 1]) { S.add(capsule([cx - 3 + X - k * 4, 23 + B, -4.4], [cx - 3 + X + k * 5, 41 + B, -4.4], 1.1, 0.8, 'leather'), 0.3); S.add(capsule([cx - 3 + X - k * 4, 23 + B, -4.4], [cx - 3 + X - k * 5.4, 19.5 + B, -4.4], 1, 1, 'silver'), 0.2); } } },
  // The Dusk Walker: sand and leather, a long scarf streaming behind.
  road: { hero: 'mendicant', mats: { robe: 'sandRobe', robeDark: 'leather', hood: 'leather', cowl: 'sandRobe', cape: 'leather', trim: 'wood', capeHem: 'wood', tabard: 'creamDark', cross: 'crimson', boot: 'leather' },
    add: (S, { cx, B, X, hx, hy }) => { S.add(capsule([hx - 2, hy + 6, -2], [cx - 9 + X, 30 + B, -4.5], 1.8, 1.5, 'crimson'), 0.8); S.add(capsule([cx - 9 + X, 30 + B, -4.5], [cx - 13 + X, 37 + B, -4.5], 1.5, 1, 'crimsonDark'), 0.6); } },
  // The Viper's Fang: moss green and dark leather, vials of venom at the belt.
  alms: { hero: 'mendicant', mats: { robe: 'mossRobe', robeDark: 'mossDark', hood: 'mossDark', cowl: 'slateDark', cape: 'mossDark', trim: 'leather', capeHem: 'leather', tabard: 'slateDark', cross: 'gold' },
    add: (S, { cx, B, X }) => { for (const dx of [-3.2, 0, 3.2]) S.add(capsule([cx + dx + X, 43.6 + B, 4.6], [cx + dx + X, 46.4 + B, 4.6], 1.2, 1, 'vial'), 0.2); } },
  // The Bloodletter: rust red and steel, a bandolier of hooked knives.
  gaol: { hero: 'mendicant', mats: { robe: 'brickRobe', robeDark: 'roofDark', hood: 'roofDark', cowl: 'steel', cape: 'roofDark', trim: 'iron', capeHem: 'iron', tabard: 'slateDark', cross: 'leather' },
    add: (S, { cx, B, X }) => { for (const t of [0.25, 0.5, 0.75]) { const x = cx - 4 + X + t * 9, y = 31 + B + t * 9; S.add(capsule([x, y, 4.4], [x + 1.2, y - 2.6, 4.8], 0.7, 0.5, 'steel'), 0.2); } } },
  // The Whirling Veil: teal and bronze, a long veil falling from the hood.
  bell: { hero: 'mendicant', mats: { robe: 'tealRobe', robeDark: 'tealDark', hood: 'tealDark', cowl: 'bronze', cape: 'tealDark', trim: 'bronze', capeHem: 'bronze', tabard: 'cream', cross: 'bronze' },
    add: (S, { cx, B, X, hx, hy }) => { S.add(capsule([hx - 3.4, hy - 3.4, -2.2], [cx - 7 + X, 34 + B, -4], 2.4, 1.8, 'tealRobe'), 1.2); S.add(capsule([cx - 7 + X, 34 + B, -4], [cx - 8.4 + X, 44 + B, -4.2], 1.8, 1.2, 'tealDark'), 0.8); } },
  // ---- The Anchoress's own (round 72) ----
  // The Anchorite's Shroud, her starter set: plain cream, a wooden cross.
  shroud: { hero: 'anchoress', mats: { robe: 'cream', robeDark: 'creamDark', hood: 'creamDark', cowl: 'cream', cape: 'creamDark', capeHem: 'wood', tabard: 'shroud', trim: 'wood', cross: 'wood' } },
  // The Glass Martyr: pale glass blue and silver, glass splinters round the head.
  glass: { hero: 'anchoress', mats: { robe: 'glassRobe', robeDark: 'blueDark', hood: 'blueRobe', cowl: 'silver', cape: 'blueDark', trim: 'silver', capeHem: 'silver', tabard: 'slateDark', cross: 'silver' },
    add: (S, { hx, hy }) => { for (const [dx, dy, a] of [[-6, -5, -0.5], [-2, -10, -0.15], [3, -10, 0.2], [7, -5, 0.5]]) S.add(rotZ(ellipsoid([hx + dx, hy + dy, 2], [1.1, 2.4, 1.1], 'glassGlow'), [hx + dx, hy + dy], a), 0); } },
  // The Mother's Psalter: cream under a crimson hood, a red book at the hip.
  psalter: { hero: 'anchoress', mats: { robe: 'cream', robeDark: 'creamDark', hood: 'crimson', cowl: 'crimson', cape: 'crimsonDark', trim: 'gold', capeHem: 'gold', tabard: 'crimsonDark', cross: 'gold' },
    add: (S, { cx, B, X }) => { S.add(box([cx - 2 + X, 47 + B, 4.4], [2.8, 3.6, 1.4], 0.4, 'crimson'), 0.3); S.paint({ f: (x, y) => Math.abs(x - (cx + 0.6 + X)) - 0.6, mat: 'gold' }); } },
  // The Veiled Lantern: black robes, a smoke-grey veil, a lit lantern at the hip.
  lantern: { hero: 'anchoress', mats: { robe: 'inkRobe', robeDark: 'void', hood: 'inkRobe', cowl: 'slateRobe', cape: 'inkRobe', trim: 'bronze', capeHem: 'bronze', tabard: 'slateDark', cross: 'ember' },
    add: (S, { cx, B, X }) => { S.add(box([cx - 1 + X, 49 + B, 4.6], [2, 2.6, 2], 0.3, 'bronze'), 0.2); S.add(capsule([cx - 1 + X, 46 + B, 4.6], [cx - 1 + X, 44.6 + B, 4.6], 0.6, 0.6, 'bronze'), 0.1); S.paint({ f: (x, y, z) => Math.max(Math.hypot(x - (cx - 1 + X), y - (49 + B)) - 1.2, -(z - 5.6)), mat: 'ember' }); } },
  // The Thorned Crucible: dark green-grey, a crown of thorns.
  thorn: { hero: 'anchoress', crown: true, mats: { robe: 'rotRobe', robeDark: 'mossDark', hood: 'mossDark', cowl: 'cream', cape: 'mossDark', trim: 'wood', capeHem: 'wood', tabard: 'slateDark', cross: 'wood' },
    add: (S, { hx, hy }) => { S.add(torus([hx, hy - 4.2, 0.5], 4.6, 1.2, 0.3, 'wood'), 0.4); for (let k = 0; k < 6; k++) { const a = -0.2 + k * 0.8; S.add(capsule([hx + Math.cos(a) * 4.6, hy - 4.2, 0.5 + Math.sin(a) * 4.6 * 0.3], [hx + Math.cos(a) * 6.6, hy - 6.4, 0.5 + Math.sin(a) * 6], 0.8, 0.3, 'wood'), 0.2); } } },
  // Odile's Habit, the starter set: brown homespun under a cream collar, a rope belt.
  habit: {
    hero: 'saint',
    mats: { robe: 'shroud', robeDark: 'shroud', hood: 'shroud', cowl: 'cream', cape: 'shroud', tabard: 'creamDark', trim: 'leather', capeHem: 'leather', cross: 'gold', hose: 'slateDark' },
  },
  // The Hundred Nails: a gilt crown on the hood, iron shoulders, a quiver of nails.
  nails: {
    hero: 'saint',
    mats: { cowl: 'steel', cross: 'gold' }, crown: true,
    add: (S, { cx, B, X, hx, hy }) => {
      S.add(torus([hx, hy - 4.4, 0.5], 4.4, 1.4, 0.3, 'gold'), 0.6);
      for (const [dx, h] of [[-3.4, 4], [0, 6], [3.4, 4]]) S.add(capsule([hx + dx, hy - 5.4, 2.4], [hx + dx * 1.15, hy - 5.4 - h, 2.4], 1.7, 1.0, 'gold'), 0.5);
      S.add(capsule([cx - 7.5 + X, 22 + B, -4.2], [cx - 3.5 + X, 40 + B, -4.2], 2.4, 2.1, 'leather'), 0.8);
      S.paint({ f: (x, y) => Math.abs(y - (25 + B) + (x - (cx - 7 + X)) * 0.2) - 0.8, mat: 'gold' });
      for (const [dx, dy] of [[-1.6, 0], [0.6, -1], [2.4, 0.6]]) S.add(capsule([cx - 7.8 + X + dx, 21 + B + dy, -4.2], [cx - 9.4 + X + dx, 16 + B + dy, -4.2], 0.9, 0.9, 'iron'), 0.3);
    },
  },
  // The Penitent's Stride: a cream mantle and cape, smouldering soles and hem.
  stride: {
    hero: 'saint',
    mats: { cowl: 'cream', cape: 'cream', capeHem: 'smoulder', tabard: 'crimsonDark', cross: 'gold', hose: 'slateDark' },
    soles: 'smoulder',
    dots: (f, { hand, hero }) => { if (hero) return; dot(f, hand[0] + 1.6, hand[1] - 1.2, 'ember1'); dot(f, hand[0] + 1.8, hand[1] - 3, 'ember0'); },
    noLight: true,
  },
  // The Drowned Font: deep blue robes, silver trim, a glowing vial in hand.
  font: {
    hero: 'saint',
    mats: { robe: 'blueRobe', robeDark: 'blueDark', hood: 'blueRobe', cowl: 'blueRobe', cape: 'blueDark', trim: 'silver', capeHem: 'silver', cross: 'blueRobe', hose: 'slateDark' },
    add: (S, { hand, hero }) => {
      if (hero) return; // the Mendicant's hand holds the mace
      S.add(sphere([hand[0] + 1.8, hand[1] - 3.2, hand[2] + 0.4], 2.1, 'vial'), 0);
      S.add(capsule([hand[0] + 1.8, hand[1] - 5, hand[2] + 0.4], [hand[0] + 1.8, hand[1] - 6.6, hand[2] + 0.4], 0.9, 0.9, 'silver'), 0.3);
    },
    dots: (f, { hand, hero }) => { if (!hero) dot(f, hand[0] + 1.2, hand[1] - 3.8, 'white'); },
    noLight: true,
  },
  // The Last Confessor: slate robes under a cream hood, a chain from the fist.
  confessor: {
    hero: 'saint',
    mats: { robe: 'slateRobe', robeDark: 'slateDark', hood: 'cream', cowl: 'cream', cape: 'creamDark', tabard: 'slateDark', cross: 'gold', hose: 'ink' },
    add: (S, { hand, hero }) => {
      if (hero) return;
      const pts = [];
      for (let i = 0; i < 9; i++) { const t = i / 8; pts.push([hand[0] + 1 + Math.sin(t * Math.PI) * 4 + t * 2, hand[1] + 1.5 + t * 17 - Math.sin(t * Math.PI * 2) * 1.5, hand[2] + 0.5]); }
      chain(S, pts, 'iron');
    },
    noLight: true,
  },
  // The Shattered Reliquary (round 71, the Anchoress's set): deep violet under a
  // silver mantle, three violet shards hanging in the air round the head.
  reliquary: {
    hero: 'anchoress',
    mats: { robe: 'violetRobe', robeDark: 'violetDark', cowl: 'silver', cape: 'violetDark', trim: 'gold', capeHem: 'gold', cross: 'violet', hose: 'ink', tabard: 'slateDark' },
  },
  // The Burning Choir: a white mantle and a crown of lit candles.
  choir: {
    hero: 'saint',
    mats: { cowl: 'cloth', tabard: 'cloth', cross: 'crimson', cape: 'crimson' }, crown: true,
    add: (S, { hx, hy }) => {
      S.add(torus([hx, hy - 3.6, 0.5], 5, 1.2, 0.3, 'gold'), 0.6);
      for (const dx of [-4, 0, 4]) S.add(capsule([hx + dx, hy - 4.8, 2], [hx + dx, hy - 9, 2], 1.2, 1.2, 'wax'), 0.2);
    },
    dots: (f, { hx, hy }) => { for (const dx of [-4, 0, 4]) { dot(f, hx + dx, hy - 11, 'ember2'); dot(f, hx + dx, hy - 13, 'ember0'); } },
  },
};
Object.assign(SKINS, PREMIUM);
