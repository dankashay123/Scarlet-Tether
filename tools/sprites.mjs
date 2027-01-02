// Draws every sprite in code and exports PNG sheets + JSON frame maps to
// assets/sprites/. No dependencies: `node tools/sprites.mjs`.
// Pass --preview <dir> to also write 5x-scaled previews for review.
//
// Shading model: each part is lit from the top-left using a surface normal
// (sphere, cylinder or bevel), mapped onto a 5-step hue-shifted ramp with a
// light ordered dither. Characters get a 1 px dark outline; tiles do not.
// Every pixel is checked against the master palette on export.
import { fall, FALLS } from './snow.mjs';
import { writeFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RGB, IDX, PALETTE, FINE, ramp } from './palette.mjs';
import { setRes, setInk } from './sdf.mjs';
import { setForm } from './ink.mjs';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { setModelK } from './sdf.mjs';
// Round 171: person-sized commons rendered bigger so they stand in proportion to the Saint (about 52 px head to
// feet). Keys are monster ids (a monster's own sheet, or its anims' prefix on a mon_ sheet); keep MON_K in index.html
// in step.
// Props too: 'sheet/anim' keys. Round 193: every prop and building draws at its final size (tools/models/build.mjs).
const PROP_K = {};
const upFrame = (f) => { if (!f || !f.lo) return f; const k = f.lo, w = f.w * k, h = f.h * k, px = new Int16Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = Math.floor(y / k) * f.w + Math.floor(x / k), t = f.px[j]; px[y * w + x] = f.hi && f.px0 && f.px0.length === f.px.length && t === f.px0[j] ? f.hi.px[Math.min(f.hi.h - 1, y) * f.hi.w + Math.min(f.hi.w - 1, x)] : t; } const o = { ...f, w, h, px, lo: 0, hi: null, px0: null }; if (f.ax != null) o.ax = f.ax * k; if (f.ay != null) o.ay = f.ay * k; return o; };
const MODEL_K = {};


