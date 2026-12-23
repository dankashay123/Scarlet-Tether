// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round198.cjs <outDir> [WxH] [parts] [ids]
// parts: wounds (level-up cards per class, the Wounds page, Sutures, every Wound has a picture), talents (each tree with points spent, a card,
// UNDO, FILL, TOTALS), after (what a coffin, pit, vault, reeds, hay, wreck, well or tomb does once it has taken a body; ids are those), elites (each region's own elite: hidden, coming out, its attacks, its end; ids are regions), fixes (Swift Sandals, Zealous and Blood Meal count; the bolt marker clears).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [w, h] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'wounds,talents,fixes').split(','), ids = (process.argv[5] || '').split(',').filter(Boolean);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], bad = []; let p;
  const open = async (hero = 'saint', q = 'run') => { p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e)));
    await p.goto(`http://localhost:8123/?${q}`); await p.waitForTimeout(1500); await p.evaluate((hero) => { HS.tut.on = false; HS.game.dialog = null; HS.game.news = null; HS.SAVE.hero = hero; HS.SAVE.lvl = 60; HS.applyGear(true); HS.DEV.god = true; HS.game.state = 'play'; }, hero); };
  const shot = (n) => p.screenshot({ path: `${S}/shots/r198-${n}-${w}.png` });
  const text = async (n) => { const t = await p.evaluate(() => HS.textProblems()); if (t.length) bad.push(`${n}: ${t.slice(0, 5).join('; ')}`); };
  const ok = (c, m) => { if (!c) bad.push(m); };
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; G.bossIntro = null; G.enter = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 1; HS.SAVE.hero = o.hero || 'saint'; HS.SAVE.story = 10; HS.SAVE.ending = 1; G.nextDiff = o.diff ?? 4; G.nextOmens = []; G.nextSeed = o.seed ?? 11; G.nextStratum = o.st ?? 1; G.nextMap = o.map ?? 'open'; G.nextRegion = o.region || null; HS.newRun(); G.state = 'play'; G.toast = null; }, o);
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
  if (parts.includes('after')) for (const kind of ids.length ? ids : ['coffin', 'grave', 'drop', 'reeds', 'hay', 'wreck', 'well', 'tomb']) { // what each place does after it takes a body back
    const inn = ['coffin', 'grave', 'drop'].includes(kind), rg = { reeds: 'fen', hay: 'ash', wreck: 'salt', well: 'moor', tomb: 'isle' }[kind]; let got = null;
    await open('saint', 'run');
    for (let s = 61; s < 100 && !got; s++) { await run({ seed: s, diff: 8, region: rg, map: s % 2 ? 'rooms' : 'open', st: 1 + s % 3 });
      got = await p.evaluate(([k, inn]) => { const e = HS.enemies.find((q) => q.arr && !q.minion && (inn ? q.arr.kind === k : q.arr.p && q.arr.p.anim === k)); if (!e) return null; window.FX = e; for (const o of HS.enemies) if (o.pack !== e.pack) o.dead = true; HS.player.x = e.x - 60; HS.player.y = e.y + 30; HS.DEV.god = true; HS.G.dmg = 0.01; HS.game.state = 'play'; HS.game.dialog = null; HS.wake(e); return e.type; }, [kind, inn]); }
    if (!got) { bad.push(`${kind}: none found`); continue; }
    await p.waitForFunction(() => window.FX.state !== 'spawn', null, { timeout: 9000 }).catch(async () => bad.push(`${kind}: ${await p.evaluate(() => JSON.stringify([HS.game.state, FX.state, FX.dead, FX.spawnDelay, FX.arr && FX.arr.c, HS.ERRS.slice(0, 2)]))}`)); await p.waitForTimeout(300);
    const st = await p.evaluate((drop) => { const e = window.FX; for (const m of e.pack.members) if (m !== e) m.dead = true; for (const [dx, dy] of [[70, 10], [-70, 10], [0, 60], [40, 30], [0, 0]]) if (!HS.room.isSolid(Math.floor((e.home.x + dx) / 16), Math.floor((e.home.y + dy) / 16))) { e.x = e.home.x + dx; e.y = e.home.y + dy; break; } HS.game.toast = null; for (let i = 0; i < 60; i++) { const h = e.home; HS.killEnemy(e, 1, 0); if (HS.falls.find((q) => q.dr)) return true; if (!drop) return false; e.dead = false; e.home = h; e.x += 1; HS.falls.length = 0; } return false; }, kind === 'drop');
    if (!st) { bad.push(`${kind}: not dragged`); continue; } await p.evaluate(() => { HS.game.banner = null; }); await p.waitForFunction(() => HS.room.after && HS.room.after.length, null, { timeout: 6000 }).catch(() => bad.push(`${kind}: nothing after`));
    for (const [i, t] of [0.6, 1.3, 2.9, 5.6].entries()) { await p.waitForFunction((t) => !HS.room.after.length || HS.room.after[0].t >= t, t, { polling: 'raf', timeout: 9000 }).catch(async () => bad.push(`${kind} ${t}: ${await p.evaluate(() => JSON.stringify([HS.game.state, HS.room.after, HS.ERRS.slice(0, 2)]))}`)); await shot(`after-${kind}-${i}`); }
  }
  if (parts.includes('elites')) for (const rg of ids.length ? ids : ['moor', 'fen', 'ash', 'salt', 'isle']) { // each region's own elite: hidden, coming out, every attack, its end
    await open('saint', 'run'); let hid = 0, n = 0, f = null;
    for (const s of [71, 72, 73, 74]) { await run({ seed: s, diff: 8, region: rg }); const q = await p.evaluate((rg) => { const [id, an] = HS.REGION_ELITE[rg], L = HS.enemies.filter((q) => q.type === id && !q.minion); const h = L.filter((q) => q.arr && q.arr.p && q.arr.p.anim === an); window.FX = h[0] || L[0]; return { n: L.length, h: h.length, other: HS.enemies.filter((q) => q.def.region && q.def.region !== rg).length }; }, rg); n += q.n; hid += q.h; ok(q.n > 0 && !q.other, `${rg} ${s}: ${JSON.stringify(q)}`); f = q; }
    console.log(rg, 'found', n, 'hidden in its place', hid); if (!f.n) continue;
    await p.evaluate(() => { HS.DEV.god = true; const e = window.FX; for (const o of HS.enemies) if (o !== e) o.dead = true; e.pack.members = [e]; HS.G.dmg = 0.01; const at = [[-74, 26], [74, 26], [0, 66], [-50, 50], [50, 50]].find(([dx, dy]) => !HS.room.isSolid(Math.floor((e.x + dx) / 16), Math.floor((e.y + dy) / 16))) || [0, 30]; HS.player.x = e.x + at[0]; HS.player.y = e.y + at[1]; e.asleep = true; HS.SAVE.opts = { ...(HS.SAVE.opts || {}) }; e.def.speed0 = e.def.speed; HS.game.banner = null; HS.game.state = 'play'; HS.game.dialog = null; });
    const arr = await p.evaluate(() => !!window.FX.arr); if (arr) { await p.evaluate(() => { window.FX.arr.on || (HS.game.toast = null); }); await p.waitForTimeout(500); await shot(`el-${rg}-0`); await p.evaluate(() => { HS.wake(window.FX); });
      for (const [i, c] of [0.02, 0.2, 0.5].entries()) { await p.waitForFunction((c) => !FX.arr || FX.arr.c - FX.arr.wait >= c, c, { polling: 'raf', timeout: 9000 }).catch(() => bad.push(`${rg} arrive`)); await shot(`el-${rg}-${i + 1}`); } }
    await p.waitForFunction(() => FX.state !== 'spawn', null, { timeout: 9000 }).catch(() => bad.push(`${rg} never up`));
    const at = await p.evaluate(() => FX.def.attacks.map((a) => [a.type, a.windup]));
    for (const [i, [ty, wu]] of at.entries()) { await p.evaluate((i) => { FX.def.attacks.forEach((a, j) => { FX.cds && (FX.cds[j] = 99); }); FX.hp = FX.maxHp; FX.atk = FX.def.attacks[i]; FX.state = 'windup'; FX.t = 0; FX.ang = Math.atan2(HS.player.y - FX.y, HS.player.x - FX.x); FX.tx = HS.player.x; FX.ty = HS.player.y; HS.hazards.length = 0; HS.game.toast = null; }, i); for (const [j, t] of [wu * 0.7, 0.55, 0.45, 0.5].entries()) { await p.waitForTimeout(t * 1000); await shot(`el-${rg}-a${i}${ty}-${j}`); } await p.waitForTimeout(500); }
    await p.evaluate(() => { HS.player.x = FX.x + (FX.x < HS.player.x ? 56 : -56); HS.killEnemy(FX, 1, 0); }); for (const [i, t] of [0.06, 0.26, 0.44, 0.62, 1.6].entries()) { await p.waitForFunction((t) => { const q = HS.falls.find((q) => q.we); return !q || q.t >= t; }, t, { polling: 'raf', timeout: 6000 }).catch(() => bad.push(`${rg} end`)); await shot(`el-${rg}-e${i}`); } ok(await p.evaluate(() => HS.falls.some((q) => q.we)), `${rg}: no end`);
    ok(!(await p.evaluate(() => HS.ERRS.length)), `${rg} ERRS ${await p.evaluate(() => HS.ERRS.slice(0, 2).join('|'))}`);
  }
  console.log(bad.length ? `BAD ${bad.length}\n${bad.join('\n')}` : 'all ok'); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
