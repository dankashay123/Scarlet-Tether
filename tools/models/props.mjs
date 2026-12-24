// Props in 3/4 view, the Otherworld Legends way: every piece of furniture is
// tilted back so its lit top shows above a darker front face. Models are
// built with the ground at y = G and their depth centred on z = 0; render()
// tilts them about the ground line and lifts them so the front edge sits on
// the frame floor. Also the leftovers from the old hand-drawn art: floor
// splats, spawn mounds, candles, gibs, cobwebs and the HUD buttons.
import { mir } from '../mirror.mjs';
import { medal, badge, HUD_G, TILE_G, RITE_G, PASS_G, TAL_G } from './glyphs.mjs';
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
// Round 198: the glyphs and the carved discs they sit on are in glyphs.mjs, mirrored left to right.
const FS = ['0', '0h', '1', '1h', '2', '2h', '3', '3h', '4'];
const fine = (ramp, t) => ramp + FS[Math.max(0, Math.min(8, Math.round(t)))];
const ih = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Round 115: a gold bezel laid over every HUD button (the game draws `bezel<size>` on top of a rite icon; HUD buttons of
// their own are built with it, `hudButton`). Round 193: old gold, notched, with four claws.
function bezel(size) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, r = size / 2 - 0.6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d > r + 0.1) continue; const a = Math.atan2(dy, Math.abs(dx)) * 2 / Math.PI, q = Math.abs(a - Math.round(a)), claw = q < 0.075 && d > r - 6.4, notch = Math.abs(a * 4 - Math.round(a * 4)) < 0.1;
    if (!(d > r - 4.4 || claw)) continue; const l = dy / d;
    if (d > r - 1 || (d <= r - 3.4 && !claw) || (claw && d <= r - 5.6)) { put(f, x, y, 'outline'); continue; }
    put(f, x, y, notch && !claw ? 'gold4' : fine('gold', 4.4 + l * 2.2 + (d < r - 2.2 ? 1.4 : -0.6) + (ih(Math.floor(Math.abs(dx)), y, 2) > 0.88 ? 1.2 : 0)));
  }
  return f;
}
function hudButton(size, glyph) {
  const f = medal(size, glyph, 'hud', { rimW: 4, k: 0.98 }), b = bezel(size);
  for (let i = 0; i < f.px.length; i++) if (b.px[i] >= 0) f.px[i] = b.px[i];
  return f;
}
// Map badges for the town map. Order matches MAP_BADGES in index.html.
export const MAP_BADGES = [
  ['gate', 'stone'], ['market', 'gold'], ['plush', 'crimson'], ['tavern', 'wood'], ['forge', 'ember'], ['acre', 'moss'], ['descend', 'violet'],
  ['rift', 'blood'], ['lock', 'iron'], ['npc', 'teal'], ['board', 'sand'], ['relic', 'slate'], ['pool', 'violet'], ['saint', 'crimson'], ['ench', 'violet'],
];
const SET_BADGES = [['nails', 'crimson'], ['stride', 'ember'], ['font', 'holy'], ['confessor', 'slate'], ['choir', 'gold'], ['reliquary', 'violet'], ['iron', 'slate'], ['road', 'sand'], ['alms', 'moss'], ['gaol', 'blood'], ['bell', 'teal'], ['glass', 'holy'], ['psalter', 'crimson'], ['lantern', 'ember'], ['thorn', 'rot']];
// Icon ids by colour, in the order of the lists in index.html: PASSIVES, TAL_LEGENDS (four a tree) and TAL_NODES.
const of = (ramp, ids) => ids.split(' ').map((id) => [id, ramp]);
export const PASS_ICONS = [...of('crimson', 'answer firstblood close kindling zealfury headsman'),
  ...of('holy', 'hide secondwind stillwater ironvigil mending'),
  ...of('gold', 'pace devout fontstep gravesense coin'),
  ...of('crimson', 'bloodtithe hunter breaker burst'),
  ...of('holy', 'laststand deft'),
  ...of('gold', 'shrine sense')];
export const TAL_ICONS = [...of('crimson', 'greatbolt mark frenzy cull'),
  ...of('holy', 'bloodrush unbroken aegis fleet'),
  ...of('gold', 'brimming cadence choir sanctuary')];
// Round 198: the Calling's legendary ends, four a class (CALL_LEGENDS in index.html, the same order).
export const CALL_ICONS = [...of('crimson', 'c_sbrand c_scenser c_slong c_szeal'), ...of('moss', 'c_mcrush c_mbulwark c_mready c_mzeal'), ...of('violet', 'c_ashard c_aquick c_award c_apierce')];
export const TAL_NODE_ICONS = [...of('crimson', 'might brawn force edge ruin quick pierce swift precise steady heavy keen brutal zeal zealflame zealstorm onslaught execute cruel bane finisher giant'),
  ...of('holy', 'vigour hale hearty orbs feast mend lifeblood warding guard steadfast resolve bastion deft poise calm feet quickdash swiftfoot stride windstep'),
  ...of('gold', 'ritepower surge torrent flood piety chant ardour devout prayer again quicken tempo reckon doom herald fortune purse grace blessing mercy')];
