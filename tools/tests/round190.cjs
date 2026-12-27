// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round190.cjs <outDir> [WxH]
// Round 190: the Hollow Below's own music (decoded, picked in Stratum IV), the Hollow Saint's last phase making the
// floor's seams erupt (telegraphed circles along a seam near the Saint; photos), the fen's reeds in clumps (photo).
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const out = {};
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: vw, height: vh } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r190-${n}-${vw}.png` });
  const until = async (fn, a, n = 200) => { for (let i = 0; i < n && !(await p.evaluate(fn, a)); i++) await p.waitForTimeout(100); };
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1800);
  await p.evaluate(() => { HS.tut.on = false; HS.SAVE.tutorialDone = true; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 29; HS.SAVE.lvl = 60; HS.DEV.god = true; HS.SAVE.trackFold = true; });
  out.music = await p.evaluate(async () => { const buf = await (await fetch('assets/audio/music_hollow.mp3')).arrayBuffer(); const d = await new OfflineAudioContext(1, 44100, 44100).decodeAudioData(buf); return Math.round(d.duration); });
  await p.evaluate(() => { HS.game.state = 'play'; Object.assign(HS.game, { nextDiff: 11, nextStratum: 4, nextOmens: [], nextVigil: 0, nextCell: null, nextStory: null, nextRegion: null, nextMap: 'rooms' }); HS.game.state = 'loading'; HS.game.loadT = 0; });
  await until(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.game.run.stratum === 4); await p.waitForTimeout(900);
  out.track = await p.evaluate(() => HS.game.music);
  out.seams = await p.evaluate(async () => { HS.game.run.level = 99; for (const e of HS.enemies) e.dead = true; HS.game.toll.v = HS.game.toll.max; HS.game.toll.done = true; HS.spawnWarden('hollowSaint'); await new Promise((r) => setTimeout(r, 2400)); HS.game.dialog = null; HS.game.state = 'play';
    const w = HS.game.warden; HS.player.x = w.x - 40; HS.player.y = w.y + 30; w.hp = w.maxHp * 0.28; const h0 = HS.hazards.filter((h) => h.style === 'seam').length; await new Promise((r) => setTimeout(r, 2200)); return { phase: w.phase, before: h0, seamHazards: HS.hazards.filter((h) => h.style === 'seam').length }; });
  await shot('seams');
  await p.waitForTimeout(700); await shot('seams-burst');
  await p.evaluate(() => { HS.game.warden = null; for (const e of HS.enemies) e.dead = true; HS.game.state = 'play'; HS.travelRegion('fen'); }); await until(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.room && HS.room.region === 'fen'); await p.waitForTimeout(700);
  await p.evaluate(() => { for (const e of HS.enemies) e.dead = true; HS.game.banner = null; const m = HS.room.marks.find((q) => q.kind === 'reeds') || HS.room.marks[1]; HS.player.x = m.x; HS.player.y = m.y + 40; }); await p.waitForTimeout(700); await shot('fen-reeds');
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', errs.length, errs);
  await b.close();
})();
