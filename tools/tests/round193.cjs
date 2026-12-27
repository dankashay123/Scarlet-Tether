// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round193.cjs <outDir> [WxH]   (screenshots go to <outDir>/shots/)
// Round 193: the no-faces rule in the story (the opening's picture, the Vestry line, chapter 10, no text that shows a
// face or a smile), the Hollow Below's seams (light drawn once, kept off standing props), the menus' stone and plates,
// the town wall, and a fight in each stratum (photos).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2 })).newPage(), errs = [], out = {}, bad = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r193-${n}-${VW}.png` }), ok = (n, v) => { out[n] = v; if (!v) bad.push(n); };
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room, null, { timeout: 60000 }); await p.waitForTimeout(800);
  const src = await p.evaluate(async () => (await (await fetch('/index.html')).text()));
  ok('narration', /'faces'\],/.test(src) && /EVERY FACE IN THE CITY WENT DARK/.test(src)); ok('vestry', /YOU HAVE NO FACE/.test(src)); ok('chapter10', /TOOK EVERY FACE I COULD FIND/.test(src));
  // Player text never shows a smile, a grin, teeth or somebody's eyes. News of old builds is left out.
  const body = src.slice(src.indexOf('const REGION_LORE') > 0 ? src.indexOf('const TILE') : 0), hits = [...body.matchAll(/'((?:[^'\\]|\\.)*\b(?:SMILES?|SMILING|GRINS?|FROWNS?|HIS EYES|HER EYES|YOUR EYES)\b(?:[^'\\]|\\.)*)'/g)].map((m) => m[1].slice(0, 90)).filter((q) => !/^DO NOT RUB YOUR EYES/.test(q)); out.faceText = hits; ok('no face text', hits.length === 0);
  // Menus.
  for (const st of ['pause', 'inv']) { await p.evaluate((s) => { if (s === 'inv') HS.openInv ? HS.openInv() : (HS.game.state = 'inv'); else HS.game.state = s; }, st); await p.waitForTimeout(500); await shot(`menu-${st}`); }
  // A fight in each stratum; the Hollow Below's seams.
  for (const st of [1, 2, 3, 4]) {
    await p.evaluate((st) => { window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; HS.SAVE.lvl = 60; HS.game.nextDiff = 2; HS.game.nextOmens = []; HS.game.nextSeed = 21; HS.game.nextMap = 'rooms'; HS.game.nextStratum = st; HS.newRun(); }, st); await p.waitForTimeout(900);
    if (st === 4) { const v = await p.evaluate(() => { const V = HS.room.veins || []; for (const r of HS.room.rooms) r.known = true; const q = V[0]; if (q) { HS.player.x = q[0][0] + 20; HS.player.y = q[0][1] + 20; } return V.length; }); ok('seams', v > 3); await p.waitForTimeout(500); out.lit = await p.evaluate(() => (HS.room.veins || []).filter((q) => q.glow).length); ok('seams lit once', out.lit > 0); }
    await p.evaluate(() => { const P = HS.player; P.hp = P.maxHp; ['risen', 'votary', 'acolyte', 'gravewarden'].forEach((id, k) => { const a = k / 4 * 6.283 + 0.5; try { const e = HS.spawnMonster(id, P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 34, { room: HS.game.curRoom && HS.game.curRoom.id }); if (e) e.hp *= 4; } catch (e) { /* no room there */ } }); });
    await p.waitForTimeout(1400); await shot(`fight-st${st}`);
  }
  // Vael's wall.
  await p.evaluate(() => { HS.enterTown(false); }); await p.waitForTimeout(700); await p.evaluate(() => { HS.game.dialog = null; HS.player.x = 700; HS.player.y = HS.room.h * 16 - 90; }); await p.waitForTimeout(900); await shot('wall');
  console.log(JSON.stringify(out, null, 1)); console.log('bad', bad.length, bad); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
