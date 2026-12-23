// Props in 3/4 view, the Otherworld Legends way: every piece of furniture is
// tilted back so its lit top shows above a darker front face. Models are
// built with the ground at y = G and their depth centred on z = 0; render()
// tilts them about the ground line and lifts them so the front edge sits on
// the frame floor. Also the leftovers from the old hand-drawn art: floor
// splats, spawn mounds, candles, gibs, cobwebs and the HUD buttons.
import { Scene, sphere, ellipsoid, capsule, box, skirt, rotZ, folds, bumpy, clip, dot, pline, getModelK } from '../sdf.mjs';
import { torus } from './base.mjs';
import { MM, R, flame } from './dungeon.mjs';
import { blobs } from './vfx.mjs';
import { IDX, FINE } from '../palette.mjs';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const put = (f, x, y, name) => { x = Math.round(x * getModelK()); y = Math.round(y * getModelK()); if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = IDX[name]; };
const has = (f, x, y) => { x = Math.round(x * getModelK()); y = Math.round(y * getModelK()); return x >= 0 && y >= 0 && x < f.w && y < f.h && f.px[y * f.w + x] >= 0; };

const M = {
  ...MM,
  pipe: { ramp: 'iron', spec: 0.6, bias: -0.12, min: 1 }, verd: { ramp: 'teal', spec: 0.2 }, water: { ramp: 'sea', bias: -0.1, min: 3, spec: 0.8 }, waterHi: { ramp: 'holy', min: 1, max: 3 },
  kelp: { ramp: 'moss', spec: 0.25, min: 1 }, kelpDark: { ramp: 'moss', bias: -0.3, min: 4 },
  wood: { ramp: 'wood', spec: 0.12, bias: 0.02, min: 1 },
  woodDark: { ramp: 'wood', spec: 0.08, bias: -0.16, min: 2 },
  plank: { ramp: 'wood', spec: 0.1, bias: -0.02, min: 2 },
  groove: { ramp: 'wood', bias: -0.5, min: 6 },
  stone: { ramp: 'stone', spec: 0.06, bias: 0.0, min: 1 },
  stoneDark: { ramp: 'stone', bias: -0.18, min: 2 },
  carve: { ramp: 'stone', bias: -0.45, min: 5 },
  marble: { ramp: 'bone', spec: 0.15, bias: -0.12, min: 1 },
  velvet: { ramp: 'crimson', spec: 0.05, bias: -0.22, min: 2 },
  velvetDark: { ramp: 'crimson', bias: -0.3, min: 3 },
  hole: { ramp: 'ink', bias: -0.5, min: 7 },
  dirt: { ramp: 'shroud', spec: 0.05 },
  ossStone: { ramp: 'stone', spec: 0.05, bias: -0.22, min: 2 }, ossStoneDark: { ramp: 'stone', bias: -0.38, min: 3 },
  boneDark: { ramp: 'bone', bias: -0.25, min: 2, spec: 0.1 },
};
// Tilt settings: the angle, and helpers to place hand pixels on the tilted image.
const A = 0.6, C = Math.cos(A), Sn = Math.sin(A);
const view = (G, d, a = A) => ({ tilt: a, tiltY: G, tiltLift: d * Math.sin(a), ground: G });
const proj = (G, d, a = A) => (x, y, z) => [x, G + (y - G) * Math.cos(a) + z * Math.sin(a) - d * Math.sin(a)];
// Flames sit in model space; move them onto the tilted image before drawing.
function flameAt(S, P, x, y, z, size, sway, tall) { const [px, py] = P(x, y, z); flame(S, px, py, 0, size, sway, tall); }

// ----------------------------------------------------------------- crate ---
function crate() {
  const S = new Scene(), G = 33, cx = 16, d = 9, hy = 9;
  S.add(box([cx, G - hy, 0], [12, hy, d], 0.7, 'plank'), 0);
  // Frame boards proud of the front face and the top.
  for (const x of [cx - 10.6, cx + 10.6]) S.add(box([x, G - hy, d - 0.2], [1.6, hy, 0.8], 0.4, 'wood'), 0.2);
  for (const y of [G - 1.6, G - 2 * hy + 1.6]) S.add(box([cx, y, d - 0.2], [12, 1.6, 0.8], 0.4, 'wood'), 0.2);
  S.add(rotZ(box([cx, G - hy, d - 0.1], [12.5, 1.2, 0.7], 0.3, 'wood'), [cx, G - hy], -0.62), 0.2);
  for (const x of [cx - 10.6, cx + 10.6]) S.add(box([x, G - 2 * hy, 0], [1.6, 0.6, d], 0.3, 'wood'), 0.2);
  // Plank seams on the top.
  for (const z of [-4.5, 0, 4.5]) S.sub(box([cx, G - 2 * hy - 0.6, z], [9, 0.8, 0.45], 0), 0);
  S.sub(box([cx - 3, G - 2 * hy - 0.4, 2], [1.5, 0.5, 0.5], 0.2), 0.3);
  // Iron corner caps.
  for (const x of [cx - 11.4, cx + 11.4]) for (const y of [G - 1.4, G - 2 * hy + 1.4]) S.add(box([x, y, d], [1.4, 1.4, 1.3], 0.3, 'darkIron'), 0);
  const fr = R(S, 32, 34, M, view(G, d));
  const P = proj(G, d);
  for (const x of [cx - 11.4, cx + 11.4]) for (const y of [G - 1.4, G - 2 * hy + 1.4]) put(fr, ...P(x, y, d + 1), 'iron1');
  return fr;
}

// ---------------------------------------------------------------- pillar ---
// A free-standing square pillar, Otherworld Legends style: a wide plinth, a
// plain square shaft with a few cracks and a capital whose lit top shows.
// About 2.5 tiles tall, so the floor around it stays readable.
function pillar(v) {
  // Pale marble shaft between darker stone plinth and capital: brighter than
  // the walls and well clear of them, so it reads as a pillar.
  const S = new Scene(), G = 60, cx = 12, d = 5, T0 = 0.38;
  S.add(box([cx, G - 2.5, 0], [9.6, 2.5, d + 2.8], 0.6, 'stone'), 0);
  S.add(box([cx, G - 5.8, 0], [8, 1.2, d + 1.6], 0.5, 'marble'), 0.3);
  S.add(box([cx, G - 25, 0], [6, 18, d], 0.4, 'marble'), 0.4);
  for (const x of [cx - 4.4, cx + 4.4]) S.sub(box([x, G - 25, d + 0.1], [0.5, 17, 0.7], 0), 0);
  S.add(box([cx, G - 44.2, 0], [8, 1.2, d + 1.6], 0.5, 'marble'), 0.3);
  S.add(box([cx, G - 47.4, 0], [9.6, 2.2, d + 2.8], 0.5, 'stone'), 0.3);
  if (v === 1) S.sub(box([cx + 7, G - 48.6, d + 2.6], [2.2, 1.6, 2], 0.6), 0.6);
  const fr = R(S, 24, 62, M, view(G, d + 3, T0));
  const P = proj(G, d + 3, T0);
  for (const [x, z] of [[cx - 9, d + 3], [cx - 8, d + 3], [cx + 9, d + 3]]) { const [px, py] = P(x, G - 0.5, z); if (has(fr, px, py)) put(fr, px, py, 'moss2'); }
  return fr;
}

// ----------------------------------------------------------------- chest ---
function chest(open) {
  const S = new Scene(), G = 33, cx = 16, d = 7, top = G - 11;
  S.add(box([cx, G - 5.5, 0], [12.5, 5.5, d], 0.7, 'plank'), 0);
  for (const y of [G - 4, G - 8]) S.sub(box([cx, y, d + 0.1], [12, 0.3, 0.4], 0), 0);
  if (!open) {
    // A barrel lid, banded in gold, with a lock plate on the seam.
    S.add({ mat: 'plank', bb: [cx - 13, top - 8, -8, cx + 13, top + 1, 8], f: (x, y, z) => Math.max(Math.hypot(y - top, z) - 7.2, y - top, Math.abs(x - cx) - 12.7) - 0.4 }, 0.5);
    for (const x of [cx - 8.5, cx + 8.5]) {
      S.add({ mat: 'gold', bb: [x - 2, top - 9, -9, x + 2, G, 9], f: (xx, y, z) => Math.max(Math.min(Math.max(Math.hypot(y - top, z) - 7.9, y - top), Math.max(Math.abs(z) - d - 0.6, top - y, y - G)), Math.abs(xx - x) - 1.3) - 0.2 }, 0);
    }
    S.add(box([cx, top + 1, d + 0.5], [2.6, 3, 0.8], 0.5, 'gold'), 0);
  } else {
    S.add(rotZ(box([cx, top - 6, -d - 1], [12.7, 6.5, 1.4], 0.5, 'plank'), [cx, top], 0), 0);
    S.add(bumpy(ellipsoid([cx, top + 0.5, 0], [11.2, 3.2, 6], 'gold'), 0.7, 0.9, 3), 0);
    for (const x of [cx - 8.5, cx + 8.5]) S.add(box([x, G - 5.5, 0], [1.3, 5.7, d + 0.5], 0.2, 'gold'), 0);
  }
  for (const x of [cx - 12.6, cx + 12.6]) S.add(box([x, G - 2, d], [1.2, 1.4, 1], 0.3, 'darkIron'), 0);
  const fr = R(S, 32, 36, M, view(G, d));
  const P = proj(G, d);
  if (!open) { put(fr, ...P(cx, top + 1, d + 2), 'ink0'); put(fr, ...P(cx, top + 2.2, d + 2), 'ink1'); put(fr, ...P(cx - 1.6, top - 0.8, d + 2), 'white'); }
  else for (const [x, z] of [[-6, 2], [1, -1], [6, 3], [-2, 4]]) put(fr, ...P(cx + x, top - 2, z), 'white');
  for (const x of [cx - 8.5, cx + 8.5]) put(fr, ...P(x - 0.6, open ? G - 9 : top - 6, open ? d : 3), 'gold0');
  return fr;
}

// ------------------------------------------------------------------- pew ---
function pew() {
  const S = new Scene(), G = 30, cx = 23, d = 5;
  S.add(box([cx, G - 9, 0.5], [20, 1.3, 4.2], 0.6, 'wood'), 0);
  S.add(box([cx, G - 15, -4.2], [20, 5, 0.9], 0.5, 'plank'), 0.3);
  S.add(capsule([cx - 20, G - 20.5, -4.2], [cx + 20, G - 20.5, -4.2], 1.3, 1.3, 'wood'), 0.4);
  for (const x of [cx - 13, cx, cx + 13]) S.sub(box([x, G - 15, -3.2], [0.35, 4, 0.4], 0), 0);
  for (const x of [cx - 20.5, cx + 20.5]) {
    S.add(box([x, G - 10, -0.2], [1.5, 10, 4.8], 0.6, 'woodDark'), 0.3);
    S.add(sphere([x, G - 21, -3.4], 2, 'woodDark'), 0.6);
  }
  for (const x of [cx - 10, cx + 10]) S.add(box([x, G - 4, 2.6], [0.9, 4, 0.9], 0.3, 'woodDark'), 0);
  return R(S, 46, 32, M, view(G, d));
}

// ------------------------------------------------- the Drowned Nave ---
// A broken run of organ pipes: tarnished, green at the seams, one toppled.
function organ() {
  const S = new Scene(), G = 60, cx = 20, d = 4;
  S.add(box([cx, G - 3, 0], [18, 3, d + 1], 0.8, 'stoneDark'), 0);
  const pipes = [[-14, 24, 2.2], [-7, 38, 2.6], [0, 50, 3], [7, 36, 2.6], [14, 20, 2.2]];
  for (const [dx, h, r] of pipes) {
    S.add(capsule([cx + dx, G - 6, 0], [cx + dx, G - 6 - h, 0], r, r, 'pipe'), 0);
    // The pipe's mouth, a dark notch on its face, and a green-stained foot.
    S.sub(ellipsoid([cx + dx, G - 11 - h * 0.25, r], [r * 0.7, 1.6, 1.4]), 0);
  }
  S.paint({ f: (x, y) => Math.abs(y - (G - 8)) - 1.2, mat: 'verd' });
  S.paint({ f: (x, y) => Math.abs(y - (G - 32)) - 0.8, mat: 'verd' });
  S.add(capsule([cx - 17, G - 2, 4], [cx + 3, G - 13, 4], 2.2, 2.2, 'pipe'), 0);
  const fr = R(S, 42, 64, M, view(G, d, 0.25));
  for (const [x, y] of [[9, 40], [27, 30], [20, 55]]) if (has(fr, x, y)) put(fr, x, y, 'moss2');
  return fr;
}
// A pew sunk at one end in standing water.
function sunkpew() {
  const S = new Scene(), G = 30, cx = 23, d = 5;
  S.add(rotZ(box([cx, G - 9, 0.5], [20, 1.3, 4.2], 0.6, 'wood'), [cx + 18, G - 4], -0.22), 0);
  S.add(rotZ(box([cx, G - 15, -4.2], [20, 5, 0.9], 0.5, 'plank'), [cx + 18, G - 4], -0.22), 0.3);
  S.add(rotZ(box([cx + 20.5, G - 10, -0.2], [1.5, 10, 4.8], 0.6, 'woodDark'), [cx + 18, G - 4], -0.22), 0.3);
  S.add(ellipsoid([cx - 10, G - 0.4, 1], [16, 1, 7], 'water'), 0);
  S.add(ellipsoid([cx - 14, G - 0.6, 3], [5, 0.6, 2], 'waterHi'), 0);
  return R(S, 46, 34, M, view(G, d));
}
// Kelp swaying in still water: three strands, three frames.
function kelp(i) {
  const S = new Scene(), G = 30, cx = 10, w = [0, 1, 0, -1][i % 4];
  for (const [dx, h, ph] of [[-3, 22, 0], [1, 27, 1.3], [4, 18, 2.4]]) {
    let x = cx + dx, y = G;
    for (let k = 0; k < 5; k++) { const nx = cx + dx + Math.sin(k * 0.9 + ph) * 2 + w * k * 0.5, ny = G - (k + 1) * h / 5; S.add(capsule([x, y, 0], [nx, ny, 0], 1.6 - k * 0.2, 1.4 - k * 0.2, 'kelp'), 0.6); x = nx; y = ny; }
  }
  return R(S, 20, 32, M, { ground: G });
}
// A flat mat of drowned weed, baked into the floor.
function weedmat() {
  const S = new Scene();
  for (const [x, y, r] of [[8, 6, 5], [15, 7, 4], [11, 9, 4], [19, 5, 3]]) S.add(ellipsoid([x, y, 0], [r, r * 0.45, 1], 'kelpDark'), 1.5);
  return R(S, 26, 14, M, {});
}

