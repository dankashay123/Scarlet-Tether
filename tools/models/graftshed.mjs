// Round 237: the grafting shed, the Red Orchard's own rare room (sheet `rare`): the open shed with its bench, and the three
// grafted stocks that stand before it. `stock` frame = kind * 3 + state; kind 0 bears fruit, 1 has a robe bound into it,
// 2 is held by nails and chain; state 0 alive, 1 just cut, 2 withered. No faces: a graft is never one dark hole in a pale ring.
import { Art, rect, pg, oval, hash as hh, noise as nz, sin, cos, PI, abs, floor, round, hypot } from './build.mjs';
import { crown, fruit } from './orchard.mjs';
const S = { ramp: 'shroud', base: 5 };
const chain = (A, a, b, n) => { for (let k = 0; k <= n; k++) { const u = k / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + sin(u * PI) * 5; if (k % 2) { for (let i = -1; i < 2; i++) A.set(x + i, y, 'iron', 3.4 + i); } else { A.set(x, y - 1, 'iron', 3); A.set(x - 1, y, 'iron', 4); A.set(x + 1, y, 'iron', 6); A.set(x, y + 1, 'iron', 6); } } };
const spike = (A, x, y, s) => { for (let i = 0; i < 7; i++) A.set(x + s * i, y - i * 0.35, 'iron', i > 5 ? 2 : 4); A.set(x + s * 7, y - 4, 'iron', 2); A.set(x + s * 7, y - 3, 'iron', 3); A.set(x + s * 7, y - 2, 'iron', 5); };

function shed() {
  const W = 176, H = 120, A = new Art(W, H), g = 116, cx = 88;
  const back = rect(16, 44, 159, 92); A.planks(back, { w: 8, base: 6.6, seed: 12, len: 90 }); A.rim(back); A.shade(rect(16, 44, 159, 56), (x, y) => (56 - y) * 0.16);
  // tools on the back wall: saws, hooks, bundles of cut branches
  for (const [x, l, r] of [[30, 26, 1], [146, 24, -1]]) { A.beam([x, 54], [x, 62], 3, { base: 4 }); const b = pg([[x - 3, 62], [x + 3, 62], [x + 4 * r, 62 + l], [x - 1, 62 + l]]); A.rim(b); A.fill(b, 'iron', 4.6, (X) => (X - x) * 0.7); for (let y = 63; y < 62 + l; y += 3) A.set(x + (r > 0 ? 4 : -4), y, 'iron', 3); }
  for (const [x, n] of [[48, 7], [62, 6], [116, 6], [130, 7]]) { for (let k = 0; k < n; k++) A.beam([x + (k - n / 2) * 0.8, 80 - (k % 3) * 2], [x + (k - n / 2) * 2, 56 + (k % 2) * 4], 1.4, { ramp: 'shroud', base: 4 + (k % 3), rim: false }); A.fill(rect(x - 4, 70, x + 3, 72), 'cloth', 4.4, (X) => (X - x) * 0.3); crown(A, [[x - 3, 57, 3.6, 0.4], [x + 3, 59, 3.4, 1.2]], x); }
  A.beam([22, 53], [154, 53], 3, { base: 4.6, seed: 4 });
  // a lantern under the eaves
  for (const x of [104]) { A.fill(rect(x, 46, x, 52), 'iron', 4); const c = rect(x - 3, 54, x + 3, 62); A.rim(c); A.fill(c, 'ember', 2.6, (X, Y) => hypot(X - x, Y - 58) * 0.7); A.fill(rect(x - 4, 53, x + 4, 53), 'iron', 3.6); A.fill(rect(x - 4, 63, x + 4, 63), 'iron', 5); A.fill(rect(x, 54, x, 62), 'iron', 5); }
  // the bench: block, knives, twine, a wax pot, a branch half joined and bound
  for (const x of [38, 136]) A.beam([x, 92], [x, g], 6, { base: x < 88 ? 4.6 : 6.2, seed: x }); A.beam([40, 107], [134, 107], 3, { base: 6.4, seed: 2 });
  const top = pg([[32, 82], [143, 82], [148, 90], [27, 90]]), lip = rect(27, 91, 148, 96); A.planks(top, { level: true, w: 4, base: 3.8, seed: 7, nails: false, len: 90 }); A.planks(lip, { level: true, w: 7, base: 5.6, seed: 8, nails: false, len: 90 }); A.rim(lip); for (let k = 0; k < 9; k++) { const x = 72 + hh(k, 3) * 30, l = 2 + hh(k, 5) * 9; for (let i = 0; i < l; i++) A.set(x, 91 + i, 'blood', 3 + i * 0.2); }
  A.fill(oval(87, 86, 17, 3), 'blood', 5); A.beam([66, 86], [88, 82], 3.4, S); A.beam([88, 82], [110, 85], 3, { ramp: 'shroud', base: 4 }); A.fill(rect(83, 78, 93, 85), 'cloth', 4, (x, y) => (y % 3 === 0 ? 1.8 : 0) + (x - 88) * 0.14); crown(A, [[112, 82, 4.4, 0.6]], 3);
  A.turned(48, 73, 85, (y) => 5 + (y > 75 ? 1 : 0), { ramp: 'roof', base: 4.4 }); A.fill(oval(48, 74, 4, 1.6), 'gold', 3.6); A.turned(128, 74, 85, () => 4, { ramp: 'sand', base: 5, k: (x, y) => (y % 3 ? 0 : 1.6) }); for (const [x, y] of [[58, 87], [120, 87]]) { A.beam([x, y], [x + 5, y - 1], 2, { base: 5, rim: false }); for (let i = 0; i < 6; i++) A.set(x + 6 + i, y - 1, 'iron', 3); }
  // posts and the roof, low and heavy, leaves on it
  for (const x of [14, 161]) { A.beam([x, 40], [x, g], 7, { base: x < 88 ? 4.6 : 6.2, seed: x + 1 }); A.stones(rect(x - 5, g - 5, x + 5, g), { base: 5, bw: 6, bh: 5, seed: x }); A.beam([x, 58], [x + (x < 88 ? 14 : -14), 44], 4, { base: 5.4 }); }
  const rf = pg([[14, 10], [161, 10], [174, 46], [1, 46]]); A.shingles(rf, { ramp: 'roof', row: 6, w: 8, base: 5.4, seed: 9, gone: 0.05, k: (x, y) => (y - 28) * 0.03 + (x - 88) * 0.008 }); A.rim(rf); A.roofed && A.roofed(rf, 'roof'); const rd = rect(12, 7, 163, 11); A.rim(rd); A.planks(rd, { level: true, w: 5, base: 4, seed: 3, nails: false, len: 60 }); A.moss(rf, { h: 12, seed: 2, amt: 0.35, ramp: 'moss' });
  for (let k = 0; k < 60; k++) { const x = 8 + hh(k, 61) * 160, y = 13 + hh(k, 62) ** 0.6 * 32, t = 3.6 + hh(k, 63) * 2; if (A.has(round(x), round(y))) { A.set(x, y, 'crimson', t); A.set(x + 1, y, 'crimson', t + 1); A.set(x + 1, y + 1, 'ink', 3); } }
  A.grass(6, 170, g, { h: 5, seed: 5, ramp: 'grass', n: 0.5, base: 5.4 }); return A.frame();
}

