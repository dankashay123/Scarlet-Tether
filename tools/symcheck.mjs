// Round 198: lists every icon that is not the same on both sides (the owner's rule), or not centred in its frame.
// node tools/symcheck.mjs [-v]   (reads the built sheets; keep it at 0)
import fs from 'node:fs'; import { png } from './readpng.mjs';
const J = JSON.parse(fs.readFileSync('assets/sprites/sprites.json', 'utf8'));
// Things that point one way by meaning: shots in flight, the play triangle.
const SKIP = { ui: /^(resume|auto_play|portrait.*|tile_resume)$/, loot: /^(wax|bone|tear|feather|spit|ember|violet|blood|frost|bomb|coffin|gate|chest|shrine|imp|pew|altar|maiden|cage|hangchain|web|skullwall|water)$/ }; // and the loot sheet's old props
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
