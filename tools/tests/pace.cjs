// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123). Round 202: how long a descent takes.
// Usage: [STRATUM=2..5] [HERO=] [SET=] [GEARUP=2] [MAP=rooms|open] [SEED=7] [PORT=8123] node tools/tests/pace.cjs <stations, e.g. 3,12,20,30> [cap in game seconds]
// The pilot (health refilled) plays each Station with a full set of that Station's level (GEARUP adds levels) at three
// times the speed until the Toll is full. Prints: foes on the map, foes per room, the Toll, game seconds to fill it,
// kills a second, the share of the time with no foe near, levels reached;
// and where the pilot went 25 seconds without a kill.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const ST = (process.argv[2] || '3,12,20,30').split(',').map(Number), CAP = +(process.argv[3] || 900), HERO = process.env.HERO || 'saint', SET = process.env.SET || { saint: 'nails', mendicant: 'iron', anchoress: 'reliquary', smith: 'cinder' }[HERO], UP = +(process.env.GEARUP || 2), MAP = process.env.MAP || '', SEED = +(process.env.SEED || 7), PORT = process.env.PORT || 8123;
const RT = { nails: ['storm', 'nailring', 'volley'], iron: ['nailburst', 'shards', 'hundredblows'], reliquary: ['svolley', 'sward', 'shattered'], cinder: ['dropham', 'lance', 'hunger'] };
(async () => {
  const b = await chromium.launch(), errs = []; const p = await (await b.newContext({ viewport: { width: 667, height: 375 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  for (const n of ST) {
    await p.goto(`http://localhost:${PORT}/?town&plain&dev`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1300);
    await p.evaluate(([hero, st, set, up, map, seed, rt, strk]) => { const il = st + up, S = HS.SAVE; HS.tut.on = false; HS.game.dialog = null; HS.game.news = null; S.hero = hero; S.equip = {}; S.suspend = null; S.lvl = 60; S.autoW = { on: true, off: 2, def: 2, util: 0 };
      for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) S.equip[sl] = HS.makeItem(sl, 3, 'X', undefined, il);
      for (const sl of HS.VSETS[set].slots.slice(0, 6)) { const it = HS.makeItem(sl, 4, 'X', undefined, il); it.set = set; S.equip[sl] = it; } for (const sl of ['bow', 'quiver']) S.equip[sl] = HS.armsItem(set, sl, il);
      if (rt) S[hero === 'mendicant' ? 'mrites' : hero === 'anchoress' ? 'arites' : hero === 'smith' ? 'srites' : hero === 'sling' ? 'lrites' : 'rites'] = { m1: rt[0], m2: rt[1], pen: rt[2] };
      HS.applyGear(true); S.cleared = 29; S.autoPlay = true; HS.game.nextSeed = seed; if (map) HS.game.nextMap = map; HS.game.descent = { i: st - 1, t: 0, stratum: strk }; HS.beginDescent(st - 1); }, [HERO, n, SET, UP, MAP, SEED, RT[SET], +(process.env.STRATUM || 1)]);
    await p.waitForFunction(() => HS.game.scene === 'wound' && HS.game.state === 'play', null, { timeout: 20000 });
    const r = await p.evaluate(async (cap) => { HS.DEV.speed = 3; const P = HS.player, c = {}; for (const e of HS.enemies) c[e.room] = (c[e.room] || 0) + 1; const v = Object.values(c), foes = HS.enemies.length, T = HS.game.toll, w0 = performance.now(); const stalls = []; let kt = 0, kn = 0, lost = 0, was = P.hp, idle = 0, k = 0, half = 0;
      while (!T.done && HS.game.time < cap && performance.now() - w0 < cap * 700) { await new Promise((q) => setTimeout(q, 100)); if (HS.game.state !== 'play') { if (HS.game.state === 'dead') break; continue; } if (HS.game.kills !== kn) { kn = HS.game.kills; kt = HS.game.time; } else if (HS.game.time - kt > 25) { kt = HS.game.time; const near = HS.enemies.filter((e) => !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, 3).map((e) => `${e.type}/${e.state}${e.asleep ? '/asleep' : ''}${e.still ? '/still' : ''}${e.spawnDelay > 0 ? '/hidden' : ''} ${Math.round(e.hp)}/${Math.round(e.maxHp)} at ${Math.round(e.x - P.x)},${Math.round(e.y - P.y)} ${(e.affixes || []).map((a) => a.id || a).join('+')}`); stalls.push(`${Math.round(kt)} s: ${JSON.stringify(HS.AP && HS.AP.goal).slice(0, 80)} me ${Math.round(P.x)},${Math.round(P.y)} | ${near.join(' | ')}`); } lost += Math.max(0, was - P.hp); if (P.hp < P.maxHp * 0.35) P.hp = P.maxHp; was = P.hp; k++; if (!half && T.v > T.max / 2) half = HS.game.time; if (!HS.enemies.some((e) => !e.dead && !e.asleep && Math.hypot(e.x - P.x, e.y - P.y) < 260)) idle++; }
      const s = HS.game.time; return `foes ${foes}  a room ${Math.round(foes / v.length)} (most ${Math.max(...v)})  toll ${Math.round(T.v)}/${T.max}  time ${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')} (half ${Math.round(half)} s)  kills/s ${(HS.game.kills / s).toFixed(2)}  walking ${Math.round(100 * idle / k)}%  health lost/min ${(lost / P.maxHp / s * 60).toFixed(2)}  level ${HS.game.run.level}${stalls.slice(0, 4).map((q) => `\n   no kill for 25 s at ${q}`).join('')}`; }, CAP);
    console.log(`${HERO} ${n} ${MAP}`, r);
  }
  console.log('errors', errs.length, errs.slice(0, 2)); await b.close();
})();
