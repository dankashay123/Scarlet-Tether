// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round192.cjs <outDir> [moor,fen:mendicant,st4o]   (screenshots go to <outDir>/shots/)
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], list = process.argv[3] || 'moor,acre:mendicant';
(async () => { const b = await chromium.launch();
  await Promise.all(list.split(',').map(async (w) => { const errs = [], p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack).slice(0, 300)));
    const [rg, hero, look] = w.split(':');
    await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.player, null, { timeout: 60000 }); await p.waitForTimeout(2000);
    await p.evaluate(([rg, hero, look]) => { window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; HS.SAVE.lvl = 60; HS.SAVE.hero = hero || 'saint'; HS.game.nextDiff = 2; HS.game.nextOmens = []; HS.game.nextSeed = 11; const st = +(rg.match(/^st(\d)/) || [0, 1])[1]; HS.game.nextStratum = st; HS.game.nextMap = rg.endsWith('o') ? 'open' : 'rooms'; if (!/^st/.test(rg)) HS.game.nextRegion = rg; HS.newRun(); HS.tut.on = false; HS.game.state = 'play'; HS.DEV.god = true; }, [rg, hero, look]);
    await p.waitForTimeout(700);
    await p.evaluate((rg) => { const R = HS.room, w = R.w; let best = null; for (let k = 0; k < 40000; k++) { const x = 20 + (k * 37) % (w - 40), y = 14 + (k * 53) % (R.h - 28); if (R.solid[y][x]) continue; let s = 0, f = 0; for (let j = -9; j <= 7; j += 2) for (let i = -17; i <= 17; i += 2) (R.solid[y + j] || [])[x + i] !== false ? s++ : f++; const q = -Math.abs(s / (s + f) - 0.42) - (R.solid[y - 4] && R.solid[y - 4][x] ? 0 : 0.15); if (!best || q > best.q) best = { q, x, y }; } HS.player.x = (best.x + 0.5) * 16; HS.player.y = (best.y + 0.5) * 16; if (R.stormK !== undefined || true) R.weatherK = 0; 
      const P = HS.player; ['risen', 'lantern', 'acolyte', 'bogHound', 'gravewarden'].forEach((id, k) => { const a = k / 5 * 6.283 + 0.4; const e = HS.spawnMonster(id, P.x + Math.cos(a) * 90, P.y + Math.abs(Math.sin(a)) * 40, { room: HS.game.curRoom.id }); if (e) { e.hp = e.maxHp = 1e6; e.speed = 0; e.spawnDelay = 0; } }); HS.game.toasts = []; HS.game.banner = null; }, rg);
    await p.waitForTimeout(2200); await p.screenshot({ path: `${S}/shots/r192-${rg}.png` }); console.log(w, 'errors', errs.length, errs); }));
  await b.close(); })();