// One grafted stock: a thick old stem cut off level, a young branch set into it and bound with cloth, forked in two.
function stock(kind, st) {
  const W = 72, H = 104, A = new Art(W, H), g = 100, cx = 36, dead = st === 2, wood = dead ? { ramp: 'stone', base: 6 } : S;
  for (const s of [-1, 1]) { A.beam([cx + s * 6, g - 6], [cx + s * 17, g + 1], 4, wood); A.beam([cx + s * 3, g - 4], [cx + s * 8, g + 2], 3, wood); }
  const stem = (x, y) => y >= 58 && y <= g && abs(x - cx - sin(y * 0.13) * 1.2) < 8 + Math.max(0, y - 86) * 0.42 + (nz(x * 0.3, y * 0.2, 7) - 0.5) * 1.6; stem.bb = [20, 58, 52, g]; A.rim(stem); A.fill(stem, wood.ramp, wood.base, (x, y) => (x - cx) * 0.18 + (sin((x + sin(y * 0.11) * 3) * 1.3) > 0.4 ? 1.1 : 0));
  const cut = oval(cx, 58, 8.6, 3.2); A.rim(cut); A.fill(cut, 'sand', dead ? 6 : 4.4, (x, y) => (floor(hypot(x - cx, (y - 58) * 2.6)) % 3 === 0 ? 1.4 : 0));
  if (st === 1) { // cut: a short stub with a bright slanting face, sap running down the stem
    const b = pg([[cx - 4, 58], [cx - 4, 48], [cx + 4, 42], [cx + 4, 58]]); A.rim(b); A.fill(b, 'shroud', 5, (x) => (x - cx) * 0.3); A.fill(pg([[cx - 4, 48], [cx + 4, 42], [cx + 4, 45], [cx - 4, 51]]), 'blood', 2.4); for (const [x, l] of [[-7, 22], [-4, 34], [-1, 16], [2, 30], [5, 12], [7, 24]]) for (let i = 0; i < l; i++) { A.set(cx + x + sin(i * 0.4 + x) * 0.6, 55 + i, 'blood', 3.4 + i / l * 1.6); if (i > l - 4) A.set(cx + x + 1, 55 + i, 'blood', 5); }
    A.fill(oval(cx, g - 1, 16, 3), 'blood', 5, (x, y) => (nz(x * 0.2, y, 3) > 0.6 ? -1.4 : 0)); }
  else {
    const lean = dead ? 5 : 0, L = [[-15, 30 + lean * 2], [15, 26 + lean * 2]]; A.beam([cx, 60], [cx, 44], 5.4, wood); for (const [x, y] of L) { A.beam([cx, 46], [cx + x * 0.7, (46 + y) / 2 - 3], 4, wood); A.beam([cx + x * 0.7, (46 + y) / 2 - 3], [cx + x, y - 10], 2.8, wood); A.beam([cx + x * 0.8, y + 2], [cx + x * 1.6, y - 4 + lean], 1.8, wood); }
    if (dead) { for (const [x, y] of [[-22, 26], [20, 22], [10, 34]]) A.beam([cx + x * 0.7, y + 12], [cx + x, y + 18], 1.4, wood); }
    else if (kind === 0) { crown(A, [[cx - 17, 24, 10, 1.4], [cx - 6, 14, 10, 0.2], [cx + 9, 13, 11, 0.4], [cx + 20, 24, 9, 1.6], [cx + 1, 26, 9, 1.2]], 21); for (const [x, y] of [[-23, 30], [-14, 34], [-5, 30], [6, 33], [14, 30], [24, 31], [-10, 20], [12, 19]]) { fruit(A, cx + x, y, true); A.set(cx + x, y - 3, 'ink', 1); } }
    else if (kind === 1) { crown(A, [[cx - 18, 19, 5, 1.2], [cx + 14, 12, 8, 0.6], [cx + 22, 19, 6, 1.6], [cx + 6, 8, 5, 0]], 5); // a robe drawn through the fork, sleeves tied round both arms of it
      const f = (x, y) => { const u = (y - 30) / 34; return u >= 0 && y < 66 - nz(x * 0.4, 2, 3) * 11 && abs(x - cx) < 6 + u * 6; }; f.bb = [20, 30, 52, 66]; A.rim(f); A.fill(f, 'blood', 5.4, (x, y) => sin((x - cx) * 0.9 + sin(y * 0.14) * 1.4) * 1.3 + (x - cx) * 0.12 + (y > 54 ? 0.9 : 0)); for (const s of [-1, 1]) { const q = pg([[cx + s * 4, 30], [cx + s * 14, 23], [cx + s * 18, 26], [cx + s * 15, 33], [cx + s * 6, 38]]); A.rim(q); A.fill(q, 'blood', 5.4 + s * 0.6, (x) => sin(x * 1.1)); for (let k = 0; k < 3; k++) A.set(cx + s * (15 + k), 24 + k, 'sand', 4); } A.fill(rect(cx - 9, 44, cx + 9, 46), 'sand', 4.6, (x) => ((x + 40) % 4 < 2 ? 0 : 1.4)); for (let i = 0; i < 9; i++) A.set(cx + 4, 47 + i, 'sand', 5); }
    else { crown(A, [[cx + 17, 13, 9, 0.6], [cx + 8, 8, 7, 0], [cx + 25, 20, 7, 1.6], [cx - 17, 21, 4, 1.4]], 9); // held up by iron: a chain wound round it and long nails driven through the join
      for (const [x, y, s] of [[-12, 30, -1], [9, 32, 1], [-4, 43, -1], [4, 47, 1], [-7, 66, -1], [7, 72, 1]]) { spike(A, cx + x, y, s); A.set(cx + x, y - 1, 'iron', 2); A.set(cx + x, y + 1, 'iron', 6); } chain(A, [cx - 9, 78], [cx + 10, 70], 9); chain(A, [cx - 9, 87], [cx + 11, 80], 9); chain(A, [cx - 5, 50], [cx + 13, 30], 9); for (let i = 0; i < 16; i++) { A.set(cx + 24, 26 + i, 'iron', 3.4 + (i % 3)); if (i % 3 === 1) A.set(cx + 25, 26 + i, 'iron', 6); } const w = pg([[cx + 21, 42], [cx + 28, 42], [cx + 30, 52], [cx + 19, 52]]); A.rim(w); A.fill(w, 'iron', 5, (x) => (x - cx - 24) * 0.4); }
  }
  // the binding: strips of cloth round the join, wax pressed into it
  const by = st === 1 ? 60 : 55; for (let k = 0; k < 4; k++) for (let x = -9; x <= 9; x++) for (let i = 0; i < 2; i++) { const y = by + k * 3 + i + round(x * (k % 2 ? 0.12 : -0.12)); if (A.has(cx + x, y)) A.set(cx + x, y, dead ? 'stone' : 'cloth', 4 + x * 0.14 + i * 1.2); } if (!dead) for (let i = 0; i < 6; i++) { A.set(cx - 6 + (i > 3), by + 10 + i, 'gold', 4); A.set(cx - 5, by + 9 + i * 0.6, 'gold', 5); }
  A.grass(cx - 18, cx + 18, g + 1, { h: 5, seed: kind * 3 + st, ramp: dead ? 'sand' : 'grass', base: 5.6 }); return A.frame();
}
export default { rare: { shed: () => [shed()], stock: () => [0, 1, 2].flatMap((k) => [0, 1, 2].map((s) => stock(k, s))) } };