// ----------------------------------------------- the Ossuary Spire ---
// Bone keeps its own ramp through the OSSUARY remap; stone turns to dark
// cold cloth, so the skulls stand out pale against it.
// A skull facing out of the model at (x, y, z), radius r.
function skull(S, x, y, z, r, mat = 'bone') {
  S.add(ellipsoid([x, y, z], [r, r * 0.92, r * 0.9], mat), 0);
  S.add(ellipsoid([x, y + r * 0.75, z + r * 0.25], [r * 0.62, r * 0.4, r * 0.55], mat), 0.6);
}
// Dark eye sockets on a skull drawn by skull(), on the tilted image.
function sockets(fr, P, x, y, z, r) {
  for (const s of [-1, 1]) { const [px, py] = P(x + s * r * 0.42, y + r * 0.1, z + r * 0.85); dot(fr, px, py, 'ink0'); }
}
// A shelf of skulls set into the back wall: three rows in a stone frame,
// long bones stacked between them, a skull and crossed bones on top.
function boneshelf() {
  const S = new Scene(), G = 60, cx = 20, d = 4, a = 0.25, P = proj(G, d, a), heads = [];
  S.add(box([cx, G - 2.5, 0], [18, 2.5, d + 1], 0.7, 'ossStoneDark'), 0);
  for (const x of [cx - 16, cx + 16]) S.add(box([x, G - 26, 0], [2.4, 22, d], 0.6, 'ossStone'), 0.3);
  S.add(box([cx, G - 48.5, 0], [18.5, 2, d + 0.8], 0.6, 'ossStone'), 0.3);
  S.add(box([cx, G - 26, -d + 0.6], [14, 22, 0.8], 0.3, 'carve'), 0);
  for (const [k, sy] of [[0, G - 7], [1, G - 21], [2, G - 35]].map(([k, y]) => [k, y])) {
    S.add(box([cx, sy + 1.2, 0], [14, 1, d], 0.4, 'ossStone'), 0);
    if (k === 1) for (let j = 0; j < 3; j++) S.add(capsule([cx - 12.5, sy - 1.6 - j * 2.6, 1 - j * 0.4], [cx + 12.5, sy - 1.6 - j * 2.6, 1 - j * 0.4], 1.3, 1.3, 'bone'), 0.4);
    else for (let i = 0; i < 3; i++) { const x = cx - 9 + i * 9, y = sy - 5; skull(S, x, y, 1, 4.4); heads.push([x, y, 1, 4.4]); }
  }
  S.add(capsule([cx - 7, G - 52, 2], [cx + 7, G - 57, 2], 1.1, 1.1, 'bone'), 0.4);
  S.add(capsule([cx + 7, G - 52, 2], [cx - 7, G - 57, 2], 1.1, 1.1, 'bone'), 0.4);
  skull(S, cx, G - 55, 3, 4.2); heads.push([cx, G - 55, 3, 4.2]);
  const fr = R(S, 42, 64, M, view(G, d, a));
  for (const h of heads) sockets(fr, P, ...h);
  return fr;
}
// A heap of skulls and long bones on the floor.
function skullheap() {
  const S = new Scene(), G = 28, cx = 18, d = 7, P = proj(G, d), heads = [];
  S.add(bumpy(ellipsoid([cx, G - 3, 0], [15, 6, d], 'boneDark'), 0.4, 0.4), 1.5);
  S.add(capsule([cx - 16, G - 3, 4], [cx - 2, G - 7, 6], 1.3, 1.3, 'bone'), 0.5);
  S.add(sphere([cx - 16, G - 3, 4], 1.9, 'bone'), 0.3);
  S.add(capsule([cx + 4, G - 10, 2], [cx + 15, G - 4, 5], 1.2, 1.2, 'bone'), 0.5);
  for (const [x, y, z, r] of [[cx - 8, G - 7, 3, 4.4], [cx + 1, G - 12, 0, 4.8], [cx + 8, G - 6, 4, 4.4]]) { skull(S, x, y, z, r); heads.push([x, y, z, r]); }
  const fr = R(S, 36, 30, M, view(G, d));
  for (const h of heads) sockets(fr, P, ...h);
  return fr;
}
// A cairn of skulls with candles on top: the centre of an ossuary room.
function cairn(f) {
  const S = new Scene(), G = 56, cx = 22, d = 9, P = proj(G, d), heads = [];
  S.add(box([cx, G - 2, 0], [20, 2, d + 1], 0.8, 'stoneDark'), 0);
  S.add(bumpy(ellipsoid([cx, G - 8, 0], [18, 9, d], 'boneDark'), 0.4, 0.4), 1);
  for (const [n, y, z, r] of [[4, G - 8, 6, 4.4], [3, G - 17, 4, 4.4], [2, G - 26, 2, 4.4], [1, G - 34, 1, 4.6]]) for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 9; skull(S, x, y, z, r); heads.push([x, y, z, r]); }
  for (const [x, h, z, b] of [[cx - 9, 6, 1, G - 22], [cx + 9, 5, 1, G - 22], [cx, 6, -1, G - 39]]) { S.add(capsule([x, b, z], [x, b - h, z], 1.5, 1.4, 'wax'), 0.4); flameAt(S, P, x, b - 0.5 - h, z, 2.2, f ? 0.8 : -0.6, 1 + f); }
  const fr = R(S, 44, 60, M, view(G, d));
  for (const h of heads) sockets(fr, P, ...h);
  return fr;
}
// A plain stone bench with skull knobs on its ends (the Ossuary's pews).
function bonepew() {
  const S = new Scene(), G = 30, cx = 23, d = 5, P = proj(G, d), heads = [];
  S.add(box([cx, G - 9, 0.5], [20, 1.5, 4.2], 0.6, 'ossStone'), 0);
  S.add(box([cx, G - 15, -4.2], [20, 5, 1], 0.5, 'ossStoneDark'), 0.3);
  for (const x of [cx - 20.5, cx + 20.5]) { S.add(box([x, G - 10, -0.2], [1.6, 10, 4.8], 0.6, 'ossStone'), 0.3); skull(S, x, G - 22.5, -3, 2.8); heads.push([x, G - 22.5, -3, 2.8]); }
  for (const x of [cx - 10, cx + 10]) S.add(box([x, G - 4, 2.6], [1, 4, 1], 0.3, 'ossStoneDark'), 0);
  for (let i = 0; i < 6; i++) S.add(capsule([cx - 17 + i * 6.8, G - 16.5, -3], [cx - 13 + i * 6.8, G - 12.5, -3], 0.9, 0.9, 'bone'), 0.3);
  const fr = R(S, 46, 34, M, view(G, d));
  for (const h of heads) sockets(fr, P, ...h);
  return fr;
}
// The STONEBOUND elite's wall (round 42): a block of rough masonry that bursts
// from the floor, a skull set in its face and a long bone along its top, with
// bone spurs. One per tile; two looks so a row does not repeat. Frame 22 x 34,
// ground at y = 31: it stands a little over a tile tall.
function stonewall(f) {
  const S = new Scene(), G = 31, cx = 11, d = 6, P = proj(G, d), heads = [];
  S.add(box([cx, G - 1.5, 0], [10.6, 1.5, d + 1.6], 0.7, 'stoneDark'), 0);
  S.add(bumpy(box([cx, G - 10.5, 0], [9.6, 8.5, d], 1.4, 'stone'), 0.35, 0.7, 3 + f), 0.8);
  S.sub(box([cx + (f ? 2 : -2), G - 10, d + 0.4], [8, 0.55, 1.2], 0.2), 0.3);
  S.sub(box([f ? cx - 4 : cx + 5, G - 5, d + 0.4], [0.5, 4, 1.2], 0.2), 0.3);
  // A skull set into the face.
  for (const [x, y, z, r] of [[cx + (f ? 2 : -1), G - 10.5, d - 0.5, 4.4]]) { S.sub(ellipsoid([x, y, z + 1], [r + 0.9, r + 0.9, r], 0), 0.5); skull(S, x, y, z, r); heads.push([x, y, z, r]); }
  // A long bone along the top, its knuckled ends hanging over the edges.
  S.add(capsule([cx - 9.5, G - 19.4, 1], [cx + 9.5, G - 19.4, 1], 1.4, 1.4, 'bone'), 0.4);
  for (const x of [cx - 10, cx + 10]) for (const dz of [-1.1, 1.1]) S.add(sphere([x, G - 19.4, 1 + dz], 1.35, 'bone'), 0.3);
  // Bone spurs breaking out of the top.
  for (const [x, lean, h] of f ? [[cx - 5, -1.5, 5], [cx + 4, 2, 4]] : [[cx - 3, -2, 4], [cx + 5, 1.5, 6]]) S.add(capsule([x, G - 18, -2], [x + lean, G - 18 - h, -2.5], 2, 1.1, 'boneDark'), 0.5);
  const fr = R(S, 22, 34, M, view(G, d));
  for (const h of heads) sockets(fr, P, ...h);
  return fr;
}
// A fallen column (round 144): two broken drums lying on the floor, the capital still on one end, rubble beside the
// break. Frame 60 x 30, ground at y = 27; it blocks three tiles.
function fallencol() {
  const S = new Scene(), G = 29, d = 7;
  S.add(box([7, G - 8.5, 0], [3, 8.5, 8], 0.7, 'stone'), 0);
  S.add(capsule([13, G - 7, 0], [25, G - 7, 0], 6.6, 6.6, 'marble'), 0.3);
  S.add(capsule([41, G - 6.4, 1.5], [52, G - 6.4, 3.5], 6.2, 6.2, 'marble'), 0);
  S.sub(box([19, G - 7, 0], [0.7, 8, 8], 0.2), 0.2);
  S.sub(box([47, G - 6.4, 2.5], [0.7, 8, 8], 0.2), 0.2);
  // Round 147: the broken ends are jagged, bitten out of the round shaft, with the raw stone showing.
  for (const [x, y, z, r] of [[31, G - 10, 2, 3.4], [31.5, G - 4.5, -1, 3], [30.5, G - 7, 5, 2.8], [35, G - 9, -3, 3.2], [35.5, G - 3.5, 3.5, 2.6], [34.5, G - 6.5, 6, 2.4]]) S.sub(sphere([x, y, z], r), 0.6);
  S.paint({ f: (x, y, z) => Math.abs(x - 32.5) - 3.2, mat: 'carve' });
  S.paint({ f: (x, y, z) => Math.abs(x - 34.8) - 1.4, mat: 'stone' });
  for (const [x, z, r, sd] of [[33.5, 7.5, 2.4, 1], [37, -3, 1.7, 2], [29.5, -6, 1.5, 4], [57, 5.5, 1.8, 5], [24, 7.8, 1.3, 6], [39, 7, 1.2, 7]]) S.add(bumpy(box([x, G - r, z], [r, r, r], 0.8, 'stoneDark'), 0.4, 0.9, sd), 0);
  return R(S, 62, 34, M, view(G, d));
}
// A dry well (round 147): a ring of rough stone round a black shaft, a broken winch frame over it, the rope cut short.
// Frame 56 x 58, ground at y = 50; it blocks two tiles.
function drywell() {
  const S = new Scene(), G = 50, cx = 28, d = 14, L = (x, z) => Math.hypot(x - cx, z);
  S.add(bumpy({ mat: 'stone', bb: [cx - 15, G - 14, -15, cx + 15, G, 15], f: (x, y, z) => { const l = L(x, z); return Math.max(Math.max(l - 14, 10.4 - l), Math.abs(y - (G - 6.5)) - 6.5); } }, 0.5, 0.7, 3), 0.6);
  S.add({ mat: 'stoneDark', bb: [cx - 15, G - 16, -15, cx + 15, G - 10, 15], f: (x, y, z) => Math.hypot(L(x, z) - 12.4, y - (G - 13.4)) - 1.8 }, 0.8);
  S.add({ mat: 'hole', bb: [cx - 11, G - 13, -11, cx + 11, G - 9, 11], f: (x, y, z) => Math.max(L(x, z) - 10.6, Math.abs(y - (G - 12.4)) - 0.5) }, 0);
  for (const sx of [-1, 1]) S.add(box([cx + sx * 12.5, G - 25, -1], [1.5, 11, 1.5], 0.4, 'woodDark'), 0.3);
  S.add(rotZ(box([cx - 1, G - 36.5, -1], [13, 1.4, 1.4], 0.4, 'wood'), [cx - 12.5, G - 36.5], 0.1), 0.3);
  S.add(capsule([cx + 1, G - 36, -1], [cx + 1.5, G - 26, -1], 0.7, 0.7, 'woodDark'), 0.2);
  return R(S, 56, 58, M, view(G, d, 0.5));
}
// Gravestones (round 147): a round-topped slab and a stone cross, leaning a little. Frame 20 x 30, ground at y = 27.
function gravestone(v) {
  const S = new Scene(), G = 27, cx = 10, d = 2.4;
  S.add(box([cx, G - 1, 0], [6.5, 1, d + 2], 0.5, 'stoneDark'), 0);
  if (v === 0) {
    S.add(rotZ(bumpy(box([cx, G - 9, 0], [5, 8, d], 1.4, 'stone'), 0.3, 0.9, 2), [cx, G], v ? 0.08 : -0.08), 0);
    S.add(rotZ(capsule([cx - 3, G - 17, 0], [cx + 3, G - 17, 0], 2.4, 2.4, 'stone'), [cx, G], -0.08), 0.6);
    S.sub(rotZ(box([cx, G - 11, d + 0.4], [0.6, 3.5, 0.9], 0.2), [cx, G], -0.08), 0.2);
    S.sub(rotZ(box([cx, G - 12.5, d + 0.4], [2.2, 0.6, 0.9], 0.2), [cx, G], -0.08), 0.2);
  } else {
    S.add(rotZ(bumpy(box([cx, G - 12, 0], [1.7, 11, d], 0.5, 'stone'), 0.25, 0.9, 5), [cx, G], 0.1), 0);
    S.add(rotZ(bumpy(box([cx, G - 17.5, 0], [5, 1.6, d], 0.5, 'stone'), 0.25, 0.9, 6), [cx, G], 0.1), 0.4);
  }
  return R(S, 20, 30, M, view(G, d));
}
// A short stone pedestal with a skull on top: the Ossuary's pillars.
function skullpillar() {
  const S = new Scene(), G = 46, cx = 12, d = 5, a = 0.38, P = proj(G, d + 3, a);
  S.add(box([cx, G - 2.5, 0], [9.6, 2.5, d + 2.8], 0.6, 'ossStoneDark'), 0);
  S.add(box([cx, G - 5.8, 0], [8, 1.2, d + 1.6], 0.5, 'ossStone'), 0.3);
  S.add(box([cx, G - 17, 0], [6.4, 10, d], 0.4, 'marble'), 0.4);
  S.add(box([cx, G - 28, 0], [8.4, 1.6, d + 1.8], 0.5, 'ossStone'), 0.3);
  S.add(capsule([cx - 6, G - 30.5, 2], [cx + 6, G - 30.5, 4], 1.3, 1.3, 'bone'), 0.3);
  skull(S, cx, G - 35.5, 2, 5.6);
  const fr = R(S, 24, 48, M, view(G, d + 3, a));
  sockets(fr, P, cx, G - 35.5, 2, 5.6);
  return fr;
}
// Broken planks floating in the flood, baked into the floor.
function plank(i) {
  const S = new Scene(), s = i ? -1 : 1;
  S.add(rotZ(box([14, 7, 0], [11, 2, 1], 0.4, 'plank'), [14, 7], 0.18 * s), 0);
  S.add(rotZ(box([12, 12, 0], [7, 1.8, 1], 0.4, 'woodDark'), [12, 12], -0.3 * s), 0);
  return R(S, 28, 17, M, {});
}
// Loose bones strewn flat on the floor, baked in like the weed mats.
function bonestrew(i) {
  const S = new Scene(), s = i ? -1 : 1, c = 16;
  S.add(capsule([c - 11 * s, 9, 0], [c + 1 * s, 6, 0], 1.8, 1.8, 'bone'), 0.3);
  for (const [x, y] of [[c - 11 * s, 9], [c + 1 * s, 6]]) { S.add(sphere([x, y - 1.2, 0], 1.9, 'bone'), 0.4); S.add(sphere([x, y + 1.2, 0], 1.9, 'bone'), 0.4); }
  S.add(ellipsoid([c + 9 * s, 8, 0], [4.4, 3.8, 3], 'bone'), 0.4);
  S.add(ellipsoid([c + 9 * s + 1.5 * s, 11, 0], [2.6, 1.6, 2], 'bone'), 0.6);
  const fr = R(S, 32, 16, M, {});
  dot(fr, c + 8 * s, 8, 'ink0'); dot(fr, c + 11 * s, 8, 'ink0');
  return fr;
}

// ----------------------------------------------------------------- altar ---
function altar() {
  const S = new Scene(), G = 41, cx = 24, d = 8, P = proj(G, d);
  S.add(box([cx, G - 8.5, 0], [19, 8.5, d], 1, 'stone'), 0);
  S.add(box([cx, G - 18, 0], [21.5, 1.6, d + 1.2], 0.7, 'stone'), 0.3);
  S.add(box([cx, G - 0.8, 0.4], [20.5, 0.9, d + 0.6], 0.5, 'stoneDark'), 0);
  // A crimson altar cloth over the top and down the front, gold-hemmed.
  S.add({ mat: 'velvet', bb: [cx - 11, G - 20, -d - 2, cx + 11, G - 2, d + 3], f: (x, y, z) => {
    const onTop = Math.max(Math.abs(x - cx) - 10, Math.abs(y - (G - 19.8)) - 0.5, Math.abs(z) - d - 1.4);
    const front = Math.max(Math.abs(x - cx) - 10, (G - 19.6) - y, y - (G - 5 - Math.abs(Math.sin((x - cx) * 0.5)) * 1.6), Math.abs(z - d - 1.6) - 0.5);
    return Math.min(onTop, front) - 0.15; } }, 0.6);
  S.paint({ f: (x, y, z) => Math.max(Math.abs(x - cx) - 10.4, Math.abs(y - (G - 5.6 - Math.abs(Math.sin((x - cx) * 0.5)) * 1.6)) - 0.8, d - z), mat: 'gold' });
  S.paint({ f: (x, y, z) => Math.max(Math.abs(x - cx) - 1, Math.abs(y - (G - 12)) - 4, d - z), mat: 'gold' });
  S.paint({ f: (x, y, z) => Math.max(Math.abs(x - cx) - 3, Math.abs(y - (G - 13)) - 1, d - z), mat: 'gold' });
  // Carved panels either side of the cloth.
  for (const x of [cx - 15, cx + 15]) S.sub(box([x, G - 9, d + 0.6], [2.6, 4.5, 0.6], 0.5), 0.4);
  // Candles and a chalice on top.
  for (const x of [cx - 17, cx + 17]) { S.add(capsule([x, G - 19.5, -4], [x, G - 27, -4], 1.5, 1.4, 'wax'), 0.3); flameAt(S, P, x, G - 27.6, -4, 1.2, 0.3, 0); }
  S.add(capsule([cx, G - 20, -3], [cx, G - 24, -3], 0.8, 0.6, 'gold'), 0.3);
  S.add(ellipsoid([cx, G - 25.5, -3], [2.4, 1.8, 2.4], 'gold'), 0.4);
  S.add(bumpy(ellipsoid([cx - 9, G - 20.4, 3], [3.6, 0.8, 2.4], 'blood'), 0.3, 0.8), 0.3);
  const fr = R(S, 48, 44, M, view(G, d));
  put(fr, ...P(cx - 1, G - 26, -1), 'white');
  return fr;
}