// Round 192: everything is drawn on the fine 1 px grid with the ink finish (setInk in sdf.mjs), to match the pixel size
// and linework of the owner's own sprite sheets. The interface sheet keeps its softer finish.
const SOFT_SHEETS = new Set(['ui']);
setRes(1);
// v5: sculpted models (tools/sdf.mjs) replace hand-drawn animations by name.
const OVR = {};
for (const m of ['rival', 'saga', 'count', 'ends', 'saint', 'mendicant', 'anchoress', 'smith', 'smithfx', 'sling', 'slingfx', 'common', 'rare', 'elite', 'wardens', 'town', 'vael', 'townfolk', 'folk', 'roadfolk', 'opening', 'front', 'ways', 'dungeon', 'floor', 'vfx', 'props', 'chapel', 'weapon', 'square', 'pets', 'den', 'moor', 'fen', 'ash', 'salt', 'gore', 'hollow', 'wild', 'arena', 'bits', 'arrive', 'hazard', 'wounds', 'wilds', 'tarfolk', 'guests', 'night', 'hunt', 'tally', 'grave', 'orchard', 'orchfolk', 'orchwarden', 'trade', 'furnish', 'captive', 'masonry', 'rareroom', 'graftshed', 'planter', 'stick', 'wallwork', 'city', 'fire', 'inside', 'home', 'camp', 'gems', 'errand', 'kin', 'season', 'window', 'gaol', 'odd', 'omens', 'offer', 'tenant', 'graft', 'seam', 'port', 'places', 'rooms', 'maker', 'portal', 'portals', 'portals2', 'halos', 'muster', 'table', 'tablethings', 'relicpics', 'lift', 'tableloot', 'above', 'joist', 'fellow', 'hroom', 'houseroom', 'abovemore', 'trove']) {
  let set;
  try { set = (await import(`./models/${m}.mjs`)).default; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') console.warn(`models/${m}.mjs failed to load: ${e.message}`); continue; }
  for (const [sh, anims] of Object.entries(set)) OVR[sh] = { ...OVR[sh], ...anims };
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'sprites');

// Reverse map: palette index -> [rampName, step].
const STEP = {};
for (const [name, r] of Object.entries(FINE)) r.forEach((n, i) => { STEP[IDX[n]] = [name, i]; });

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

// ---------------------------------------------------------------- frames ---

class Frame {
  constructor(w, h, oy = 0) { this.w = w; this.h = h; this.oy = oy; this.px = new Int16Array(w * h).fill(-1); }
  get(x, y) { y += this.oy; return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.px[y * this.w + x]; }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y) + this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px[y * this.w + x] = typeof c === 'string' ? IDX[c] : c;
  }
  raw(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.px[y * this.w + x]; }
  // Paint a mask. shader(x, y) returns light 0..1 (1 = fully lit).
  paint(mask, rampName, shader = () => 0.5, { min = 0, max = 4, dither = 0.55 } = {}) {
    const r = ramp(rampName);
    for (const k of mask) {
      const [x, y] = k.split(',').map(Number);
      const t = Math.max(0, Math.min(1, shader(x, y)));
      // 9 fine steps; min/max are given in the 5 named steps.
      let i = Math.round((1 - t) * 8 + (bayer(x, y + this.oy) - 0.5) * dither * 1.6);
      i = Math.max(min * 2, Math.min(max * 2, i));
      this.set(x, y, r[i]);
    }
    return this;
  }
  // Shift already-painted pixels darker (+) or lighter (-) along their ramp.
  shift(mask, n) {
    for (const k of mask) {
      const [x, y] = k.split(',').map(Number);
      const c = this.get(x, y); if (c < 0 || !STEP[c]) continue;
      const [name, i] = STEP[c];
      this.set(x, y, FINE[name][Math.max(0, Math.min(8, i + n * 2))]);
    }
    return this;
  }
  outline(color = 'outline') {
    const o = IDX[color], add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.raw(x, y) !== -1) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = this.raw(x + dx, y + dy); if (c > -1 && c !== o) { add.push(y * this.w + x); break; } }
    }
    for (const i of add) this.px[i] = o;
    return this;
  }
  mirror() { const f = new Frame(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) f.px[y * this.w + x] = this.px[y * this.w + (this.w - 1 - x)]; return f; }
}

// ----------------------------------------------------------------- sheets ---

