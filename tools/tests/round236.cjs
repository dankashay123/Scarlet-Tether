// Playwright check for round 236 (Stratum V, the Red Orchard). Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round236.cjs <outDir> [WxH] [parts] [ids]   parts: foes,blows,stand,open,play (default: all)
// foes: each of the orchard's foes and both Wardens standing beside the Saint. blows: every attack of each (ids), photographed as it winds up,
// as it lands and after. stand: both last stands. open: how the stratum opens (toast, Crier, Descent panel). play: a stretch of auto play down there.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'foes,blows,stand,open,play').split(','), IDS = process.argv[5] ? process.argv[5].split(',') : null;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) bad++; };
const FOES = ['picker', 'windfall', 'redwasp', 'beekeeper', 'tiedOne'], WARD = ['pruner', 'firstTree'];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run&plain`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(300);
  const shot = (n) => p.screenshot({ path: `${S}/shots/${n}.png` });
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; G.bossIntro = null; G.enter = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 1; HS.SAVE.hero = 'saint'; HS.SAVE.story = 10; HS.SAVE.orchard = 1; HS.SAVE.cleared = 29; HS.SAVE.lairs = {}; HS.SAVE.told = new Proxy({}, { get: () => 1 });
    G.nextStory = null; G.nextRegion = null; G.nextOmens = []; G.nextArena = o.arena || null; G.nextStratum = o.st || 5; G.nextDiff = o.diff || 0; G.nextMap = o.map || 'rooms'; G.nextSeed = o.seed || 7; G.nextAuto = !!o.auto; HS.newRun(); G.state = 'play'; G.toast = null; G.banner = null; HS.DEV.god = true; }, o);
  const lone = () => p.evaluate(() => { for (const e of HS.enemies) { e.dead = true; e.gone = true; } HS.enemies.length = 0; HS.hazards.length = 0; HS.shots.length = 0; });
  const floor = () => p.evaluate(() => { const A = HS.room.arena; HS.player.x = A.x; HS.player.y = A.y + 46; HS.G.dmg = 0.01; });
  if (PARTS.includes('foes')) { await run({ arena: 'pruner' }); await floor(); await lone();
    await p.evaluate((L) => { L.forEach((id, i) => { const e = HS.spawnMonster(id, HS.player.x - 130 + i * 65, HS.player.y - 34 + (i % 2) * 8, {}); e.asleep = false; e.cds = e.cds.map(() => 99); e.speedK = 0; e.bound = 99; }); }, FOES); await p.waitForTimeout(1300); await shot('foes'); }
  if (PARTS.includes('blows')) for (const id of IDS || [...FOES, ...WARD]) {
    await run({ arena: 'pruner' }); await floor(); await lone(); const W = WARD.includes(id);
    const N = await p.evaluate((id) => { const D = HS.MON[id]; return [...D.attacks, ...(D.phases || []).flat()].length; }, id);
    for (let i = 0; i < N; i++) {
      const T = await p.evaluate(([id, i]) => { for (const e of HS.enemies) { e.dead = true; e.gone = true; } HS.enemies.length = 0; HS.hazards.length = 0; HS.shots.length = 0; const D = HS.MON[id], a = [...D.attacks, ...(D.phases || []).flat()][i], P = HS.player, far = Math.min(90, Math.max(26, (a.range || 60) * 0.6)); P.x = HS.room.arena.x; P.y = HS.room.arena.y + 46;
        const e = HS.spawnMonster(id, P.x - far, P.y - 8, {}); e.spawnDelay = 0; e.asleep = false; e.affixes = []; e.cds = e.cds.map(() => 99); e.state = 'windup'; e.atk = a; e.t = 0; e.tx = P.x; e.ty = P.y; e.ang = Math.atan2(P.y - e.y, P.x - e.x); e.face = 1; window.EE = e; return [a.type, a.windup]; }, [id, i]);
      const film = []; for (const at of [T[1] * 0.7, T[1] + 0.12, T[1] + 0.55, T[1] + 1.1]) { await p.evaluate((at) => new Promise((done) => { const t0 = window.T0E?.e === window.EE ? window.T0E.t : (window.T0E = { e: window.EE, t: HS.game.time }).t; const k = () => (HS.game.time - t0 >= at ? done() : requestAnimationFrame(k)); k(); }), at); film.push(await p.evaluate(() => HS.hazards.length + HS.shots.length)); await shot(`blow-${id}-${i}${T[0]}-${film.length}`); }
      ok(Math.max(...film) > 0 || ['swipe', 'lunge', 'cone', 'explode', 'summon', 'multidash'].includes(T[0]), `${id} ${T[0]}: hazards and shots ${film}`);
    }
  }
  if (PARTS.includes('stand')) for (const id of IDS || WARD) {
    await run({ arena: id, diff: 25 }); await floor(); await lone(); await p.evaluate(() => { HS.player.y += 40; HS.spawnWarden(); HS.game.warden.spawnDelay = 0; }); await p.waitForFunction(() => HS.game.warden.state !== 'spawn' && !HS.game.enter, null, { timeout: 30000 });
    await p.evaluate(() => { const w = HS.game.warden; w.affixes = []; w.phase = 2; w.hp = w.maxHp * 0.26; w.ward = 0; HS.hurtEnemy(w, w.maxHp, { x: w.x, y: w.y }); }); await p.waitForFunction(() => HS.game.warden && HS.game.warden.last, null, { timeout: 8000 }).catch(() => {});
    ok(await p.evaluate(() => !!(HS.game.warden && HS.game.warden.last)), `${id}: it stands up once more`); const n = [];
    for (let i = 0; i < 9; i++) { await p.waitForTimeout(750); n.push(await p.evaluate(() => HS.hazards.filter((h) => !h.done).length)); await shot(`stand-${id}-${i}`); } ok(Math.max(...n) > 5, `${id}: hazards ${n}`);
  }
  if (PARTS.includes('open')) {
    await p.evaluate(() => { HS.SAVE.orchard = 0; HS.SAVE.story = 10; HS.SAVE.strat = { c: {}, o: { 2: 1, 3: 1, 4: 1 } }; }); ok(await p.evaluate(() => !HS.strataOpen(5) && HS.strataOpen(4)), 'shut before 15 Stations of the Hollow Below are cleared');
    await run({ st: 4, arena: 'cardinal', diff: 18 }); await p.evaluate(() => { const i = HS.game.run.diff; let c = 0, n = 0; for (let k = 11; k < 30 && n < 14; k++) if (k !== i) { c |= 1 << k; n++; } HS.SAVE.orchard = 0; HS.SAVE.strat = { c: { 4: c }, o: { 2: 1, 3: 1, 4: 1 } }; }); ok(await p.evaluate(() => !HS.strataOpen(5)), 'still shut with 14'); await floor(); await lone(); await p.evaluate(() => { HS.spawnWarden(); const w = HS.game.warden; w.spawnDelay = 0; }); await p.waitForFunction(() => HS.game.warden.state !== 'spawn' && !HS.game.enter, null, { timeout: 30000 });
    await p.evaluate(() => { const w = HS.game.warden; w.hp = 1; w.ward = 0; w.phase = 2; HS.hurtEnemy(w, 1e7, { x: w.x, y: w.y }); }); await p.waitForTimeout(800); ok(await p.evaluate(() => HS.strataOpen(5)), 'open after the 15th');
    await p.waitForFunction(() => /ORCHARD/i.test((HS.game.toast && (HS.game.toast.msg || HS.game.toast.text || HS.game.toast)) || ''), null, { timeout: 15000 }).then(() => ok(true, 'a message says so'), () => ok(false, 'a message says so')); await shot('open-toast');
    await p.evaluate(() => { HS.game.warden = null; HS.enterTown(false); }); await p.waitForFunction(() => HS.game.scene === 'town' && HS.game.state === 'play', null, { timeout: 20000 }).catch(() => {});
    for (const more of [false, true]) { await p.evaluate((more) => { HS.game.dialog = null; HS.game.descent = { i: 29, t: 0, stratum: 5, more }; HS.game.state = 'descent'; }, more); await p.waitForTimeout(500); await shot(`open-panel${more ? 2 : 1}`); const T = await p.evaluate(() => HS.textProblems()); ok(!T.length, `Descent panel text ${JSON.stringify(T)}`); }
  }
  if (PARTS.includes('play')) for (const map of ['rooms', 'open']) {
    await run({ map, seed: 11, auto: true }); await p.evaluate(() => { HS.DEV.god = true; HS.G.dmg *= 6; });
    for (let i = 0; i < 6; i++) { await p.waitForTimeout(4000); await shot(`play-${map}-${i}`); } console.log(map, await p.evaluate(() => ({ kills: HS.game.run && HS.game.run.kills, by: [...new Set(HS.enemies.map((e) => e.type))] })));
  }
  const E = await p.evaluate(() => HS.ERRS || []); console.log('errors', errs.length + E.length, errs.slice(0, 4), E.slice(0, 4)); console.log(bad ? `${bad} BAD` : 'all ok'); await b.close();
})();
