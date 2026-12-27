// Reads one of our own PNG sheets: { w, h, at(x, y) }, at gives 0 for clear, else the colour + 1.
import fs from 'node:fs'; import zlib from 'node:zlib';
export function png(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, type, pal, trns; const id = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; } else if (t === 'PLTE') pal = d; else if (t === 'tRNS') trns = d; else if (t === 'IDAT') id.push(d); p += n + 12; }
  const bpp = { 6: 4, 3: 1, 2: 3 }[type], raw = zlib.inflateSync(Buffer.concat(id)), st = w * bpp, o = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let x = 0; x < st; x++) { const a = x >= bpp ? o[y * st + x - bpp] : 0, u = y ? o[(y - 1) * st + x] : 0, c = x >= bpp && y ? o[(y - 1) * st + x - bpp] : 0, q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); o[y * st + x] = raw[y * (st + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]; } }
  return { w, h, at: (x, y) => { const i = (y * w + x) * bpp; if (bpp === 1) { const k = o[i], A = trns && k < trns.length ? trns[k] : 255; return A ? (pal[k * 3] << 16 | pal[k * 3 + 1] << 8 | pal[k * 3 + 2]) + 1 : 0; } return bpp === 4 && !o[i + 3] ? 0 : (o[i] << 16 | o[i + 1] << 8 | o[i + 2]) + 1; } };
}