// ---------------------------------------------------------- sarcophagus ---
function sarcophagus() {
  const S = new Scene(), G = 39, cx = 24, d = 9, P = proj(G, d);
  S.add(box([cx, G - 6, 0], [19, 6, d], 1, 'stone'), 0);
  S.add(box([cx, G - 0.8, 0], [20, 0.9, d + 0.8], 0.5, 'stoneDark'), 0);
  S.add(box([cx, G - 13.5, 0], [20.5, 1.8, d + 1.2], 1, 'stone'), 0.4);
  // Carved arches on the front.
  for (const x of [cx - 12, cx - 4, cx + 4, cx + 12]) { S.sub(box([x, G - 5, d + 0.7], [2.4, 3, 0.7], 0.3), 0.3); S.sub(sphere([x, G - 8, d + 0.6], 2.4), 0.3); }
  // The effigy lying on the lid: head on a cushion, robed body, hands on a sword.
  const ly = G - 16.2;
  S.add(box([cx - 13, ly + 0.8, 0], [3.4, 0.9, 4.6], 0.8, 'stoneDark'), 0.4);
  S.add(sphere([cx - 12.5, ly - 1.4, 0], 2.8, 'marble'), 0.6);
  S.add(ellipsoid([cx - 7.5, ly - 0.6, 0], [3, 1.8, 4.6], 'marble'), 1.2);
  S.add(folds(capsule([cx - 5, ly - 0.2, 0], [cx + 11, ly + 0.2, 0], 3.6, 2.6, 'marble'), { cx: cx + 3, n: 6, amp: 0.35, y0: ly - 3, y1: ly + 2 }), 1.2);
  for (const z of [-1.6, 1.6]) S.add(ellipsoid([cx + 13.4, ly - 0.6, z], [1.6, 1.8, 1.3], 'marble'), 0.6);
  S.add(box([cx + 1, ly - 3.2, 0], [7.5, 0.35, 0.45], 0.2, 'darkIron'), 0);
  S.add(box([cx - 6.2, ly - 3.2, 0], [0.5, 0.5, 2], 0.2, 'gold'), 0);
  S.add(ellipsoid([cx - 4.6, ly - 3, 0], [1.6, 0.9, 2.2], 'marble'), 0.5);
  const fr = R(S, 48, 40, M, view(G, d));
  for (const [x, z] of [[-16, 6], [15, -7], [-17, -6]]) if (has(fr, ...P(cx + x, G - 15.4, z))) put(fr, ...P(cx + x, G - 15.4, z), 'moss2');
  return fr;
}

// ---------------------------------------------------------------- coffin ---
function coffin(broken) {
  const S = new Scene(), G = 39, cx = 12, d = 3.4, a = 0.22, P = proj(G, d, a);
  const hexw = (y) => { const t = (y - (G - 35)) / 35; return t < 0.27 ? 5 + t / 0.27 * 4.5 : 9.5 - (t - 0.27) / 0.73 * 4; };
  S.add({ mat: 'plank', bb: [0, G - 36, -5, 24, G + 1, 5], f: (x, y, z) => Math.max(Math.abs(x - cx) - hexw(y), Math.abs(z) - d, (G - 35) - y, y - G) - 0.6 }, 0);
  S.add({ mat: 'woodDark', bb: [0, G - 36, d - 1, 24, G + 1, d + 2], f: (x, y, z) => Math.max(Math.abs(x - cx) - hexw(y) - 0.3, Math.abs(z - d - 0.3) - 0.6, (G - 35.4) - y, y - G - 0.4, -(Math.abs(x - cx) - hexw(y) + 1.4)) }, 0);
  for (const y of [G - 26, G - 14]) S.sub(box([cx, y, d + 0.6], [9, 0.3, 0.5], 0), 0);
  if (!broken) S.paint({ f: (x, y, z) => Math.min(Math.max(Math.abs(x - cx) - 0.9, Math.abs(y - (G - 20)) - 8), Math.max(Math.abs(x - cx) - 4.2, Math.abs(y - (G - 24)) - 0.9)) + (z < d - 0.5 ? 9 : 0), mat: 'gold' });
  else S.sub(bumpy(ellipsoid([cx + 2, G - 19, d + 1], [5, 8, 3], 'hole'), 1.2, 0.7), 0.3);
  for (const [x, y] of [[cx - 8.5, G - 27], [cx + 8.5, G - 27], [cx - 5, G - 2], [cx + 5, G - 2]]) S.add(box([x, y, d], [1, 1, 0.8], 0.3, 'darkIron'), 0);
  const fr = R(S, 24, 40, M, view(G, d, a));
  if (broken) for (const [x, y] of [[cx + 1, G - 21], [cx + 3, G - 17]]) put(fr, ...P(x, y, d + 1), 'bone2');
  return fr;
}

// ---------------------------------------------------------------- shrine ---
function shrine(kind) {
  const S = new Scene(), G = 52, cx = 18, d = 9, a = 0.45, P = proj(G, d, a);
  const rmp = { fervor: 'crimson', haste: 'flame', warding: 'holy', plenty: 'gold' }[kind];
  // Two round steps, a fluted stem and a bowl.
  S.add({ mat: 'stone', bb: [cx - 14, G - 4, -12, cx + 14, G, 12], f: (x, y, z) => Math.max(Math.hypot(x - cx, z * 1.15) - 12.5, (G - 3.4) - y, y - G) - 0.4 }, 0);
  S.add({ mat: 'stoneDark', bb: [cx - 12, G - 8, -10, cx + 12, G - 3, 10], f: (x, y, z) => Math.max(Math.hypot(x - cx, z * 1.15) - 10, (G - 7) - y, y - (G - 3)) - 0.4 }, 0.4);
  S.add({ mat: 'stone', bb: [cx - 8, G - 26, -8, cx + 8, G - 6, 8], f: (x, y, z) => { const t = (y - (G - 26)) / 20, an = Math.atan2(z, x - cx); return Math.max(Math.hypot(x - cx, z) - (4.2 + t * 2.2) - Math.abs(Math.sin(an * 4)) * 0.5, (G - 26) - y, y - (G - 7)) * 0.85; } }, 0.6);
  S.add({ mat: 'stone', bb: [cx - 10, G - 31, -10, cx + 10, G - 25, 10], f: (x, y, z) => Math.max(Math.hypot(x - cx, z) - (6 + (y - (G - 31)) * -0.6 + 3), (G - 30.5) - y, y - (G - 25.5)) - 0.3 }, 0.6);
  S.add(ellipsoid([cx, G - 30.6, 0], [7.5, 0.6, 7.5], 'hole'), 0);
  // The floating orb in a gold cradle.
  const orb = { ...M, orb: { ramp: rmp, spec: 0.9, bias: 0.15, min: 0 } };
  S.add(sphere([cx, G - 40, 0], 6.6, 'orb'), 0);
  S.add(torus([cx, G - 40, 0], 8.6, 0.9, 1.25, 'gold'), 0);
  for (const s of [-1, 1]) S.add(capsule([cx + s * 7.6, G - 37, 0], [cx + s * 4.5, G - 31, 0], 0.8, 0.8, 'gold'), 0.4);
  // Runes cut into the stem.
  for (const y of [G - 20, G - 14]) S.paint({ f: (x, yy, z) => Math.max(Math.abs(x - cx) - 1.6, Math.abs(yy - y) - 0.5, 4 - z), mat: 'carve' });
  const fr = R(S, 36, 56, orb, view(G, d, a));
  const [ox, oy] = P(cx, G - 40, 0);
  put(fr, ox - 3, oy - 3, 'white'); put(fr, ox - 2, oy - 3, 'white'); put(fr, ox - 3, oy - 2, 'white');
  return fr;
}

// ------------------------------------------------------- start statue ---
// A weeping saint on a stepped plinth, at the head of the Vestibule.
function weepingSaint() {
  const S = new Scene(), G = 70, cx = 18, d = 8, a = 0.32, P = proj(G, d, a);
  S.add(box([cx, G - 2, 0], [14, 2, d + 1], 0.7, 'stone'), 0);
  S.add(box([cx, G - 6, 0], [11.5, 2.2, d - 0.5], 0.7, 'stone'), 0.3);
  S.add(box([cx, G - 13, 0], [9, 5, d - 2], 0.8, 'stoneDark'), 0.3);
  S.paint({ f: (x, y, z) => Math.hypot(x - cx, y - (G - 13), z - (d - 2)) - 2, mat: 'gold' });
  const top = G - 18;
  S.add(folds(skirt(cx, top - 24, top, 4.4, 8, 0, 0.8, 'marble'), { cx, n: 8, amp: 0.55, y0: top - 22, y1: top }), 1.2);
  S.add(ellipsoid([cx, top - 25, 0], [6, 4.6, 4.2], 'marble'), 1.8);
  S.add(ellipsoid([cx + 0.5, top - 32, 1], [4.6, 5, 4.4], 'marble'), 1.6);
  S.add(capsule([cx - 1.5, top - 35, -1], [cx - 4, top - 39, -2], 2.6, 0.8, 'marble'), 1.4);
  S.add(capsule([cx - 4.5, top - 25, 2], [cx, top - 30, 5], 1.6, 1.4, 'marble'), 1);
  S.add(capsule([cx + 4.5, top - 25, 2], [cx + 1.5, top - 30, 5], 1.6, 1.4, 'marble'), 1);
  S.add(torus([cx - 1, top - 40, -1], 5, 0.8, 0.45, 'gold'), 0);
  const fr = R(S, 36, 76, M, view(G, d, a));
  // Blood tears.
  const [ex, ey] = P(cx + 2, top - 31, 5);
  for (let k = 0; k < 4; k++) put(fr, ex, ey + k, k < 2 ? 'blood1' : 'blood2');
  put(fr, ex - 2, ey, 'blood1'); put(fr, ex - 2, ey + 1, 'blood2');
  return fr;
}

// --------------------------------------------------------- iron maiden ---
function maiden() {
  const S = new Scene(), G = 47, cx = 13, d = 6, a = 0.2;
  S.add({ mat: 'darkIron', bb: [1, 1, -9, 25, G, 9], f: (x, y, z) => { const t = (y - 10) / 36; const r = y < 10 ? 0 : 6.6 + Math.sin(clamp(t, 0, 1) * 2.4) * 2.6; return Math.max(Math.hypot(x - cx, z * 1.25) - r, 10 - y, y - (G - 1)) * 0.85; } }, 0);
  S.add(ellipsoid([cx, 8.5, 0], [6, 6.6, 5], 'darkIron'), 2);
  S.add(ellipsoid([cx + 0.5, 9.5, 3.6], [3.4, 4.2, 2], 'iron'), 0.8);
  for (const y of [18, 30, 41]) S.add({ mat: 'gold', bb: [0, y - 1, -9, 26, y + 1, 9], f: (x, yy, z) => { const t = (yy - 10) / 36, r = 6.6 + Math.sin(clamp(t, 0, 1) * 2.4) * 2.6; return Math.max(Math.abs(Math.hypot(x - cx, z * 1.25) - r - 0.2) - 0.5, Math.abs(yy - y) - 0.8); } }, 0);
  S.paint({ f: (x, y, z) => Math.abs(x - cx - 0.3) - 0.45 + (y < 17 || z < 3 ? 9 : 0), mat: 'hole' });
  const fr = R(S, 26, 48, M, view(G, d, a));
  const P = proj(G, d, a);
  put(fr, ...P(cx - 0.8, 8.5, 5), 'ink0'); put(fr, ...P(cx + 1.8, 8.5, 5), 'ink0'); put(fr, ...P(cx + 0.5, 11.2, 5.5), 'ink1');
  for (const y of [32, 33, 35, 39]) put(fr, ...P(cx + 1, y, 8), y > 34 ? 'blood2' : 'blood1');
  return fr;
}

// --------------------------------------------------------------- cage ---
function cage() {
  const S = new Scene(), G = 45, cx = 12, d = 6, a = 0.3, P = proj(G, d, a);
  S.add({ mat: 'darkIron', bb: [cx - 11, G - 4, -8, cx + 11, G, 8], f: (x, y, z) => Math.max(Math.hypot(x - cx, z * 1.3) - 9.6, (G - 3) - y, y - G) - 0.3 }, 0);
  S.add(ellipsoid([cx, G - 36, 0], [9.4, 2.6, 7], 'darkIron'), 0);
  S.add(capsule([cx, G - 44, 0], [cx, G - 37.5, 0], 0.8, 0.8, 'darkIron'), 0);
  S.add(torus([cx, G - 44.5, 0], 1.6, 0.6, 0, 'iron'), 0);
  // The prisoner, long dead.
  S.add(bumpy(ellipsoid([cx - 0.5, G - 15, -1], [3.6, 9, 3], 'bone'), 0.3, 0.8), 0.6);
  S.add(sphere([cx, G - 27, 0], 3, 'bone'), 0.8);
  S.add(capsule([cx - 3, G - 20, 0], [cx - 5.5, G - 13, 2], 0.9, 0.7, 'bone'), 0.5);
  for (let k = 0; k < 9; k++) { const an = k / 9 * Math.PI * 2, x = cx + Math.cos(an) * 8.6, z = Math.sin(an) * 6.4; S.add(capsule([x, G - 36, z], [x, G - 3, z], 0.6, 0.6, 'darkIron'), 0); }
  S.add({ mat: 'gold', bb: [cx - 11, G - 22, -9, cx + 11, G - 20, 9], f: (x, y, z) => Math.max(Math.abs(Math.hypot(x - cx, z * 1.34) - 8.9) - 0.5, Math.abs(y - (G - 21)) - 0.6) }, 0);
  const fr = R(S, 24, 50, M, view(G, d, a));
  put(fr, ...P(cx - 1, G - 27, 3), 'ink0'); put(fr, ...P(cx + 1.2, G - 27, 3), 'ink0');
  return fr;
}

// ---------------------------------------------------------- floor bits ---
// Blood pooled on the floor, lit as a wet dome.
function splat(i) {
  const W = 34, H = 22, balls = [];
  const n = [5, 7, 9][i];
  for (let k = 0; k < n; k++) { const an = hash(i, k) * 6.3, dd = k === 0 ? 0 : 3 + hash(k, i, 2) * 9; balls.push([17 + Math.cos(an) * dd * 1.3, 11 + Math.sin(an) * dd * 0.6, k === 0 ? 5 : 1.6 + hash(k, 3, i) * 2.4]); }
  const f = blobs(W, H, balls, { ramp: 'blood', min: 3, max: 8, outline: null, bias: -0.35, k: 0.6 });
  put(f, 15, 9, 'blood0'); put(f, 16, 9, 'blood1');
  return f;
}
// The earth a buried thing claws out of.
function mound(i) {
  const W = 24, H = 15, balls = [[12, 10, [4, 6, 7][i]], [8, 11, [2.5, 4, 5][i]], [16, 11, [2.5, 4, 4.6][i]]];
  const f = blobs(W, H, balls, { ramp: 'dirt' in FINE ? 'dirt' : 'shroud', min: 1, max: 7, outline: 'ink', bias: 0.05, k: 1 });
  for (let k = 0; k < 3 + i * 2; k++) put(f, 5 + hash(k, i) * 14, 6 + hash(i, k) * 7, hash(k, 9) < 0.5 ? 'stone2' : 'bone3');
  if (i === 2) for (const [x, y] of [[11, 4], [12, 3], [13, 4]]) put(f, x, y, 'rot2');
  return f;
}
// A lone candle, four flicker frames.
function candle(i) {
  const S = new Scene();
  S.add(capsule([5, 18, 0], [5, 9, 0], 2, 1.8, 'wax'), 0.4);
  S.add(ellipsoid([6.2, 17.6, 1], [3, 1, 2], 'wax'), 0.6);
  S.add(ellipsoid([3.6, 12, 1.4], [0.8, 2, 0.8], 'wax'), 0.4);
  flame(S, 5, 8.6, 0, 1.5, [0, 0.6, 0.2, -0.5][i], [0, 1, 0, 2][i]);
  return R(S, 10, 19, M, {});
}
// Body bits thrown by a kill: skull, ribs, a forearm, a scrap of shroud.
function gib(i, warden) {
  const S = new Scene(), c = 6;
  const flesh = warden ? 'rot' : 'bone';
  if (i === 0) { S.add(bumpy(sphere([c, c, 0], 3.4, 'bone'), 0.15, 1), 0); S.add(ellipsoid([c + 1, c + 2.4, 1], [2, 1.2, 1.8], 'bone'), 0.6); }
  if (i === 1) for (let k = 0; k < 3; k++) S.add(torus([c, c - 2 + k * 2, 0], 3.4 - k * 0.5, 0.55, 1.35, flesh), 0.3);
  if (i === 2) { S.add(capsule([c - 4, c + 2, 0], [c + 3, c - 2, 0], 1.1, 1, flesh), 0.4); S.add(sphere([c + 3.6, c - 2.4, 0], 1.6, warden ? 'rot' : 'skin'), 0.6); S.add(sphere([c - 4.4, c + 2.2, 0], 1.5, 'blood'), 0.3); }
  if (i === 3) S.add(folds(ellipsoid([c, c, 0], [4.4, 2.6, 1.6], warden ? 'slate' : 'shroud'), { cx: c, n: 5, amp: 0.4, y0: c - 3, y1: c + 3 }), 0);
  const fr = R(S, 12, 12, M, {});
  if (i === 0) { put(fr, c - 1, c, 'ink0'); put(fr, c + 1.4, c, 'ink0'); }
  return fr;
}
// Cobweb for a room corner: threads radiating from the corner, sagging rings.
function web() {
  const f = { w: 18, h: 18, px: new Int16Array(18 * 18).fill(-1) };
  const rays = [0.08, 0.45, 0.85, 1.25, 1.5];
  for (const a of rays) for (let r = 0; r < 18; r += 0.5) put(f, Math.cos(a) * r, Math.sin(a) * r, r < 10 ? 'cloth2' : 'cloth3');
  for (const R0 of [5, 9, 13]) for (let k = 0; k < rays.length - 1; k++) {
    const a0 = rays[k], a1 = rays[k + 1];
    for (let t = 0; t <= 1; t += 0.04) { const a = a0 + (a1 - a0) * t, sag = Math.sin(t * Math.PI) * R0 * 0.12, r = R0 - sag; put(f, Math.cos(a) * r, Math.sin(a) * r, R0 < 10 ? 'cloth1' : 'cloth3'); }
  }
  put(f, 6, 4, 'ink1'); put(f, 6, 5, 'ink2');
  return f;
}

