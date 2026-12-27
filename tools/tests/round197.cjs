// Playwright check for round 197. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round197.cjs <outDir> [WxH] [parts] [ids]   parts: marks,moves,wild,cues,drag (default: all)
// marks: every material's warning at three moments, its landing and what is left (photos). moves: a Warden of each kind
// uses its attacks (photos; ids are Wardens). wild: packs in each region come out of its reeds, hay, wrecks, wells and
// tombs (ids are regions). cues: the sounds of a sleeping pack before it is seen. drag: rares and elites pulled back in.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'marks,moves,wild,cues,drag').split(','), IDS = process.argv[5] ? process.argv[5].split(',') : null;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) bad++; return c; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8123/?run'); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(400);
  const shot = (n) => p.screenshot({ path: `${S}/shots/${n}.png` });
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; G.bossIntro = null; G.enter = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 1; HS.SAVE.hero = o.hero || 'saint'; HS.SAVE.story = o.sn ?? 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; G.nextDiff = o.diff ?? 4; G.nextOmens = []; G.nextSeed = o.seed ?? 11; G.nextStratum = o.st ?? 1; G.nextMap = o.map ?? 'open'; G.nextStory = o.story ?? null; G.nextRegion = o.region || null; if (o.arena) G.nextArena = o.arena; HS.newRun(); G.state = 'play'; G.toast = null; }, o);
  const clear = () => p.evaluate(() => { for (const e of HS.enemies) { e.dead = true; } HS.game.toast = null; HS.game.banner = null; });
  if (PARTS.includes('marks')) {
    const M = await p.evaluate(() => Object.keys(HS.HZ).filter((k) => k !== 'beam')); await run({ seed: 7 }); await p.waitForTimeout(300); await clear();
    ok(await p.evaluate((M) => M.every((m) => HS.SPR.hazard.anims[`r_${m}`]), M), `${M.length} materials, each with its pieces`);
    ok(await p.evaluate(() => Object.keys(HS.ARENA).every((k) => HS.HZ_BY[k])), 'every Warden has a material');
    for (const [n, set] of [M.slice(0, 7), M.slice(7)].entries()) {
      await p.evaluate((set) => { const P = HS.player; HS.hazards.length = 0; set.forEach((m, i) => { for (const [dx, r, dy] of [[0, 26, -34], [0, 16, 30]]) HS.hazards.push({ kind: 'circle', x: P.x - 210 + i * 70 + dx, y: P.y + dy, r, t: 0, delay: 1.6, dmg: 0, mat: m, src: {} }); }); }, set);
      for (const [k, t] of [[1, 0.5], [2, 1.5]]) { await p.waitForFunction((t) => HS.hazards[0] && HS.hazards[0].t >= t, t, { polling: 'raf' }); await shot(`marks-${n}-${k}`); } await p.waitForTimeout(170); await shot(`marks-${n}-3`); await p.waitForTimeout(700); await shot(`marks-${n}-4`); await p.waitForTimeout(1500);
    }
    await p.evaluate(() => { const P = HS.player; ['fire', 'blood', 'poison', 'frost'].forEach((k, i) => HS.hazards.push({ kind: 'pool', x: P.x - 150 + i * 100, y: P.y - 40, r: 20 + i * 4, life: 6, t: 0, dps: 0, pool: k, src: {}, tick: 9, rate: i % 2 ? 0.2 : 0.5 })); ['bellwright', 'ossuarch', 'tideBishop'].forEach((k, i) => HS.hazards.push({ kind: 'ring', x: P.x - 150 + i * 150, y: P.y + 50, R: 6, speed: 70, max: 100, dmg: 0, t: 0, hit: true, src: { type: k } })); [['beam', -0.2], ['red', 0.3], ['chain', 0.1]].forEach(([s, a], i) => HS.hazards.push({ kind: 'line', x: P.x - 200, y: P.y - 90 + i * 20, ang: a, len: 300, w: 10, t: 0, delay: 0.8, dur: 0.5, dmg: 0, hit: true, style: s, src: {} })); });
    await p.waitForTimeout(550); await shot('marks-lines-1'); await p.waitForTimeout(500); await shot('marks-lines-2');
    await p.evaluate(() => { HS.hazards.length = 0; }); ok(await p.evaluate(() => HS.HZ_PIC.size < 430), 'marks are kept, not redrawn: ' + await p.evaluate(() => HS.HZ_PIC.size));
  }
  if (PARTS.includes('moves')) for (const id of IDS || ['bellwright', 'candlemass', 'cardinal', 'charnelKing', 'ladyOfNails', 'tideBishop', 'organist', 'ossuarch', 'ashWidow', 'doorkeeper', 'hollowSaint']) {
    const st = { tideBishop: 2, organist: 2, ossuarch: 3, ashWidow: 3, doorkeeper: 3, hollowSaint: 4 }[id] || 1; await run({ seed: 21, st }); await p.waitForTimeout(200); await clear();
    await p.evaluate((id) => { const P = HS.player; HS.G.dmg = 0.01; P.hp = P.maxHp = 1e6; HS.spawnWarden(id, { yard: true }); const w = HS.game.warden; HS.game.enter = null; HS.game.banner = null; w.spawnDelay = 0; w.x = P.x + 70; w.y = P.y - 20; w.hp = w.maxHp * 0.45; }, id).catch((e) => ok(false, id + ' ' + e.message.slice(0, 200)));
    let n = 0; const seen = new Set(); for (let i = 0; i < 40 && n < 4; i++) { await p.waitForTimeout(220); const q = await p.evaluate(() => ({ k: HS.hazards.filter((h) => h.kind !== 'pool').map((h) => h.kind + ':' + (h.mat || h.style || '')), e: !!HS.game.enter })); const key = [...new Set(q.k)].sort().join(' '); if (key && !seen.has(key)) { seen.add(key); await shot(`moves-${id}-${++n}`); } } ok(n > 0, `${id}: ${[...seen].join(' | ')}`);
  }
  if (PARTS.includes('wild')) for (const id of IDS || ['moor', 'fen', 'ash', 'salt', 'isle']) {
    await run({ region: id, seed: +(process.env.SEED || 33) }); await p.waitForTimeout(300);
    const c = await p.evaluate(() => { const c = {}; for (const e of HS.enemies) if (e.arr && !e.minion) { const k = e.arr.kind + (e.arr.p ? ':' + e.arr.p.anim : ''); c[k] = (c[k] || 0) + 1; } return { c, clash: HS.propClash().length }; }); ok(Object.keys(c.c).some((k) => k.startsWith('place')) && !c.clash, `${id}: ${JSON.stringify(c)}`);
    for (const an of await p.evaluate((id) => HS.REGION_HIDE[id], id)) {
      for (let k = 0; k < 8; k++) { await run({ region: id, seed: +(process.env.SEED || 33) + k }); await p.waitForTimeout(300); if (await p.evaluate((an) => HS.enemies.some((e) => e.arr && e.arr.p && e.arr.p.anim === an && !e.minion), an)) break; } // not every map hides a pack in every kind of place
      const f = await p.evaluate((an) => { const L = HS.enemies.filter((e) => e.arr && e.arr.p && e.arr.p.anim === an && !e.minion), e = L.sort((a, b) => b.pack.members.length - a.pack.members.length)[0]; if (!e) return null; window.FX = e; for (const o of HS.enemies) if (o.pack !== e.pack) o.dead = true; const q = e.arr.p, P = HS.player; for (const [x, y] of [[100, -40], [100, 0], [-90, 40], [90, 40], [-90, 0], [90, 0], [0, 80], [-60, 60], [60, 60]]) if (!HS.room.isSolid(Math.floor((q.x + x) / 16), Math.floor((q.y + y) / 16))) { P.x = q.x + x; P.y = q.y + y; break; } e.asleep = true; HS.G.dmg = 0.01; HS.game.toast = null; HS.game.banner = null; return e.type; }, an); if (!ok(f, `${id} ${an}: ${f}`)) continue;
      for (const [k, t] of [[1, -0.5], [2, 0.12], [3, 0.36], [4, 0.6]]) { await p.waitForFunction((t) => { const A = window.FX.arr; return !A || (A.on && A.c - A.wait >= t); }, t, { polling: 'raf', timeout: 8000 }); await shot(`wild-${id}-${an}-${k}`); }
      await p.waitForTimeout(1800); await shot(`wild-${id}-${an}-5`); ok(await p.evaluate(() => window.FX.pack.members.every((m) => m.dead || (!m.arr && m.state !== 'spawn'))), `${id} ${an}: the whole pack is out`);
    }
  }
  if (PARTS.includes('cues')) {
    ok(await p.evaluate(async () => { for (const n of ['knock', 'above', 'dig', 'breath', 'rustle', 'welldeep', 'haul', 'lidslam']) { const d = await HS.AUDIO.sample(n); if (d.duration < 0.3) return false; } return true; }), 'the eight sounds decode');
    const got = {}; for (let s = 50; s < 64 && Object.keys(got).length < 4; s++) { await run({ seed: s, st: 1 + s % 3, diff: 8 }); const ks = await p.evaluate(() => { const r = {}; for (const e of HS.enemies) if (e.arr && !e.minion) r[e.arr.kind] = 1; return Object.keys(r); });
      for (const k of ks) { if (got[k]) continue; await p.evaluate((k) => { const e = HS.enemies.find((q) => q.arr && !q.arr.on && !q.minion && q.arr.kind === k), P = HS.player; if (!e) return; for (const o of HS.enemies) if (o.pack !== e.pack) o.dead = true; HS.game.lurk = null; P.x = e.x - 230; P.y = e.y; e.asleep = true; }, k); await p.waitForFunction(() => HS.game.lurk, null, { timeout: 5000 }).catch(() => {}); got[k] = await p.evaluate(() => { const L = HS.game.lurk; return L && `${L.n} at ${L.d}`; }); await run({ seed: s, st: 1 + s % 3, diff: 8 }); } }
    ok(Object.keys(got).length >= 4 && Object.values(got).every(Boolean), 'heard while still hidden: ' + JSON.stringify(got));
  }
  if (PARTS.includes('fixes')) { // the forge's auto-roll (its step shared a name with the pilot's and never ran), long names and big numbers on a high save
    await p.goto('http://localhost:8123/?town'); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1300);
    ok(await p.evaluate(async () => { const S = HS.SAVE; HS.tut.on = false; HS.game.dialog = null; HS.game.state = 'play'; S.embers = 300; S.gold = 1e6; S.lvl = 72; S.story = 9; S.ending = 1; S.bag = [HS.makeItem('hood', 3, 'X', undefined, 9), HS.rollItem(1, 28), HS.rollItem(1, 24)]; HS.openForge(); const F = HS.game.forge; F.tab = 0; F.sel = 0; F.stat = 1; F.autoQ = 2; const it = HS.SAVE.bag[0]; F.auto = { it, si: 1, n: 0, next: HS.game.real, key: null }; const A = F.auto; F.sel = HS.forgeItems ? HS.forgeItems().indexOf(it) : F.sel; await new Promise((r) => setTimeout(r, 2500)); return A.n; }) > 0, 'the auto-roll rolls');
    await shot('fix-forge'); for (const [n, f] of [['pause', () => { HS.game.state = 'pause'; }], ['bag', () => { HS.SAVE.equip.vest = HS.SAVE.bag[1]; HS.game.state = 'play'; HS.openInventory(); HS.game.inv.sel = 1; }]]) { await p.evaluate(f); await p.waitForTimeout(400); await shot(`fix-${n}`); const t = await p.evaluate(() => HS.textProblems()); ok(!t.length, `${n}: text problems ${JSON.stringify(t)}`); }
  }
  if (PARTS.includes('drag')) for (const kind of IDS || ['coffin', 'grave', 'drop', 'place']) {
    let f = null; for (let s = 61; s < 100 && !f; s++) { await run({ seed: s, diff: 8, region: kind === 'place' ? 'moor' : null, map: s % 2 ? 'rooms' : 'open', st: 1 + s % 3 }); f = await p.evaluate(([k, s]) => { const e = HS.enemies.find((q) => q.arr && q.arr.kind === k && !q.minion && !q.def.region && (s % 3 ? true : q.tier === 'elite')); if (!e) return null; window.FX = e; for (const o of HS.enemies) if (o.pack !== e.pack) o.dead = true; HS.player.x = e.x - 60; HS.player.y = e.y + 30; HS.G.dmg = 0.01; HS.DEV.god = true; HS.wake(e); return { t: e.type, tier: e.tier, s }; }, [kind, s]); }
    if (!ok(!!f, `${kind}: ${JSON.stringify(f)}`)) continue; await p.waitForFunction(() => window.FX.state !== 'spawn', null, { timeout: 8000 }); await p.waitForTimeout(300);
    const st = await p.evaluate((kind) => { const e = window.FX, P = HS.player; for (const m of e.pack.members) if (m !== e) m.dead = true; for (const [dx, dy] of [[70, 10], [-70, 10], [0, 60], [40, 30], [0, 0]]) if (!HS.room.isSolid(Math.floor((e.home.x + dx) / 16), Math.floor((e.home.y + dy) / 16))) { e.x = e.home.x + dx; e.y = e.home.y + dy; break; } HS.game.toast = null; for (let i = 0; i < 60; i++) { const h = e.home; HS.killEnemy(e, 1, 0); const F = HS.falls.find((q) => q.dr); if (F) { window.FF = F; return true; } if (kind !== 'drop') return false; e.dead = false; e.home = h; e.x += 1; HS.falls.length = 0; } return false; }, kind);
    if (!ok(st, `${kind}: taken back`)) continue; await p.evaluate(() => { HS.game.banner = null; });
    for (const [k, u] of [[1, 0.1], [2, 0.38], [3, 0.62], [4, 0.9]]) { await p.waitForFunction((u) => window.FF.t >= window.FF.dr.end * u, u, { polling: 'raf', timeout: 5000 }); await shot(`drag-${kind}-${k}`); } await p.waitForTimeout(600); await shot(`drag-${kind}-5`); ok(await p.evaluate(() => window.FF.done && !HS.falls.includes(window.FF)), `${kind}: gone`);
  }
  ok(!(await p.evaluate(() => HS.ERRS.length)), 'no errors logged by the game ' + JSON.stringify(await p.evaluate(() => HS.ERRS.slice(0, 3))));
  console.log('errors', errs.length, errs.slice(0, 4)); console.log(bad ? `BAD ${bad}` : 'all ok'); await b.close();
})();
