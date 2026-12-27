// Playwright check for round 196. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round196.cjs <outDir> [WxH] [parts] [ids]   parts: story,act,panel,packs (default: all)
// story: each chapter's Warden rises among its things while it speaks (ids are chapters 1-10). act: each Warden's room
// at both phases (photos, the hazards it makes, that it ends). panel: a Warden found and not killed waits in the next
// descent of that stratum. packs: the arrivals of rare and elite packs (photos, hidden until the Saint is near).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'story,act,panel,packs').split(','), IDS = process.argv[5] ? process.argv[5].split(',') : null;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(400);
  const shot = (n) => p.screenshot({ path: `${S}/shots/${n}.png` });
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; G.bossIntro = null; G.enter = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 1; HS.SAVE.hero = 'saint'; HS.SAVE.story = o.sn ?? 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; G.nextDiff = o.diff ?? 4; G.nextOmens = []; G.nextSeed = o.seed ?? 11; G.nextStratum = o.st ?? 1; G.nextMap = o.map ?? 'open'; G.nextStory = o.story ?? null; if (o.arena) G.nextArena = o.arena; HS.newRun(); G.state = 'play'; G.toast = null; }, o);
  const ST = { bellwright: 1, candlemass: 1, cardinal: 1, charnelKing: 1, ladyOfNails: 1, tideBishop: 2, organist: 2, ossuarch: 3, ashWidow: 3, doorkeeper: 3, hollowSaint: 4, pruner: 5, firstTree: 5 };
  ok(await p.evaluate(() => Object.keys(HS.ARENA).every((k) => HS.ACT[k])), 'every Warden has something its room does at a phase');
  if (PARTS.includes('story')) for (const n of IDS || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const C = await p.evaluate((n) => { const C = HS.STORY[n - 1]; return { w: C.warden, st: C.stratum, map: C.map, seed: C.seed }; }, n);
    await run({ story: n - 1, sn: n - 1, diff: 0, seed: C.seed, st: C.st, map: C.map }); await p.waitForTimeout(300);
    const a = await p.evaluate(() => { const F = HS.game.storyFind; F.read = true; for (const e of HS.enemies) e.dead = true; HS.player.x = F.x; HS.player.y = F.y + 10; HS.game.curRoom = F.room; HS.game.toast = null; return HS.room.props.filter((q) => q.kind === 'arena').length; }); await p.waitForTimeout(400); await shot(`story-${n}-0`);
    const e = await p.evaluate(() => { HS.spawnWarden(); const E = HS.game.enter, w = HS.game.warden; return { E: !!E, w: w.type, d: +(w.spawnDelay || 0).toFixed(2), st: HS.game.state, far: Math.round(Math.hypot(w.x - HS.player.x, w.y - HS.player.y)) }; });
    ok(e.E && e.w === C.w && e.d > 0.5 && e.st === 'dialog' && e.far > 50, `chapter ${n}: ${JSON.stringify(e)}, ${a} pieces`);
    await p.waitForFunction(() => { const E = HS.game.enter; return !E || E.clock > E.wait * 0.6; }, null, { polling: 'raf', timeout: 20000 }); await shot(`story-${n}-1`);
    await p.waitForFunction(() => { const w = HS.game.warden; return !(w.spawnDelay > 0) && w.t > 0.6; }, null, { polling: 'raf', timeout: 20000 }); await p.waitForTimeout(500); await shot(`story-${n}-2`);
    ok(await p.evaluate(() => HS.game.state === 'dialog'), `chapter ${n}: it rose while it spoke`); await p.evaluate(() => { HS.game.dialog = null; HS.game.state = 'play'; HS.DEV.god = true; }); await p.waitForTimeout(700); await shot(`story-${n}-3`); console.log('text', await p.evaluate(() => HS.textProblems()));
  }
  if (PARTS.includes('act')) for (const [i, id] of (IDS || Object.keys(ST)).entries()) {
    await run({ arena: id, st: ST[id], map: i % 2 ? 'rooms' : 'open', seed: 20 + Object.keys(ST).indexOf(id) });
    await p.evaluate(() => { const A = HS.room.arena; for (const e of HS.enemies) e.dead = true; HS.player.x = A.x + 4; HS.player.y = A.y + 76; HS.G.dmg = 0.01; HS.DEV.god = true; HS.spawnWarden(); HS.game.warden.spawnDelay = 0; }); await p.waitForFunction(() => HS.game.warden.state !== 'spawn' && !HS.game.enter, null, { timeout: 30000 });
    for (const ph of [1, 2]) {
      await p.evaluate((ph) => { const w = HS.game.warden; w.cds = w.cds.map(() => 99); w.affixes = []; w.hp = w.maxHp * (ph === 1 ? 0.6 : 0.3); }, ph);
      await p.waitForFunction(() => HS.game.enter && HS.game.enter.act, null, { polling: 'raf', timeout: 20000 }); const E = await p.evaluate(() => ({ n: HS.game.enter.tall.length, w: +HS.game.enter.wait.toFixed(2) }));
      let hz = 0; for (const [k, u] of [[1, 0.35], [2, 0.75], [3, 0.99]]) { await p.waitForFunction((u) => { const E = HS.game.enter; return !E || E.done || E.clock >= E.wait * u; }, u, { polling: 'raf', timeout: 30000 }); hz = Math.max(hz, await p.evaluate(() => HS.hazards.filter((h) => h.src === HS.game.warden).length + HS.shots.filter((q) => q.src === HS.game.warden).length)); await shot(`act-${id}-${ph}${k}`); }
      ok(hz > 0, `${id} phase ${ph}: ${E.n} pieces, ${E.w} s, ${hz} hazards and shots`);
      await p.waitForFunction(() => !HS.game.enter, null, { timeout: 30000 }).catch(() => {}); ok(await p.evaluate(() => !HS.game.enter), `${id} phase ${ph}: over`);
    }
  }
  if (PARTS.includes('panel')) {
    await run({ arena: 'cardinal', seed: 31 }); await p.evaluate(() => { HS.SAVE.lairs = {}; HS.game.nextArena = null; const A = HS.room.arena; HS.DEV.god = true; HS.player.x = A.x; HS.player.y = A.y + 30; }); await p.waitForTimeout(600);
    ok(await p.evaluate(() => HS.SAVE.lairs[1] === 'cardinal'), 'its room found: the Hollow Cardinal waits');
    for (const s of [40, 41, 42]) { await run({ seed: s }); ok(await p.evaluate(() => HS.room.arena.id === 'cardinal'), `seed ${s}: the next descent holds it`); }
    await run({ seed: 43, st: 2 }); ok(await p.evaluate(() => HS.room.arena.id !== 'cardinal'), 'another stratum has its own');
    const panel = async (n) => { await p.evaluate(() => { HS.SAVE.cleared = 9; HS.enterTown(false); }); await p.waitForFunction(() => HS.game.scene === 'town' && HS.game.state === 'play', null, { timeout: 20000 }).catch(() => {}); await p.evaluate(() => { HS.game.dialog = null; HS.game.descent = { i: 4, t: 0, stratum: 1 }; HS.game.state = 'descent'; }); await p.waitForTimeout(400); await shot(n); console.log(n, 'text problems', await p.evaluate(() => HS.textProblems())); };
    await panel('panel-waiting'); const R = await p.evaluate(() => { const r = HS.game.descent.lairR; if (!r) return null; HS.onTap(r.x + 20, r.y + 8); return { st: HS.game.state, sec: HS.game.codex && HS.game.codex.sec, sel: HS.game.codex && HS.game.codex.sel }; }); ok(R && R.st === 'codex' && R.sec === 1 && R.sel >= 0, 'the line opens its card ' + JSON.stringify(R)); await p.waitForTimeout(300); await shot('panel-codex'); console.log('text', await p.evaluate(() => HS.textProblems()));
    await run({ seed: 40 }); await p.evaluate(() => { HS.game.toll.v = 1e6; for (const e of HS.enemies) e.dead = true; HS.spawnWarden(); HS.game.enter = null; const w = HS.game.warden; w.spawnDelay = 0; w.state = 'move'; w.asleep = false; HS.killEnemy(w); }); await p.waitForTimeout(500); ok(await p.evaluate(() => !HS.SAVE.lairs[1]), 'killed: nobody waits'); await panel('panel-unknown');
  }
  if (PARTS.includes('packs')) for (const kind of IDS || ['coffin', 'drop', 'grave', 'mist']) {
    let f = null; for (let s = 61; s < 91 && !f; s++) { await run({ seed: s, diff: 8, map: s % 2 ? 'rooms' : 'open', st: kind === 'mist' ? 3 : 1 + s % 3 }); f = await p.evaluate(([k, s]) => { const e = HS.enemies.find((q) => q.arr && q.arr.kind === k && (s % 3 ? q.tier === 'rare' : q.tier === 'elite')); if (!e) return null; const n = HS.enemies.filter((q) => q.arr).length; window.FX = e; for (const q of HS.enemies) if (q.pack !== e.pack) q.dead = true; HS.DEV.god = true; HS.G.dmg = 0.001; HS.player.hp = HS.player.maxHp; let bd = 1e9; for (let a = 0; a < 40; a++) for (const r of [200, 240, 280, 330]) { const t = a / 40 * 6.283, X = e.x + Math.cos(t) * r, Y = e.y + Math.sin(t) * r * 0.5; if (HS.room.isSolid(X / 16 | 0, Y / 16 | 0)) continue; const n = Math.min(...e.pack.members.map((m) => Math.abs(m.x - X) + Math.abs(m.y - Y))); if (n > 185 && n < bd) { bd = n; HS.player.x = X; HS.player.y = Y; } } return { s, type: e.type, n, all: HS.enemies.length }; }, [kind, s]); }
    if (!ok(!!f, `${kind}: ${JSON.stringify(f)}`) && !f) continue;
    await p.waitForTimeout(500); const q0 = await p.evaluate(() => { const e = window.FX, P = HS.player; return { asleep: e.asleep, d: Math.round(e.spawnDelay), hurt: e.pack.members.filter((m) => m.hp < m.maxHp).length, near: Math.round(Math.min(...e.pack.members.map((m) => Math.abs(m.x - P.x) + Math.abs(m.y - P.y)))) }; }); ok(q0.asleep && q0.d > 1000 && !q0.hurt, `${kind}: waits unseen until the Saint is near ${JSON.stringify(q0)}`); await shot(`pack-${kind}-0`);
    await p.evaluate(() => { const e = window.FX; HS.player.x += (e.x - HS.player.x) * 0.5; HS.player.y += (e.y - HS.player.y) * 0.5; HS.game.banner = null; HS.game.toast = null; HS.wake(e); });
    for (const [k, t] of [[1, -0.25], [2, 0.12], [3, 0.4], [4, 0.7]]) { await p.waitForFunction((t) => { const A = window.FX.arr; return !A || A.c - A.wait >= t; }, t, { polling: 'raf', timeout: 8000 }); await shot(`pack-${kind}-${k}`); }
    await p.waitForTimeout(1600); await shot(`pack-${kind}-5`); ok(await p.evaluate(() => { const pk = window.FX.pack; return pk.members.every((m) => m.dead || (!m.arr && m.state !== 'spawn' && !(m.spawnDelay > 0))); }), `${kind}: the whole pack is up`);
  }
  ok(!(await p.evaluate(() => HS.ERRS.length)), 'no errors logged by the game ' + JSON.stringify(await p.evaluate(() => HS.ERRS.slice(0, 3))));
  console.log('errors', errs.length, errs.slice(0, 4)); console.log(bad ? `BAD ${bad}` : 'all ok'); await b.close();
})();
