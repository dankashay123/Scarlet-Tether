// Round 261. Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/numbers.cjs [ids]
//   Every attack of every foe and Warden, in every phase, is let loose beside the Saint. Lists each mark, shot or pool that has a number missing
//   (it would never land, or stand somewhere that is no place) and each mark that is still there long after it should be gone. Keep `bad` at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })(); const IDS = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room && game.state === 'play', null, { timeout: 60000 });
  const r = await p.evaluate(`((IDS) => { persist = () => {}; render = () => {}; SAVE.lvl = 40; SAVE.story = 10; SAVE.cleared = 20; openYard(); if (game.state === 'load') game.state = 'play'; const out = [], ids = IDS || Object.keys(MON).filter((id) => id !== 'dummy' && id !== 'mirror'); let n = 0;
    const odd = (h) => Object.entries(h).filter(([k, v]) => typeof v === 'number' && Number.isNaN(v)).map(([k]) => k), G0 = damagePlayer; damagePlayer = () => 0; hurtPlayerRaw = () => 0;
    for (const id of ids) { const m = MON[id], L = [...(m.attacks || []), ...Object.values(m.phases || {}).flat()].filter((a) => a && a.type);
      for (const a of L) { hazards = []; shots = []; enemies = []; let e; try { e = spawnMonster(id, player.x + 60, player.y, { tier: m.tier }); } catch (q) { out.push(id + ' does not spawn: ' + q.message); break; } if (!e) break; e.spawnDelay = 0; e.state = 'move'; e.asleep = false; e.atk = a; e.ang = Math.PI; e.tx = player.x; e.ty = player.y; e.phase = 2; n++;
        try { performAttack(e); } catch (q) { out.push(id + ' ' + a.type + ' throws ' + q.message); continue; }
        const see = new Set(); for (let k = 0; k < 60 * 14; k++) { game.time += 1 / 60; if (k === 20) { enemies = []; } player.hp = player.maxHp; for (const h of [...hazards, ...shots]) for (const f of odd(h)) see.add((h.kind || 'shot') + '.' + f); updateHazards(1 / 60); if (k === 60 * 5) e.dead = true; }
        if (see.size) out.push(id + ' ' + a.type + ' missing: ' + [...see].join(', ')); const left = hazards.filter((h) => h.kind !== 'pool'); if (left.length) out.push(id + ' ' + a.type + ' leaves ' + left.length + ' ' + left[0].kind + ' behind'); } }
    return { n, out }; })(${JSON.stringify(IDS)})`);
  console.log(r.out.join('\n')); console.log('attacks', r.n, 'bad', r.out.length, 'errors', errs.length, errs.slice(0, 2)); await b.close();
})();