// Crop a frame to its pixels on even bounds; the anchor stays inside.
function trim(f) {
  let x0 = f.w, y0 = f.h, x1 = -1, y1 = -1;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y * f.w + x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return f;
  x0 = Math.min(x0, f.ax) & ~1; y0 = Math.min(y0, f.ay) & ~1;
  x1 = Math.max(x1, f.ax) + 1; y1 = Math.max(y1, f.ay) + 1;
  x1 = Math.min(f.w, x1 + ((x1 - x0) & 1)); y1 = Math.min(f.h, y1 + ((y1 - y0) & 1));
  const w = x1 - x0, h = y1 - y0, out = new Frame(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.px[y * w + x] = f.px[(y + y0) * f.w + x + x0];
  return Object.assign(out, { ax: f.ax - x0, ay: f.ay - y0 });
}

// Round 192: the sheets are drawn by one worker thread a core. Every worker walks the same list of sheets and claims the
// next free one (CLAIM, a shared array), so the main thread only gathers them, recolours the strata and writes the files.
// ONLY=props,floor node tools/sprites.mjs redraws just those sheets (and their strata copies) into the existing set.
const SOME = new Set((process.env.ONLY || '').split(',').filter(Boolean));
const CLAIM = isMainThread ? null : new Int32Array(workerData.claim); let CALL = 0, GOT = null;
if (isMainThread && !process.argv.includes('--audit')) {
  const claim = new SharedArrayBuffer(4 * 512); GOT = new Map();
  await Promise.all(Array.from({ length: Math.min(8, Math.max(1, availableParallelism())) }, () => new Promise((ok, bad) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { claim } });
    w.on('message', (m) => { const f = new Frame(m.w, m.h); f.px = m.px; GOT.set(m.name, { name: m.name, frame: f, json: m.json }); });
    w.on('error', bad); w.on('exit', (c) => (c ? bad(new Error(`worker exit ${c}`)) : ok()));
  })));
}
const AUDIT = process.argv.includes('--audit'); // round 234: only compares names, draws and writes nothing
function sheet(name, anims, extra = {}) {
  if (AUDIT) { const old = Object.keys(anims).filter((k) => !(OVR[name] && OVR[name][k])); if (old.length) console.log(`old art in ${name}: ${old.join(' ')}`); return { name, skip: true }; }
  if (SOME.size && !SOME.has(name)) return { name, skip: true };
  if (GOT) return GOT.get(name);
  if (CLAIM && Atomics.compareExchange(CLAIM, CALL++, 0, 1)) return { name };
  const s = drawSheet(name, anims, extra);
  if (CLAIM) { parentPort.postMessage({ name, w: s.frame.w, h: s.frame.h, px: s.frame.px, json: s.json }); for (const [k, f] of Object.entries(s.falls || {})) parentPort.postMessage({ name: k, w: f.w, h: f.h, px: f.px, json: null }); }
  return s;
}
// Round 203: things that stand on the ground end where the ground begins: the dark line under the foot is taken off (the
// game lays a shadow there, on whatever ground it is), so nothing looks cut out and stuck on.
const SEATED = new Set(['hall', 'props', 'loot', 'town', 'town2', 'street', 'moor', 'fen', 'ash', 'salt', 'arrive', 'hunt', 'arena', 'trade', 'wild', 'night', 'grave', 'orchard', 'graft', 'seam', 'captive', 'city', 'rare', 'home', 'camp', 'errand', 'kin', 'season', 'offer', 'port', 'den', 'maker', 'plant']);
const UNSEATED = /^(cagef|nestf|print|beds|bed|boards|chalk|coats|pane|rug|icon|gear|slot|legend|setitem|mythic|ingr|marms|aarms|coin|orb|key|vial|gem|rub|test|indul|tear|ember|wall|decor|pilaster|web|hangchain|quill|bait|sign)/;
function seat(f) {
  const px = f.px || (f.frame && f.frame.px); if (!px || !f.w) return f; const ink = IDX.outline, w = f.w, h = f.h; let foot = -1;
  for (let y = h - 1; y >= 0 && foot < 0; y--) for (let x = 0; x < w; x++) if (px[y * w + x] >= 0) { foot = y; break; }
  for (let x = 0; x < w; x++) { let y = foot; while (y >= 0 && px[y * w + x] < 0) y--; if (y < 0 || y < foot - 12) continue; if (px[y * w + x] === ink && y && px[(y - 1) * w + x] >= 0 && px[(y - 1) * w + x] !== ink) px[y * w + x] = -1; }
  return f;
}
const live = (f) => ({ ...(f.mv ? { mv: f.mv } : {}), ...(f.wicks && f.wicks.length ? { wick: f.wicks } : {}) });
// Pictures drawn with a lit candle or a small fire in a single frame: each cluster of flame colours is found, and the game
// burns a moving flame there.
const FLAMES = new Set(['arena/candlemass_tall', 'arena/candlemass_low', 'arena/charnelKing_tall', 'street/shrine_small', 'street/bunting_pole']);
const HOT = new Set(['ember0', 'ember1', 'ember2', 'gold0', 'white', 'ember0h', 'ember1h'].map((n) => IDX[n]).filter((n) => n !== undefined));
function flamesIn(f) {
  const { w, h, px } = f, seen = new Uint8Array(w * h), out = [];
  for (let k = 0; k < w * h; k++) { if (seen[k] || !HOT.has(px[k])) continue; const st = [k], c = []; seen[k] = 1; while (st.length) { const q = st.pop(); c.push(q); for (const d of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) { const r = q + d; if (r >= 0 && r < w * h && !seen[r] && HOT.has(px[r])) { seen[r] = 1; st.push(r); } } } if (c.length < 5) continue; const yb = Math.max(...c.map((q) => Math.floor(q / w))), row = c.filter((q) => Math.floor(q / w) >= yb - 1).map((q) => q % w); out.push([Math.round(row.reduce((a, b) => a + b, 0) / row.length), yb]); }
  return out;
}
const TRIM = /^(portal(?=_)|saint|mendicant|anchoress|smithw?|smithfx|sling|slingfx|folk|roadfolk|captive|rival|halos)(_|$)/, STRIPS = new Set([]); // STRIPS: sheets whose anims must lie in strips (none now)
function drawSheet(name, anims, extra = {}) {
  setInk(!SOFT_SHEETS.has(name)); setForm(name.startsWith('mon_') || name === 'hunt'); // round 198: monsters are shaded as one rounded body
  if (OVR[name]) { anims = { ...anims }; for (const [a, fn] of Object.entries(OVR[name])) { const k = PROP_K[`${name}/${a}`] || MODEL_K[name.startsWith('mon_') ? a.split('_')[0] : name] || 1; setModelK(k); try { anims[a] = fn().map(upFrame); } finally { setModelK(1); } } }
  if (SEATED.has(name)) for (const [a, fs] of Object.entries(anims)) if (!UNSEATED.test(a)) fs.forEach((f, i) => { fs[i] = seat(f); }); // round 203
  // Round 206: the moving parts of a picture become animations of their own (`<anim>~<frame>~<part>`), cropped, and the
  // frame lists where each goes (`mv`: [name, x, y, kind]) and where its candles burn (`wick`: [x, y]).
  for (const [a, fs] of Object.entries(anims)) fs.forEach((f, i) => {
    if (FLAMES.has(`${name}/${a}`) && !(fs.length > 1 && i)) f.wicks = flamesIn(f);
    if (!f.parts) return; if (anims[a] === fs) anims = { ...anims };
    f.mv = f.parts.map((p, k) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const q of p.fr) for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (q.px[y * q.w + x] >= 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const w = x1 - x0 + 1, h = y1 - y0 + 1, id = `${a}~${i}~${k}`; anims[id] = p.fr.map((q) => { const o = new Frame(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.px[y * w + x] = q.px[(y + y0) * q.w + x + x0]; return Object.assign(o, { ax: 0, ay: 0 }); }); return [id, x0, y0, p.kind]; });
  });
  // Monster frames are cropped to their pixels (on the 2x2 grid), keeping the feet anchor.
  if (name.startsWith('mon_')) for (const fs of Object.values(anims)) fs.forEach((f, i) => { if (f.ax !== undefined) fs[i] = trim(f); });
  // Round 244: so are all figures that stand on an anchor (the classes in every skin, the people, what a figure carries): most of their frames were empty air, kept in a phone's memory.
  else if (TRIM.test(name)) for (const [a, fs] of Object.entries(anims)) { if (fs.every((f) => f.ax !== undefined && !f.win)) anims[a] = fs.map((f) => { const q = trim(f), dx = f.ax - q.ax, dy = f.ay - q.ay; if (q === f || (!dx && !dy)) return q; if (f.mv) q.mv = f.mv.map(([n, x, y, ...r]) => [n, x - dx, y - dy, ...r]); if (f.wicks) q.wicks = f.wicks.map(([x, y, ...r]) => [x - dx, y - dy, ...r]); return q; }); }
  // Each animation is a strip of cells as wide as its widest frame; strips
  // are packed onto shelves so no sheet grows too tall for phone GPUs.
  const rows = Object.entries(anims);
  const cellW = rows.map(([, fs]) => Math.max(...fs.map((f) => f.w)));
  const cellH = rows.map(([, fs]) => Math.max(...fs.map((f) => f.h)));
  const stripW = rows.map(([, fs], r) => fs.length * cellW[r]);
  const area = stripW.reduce((a, w, r) => a + w * cellH[r], 0);
  // Round 220: monster frames are cropped, so each finds its own place (tallest first) instead of a cell as wide as its
  // anim's widest swing: the game keeps several copies of these sheets in memory.
  const loose = !STRIPS.has(name) ? rows.flatMap(([, fs], r) => fs.map((f, c) => ({ f, r, c }))).sort((a, b) => b.f.h - a.f.h || b.f.w - a.f.w || a.r - b.r || a.c - b.c) : null, spot = {};
  const W = loose ? Math.max(...loose.map((q) => q.f.w), Math.ceil(Math.sqrt(loose.reduce((a, q) => a + q.f.w * q.f.h, 0)) * 1.04 / 2) * 2) : Math.max(...stripW, Math.ceil(Math.sqrt(area) * 1.15 / 2) * 2);
  const at = []; let sx = 0, sy = 0, shelfH = 0;
  if (loose) for (const { f, r, c } of loose) { if (sx + f.w > W) { sx = 0; sy += shelfH; shelfH = 0; } spot[`${r}.${c}`] = [sx, sy]; sx += f.w; shelfH = Math.max(shelfH, f.h); }
  else rows.forEach((_, r) => { if (sx + stripW[r] > W) { sx = 0; sy += shelfH; shelfH = 0; } at.push([sx, sy]); sx += stripW[r]; shelfH = Math.max(shelfH, cellH[r]); });
  const H = sy + shelfH;
  const big = new Frame(W, H), falls = FALLS.includes(name) ? { [`${name}_s`]: new Frame(W, H), [`${name}_a`]: new Frame(W, H) } : null; // round 211: what a season lays on them
  const json = { image: `${name}.png`, ...extra, anims: {} };
  rows.forEach(([anim, frames], r) => {
    json.anims[anim] = frames.map((f, c) => {
      const [x0, oy] = loose ? spot[`${r}.${c}`] : [at[r][0] + c * cellW[r], at[r][1]];
      for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) big.px[(oy + y) * W + x0 + x] = f.px[y * f.w + x];
      if (falls) for (const k in falls) { const q = fall(anim, f, k.slice(-1)); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) falls[k].px[(oy + y) * W + x0 + x] = q.px[y * f.w + x]; }
      return f.ax !== undefined ? { x: x0, y: oy, w: f.w, h: f.h, ax: f.ax, ay: f.ay, ...live(f) } : { x: x0, y: oy, w: f.w, h: f.h, ...(f.win ? { win: f.win } : {}), ...live(f) };
    });
  });
  return { name, frame: big, json, falls };
}

