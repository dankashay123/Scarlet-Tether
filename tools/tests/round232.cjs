// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round232.cjs <outDir> [WxH] [parts] [ids]
// Round 232: the Bloodsmith. Parts:
//   rites   every rite cast in a crowd (ids picks some): photos through its length, what it cost, dealt and healed
//   swing   the hammer at three sizes, both swings, close photos
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'rites,swing').split(','), IDS = (process.argv[5] || '').split(',').filter(Boolean), PORT = process.env.PORT || 8123, DPR = +(process.env.DPR || 2);
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n, clip) => p.screenshot({ path: `${S}/shots/r232-${n}.png`, clip }), wait = (t) => p.waitForTimeout(t), ev = (f, a) => p.evaluate(f, a);
  const errors = async (tag) => { const E = await ev(() => { const L = (HS.ERRS || []).splice(0); return L.map(String).slice(0, 4); }); if (E.length) console.log('ERRS', tag, E); };
  await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await wait(1200); await p.mouse.click(300, 200); await wait(300);
  // A run as the Bloodsmith: gear of its Station, all rites open.
  const run = (o = {}) => ev((o) => {
    window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; SAVE.lvl = 60; SAVE.hero = 'smith'; SAVE.srites = { ...(o.rites || {}) }; SAVE.passives = o.pas || []; SAVE.censerDev = true; SAVE.altar = { known: o.altar || [], sockets: Object.fromEntries((o.altar || []).map((id, i) => [`s${i}`, id])) };
    SAVE.equip = {}; for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) { SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, o.st || 4); }
    if (o.set) { for (const sl of VSETS[o.set].slots.slice(0, o.n || 6)) { const it = makeItem(sl, 4, 'X', undefined, o.st || 4); it.set = o.set; SAVE.equip[sl] = it; } if (!VSETS[o.set].starter) for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(o.set, sl, o.st || 4); }
    HS.game.nextYard = false; HS.game.nextStratum = 1; HS.game.nextDiff = (o.st || 4) - 1; HS.game.nextOmens = []; HS.game.nextVigil = 0; HS.game.nextMap = 'open'; HS.game.nextSeed = o.seed || 7; HS.newRun(); HS.tut.on = false; HS.game.state = 'play'; game.run.wounds = o.wounds || {}; applyGear(true); enemies.length = 0; game.banner = null; game.toast = null;
  }, o);
  // A ring of foes that do not die or strike.
  const crowd = (n = 14, r = 60, o = {}) => ev(([n, r, o]) => { enemies.length = 0; for (let k = 0; k < n; k++) { const a = k / n * 6.283, R = r * (0.6 + 0.8 * ((k * 7) % 10) / 10), id = o.id || ['risen', 'flagellant', 'acolyte'][k % 3]; let x = player.x + Math.cos(a) * R, y = player.y + Math.sin(a) * R * 0.8; if (solidAt(x, y)) { x = player.x + 30; y = player.y; } const e = spawnMonster(id, x, y, { room: game.curRoom.id, tier: k < (o.elites || 0) ? 'elite' : 'common', affixes: [] }); e.state = 'move'; e.spawnDelay = 0; e.asleep = false; if (!o.mortal) e.hp = e.maxHp = 1e7; e.speedK = o.still ? 0 : 0.5; if (o.calm !== false) e.cds = e.cds.map(() => 99); } }, [n, r, o]);
  const RITES = await ev(() => Object.entries(SRITES).flatMap(([k, L]) => L.map((r) => [r.id, k])));
  if (PARTS.includes('rites')) {
    for (const [id, sl] of RITES) {
      if (IDS.length && !IDS.includes(id)) continue;
      await run({ rites: { [sl]: id }, st: 4 }); await crowd(14, 62); await wait(250);
      await ev((sl) => { window.__h0 = player.hp; window.__m0 = enemies.reduce((a, e) => a + e.hp, 0); game.fervor = sl === 'pen' ? 100 : 20; player.fireCd = 0.5; updateSmithMirror(); input[sl] = true; }, sl).catch(async () => ev((sl) => { game.fervor = sl === 'pen' ? 100 : 20; player.penance = player.penSeen = T.penance.charge * game.fervor / 100; input[sl] = true; }, sl));
      const T0 = Date.now(); let k = 0; for (const t of sl === 'pen' ? [150, 500, 1100, 2200] : [90, 260, 600, 1300]) { await wait(Math.max(0, t - (Date.now() - T0))); await shot(`${id}-${k++}`); }
      const o = await ev((id) => ({ id, hp0: Math.round(window.__h0), hp: Math.round(player.hp), max: player.maxHp, iron: Math.round(SM().iron), surge: Math.round(game.fervor), by: Object.fromEntries(Object.entries(game.run.dmgBy || {}).map(([k, v]) => [k, Math.round(v)])), cds: [player.m1cd.toFixed(1), player.m2cd.toFixed(1)], drops: SM().drops.length }), id); console.log(JSON.stringify(o)); await errors(id);
    }
  }
  if (PARTS.includes('swing')) for (const q of [1, 0.5, 0.12]) { await run({ rites: {} }); await crowd(6, 44); await ev((q) => { player.hp = SM().hp = player.maxHp * q; }, q); for (let k = 0; k < 6; k++) { await wait(130); await shot(`swing-${q}-${k}`, { x: VW / 2 - 90, y: VH / 2 - 100, width: 180, height: 150 }); } await errors(`swing ${q}`); }
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
