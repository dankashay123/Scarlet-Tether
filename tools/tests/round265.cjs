// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: [HERO=saint] node tools/tests/round265.cjs <outDir> [WxH] [parts] [skins]
// Round 265, the premium skins drawn anew. Parts:
//   look: each skin in play: standing, running, dashing both ways, in a fight (a strip a skin: skins-<class>-<skin>-<n>.png)
//   mix: music against fights as a phone speaker plays them (350 Hz and up), ids are places s1..s5 or regions: the music's level, the blows', how often the music goes under
//   shop: each skin's page in the shop (text and photo)
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'look,shop').split(','), HERO = process.env.HERO || 'saint';
const IDS = (process.argv[5] || 'enlightened,void,psychedelic,dread,radiant,divine,demonic').split(',');
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const errs = [];
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(800); await p.mouse.click(300, 200);
  await p.evaluate((hero) => { window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; HS.SAVE.lvl = 60; HS.SAVE.hero = hero; HS.SAVE.pskins = HS.PSKINS.map((k) => k.id); HS.SAVE.pskin = null; HS.game.nextYard = false; HS.game.nextStratum = 1; HS.game.nextDiff = 2; HS.game.nextOmens = []; HS.game.nextVigil = 0; HS.newRun(); HS.game.state = 'play'; HS.game.god = true; }, HERO);
  await p.waitForTimeout(500);
  const clip = () => p.evaluate(() => { const r = document.getElementById('screen').getBoundingClientRect(), k = r.width / HS.W, P = HS.player, sx = (P.x - HS.cam.x) * k + r.left, sy = (P.y - HS.cam.y) * k + r.top; return { x: Math.max(0, Math.min(innerWidth - 200, sx - 100)), y: Math.max(0, Math.min(innerHeight - 170, sy - 115)), width: 200, height: 170 }; });
  for (const id of PARTS.includes('look') ? IDS : []) {
    await p.evaluate(async (id) => { HS.SAVE.pskin = id; HS.enemies.length = 0; for (let i = 0; i < 100 && HS.saintSheet && !HS.saintSheet().endsWith(id); i++) await new Promise((r) => setTimeout(r, 50)); }, id); await p.waitForTimeout(700);
    let n = 0; const shot = async () => p.screenshot({ path: `${S}/shots/skins-${HERO}-${id}-${n++}.png`, clip: await clip() });
    const key = { r: 'KeyD', l: 'KeyA' };
    await shot(); await p.waitForTimeout(450); await shot();
    await p.keyboard.down(key.r); await p.waitForTimeout(260); await shot(); await p.keyboard.up(key.r);
    await p.keyboard.down(key.l); await p.waitForTimeout(200); await p.keyboard.press('Space'); await p.waitForTimeout(70); await shot(); await p.waitForTimeout(400); await p.keyboard.up(key.l);
    await p.evaluate(() => { const P = HS.player; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, e = HS.spawnMonster('risen', P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 42, { room: HS.game.curRoom.id }); e.state = 'move'; e.spawnDelay = 0; e.hp = e.max = 1e6; } });
    await p.waitForTimeout(500); await shot(); await p.waitForTimeout(260); await shot();
  }
  if (PARTS.includes('mix')) for (const id of (process.argv[5] || 's1,s2,s3,s4,s5,moor,fen,ash,salt,port').split(',')) {
    const r = await p.evaluate(async (id) => { const A = HS.AUDIO, wait = (t) => new Promise((q) => setTimeout(q, t)); A.unlock(); HS.SAVE.pskin = null; HS.game.nextStratum = id[0] === 's' && id.length === 2 ? +id[1] : 1; HS.game.nextRegion = id.length === 2 ? null : id; HS.newRun(); HS.game.state = 'play'; HS.game.god = true;
      for (let i = 0; i < 100 && !A.has('sting_warden'); i++) await wait(100); await wait(1500); for (const [n, t] of Object.entries(A.tracks)) if (t.on && n.startsWith('music_')) t.el.currentTime = 40; /* past the quiet opening of the piece */ await wait(2500);
      const tap = (n) => { const f = A.ctx.createBiquadFilter(), g = A.ctx.createBiquadFilter(), a = A.ctx.createAnalyser(); f.type = g.type = 'highpass'; f.frequency.value = g.frequency.value = 350; a.fftSize = 4096; n.connect(f); f.connect(g); g.connect(a); return a; }, M = tap(A.dipG), O = tap(A.out), B = new Float32Array(4096), lv = (a) => { a.getFloatTimeDomainData(B); let s = 0; for (const v of B) s += v * v; return s / 4096; };
      const go = async (secs, fight) => { const R = [], end = performance.now() + secs * 1000; let n = 0; while (performance.now() < end) { if (fight && n++ % 5 === 0) { const P = HS.player; P.hp = P.maxHp; if (HS.game.state !== 'play') { HS.game.state = 'play'; HS.game.stig = null; } let near = 0; for (const e of HS.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 130) near++; for (; near < 14; near++) { const a = Math.random() * 6.3, e = HS.spawnMonster(['risen', 'crawler', 'acolyte', 'flagellant'][near % 4], P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 60, { room: HS.game.curRoom.id }); e.state = 'move'; e.spawnDelay = 0; } HS.input.m1 = n % 30 === 0; HS.input.m2 = n % 30 === 15; } R.push([lv(M), lv(O)]); await wait(46); } return R; };
      HS.enemies.length = 0; const calm = await go(4, false), fight = (await go(9, true)).map((q) => [q[0] * 1.8, q[1]]), db = (v) => 10 * Math.log10(v + 1e-12), mean = (L) => L.reduce((a, v) => a + v, 0) / L.length;
      const m = db(mean(fight.map((q) => q[0]))), s = db(mean(fight.map((q) => Math.max(1e-9, q[1] - q[0])))); return { music: Object.keys(A.tracks).filter((n) => A.tracks[n].on && n.startsWith('music_')).join(), calm: +db(mean(calm.map((q) => q[0]))).toFixed(1), fightMusic: +m.toFixed(1), blows: +s.toFixed(1), under: +(m - s).toFixed(1), drowned: Math.round(100 * fight.filter((q) => (q[1] - q[0]) > q[0] * 10).length / fight.length) }; }, id);
    console.log('mix', id.padEnd(5), JSON.stringify(r)); }
  if (PARTS.includes('shop')) { for (const id of IDS) { await p.evaluate((id) => { HS.enemies.length = 0; HS.SAVE.pskin = null; HS.openStore(3, 'play'); HS.game.store.sel = HS.PSKINS.findIndex((k) => k.id === id); }, id); await p.waitForTimeout(600); await p.screenshot({ path: `${S}/shots/skinshop-${HERO}-${id}.png` }); console.log(id, 'text', JSON.stringify(await p.evaluate(() => HS.textProblems()))); } }
  errs.push(...await p.evaluate(() => (HS.ERRS || []).map(String))); console.log('errors', errs.length, errs.slice(0, 5)); await b.close();
})();
