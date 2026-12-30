// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: [HERO=saint] node tools/tests/round266.cjs <outDir> [WxH] [parts] [ids]
// Round 266. Parts:
//   portal: each portal look opened in a descent (six moments on one strip), then Vael with the way back (photo), back below; what each asks for and that nothing breaks
//   store: each look's page in the shop, bought with real taps; text problems (TEXT=large)
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'portal,store').split(','), HERO = process.env.HERO || 'saint';
const IDS = (process.argv[5] || 'moon,stitch,window,book,coffin,rooks,tide,tree').split(',');
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = []; let bad = 0;
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(800); await p.mouse.click(300, 200);
  const ev = (s) => p.evaluate(s), ok = (name, v, say = '') => { if (!v) bad++; console.log(v ? 'ok ' : 'BAD', name, say); };
  await ev(`window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; SAVE.told = new Proxy({}, { get: () => 1 }); SAVE.lvl = 60; SAVE.hero = '${HERO}'; SAVE.indul = 90000; ${process.env.TEXT ? `SAVE.opts = { ...(SAVE.opts || {}), text: '${process.env.TEXT}' };` : ''} game.nextStratum = 1; newRun(); game.state = 'play'; 0`); await p.waitForTimeout(600);
  const clip = async (h = 160) => ev(`(() => { const r = document.getElementById('screen').getBoundingClientRect(), k = r.width / W, P = room.portal || player, sx = (P.x - cam.x) * k + r.left, sy = (P.y - cam.y) * k + r.top, w = 190 * k, h = ${h} * k; return { x: Math.max(0, Math.min(innerWidth - w, sx - w / 2)), y: Math.max(0, Math.min(innerHeight - h, sy - h * 0.82)), width: w, height: Math.min(innerHeight, h) }; })()`);
  if (PARTS.includes('store')) {
    await ev(`SAVE.portals = []; SAVE.portalSkin = null; openStore(4, 'play'); 0`); await p.waitForTimeout(500);
    const tap = async (what) => { const q = await ev(`(() => { const L = featLayout(), b = ${what}, r = document.getElementById('screen').getBoundingClientRect(), k = r.width / W; return [r.left + (b.x + b.w / 2) * k, r.top + (b.y + b.h / 2) * k]; })()`); await p.touchscreen.tap(...q); await p.waitForTimeout(350); };
    for (const [i, id] of IDS.entries()) { const n = await ev(`PORTALS.findIndex((P) => P.id === '${id}')`); await ev(`game.store.sel = ${n}; game.store.scroll = Math.max(0, ${n} - 2) * FORGE_RH; for (const P of [PORTALS[${n}]]) portalSheet(P); 0`); await p.waitForTimeout(900);
      const t = await ev('HS.textProblems()'); ok(`page ${id}`, !t.length, t.slice(0, 3).join(' | ')); await tap('L.btnB'); await ev(`game.ask && game.ask.yes ? (game.ask.yes(), game.ask = null, 0) : 0`); await p.waitForTimeout(200); ok(`buys ${id}`, await ev(`portalSkin().id === '${id}'`)); await ev(`game.store.t0 = game.real - ${i % 2 ? 1.6 : 5.4}; 0`); await p.waitForTimeout(150); await p.screenshot({ path: `${S}/shots/store-${id}-${VW}.png` }); }
    await ev(`game.store.sel = PORTALS.findIndex((P) => P.id === portalSkin().id); 0`); await tap('L.btnA'); ok('back to the plain one', await ev('portalSkin().id === null')); await ev(`game.state = 'play'; 0`);
  }
  if (PARTS.includes('portal')) for (const id of IDS) {
    await ev(`SAVE.portals = PORTALS.filter((P) => P.id).map((P) => P.id); SAVE.portalSkin = '${id}'; portalSheet(portalSkin()); enemies.length = 0; game.state = 'play'; 0`); await p.waitForFunction(`got('portal_${id}')`); await p.waitForTimeout(500);
    ok(`${id} may open`, await ev('portalOk()')); await ev('portalCast(); 0'); const seen = []; for (let i = 0; i < 5; i++) { await p.screenshot({ path: `${S}/shots/portal-${id}-${i}.png`, clip: await clip() }); seen.push(await ev('room.portal.pic.anim + room.portal.pic.frame')); await p.waitForTimeout(i === 3 ? 700 : 40); } await p.screenshot({ path: `${S}/shots/portal-${id}-full.png` });
    ok(`${id} stands`, await ev(`room.portal.pic.sheet === 'portal_${id}' && room.portal.pic.anim === 'home'`), seen.join(' ')); await ev('portalGo(); 0'); await p.waitForFunction(`game.scene === 'town' && !!room.portal`, null, { timeout: 20000 }); await p.waitForTimeout(700); await ev(`game.dialog = null; game.state = 'play'; player.y += 26; player.x -= 30; 0`); await p.waitForTimeout(700);
    ok(`${id} in Vael`, await ev(`room.portal.pic.sheet === 'portal_${id}' && room.portal.pic.anim === 'back'`)); await p.screenshot({ path: `${S}/shots/portal-${id}-vael.png` });
    await ev('room.portal.it.use(); 0'); await p.waitForFunction(`game.scene === 'wound' && game.state === 'play'`, null, { timeout: 30000 }); await p.waitForTimeout(300); ok(`${id} and back`, await ev('!room.portal && !portalOpen()'));
  }
  errs.push(...await ev('(HS.ERRS || []).map(String)')); console.log('bad', bad, 'errors', errs.length, errs.slice(0, 5)); await b.close();
})();
