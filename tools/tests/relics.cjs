// Playwright check. Serve the repo on :8123 first.
// Usage: HERO=saint node tools/tests/relics.cjs [secs] [station] [builds] [seeds]
// Round 209: the rare enchants measured without drawing: the game is stepped as fast as it goes (about 15 times real
// time), the Saint runs a fixed loop, dashes every 1.6 s
// and holds every button, health is refilled. Three measures a build, each against no enchant: kills a second in a
// dense crowd, health lost a second there, and damage a second on one Warden that cannot die. Builds are the ids of
// rare enchants, `combo` (all ten) and `old` (ten plain ones) for comparison; I and II are the tiers.
// Round 211: `pic:<id>` (or `pic:` for all six) measures a broken picture of the Window, without what its pieces give.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const secs = +(process.argv[2] || 40), station = +(process.argv[3] || 14), only = (process.argv[4] || '').split(',').filter(Boolean), seeds = (process.argv[5] || '1,2').split(',').map(Number), HERO = process.env.HERO || 'saint';
const RARE = ['soullamp', 'plate', 'deepwell', 'soles', 'leftbehind', 'stopclock', 'firststone', 'millstone', 'lots', 'longfuse'], OLD = ['emberwake', 'stormlink', 'hunger', 'reaper', 'boneward', 'splinter', 'frostbite', 'echo', 'relentless', 'phantom'];
const SLOTS = ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver'];
const BUILDS = [['none', [], 1]]; for (const id of RARE) for (const t of [1, 2]) BUILDS.push([`${id} ${'I'.repeat(t)}`, [id], t]); for (const t of [1, 2]) BUILDS.push([`combo ${'I'.repeat(t)}`, RARE, t], [`old ${'I'.repeat(t)}`, OLD, t]); if (process.env.EACH) for (const id of OLD) for (const t of [1, 2]) BUILDS.push([`${id} ${'I'.repeat(t)}`, [id], t]);
if (only.some((o) => o.startsWith('pic'))) for (const id of ['bell', 'candles', 'grave', 'eclipse', 'sower', 'thread']) BUILDS.push([`pic:${id}`, [id], 0]);
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'] })).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(500);
  const rows = {};
  for (const [name, ench, tier] of BUILDS.filter(([n]) => !only.length || n === 'none' || only.some((o) => n.startsWith(o)))) for (const seed of seeds) for (const mode of ['crowd', 'warden']) {
    const r = await p.evaluate(([st, ench, tier, SLOTS, seed, HERO, secs, mode]) => {
      let x = 12345 * seed; Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
      window.HS_AUTOSTIG = false; HS.tut.on = false; HS.DEV.god = false; HS.SAVE.gems = []; HS.SAVE.gemEq = {}; HS.SAVE.virtues = {}; HS.SAVE.altar = { known: [], sockets: {} }; HS.SAVE.passives = []; HS.SAVE.riteXp = {};
      // The same ten pieces for every build: made once, then copied.
      if (!window.__eq) {
        const eq = {}; for (const sl of SLOTS) eq[sl] = HS.makeItem(sl, 2, 'X', undefined, st);
        for (const sl of HS.VSETS.nails.slots) { const it = HS.makeItem(sl, 4, 'X', undefined, st); it.set = 'nails'; eq[sl] = it; }
        for (const sl of ['bow', 'quiver']) eq[sl] = HS.armsItem('nails', sl, st);
        for (const it of Object.values(eq)) it.stats = it.stats.map(([k]) => { const [a, b] = HS.qualRange(k, it.ri, 4); return [k, Math.round((a + b) / 2), 4]; });
        window.__eq = JSON.stringify(eq);
      }
      HS.SAVE.equip = JSON.parse(window.__eq);
      const pic = tier ? null : ench[0]; if (pic) ench = []; HS.SAVE.win = { p: [], g: 2 }; ench.forEach((id, i) => { HS.SAVE.equip[SLOTS[i]].ench = id; HS.SAVE.equip[SLOTS[i]].enchT = tier; });
      HS.SAVE.lvl = 60; HS.SAVE.hero = HERO; HS.SAVE.rites = { m1: 'storm', m2: 'nailring', pen: 'volley' }; HS.SAVE.mrites = { m1: 'nailburst', m2: 'shards', pen: 'hundredblows' };
      HS.game.nextDiff = st - 1; HS.game.nextStratum = 1; HS.game.nextOmens = []; HS.game.nextSeed = 40 + seed; HS.game.nextMap = 'open'; HS.newRun(); HS.tut.on = false; const G0 = HS.game; G0.stigAt = 1e9; G0.run.wounds = {}; G0.run.xpBase = 1e15; G0.state = 'play'; HS.applyGear(true);
      for (const e of HS.enemies) e.dead = true; const P = HS.player, home = { x: P.x, y: P.y }, mix = ['risen', 'crawler', 'acolyte', 'flagellant', 'risen']; let boss = null, lost = 0, hp = P.maxHp, dmg = 0; P.hp = hp;
      if (mode === 'warden') { boss = HS.spawnMonster('risen', P.x + 60, P.y, { room: G0.curRoom.id, tier: 'rare' }); boss.spawnDelay = 0; boss.asleep = false; boss.boss = true; boss.hp = boss.maxHp = 1e12; }
      const k0 = G0.kills, t0 = G0.time, N = secs * 60; let last = 1e12;
      for (let i = 0; i < N; i++) {
        if (G0.state !== 'play') { G0.state = 'play'; G0.stig = null; G0.dialog = null; }
        if (P.hp < hp) lost += hp - P.hp; P.hp = hp = P.maxHp; G0.run.breath = false;
        if (mode === 'crowd' && i % 6 === 0) { const n = HS.enemies.filter((e) => !e.dead).length; for (let k = n; k < 40; k++) { const a = Math.random() * 6.283, d = 110 + Math.random() * 90, X = home.x + Math.cos(a) * d, Y = home.y + Math.sin(a) * d * 0.7; if (HS.room.isSolid(Math.floor(X / 16), Math.floor(Y / 16))) continue; const m = HS.spawnMonster(mix[k % 5], X, Y, { room: G0.curRoom.id, tier: k % 10 === 0 ? 'rare' : undefined }); m.asleep = false; } }
        if (boss) { dmg += last - boss.hp; if (boss.hp < 5e11) boss.hp = 1e12; last = boss.hp; }
        if (pic) HS.WIN.pics = { [pic]: true }; const T0 = i / 60, dx = home.x + Math.cos(T0 * 1.7) * 46 - P.x, dy = home.y + Math.sin(T0 * 1.7) * 30 - P.y, dl = Math.hypot(dx, dy) || 1; HS.input.mx = dl > 4 ? dx / dl : 0; HS.input.my = dl > 4 ? dy / dl : 0; HS.input.m1 = HS.input.m2 = HS.input.pen = true; if (i % 96 === 0) HS.input.dash = true;
        if (Math.hypot(P.x - home.x, P.y - home.y) > 150) { P.x = home.x; P.y = home.y; }
        update(1 / 60);
      }
      const dt = G0.time - t0, by = Object.entries(G0.run.dmgBy || {}).sort((a, c) => c[1] - a[1]).slice(0, 6), tot = Object.values(G0.run.dmgBy || {}).reduce((a, c) => a + c, 0) || 1; G0.state = 'pause';
      return { out: Object.values(G0.run.dmgBy || {}).reduce((a, c) => a + c, 0) / dt, kps: (G0.kills - k0) / dt, lost: lost / dt / P.maxHp * 100, dps: dmg / dt, by: by.map(([k, v]) => `${k} ${Math.round(v / tot * 100)}`).join(' ') };
    }, [station, ench, tier, SLOTS, seed, HERO, secs, mode]);
    const R = (rows[name] ||= { out: [], kps: [], lost: [], dps: [], by: '' }); if (mode === 'crowd') { R.kps.push(r.kps); R.out.push(r.out); R.lost.push(r.lost); R.by = r.by; } else R.dps.push(r.dps);
  }
  const av = (a) => a.reduce((x, y) => x + y, 0) / a.length, B = rows.none; console.log(HERO, 'station', station, 'none: kills', av(B.kps).toFixed(2), 'lost %', av(B.lost).toFixed(2), 'warden', Math.round(av(B.dps)));
  for (const [n, R] of Object.entries(rows)) if (n !== 'none') console.log(n.padEnd(15), 'kills x', (av(R.kps) / av(B.kps)).toFixed(2), ' damage x', (av(R.out) / av(B.out)).toFixed(2), ' lost x', (av(R.lost) / av(B.lost)).toFixed(2), ' warden x', (av(R.dps) / av(B.dps)).toFixed(2), ' ', R.by);
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
