// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/floats.cjs <outDir> [vael,wild]
// Round 227: things the game hangs up by itself must hang on something. Vael in all four seasons and each region: both poles of
// every string of names stand on open ground, and every perched bird sits on a picture. Prints `on nothing N`; photographs each fault.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], PARTS = (process.argv[3] || 'vael,wild').split(','); require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 });
  await p.evaluate(`window.drawnAt = (x, y, skip, near) => HS.room.props.some((q) => { if (q === skip || q.gone) return false; const s = q.sheet || 'props', a = q.anim || q.kind; if (!SPR[s] || !SPR[s].anims[a]) return false; const f = frameOf(s, a, q.frame || 0), X = Math.round(q.x) - (f.ax ?? SPR[s].anchorX ?? Math.floor(f.w / 2)), Y = Math.round(q.y + (q.dy || 0)) - (f.ay ?? SPR[s].anchorY ?? f.h - 1), lx = q.flip ? f.w - 1 - (x - X) : x - X, ly = y - Y; if (lx < -near || ly < -near || lx > f.w + near || ly > f.h + near) return false;
    const c = drawnAt.c || (drawnAt.c = new OffscreenCanvas(64, 64).getContext('2d', { willReadFrequently: true })); c.clearRect(0, 0, 64, 64); c.drawImage(IMG[s], f.x + lx - near, f.y + ly - near, near * 2 + 1, near * 2 + 1, 0, 0, near * 2 + 1, near * 2 + 1); const d = c.getImageData(0, 0, near * 2 + 1, near * 2 + 1).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; });`);
  let bad = 0, n = 0;
  if (PARTS.includes('vael')) for (const s of [0, 1, 2, 3]) {
    await p.evaluate(`HS.tut.on = false; HS.SAVE.story = 10; HS.SAVE.cleared = 29; HS.SAVE.homecoming = 1; HS.game.forceSeason = ${s}; HS.enterTown(false); HS.game.dialog = null; HS.game.state = 'play';`); await p.waitForTimeout(900);
    const L = await p.evaluate(`HS.room.props.filter((q) => q.anim === 'names').map((q) => [q.x, q.y, ...[-70, 71].map((d) => !HS.room.solid[Math.floor((q.y - 2) / TILE)][Math.floor((q.x + d) / TILE)])])`);
    if (L.length) { await p.evaluate(`HS.player.x = 1440; HS.player.y = 990; HS.game.toast = HS.game.banner = null;`); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/shots/strings-${s}.png` }); }
    console.log('strings', s, JSON.stringify(L.map((q) => q.slice(0, 2))));
    for (const [x, y, l, r] of L) { n++; if (l && r) continue; bad++; console.log('string', s, x, y, 'left', l, 'right', r); if (bad < 9) await p.evaluate(`HS.player.x = ${x}; HS.player.y = ${y + 40}; HS.game.toast = HS.game.banner = null; HS.game.state = 'play'; HS.game.dialog = null;`); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/shots/string-${s}-${x}-${y}.png` }); }
  }
  if (PARTS.includes('wild')) for (const id of ['moor', 'fen', 'ash', 'salt', 'port', 'isle']) {
    await p.evaluate(`HS.game.nextRegion = '${id}'; HS.travelRegion ? HS.travelRegion('${id}') : travelRegion('${id}');`); await p.waitForFunction(`HS.room.region === '${id}' && HS.game.state !== 'loading'`, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    const L = await p.evaluate(`(HS.room.crows || []).filter((c) => c.state === 'sit').map((c) => [Math.round(c.x), Math.round(c.y), drawnAt(Math.round(c.x), Math.round(c.y), null, 1)])`);
    for (const [x, y, ok] of L) { n++; if (ok) continue; bad++; console.log('bird', id, x, y); if (bad < 24) { await p.evaluate(`HS.player.x = ${x}; HS.player.y = ${y + 60}; HS.game.toast = HS.game.banner = null; for (const e of HS.enemies) e.spawnDelay = 1e6;`); await p.waitForTimeout(250); await p.screenshot({ path: `${S}/shots/bird-${id}-${x}-${y}.png` }); } }
    console.log(id, 'birds', L.length);
  }
  console.log(`looked at ${n}, on nothing ${bad}`); console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3))); await b.close();
})();
