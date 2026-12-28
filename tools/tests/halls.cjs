// Round 210: how far the auto pilot comes in the two halls with gear of the Station it stands at (Saint level 60).
// HERO=saint|mendicant|anchoress STATION=12 SET=<set> node tools/tests/halls.cjs [past|gaol] [trials] [captives]
// Prints for `past`: waves won, seconds, what hurt most; for `gaol`: won or not, seconds, health left. The pilot plays worse than a hand.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const W = process.argv[2] || 'past', N = +(process.argv[3] || 3), M = +(process.argv[4] || 3), HERO = process.env.HERO || 'saint', ST = +(process.env.STATION || 12), SET = process.env.SET || '';
(async () => {
  const b = await chromium.launch(), errs = [], p = await (await b.newContext({ viewport: { width: 667, height: 375 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town&plain&dev`); await p.waitForFunction(() => window.HS && HS.player, null, { timeout: 40000 }); await p.waitForTimeout(900);
  for (let k = 0; k < N; k++) {
    await p.evaluate(`(() => { const st = ${ST}, set = '${SET}'; tut.on = false; game.dialog = null; game.news = null; SAVE.hero = '${HERO}'; SAVE.equip = {}; SAVE.bag = []; SAVE.suspend = null; SAVE.autoW = { on: true, off: 2, def: 2, util: 0 }; SAVE.lvl = 60; SAVE.cleared = st - 1; SAVE.descents = 50; for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, st);
      if (set) { for (const sl of VSETS[set].slots.slice(0, 6)) { const it = makeItem(sl, 4, 'X', undefined, st); it.set = set; SAVE.equip[sl] = it; } for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(set, sl, st); }
      SAVE.gaol = null; const T = shuffled(['colossus', 'seraph', 'golem', 'abbess', 'titan', 'manymouthed', 'inquisitor', 'effigy', 'gibbeted', 'leviathan']), ids = []; for (let i = 0; i < ${M}; i++) { const c = gaolAdd({ name: 'A B', type: T[i], affixes: shuffled(AFFIX_POOL.slice()).slice(0, 3) }); ids.push(c.u); }
      SAVE.past = { log: [], c: 3, best: 0, n: 0 }; applyGear(true); window.__end = null; openHall('${W}', { pick: ids }); })()`);
    await p.waitForFunction(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.room.hall, null, { timeout: 20000 }); await p.waitForTimeout(500);
    const r = await p.evaluate(`(async () => { DEV.speed = 4; game.run.auto = true; const H = room.hall, q = room.interact.find((o) => /KNEEL|OPEN/.test(o.label)); player.x = q.x; player.y = q.y + 12; q.use(); const t0 = game.time, w0 = performance.now(), T = []; let w = 0;
      while (performance.now() - w0 < 42000) { await new Promise((r) => setTimeout(r, 100)); if (H.wave > w) { w = H.wave; T.push(Math.round(game.time - t0)); } if (game.state === 'dead' || H.st === 'done') break; }
      const o = { won: H.won || 0, wave: H.wave, st: H.st, down: H.down, state: game.state, secs: Math.round(game.time - t0), T, hp: +(player.hp / player.maxHp).toFixed(2), sanct: playerSanctity(), need: stationNeed(${ST - 1}), hurt: Object.entries(game.run.hurt || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + Math.round(v)) }; DEV.speed = 1; game.run.auto = false; return JSON.stringify(o); })()`);
    console.log(HERO, r); await p.evaluate(`(() => { room.hall && (room.hall.left = 1e9); enterTown(false); })()`); await p.waitForTimeout(700);
  }
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
