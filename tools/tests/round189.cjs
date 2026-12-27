// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round189.cjs <outDir> [WxH]
// Round 189: the Hollow Below's own floor (cracked glass) and wall trim, the Hollow Saint rising out of the seams
// (new seams under it, the flare), the fen and Abbey Isle shores (photos), the Ossuary at a small phone with foes.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const out = {};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: vw, height: vh } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r189-${n}-${vw}.png` });
  const until = async (fn, a, n = 200) => { for (let i = 0; i < n && !(await p.evaluate(fn, a)); i++) await p.waitForTimeout(100); };
  const clear = () => p.evaluate(() => { for (const e of HS.enemies) e.dead = true; HS.game.banner = null; HS.game.dialog = null; if (HS.game.state !== 'play') HS.game.state = 'play'; });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1800);
  await p.evaluate(() => { HS.tut.on = false; HS.SAVE.tutorialDone = true; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.SAVE.lvl = 60; HS.DEV.god = true; HS.SAVE.trackFold = true; });
  // 1. The Hollow Below and the Hollow Saint rising out of its seams.
  await p.evaluate(() => { HS.game.state = 'play'; Object.assign(HS.game, { nextDiff: 11, nextStratum: 4, nextOmens: [], nextVigil: 0, nextCell: null, nextStory: null, nextRegion: null, nextMap: 'rooms' }); HS.game.state = 'loading'; HS.game.loadT = 0; });
  await until(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.game.run.stratum === 4); await p.waitForTimeout(800); await clear(); await shot('hollow-floor');
  out.rise = await p.evaluate(async () => { HS.game.run.level = 99; const v0 = (HS.room.veins || []).length; HS.game.toll.v = HS.game.toll.max; HS.game.toll.done = true; HS.spawnWarden('hollowSaint'); const v1 = HS.room.veins.length; return { before: v0, after: v1, flare: !!HS.room.seamFlare }; });
  await p.waitForTimeout(500); await p.evaluate(() => { HS.game.dialog = null; HS.game.state = 'play'; const w = HS.game.warden; HS.player.x = w.x - 70; HS.player.y = w.y + 20; }); await p.waitForTimeout(400); await shot('hollow-rise');
  // 2. The shores.
  for (const id of ['fen', 'isle']) {
    await p.evaluate((r) => { HS.game.warden = null; HS.game.state = 'play'; HS.travelRegion(r); }, id);
    await until((r) => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.room && HS.room.region === r, id); await p.waitForTimeout(600);
    await p.evaluate(() => { const m = HS.room.marks[2] || HS.room.marks[0]; HS.player.x = m.x; HS.player.y = m.y + 50; }); await p.waitForTimeout(500); await clear(); await shot(`shore-${id}`);
  }
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', errs.length, errs);
  await b.close();
})();
