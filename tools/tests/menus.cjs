// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/menus.cjs <outDir> [WxH]
// Photographs every menu window (framed by panelFrame) at one phone size;
// run it at 932x430, 844x390 and 667x375 and look for clipped text. Each
// window also reports text that overlaps other text or runs off the screen.
// TEXT=large (or small) sets the text size first. FONT=file tries another font; ONLY=inv,rites picks windows.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [w, h] = (process.argv[3] || '844x390').split('x').map(Number);
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  if (process.env.FONT) await p.route('**/assets/fonts/grenze.*', (r) => r.fulfill({ path: process.env.FONT, contentType: 'font/woff2' })); // FONT=file.woff2 tries another font
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1300);
  if (process.env.TEXT) await p.evaluate((t) => HS.setOpt('text', t), process.env.TEXT);
  await p.evaluate(() => { HS.tut.on = false; HS.game.dialog = null; HS.game.state = 'play'; HS.SAVE.descents = 12; HS.SAVE.cleared = 9; HS.SAVE.gold = 9000; HS.SAVE.vkeys = 2; HS.SAVE.chrism = [1, 0, 2, 0];
    for (const id of ['stormHands', 'emberQuiver', 'saintTooth']) { const L = HS.LEGENDS.find((q) => q.id === id); const it = HS.makeItem(L.slot, 3, L.name, undefined, 4); it.power = id; HS.SAVE.bag.push(it); }
    for (let k = 0; k < 6; k++) HS.SAVE.bag.push(HS.rollItem(1, 5)); });
  const shots = [['inv', () => HS.openInventory()], ['altar', () => HS.openAltar()], ['altarpick', () => { HS.SAVE.altar = { known: ['stormHands', 'pallWard', 'chainHands', 'veilFont'], sockets: { vest: 'pallWard' } }; HS.applyGear(); HS.openAltar(); HS.openAltarPick('vest'); HS.game.altarPick.sel = 'stormHands'; }], ['altarpick2', () => { HS.openAltar(); HS.openAltarPick('relic'); }], ['descent', () => HS.startDescent()], ['vigil', () => HS.openVigil()], ['rites', () => HS.openRites('play')], ['censer', () => HS.openCenser('play')], ['shop', () => HS.openShop()], ['forge', () => HS.openForge()], ['canonry', () => HS.openCanonry()], ['board', () => HS.openBoard()], ['site', () => HS.openSite(HS.SITES.find((q) => q.id === 'martyr'))], ['settings', () => { HS.game.state = 'settings'; }], ['dev', () => HS.openDev()], ['plush', () => HS.openPlush()], ['pool', () => HS.openPool()], ['martyr', () => (HS.SAVE.vow = true, HS.openVows('play'))], ['roll', () => HS.openRoll()]];
  shots.push(['forgevalues', () => { HS.openForge(); HS.game.forge.tab = 2; }], ['forgeaffix', () => { HS.openForge(); HS.game.forge.tab = 1; }], ['enchant', () => HS.openEnchant()], ['enchantpick', () => { HS.openEnchant(); HS.game.ench.pick = true; }], ['pause', () => { HS.game.state = 'pause'; }]);
  // Round 183: the story page (nine chapters), the Codex lore rows and the travel map.
  shots.push(['story', () => { HS.SAVE.story = 8; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.openStory(8, 'play'); }], ['codexlore', () => HS.openCodex(6, 'play')], ['travel', () => HS.openTravel('moor')]);
  // Round 210: the Window, the Gaol and Those Before You.
  await p.evaluate(() => { for (let k = 0; k < 14; k++) { HS.winPanes().push(HS.paneMake(k % 4, k % 4)); HS.gaolAdd({ name: `OTTILIE OF THE LAST PEW ${k}`, type: ['seraph', 'golem', 'abbess'][k % 3], affixes: ['swift', 'warded'] }); } HS.pastS().c = 5; HS.SAVE.cleared = Math.max(HS.SAVE.cleared ?? -1, 19); });
  shots.push(['window', () => HS.openWindow()], ['gaol', () => HS.openGaol()], ['past', () => HS.openPast()]);
  shots.push(['vows', '(() => { SAVE.cleared = 19; openDescent(); openVows(); })()'], ['kin', "(() => { SAVE.freed = { odo: 1, merrin: 1, tamsin: 1 }; SAVE.comp = { on: 'merrin', b: { merrin: { x: 1900, p: [1] } } }; openKin('merrin'); })()"]); // round 213
  shots.push(['grove', "(() => { for (const A of APPLES) basket()[A.id] = 2; treeOf().gard = 2; for (const k of [0, 1, 2]) QS()['side_orch' + k] = { st: 'done', step: 1, c: {} }; for (const k of [0, 1]) QS()['side_gard' + k] = { st: 'done', step: 1, c: {} }; openGrove(); Object.assign(game.grove, { a: 'gilt', b: 'bitter' }); })()"]); // round 239
  shots.push(['graft', "(() => { SAVE.graftN = 3; SAVE.grafts = Object.fromEntries(GRAFTS.map((g, i) => [g.id, [i % 4, 1, i % 2]])); openGraft(); })()"]);
  shots.push(['deck', "(() => { SAVE.deck = Object.fromEntries(CARDS.map((c, i) => [c.id, 1 + i % 6])); SAVE.omenSel = ['iron', 'swift', 'gems']; openDescent(); openDeck(); })()"], ['wall', "(() => { SAVE.omenSel = []; for (let k = 0; k < 5; k++) wallLeave(Array.from({ length: 16 }, (_, i) => rollItem(i % 4, 4 + k * 5))); game.toast = null; openWall(); game.slip = null; })()"], ['wherewall', "openWhere('wall')"], ['wherecards', "openWhere('cards')"]); // round 214
  const problems = [];
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null; // ONLY=inv,rites photographs some
  for (const [n, f] of shots) { if (only && !only.includes(n)) continue;
    await p.evaluate(() => { HS.game.state = 'play'; HS.game.inv = null; HS.game.where = null; }); await p.evaluate(f); await p.waitForTimeout(250); await p.screenshot({ path: `${S}/shots/m-${n}-${w}.png` });
    const pr = await p.evaluate(() => HS.textProblems()); if (pr.length) problems.push(`${n}: ${pr.slice(0, 6).join('; ')}`);
  }
  if (!only || only.includes('yard')) { // round 183: the Training Yard's panel (inside the yard)
    await p.evaluate(() => { HS.game.where = null; HS.game.state = 'play'; HS.openYard(); }); for (let i = 0; i < 60 && !(await p.evaluate(() => HS.game.yard && HS.game.state === 'play' && HS.game.scene === 'wound')); i++) await p.waitForTimeout(100);
    await p.waitForTimeout(500); await p.evaluate(() => { HS.game.state = 'yard'; HS.game.yard.tab = 0; HS.game.banner = null; HS.game.toast = null; }); await p.waitForTimeout(250); await p.screenshot({ path: `${S}/shots/m-yard-${w}.png` });
    const pr = await p.evaluate(() => HS.textProblems()); if (pr.length) problems.push(`yard: ${pr.slice(0, 6).join('; ')}`);
    await p.evaluate(() => { HS.game.yard.tab = 3; }); await p.waitForTimeout(250); const pr2 = await p.evaluate(() => HS.textProblems()); if (pr2.length) problems.push(`yard wardens: ${pr2.slice(0, 6).join('; ')}`);
  }
  await p.evaluate(() => { HS.game.state = 'play'; HS.game.stig = { cards: HS.WOUNDS.slice(0, 3), t: 1 }; HS.game.state = 'stig'; }); await p.waitForTimeout(300); await p.screenshot({ path: `${S}/shots/m-stig-${w}.png` });
  console.log(problems.length ? `text problems ${problems.length}\n${problems.join('\n')}` : 'text problems 0');
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();
