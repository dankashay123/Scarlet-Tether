// Round 241. node tools/tests/round241.cjs <outDir> [WxH] [parts] [ids]
//   blows  the new attack of the Hollow Saint, the Pruner and the First Tree (ids), in its second and third phase: twelve photos, and what hits
//          a Saint standing still (WALK=1 walks, PILOT=1 lets the auto pilot dodge)
const { chromium } = require('playwright'); const fs = require('fs');
const [S = '.', size = '844x390', parts = 'blows', ids = ''] = process.argv.slice(2), [VW, VH] = size.split('x').map(Number), PARTS = parts.split(','), IDS = ids ? ids.split(',') : [], PORT = process.env.PORT || 8123;
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: +process.env.DPR || 1, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400))); const ev = (f, a) => p.evaluate(f, a), wait = (t) => p.waitForTimeout(t), shot = (n, clip) => p.screenshot({ path: `${S}/shots/r241-${n}.png`, clip });
  await p.goto(`http://localhost:${PORT}/?run&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await wait(800);
  await ev(() => { SAVE.story = 10; SAVE.cleared = 14; SAVE.orchard = true; SAVE.lvl = 60; SAVE.told = Object.fromEntries(Object.keys(GUIDE).map((k) => [k, 1])); SAVE.met = {}; SAVE.metOdile = true; SAVE.homecoming = true; SAVE.crierDay = dayKey(); });
  if (PARTS.includes('blows')) for (const id of ['hollowSaint', 'pruner', 'firstTree'].filter((h) => !IDS.length || IDS.includes(h))) for (const ph of [1, 2]) {
    await ev(([id, ph]) => { SAVE.hero = 'saint'; persist = () => {}; game.nextDiff = 11; game.nextStratum = MON[id].stratum; game.nextOmens = []; game.nextSeed = 12; game.nextArena = id; game.nextMap = 'rooms'; newRun(); tut.on = false; game.state = 'play'; game.run.xpBase = 1e15; enemies = []; const A = room.arena; if (A) { player.x = A.x; player.y = A.y + 40; unstick(player, 5); }
      G.dmg = 0.01; const e = spawnMonster(id, player.x - 78, player.y - 14, {}); wardenArt(id); e.spawnDelay = 0; e.asleep = false; e.boss = true; e.affixes = []; e.phase = ph; e.cds = e.cds.map(() => 99); const a = MON[id].phases[0][0]; e.atk = a; e.state = 'windup'; e.t = 0; e.tx = player.x; e.ty = player.y; e.ang = Math.atan2(player.y - e.y, player.x - e.x); e.face = 1; window.EE = e; window.HURT = {}; const d0 = damagePlayer; if (!window.D0) { window.D0 = d0; damagePlayer = (s, d, p, how) => { HURT[how] = (HURT[how] || 0) + 1; }; } window.T0 = game.time; }, [id, ph]);
    await wait(700); const n = 12; if (process.env.PILOT) await ev(() => { game.run.auto = true; game.pilot = true; }); for (let i = 0; i < n; i++) { await p.waitForFunction((t) => game.time - T0 >= t, 0.7 + i * 0.38, { timeout: 20000 }); if (process.env.WALK) await ev((i) => { Object.assign(input, { mx: Math.cos(i * 0.7), my: Math.sin(i * 0.7) }); }, i); await shot(`${id}-${ph}-${i}`); } await wait(1500);
    console.log(id, 'phase', ph + 1, 'type', await ev(() => EE.atk && EE.atk.type), 'standing still is hit by', JSON.stringify(await ev(() => HURT)), 'left on the floor', await ev(() => hazards.length)); await ev(() => { hazards = []; shots = []; });
  }
  console.log('errors', errs.length, errs.slice(0, 3), await ev(() => (HS.ERRS || []).slice(0, 4).map((e) => JSON.stringify(e).slice(0, 300)))); await b.close();
})();
