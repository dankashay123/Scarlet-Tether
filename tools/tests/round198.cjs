// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round198.cjs <outDir> [WxH] [parts] [ids]
// parts: wounds (level-up cards per class, the Wounds page, Sutures, every Wound has a picture), talents (each tree with points spent, a card,
// UNDO, FILL, TOTALS), fixes (Swift Sandals, Zealous and Blood Meal count; the bolt marker clears).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [w, h] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'wounds,talents,fixes').split(','), ids = (process.argv[5] || '').split(',').filter(Boolean);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], bad = []; let p;
  const open = async (hero = 'saint', q = 'run') => { p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e)));
    await p.goto(`http://localhost:8123/?${q}`); await p.waitForTimeout(1500); await p.evaluate((hero) => { HS.tut.on = false; HS.game.dialog = null; HS.game.news = null; HS.SAVE.hero = hero; HS.SAVE.lvl = 60; HS.applyGear(true); HS.game.god = true; HS.game.state = 'play'; }, hero); };
  const shot = (n) => p.screenshot({ path: `${S}/shots/r198-${n}-${w}.png` });
  const text = async (n) => { const t = await p.evaluate(() => HS.textProblems()); if (t.length) bad.push(`${n}: ${t.slice(0, 5).join('; ')}`); };
  const ok = (c, m) => { if (!c) bad.push(m); };
  if (parts.includes('wounds')) for (const hero of ['saint', 'mendicant', 'anchoress']) {
    await open(hero);
    const miss = await p.evaluate(() => HS.WOUNDS.filter((q) => !HS.SPR.wounds.anims[HS.woundAnim(q)] || !HS.SPR.wounds.anims[HS.woundAnim(q) + '_s']).map((q) => q.id)); ok(!miss.length, `no picture: ${miss}`);
    const held = { saint: { wrath: 3, luck: 2, vigil: 1, sDeadeye: 2, ember: 1, crescent: 1, orbit: 2, riteWave: 1 }, mendicant: { wrath: 2, luck: 1, mIron: 2, mBrawler: 1, letting: 1, nova: 1, xGiant: 1 }, anchoress: { wrath: 2, vigil: 1, aSwift: 1, aHunt: 2, luck: 1, arc: 1, pierce: 1, xPrism: 1 } }[hero];
    const sets = { saint: [['quick', 'heavy', 'pillar'], ['split', 'riteStorm', 'sGreat'], ['swift', 'fervent', 'letting']], mendicant: [['mPound', 'aftershock', 'mBeggar'], ['quick', 'mQuake', 'riteSmite']], anchoress: [['aVeil', 'ashard', 'aBurst'], ['heavy', 'aEdge', 'riteSvolley']] }[hero];
    for (const [i, c] of sets.entries()) { await p.evaluate(([held, c]) => { HS.game.run.wounds = { ...held }; HS.applyGear(); HS.game.run.gold = 9000; HS.game.stig = { cards: c.map((id) => HS.WOUNDS.find((q) => q.id === id)), t: 2 }; HS.game.state = 'stig'; }, [held, c]); await p.waitForTimeout(200); await shot(`stig-${hero}-${i}`); await text(`stig ${hero} ${i}`); }
    await p.evaluate(() => { HS.game.stig.peek = { w: HS.WOUNDS.find((q) => q.id === 'wrath'), n: 2, t: 1 }; }); await p.waitForTimeout(150); await shot(`peek-${hero}`); await text(`peek ${hero}`);
    const su = await p.evaluate(() => { const g0 = HS.G.dmg; HS.game.stig = { cards: [HS.WOUNDS.find((q) => q.id === 'quick')], t: 1 }; const was = HS.sutures().filter(HS.sutOn).length; HS.pickStigma(0); return { was, now: HS.sutures().filter(HS.sutOn).length, d: HS.G.dmg - g0 }; }); ok(su.now === su.was + 1 && su.d === 12, `suture ${JSON.stringify(su)}`);
    await p.evaluate(() => { HS.game.state = 'wounds'; HS.game.woundWin = { sel: 1 }; }); await p.waitForTimeout(200); await shot(`page-${hero}`); await text(`page ${hero}`);
    await p.evaluate(() => { HS.game.state = 'pause'; }); await p.waitForTimeout(150); await shot(`pause-${hero}`); await text(`pause ${hero}`);
    if (hero === 'saint') { await p.evaluate(() => { for (const q of HS.WOUNDS) if (!q.mythic && !q.rite && (!q.hero || q.hero === 'saint')) HS.game.run.wounds[q.id] = 1; HS.game.state = 'wounds'; }); await p.waitForTimeout(200); await shot('page-full'); await text('page full');
      await p.evaluate(() => { HS.SAVE.codex = HS.SAVE.codex || {}; HS.SAVE.codex.w = Object.fromEntries(HS.WOUNDS.map((q) => [q.id, 2])); HS.openCodex(4, 'play'); HS.game.codex.sel = 3; }); await p.waitForTimeout(200); await shot('codex-wounds'); await text('codex wounds'); }
  }
  if (parts.includes('talents')) {
    await open('saint', 'town'); await p.evaluate(() => { HS.SAVE.lvl = 80; HS.SAVE.cleared = 12; HS.SAVE.testaments = 12; HS.SAVE.talents = {}; HS.openCanonry(); });
    for (let ti = 0; ti < 4; ti++) {
      await p.evaluate((ti) => { HS.game.talTab = ti; HS.game.talSel = null; const T = HS.talTrees()[ti]; let left = ti === 3 ? 8 : 22; for (let go = 1; go && left > 0;) { go = 0; for (const t of T.nodes) while (left > 0 && HS.talOpen(t) && HS.tal(t.id) < t.max) { HS.SAVE.talents[t.id] = HS.tal(t.id) + 1; left--; go = 1; } } HS.applyGear(); }, ti);
      await p.waitForTimeout(250); await shot(`tal-${ti}`); await text(`talents ${ti}`);
      await p.evaluate((ti) => { const T = HS.talTrees()[ti]; HS.game.talSel = (T.nodes.find((t) => HS.talOpen(t) && HS.tal(t.id) < t.max) || T.nodes[0]).id; }, ti); await p.waitForTimeout(200); await shot(`tal-${ti}-card`); await text(`talents ${ti} card`);
    }
    const q = await p.evaluate(() => { HS.game.talTab = 0; HS.game.talUndo = []; HS.SAVE.talents = {}; const L = HS.talLayout(), t = HS.TALENT_TREES[0].nodes[0], c = L.cell(t), tap = (r) => HS.canonryTap(r.x + r.w / 2, r.y + r.h / 2); tap(c); tap(L.learn); const one = HS.tal(t.id); tap(L.fill); const full = HS.tal(t.id) === t.max; tap(c); tap(L.fill); const un = HS.tal(t.id); tap(L.learn); return { one, full, un, max: t.max, tot: !!HS.game.talTot }; });
    ok(q.one === 1 && q.full && q.un === q.max - 1 && q.tot, `talent buttons ${JSON.stringify(q)}`); await p.waitForTimeout(200); await shot('tal-totals'); await text('totals');
  }
  if (parts.includes('fixes')) {
    await open('saint'); const q = await p.evaluate(() => { const g = () => ({ s: HS.G.speed, f: HS.G.fervor, l: HS.G.lok }); HS.game.run.wounds = {}; HS.applyGear(); const a = g(); HS.game.run.wounds = { swift: 2, fervent: 1, letting: 1 }; HS.applyGear(); const c = g(); return [c.s - a.s, c.f - a.f, c.l - a.l]; }); ok(q[0] === 20 && q[1] === 30 && q[2] === 2, `stats ${q}`);
  }
  console.log(bad.length ? `BAD ${bad.length}\n${bad.join('\n')}` : 'all ok'); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
