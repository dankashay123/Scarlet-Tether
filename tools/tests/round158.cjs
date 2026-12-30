// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round158.cjs <outDir> [ids]
// Round 158: each Warden's own death. Kills each one and photographs the death at five moments, cropped round
// the Warden into <outDir>/shots/death-<id>.png (one strip each); checks the fall runs its whole length and ends.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2]; fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.touchscreen.tap(5, 200); await p.waitForTimeout(1500); // round 271: a tap first, or there is no sound to list
 
  const only = (process.argv[3] || '').split(',').filter(Boolean), ids = (await p.evaluate(() => Object.keys(HS.MON).filter((k) => HS.MON[k].warden && k !== 'mirror'))).filter((k) => !only.length || only.includes(k)); // round 221: ids split it over several runs
  const out = {};
  for (const id of ids) {
    await p.evaluate((id) => { HS.newRun(); window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.stigAt = 1e9; HS.player.hp = HS.player.maxHp = 1e6; for (const e of HS.enemies) e.dead = true; HS.spawnWarden(id); }, id);
    await p.evaluate(() => { HS.game.warden.spawnDelay = 0.01; HS.game.enter = null; }); // round 221: since round 195 a Warden makes an entrance, and nothing hurts it before it stands: this test had photographed nothing
    await p.waitForFunction(() => HS.game.warden && HS.game.warden.state !== 'spawn', null, { timeout: 15000 }); await p.evaluate(() => { const e = HS.game.warden; e.hp = e.maxHp * 0.3; }); await p.waitForTimeout(400);
    await p.evaluate(() => { const e = HS.game.warden; e.cds = e.cds.map(() => 99); HS.player.x = e.x - 70; HS.player.y = e.y; HS.game.banner = null; HS.game.toast = null; });
    await p.waitForTimeout(300);
    await p.evaluate(`(()=>{const e=game.warden;AUDIO.played=[];e.hp=0;killEnemy(e);})()`); // round 271: since round 257 no single blow takes a Warden's whole health, and this test had photographed nothing again
    const shots = [];
    for (const ms of [150, 700, 700, 800, 1200]) {
      await p.waitForTimeout(ms);
      const r = await p.evaluate(() => { const f = HS.falls.find((q) => q.wd); if (!f) return null; HS.game.banner = null; HS.game.toast = null; const k = innerWidth / HS.W; return { x: (f.e.x - HS.cam.x) * k, y: (f.e.y - HS.cam.y) * k, k, t: f.t }; });
      if (!r) { shots.push('gone'); continue; }
      const path = `${S}/shots/death-${id}-${shots.length}.png`;
      await p.screenshot({ path, clip: { x: Math.max(0, r.x - 90 * r.k), y: Math.max(0, r.y - 110 * r.k), width: 180 * r.k, height: 125 * r.k } });
      shots.push(+r.t.toFixed(2));
    }
    await p.waitForTimeout(2500);
    console.log(id, 'sounds', await p.evaluate(`(()=>{const q=AUDIO.played||[],t0=q.length?q[0].t:0;return q.map((o)=>o.name+'@'+(o.t-t0).toFixed(1)+'/'+(o.v*1).toFixed(2)).join(' ')})()`)); out[id] = { at: shots, left: await p.evaluate(() => HS.falls.filter((q) => q.wd).length) };
  }
  console.log(JSON.stringify(out)); const gone = Object.keys(out).filter((id) => out[id].at.includes('gone') || !out[id].left); console.log('deaths missing', gone.length, gone.join(' '));
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
