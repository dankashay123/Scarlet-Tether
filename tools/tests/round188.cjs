// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round188.cjs <outDir> [WxH]
// Round 188: Vael's calmer ground (photos at the forge yard and the market), the Ashfields' stubble, the Hollow Below's
// glowing seams and empty robes (room and open maps), the Ossuary floor, Our Lady of Nails' health.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const out = {};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: vw, height: vh } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r188-${n}-${vw}.png` });
  const until = async (fn, a, n = 200) => { for (let i = 0; i < n && !(await p.evaluate(fn, a)); i++) await p.waitForTimeout(100); };
  const clear = () => p.evaluate(() => { for (const e of HS.enemies) e.dead = true; HS.game.banner = null; HS.game.dialog = null; if (HS.game.state !== 'play') HS.game.state = 'play'; });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1800);
  await p.evaluate(() => { HS.tut.on = false; HS.SAVE.tutorialDone = true; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.SAVE.lvl = 60; HS.DEV.god = true; HS.SAVE.trackFold = true; });
  out.lady = await p.evaluate(() => HS.MON.ladyOfNails.hp);
  // 1. Vael.
  for (const [n, f] of [['forge', (S0) => S0.find((s) => s.id === 'forge')], ['square', () => ({ x: HS.TOWN_SQ.x, y: HS.TOWN_SQ.y + 60 })]]) {
    await p.evaluate((k) => { const S0 = HS.SITES.find((s) => s.id === k); if (S0 && S0.x) { HS.player.x = S0.x; HS.player.y = HS.room.top * 16 + (S0.dy || 0) + 60; } else { HS.player.x = HS.TOWN_SQ.x + 60; HS.player.y = HS.TOWN_SQ.y + 80; } }, n === 'forge' ? 'forge' : '-');
    await p.waitForTimeout(700); await clear(); await shot(`vael-${n}`);
  }
  // 2. The Ashfields.
  await p.evaluate(() => { HS.game.state = 'play'; HS.travelRegion('ash'); }); await until(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.room && HS.room.region === 'ash'); await p.waitForTimeout(700); await clear(); await shot('ash');
  // 3. The Hollow Below (both map kinds) and the Ossuary.
  out.hollow = {};
  for (const [st, kind] of [[4, 'rooms'], [4, 'open'], [3, 'open']]) {
    await p.evaluate(([s, k]) => { HS.game.state = 'play'; Object.assign(HS.game, { nextDiff: 11, nextStratum: s, nextOmens: [], nextVigil: 0, nextCell: null, nextStory: null, nextRegion: null, nextMap: k }); HS.game.state = 'loading'; HS.game.loadT = 0; }, [st, kind]);
    await until((s) => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.game.run.stratum === s && !HS.room.region, st); await p.waitForTimeout(600);
    if (st === 4) out.hollow[kind] = await p.evaluate(() => (HS.room.veins || []).length);
    await p.evaluate(() => { const r = HS.room.rooms[2] || HS.room.rooms[1]; HS.player.x = r.cx * 16 + 8; HS.player.y = r.cy * 16 + 8; }); await p.waitForTimeout(700); await clear(); await shot(`s${st}-${kind}`);
  }
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', errs.length, errs);
  await b.close();
})();
