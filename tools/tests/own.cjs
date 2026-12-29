// Playwright check. Serve the repo on :8123 first (PORT=). Round 254: does a set's own rite hold its place against a stranger?
// Usage: HERO=sling [STATION=14] [SETS=stakes,dice] [SLOTS=m1,m2,pen] [ONLY=own|<rite,rite>] [HPK=5] [JS='RITE_K.vault = 2'] node tools/tests/own.cjs [secs] [seeds]
// Each set (six pieces, arms, gear of the Station, no talents or Wounds) with its own three rites, then with every other rite of the
// class in one of the three places. The auto pilot plays in a crowd that is filled up again and again (tough foes, HPK), then against
// one great foe that never dies. Per rite: damage to the crowd and to the one, against the set's own rite there (1.00), and both together.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const HERO = process.env.HERO || 'saint', ST = +(process.env.STATION || 14), SECS = +(process.argv[2] || 10), SEEDS = (process.argv[3] || '1,2').split(',').map(Number), HPK = +(process.env.HPK || 5);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run&plain`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(300);
  await p.evaluate(`SAVE.hero = '${HERO}'; persist = () => {}; tut.on = false; SAVE.story = 10; SAVE.opts = { ...(SAVE.opts || {}), gore: 'off' }; ${process.env.JS || ''}; 0`);
  const one = (set, swap, seed, mode) => p.evaluate(`(${((set, swap, seed, mode, st, secs, hpk) => {
    let z = 991 * seed + 7; Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
    SAVE.riteGot = { blossom: 1, shearing: 1, swarm: 1, deeproots: 1, redseed: 1 }; SAVE.cleared = st - 1; SAVE.lvl = 60; SAVE.talents = {}; SAVE.passives = []; for (const sl of SLOT_ORDER) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, st);
    for (const sl of VSETS[set].slots.slice(0, 6)) { const it = makeItem(sl, 4, 'X', undefined, st); it.set = set; SAVE.equip[sl] = it; } if (ARMS[set]) for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(set, sl, st);
    const own = (s) => (riteList(s).find((q) => q.set === set) || riteList(s)[0]).id, R0 = { m1: own('m1'), m2: own('m2'), pen: own('pen'), ...swap }; SAVE[{ saint: 'rites', mendicant: 'mrites', anchoress: 'arites', smith: 'srites', sling: 'lrites' }[heroId()]] = R0;
    game.nextDiff = st - 1; game.nextStratum = 1; game.nextOmens = []; game.nextSeed = 40 + seed; game.nextMap = 'open'; newRun(); tut.on = false; SAVE.autoW = { on: false, off: 2, def: 2, util: 0 }; game.run.auto = true; game.run.xpBase = 1e15; game.stigAt = 1e9; game.state = 'play'; applyGear(true);
    for (const e of enemies) e.dead = true; const P = player, mix = ['risen', 'crawler', 'acolyte', 'flagellant', 'risen']; P.hp = P.maxHp; let boss = null; const home = { x: P.x, y: P.y };
    if (mode === 'one') { boss = spawnMonster('risen', P.x + 60, P.y, { room: game.curRoom.id, tier: 'rare' }); boss.spawnDelay = 0; boss.asleep = false; boss.boss = true; boss.hp = boss.maxHp = 1e13; }
    for (let i = 0; i < secs * 60; i++) { if (game.state !== 'play') { game.state = 'play'; game.stig = null; game.dialog = null; P.dead = false; } P.hp = Math.max(P.hp, P.maxHp * (isSmith() ? 0.45 : 0.7)); game.toll.v = 0;
      if (mode === 'crowd' && i % 6 === 0) { const n = enemies.filter((e) => !e.dead).length; for (let k = n; k < 24; k++) { const a = Math.random() * 6.283, d = 100 + Math.random() * 80, X = P.x + Math.cos(a) * d, Y = P.y + Math.sin(a) * d * 0.7; if (room.isSolid(Math.floor(X / 16), Math.floor(Y / 16))) continue; const m = spawnMonster(mix[k % 5], X, Y, { room: game.curRoom.id, tier: k % 12 === 0 ? 'rare' : undefined }); m.asleep = false; m.hp *= hpk; m.maxHp *= hpk; } }
      if (boss) { if (boss.hp < 5e12) boss.hp = 1e13; if (Math.hypot(boss.x - P.x, boss.y - P.y) > 200) { boss.x = P.x + 60; boss.y = P.y; } } update(1 / 60); }
    return Object.values(game.run.dmgBy || {}).reduce((a, v) => a + v, 0) / secs; }).toString()})('${set}', ${JSON.stringify(swap)}, ${seed}, '${mode}', ${ST}, ${mode === 'one' ? Math.max(8, SECS) : SECS}, ${HPK})`);
  const both = async (set, swap) => { let c = 0, o = 0; for (const s of SEEDS) { c += await one(set, swap, s, 'crowd'); o += await one(set, swap, s, 'one'); } return [c / SEEDS.length, o / SEEDS.length]; };
  const sets = process.env.SETS ? process.env.SETS.split(',') : await p.evaluate('mySets()'), slots = (process.env.SLOTS || 'm1,m2,pen').split(','), R = await p.evaluate("Object.fromEntries(['m1', 'm2', 'pen'].map((s) => [s, riteList(s).map((q) => [q.id, q.set])]))");
  for (const set of sets) { const me = await both(set, {}); console.log(`${set.padEnd(10)} own  crowd ${me[0].toExponential(2)} one ${me[1].toExponential(2)}`); if (process.env.ONLY === 'own') continue;
    for (const sl of slots) { const mine = (R[sl].find((q) => q[1] === set) || R[sl][0])[0], L = []; for (const [id] of R[sl]) if (id !== mine && (!process.env.ONLY || process.env.ONLY.split(',').includes(id))) { const r = await both(set, { [sl]: id }), a = r[0] / me[0], c = r[1] / me[1]; L.push([Math.sqrt(a * c), id, a, c]); }
      console.log(`  ${set} ${sl} ${mine}: ${L.sort((x, y) => y[0] - x[0]).map((q) => `${q[1]} ${q[0].toFixed(2)} (${q[2].toFixed(2)} ${q[3].toFixed(2)})`).join(', ')}`); } }
  console.log('errors', errs.length, errs.slice(0, 2)); await b.close();
})();
