// Playwright check. Serve the repo on :8123 first.
// Usage: HERO=saint node tools/tests/round267.cjs <outDir> [WxH] [parts]
// Round 267. parts fx (every effect that used to be stroked with a smooth line, frozen on a bare floor: pools in three sizes, Baptism's crest in
// eight directions, the brand, the choir's ring, lightning, the great sweep, a nova, a warded foe, an elite as it rises), shots (every kind of shot
// a foe has, side by side on the floor), aim (each rite's outline while it is aimed; HERO=).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2] || 'out', [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'fx,shots,aim').split(','), HERO = process.env.HERO || 'saint';
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.evaluate((h) => { window.HS_AUTOSTIG = true; HS.tut.on = false; game.dialog = null; SAVE.hero = h; SAVE.lvl = 100; SAVE.told = new Proxy({}, { get: () => 1 }); opt('told'); game.nextDiff = 2; game.nextMap = 'open'; game.nextSeed = 21; HS.newRun(); }, HERO);
  await p.waitForFunction(() => game.state === 'play' && room && player, null, { timeout: 60000 }); await p.waitForTimeout(900);
  // the barest clearing, everything stopped
  await p.evaluate(() => { enemies.length = 0; game.dialog = null; game.banner = null; let best = null; for (let k = 0; k < 4000; k++) { const x = 60 + Math.random() * (room.w * TILE - 120), y = 60 + Math.random() * (room.h * TILE - 120); if (solidAt(x, y)) continue; let ok = true; for (let a = -9; a <= 9 && ok; a++) for (let c = -4; c <= 4; c++) if (solidAt(x + a * 20, y + c * 20)) { ok = false; break; } if (!ok) continue; const n = room.props.filter((q) => Math.abs(q.x - x) < 230 && Math.abs(q.y - y) < 120).length; if (!best || n < best.n) best = { x, y, n }; } if (best) { player.x = best.x; player.y = best.y; } camFollow(1, true); });
  const freeze = (fn, arg) => p.evaluate(([f, a]) => { const X = player.x, Y = player.y; window.HS_HOLD = 1; pools.length = 0; skillFx.length = 0; enemies.length = 0; shots.length = 0; pfx.length = 0; game.banner = null; game.toast = null; if (!window.__u) { window.__u = update; update = () => {}; } (new Function('X', 'Y', 'a', f))(X, Y, a); }, [fn, arg]);
  const shot = async (n) => { await p.waitForTimeout(140); await p.screenshot({ path: `${S}/shots/r267-${n}.png` }); };
  if (PARTS.includes('fx')) {
    await freeze(`player.x = X; [[-150, -50, 18], [-90, -40, 34], [10, -20, 70], [130, -30, 46]].forEach(([x, y, r]) => pools.push({ x: X + x, y: Y + y, r, t: 1 }));`); await shot('pools');
    await freeze(`for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; for (const t of k % 2 ? [0.3] : [0.2]) skillFx.push({ kind: 'wave', x: X + (k % 4 - 1.5) * 100 - Math.cos(a) * 160 * t / 0.55, y: Y + (k > 3 ? 50 : -50) - Math.sin(a) * 128 * t / 0.55, a, t, max: 0.55, hits: new Set(), drops: 0 }); }`); await shot('wave');
    await freeze(`skillFx.push({ kind: 'brand', x: X - 140, y: Y, sx: X, sy: Y - 20, t: 0.3, max: 0.5 }, { kind: 'choir', x: X + 40, y: Y + 10, r: 60, t: 0.5, max: 1 }, { kind: 'choir', x: X + 160, y: Y + 10, r: 46, t: 0.75, max: 1, hit: true, fx: 1 }, { kind: 'arc', x0: X - 190, y0: Y - 60, x1: X - 90, y1: Y - 80, seed: 3, t: 0.02, max: 0.2, fx: 1 }, { kind: 'arc', x0: X - 60, y0: Y - 90, x1: X - 40, y1: Y - 10, seed: 9, t: 0.02, max: 0.2, fx: 1 }, { kind: 'nova', x: X + 170, y: Y - 60, r: 50, t: 0.1, max: 0.4, fx: 1, pq: 1, ramp: 'holy' }, { kind: 'pillar', x: X - 90, y: Y + 40, t: 0.12, max: 0.7, rite: 'pillars' });`); await shot('rites');
    await freeze(`const L = ['risen', 'penitent', 'bellringer'].filter((q) => MON[q]); [[-120, 0], [-60, 10]].forEach(([x, y], i) => { const e = HS.spawnMonster(L[i % L.length] || 'risen', X + x, Y + y); if (e) { e.state = 'move'; e.spawnDelay = 0; e.ward = 5; e.t = 1; } }); [[60, 0, 'elite', 0.5], [120, 10, 'rare', 0.9]].forEach(([x, y, tier, t]) => { const e = HS.spawnMonster('risen', X + x, Y + y); if (e) { e.elite = true; e.tier = tier; e.state = 'spawn'; e.spawnDelay = 0; e.t = t; e.arr = null; } });`); await shot('foes');
  }
  if (PARTS.includes('shots')) {
    const kinds = await p.evaluate(() => { const K = new Set(); for (const id in MON) { const D = MON[id], L = [...(D.attacks || []), ...((D.phases || []).flat())]; for (const a of L) if (a && a.shot) K.add(a.shot); } return [...K]; }); console.log('kinds', kinds.length, kinds.join(' '));
    for (let q = 0; q * 24 < kinds.length; q++) { await freeze(`a.forEach((k, i) => shots.push({ kind: k, style: k, x: X - 170 + (i % 8) * 48, y: Y - 70 + Math.floor(i / 8) * 55, vx: 90, vy: 30, r: 5, t: 0.4, age: 0.6, life: 5, dmg: 1, src: { type: 'risen' } }));`, kinds.slice(q * 24, q * 24 + 24)); await shot(`shots-${q}`); }
  }
  if (PARTS.includes('aim')) {
    const ids = await p.evaluate(() => Object.keys(AIMABLE).filter((id) => ['m1', 'm2', 'pen'].some((k) => riteList(k).some((r) => r.id === id))).map((id) => [id, ['m1', 'm2', 'pen'].find((k) => riteList(k).some((r) => r.id === id))]));
    for (const [id, k] of ids) { await freeze(`riteSave()[a[1]] = a[0]; SAVE.riteGot = { [a[0]]: 1 }; game.aim = { id: 1, k: a[1], bx: 0, by: 0, dx: -40, dy: 17, on: true, was: true };`, [id, k]); const ok = await p.evaluate(() => { try { return JSON.stringify(aimOf(game.aim)); } catch (e) { return String(e); } }); console.log(id, ok); await shot(`aim-${HERO}-${id}`); }
  }
  console.log('HS.ERRS', await p.evaluate(() => JSON.stringify((HS.ERRS || []).slice(0, 3)))); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