// The order in which the first sheets keep their anims (round 211: the old hand-drawn art behind these names is gone; every
// one is drawn by a model set). A new anim or sheet needs no line here.
const ORDER = {
  saint: ['idle run dash', { anchorX: 17, anchorY: 45 }],
  hall: ['wall decor torch statue_saint statue_angel statue_knight skullcandle crate urn'],
  risen: ['walk attack', { anchorX: 12, anchorY: 26 }],
  gravewarden: ['walk attack', { anchorX: 17, anchorY: 35 }],
  tiles: ['carpet'],
  props: ['column statue sarcophagus urn bonepile candelabra candles'],
  fx: ['bolt impact burst splat smoke mound thurible flask link hook scourge'],
  ui: ['dash flask chain penance pause talk descend ring knob portrait'],
  town: ['cobble vestry forge stall tavern house odile hollis pell barkeep crier lamp fountain barrel crate anvil waystone'],
  town2: ['cathedral gate tall ruin mausoleum plush gallows cart brazier campfire tomb tree fence crow well board stocks pool kid kid2 peasant_walk peasant2_walk guard_walk penitent_walk priest_walk plushseller vane beggar'],
  mon_common: ['crawler_walk crawler_attack mourner_walk mourner_attack acolyte_walk acolyte_attack rat_walk rat_attack votary_walk votary_attack flagellant_walk flagellant_attack cherub_walk cherub_attack wisp_walk wisp_attack'],
  mon_rare: ['knight_walk knight_attack collector_walk collector_attack motherwax_walk motherwax_attack bishop_walk bishop_attack jailer_walk jailer_attack bellringer_walk bellringer_attack matron_walk matron_attack choirboy_walk choirboy_attack gravedigger_walk gravedigger_attack lantern_walk lantern_attack'],
  mon_elite: ['colossus_walk colossus_attack seraph_walk seraph_attack golem_walk golem_attack thrice_walk thrice_attack abbess_walk abbess_attack titan_walk titan_attack manymouthed_walk manymouthed_attack leviathan_walk leviathan_attack inquisitor_walk inquisitor_attack effigy_walk effigy_attack'],
  loot: ['wax bone tear feather spit ember violet blood frost bomb coffin coin gold globe item gate chest shrine imp pew altar maiden cage hangchain web skullwall water'],
};

