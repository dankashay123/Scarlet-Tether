// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/places.cjs <outDir> [regions] [marks] [WxH]
// Round 219: a wide look at the regions without the HUD, the foes or the Saint: every landmark (and the camp) in one picture each,
// one art pixel to one pixel, far more of the ground in view than on a phone. SEASON=0..3 holds a season (snow, flood, candles,
// ash; without it none lies on the land), SEED= another map, ROAD=n adds n places along the main road, WHOLE=1 the whole map.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], IDS = (process.argv[3] || 'moor,fen,ash,salt,isle,port').split(','), ONLY = process.argv[4] ? process.argv[4].split(',') : null, [vw, vh] = (process.argv[5] || '1100x620').split('x').map(Number);
const SEASON = process.env.SEASON ?? null, SEED = +(process.env.SEED || 4000), ROAD = +(process.env.ROAD || 0), TAG = process.env.TAG || (SEASON == null ? 'plain' : 's' + SEASON);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all(IDS.map(async (id) => {
    const p = await (await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction('window.HS && HS.room && HS.player', null, { timeout: 60000 });
    await p.evaluate(`T.viewH = ${vh}; resize(); HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.DEV.god = true; HS.SAVE.god = 1; renderHud = () => {}; renderBanner = () => {}; drawPlayer = () => {}; updateCrossbow = () => {}; ${SEASON == null ? 'HS.SAVE.homecoming = HS.SAVE.ending = 1; seasonNow = () => ({ S: { id: "none" }, n: 0, left: 9 }); dressRegion = (id) => { plainTown(); return null; };' : `HS.setSeason(${SEASON});`} if (typeof renderSlip === 'function') renderSlip = () => {};`);
    await p.evaluate(`(async () => { const S0 = regionSeason('${id}'); if (S0 && S0.fall) await seasonArt(S0.fall, FALL_OUT['${id}']); })()`);
    await p.evaluate(`Object.assign(HS.game, { nextRegion: '${id}', nextStory: null, nextSeed: ${SEED}, nextStratum: 1, nextDiff: 3, nextHard: false }); HS.newRun(); HS.game.state = 'play'; room.stormK = 0; room.weatherK = 0.4;`);
    const at = await p.evaluate(`(() => { const o = [['camp', (room.start.cx + 0.5) * 16, (room.start.cy + 0.5) * 16], ...room.marks.map((m) => [m.kind, m.r.cx * 16, m.r.cy * 16])]; const M = room.rooms.filter((r) => r.main && !room.marks.some((m) => m.r === r)); for (let i = 0; i < ${ROAD}; i++) { const r = M[Math.floor((i + 0.5) / ${ROAD || 1} * M.length)]; if (r) o.push(['road' + i, r.cx * 16, r.cy * 16]); } for (const m of room.marks) m.found = true; return o; })()`);
    if (process.env.WHOLE) { const d = await p.evaluate(`(() => { const c = document.createElement('canvas'), k = 0.5; c.width = room.pw * k; c.height = room.ph * k; const x = c.getContext('2d'); x.scale(k, k); x.drawImage(roomCanvas, 0, 0); for (const q of room.props.slice().sort((a, b) => a.y - b.y)) { const f = frameOf(q.sheet, q.anim, q.frame || 0), ax = f.ax ?? f.w / 2, ay = f.ay ?? f.h - 1; x.save(); x.translate(q.x, q.y); if (q.flip) x.scale(-1, 1); x.drawImage(IMG[q.sheet], f.x, f.y, f.w, f.h, -ax, -ay, f.w, f.h); x.restore(); } return c.toDataURL(); })()`); require('fs').writeFileSync(`${S}/shots/${id}-${TAG}-whole.png`, Buffer.from(d.split(',')[1], 'base64')); }
    for (const [k, x, y] of at) { if (ONLY && !ONLY.includes(k)) continue;
      await p.evaluate(`for (const e of enemies) e.dead = true; HS.player.x = ${x}; HS.player.y = ${y}; HS.game.dialog = null; if (HS.game.state !== 'play') HS.game.state = 'play';`); await p.waitForTimeout(450); await p.evaluate(`for (const e of enemies) e.dead = true; HS.game.state = 'play'; HS.game.guide = null;`); await p.waitForTimeout(80);
      await p.screenshot({ path: `${S}/shots/${id}-${TAG}-${k}.png` }); }
  }));
  console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