// ---------------------------------------------------------- HUD buttons ---
// Pale discs with a lit rim and a bold ink glyph, like Otherworld Legends.
// ------------------------------------------------------- window frames ---
// Gilt ornaments for every menu window (drawn by panelFrame in index.html):
// a corner bracket with a curl and a crimson gem (top-left; mirrored for the
// others), a crest for the bottom edge and a stud for the sides.
const FRAME_M = { ...M, fIron: { ramp: 'iron', bias: -0.34, spec: 0.45 }, fSilver: { ramp: 'iron', bias: 0.18, spec: 0.9 }, fBlood: { ramp: 'crimson', spec: 0.6 } };
// Styles: [metal, gem]. '' is the default gilt frame.
const FRAME_STYLES = { '': ['gold', 'crimson'], _iron: ['fIron', 'ember'], _silver: ['fSilver', 'holy'], _blood: ['fBlood', 'gold'] };
function frameCorner(metal = 'gold', gem = 'crimson') {
  const S = new Scene();
  S.add(capsule([5, 4, 1], [24, 4, 1], 1.7, 1.2, metal), 0);
  S.add(capsule([4, 5, 1], [4, 24, 1], 1.7, 1.2, metal), 0);
  S.add(sphere([24.5, 4, 1], 1.9, metal), 0.5); S.add(sphere([4, 24.5, 1], 1.9, metal), 0.5);
  S.add(torus([5.5, 5.5, 1.5], 3.8, 1.2, Math.PI / 2, metal), 0.4);
  S.add(sphere([5.5, 5.5, 2.4], 2.8, gem), 0.2);
  const f = R(S, 28, 28, FRAME_M, { contrast: 1.35 });
  put(f, 4, 4, 'white');
  return f;
}
function frameCrest(metal = 'gold', gem = 'crimson') {
  const S = new Scene();
  S.add(ellipsoid([17, 7, 0], [9, 4.6, 2.2], metal), 0);
  S.add(capsule([3, 7, 0], [31, 7, 0], 1.3, 0.8, metal), 0.8);
  S.add(sphere([3, 7, 0.5], 1.7, metal), 0.4); S.add(sphere([31, 7, 0.5], 1.7, metal), 0.4);
  S.add(sphere([17, 7, 2], 3, gem), 0.3);
  const f = R(S, 34, 14, FRAME_M, { contrast: 1.35 });
  put(f, 16, 5, 'white');
  return f;
}
function frameStud(metal = 'gold', gem = 'crimson') {
  const S = new Scene();
  S.add(torus([6, 6, 0.5], 3.4, 1.2, Math.PI / 2, metal), 0);
  S.add(sphere([6, 6, 1.2], 2.2, gem), 0.3);
  const f = R(S, 12, 12, FRAME_M, { contrast: 1.35 });
  put(f, 5, 5, 'white');
  return f;
}
const button = (size, glyph) => riteButton(size, glyph, 'hud');
// Round 84: a rite's icon as a small relief: a dark navy disc, the glyph raised from it in
// its set's colour (lit edge top-left, dark edge bottom-right) with a shadow under it.
// The game draws these as they are (RICH_BTN in index.html skips the HUD's recolour).
const RITE_INK = { font: ['holy2', 'holy3', 'holy4'], nails: ['crimson0', 'crimson1', 'crimson3'], stride: ['ember1', 'ember2', 'ember4'], confessor: ['violet0', 'violet1', 'violet3'], choir: ['gold0', 'gold1', 'gold3'],
  iron: ['iron0', 'iron1', 'iron3'], road: ['sand0', 'sand1', 'sand3'], alms: ['moss0', 'moss1', 'moss3'], gaol: ['blood1', 'blood2', 'blood4'], bell: ['sea0', 'sea1', 'sea3'],
  reliquary: ['violet0', 'violet1', 'violet3'], glass: ['holy1', 'holy2', 'holy4'], psalter: ['crimson0', 'crimson1', 'crimson3'], lantern: ['ember1', 'ember2', 'ember4'], thorn: ['rot0', 'rot1', 'rot3'],
  // Passive icons by their badge's ramp (round 85).
  crimson: ['crimson0', 'crimson1', 'crimson3'], holy: ['holy1', 'holy2', 'holy4'], gold: ['gold0', 'gold1', 'gold3'],
  // Round 115: the HUD's own buttons (dash, pause, bag, talk...): a cream glyph.
  hud: ['bone0', 'bone1', 'bone3'] };