// ================================================================= png ===

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(frame, scale = 1, bg = null) {
  const w = frame.w * scale, h = frame.h * scale;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const i = frame.px[Math.floor(y / scale) * frame.w + Math.floor(x / scale)];
      const o = y * (w * 4 + 1) + 1 + x * 4;
      if (i < 0) { if (bg) { raw[o] = bg[0]; raw[o + 1] = bg[1]; raw[o + 2] = bg[2]; raw[o + 3] = 255; } continue; }
      const rgb = RGB[i];
      if (!rgb) throw new Error(`off-palette pixel index ${i}`);
      raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2]; raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ================================================================ main ===

const sheets = Object.entries(ORDER).map(([n, [list, extra]]) => sheet(n, Object.fromEntries(list.split(' ').map((k) => [k, null])), extra));
// Sheets that exist only in a model set (e.g. floor, vfx, icons).
for (const name of Object.keys(OVR)) if (!sheets.some((s) => s.name === name)) sheets.push(sheet(name, {}));
if (!isMainThread) process.exit(0);
for (let i = sheets.length - 1; i >= 0; i--) if (sheets[i].skip) sheets.splice(i, 1);
// Stratum II, the Drowned Nave: the dungeon sheets again with their ramps
// swapped step for step, so every pixel stays on the palette.
// Flames burn blue (ember to holy).
const DROWN = { flag: 'teal', teal: 'slate', stone: 'slate', brick: 'moss', wood: 'shroud', sand: 'teal', ember: 'holy' };
// Per sheet: the chapel runner turns sea blue with pale trim.
// A target may be [ramp, shift] to move each step that many fine steps darker.
const DROWN_SHEET = { tiles: { crimson: ['sea', 3], gold: ['holy', 2] }, floor: { earth: ['teal', 1] }, hall: { earth: ['teal', 2] }, props: { earth: ['slate', 1] } }; // round 224: bricks take the stratum's colour too
const drownMap = (over = {}) => { const m = new Map(); for (const [from, to0] of Object.entries({ ...DROWN, ...over })) { const [to, k] = Array.isArray(to0) ? to0 : [to0, 0]; FINE[from].forEach((n, i) => m.set(IDX[n], IDX[FINE[to][Math.max(0, Math.min(8, i + k))]])); } return m; };
for (const name of ['hall', 'floor', 'props', 'tiles']) {
  const src = sheets.find((q) => q.name === name); if (!src) continue;
  const f = new Frame(src.frame.w, src.frame.h), drownIdx = drownMap(DROWN_SHEET[name]);
  for (let i = 0; i < f.px.length; i++) { const v = src.frame.px[i]; f.px[i] = drownIdx.has(v) ? drownIdx.get(v) : v; }
  sheets.push({ name: `${name}_d`, frame: f, json: { ...src.json, image: `${name}_d.png` } });
}
// Stratum III, the Ossuary Spire: pale bone and ash stone, soot-dark brick
// and timber, sickly green candle light. [to, shift] moves each step that
// many fine steps darker (+) so the floors stay calm behind the actors.
const OSSUARY = { flag: ['bone', 1], sand: ['cloth', 2], pot: ['bone', 1], stone: ['cloth', 3], teal: ['shroud', 0], slate: ['shroud', 1], brick: ['ink', 1], wood: ['shroud', 2], ember: ['flame', 0], moss: ['rot', 0], crimson: ['roof', 1], gold: ['sand', 0] };
// Per sheet: chapels get a cool grey floor and a bone runner in place of
// the warm flagstones and red carpet (ash grey with bone trim).
const OSS_SHEET = { floor: { flag: ['stone', 2], stone: ['stone', 3], earth: ['cloth', 2], wood: ['shroud', 1] }, hall: { flag: ['stone', 2], earth: ['shroud', 1] }, props: { earth: ['shroud', 1] }, tiles: { crimson: ['shroud', 2], gold: ['bone', 2] } };
const ossIdx = (over = {}) => { const m = new Map(); for (const [from, [to, k]] of Object.entries({ ...OSSUARY, ...over })) FINE[from].forEach((n, i) => m.set(IDX[n], IDX[FINE[to][Math.max(0, Math.min(8, i + k))]])); return m; };
for (const name of ['hall', 'floor', 'props', 'tiles']) {
  const src = sheets.find((q) => q.name === name); if (!src) continue;
  const map = ossIdx(OSS_SHEET[name]), f = new Frame(src.frame.w, src.frame.h);
  for (let i = 0; i < f.px.length; i++) { const v = src.frame.px[i]; f.px[i] = map.has(v) ? map.get(v) : v; }
  sheets.push({ name: `${name}_o`, frame: f, json: { ...src.json, image: `${name}_o.png` } });
}
// Round 185, Stratum IV, the Hollow Below: violet stone and ink-black timber under cold gold light. Loot keeps its own
// colours, as in the Ossuary.
const HOLLOW = { flag: ['violet', 4], stone: ['slate', 2], sand: ['slate', 1], pot: ['violet', 3], teal: ['violet', 2], slate: ['ink', 1], brick: ['ink', 2], wood: ['ink', 1], ember: ['gold', 0], moss: ['violet', 3], crimson: ['violet', 3], gold: ['gold', 0], bone: ['cloth', 2] };
const HOL_SHEET = { floor: { flag: ['slate', 2], earth: ['violet', 4] }, hall: { earth: ['violet', 3] }, props: { earth: ['violet', 3] }, tiles: { crimson: ['violet', 4], gold: ['gold', 2] } };
for (const name of ['hall', 'floor', 'props', 'tiles']) {
  const src = sheets.find((q) => q.name === name); if (!src) continue;
  const m = new Map(); for (const [from, [to, k]] of Object.entries({ ...HOLLOW, ...(HOL_SHEET[name] || {}) })) FINE[from].forEach((n, i) => m.set(IDX[n], IDX[FINE[to][Math.max(0, Math.min(8, i + k))]]));
  const f = new Frame(src.frame.w, src.frame.h);
  for (let i = 0; i < f.px.length; i++) { const v = src.frame.px[i]; f.px[i] = m.has(v) ? m.get(v) : v; }
  // Round 188: the Hollow Below's own touch on top of the recolour: the back wall's cap carries a violet trim. Round 193:
  // a few floor tiles have a long fine crack with a lit lip (the glowing seams are drawn by the game, `seamCells`).
  if (name === 'floor' || name === 'hall') {
    const W0 = f.w, put1 = (x, y, c) => { const i = y * W0 + x; if (f.px[i] >= 0) f.px[i] = c; }, put2 = (x, y, c) => { x &= ~1; y &= ~1; put1(x, y, c); put1(x + 1, y, c); put1(x, y + 1, c); put1(x + 1, y + 1, c); };
    const INK = IDX[FINE.ink[1]], LIP = IDX[FINE.violet[6]], TRIM = IDX[FINE.violet[6]], TRIM2 = IDX[FINE.violet[3]];
    const tiles = name === 'floor' ? Object.entries(src.json.anims).filter(([k]) => k !== 'water').flatMap(([, fr]) => fr) : (src.json.anims.slab || []);
    tiles.forEach((t, k) => { const hh = (i) => { let h = Math.imul((k * 374761393 + i * 668265263) | 0, 1274126177); h ^= h >>> 15; return (h >>> 0) / 4294967296; }; if (hh(0) > 0.12) return;
      let x = t.x + 3 + Math.floor(hh(1) * (t.w - 6)), y = t.y + 1; const d = hh(2) > 0.5 ? 1 : -1;
      for (let j = 0; j < t.h - 2 && y < t.y + t.h - 1; j++) { if (x < t.x + 1 || x > t.x + t.w - 3) break; put1(x, y, INK); if (hh(20 + j) > 0.5) put1(x + 1, y, LIP); if (hh(60 + j) > 0.3) y++; if (hh(100 + j) > 0.42) x += d; } });
    if (name === 'hall') for (const t of (src.json.anims.wall || []).slice(1, 2)) for (let x = t.x; x < t.x + t.w; x += 2) { put2(x, t.y + t.h - 4, TRIM); if ((x >> 1) % 4 === 0) put2(x, t.y + t.h - 2, TRIM2); }
  }
  sheets.push({ name: `${name}_h`, frame: f, json: { ...src.json, image: `${name}_h.png` } });
}
// Round 273, the House Above (stratum 6): Vael's dungeon turned over into bone-white rooms with black timber; the flames are black with a pale rim.
// The third value marks a flame.
const HOUSE = { flag: ['cloth', 3], stone: ['cloth', 3], sand: ['bone', 1], pot: ['cloth', 1], teal: ['slate', 2], slate: ['cloth', 3], brick: ['bone', 3], wood: ['slate', 5], ember: ['ink', 0, true], flame: ['ink', 0, true], moss: ['cloth', 4], crimson: ['crimson', 1], gold: ['gold', 1] };
const HOUSE_SHEET = { floor: { flag: ['cloth', 3], stone: ['cloth', 4], earth: ['shroud', 2], wood: ['shroud', 1] }, hall: { earth: ['shroud', 1] }, props: { earth: ['shroud', 1] }, tiles: { crimson: ['slate', 5], gold: ['crimson', 2] } };
for (const name of ['hall', 'floor', 'props', 'tiles']) {
  const src = sheets.find((q) => q.name === name); if (!src) continue; const m = new Map(), f = new Frame(src.frame.w, src.frame.h);
  for (const [from, [to, k, inv]] of Object.entries({ ...HOUSE, ...(HOUSE_SHEET[name] || {}) })) if (FINE[from]) FINE[from].forEach((n, i) => m.set(IDX[n], IDX[inv ? (i < 5 ? FINE.ink[1] : FINE.cloth[i - 4]) : FINE[to][Math.min(8, i + k)]]));
  for (let i = 0; i < f.px.length; i++) { const v = src.frame.px[i]; f.px[i] = m.has(v) ? m.get(v) : v; }
  sheets.push({ name: `${name}_u`, frame: f, json: { ...src.json, image: `${name}_u.png` } });
}
for (const n of FALLS) for (const k of ['_s', '_a']) if (GOT && GOT.has(n + k)) sheets.push({ name: n + k, frame: GOT.get(n + k).frame, json: null });
if (AUDIT) process.exit(0);
mkdirSync(OUT, { recursive: true });
const manifest = SOME.size ? { ...JSON.parse(readFileSync(join(OUT, 'sprites.json'), 'utf8')), palette: PALETTE } : { palette: PALETTE };
for (const s of sheets) {
  writeFileSync(join(OUT, `${s.name}.png`), png(s.frame));
  if (s.json) manifest[s.name] = s.json;
}
// Round 228: a number for each picture's content. The game puts it in the address, so a phone fetches only what has changed.
manifest.ver = Object.fromEntries(readdirSync(OUT).filter((f) => f.endsWith('.png')).sort().map((f) => [f.slice(0, -4), createHash('sha1').update(readFileSync(join(OUT, f))).digest('hex').slice(0, 8)]));
writeFileSync(join(OUT, 'sprites.json'), JSON.stringify(manifest));

const pi = process.argv.indexOf('--preview');
if (pi > 0) {
  const dir = process.argv[pi + 1];
  mkdirSync(dir, { recursive: true });
  for (const s of sheets) writeFileSync(join(dir, `${s.name}@5x.png`), png(s.frame, 5, [58, 52, 70]));
}
console.log(`wrote ${sheets.length} sheets to assets/sprites/`);
