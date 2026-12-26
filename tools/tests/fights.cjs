// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: HERO=saint STATIONS=1,3,5,7,10 [LAG=1] [KIT=set] node tools/tests/fights.cjs [warden,warden,...] [trials]
// Round 221: how long a Warden takes at the first ten Stations, nothing drawn: the auto pilot alone with it, in plain pieces of the
// Station itself (LAG=n: n Stations older; KIT=set: six pieces of a set), a Saint level to match with its talents spent at random, three passives and nine random ranks of Wounds.
// Per Warden and Station: seconds from standing up to dead, how often the Saint would have died, and the middle of all of them.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const HERO = process.env.HERO || 'saint', STS = (process.env.STATIONS || '1,3,5,7,10').split(',').map(Number), TR = +(process.argv[3] || 2), LAG = +(process.env.LAG || 0), KIT = process.env.KIT || '';
const S1 = ['bellwright', 'candlemass', 'cardinal', 'charnelKing', 'ladyOfNails'], S2 = ['tideBishop', 'organist'], S3 = ['ossuarch', 'ashWidow'], IDS = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : [...S1, ...S2, ...S3], from = (id) => (S2.includes(id) ? 4 : S3.includes(id) ? 7 : 1);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = [], all = {}, info = {}; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(300);
  await p.evaluate(`SAVE.hero = '${HERO}'; persist = () => {}; tut.on = false; SAVE.story = 10; SAVE.opts = { ...(SAVE.opts || {}), gore: 'off' }; 0`);
  for (const id of IDS) { const out = []; for (const st of STS) { if (st < from(id)) { out.push('      -     '); continue; } const R = [];
    for (let k = 1; k <= TR; k++) R.push(await p.evaluate(`(${((id, st, seed, lag, kit) => {
      let z = 991 * seed + id.length * 7 + st; Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
      const il = Math.max(1, st - lag), set = heroSets()[0]; SAVE.cleared = st - 2; SAVE.lvl = Math.round(2 + st * 2.5); for (const sl of SLOT_ORDER) SAVE.equip[sl] = makeItem(sl, st < 3 ? 1 : 2, 'X', undefined, il); if (kit) for (const sl of VSETS[set].slots.slice(0, 6)) { const it = makeItem(sl, 4, 'X', undefined, il); it.set = set; SAVE.equip[sl] = it; }
      SAVE.talents = {}; const N = TAL_NODES.map((q) => (typeof q === 'string' ? TALENT_TREES.flatMap((T) => T.nodes).find((n) => n.id === q) : q)).filter(Boolean); for (let g = 0; talPts() > 0 && g < 900; g++) { const O = N.filter((n) => (SAVE.talents[n.id] || 0) < n.max && talOpen(n)); if (!O.length) break; const n = O[Math.floor(Math.random() * O.length)]; SAVE.talents[n.id] = (SAVE.talents[n.id] || 0) + 1; }
      SAVE.passives = PASSIVES.filter((q) => !q.stat).slice(0, 3).map((q) => q.id); applyGear();
      game.nextDiff = st - 1; game.nextStratum = MON[id].stratum || 1; game.nextOmens = []; game.nextSeed = 40 + seed; game.nextArena = id; game.nextMap = 'open'; newRun(); tut.on = false; SAVE.autoW = { on: true, off: 2, def: 2, util: 0 }; game.run.auto = true; game.state = 'play'; enemies = []; const A = room.arena; if (A) { player.x = A.x - 60; player.y = A.y + 30; unstick(player, 5); }
      game.run.level = 10; for (let i = 0; i < 9; i++) { const L = WOUNDS.filter((w) => !w.mythic && !w.rite && (!w.hero || w.hero === heroId())), w = L[Math.floor(Math.random() * L.length)]; game.run.wounds[w.id] = Math.min(w.max, (game.run.wounds[w.id] || 0) + 1); } applyGear(); player.hp = player.maxHp; spawnWarden(id); const e = game.warden, P = player; let t = 0, dead = 0, was = 0;
      for (let i = 0; i < 60 * 200 && !e.dead; i++) { if (game.state !== 'play') { game.state = 'play'; game.stig = null; game.dialog = null; P.dead = false; if (P.hp <= 0) { dead++; P.hp = P.maxHp; } } update(1 / 60); if (!(e.spawnDelay > 0)) t += 1 / 60; if (P.hp < P.maxHp * 0.08) { dead++; P.hp = P.maxHp; } }
      return { t, dead, left: e.dead ? 0 : e.hp / e.maxHp, pts: Object.values(SAVE.talents).reduce((q, v) => q + v, 0), sa: Math.round(playerSanctity() / stationNeed(st - 1) * 100) }; }).toString()})('${id}', ${st}, ${k}, ${LAG}, '${KIT}')`));
    const av = (g) => R.reduce((q, r) => q + g(r), 0) / R.length; (all[st] ||= []).push(...R.map((r) => r.t)); info[st] = `${R[0].sa}% of the Sanctity asked, ${R[0].pts} talents`; out.push(`${av((r) => r.t).toFixed(0).padStart(4)}s ${av((r) => r.dead).toFixed(1)}x${R.some((r) => r.left) ? '!' : ' '}`.padEnd(12)); }
    console.log(HERO.padEnd(10), id.padEnd(12), out.join(' ')); }
  console.log(HERO, KIT ? 'set' : 'plain', 'Station', STS.map((st) => { const L = (all[st] || []).sort((a, c) => a - c); return `${st}: middle ${L.length ? L[L.length >> 1].toFixed(0) : '-'}s (${L.length ? L[0].toFixed(0) : '-'} to ${L.length ? L[L.length - 1].toFixed(0) : '-'}; ${info[st]})`; }).join('; '));
  console.log('errors', errs.length, errs.slice(0, 2)); await b.close();
})();
