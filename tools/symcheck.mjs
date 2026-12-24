// Round 198: lists every icon that is not the same on both sides (the owner's rule), or not centred in its frame.
// node tools/symcheck.mjs [-v]   (reads the built sheets; keep it at 0)
import fs from 'node:fs'; import zlib from 'node:zlib';
const J = JSON.parse(fs.readFileSync('assets/sprites/sprites.json', 'utf8'));
// Things that point one way by meaning: shots in flight, the play triangle.
const SKIP = { ui: /^(resume|auto_play|portrait.*|tile_resume)$/, loot: /^(wax|bone|tear|feather|spit|ember|violet|blood|frost|bomb|coffin|gate|chest|shrine|imp|pew|altar|maiden|cage|hangchain|web|skullwall|water)$/ }; // and the loot sheet's old props
function png(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, type, pal, trns; const id = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; } else if (t === 'PLTE') pal = d; else if (t === 'tRNS') trns = d; else if (t === 'IDAT') id.push(d); p += n + 12; }
  const bpp = { 6: 4, 3: 1, 2: 3 }[type], raw = zlib.inflateSync(Buffer.concat(id)), st = w * bpp, o = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let x = 0; x < st; x++) { const a = x >= bpp ? o[y * st + x - bpp] : 0, u = y ? o[(y - 1) * st + x] : 0, c = x >= bpp && y ? o[(y - 1) * st + x - bpp] : 0, q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); o[y * st + x] = raw[y * (st + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]; } }
  return { w, h, at: (x, y) => { const i = (y * w + x) * bpp; if (bpp === 1) { const k = o[i], A = trns && k < trns.length ? trns[k] : 255; return A ? (pal[k * 3] << 16 | pal[k * 3 + 1] << 8 | pal[k * 3 + 2]) + 1 : 0; } return bpp === 4 && !o[i + 3] ? 0 : (o[i] << 16 | o[i + 1] << 8 | o[i + 2]) + 1; } };
}
let bad = 0, n = 0; const out = {};
for (const s of ['ui', 'loot', 'wounds', 'gems']) {
  const im = png(`assets/sprites/${s}.png`);
  for (const [k, fr] of Object.entries(J[s].anims)) {
    if (SKIP[s] && SKIP[s].test(k)) continue;
    fr.forEach((f, i) => { n++; let d = 0, on = 0, x0 = 1e9, x1 = -1; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = im.at(f.x + x, f.y + y); if (c) { on++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
      for (let y = 0; y < f.h; y++) for (let x = x0; x <= x1; x++) if (im.at(f.x + x, f.y + y) !== im.at(f.x + x0 + x1 - x, f.y + y)) d++;
      if (d) { bad++; (out[s] = out[s] || []).push(`${k}${fr.length > 1 ? i : ''}:${Math.round(d / on * 100)}%`); } });
  }
}
for (const s in out) console.log(s, out[s].join(' ')); console.log(`icons ${n}, not mirrored ${bad}`); process.exitCode = bad ? 1 : 0;