// Round 193: every icon is a small carved thing: the glyph has a black outline, a bevel worked out from its distance to
// its own edge (lit from the top left), and wear; behind it a dark ground in its own colour, lit from the middle, inside
// a worn iron rim.
const FS = ['0', '0h', '1', '1h', '2', '2h', '3', '3h', '4'];
const fine = (ramp, t) => ramp + FS[Math.max(0, Math.min(8, Math.round(t)))];
const ih = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function riteButton(size, glyph, set, small = 0) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, r = size / 2 - (small ? 1.2 : 1.6), c = size / 2, tiny = size < 24, ramp = RITE_INK[set][1].replace(/\d.*$/, '');
  const cut = new Uint8Array(size * size), at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? cut[y * size + x] : 0), D = (x, y) => Math.hypot(x + 0.5 - c, y + 0.5 - c);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (glyph((x + 0.5 - c) / (r - small), (y + 0.5 - c) / (r - small)) && D(x, y) < r - 1.5) cut[y * size + x] = 1;
  const rim = tiny ? 1.4 : 2.6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy), l = (dx + dy) / (d + 0.01) / 1.42; if (d >= r + 1.4) continue;
    if (d >= r - 0.6) { put(f, x, y, 'outline'); continue; }
    if (d >= r - rim) { const a = Math.atan2(dy, dx) * 4 / Math.PI, n = Math.abs(a - Math.round(a)) < 0.12 && !tiny; put(f, x, y, n ? 'iron4' : fine('iron', 5.6 + l * 2 + (d > r - rim + 1.2 ? 0 : 1) + (ih(x, y) > 0.86 ? 1 : 0))); continue; }
    if (d >= r - rim - 1) { put(f, x, y, 'ink0'); continue; }
    // the ground: its own colour, almost dark, a little light behind the glyph; scratched
    const t = 6.6 + d / r * 2.4 + (ih(x >> 1, y, 3) - 0.5) * 0.9; put(f, x, y, t > 8.3 ? 'ink1' : t > 7.7 ? 'ink2' : fine(ramp, t));
  }
  const E = new Float32Array(size * size); // distance to the glyph's own edge
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (cut[y * size + x]) { let m = 5; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (!at(x + u, y + v)) m = Math.min(m, Math.hypot(u, v)); E[y * size + x] = m; }
  const e = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? E[y * size + x] : 0);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!at(x, y) && D(x, y) < r - rim) {
    let n = 0; for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) n |= at(x + u, y + v); if (n || at(x - 1, y - 1) || (!tiny && at(x - 2, y - 2))) put(f, x, y, 'outline');
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (cut[y * size + x]) {
    const gx = e(x + 1, y) - e(x - 1, y), gy = e(x, y + 1) - e(x, y - 1), L = (gx + gy) / (Math.hypot(gx, gy) + 0.6);
    let t = 3.1 - L * 2.5 + (y / size - 0.5) * 2 + (Math.abs(gx) + Math.abs(gy) < 0.4 ? 0.5 : 0); if (!tiny && ih(x, y, 7) > 0.9) t += 1.2;
    put(f, x, y, fine(ramp, Math.min(ramp === 'holy' ? t * 0.8 + 2.3 : t, 6.6)));
  }
  return f;
}
// Round 115: a gold bezel laid over every HUD button (the game draws `bezel<size>` on top of a rite icon; HUD buttons of
// their own are built with it, `hudButton`). Round 193: old gold, notched, with four claws.
function bezel(size) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, r = size / 2 - 0.6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d > r + 0.1) continue; const a = Math.atan2(dy, dx) * 2 / Math.PI, q = Math.abs(a - Math.round(a)), claw = q < 0.075 && d > r - 6.4, notch = Math.abs(a * 4 - Math.round(a * 4)) < 0.1;
    if (!(d > r - 4.4 || claw)) continue; const l = (dx + dy) / d / 1.42;
    if (d > r - 1 || (d <= r - 3.4 && !claw) || (claw && d <= r - 5.6)) { put(f, x, y, 'outline'); continue; }
    put(f, x, y, notch && !claw ? 'gold4' : fine('gold', 4.4 + l * 2.2 + (d < r - 2.2 ? 1.4 : -0.6) + (ih(x, y, 2) > 0.88 ? 1.2 : 0)));
  }
  return f;
}
function hudButton(size, glyph) {
  const f = riteButton(size, glyph, 'hud', size * 0.06), b = bezel(size);
  for (let i = 0; i < f.px.length; i++) if (b.px[i] >= 0) f.px[i] = b.px[i];
  return f;
}
const seg = (u, v, ax, ay, bx, by, w) => { const dx = bx - ax, dy = by - ay, t = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(u - ax - dx * t, v - ay - dy * t) < w; };
// Round 120: a knife from its pommel (a) to its point (b): grip, guard and a blade that tapers.
const knife = (u, v, ax, ay, bx, by, w) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), t = ((u - ax) * dx + (v - ay) * dy) / (L * L), d = Math.abs((u - ax) * dy - (v - ay) * dx) / L; if (t < 0 || t > 1) return false; if (t < 0.26) return d < w * 0.7; if (t < 0.32) return d < w * 2.4; return d < w * 1.35 * (1 - (t - 0.32) / 0.68) + 0.02; };
// A drop, its point up.
const vdrop = (u, v, x, y, r) => Math.hypot(u - x, v - y) < r || (v < y && v > y - r * 1.9 && Math.abs(u - x) < r * (v - (y - r * 1.9)) / (r * 1.9));
const TILE_G = {
  bag: (u, v) => (Math.hypot(u / 1.1, v - 0.18) < 0.46 && v > -0.14) || (Math.abs(u) < 0.24 && v > -0.5 && v < -0.1) || (Math.abs(v + 0.26) < 0.08 && Math.abs(u) < 0.4),
  map: (u, v) => Math.abs(u) < 0.52 && Math.abs(v + u * 0.12 * Math.sign(Math.abs(u) - 0.18)) < 0.46 && !(Math.abs(Math.abs(u) - 0.18) < 0.05) && !seg(u, v, -0.38, 0.2, -0.28, 0, 0.05) && !seg(u, v, -0.05, -0.1, 0.06, 0.1, 0.05) && !(Math.hypot(u - 0.36, v + 0.12) < 0.1),
  wounds: (u, v) => vdrop(u, v, 0, 0.2, 0.36),
  story: (u, v) => (Math.abs(u) < 0.36 && Math.abs(v) < 0.44 && ![-0.2, 0, 0.2].some((k) => Math.abs(v - k) < 0.045 && Math.abs(u) < 0.22)) || (Math.abs(Math.abs(v) - 0.5) < 0.1 && Math.abs(u) < 0.5),
  codex: (u, v) => Math.abs(u) < 0.42 && Math.abs(v) < 0.54 && !(Math.abs(u + 0.24) < 0.04) && !((Math.abs(u - 0.08) < 0.05 && v > -0.3 && v < 0.26) || (Math.abs(v + 0.12) < 0.05 && Math.abs(u - 0.08) < 0.17)),
  shop: (u, v) => { const d = Math.hypot(u, v); return d < 0.54 && !(d < 0.4 && d > 0.33) && !(Math.abs(u) < 0.05 && Math.abs(v) < 0.24) && !(Math.abs(v + 0.05) < 0.05 && Math.abs(u) < 0.14); },
  news: (u, v) => (Math.hypot(u, v + 0.1) < 0.36 && v < -0.05) || (v >= -0.05 && v < 0.24 && Math.abs(u) < 0.34 + (v + 0.05) * 0.5) || (Math.abs(v - 0.3) < 0.08 && Math.abs(u) < 0.54) || Math.hypot(u, v - 0.46) < 0.12 || Math.hypot(u, v + 0.5) < 0.1,
  settings: (u, v) => { const d = Math.hypot(u, v), a = Math.atan2(v, u) * 4 / Math.PI; return d > 0.18 && (d < 0.4 || (d < 0.58 && Math.abs(a - Math.round(a)) < 0.27)); },
  auto: (u, v) => { const d = Math.hypot(u, v), a = Math.atan2(v, u); return (d > 0.36 && d < 0.52 && !(a > -0.5 && a < 0.1) && !(a > 2.64 || a < -3.04)) || (Math.abs(u - 0.45) < 0.2 && v > -0.12 - Math.abs(u - 0.45) * 0 && v < 0.14 - Math.abs(u - 0.45)) || (Math.abs(u + 0.45) < 0.2 && v < 0.12 && v > -0.14 + Math.abs(u + 0.45)) || Math.hypot(u, v) < 0.13; },
  dev: (u, v) => [[-0.34, 0.2], [0, -0.26], [0.34, 0.06]].some(([y, x]) => (Math.abs(v - y) < 0.05 && Math.abs(u) < 0.52) || (Math.abs(v - y) < 0.13 && Math.abs(u - x) < 0.1)),
  layout: (u, v) => Math.abs(Math.abs(u) - 0.27) < 0.19 && Math.abs(Math.abs(v) - 0.27) < 0.19,
  sound: (u, v) => (u > -0.58 && u < -0.3 && Math.abs(v) < 0.17) || (u >= -0.34 && u < 0.02 && Math.abs(v) < 0.2 + (u + 0.34) * 0.8) || (u > 0.1 && [0.34, 0.6].some((R) => Math.abs(Math.hypot(u + 0.06, v) - R) < 0.06 && Math.abs(v) < R * 0.72)),
  muted: (u, v) => (u > -0.58 && u < -0.3 && Math.abs(v) < 0.17) || (u >= -0.34 && u < 0.02 && Math.abs(v) < 0.2 + (u + 0.34) * 0.8) || seg(u, v, 0.16, -0.2, 0.54, 0.2, 0.07) || seg(u, v, 0.16, 0.2, 0.54, -0.2, 0.07),
  resume: (u, v) => u > -0.34 && Math.abs(v) < (0.5 - u) * 0.62,
};
const GLYPH = {
  dash: (u, v) => [-0.42, -0.02, 0.38].some((o) => seg(u, v, o - 0.2, -0.36, o + 0.12, 0, 0.12) || seg(u, v, o + 0.12, 0, o - 0.2, 0.36, 0.12)),
  flask: (u, v) => Math.hypot(u, v - 0.18) < 0.42 || (Math.abs(u) < 0.14 && v > -0.48 && v < 0) || (Math.abs(u) < 0.22 && v > -0.6 && v < -0.46),
  chain: (u, v) => [[-0.38, 0.32], [0, 0], [0.38, -0.32]].some(([x, y]) => { const d = Math.hypot(u - x, v - y); return d < 0.24 && d > 0.1; }) || seg(u, v, -0.38, 0.32, 0.38, -0.32, 0.07),
  penance: (u, v) => Math.hypot(u, v) < 0.24 || [0, 1, 2, 3, 4, 5, 6, 7].some((k) => { const a = k * Math.PI / 4; return seg(u, v, Math.cos(a) * 0.36, Math.sin(a) * 0.36, Math.cos(a) * 0.6, Math.sin(a) * 0.6, k % 2 ? 0.06 : 0.1); }),
  pause: (u, v) => (Math.abs(Math.abs(u) - 0.22) < 0.1) && Math.abs(v) < 0.4,
  talk: (u, v) => (Math.hypot(u / 1.25, v + 0.06) < 0.5 && !([-0.26, 0, 0.26].some((x) => Math.hypot(u - x, v + 0.06) < 0.09))) || seg(u, v, -0.3, 0.3, -0.48, 0.6, 0.09),
  // Use: an open archway with a lit doorway (the town's LOOK button).
  use: (u, v) => { const outer = (Math.abs(u) < 0.44 && v > -0.18 && v < 0.5) || (v <= -0.18 && Math.hypot(u, v + 0.18) < 0.44), inner = (Math.abs(u) < 0.24 && v > -0.18 && v < 0.5) || (v <= -0.18 && Math.hypot(u, v + 0.18) < 0.24); return (outer && !inner) || (Math.abs(v - 0.56) < 0.07 && Math.abs(u) < 0.58) || Math.hypot(u - 0.13, v - 0.16) < 0.05; },
  descend: (u, v) => (Math.abs(u) < 0.1 && v > -0.55 && v < 0.15) || (v > -0.05 && v < 0.35 && Math.abs(u) < (0.35 - v) * 1.1) || (Math.abs(v - 0.52) < 0.07 && Math.abs(u) < 0.48),
  bag: (u, v) => (Math.hypot(u / 1.05, v - 0.16) < 0.46 && v > -0.18) || (Math.abs(u) < 0.2 && v > -0.42 && v < -0.1) || (Math.abs(v + 0.34) < 0.07 && Math.abs(u) < 0.34),
  close: (u, v) => seg(u, v, -0.38, -0.38, 0.38, 0.38, 0.13) || seg(u, v, -0.38, 0.38, 0.38, -0.38, 0.13),
  knob: (u, v) => (Math.abs(u) < 0.13 && Math.abs(v) < 0.5) || (Math.abs(v) < 0.13 && Math.abs(u) < 0.5),
  // Rite icons (index.html RITES).
  wave: (u, v) => [0.3, 0.62].some((R) => Math.abs(Math.hypot(u + 0.55, v) - R) < 0.09 && u > -0.5) || (Math.abs(Math.hypot(u + 0.55, v) - 0.95) < 0.09 && Math.abs(v) < 0.6),
  storm: (u, v) => [-0.7, -0.35, 0, 0.35, 0.7].some((k) => seg(u, v, -0.45, 0.45, -0.45 + Math.cos(k - 0.8) * 0.95, 0.45 + Math.sin(k - 0.8) * 0.95, 0.07)) || Math.hypot(u + 0.45, v - 0.45) < 0.15,
  step: (u, v) => { const t = (v + 0.55) / 0.85; return (t > 0 && t < 1 && Math.abs(u - 0.15) < Math.sin(t * Math.PI * 0.9) * 0.3 * t + 0.02) || seg(u, v, -0.6, 0.45, 0.1, 0.45, 0.08) || seg(u, v, -0.6, 0.2, -0.1, 0.2, 0.06); },
  shackle: (u, v) => Math.abs(Math.hypot(u, v) - 0.42) < 0.08 || [0, 1, 2, 3].some((k) => { const a = k * Math.PI / 2 + 0.78, d = Math.hypot(u - Math.cos(a) * 0.62, v - Math.sin(a) * 0.62); return d < 0.16 && d > 0.06; }),
  censer: (u, v) => Math.hypot(u, v) < 0.2 || [0, 1, 2, 3, 4, 5].some((k) => { const a = k * Math.PI / 3 + 0.5, x = Math.cos(a) * 0.5, y = Math.sin(a) * 0.5; return Math.hypot(u - x, v - y) < 0.13; }),
  ward: (u, v) => (Math.abs(u) < 0.42 && v > -0.5 && v < 0.05) || (v >= 0.05 && v < 0.6 && Math.abs(u) < (0.6 - v) * 0.8) ? !(Math.abs(u) < 0.07 && v > -0.35 && v < 0.35) && !(Math.abs(v + 0.1) < 0.07 && Math.abs(u) < 0.25) : false,
  pillars: (u, v) => [[-0.42, -0.15], [0, -0.55], [0.42, -0.3]].some(([x, t]) => Math.abs(u - x) < 0.11 && v > t && v < 0.5) || (Math.abs(v - 0.55) < 0.07 && Math.abs(u) < 0.6),
  font: (u, v) => (v < 0.02 && v > -0.45 && Math.hypot(u / 1.25, v + 0.45) < 0.62 && Math.hypot(u / 1.25, v + 0.6) > 0.36) || (Math.abs(u) < 0.09 && v >= 0 && v < 0.4) || (Math.abs(v - 0.45) < 0.08 && Math.abs(u) < 0.34),
  volley: (u, v) => [-0.32, 0, 0.32].some((o) => seg(u, v, -0.45 + o, 0.45 + o, 0.35 + o, -0.35 + o, 0.07) || (Math.hypot(u - (0.35 + o), v - (-0.35 + o)) < 0.13)),
  // The round 26 rites: one per set in every slot.
  brand: (u, v) => Math.abs(Math.hypot(u, v) - 0.52) < 0.09 || (Math.abs(u) < 0.09 && Math.abs(v) < 0.38) || (Math.abs(v) < 0.09 && Math.abs(u) < 0.38),
  hymn: (u, v) => Math.hypot((u + 0.22) / 1.25, v - 0.38) < 0.2 || (Math.abs(u - 0.02) < 0.07 && v > -0.55 && v < 0.38) || seg(u, v, 0.02, -0.55, 0.42, -0.25, 0.08) || seg(u, v, 0.42, -0.25, 0.4, -0.02, 0.07),
  nailring: (u, v) => Math.abs(Math.hypot(u, v) - 0.2) < 0.07 || [0, 1, 2, 3, 4, 5, 6, 7].some((k) => { const a = k * Math.PI / 4; return seg(u, v, Math.cos(a) * 0.32, Math.sin(a) * 0.32, Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.07); }),
  asperse: (u, v) => [[-0.36, 0.34], [0.36, 0.34], [0, -0.2]].some(([x, y]) => Math.hypot(u - x, v - y) < 0.18 || (v < y && v > y - 0.34 && Math.abs(u - x) < (v - (y - 0.34)) * 0.5)),
  pilgrim: (u, v) => (Math.abs(u) < 0.1 && v > 0 && v < 0.62) || (Math.abs(v - 0.62) < 0.08 && Math.abs(u) < 0.28) || Math.hypot(u, v + 0.18) < 0.24 || (v < -0.18 && v > -0.66 && Math.abs(u - Math.sin((v + 0.66) * 4) * 0.05) < (v + 0.66) * 0.5),
  greatpen: (u, v) => seg(u, v, -0.45, -0.45, 0.45, 0.45, 0.07) || seg(u, v, -0.45, 0.45, 0.45, -0.45, 0.07) || [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].some(([x, y]) => { const d = Math.hypot(u - x, v - y); return d < 0.17 && d > 0.07; }),
  // The Vesper's rites (round 50; redrawn as an assassin's in round 120): knives, venom, hooks, whirls.
  smite: (u, v) => knife(u, v, -0.6, 0.6, 0.5, -0.5, 0.085) || vdrop(u, v, 0.42, 0.22, 0.15),
  undertow: (u, v) => { const y = Math.sin(u * 4.2) * 0.26; return (Math.abs(v - y) < 0.09 && u > -0.55 && u < 0.38) || Math.hypot(u - 0.42, v - Math.sin(0.42 * 4.2) * 0.26) < 0.15; },
  nailburst: (u, v) => [-0.6, 0, 0.6].some((a) => knife(u, v, Math.sin(a) * 0.22, 0.62 - Math.cos(a) * 0.12, Math.sin(a) * 0.82, 0.62 - Math.cos(a) * 1.15, 0.075)),
  charge: (u, v) => knife(u, v, -0.25, 0.05, 0.62, 0.05, 0.11) || [-0.2, 0.05, 0.3].some((y) => Math.abs(v - y) < 0.045 && u > -0.65 - Math.abs(y) * 0.3 && u < -0.32),
  shackleblow: (u, v) => knife(u, v, -0.5, 0.5, 0.36, -0.36, 0.1) || (Math.abs(Math.hypot(u + 0.12, v + 0.22) - 0.2) < 0.06 && u < 0.02),
  cinderslam: (u, v) => (Math.abs(Math.hypot(u, (v - 0.22) * 1.6) - 0.42) < 0.07) || [-0.3, 0, 0.3].some((x) => { const t = (0.12 - v) / 0.55; return t > 0 && t < 1 && Math.abs(u - x - Math.sin(t * 5) * 0.05) < 0.11 * (1 - t); }),
  hook: (u, v) => (Math.abs(u - 0.12) < 0.08 && v > -0.6 && v < 0.2) || (Math.abs(Math.hypot(u + 0.1, v - 0.2) - 0.24) < 0.08 && v > 0.15) || seg(u, v, -0.34, 0.2, -0.42, 0.02, 0.07) || Math.hypot(u - 0.12, v + 0.6) < 0.1,
  chainsweep: (u, v) => { const r = Math.hypot(u, v), a = Math.atan2(v, u); return (Math.abs(r - 0.45) < 0.05) || (Math.abs(r - 0.45) < 0.14 && Math.abs(Math.sin(a * 6)) < 0.25); },
  toll: (u, v) => knife(u, v, -0.42, 0.52, 0.3, -0.38, 0.09) || knife(u, v, 0.42, 0.52, -0.3, -0.38, 0.09) || [0.5, 0.66].some((R) => Math.abs(Math.hypot(u, v + 0.15) - R) < 0.04 && v < -0.3),
  vow: (u, v) => Math.hypot(u, v + 0.3) < 0.22 || (v > -0.22 && v < 0.62 && Math.abs(u) < 0.14 + (v + 0.22) * 0.5 && !(Math.hypot(u, v + 0.3) < 0.3 && v < -0.05)),
  shards: (u, v) => [-0.36, 0, 0.36].some((x) => knife(u, v, x, 0.6, x, -0.55, 0.085)) || (Math.abs(v - 0.3) < 0.06 && Math.abs(u) < 0.58),
  wellspring: (u, v) => Math.hypot(u, v - 0.22) < 0.34 || (Math.abs(u) < 0.12 && v > -0.42 && v < 0) || (Math.abs(v + 0.48) < 0.08 && Math.abs(u) < 0.2),
  tolling: (u, v) => [0, 1, 2].some((k) => { const a = Math.atan2(v, u) - k * 2.094, r = Math.hypot(u, v), w = ((a % 2.094) + 2.094) % 2.094; return r > 0.12 && r < 0.62 && Math.abs(r - (0.12 + w * 0.24)) < 0.08; }),
  hammer: (u, v) => knife(u, v, 0, -0.62, 0, 0.6, 0.12) || [-0.4, 0.4].some((x) => Math.abs(u - x) < 0.045 && v > -0.6 && v < -0.05),
  deluge: (u, v) => vdrop(u, v, 0, -0.1, 0.3) || [0.42].some((y) => Math.abs(v - y - Math.sin(u * 7) * 0.06) < 0.06 && Math.abs(u) < 0.62),
  hundredblows: (u, v) => [-0.36, -0.12, 0.12, 0.36].some((o) => seg(u, v, -0.4 + o, 0.45, 0.22 + o, -0.45, 0.055)),
  pyre: (u, v) => knife(u, v, -0.5, 0.55, 0.15, -0.2, 0.09) || [0.15, 0.42].some((x) => { const t = (0.55 - v) / 0.95; return t > 0 && t < 1 && Math.abs(u - x - Math.sin(t * 5) * 0.06) < 0.13 * (1 - t); }),
  verdict: (u, v) => (Math.abs(Math.abs(v) - 0.55) < 0.06 && Math.abs(u) < 0.42) || (Math.abs(v) < 0.5 && Math.abs(Math.abs(u) - (0.06 + Math.abs(v) * 0.62)) < 0.065) || (v > 0.18 && v < 0.5 && Math.abs(u) < (v - 0.12) * 0.6),
};
// Map badges for the town map: a small coloured disc, lit from the top-left,
// with a pale glyph and a heavy outline. Order matches MAP_BADGES in index.html.
export const MAP_BADGES = [
  ['gate', 'stone'], ['market', 'gold'], ['plush', 'crimson'], ['tavern', 'wood'], ['forge', 'ember'], ['acre', 'moss'], ['descend', 'violet'],
  ['rift', 'blood'], ['lock', 'iron'], ['npc', 'teal'], ['board', 'sand'], ['relic', 'slate'], ['pool', 'violet'], ['saint', 'crimson'], ['ench', 'violet'],
];
// The Anchoress's rites (round 71): every glyph is built from shards (diamonds).
const dia = (u, v, x, y, w, h) => Math.abs(u - x) / w + Math.abs(v - y) / h < 1;
Object.assign(GLYPH, {
  svolley: (u, v) => [[-0.4, 0.12, -0.5], [0, -0.12, 0], [0.4, 0.12, 0.5]].some(([x, y]) => dia(u, v, x, y, 0.16, 0.42)),
  consecrate: (u, v) => dia(u, v, 0, -0.18, 0.2, 0.42) || (Math.abs(u) < 0.5 && Math.abs(v - 0.42) < 0.07),
  shrapnel: (u, v) => dia(u, v, 0, 0, 0.18, 0.3) || [0, 1, 2, 3, 4, 5].some((k) => { const a = k * Math.PI / 3; return seg(u, v, Math.cos(a) * 0.36, Math.sin(a) * 0.36, Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.07); }),
  flight: (u, v) => dia(u, v, 0.26, 0, 0.18, 0.36) || [-0.5, -0.24].some((o) => seg(u, v, o - 0.12, -0.3, o + 0.1, 0, 0.08) || seg(u, v, o + 0.1, 0, o - 0.12, 0.3, 0.08)),
  snova: (u, v) => [0, 1, 2, 3, 4, 5].some((k) => { const a = k * Math.PI / 3; return dia(u, v, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.11, 0.18); }) || Math.hypot(u, v) < 0.12,
  emberrelic: (u, v) => dia(u, v, 0, 0.18, 0.2, 0.36) || (v < -0.2 && v > -0.62 && Math.abs(u) < (v + 0.62) * 0.4),
  sward: (u, v) => (Math.abs(Math.hypot(u, v * 0.9) - 0.48) < 0.08 && v < 0.3) || (v >= 0.3 && Math.abs(u) < (0.65 - v) * 1.2 && Math.abs(u) > (0.65 - v) * 1.2 - 0.12) || dia(u, v, 0, 0, 0.14, 0.26),
  votive: (u, v) => dia(u, v, -0.18, 0.06, 0.15, 0.36) || dia(u, v, 0.22, 0.12, 0.13, 0.3) || (Math.abs(u - 0.42) < 0.06 && Math.abs(v + 0.36) < 0.18) || (Math.abs(v + 0.36) < 0.06 && Math.abs(u - 0.42) < 0.18),
  shardchain: (u, v) => dia(u, v, -0.38, 0.28, 0.14, 0.24) || dia(u, v, 0.38, -0.28, 0.14, 0.24) || [[-0.12, 0.08], [0.12, -0.08]].some(([x, y]) => { const d = Math.hypot(u - x, v - y); return d < 0.16 && d > 0.07; }),
  splinter: (u, v) => [-0.34, 0, 0.34].some((x) => dia(u, v, x, -0.08, 0.13, x ? 0.34 : 0.46)) || (Math.abs(v - 0.42) < 0.07 && Math.abs(u) < 0.5),
  mending: (u, v) => (Math.abs(u) < 0.09 && Math.abs(v + 0.06) < 0.5) || (Math.abs(v + 0.18) < 0.09 && Math.abs(u) < 0.34) || dia(u, v, 0.36, 0.34, 0.12, 0.2),
  shardknell: (u, v) => ((v > -0.38 && v < 0.24 && Math.abs(u) < 0.12 + (v + 0.38) * 0.4) && !(v > 0.1 && Math.abs(u) < 0.07)) || dia(u, v, 0, 0.44, 0.1, 0.14),
  shattered: (u, v) => (dia(u, v, 0, 0, 0.36, 0.6) && !seg(u, v, -0.2, -0.3, 0.2, 0.3, 0.07)) || [[-0.5, -0.4], [0.5, 0.4], [0.48, -0.44]].some(([x, y]) => dia(u, v, x, y, 0.08, 0.13)),
  cathedral: (u, v) => ((Math.abs(Math.abs(u) - 0.42) < 0.08 && v > -0.12 && v < 0.52) || (v <= -0.12 && Math.abs(Math.hypot(u, v + 0.12) - 0.42) < 0.08)) || dia(u, v, 0, 0.18, 0.13, 0.26),
  hundredshards: (u, v) => [[-0.36, -0.3], [0.36, -0.3], [0, 0], [-0.36, 0.3], [0.36, 0.3]].some(([x, y]) => dia(u, v, x, y, 0.12, 0.2)),
  relicpyre: (u, v) => (v > -0.62 && v < 0.2 && Math.abs(u) < (v + 0.62) * 0.42 && !(Math.hypot(u, v) < 0.14)) || dia(u, v, 0, 0.42, 0.18, 0.14),
  reliquaryfont: (u, v) => (Math.abs(Math.hypot(u, (v - 0.32) * 2.6) - 0.5) < 0.08) || dia(u, v, 0, -0.18, 0.17, 0.36),
  relicjudge: (u, v) => (Math.abs(u) < 0.12 && v > -0.62 && v < 0.4) || (Math.abs(v - 0.46) < 0.07 && Math.abs(u) < 0.42) || dia(u, v, 0, -0.18, 0.24, 0.3),
});
const BADGE_GLYPH = {
  gate: (u, v) => Math.abs(u) < 0.55 && v > -0.45 && v < 0.55 && !(Math.abs(u) < 0.28 && (v > 0 || Math.hypot(u, v) < 0.28)),
  market: (u, v) => Math.hypot(u, v) < 0.54 && !(Math.abs(u) < 0.13 && Math.abs(v) < 0.13),
  plush: (u, v) => Math.hypot(u + 0.22, v + 0.12) < 0.27 || Math.hypot(u - 0.22, v + 0.12) < 0.27 || (v > -0.12 && v < 0.55 && Math.abs(u) < (0.55 - v) * 0.95),
  tavern: (u, v) => (Math.abs(u + 0.1) < 0.34 && v > -0.4 && v < 0.5) || (Math.hypot(u - 0.36, v - 0.05) < 0.24 && Math.hypot(u - 0.36, v - 0.05) > 0.1),
  forge: (u, v) => (Math.abs(v + 0.05) < 0.14 && Math.abs(u) < 0.55) || (Math.abs(u + 0.15) < 0.24 && v > -0.05 && v < 0.35) || (Math.abs(v - 0.45) < 0.1 && Math.abs(u + 0.15) < 0.4) || (Math.abs(v + 0.24) < 0.08 && u > 0.1 && u < 0.6),
  acre: (u, v) => (Math.abs(u) < 0.36 && v > -0.2 && v < 0.5) || (Math.hypot(u, v + 0.2) < 0.36 && v < -0.2) || (Math.abs(v - 0.52) < 0.07 && Math.abs(u) < 0.55),
  descend: (u, v) => (Math.abs(u) < 0.12 && v > -0.55 && v < 0.1) || (v > -0.08 && v < 0.5 && Math.abs(u) < (0.5 - v) * 1.05),
  rift: (u, v) => { const d = Math.hypot(u * 0.85, v); return (d < 0.56 && d > 0.38) || d < 0.14 || (d < 0.42 && d > 0.3 && Math.atan2(v, u) > 0.4 && Math.atan2(v, u) < 2.4); },
  lock: (u, v) => (Math.abs(u) < 0.46 && v > -0.08 && v < 0.56 && !(Math.abs(u) < 0.09 && v > 0.1 && v < 0.36)) || (v < -0.02 && Math.hypot(u, v + 0.08) < 0.42 && Math.hypot(u, v + 0.08) > 0.2),
  npc: (u, v) => (Math.hypot(u / 1.2, v + 0.08) < 0.48 && ![-0.24, 0, 0.24].some((x) => Math.hypot(u - x, v + 0.08) < 0.08)) || seg(u, v, -0.25, 0.3, -0.42, 0.58, 0.09),
  board: (u, v) => (Math.abs(u) < 0.42 && Math.abs(v) < 0.52) && !([-0.18, 0.18].some((y) => Math.abs(v - y) < 0.06 && Math.abs(u) < 0.24)),
  relic: (u, v) => (Math.abs(u) < 0.11 && Math.abs(v) < 0.56) || (Math.abs(v + 0.16) < 0.11 && Math.abs(u) < 0.42),
  pool: (u, v) => { const d = Math.hypot(u, v * 1.8); return (d < 0.55 && d > 0.36) || (Math.abs(v + 0.02) < 0.05 && Math.abs(u) < 0.2); },
  // The Enchanter: a four-point star with a small ring round its heart.
  ench: (u, v) => Math.sqrt(Math.abs(u)) + Math.sqrt(Math.abs(v)) < 0.86 && !(Math.hypot(u, v) < 0.2 && Math.hypot(u, v) > 0.1),
  saint: (u, v) => (Math.abs(Math.hypot(u / 1.6, v + 0.5) - 0.2) < 0.08) || Math.hypot(u, v + 0.12) < 0.2 || (v > 0.08 && v < 0.58 && Math.abs(u) < 0.1 + (v - 0.08) * 0.75),
};
// Vestment set badges (docs/SETS.md).
Object.assign(BADGE_GLYPH, {
  nails: (u, v) => [-0.32, 0, 0.32].some((x) => (Math.abs(u - x) < 0.08 && v > -0.38 && v < 0.5 - Math.abs(u - x) * 0) || (Math.abs(u - x) < 0.17 && Math.abs(v + 0.42) < 0.08)),
  stride: (u, v) => (v > 0 && Math.hypot(u, v - 0.18) < 0.36) || (v <= 0 && v > -0.62 && Math.abs(u - Math.sin((v + 0.62) * 5) * 0.08) < (v + 0.62) * 0.58),
  font: (u, v) => (v < 0.02 && v > -0.5 && Math.hypot(u / 1.3, v + 0.5) < 0.6 && Math.hypot(u / 1.3, v + 0.5) > 0.0 && v > -0.5 + 0.0 && Math.hypot(u / 1.3, v + 0.62) > 0.32 ? true : false) || (Math.abs(u) < 0.09 && v >= 0 && v < 0.4) || (Math.abs(v - 0.46) < 0.09 && Math.abs(u) < 0.34),
  confessor: (u, v) => [[-0.34, 0.3], [0, 0], [0.34, -0.3]].some(([x, y]) => { const d = Math.hypot(u - x, (v - y) * 1.2); return d < 0.26 && d > 0.11; }),
  choir: (u, v) => [-0.36, 0, 0.36].some((x) => (Math.abs(u - x) < 0.11 && v > 0 && v < 0.55) || Math.hypot((u - x) / 0.14, (v + 0.3) / 0.22) < 1),
  reliquary: (u, v) => dia(u, v, 0, 0.04, 0.26, 0.5) && !dia(u, v, 0, 0.04, 0.1, 0.24) || Math.hypot(u, v + 0.04) < 0.07,
});
// Passive icons (index.html PASSIVES, same order): a disc in the passive's
// colour (offence crimson, defence holy, utility gold) with a pale glyph.
const ring2 = (u, v, R, w) => Math.abs(Math.hypot(u, v) - R) < w;
const drop = (u, v, x, y, r) => Math.hypot(u - x, v - y) < r || (v < y && v > y - r * 2 && Math.abs(u - x) < (v - (y - r * 2)) * 0.55);
export const PASS_ICONS = [
  ['answer', 'crimson', (u, v) => seg(u, v, -0.5, 0.5, 0.3, -0.3, 0.1) || (v < -0.05 && u > 0.05 && u + v > -0.75 && v - u < 0.2 && u - v < 0.95 && Math.hypot(u - 0.4, v + 0.4) < 0.35)],
  ['firstblood', 'crimson', (u, v) => drop(u, v, 0, 0.2, 0.36)],
  ['close', 'crimson', (u, v) => ring2(u, v, 0.48, 0.09) || Math.hypot(u, v) < 0.16],
  ['kindling', 'crimson', (u, v) => drop(u, v, 0, 0.25, 0.32) && !(Math.hypot(u, v - 0.32) < 0.12)],
  ['zealfury', 'crimson', (u, v) => [-0.35, 0, 0.35].some((o) => (Math.abs(Math.abs(u) - (v - o + 0.18) * 0.9) < 0.09 && v - o > -0.18 && v - o < 0.22))],
  ['headsman', 'crimson', (u, v) => (Math.abs(Math.hypot(u / 1.6, v) - 0.36) < 0.08) || Math.hypot(u, v) < 0.16],
  ['hide', 'holy', (u, v) => (Math.abs(u) < 0.42 && v > -0.48 && v < 0.05) || (v >= 0.05 && v < 0.58 && Math.abs(u) < (0.58 - v) * 0.8)],
  ['secondwind', 'holy', (u, v) => Math.hypot(u + 0.2, v + 0.15) < 0.24 || Math.hypot(u - 0.2, v + 0.15) < 0.24 || (v > -0.12 && v < 0.5 && Math.abs(u) < (0.5 - v) * 0.85)],
  ['stillwater', 'holy', (u, v) => [-0.3, 0.05, 0.4].some((y) => Math.abs(v - y - Math.sin(u * 6) * 0.07) < 0.07 && Math.abs(u) < 0.55)],
  ['ironvigil', 'holy', (u, v) => (Math.abs(u) < 0.45 && Math.abs(v) < 0.4 && !(Math.abs(v) < 0.08 && Math.abs(u) < 0.3)) && !(Math.abs(u) < 0.3 && Math.abs(v + 0.22) < 0.08)],
  ['mending', 'holy', (u, v) => (Math.abs(u) < 0.14 && Math.abs(v) < 0.5) || (Math.abs(v) < 0.14 && Math.abs(u) < 0.5)],
  ['pace', 'gold', (u, v) => [-0.38, 0.02].some((o) => seg(u, v, o - 0.15, -0.38, o + 0.2, 0, 0.1) || seg(u, v, o + 0.2, 0, o - 0.15, 0.38, 0.1))],
  ['devout', 'gold', (u, v) => (Math.abs(v) > 0.45 && Math.abs(v) < 0.56 && Math.abs(u) < 0.38) || (Math.abs(v) <= 0.45 && Math.abs(u) < Math.abs(v) * 0.75 + 0.06)],
  ['fontstep', 'gold', (u, v) => (Math.abs(Math.hypot(u / 1.7, v - 0.35) - 0.22) < 0.08) || drop(u, v, 0, -0.1, 0.18)],
  ['gravesense', 'gold', (u, v) => Math.hypot(u, v) < 0.45 && !(Math.hypot(u + 0.15, v + 0.15) < 0.13)],
  ['coin', 'gold', (u, v) => ring2(u, v, 0.42, 0.1) || (Math.abs(u) < 0.14 && Math.abs(v) < 0.14)],
  ['bloodtithe', 'crimson', (u, v) => drop(u, v, -0.15, 0.25, 0.28) || seg(u, v, 0.35, -0.5, 0.35, 0.3, 0.08) || (v > 0.25 && v < 0.55 && Math.abs(u - 0.35) < (0.55 - v) * 0.9)],
  ['hunter', 'crimson', (u, v) => (v > -0.05 && v < 0.35 && Math.abs(u) < 0.5) || [-0.4, 0, 0.4].some((x) => v <= -0.05 && v > -0.5 && Math.abs(u - x) < (v + 0.5) * 0.35)],
  ['breaker', 'crimson', (u, v) => (Math.abs(u) < 0.45 && v > -0.5 && v < -0.15) || (Math.abs(u) < 0.09 && v >= -0.15 && v < 0.58)],
  ['burst', 'crimson', (u, v) => Math.hypot(u, v) < 0.18 || [0, 1, 2, 3, 4, 5, 6, 7].some((k) => { const a = k * Math.PI / 4; return seg(u, v, Math.cos(a) * 0.28, Math.sin(a) * 0.28, Math.cos(a) * 0.58, Math.sin(a) * 0.58, k % 2 ? 0.05 : 0.09); })],
  ['laststand', 'holy', (u, v) => (Math.abs(u + 0.32) < 0.08 && v > -0.55 && v < 0.58) || (u > -0.3 && u < 0.45 && v > -0.55 && v < -0.05 && !(u > 0.25 && Math.abs(v + 0.3) < 0.1))],
  ['deft', 'holy', (u, v) => (Math.hypot(u, v) < 0.5 && u > -0.05 && Math.hypot(u + 0.25, v + 0.2) > 0.42) || seg(u, v, -0.45, 0.45, 0.05, -0.05, 0.08)],
  ['shrine', 'gold', (u, v) => (Math.abs(u) < 0.13 && v > -0.1 && v < 0.5) || (Math.abs(v - 0.52) < 0.07 && Math.abs(u) < 0.32) || drop(u, v, 0, -0.25, 0.14)],
  ['sense', 'gold', (u, v) => { const a = Math.atan2(v, u), r = Math.hypot(u, v), k = 0.28 + 0.27 * Math.pow(Math.abs(Math.cos(a * 2.5 + Math.PI / 2)), 3); return r < k; }],
];
// Round 87: the twelve legendary talents (index.html TAL_LEGENDS, same order), four a tree.
const shieldG = (u, v) => (Math.abs(u) < 0.45 && v > -0.5 && v < 0.05) || (v >= 0.05 && v < 0.6 && Math.abs(u) < (0.6 - v) * 0.82);
export const TAL_ICONS = [
  ['greatbolt', 'crimson', (u, v) => seg(u, v, -0.5, 0.5, 0.2, -0.2, 0.12) || (u <= 0.6 && v >= -0.6 && u - v >= 0.42)],
  ['mark', 'crimson', (u, v) => ring2(u, v, 0.4, 0.08) || Math.hypot(u, v) < 0.12 || (Math.abs(u) < 0.07 && Math.abs(v) > 0.3 && Math.abs(v) < 0.62) || (Math.abs(v) < 0.07 && Math.abs(u) > 0.3 && Math.abs(u) < 0.62)],
  ['frenzy', 'crimson', (u, v) => [-0.36, 0, 0.36].some((o) => seg(u, v, o + 0.16, -0.5, o - 0.16, 0.5, 0.1))],
  ['cull', 'crimson', (u, v) => seg(u, v, -0.1, -0.55, -0.1, 0.6, 0.08) || (u > -0.1 && u < 0.52 && Math.abs(v + 0.2) < 0.1 + (u + 0.1) * 0.62) || (u < -0.1 && u > -0.36 && Math.abs(v + 0.2) < 0.12)],
  ['bloodrush', 'holy', (u, v) => drop(u, v, 0, 0.2, 0.42) && !((Math.abs(u) < 0.07 && v > 0.12 && v < 0.46) || (v > -0.02 && v < 0.2 && Math.abs(u) < (v + 0.02) * 1.1))],
  ['unbroken', 'holy', (u, v) => ((Math.abs(u) < 0.46 && v > -0.2 && v < 0.55) || [-0.36, 0, 0.36].some((x) => Math.abs(u - x) < 0.11 && v > -0.52 && v <= -0.2)) && !(Math.abs(u) < 0.12 && v > 0.18)],
  ['aegis', 'holy', (u, v) => shieldG(u, v) && !((Math.abs(u) < 0.07 && v > -0.34 && v < 0.32) || (Math.abs(v + 0.1) < 0.07 && Math.abs(u) < 0.27))],
  ['fleet', 'holy', (u, v) => [-0.02, 0.36].some((o) => seg(u, v, o - 0.2, -0.4, o + 0.14, 0, 0.1) || seg(u, v, o + 0.14, 0, o - 0.2, 0.4, 0.1)) || [-0.3, 0, 0.3].some((y) => Math.abs(v - y) < 0.06 && u > -0.62 && u < -0.34)],
  ['brimming', 'gold', (u, v) => (v >= -0.24 && Math.hypot(u, v + 0.24) < 0.42) || (Math.abs(u) < 0.07 && v > 0.1 && v < 0.48) || (Math.abs(v - 0.52) < 0.07 && Math.abs(u) < 0.3) || Math.hypot(u, v + 0.5) < 0.1 || Math.hypot(Math.abs(u) - 0.3, v + 0.44) < 0.08],
  ['cadence', 'gold', (u, v) => [[-0.38, 0.05], [0, 0.32], [0.38, 0.58]].some(([x, h]) => Math.abs(u - x) < 0.12 && v < 0.5 && v > -h)],
  ['choir', 'gold', (u, v) => (v > -0.45 && v < 0.3 && Math.abs(u) < 0.18 + (v + 0.45) * 0.36) || (Math.abs(v - 0.34) < 0.07 && Math.abs(u) < 0.56) || Math.hypot(u, v - 0.54) < 0.1 || Math.hypot(u, v + 0.54) < 0.09],
  ['sanctuary', 'gold', (u, v) => (v < 0.14 && Math.hypot(u, v - 0.14) < 0.54 && Math.hypot(u, v - 0.14) > 0.38) || (Math.abs(v - 0.22) < 0.08 && Math.abs(u) < 0.6) || drop(u, v, 0, -0.02, 0.13) || (Math.abs(v - 0.44) < 0.06 && Math.abs(u) < 0.42)],
];
// Round 89: every plain talent has its own icon (index.html TAL_NODES, same order), in its tree's colour.
const bx = (u, v, x, y, w, h) => Math.abs(u - x) < w && Math.abs(v - y) < h;
const dk = (u, v, x, y, r) => Math.hypot(u - x, v - y) < r;
const el = (u, v, x, y, a, b) => Math.hypot((u - x) / a, (v - y) / b) < 1;
const chevUp = (u, v, y, w, t) => Math.abs(v - y - Math.abs(u) * 0.8) < t && Math.abs(u) < w;
const heartG = (u, v) => dk(u, v, -0.2, -0.15, 0.25) || dk(u, v, 0.2, -0.15, 0.25) || (v > -0.12 && v < 0.52 && Math.abs(u) < (0.52 - v) * 0.85);
const star4 = (u, v, x, y, r) => Math.pow(Math.abs(u - x) / r, 0.6) + Math.pow(Math.abs(v - y) / r, 0.6) < 1;
const rays = (u, v, r0, r1, w) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => { const a = k * Math.PI / 4; return seg(u, v, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, w); });
const bootG = (u, v) => bx(u, v, -0.08, -0.1, 0.16, 0.42) || bx(u, v, 0.12, 0.38, 0.36, 0.14);
export const TAL_NODE_ICONS = [
  // Offence.
  ['might', 'crimson', (u, v) => bx(u, v, 0, -0.16, 0.13, 0.42) || (v < -0.5 && v > -0.66 && Math.abs(u) < (v + 0.66) * 0.8) || bx(u, v, 0, 0.28, 0.4, 0.09) || bx(u, v, 0, 0.5, 0.09, 0.14)],
  ['brawn', 'crimson', (u, v) => seg(u, v, -0.42, 0.45, 0.42, -0.45, 0.09) || seg(u, v, 0.42, 0.45, -0.42, -0.45, 0.09)],
  ['force', 'crimson', (u, v) => bx(u, v, 0, -0.3, 0.42, 0.19) || bx(u, v, 0, 0.22, 0.08, 0.38)],
  ['edge', 'crimson', (u, v) => seg(u, v, -0.42, 0.42, 0.3, -0.3, 0.13) || star4(u, v, 0.36, -0.36, 0.3)],
  ['ruin', 'crimson', (u, v) => (dk(u, v, 0, -0.1, 0.46) && !dk(u, v, -0.19, -0.12, 0.13) && !dk(u, v, 0.19, -0.12, 0.13)) || bx(u, v, 0, 0.44, 0.2, 0.14)],
  ['quick', 'crimson', (u, v) => seg(u, v, -0.15, 0, 0.3, 0, 0.08) || (u > 0.15 && u < 0.6 && Math.abs(v) < (0.6 - u) * 0.8) || bx(u, v, -0.42, -0.26, 0.14, 0.05) || bx(u, v, -0.42, 0.26, 0.14, 0.05)],
  ['pierce', 'crimson', (u, v) => ring2(u, v, 0.32, 0.08) || seg(u, v, -0.6, 0, 0.4, 0, 0.07) || (u > 0.3 && u < 0.64 && Math.abs(v) < (0.64 - u) * 0.7)],
  ['swift', 'crimson', (u, v) => [-0.26, 0.26].some((y) => seg(u, v, -0.45, y, 0.1, y, 0.08) || (u > 0.05 && u < 0.58 && Math.abs(v - y) < (0.58 - u) * 0.5))],
  ['precise', 'crimson', (u, v) => ring2(u, v, 0.38, 0.07) || dk(u, v, 0, 0, 0.1) || (Math.abs(u) < 0.06 && Math.abs(v) > 0.22 && Math.abs(v) < 0.62) || (Math.abs(v) < 0.06 && Math.abs(u) > 0.22 && Math.abs(u) < 0.62)],
  ['steady', 'crimson', (u, v) => (Math.abs(v) < 0.34 * (1 - (u / 0.6) * (u / 0.6)) && !dk(u, v, 0, 0, 0.2)) || dk(u, v, 0, 0, 0.1)],
  ['heavy', 'crimson', (u, v) => bx(u, v, 0, -0.2, 0.12, 0.38) || (v > 0.08 && v < 0.6 && Math.abs(u) < (0.6 - v) * 0.8)],
  ['keen', 'crimson', (u, v) => (Math.abs(u) + Math.abs(v) < 0.56 && Math.abs(u) + Math.abs(v) > 0.3) || dk(u, v, 0, 0, 0.1)],
  ['brutal', 'crimson', (u, v) => dk(u, v, 0, 0, 0.3) || rays(u, v, 0.28, 0.58, 0.08)],
  ['zeal', 'crimson', (u, v) => drop(u, v, 0, 0.22, 0.34) && !drop(u, v, 0, 0.32, 0.14)],
  ['zealflame', 'crimson', (u, v) => drop(u, v, 0, 0.22, 0.42) && !drop(u, v, 0.04, 0.36, 0.17)],
  ['zealstorm', 'crimson', (u, v) => seg(u, v, 0.22, -0.58, -0.18, -0.02, 0.1) || seg(u, v, -0.18, 0, 0.2, 0, 0.08) || seg(u, v, 0.2, 0.02, -0.2, 0.58, 0.1)],
  ['onslaught', 'crimson', (u, v) => [-0.3, 0.12].some((o) => seg(u, v, o - 0.18, -0.4, o + 0.16, 0, 0.12) || seg(u, v, o + 0.16, 0, o - 0.18, 0.4, 0.12))],
  ['execute', 'crimson', (u, v) => bx(u, v, 0, -0.5, 0.5, 0.07) || bx(u, v, -0.46, 0, 0.06, 0.55) || bx(u, v, 0.46, 0, 0.06, 0.55) || (Math.abs(u) < 0.34 && v > -0.4 && v < 0.02 + u * 0.4)],
  ['cruel', 'crimson', (u, v) => [-0.26, 0.26].some((x) => v > -0.5 && v < 0.5 && Math.abs(u - x) < (0.5 - v) * 0.24) || bx(u, v, 0, -0.5, 0.5, 0.06)],
  ['bane', 'crimson', (u, v) => bx(u, v, 0, 0.3, 0.48, 0.14) || [-0.38, 0, 0.38].some((x) => v <= 0.18 && v > -0.5 && Math.abs(u - x) < (v + 0.5) * 0.3)],
  ['finisher', 'crimson', (u, v) => bx(u, v, 0, 0.12, 0.1, 0.46) || bx(u, v, 0, -0.3, 0.3, 0.07) || dk(u, v, 0, -0.52, 0.1) || (v > 0.5 && v < 0.66 && Math.abs(u) < (0.66 - v) * 0.7)],
  ['giant', 'crimson', (u, v) => (v > -0.55 && v < 0.48 && Math.abs(u) < (v + 0.55) * 0.55) && !seg(u, v, -0.5, 0.1, 0.5, -0.2, 0.07)],
  // Defence.
  ['vigour', 'holy', heartG],
  ['hale', 'holy', (u, v) => heartG(u, v) && !(bx(u, v, 0, 0.02, 0.06, 0.22) || bx(u, v, 0, 0.02, 0.22, 0.06))],
  ['hearty', 'holy', (u, v) => heartG(u, v) && !heartG(u / 0.55, (v - 0.02) / 0.55)],
  ['orbs', 'holy', (u, v) => dk(u, v, 0, 0, 0.44) && !dk(u, v, -0.15, -0.15, 0.12)],
  ['feast', 'holy', (u, v) => dk(u, v, 0, 0, 0.5) && !(bx(u, v, 0, 0, 0.07, 0.3) || bx(u, v, 0, 0, 0.3, 0.07))],
  ['mend', 'holy', (u, v) => bx(u, v, 0, 0, 0.14, 0.5) || bx(u, v, 0, 0, 0.5, 0.14)],
  ['lifeblood', 'holy', (u, v) => drop(u, v, 0, 0.2, 0.42) && !(bx(u, v, 0, 0.2, 0.06, 0.22) || bx(u, v, 0, 0.2, 0.22, 0.06))],
  ['warding', 'holy', shieldG],
  ['guard', 'holy', (u, v) => shieldG(u, v) && !(Math.abs(v + 0.12) < 0.07) && !(Math.abs(u) < 0.07 && v > -0.12)],
  ['steadfast', 'holy', (u, v) => bx(u, v, 0, 0, 0.18, 0.42) || bx(u, v, 0, -0.5, 0.38, 0.09) || bx(u, v, 0, 0.5, 0.38, 0.09)],
  ['resolve', 'holy', (u, v) => ring2(u, v + 0.44, 0.13, 0.07) || bx(u, v, 0, 0.04, 0.08, 0.36) || bx(u, v, 0, -0.18, 0.26, 0.07) || (Math.abs(Math.hypot(u, v - 0.02) - 0.42) < 0.09 && v > 0.14)],
  ['bastion', 'holy', (u, v) => (bx(u, v, 0, 0.12, 0.34, 0.44) || [-0.25, 0, 0.25].some((x) => bx(u, v, x, -0.4, 0.09, 0.12))) && !(v > 0.24 && dk(u, v, 0, 0.36, 0.13)) && !(v > 0.36 && Math.abs(u) < 0.13)],
  ['deft', 'holy', (u, v) => { const a = (u - v) / 1.414, b = (u + v) / 1.414; return (a > -0.2 && Math.abs(b) < 0.24 * (1 - Math.pow((a - 0.2) / 0.5, 2))) || seg(u, v, -0.48, 0.48, 0, 0, 0.06); }],
  ['poise', 'holy', (u, v) => bx(u, v, 0, -0.34, 0.52, 0.05) || bx(u, v, 0, 0.08, 0.05, 0.42) || bx(u, v, 0, 0.52, 0.26, 0.06) || [-0.42, 0.42].some((x) => v > -0.1 && dk(u, v, x, -0.1, 0.17))],
  ['calm', 'holy', (u, v) => ring2(u, v, 0.44, 0.07) || [-0.14, 0.14].some((y) => Math.abs(v - y - Math.sin(u * 9) * 0.05) < 0.06 && Math.abs(u) < 0.26)],
  ['feet', 'holy', bootG],
  ['quickdash', 'holy', (u, v) => seg(u, v, -0.05, -0.42, 0.35, 0, 0.11) || seg(u, v, 0.35, 0, -0.05, 0.42, 0.11) || bx(u, v, -0.4, -0.2, 0.14, 0.05) || bx(u, v, -0.4, 0.2, 0.14, 0.05)],
  ['swiftfoot', 'holy', (u, v) => bootG(u - 0.14, v) || [-0.36, -0.1, 0.16].some((y) => bx(u, v, -0.44, y, 0.13, 0.05))],
  ['stride', 'holy', (u, v) => el(u, v, -0.22, 0.24, 0.17, 0.3) || el(u, v, 0.22, -0.24, 0.17, 0.3)],
  ['windstep', 'holy', (u, v) => (ring2(u, v, 0.48, 0.07) && (u > 0 || v < 0)) || (ring2(u, v, 0.22, 0.07) && (u < 0 || v > 0)) || bx(u, v, -0.3, 0.48, 0.3, 0.06)],
  // Rites.
  ['ritepower', 'gold', (u, v) => star4(u, v, 0, 0, 0.62)],
  ['surge', 'gold', (u, v) => bx(u, v, 0, 0.18, 0.11, 0.4) || (v < 0 && v > -0.58 && Math.abs(u) < (v + 0.58) * 0.8)],
  ['torrent', 'gold', (u, v) => drop(u, v, -0.3, 0.32, 0.17) || drop(u, v, 0.02, 0.02, 0.2) || drop(u, v, 0.34, 0.34, 0.17)],
  ['flood', 'gold', (u, v) => (Math.abs(u) < 0.58 && Math.abs(v + 0.12 - Math.sin(u * 6) * 0.13) < 0.09) || (Math.abs(u) < 0.58 && Math.abs(v - 0.2 - Math.sin(u * 6) * 0.13) < 0.09) || bx(u, v, 0, 0.5, 0.58, 0.07)],
  ['piety', 'gold', (u, v) => bx(u, v, 0, 0.24, 0.13, 0.32) || drop(u, v, 0, -0.28, 0.15) || bx(u, v, 0, 0.56, 0.3, 0.06)],
  ['chant', 'gold', (u, v) => dk(u, v, -0.16, 0.36, 0.18) || bx(u, v, -0.02, -0.06, 0.05, 0.44) || seg(u, v, 0, -0.46, 0.36, -0.26, 0.08)],
  ['ardour', 'gold', (u, v) => ring2(u, v, 0.5, 0.07) || drop(u, v, 0, 0.14, 0.22)],
  ['devout', 'gold', (u, v) => bx(u, v, 0, 0, 0.1, 0.58) || bx(u, v, 0, -0.2, 0.34, 0.1)],
  ['prayer', 'gold', (u, v) => { const k = 0.2 * (1 - Math.abs(u) / 0.54); return Math.abs(u) < 0.54 && v > -0.34 + k && v < 0.3 + k && Math.abs(u) > 0.05; }],
  ['again', 'gold', (u, v) => (ring2(u, v, 0.4, 0.08) && !(u > 0.05 && v < -0.05)) || (v > -0.62 && v < -0.18 && u > 0 && u < 0.36 && u - 0 < (v + 0.62) * 0.9)],
  ['quicken', 'gold', (u, v) => (Math.abs(v) > 0.46 && Math.abs(v) < 0.58 && Math.abs(u) < 0.4) || (Math.abs(v) <= 0.46 && Math.abs(u) < Math.abs(v) * 0.78 + 0.06)],
  ['tempo', 'gold', (u, v) => (v > -0.55 && v < 0.5 && Math.abs(u) < (v + 0.55) * 0.42 + 0.06 && !(v > -0.3 && v < 0.36 && Math.abs(u) < (v + 0.55) * 0.42 - 0.06)) || seg(u, v, 0, 0.36, 0.2, -0.4, 0.05) || bx(u, v, 0, 0.5, 0.5, 0.07)],
  ['reckon', 'gold', (u, v) => dk(u, v, 0, 0, 0.26) || rays(u, v, 0.38, 0.6, 0.07)],
  ['doom', 'gold', (u, v) => dk(u, v, 0.22, 0.22, 0.24) || seg(u, v, 0.1, 0.1, -0.5, -0.5, 0.08) || seg(u, v, 0.3, -0.02, -0.1, -0.5, 0.05) || seg(u, v, -0.02, 0.3, -0.5, -0.1, 0.05)],
  ['herald', 'gold', (u, v) => (u > -0.52 && u < 0.34 && Math.abs(v) < 0.07 + (u + 0.52) * 0.34) || bx(u, v, 0.42, 0, 0.08, 0.5) || bx(u, v, -0.56, 0, 0.06, 0.14)],
  ['fortune', 'gold', (u, v) => [0.38, 0.04, -0.3].some((y) => bx(u, v, 0, y, 0.44, 0.11))],
  ['purse', 'gold', (u, v) => dk(u, v, 0, 0.18, 0.4) || (v > -0.56 && v < -0.2 && Math.abs(u) < 0.1 + (-0.2 - v) * 0.5) || bx(u, v, 0, -0.22, 0.24, 0.05)],
  ['grace', 'gold', (u, v) => (el(u, v, 0, -0.38, 0.4, 0.15) && !el(u, v, 0, -0.38, 0.24, 0.06)) || dk(u, v, 0, 0.24, 0.26)],
  ['blessing', 'gold', (u, v) => Math.pow(Math.abs(u + 0.1) / 0.48, 0.75) + Math.pow(Math.abs(v - 0.08) / 0.48, 0.75) < 1 || dk(u, v, 0.38, -0.38, 0.11) || dk(u, v, 0.42, 0.42, 0.08)],
  ['mercy', 'gold', (u, v) => dk(u, v, -0.05, 0.02, 0.52) && !dk(u, v, 0.2, -0.14, 0.44)],
];
// Round 72: the Mendicant's and the Anchoress's sets.
Object.assign(BADGE_GLYPH, {
  // Round 119: the Vesper's sets: crossed blades, a dusk moon, a vial, a hooked knife, a whirl.
  iron: (u, v) => seg(u, v, -0.42, 0.42, 0.42, -0.42, 0.08) || seg(u, v, 0.42, 0.42, -0.42, -0.42, 0.08) || (Math.abs(v - 0.22) < 0.06 && Math.abs(u) < 0.3),
  road: (u, v) => Math.hypot(u, v) < 0.48 && Math.hypot(u - 0.2, v + 0.12) > 0.4,
  alms: (u, v) => Math.hypot(u, v - 0.14) < 0.3 || (Math.abs(u) < 0.1 && v > -0.48 && v < -0.1) || (Math.abs(v + 0.48) < 0.06 && Math.abs(u) < 0.18),
  gaol: (u, v) => seg(u, v, -0.36, 0.46, 0.12, -0.2, 0.08) || (Math.abs(Math.hypot(u - 0.22, v + 0.3) - 0.16) < 0.06 && v > -0.3) || seg(u, v, -0.46, 0.3, -0.22, 0.52, 0.07),
  bell: (u, v) => [0, 1, 2].some((k) => { const a = Math.atan2(v, u) - k * 2.094, r = Math.hypot(u, v), w = ((a % 2.094) + 2.094) % 2.094; return r > 0.14 && r < 0.5 && Math.abs(r - (0.14 + w * 0.17)) < 0.07; }),
  glass: (u, v) => [[-0.3, -0.35], [0, 0], [0.3, -0.3]].some(([x, a]) => dia(u, v, x, 0, 0.11, 0.48)),
  psalter: (u, v) => (Math.abs(u) < 0.42 && Math.abs(v) < 0.5 && !(Math.abs(u) < 0.04)) && !(Math.abs(v + 0.15) < 0.05 && u > 0.1 && u < 0.32),
  lantern: (u, v) => (Math.abs(u) < 0.3 && v > -0.3 && v < 0.42 && !(Math.abs(u) < 0.16 && v > -0.15 && v < 0.28)) || Math.hypot(u, v - 0.06) < 0.1 || (Math.abs(u) < 0.06 && v < -0.3 && v > -0.55),
  thorn: (u, v) => Math.abs(Math.hypot(u, v) - 0.36) < 0.08 || [0, 1, 2, 3, 4, 5].some((k) => { const a = k * Math.PI / 3; return seg(u, v, Math.cos(a) * 0.36, Math.sin(a) * 0.36, Math.cos(a + 0.4) * 0.58, Math.sin(a + 0.4) * 0.58, 0.06); }),
});
const SET_BADGES = [['nails', 'crimson'], ['stride', 'ember'], ['font', 'holy'], ['confessor', 'slate'], ['choir', 'gold'], ['reliquary', 'violet'], ['iron', 'slate'], ['road', 'sand'], ['alms', 'moss'], ['gaol', 'blood'], ['bell', 'teal'], ['glass', 'holy'], ['psalter', 'crimson'], ['lantern', 'ember'], ['thorn', 'rot']];
function badge(size, ramp, glyph) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, r = size / 2 - 1.2, c = size / 2, gl = BADGE_GLYPH[glyph], g = (x, y) => gl((x + 0.5 - c) / (r - 0.6), (y + 0.5 - c) / (r - 0.6));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d >= r + 1.2) continue; if (d >= r - 0.3) { put(f, x, y, 'outline'); continue; }
    const l = (dx + dy) / r / 1.42; put(f, x, y, d > r - 1.5 ? fine(ramp, 3.4 + l * 2.6) : fine(ramp, 5.6 + l * 1.6 + d / r));
    if (!g(x, y) && (g(x - 1, y - 1) || g(x - 1, y) || g(x, y - 1) || g(x + 1, y) || g(x, y + 1)) && d < r - 1) put(f, x, y, 'ink0');
    if (g(x, y)) put(f, x, y, fine('bone', !g(x - 1, y) || !g(x, y - 1) ? 0 : 3));
  }
  return f;
}

