// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: HERO=saint [STATION=12] [KIT=set] [JS='OWN.past.k = 5'] node tools/tests/powers.cjs [secs] [seeds] [ids|own|all]
// Round 250: what one Hallowed power is worth, measured without drawing. The Saint wears six pieces of a set with that set's rites, runs a fixed loop,
// dashes every 1.6 s and holds every button; the power is held at the altar, everything else and the dice stay the same. Against no power: kills a
// second and damage in a dense crowd (rares and elites in it), health lost there (what comes back is taken off), damage on a Warden that cannot die.
// ids are LEGENDS ids; `own` the eight that lie in one place each, `all` every piece of the class (default).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const secs = +(process.argv[2] || 40), seeds = (process.argv[3] || '1,2').split(',').map(Number), WHO = process.argv[4] || 'all', HERO = process.env.HERO || 'saint', ST = +(process.env.STATION || 12), KIT = process.env.KIT || '';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const boot = async () => { await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room && HS.room.props, null, { timeout: 30000 }); await p.waitForTimeout(300); await p.evaluate(`SAVE.hero = '${HERO}'; persist = () => {}; tut.on = false; SAVE.story = 10; SAVE.opts = { ...(SAVE.opts || {}), gore: 'off' }; ${process.env.JS || ''}; 0`); };
  await boot(); // a fresh page for every power: the Bloodsmith carried something from one run into the next
  const L = (await p.evaluate(`LEGENDS.filter((L) => !L.hero || L.hero === '${HERO}').map((L) => [L.id, L.from || ''])`)).filter(([id, f]) => WHO === 'all' || (WHO === 'own' ? f === 'home' : WHO.split(',').includes(id)));
  const rows = {};
  for (const [id, from] of [['none', ''], ...L]) { if (id !== 'none') await boot(); for (const seed of seeds) for (const boss of [0, 1]) {
    const r = await p.evaluate(`(${((id, seed, boss, secs, st, kit) => {
      let z = 12345 * seed; Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
      const set = kit || mySets()[0], own = (s) => (riteList(s).find((q) => q.set === set) || riteList(s)[0]).id; DEV.god = false; SAVE.cleared = st - 1; SAVE.lvl = 60; SAVE.talents = {}; SAVE.passives = []; SAVE.gems = []; SAVE.win = null; SAVE.equip = {};
      z = 777; if (!window.__eq) { const eq = {}; for (const sl of SLOT_ORDER) eq[sl] = makeItem(sl, 2, 'X', undefined, st); for (const sl of VSETS[set].slots.slice(0, 6)) { const it = makeItem(sl, 4, 'X', undefined, st); it.set = set; eq[sl] = it; } for (const sl of ['bow', 'quiver']) eq[sl] = armsItem(set, sl, st); window.__eq = JSON.stringify(eq); }
      z = 12345 * seed + 1; // the first build made the gear: the dice start anew
      SAVE.equip = JSON.parse(window.__eq); SAVE.altar = { known: id === 'none' ? [] : [id], sockets: id === 'none' ? {} : { s0: id } }; SAVE[{ saint: 'rites', mendicant: 'mrites', anchoress: 'arites', smith: 'srites', sling: 'lrites' }[heroId()]] = { m1: own('m1'), m2: own('m2'), pen: own('pen') };
      Object.assign(game, { nextDiff: st - 1, nextStratum: 1, nextOmens: [], nextSeed: 40 + seed, nextMap: 'open' }); newRun(); tut.on = false; game.run.level = 10; game.run.wounds = {}; game.run.xpBase = 1e15; game.stigAt = 1e9; game.state = 'play'; const P = player; G.vl = null; for (const k of ['vlT', 'vlU', 'pastT', 'bootT', 'roadK', 'svn', 'sew']) P[k] = k === 'sew' ? null : 0; applyGear(true);
      for (const e of enemies) e.dead = true; enemies.length = 0; const hx = P.x, hy = P.y, mix = ['risen', 'crawler', 'acolyte', 'flagellant', 'risen']; let W = null, lost = 0, dmg = 0, last = 1e12, n0 = 0; const cap = P.maxHp * 0.7; P.hp = cap;
      if (boss) { W = spawnMonster('risen', P.x + 60, P.y, { room: game.curRoom.id, tier: 'rare' }); W.spawnDelay = 0; W.asleep = false; W.boss = true; W.hp = W.maxHp = 1e12; }
      const k0 = game.kills, N = secs * 60;
      for (let i = 0; i < N; i++) {
        if (game.state !== 'play') { game.state = 'play'; game.stig = null; game.dialog = null; }
        lost += cap - P.hp; P.hp = cap; P.dead = false; game.run.breath = false;
        if (!boss && i % 6 === 0) { const n = enemies.filter((e) => !e.dead).length; for (let k = n; k < 34; k++) { const a = Math.random() * 6.283, d = 110 + Math.random() * 90, X = hx + Math.cos(a) * d, Y = hy + Math.sin(a) * d * 0.7; if (room.isSolid(Math.floor(X / 16), Math.floor(Y / 16))) continue; n0++; const m = spawnMonster(mix[n0 % 5], X, Y, { room: game.curRoom.id, tier: n0 % 90 === 0 ? 'elite' : n0 % 14 === 0 ? 'rare' : undefined }); m.asleep = false; } }
        if (W) { dmg += last - W.hp; if (W.hp < 5e11) W.hp = 1e12; last = W.hp; }
        const T = i / 60, dx = hx + Math.cos(T * 1.7) * 46 - P.x, dy = hy + Math.sin(T * 1.7) * 30 - P.y, dl = Math.hypot(dx, dy) || 1; input.mx = dl > 4 ? dx / dl : 0; input.my = dl > 4 ? dy / dl : 0; input.m1 = input.m2 = input.pen = true; if (i % 96 === 0) input.dash = true;
        if (Math.hypot(P.x - hx, P.y - hy) > 150) { P.x = hx; P.y = hy; } update(1 / 60);
      }
      const by = Object.values(game.run.dmgBy || {}).reduce((a, c) => a + c, 0); game.state = 'pause'; return { kps: (game.kills - k0) / secs, out: by / secs, lost: lost / secs / P.maxHp * 100, dps: dmg / secs }; }).toString()})('${id}', ${seed}, ${boss}, ${secs}, ${ST}, '${KIT}')`);
    const R = (rows[id] ||= { from, kps: [], out: [], lost: [], dps: [] }); if (boss) R.dps.push(r.dps); else { R.kps.push(r.kps); R.out.push(r.out); R.lost.push(r.lost); }
  } }
  const av = (a) => a.reduce((x, y) => x + y, 0) / a.length, B = rows.none, k = (R, q) => (av(R[q]) / av(B[q])).toFixed(2).padStart(5); console.log(HERO, 'station', ST, 'none: kills', av(B.kps).toFixed(2), 'lost % a second', av(B.lost).toFixed(2), 'warden', Math.round(av(B.dps)));
  for (const [id, R] of Object.entries(rows).sort((a, c) => av(c[1].kps) * av(c[1].dps) - av(a[1].kps) * av(a[1].dps))) console.log(id.padEnd(15), R.from.padEnd(8), 'kills x', k(R, 'kps'), ' damage x', k(R, 'out'), ' lost', (av(R.lost) - av(B.lost)).toFixed(2).padStart(6), ' warden x', k(R, 'dps'));
  console.log('errors', errs.length, errs.slice(0, 2), JSON.stringify(await p.evaluate(() => (HS.ERRS || []).slice(0, 2)))); await b.close();
})();
