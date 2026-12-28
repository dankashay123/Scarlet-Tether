// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round191.cjs <outDir> [WxH]
// Round 191: the Hollow Below's Warden music (decoded), the Hollow Saint's Codex card with its seam line (text fits),
// the batched shadows and particle glows in a crowd (photo), and HS.ERRS empty after a short auto descent.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const out = {};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: vw, height: vh } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r191-${n}-${vw}.png` });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1800);
  await p.evaluate(() => { HS.tut.on = false; HS.SAVE.tutorialDone = true; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.SAVE.lvl = 60; HS.DEV.god = true; HS.SAVE.god = 1; });
  out.music = await p.evaluate(async () => { const buf = await (await fetch('assets/audio/music_warden_hollow.mp3')).arrayBuffer(); const d = await new OfflineAudioContext(1, 44100, 44100).decodeAudioData(buf); return Math.round(d.duration); });
  out.codex = await p.evaluate(() => { HS.SAVE.trophies = { hollowSaint: { n: 1, st: { 12: 61 } } }; HS.openCodex(1, 'play'); const K = HS.game.codex, L = HS.codexLayout(); K.sel = L.list.findIndex((q) => q.id === 'hollowSaint'); K.page = Math.floor(K.sel / L.per); return HS.codexList(1).find((q) => q.id === 'hollowSaint').lines.filter(Boolean).length; });
  await p.waitForTimeout(400); await shot('codex'); out.codexProblems = await p.evaluate(() => HS.textProblems());
  await p.evaluate(() => { HS.game.state = 'play'; Object.assign(HS.game, { nextDiff: 11, nextStratum: 1, nextOmens: [], nextVigil: 0, nextCell: null, nextStory: null, nextRegion: null, nextMap: null }); HS.game.state = 'loading'; HS.game.loadT = 0; });
  for (let i = 0; i < 120 && !(await p.evaluate(() => HS.game.scene === 'wound' && HS.game.state === 'play')); i++) await p.waitForTimeout(100);
  await p.evaluate(() => { window.HS_AUTOSTIG = true; HS.game.run.auto = true; });
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(1500); await p.evaluate(() => { if (HS.game.state !== 'play') { HS.game.run.pending = 0; HS.game.dialog = null; HS.game.state = 'play'; } }); }
  await shot('crowd'); out.errs = await p.evaluate(() => (HS.ERRS || []).length);
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', errs.length, errs);
  await b.close();
})();