// The joystick ring: a thin pale circle with four direction ticks.
function ring() {
  const S = 78, f = { w: S, h: S, px: new Int16Array(S * S).fill(-1) }, c = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy), l = (dx + dy) / (d + 0.01) / 1.42, a = Math.atan2(dy, dx) * 8 / Math.PI, n = Math.abs(a - Math.round(a)) < 0.07; if (d > 38.6 || d < 33.8) continue; put(f, x, y, d > 37.7 || d < 34.8 ? 'outline' : n ? 'iron4' : fine('iron', 3.6 + l * 2 + (ih(x, y) > 0.9 ? 1.4 : 0))); }
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let k = 0; k < 5; k++) for (let u = -k; u <= k; u++) { const bx = c - 0.5 + dx * (31 - k) + (dy ? u : 0), by = c - 0.5 + dy * (31 - k) + (dx ? u : 0); put(f, bx, by, k === 4 || Math.abs(u) === k ? 'outline' : fine('bone', 2 + k * 0.6)); }
  return f;
}

// A stone pilaster set into the back wall: base, fluted shaft, capital.
function pilaster() {
  const S = new Scene(), cx = 8;
  S.add(box([cx, 60, 1.5], [8, 3.5, 2.5], 0.6, 'stone'), 0);
  S.add(box([cx, 55.5, 1], [7, 1.4, 2], 0.5, 'stone'), 0.3);
  S.add({ mat: 'stone', bb: [cx - 6, 14, -2, cx + 6, 54, 4], f: (x, y, z) => Math.max(Math.abs(x - cx) - 5.2 + (Math.abs(Math.sin((x - cx) * 1.1)) * 0.5), y < 14 ? 14 - y : y - 54, Math.abs(z - 0.5) - 1.6) - 0.3 }, 0.5);
  S.add(box([cx, 12.5, 1], [7, 1.6, 2], 0.5, 'stone'), 0.3);
  S.add(box([cx, 8.5, 1.5], [8, 2.6, 2.6], 0.6, 'stone'), 0.3);
  S.add(box([cx, 3, 0.5], [8, 3, 1.6], 0.5, 'stoneDark'), 0);
  const fr = R(S, 16, 64, M, {});
  for (const [x, y] of [[3, 60], [12, 57], [4, 30]]) if (has(fr, x, y)) put(fr, x, y, 'moss2');
  return fr;
}

