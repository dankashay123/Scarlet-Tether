// Round 227: finds things in the pictures that hang on nothing.
// node tools/floaters.mjs [-v] [sheets]   (reads the built sheets; keep all three numbers at 0)
// 1. A moving part (rope, tag, cloth, bell) whose top touches nothing of the picture it belongs to.
// 2. A piece of a picture that stands free in the air, joined to nothing and not on the ground.
// 3. A candle's flame with no candle under it.
// FINE names pictures that are meant to be so (birds, smoke, sparks, loose pages, light).
import fs from 'node:fs'; import { png } from './readpng.mjs';
const J = JSON.parse(fs.readFileSync('assets/sprites/sprites.json', 'utf8')), V = process.argv.includes('-v'), ONLY = process.argv.slice(2).filter((a) => a !== '-v');
const SHEETS = ['hall', 'props', 'town', 'town2', 'loot', 'grave', 'folk', 'opening', 'street', 'moor', 'fen', 'ash', 'salt', 'port', 'wild', 'arena', 'arrive', 'night', 'hunt', 'trade', 'captive', 'rare', 'city', 'inside', 'home', 'camp', 'errand', 'kin', 'season', 'gaol', 'past', 'odd', 'offer', 'house', 'seam', 'rival'].filter((s) => J[s] && (!ONLY.length || ONLY.includes(s)));
const FINE = { wild: /^roots$/, arena: /_mark$/, arrive: /^(hay|well|hole|lectern|netheap)$/, hunt: /^sign_port$/, home: /^(chalk|strange)$/, past: /^names$/ }; // bursts, marks on the floor, chalk
const HANG = /^(hang|cloth|strand|bell|robe)$/, NEAR = 2, LEAST = 14;
const loose = [], free = [], flames = [];
for (const s of SHEETS) {
  const im = png(`assets/sprites/${J[s].image}`), A = J[s].anims;
  for (const [k, fr] of Object.entries(A)) {
    if (k.includes('~') || (FINE[s] && FINE[s].test(k))) continue;
    fr.forEach((f, i) => {
      const w = f.w, h = f.h, on = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (im.at(f.x + x, f.y + y)) on[y * w + x] = 1;
      const base = Uint8Array.from(on), has = (g, x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y * w + x];
      const parts = (f.mv || []).map(([id, px, py, kind]) => { const q = A[id][0], P = []; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (im.at(q.x + x, q.y + y)) { P.push([x + px, y + py]); if (x + px < w && y + py < h) on[(y + py) * w + x + px] = 1; } return { id, kind, P, py }; });
      for (const p of parts) { if (!HANG.test(p.kind)) continue; const top = p.P.filter((q) => q[1] <= p.py + 3); let ok = false; for (const [x, y] of top) for (let dy = -NEAR; dy <= NEAR && !ok; dy++) for (let dx = -NEAR; dx <= NEAR; dx++) if (has(base, x + dx, y + dy) || parts.some((o) => o !== p && o.py < p.py && o.P.some((q) => q[0] === x + dx && q[1] === y + dy))) { ok = true; break; }
        if (!ok) loose.push([s, p.id, p.kind, top[0]]); }
      for (const [x, y] of f.wick || []) { let ok = false; for (let dy = -1; dy < 4 && !ok; dy++) for (let dx = -1; dx < 2; dx++) if (has(on, x + dx, y + dy)) ok = true; if (!ok) flames.push([s, k, i, [x, y]]); }
      const seen = new Uint8Array(w * h), C = []; for (let k0 = 0; k0 < w * h; k0++) { if (!on[k0] || seen[k0]) continue; const st = [k0]; seen[k0] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; while (st.length) { const q = st.pop(), x = q % w, y = (q - x) / w; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (has(on, x + dx, y + dy) && !seen[(y + dy) * w + x + dx]) { seen[(y + dy) * w + x + dx] = 1; st.push((y + dy) * w + x + dx); } } C.push({ n, x0, x1, y0, y1 }); }
      if (C.length < 2) return; const low = Math.max(...C.map((c) => c.y1)); for (const c of C) if (c.n >= LEAST && c.y1 < low - 12 && c.n < Math.max(...C.map((o) => o.n))) free.push([s, k, i, c.n, [c.x0, c.y0, c.x1, c.y1]]);
    });
  }
}
for (const q of flames) console.log('a flame on nothing', ...q.map(String));
if (V || loose.length) for (const q of loose) console.log('hangs on nothing', ...q.map(String));
if (V) for (const q of free) console.log('free in the air ', ...q.map(String)); else { const by = {}; for (const q of free) (by[q[0]] ||= new Set()).add(q[1]); for (const s in by) console.log(s, [...by[s]].join(' ')); }
console.log(`hanging on nothing ${loose.length}, flames on nothing ${flames.length}, free in the air ${free.length}`); process.exitCode = loose.length + flames.length + free.length ? 1 : 0;