// A rite's icon: 40 px, its Reckonings 44, in the colour of the set it belongs to.
const PEN = new Set('penance pillars font volley pilgrim greatpen tolling hammer deluge hundredblows pyre verdict shattered cathedral hundredshards relicpyre reliquaryfont relicjudge'.split(' '));
const RITE_SET = { font: 'flask wave asperse font',
  nails: 'storm nailring volley',
  stride: 'step ward pilgrim',
  confessor: 'brand chain shackle greatpen',
  choir: 'hymn censer penance pillars',
  alms: 'smite undertow wellspring deluge',
  iron: 'nailburst shards hundredblows',
  road: 'charge vow pyre',
  gaol: 'shackleblow hook chainsweep verdict',
  bell: 'cinderslam toll tolling hammer',
  reliquary: 'svolley snova sward votive shattered cathedral',
  psalter: 'consecrate mending reliquaryfont',
  glass: 'shrapnel splinter hundredshards',
  thorn: 'flight shardchain relicpyre',
  lantern: 'emberrelic shardknell relicjudge' };

// The joystick ring (round 201): a dark well in a thin iron hoop, a nail's point at each quarter and a stud between them.
function ring() {
  const S = 78, f = { w: S, h: S, px: new Int16Array(S * S).fill(-1) }, c = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy), l = dy / (d + 0.01); if (d > 38.6) continue; const k = Math.abs(Math.abs(dx) - Math.abs(dy)) < 2.2;
    if (d > 37.6 || (d < 34.4 && d > 33.4)) put(f, x, y, 'outline'); else if (d >= 34.4) put(f, x, y, k ? l < 0 ? 'gold0' : 'gold2' : l < -0.45 ? 'iron1' : l < 0.35 ? 'iron2' : 'iron3'); else if ((x + y) % 2 && d > 31.4) put(f, x, y, 'ink1'); }
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let k = 0; k < 9; k++) { const h = k < 3 ? 2 : k < 6 ? 1 : 0; for (let u = -h - 1; u <= h + 1; u++) { const bx = c - 0.5 + dx * (33 - k) + (dy ? u : 0), by = c - 0.5 + dy * (33 - k) + (dx ? u : 0); put(f, bx, by, Math.abs(u) > h ? 'outline' : u < 0 ? 'iron0' : u ? 'iron3' : 'iron1'); } }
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
    ...Object.fromEntries(Object.entries(RITE_SET).flatMap(([set, ids]) => ids.split(' ').map((id) => [id, () => [medal(PEN.has(id) ? 44 : 40, RITE_G[id], set)]]))),
    badge: () => MAP_BADGES.map(([g, ramp]) => badge(15, ramp, g)), badgeBig: () => MAP_BADGES.map(([g, ramp]) => badge(23, ramp, g)),
    ...Object.fromEntries(SET_BADGES.map(([g, ramp]) => [`set_${g}`, () => [badge(23, ramp, g)]])),
    passive: () => PASS_ICONS.map(([id, ramp]) => medal(23, PASS_G[id], ramp)),
    talent: () => TAL_ICONS.map(([id, ramp]) => medal(29, TAL_G[id], ramp)),
    talcall: () => CALL_ICONS.map(([id, ramp]) => medal(29, TAL_G[id], ramp)),
    talnode: () => TAL_NODE_ICONS.map(([id, ramp]) => medal(23, TAL_G[id], ramp)),
    // The pause screen's tiles, the two auto icons beside the minimap (off, on) and the sound switch.
    ...Object.fromEntries(Object.entries({ bag: 'choir', map: 'road', wounds: 'gaol', story: 'hud', codex: 'crimson', shop: 'violet', news: 'gold', settings: 'iron', auto: 'bell', dev: 'thorn', layout: 'iron', resume: 'gold', sound: 'hud', muted: 'gaol' }).map(([k, r]) => [`tile_${k}`, () => [medal(30, TILE_G[k], r)]])),
    tile_rites: () => [medal(30, RITE_G.storm, 'nails')], tile_ritesm: () => [medal(30, RITE_G.smite, 'alms')], tile_ritesa: () => [medal(30, RITE_G.svolley, 'reliquary')],
    auto_play: () => ['off', 'alms'].map((r) => medal(20, TILE_G.resume, r)), auto_wounds: () => ['off', 'gaol'].map((r) => medal(20, TILE_G.wounds, r)),
    sound: () => [medal(24, TILE_G.sound, 'hud')], muted: () => [medal(24, TILE_G.muted, 'gaol')], map: () => [medal(26, HUD_G.map, 'hud')], close: () => [medal(22, HUD_G.close, 'hud')], knob: () => [medal(32, HUD_G.knob, 'hud')],
    // The HUD's own buttons sit in a gold bezel; `bezel40` and `bezel44` go over the rite icons there.
    ...Object.fromEntries(['dash', 'talk', 'descend', 'use', 'lock'].map((k) => [k, () => [hudButton(50, HUD_G[k])]])), pause: () => [hudButton(32, HUD_G.pause)], bag: () => [hudButton(32, HUD_G.bag)],
    ring: () => [mir(ring())], bezel40: () => [bezel(40)], bezel44: () => [bezel(44)],
  },
};