export default {
  hall: { crate: () => [crate()], pilaster: () => [pilaster()], pillar: () => [0, 1].map(pillar) },
  props: { sarcophagus: () => [sarcophagus()], statue: () => [weepingSaint()], organ: () => [organ()], sunkpew: () => [sunkpew()], kelp: () => [0, 1, 2, 3].map(kelp), weedmat: () => [weedmat()],
    boneshelf: () => [boneshelf()], skullheap: () => [skullheap()], cairn: () => [cairn(0), cairn(1)], bonepew: () => [bonepew()], bonestrew: () => [0, 1].map(bonestrew), skullpillar: () => [skullpillar()], stonewall: () => [0, 1].map(stonewall), plank: () => [0, 1].map(plank), fallencol: () => [fallencol()], drywell: () => [drywell()], gravestone: () => [0, 1].map(gravestone) },
  loot: {
    chest: () => [chest(false), chest(true)], pew: () => [pew()], altar: () => [altar()],
    shrine: () => ['fervor', 'haste', 'warding', 'plenty'].map(shrine), coffin: () => [coffin(false), coffin(true)],
    maiden: () => [maiden()], cage: () => [cage()], web: () => [web()],
  },
  fx: {
    splat: () => [0, 1, 2].map(splat), mound: () => [0, 1, 2].map(mound), candle: () => [0, 1, 2, 3].map(candle),
    gib: () => [0, 1, 2, 3].map((i) => gib(i, false)), wardenGib: () => [0, 1, 2, 3].map((i) => gib(i, true)),
  },
  ui: {
    ...Object.fromEntries(Object.entries(FRAME_STYLES).flatMap(([k, [m, g]]) => [[`frame_corner${k}`, () => [frameCorner(m, g)]], [`frame_crest${k}`, () => [frameCrest(m, g)]], [`frame_stud${k}`, () => [frameStud(m, g)]]])),
    dash: () => [button(50, GLYPH.dash)], flask: () => [button(40, GLYPH.flask)], chain: () => [button(40, GLYPH.chain)], penance: () => [button(44, GLYPH.penance)],
    ...Object.fromEntries(['wave', 'storm', 'step', 'shackle', 'censer', 'ward', 'brand', 'hymn', 'nailring', 'asperse'].map((k) => [k, () => [button(40, GLYPH[k])]])),
    ...Object.fromEntries(['pillars', 'font', 'volley', 'pilgrim', 'greatpen'].map((k) => [k, () => [button(44, GLYPH[k])]])),
    ...Object.fromEntries(['smite', 'undertow', 'nailburst', 'charge', 'shackleblow', 'cinderslam', 'hook', 'chainsweep', 'toll', 'vow', 'shards', 'wellspring'].map((k) => [k, () => [button(40, GLYPH[k])]])),
    ...Object.fromEntries(['tolling', 'hammer', 'deluge', 'hundredblows', 'pyre', 'verdict'].map((k) => [k, () => [button(44, GLYPH[k])]])),
    ...Object.fromEntries(['svolley', 'consecrate', 'shrapnel', 'flight', 'snova', 'emberrelic', 'sward', 'votive', 'shardchain', 'splinter', 'mending', 'shardknell'].map((k) => [k, () => [button(40, GLYPH[k])]])),
    ...Object.fromEntries(['shattered', 'cathedral', 'hundredshards', 'relicpyre', 'reliquaryfont', 'relicjudge'].map((k) => [k, () => [button(44, GLYPH[k])]])),
    pause: () => [button(28, GLYPH.pause)], talk: () => [button(50, GLYPH.talk)], descend: () => [button(50, GLYPH.descend)],
    lock: () => [button(50, BADGE_GLYPH.lock)], use: () => [button(50, GLYPH.use)], map: () => [button(26, BADGE_GLYPH.board)],
    badge: () => MAP_BADGES.map(([g, ramp]) => badge(15, ramp, g)), badgeBig: () => MAP_BADGES.map(([g, ramp]) => badge(21, ramp, g)),
    ...Object.fromEntries(SET_BADGES.map(([g, ramp]) => [`set_${g}`, () => [badge(21, ramp, g)]])),
    // Round 84: the Saint's 18 rites as coloured reliefs (override the flat ones above).
    flask: () => [riteButton(40, GLYPH.flask, 'font')], wave: () => [riteButton(40, GLYPH.wave, 'font')], storm: () => [riteButton(40, GLYPH.storm, 'nails')], step: () => [riteButton(40, GLYPH.step, 'stride')], brand: () => [riteButton(40, GLYPH.brand, 'confessor')], hymn: () => [riteButton(40, GLYPH.hymn, 'choir')], chain: () => [riteButton(40, GLYPH.chain, 'confessor')], shackle: () => [riteButton(40, GLYPH.shackle, 'confessor')], censer: () => [riteButton(40, GLYPH.censer, 'choir')], ward: () => [riteButton(40, GLYPH.ward, 'stride')], nailring: () => [riteButton(40, GLYPH.nailring, 'nails')], asperse: () => [riteButton(40, GLYPH.asperse, 'font')], penance: () => [riteButton(44, GLYPH.penance, 'choir')], pillars: () => [riteButton(44, GLYPH.pillars, 'choir')], font: () => [riteButton(44, GLYPH.font, 'font')], volley: () => [riteButton(44, GLYPH.volley, 'nails')], pilgrim: () => [riteButton(44, GLYPH.pilgrim, 'stride')], greatpen: () => [riteButton(44, GLYPH.greatpen, 'confessor')],
    // Round 85: the Mendicant's and the Anchoress's rites as coloured reliefs too.
    smite: () => [riteButton(40, GLYPH.smite, 'alms')], undertow: () => [riteButton(40, GLYPH.undertow, 'alms')], nailburst: () => [riteButton(40, GLYPH.nailburst, 'iron')], charge: () => [riteButton(40, GLYPH.charge, 'road')], shackleblow: () => [riteButton(40, GLYPH.shackleblow, 'gaol')], cinderslam: () => [riteButton(40, GLYPH.cinderslam, 'bell')], hook: () => [riteButton(40, GLYPH.hook, 'gaol')], chainsweep: () => [riteButton(40, GLYPH.chainsweep, 'gaol')], toll: () => [riteButton(40, GLYPH.toll, 'bell')], vow: () => [riteButton(40, GLYPH.vow, 'road')], shards: () => [riteButton(40, GLYPH.shards, 'iron')], wellspring: () => [riteButton(40, GLYPH.wellspring, 'alms')], tolling: () => [riteButton(44, GLYPH.tolling, 'bell')], hammer: () => [riteButton(44, GLYPH.hammer, 'bell')], deluge: () => [riteButton(44, GLYPH.deluge, 'alms')], hundredblows: () => [riteButton(44, GLYPH.hundredblows, 'iron')], pyre: () => [riteButton(44, GLYPH.pyre, 'road')], verdict: () => [riteButton(44, GLYPH.verdict, 'gaol')], svolley: () => [riteButton(40, GLYPH.svolley, 'reliquary')], consecrate: () => [riteButton(40, GLYPH.consecrate, 'psalter')], shrapnel: () => [riteButton(40, GLYPH.shrapnel, 'glass')], flight: () => [riteButton(40, GLYPH.flight, 'thorn')], snova: () => [riteButton(40, GLYPH.snova, 'reliquary')], emberrelic: () => [riteButton(40, GLYPH.emberrelic, 'lantern')], sward: () => [riteButton(40, GLYPH.sward, 'reliquary')], votive: () => [riteButton(40, GLYPH.votive, 'reliquary')], splinter: () => [riteButton(40, GLYPH.splinter, 'glass')], shardchain: () => [riteButton(40, GLYPH.shardchain, 'thorn')], shardknell: () => [riteButton(40, GLYPH.shardknell, 'lantern')], mending: () => [riteButton(40, GLYPH.mending, 'psalter')], shattered: () => [riteButton(44, GLYPH.shattered, 'reliquary')], cathedral: () => [riteButton(44, GLYPH.cathedral, 'reliquary')], hundredshards: () => [riteButton(44, GLYPH.hundredshards, 'glass')], relicpyre: () => [riteButton(44, GLYPH.relicpyre, 'thorn')], reliquaryfont: () => [riteButton(44, GLYPH.reliquaryfont, 'psalter')], relicjudge: () => [riteButton(44, GLYPH.relicjudge, 'lantern')],
    // Round 85: passive icons as reliefs in their kind's colour (crimson offence, blue defence, gold utility).
    passive: () => PASS_ICONS.map(([, ramp, g]) => riteButton(19, g, RITE_INK[ramp] ? ramp : 'gold', 0.6)),
    talent: () => TAL_ICONS.map(([, ramp, g]) => riteButton(21, g, ramp, 0.6)),
    talnode: () => TAL_NODE_ICONS.map(([, ramp, g]) => riteButton(19, g, ramp, 0.6)),
    ...Object.fromEntries(Object.entries({ bag: 'choir', map: 'road', wounds: 'gaol', story: 'hud', codex: 'crimson', shop: 'violet', news: 'gold', settings: 'iron', auto: 'bell', dev: 'thorn', layout: 'iron', resume: 'gold' }).map(([k, r]) => [`tile_${k}`, () => [riteButton(28, TILE_G[k], RITE_INK[r] ? r : 'confessor')]])), auto_play: () => [riteButton(20, TILE_G.resume, 'iron', 0.6), riteButton(20, TILE_G.resume, 'alms', 0.6)], auto_wounds: () => [riteButton(20, TILE_G.wounds, 'iron', 0.6), riteButton(20, TILE_G.wounds, 'alms', 0.6)], tile_rites: () => [riteButton(28, GLYPH.storm, 'nails')], tile_ritesm: () => [riteButton(28, GLYPH.smite, 'alms')], tile_ritesa: () => [riteButton(28, GLYPH.svolley, 'reliquary')], tile_sound: () => [riteButton(28, TILE_G.sound, 'hud')], tile_muted: () => [riteButton(28, TILE_G.muted, 'gaol')], sound: () => [riteButton(24, TILE_G.sound, 'hud')], muted: () => [riteButton(24, TILE_G.muted, 'gaol')],
    ring: () => [ring()], knob: () => [button(32, GLYPH.knob)], bag: () => [hudButton(32, GLYPH.bag)], close: () => [button(22, GLYPH.close)],
    // Round 115: HUD buttons as reliefs in a gold bezel (override the flat ones above), and bezels for the rite icons.
    dash: () => [hudButton(50, GLYPH.dash)], pause: () => [hudButton(32, GLYPH.pause)], talk: () => [hudButton(50, GLYPH.talk)], descend: () => [hudButton(50, GLYPH.descend)], use: () => [hudButton(50, GLYPH.use)], lock: () => [hudButton(50, BADGE_GLYPH.lock)],
    bezel40: () => [bezel(40)], bezel44: () => [bezel(44)],
  },
};
