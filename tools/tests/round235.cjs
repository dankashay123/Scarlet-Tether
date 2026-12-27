// Round 235: node tools/tests/round235.cjs <outDir> [WxH] [parts] [ids]
//   blows   each class's own attacks by game time: three attacks of the Vesper (the third is the finishing one), twelve
//           shards of the Anchoress (the tenth is the great one), as strips; prints the share of damage the big one deals.
//           ids: mendicant, anchoress, smith, saint; SKIN=void wears a premium skin, SET=iron a set
// PORT= another build
const { chromium } = require('playwright'); const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'blows').split(','), IDS = (process.argv[5] || '').split(',').filter(Boolean), PORT = process.env.PORT || 8123, DPR = +(process.env.DPR || 2);
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n, clip) => p.screenshot({ path: `${S}/shots/r235-${n}.png`, clip }), wait = (t) => p.waitForTimeout(t), ev = (f, a) => p.evaluate(f, a);
  await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await wait(1000); await p.mouse.click(300, 200); await wait(300);
  const run = (hero, o = {}) => ev(([hero, o]) => {
    window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; SAVE.lvl = 60; SAVE.hero = hero; SAVE.pskins = o.skin ? [o.skin] : []; SAVE.pskin = o.skin || null; SAVE.censerDev = false; SAVE.equip = {};
    for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, 4);
    if (o.set) { for (const sl of VSETS[o.set].slots) { const it = makeItem(sl, 4, 'X', undefined, 4); it.set = o.set; SAVE.equip[sl] = it; } for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(o.set, sl, 4); }
    HS.game.nextYard = false; HS.game.nextStratum = 1; HS.game.nextDiff = 3; HS.game.nextOmens = []; HS.game.nextMap = 'open'; HS.game.nextSeed = 7; HS.newRun(); HS.tut.on = false; HS.game.state = 'play'; applyGear(true); for (const k in GUIDE) (SAVE.told ||= {})[k] = 1; enemies.length = 0; game.banner = null; game.toast = null;
  }, [hero, o]);
  const errors = async (tag) => { const E = await ev(() => (HS.ERRS || []).splice(0).map(String).slice(0, 4)); if (E.length) console.log('ERRS', tag, E); };
  if (PARTS.includes('blows')) for (const hero of ['mendicant', 'anchoress', 'smith', 'saint']) {
    if (IDS.length && !IDS.includes(hero)) continue; await ev(() => { if (window.UP0) update = UP0; }); await run(hero, { skin: process.env.SKIN, set: process.env.SET });
    await ev((hero) => {
      const near = hero === 'mendicant' || hero === 'smith'; for (const [k, a, d] of [[0, 0.1, near ? 40 : 105], [1, 0.7, near ? 46 : 120], [2, -0.6, near ? 44 : 110], [3, 2.8, 90]]) { const e = spawnMonster(['risen', 'flagellant', 'acolyte'][k % 3], player.x + Math.cos(a) * d, player.y + Math.sin(a) * d * 0.8, { room: game.curRoom.id, tier: 'common', affixes: [] }); e.state = 'move'; e.spawnDelay = 0; e.asleep = false; e.hp = e.maxHp = 1e7; e.speedK = 0; e.cds = e.cds.map(() => 99); }
      player.iframes = 99; window.UP0 ||= update; update = () => {}; HS.step1 = (n) => { for (let i = 0; i < n; i++) { for (const e of enemies) { e.x0 ??= e.x; e.y0 ??= e.y; e.x += (e.x0 - e.x) * 0.3; e.y += (e.y0 - e.y) * 0.3; } UP0(1 / 60); } nums.length = 0; game.banner = game.toast = null; render(1 / 60); return [(player.x - cam.x) / W, (player.y - cam.y) / H]; }; for (let i = 0; i < 8; i++) HS.step1(1); player.finN = 0; player.bigN = 7; player.fireCd = 0; }, hero);
    const w = hero === 'anchoress' || hero === 'saint' ? 380 : 240, h = 210;
    for (let k = 0; k < 24; k++) { const [u, v] = await ev((n) => HS.step1(n), 3); await shot(`blow-${hero}${process.env.SKIN || process.env.SET || ''}-${String(k).padStart(2, '0')}`, { x: Math.max(0, Math.min(VW - w, u * VW - w * 0.4)), y: Math.max(0, Math.min(VH - h, v * VH - h * 0.62)), width: w, height: h }); }
    await errors(hero); await ev(() => { update = UP0; });
  }
  await b.close(); console.log('errors', errs.length, errs);
})();
