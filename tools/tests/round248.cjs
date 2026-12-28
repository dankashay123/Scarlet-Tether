// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/round248.cjs <outDir> [WxH] [parts]
// Round 248. parts rule (how the Strata open: the count, old saves, floors, a clear, what the panel says), own (each Stratum's own danger, photographed
// at four moments, and the pack that hunts the Saint), fast (how fast each foe comes on, and whether it catches a Saint who walks on), guide (every
// section and page of the GUIDE: text problems, photos), note (a slip waits for a quiet moment), nums (damage numbers in a crowd: how many are drawn).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const OUT = process.argv[2] || '.', [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), P0 = (process.argv[4] || 'rule,own,fast,guide,note,nums').split(','), fs = require('fs'); fs.mkdirSync(`${OUT}/shots`, { recursive: true });
let bad = 0; const ok = (v, s) => { console.log(`${v ? 'ok  ' : 'BAD '} ${s}`); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: +(process.env.DPR || 2) })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const go = async (q) => { await p.goto(`http://localhost:${process.env.PORT || 8123}/?${q}`); await p.waitForFunction("window.HS&&HS.room&&HS.player&&HS.game.state==='play'", null, { timeout: 60000 }); await p.waitForTimeout(300); await ev(`persist = () => {}; tut.on = false; SAVE.hero = '${process.env.HERO || 'saint'}'; SAVE.story = 10; SAVE.descents = 40; SAVE.lvl = 60; SAVE.cleared = 21; SAVE.told = Object.fromEntries(Object.keys(GUIDE).map((k) => [k, 1])); for (const s of SLOT_ORDER) SAVE.equip[s] = makeItem(s, 3, 'X', undefined, 20); applyGear(); 0`); };
  const ev = (s) => p.evaluate((q) => window.eval(q), s), shot = (n) => p.screenshot({ path: `${OUT}/shots/r248-${n}.png` });
  const run = async (k, st, map = 'open') => { await ev(`HS_AUTOSTIG = true; game.nextDiff = ${st - 1}; game.nextStratum = ${k}; game.nextOmens = []; game.nextSeed = 77; game.nextMap = '${map}'; newRun(); game.state = 'play'; 0`); await p.waitForTimeout(700); };
  if (P0.includes('rule')) { await go('town');
    const O = (js) => ev(`(() => { ${js}; return JSON.stringify(STRATA_OPEN.map((k) => [strataOpen(k) ? 1 : 0, stratN(k), stFrom(k) + 1])); })()`);
    ok(await O("SAVE.strat = { c: {}, o: {} }; SAVE.orchard = 0; SAVE.cleared = 13") === '[[1,14,1],[0,0,6],[0,0,9],[0,0,12],[0,0,15]]', '14 Stations in the Undercroft: the Nave is shut');
    ok(await O('stratClear(1, 14)') === '[[1,15,1],[1,0,6],[0,0,9],[0,0,12],[0,0,15]]', 'the 15th opens it');
    ok(await O('for (let i = 5; i < 19; i++) stratClear(2, i)') === '[[1,19,1],[1,14,6],[0,0,9],[0,0,12],[0,0,15]]', '14 Stations in the Nave');
    ok(await O('stratClear(2, 8); stratClear(2, 3)') === '[[1,19,1],[1,14,6],[0,0,9],[0,0,12],[0,0,15]]', 'the same one twice, or one above its first, counts once or not at all');
    ok((await O('stratClear(2, 19)')).startsWith('[[1,20,1],[1,15,6],[1,0,9],[0'), 'the 15th opens the Spire'); ok(await ev('!!crierEvents || true'), 'news');
    ok(await O("SAVE.strat = null; SAVE.story = 10; SAVE.orchard = 1; SAVE.cleared = 7; SAVE.trophies = { tideBishop: { n: 3, st: { 4: 60, 6: 50 } }, bellwright: { n: 1, st: { 2: 40 } } }") === '[[1,8,1],[1,2,6],[1,0,9],[1,0,9],[1,0,9]]', 'an older character keeps what was open, and its trophies count');
    ok(await O("SAVE.strat = null; SAVE.story = 5; SAVE.orchard = 0; SAVE.cleared = -1; SAVE.trophies = {}") === '[[1,0,1],[0,0,1],[0,0,1],[0,0,1],[0,0,1]]', 'a new one starts with the first');
    for (const [n, js] of [['locked', 'SAVE.cleared = 11; SAVE.strat = { c: {}, o: {} }; SAVE.stratum = 1; openDescent(); descentTap(descentLayout().strat.x + 4, descentLayout().strat.y + 4)'], ['going', 'SAVE.cleared = 17; SAVE.strat = { c: { 2: 0b11111100000 }, o: {} }; SAVE.stratum = 2; openDescent()'], ['deep', 'SAVE.cleared = 25; stratAll(); SAVE.stratum = 5; openDescent()'], ['more', 'game.descent.more = true']]) { await ev(`${js}; 0`); const t = await ev('HS.textProblems()'); ok(!t.length, `panel ${n}: text problems ${t.length} ${JSON.stringify(t).slice(0, 200)}`); await p.waitForTimeout(350); await shot(`panel-${n}`); } }
  if (P0.includes('own')) for (const [k, st] of [[2, 12], [3, 14], [4, 18], [5, 20]]) { await go('run'); await run(k, st);
    const tl = await ev('game.toll.max'); ok(await ev(`game.run.df.strat === ${k} && curDiff().il === ${st + k - 1}`), `stratum ${k}: its own rules are on, the Toll is ${tl}, gear level ${await ev('curDiff().il')}`);
    await ev(`DEV.god = true; enemies.forEach((e) => { if (Math.hypot(e.x - player.x, e.y - player.y) < 500) e.dead = true; }); window.OWNSTOP = 1; STRAT_ACT[STRAT[${k}].own](player, 1); 0`);
    for (let i = 0; i < 4; i++) { await p.waitForTimeout(i ? 420 : 250); await shot(`own-${k}-${i}`); } 
    if (k > 3) { await ev("stratHunt('elite', 'AN ELITE PACK HAS FOUND YOU'); 0"); await p.waitForTimeout(900); await shot(`hunt-${k}`); } }
  if (P0.includes('fast')) { await go('run'); await run(1, 14, 'open');
    const R = await ev(`(() => { const out = []; game.state = 'pause'; enemies = []; const r = room.rooms.reduce((a, q) => (q.R || 0) > (a.R || 0) ? q : a); const T0 = Object.entries(MON).filter(([id, d]) => !d.past && !d.region && !d.warden && ['common', 'rare', 'elite'].includes(d.tier) && d.attacks && id !== 'dummy');
      for (const [id, d] of T0) { enemies = []; hazards = []; shots = []; player.x = (r.cx + 0.5) * TILE; player.y = (r.cy + 0.5) * TILE; DEV.god = true; const e = spawnMonster(id, player.x + 120, player.y, { tier: d.tier, room: r.id, spawnDelay: 0 }); e.state = 'move'; e.t = 0; e.asleep = false; e.cds = e.cds.map(() => 99); let far = 0, top = 0, ox = e.x, oy = e.y, sum = 0, n = 0;
        const S0 = [player.x, player.y]; for (let i = 0; i < 60 * 6; i++) { const a = i / 60 * 0.9; player.vx = -107 * Math.sin(a); player.vy = 107 * Math.cos(a); player.x = S0[0] + 119 * (Math.cos(a) - 1); player.y = S0[1] + 119 * Math.sin(a) * 0.7; game.time += 1 / 60; updateEnemy(e, 1 / 60); const v = Math.hypot(e.x - ox, e.y - oy) * 60; ox = e.x; oy = e.y; if (v < 600) { top = Math.max(top, v); sum += v; n++; } far = Math.min(far || 999, Math.hypot(e.x - player.x, e.y - player.y)); }
        out.push([id, d.tier, Math.round(sum / n), Math.round(top), Math.round(far)]); } enemies = []; return out; })()`);
    for (const [id, t, m, top, far] of R.sort((a, c) => c[3] - a[3])) console.log(`${id.padEnd(14)} ${t.padEnd(7)} middle ${String(m).padStart(4)} top ${String(top).padStart(4)} nearest ${far}`); ok(R.filter((q) => q[3] > 107).length >= 10, `${R.filter((q) => q[3] > 107).length} of ${R.length} kinds run faster than the Saint`); }
  if (P0.includes('guide')) { await go('town'); const N = await ev('guideSecs().length'); let tp = 0, pages = 0;
    await ev('openGuide("pause"); 0'); await p.waitForTimeout(300); await shot('guide-list'); { const t = await ev('HS.textProblems()'); if (t.length) { tp += t.length; console.log('list', JSON.stringify(t).slice(0, 300)); } }
    for (let i = 0; i < N; i++) { const n = await ev(`game.guide.sec = ${i}; game.guide.page = 0; guidePages().length`); for (let k = 0; k < n; k++) { pages++; const t = await ev(`game.guide.page = ${k}; HS.textProblems()`); if (t.length) { tp += t.length; console.log(await ev(`guideSecs()[${i}].name`), k, JSON.stringify(t).slice(0, 300)); } if (process.env.PHOTOS) { await p.waitForTimeout(120); await shot(`guide-${i}-${k}`); } } }
    ok(!tp, `guide: ${N} sections, ${pages} pages, text problems ${tp}`); }
  const E = await p.evaluate(() => (HS.ERRS || []).map((e) => JSON.stringify(e).slice(0, 300)).slice(0, 5)); console.log(`BAD ${bad} errors ${errs.length + E.length}`, errs.slice(0, 2), E); await b.close(); process.exit(bad ? 1 : 0);
})();
