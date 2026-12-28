// Playwright check. Serve the repo on :8123 first (PORT=). Round 232: how a class's sets play, nothing drawn.
// Usage: HERO=smith [STATION=12] [GEARST=8: gear from a shallower Station] [SETS=cinder,anvil,none] [JS='SETK.x = 2'] node tools/tests/play.cjs [secs] [seeds] [wardens]
// The auto pilot plays each set (six pieces, arms, that set's rites, gear of the Station, level 60, nine Wounds drawn from the seed) for so many
// game seconds on real maps, then stands alone with each Warden. Per set: kills a second, share of health lost to foes a minute, how
// often it would have died, share of the time in a Reckoning, middle health, seconds a Warden takes (deaths), and what did the damage.
// TALK=1 (round 247): the Station's own Saint level with its talents spent at random and four passives; STORY=9 meets the Warden as that chapter does.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const HERO = process.env.HERO || 'saint', ST = +(process.env.STATION || 12), SECS = +(process.argv[2] || 60), SEEDS = (process.argv[3] || '1,2,3').split(',').map(Number), GST = +(process.env.GEARST || ST), WD = (process.argv[4] || 'bellwright,cardinal').split(',').filter((q) => q !== '-');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(300);
  await p.evaluate(`SAVE.hero = '${HERO}'; persist = () => {}; tut.on = false; SAVE.story = 10; SAVE.opts = { ...(SAVE.opts || {}), gore: 'off' }; ${process.env.STORY ? `window.STORYK = ${process.env.STORY};` : ''} window.TALK = ${process.env.TALK ? 1 : 0}; var NORITE = ${process.env.NORITE ? 1 : 0}; ${process.env.JS || ''}; 0`);
  const sets = process.env.SETS ? process.env.SETS.split(',') : [...await p.evaluate('mySets()'), 'none'];
  for (const set of sets) { const R = [], W = [];
    for (const seed of SEEDS) for (const wid of [null, ...WD]) { const r = await p.evaluate(`(${((set, seed, st, wid, secs, gst) => {
      let z = 991 * seed + 7; Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
      const own = (s) => (riteList(s).find((q) => q.set === (set === 'none' ? VSET_START() : set)) || riteList(s)[0]).id; function VSET_START() { return starterSet(); }
      SAVE.riteGot = NORITE ? {} : { blossom: 1, shearing: 1, swarm: 1, deeproots: 1 }; SAVE.cleared = st - 1; SAVE.lvl = 60; SAVE.talents = {}; SAVE.passives = []; for (const sl of SLOT_ORDER) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, gst);
      if (set !== 'none') { for (const sl of VSETS[set].slots.slice(0, 6)) { const it = makeItem(sl, 4, 'X', undefined, gst); it.set = set; SAVE.equip[sl] = it; } for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(set, sl, gst); }
      if (window.TALK) { SAVE.lvl = Math.min(100, Math.round(st * 2.6)); const N = TALENT_TREES.flatMap((T) => T.nodes); for (let g = 0; talPts() > 0 && g < 900; g++) { const O = N.filter((n) => (SAVE.talents[n.id] || 0) < n.max && talOpen(n)); if (!O.length) break; const n = O[Math.floor(Math.random() * O.length)]; SAVE.talents[n.id] = (SAVE.talents[n.id] || 0) + 1; } SAVE.passives = myPass().filter((q) => !q.stat).slice(0, 4).map((q) => q.id); }
      const R0 = { m1: own('m1'), m2: own('m2'), pen: own('pen') }; SAVE[{ saint: 'rites', mendicant: 'mrites', anchoress: 'arites', smith: 'srites' }[heroId()]] = R0;
      game.nextDiff = st - 1; game.nextStratum = 1; game.nextOmens = []; game.nextSeed = 40 + seed; game.nextMap = 'open'; if (wid) game.nextArena = wid; newRun(); tut.on = false; SAVE.autoW = { on: true, off: 2, def: 2, util: 0 }; game.run.auto = true; game.state = 'play';
      game.run.level = 10; game.run.xpBase = 1e15; for (let i = 0; i < 9; i++) { const L = WOUNDS.filter((w) => !w.mythic && !w.rite && (!w.hero || w.hero === heroId())), w = L[Math.floor(Math.random() * L.length)]; game.run.wounds[w.id] = Math.min(w.max, (game.run.wounds[w.id] || 0) + 1); } applyGear(true); const P = player; P.hp = P.maxHp; let e = null;
      if (wid && window.STORYK != null) game.run.story = STORYK;
      if (wid) { enemies = []; const A = room.arena; if (A) { P.x = A.x - 60; P.y = A.y + 30; unstick(P, 5); } spawnWarden(wid); e = game.warden; }
      let t = 0, dead = 0, up = 0, hpK = 0, n = 0; const h = () => Object.values(game.run.hurt || {}).reduce((a, v) => a + v, 0), k0 = game.kills, S = isSmith() ? SM() : null; let ir = 0;
      for (let i = 0; i < 60 * (wid ? 150 : secs) && !(e && e.dead); i++) { if (game.state !== 'play') { game.state = 'play'; game.stig = null; game.dialog = null; P.dead = false; if (P.hp <= 0) { dead++; P.hp = P.maxHp; } } if (!wid) game.toll.v = Math.min(game.toll.v, game.toll.max * 0.5); update(1 / 60); if (!e || !(e.spawnDelay > 0)) t += 1 / 60; if (P.hp < P.maxHp * (S ? 0.03 : 0.08)) { dead++; P.hp = P.maxHp; } n++; if (P.rainT > 0) up++; hpK += Math.max(0, P.hp) / P.maxHp; if (S) ir += SM().iron / P.maxHp; }
      const by = Object.entries(game.run.dmgBy || {}).sort((a, c) => c[1] - a[1]), tot = by.reduce((a, q) => a + q[1], 0) || 1;
      return { kps: (game.kills - k0) / t, lost: h() / P.maxHp / t * 60, dead, up: up / n, hpK: hpK / n, ir: ir / n, t, left: e && !e.dead ? e.hp / e.maxHp : 0, hp: P.maxHp, by: by.slice(0, 6).map(([k, v]) => `${k} ${Math.round(v / tot * 100)}`).join(' ') }; }).toString()})('${set}', ${seed}, ${ST}, ${wid ? `'${wid}'` : null}, ${SECS}, ${GST})`); (wid ? W : R).push(r); }
    const av = (L, k) => L.reduce((a, r) => a + r[k], 0) / Math.max(1, L.length);
    console.log(`${set.padEnd(10)} kps ${av(R, 'kps').toFixed(2)} lost/min ${av(R, 'lost').toFixed(1)} deaths ${av(R, 'dead').toFixed(1)} up ${Math.round(av(R, 'up') * 100)}% hp ${Math.round(av(R, 'hpK') * 100)}%${HERO === 'smith' ? ` iron ${Math.round(av(R, 'ir') * 100)}%` : ''} | warden ${W.length ? `${av(W.map((w) => ({ t: w.left > 0.02 ? w.t / Math.max(0.05, 1 - w.left) : w.t })), 't').toFixed(0)}s deaths ${av(W, 'dead').toFixed(1)}` : '-'} | ${R[0].by} | ${W[0] ? W[0].by : ''}`); }
  if (process.env.SAY) console.log('say', JSON.stringify(await p.evaluate(process.env.SAY))); // round 238: anything JS= has counted
  const E = await p.evaluate(() => (HS.ERRS || []).map((e) => JSON.stringify(e).slice(0, 300)).slice(0, 5)); console.log('errors', errs.length, errs.slice(0, 2), E); await b.close();
})();
