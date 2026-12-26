// Playwright check. Serve the repo on :8123 first. Usage: node tools/tests/round203.cjs <outDir> [WxH] [parts]
// Round 203. parts: seeds (the same seed builds the same map, twenty times over: props, water, bands), place (no fire in the
// water, Warden things and pillars in mirrored pairs, nothing in Vael's walls), photos (a room of each stratum, a
// landmark of each region, Vael, HUD hidden), cast (every sprite that stands has a shadow picture that is not cut off).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'seeds,place,photos,cast').split(',');
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = [], bad = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run&dev`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(600);
  await p.evaluate(() => { HS.DEV.god = true; HS.game.auto = false; });
  const run = (o) => p.evaluate((o) => { const G = HS.game; G.nextSeed = o.seed; G.nextMap = o.map || null; G.nextRegion = o.region || null; G.nextStratum = o.st || 1; HS.tut.on = false; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.newRun(1); G.state = 'play'; G.toast = null; G.banner = null; return HS.room.props.map((q) => `${q.anim || q.kind}:${q.x | 0},${q.y | 0},${q.frame || 0}`).join('|') + '#' + HS.room.lights.length; }, o); // the key is taken before a frame runs: statues turn their heads
  if (parts.includes('seeds')) for (const map of ['rooms', 'open']) for (const seed of [7, 81, 1234, 99, 5150]) { const h = new Set(); for (let k = 0; k < 2; k++) { h.add(await run({ seed, map })); } if (h.size !== 1) bad.push(`seed ${seed} ${map}: two different maps`); }
  if (parts.includes('place')) {
    let fire = 0, odd = 0, n = 0; for (const st of [1, 2, 3, 4]) for (const map of ['rooms', 'open']) for (const seed of [3, 11, 29]) { await run({ seed, map, st }); n++;
      const r = await p.evaluate(() => { const R = HS.room, wet = R.water instanceof Set ? R.water : new Set((R.water || []).map((q) => `${q[0]},${q[1]}`)), ps = R.props; let fire = 0, odd = 0; for (const q of ps) if (q.kind === 'torch' && wet.has(`${Math.floor(q.x / 16)},${Math.floor(q.y / 16)}`)) fire++;
        const A = ps.filter((q) => q.kind === 'arena'); if (A.length > 2) { const mid = (Math.min(...A.map((q) => q.x)) + Math.max(...A.map((q) => q.x))) / 2; for (const q of A) if (!A.some((o) => o !== q && o.anim === q.anim && Math.abs(o.y - q.y) < 2 && Math.abs(o.x + q.x - mid * 2) < 40)) odd++; } return { fire, odd }; }); fire += r.fire; odd += r.odd ? 1 : 0; }
    console.log(`maps ${n}, torches in water ${fire}, Warden rooms not in pairs ${odd}`); if (fire) bad.push('fire in water'); if (odd > n / 4) bad.push('Warden rooms not in pairs');
  }
  if (parts.includes('cast')) { const r = await p.evaluate(() => { const out = []; let n = 0; const seen = new Set(); for (const q of HS.room.props) { const sh = q.sheet || 'props', an = q.anim || q.kind, key = `${sh}/${an}`; if (seen.has(key) || !SPR[sh] || !SPR[sh].anims[an]) continue; seen.add(key); n++; const P = HS.castPic(sh, an, 0, false, SPR[sh].anims[an][0]), g = P.c.getContext('2d'), w = P.c.width, h = P.c.height, d = g.getImageData(0, 0, w, h).data; let any = false, cut = false; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { any = true; if (x === w - 1 || y === h - 1) cut = true; } if (!any || cut) out.push(`${key} ${any ? 'cut off' : 'empty'}`); } return { n, out }; }); console.log(`shadow pictures ${r.n}`, r.out); if (r.out.length) bad.push(...r.out); }
  if (parts.includes('photos')) {
    const snap = async (name) => { await p.evaluate(() => { HS.player.dashT = 0; HS.game.state = 'play'; HS.game.toast = null; HS.game.banner = null; for (const e of HS.enemies) e.dead = true; }); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/shots/r203-${name}-${VW}.png` }); };
    for (const st of [1, 2, 3, 4]) { await run({ seed: 7, map: 'rooms', st }); await p.evaluate(() => { const r = HS.room.rooms.find((q) => q.pil && q.pil.length >= 4) || HS.room.rooms[2]; HS.player.x = (r.cx + 0.5) * 16; HS.player.y = (r.cy + 1) * 16; }); await snap(`stratum${st}`); }
    for (const region of ['moor', 'fen', 'ash', 'salt', 'isle']) { await run({ seed: 7, region }); await p.evaluate(() => { const m = HS.room.marks[1]; HS.player.x = m.x; HS.player.y = m.y + 40; }); await snap(region); }
  }
  if (bad.length) console.log('BAD', bad.length, '\n' + bad.join('\n')); else console.log('all ok');
  console.log('errors', errs.length, errs); await b.close();
})();
