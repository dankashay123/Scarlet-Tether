// Playwright check for round 194. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round194.cjs <outDir> [WxH] [parts]   parts: arena,rise,still,heads,watch,set,arms (default: all)
// Each Warden's room and its things (photos), the same Warden again from the same seed, the ring that comes up round a
// Warden elsewhere, still foes (stop while faced, come on while not), statues' heads, the lights in the dark, BRIGHTNESS,
// each premium skin's weapons per class.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'arena,rise,still,heads,watch,set,arms').split(',');
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(400);
  const shot = (n) => p.screenshot({ path: `${S}/shots/${n}.png` });
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 0; HS.SAVE.hero = o.hero || 'saint'; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; G.nextDiff = o.diff ?? 4; G.nextOmens = []; G.nextSeed = o.seed ?? 11; G.nextStratum = o.st || 1; G.nextMap = o.map || 'open'; G.nextRegion = o.region || null; G.nextArena = o.arena || null; HS.newRun(); HS.tut.on = false; G.state = 'play'; HS.DEV.god = true; G.banner = null; const A = HS.room.arena; return A && { id: A.id, room: A.room && A.room.id, n: HS.room.props.filter((q) => q.kind === 'arena').length, clash: HS.propClash() }; }, o);
  const ST = { bellwright: 1, candlemass: 1, cardinal: 1, charnelKing: 1, ladyOfNails: 1, tideBishop: 2, organist: 2, ossuarch: 3, ashWidow: 3, doorkeeper: 3, hollowSaint: 4, pruner: 5, firstTree: 5 };
  if (PARTS.includes('arena')) {
    for (const [i, id] of Object.keys(await p.evaluate(() => HS.ARENA)).entries()) {
      const a = await run({ arena: id, st: ST[id], map: i % 2 ? 'rooms' : 'open', seed: 20 + i });
      ok(a && a.id === id && a.room != null && a.n >= 3 && !a.clash.length, `${id}: room ${a && a.room}, ${a && a.n} pieces, clashes ${a && a.clash.length}`);
      await p.evaluate(() => { const A = HS.room.arena; for (const e of HS.enemies) if (Math.hypot(e.x - A.x, e.y - A.y) < 420) e.dead = true; HS.player.x = A.x; HS.player.y = A.y + 30; }); await p.waitForTimeout(700); await shot(`arena-${id}`);
      await p.evaluate(() => { const A = HS.room.arena; HS.player.x = A.x + 70; HS.player.y = A.y + 34; HS.spawnWarden(); }); await p.waitForTimeout(1500);
      const w = await p.evaluate(() => ({ id: HS.game.warden.type, d: Math.round(Math.hypot(HS.game.warden.x - HS.room.arena.x, HS.game.warden.y - HS.room.arena.y)) })); ok(w.id === id && w.d < (id === 'doorkeeper' ? 135 : 120), `${id} rises in its room (${w.d} px from the middle)`); await shot(`arena-${id}-w`);
    }
    const s = []; for (let k = 0; k < 8; k++) { const a = await run({ seed: 300 + (k >> 1) }); s.push(a.id + a.room); } ok([0, 2, 4, 6].every((k) => s[k] === s[k + 1]), `same seed, same Warden and room: ${s.join(' ')}`);
    await run({ seed: 5, diff: 0 }); const t = await p.evaluate(() => { HS.game.nextStory = 0; HS.newRun(); return HS.room.arena; }); ok(!t, 'no Warden room in a story chapter'); await p.evaluate(() => { HS.game.dialog = null; HS.game.bossIntro = null; });
  }
  if (PARTS.includes('rise')) for (const id of ['charnelKing', 'organist', 'hollowSaint']) {
    await run({ arena: id, st: ST[id], seed: 41 }); const n0 = await p.evaluate(() => { const A = HS.room.arena, R = HS.room, q = R.rooms.filter((r) => r !== A.room && r.type === 'combat')[0]; for (const e of HS.enemies) e.dead = true; HS.player.x = (q.cx + 0.5) * 16; HS.player.y = (q.cy + 0.5) * 16; return R.props.filter((p) => p.kind === 'arena').length; }); await p.waitForTimeout(300);
    const n1 = await p.evaluate(() => { HS.spawnWarden(); return HS.room.props.filter((p) => p.kind === 'arena').length; }); await p.waitForTimeout(450); await shot(`rise-${id}-a`); await p.waitForTimeout(1200); await shot(`rise-${id}-b`); ok(n1 > n0, `${id} elsewhere brings ${n1 - n0} pieces up`);
  }
  if (PARTS.includes('still')) {
    const n = await run({ seed: 9, map: 'rooms' }).then(() => p.evaluate(() => [HS.enemies.filter((e) => e.still).length, HS.enemies.length])); ok(n[0] > 2 && n[0] < n[1] * 0.14, `still foes ${n[0]} of ${n[1]}`);
    ok(await run({ seed: 9, map: 'rooms', diff: 0 }).then(() => p.evaluate(() => !HS.enemies.some((e) => e.still))), 'none at Station I');
    await run({ seed: 9, map: 'rooms' });
    await p.evaluate(() => { for (const e of HS.enemies) e.dead = true; const P = HS.player; HS.G.dmg = 0; window.E = [['risen', 110, 10], ['risen', 130, -20], ['crawler', -120, 8]].map(([t, x, y]) => { const e = HS.spawnMonster(t, P.x + x, P.y + y, {}); e.still = true; e.asleep = false; e.state = 'move'; e.spawnDelay = 0; e.hp = e.maxHp = 1e6; return e; }); P.target = null; });
    const go = (face, ms) => p.evaluate(async ([face, ms]) => { const P = HS.player, d0 = E.map((e) => Math.hypot(e.x - P.x, e.y - P.y)), t0 = performance.now(); for (const e of E) e.kx = e.ky = 0; while (performance.now() - t0 < ms) { P.face = face; for (const e of E) { e.kx = e.ky = 0; e.hp = 1e6; } await new Promise((r) => requestAnimationFrame(r)); P.face = face; } return E.map((e, i) => Math.round(d0[i] - Math.hypot(e.x - P.x, e.y - P.y))); }, [face, ms]);
    await p.evaluate(() => { HS.game.yard = HS.game.yard; }); const m = await go(1, 900); await shot('still-faced'); const f = await p.evaluate(() => E.map((e) => !!e.frozen)); console.log('faced right: moved', m, 'frozen', f);
    const m2 = await go(-1, 900); await shot('still-away'); console.log('faced left: moved', m2, 'hint', await p.evaluate(() => HS.SAVE.stillHint)); ok(m2[0] > m[0] + 15, 'the foe behind comes on; the foe in front stands');
  }
  if (PARTS.includes('heads')) {
    await run({ seed: 14, map: 'rooms' }); const r = await p.evaluate(async () => { const R = HS.room, P = HS.player, st = R.props.filter((q) => /^statue/.test(q.anim || q.kind)); for (const e of HS.enemies) e.dead = true; const s = st[0], out = [st.length]; const wait = (ms) => new Promise((r) => setTimeout(r, ms)); for (const [dx, f] of [[-60, -1], [60, 1], [0, 1]]) { P.x = s.x + dx; P.y = s.y + 30; P.face = f; P.target = null; await wait(600); out.push(s.look); } P.x = s.x + 60; P.face = 1; await wait(600); return out; }); await shot('heads'); console.log('statues, looks:', r); ok(r[1] === 1 && r[2] === 2, 'heads turn to the Saint');
  }
  if (PARTS.includes('watch')) for (const [k, o] of [['st1', {}], ['st4', { st: 4 }], ['moor', { region: 'moor' }], ['fen', { region: 'fen' }]]) { await run({ seed: 33, ...o }); await p.evaluate(() => { for (const e of HS.enemies) e.dead = true; const R = HS.room, P = HS.player, bs = (x, y) => x < 0 || y < 0 || x >= R.w || y >= R.h || R.baseSolid[y * R.w + x]; let best = null, bn = -1; for (let y = 4; y < R.h - 4; y += 2) for (let x = 4; x < R.w - 4; x += 2) { if (R.isSolid(x, y) || R.isSolid(x, y - 1)) continue; let n = 0; for (let j = -8; j <= 8; j += 2) for (let i = -16; i <= 16; i += 2) if (bs(x + i, y + j)) n++; if (n > bn && n < 100) { bn = n; best = [x, y]; } } P.x = best[0] * 16 + 8; P.y = best[1] * 16 + 8; HS.game.toast = null; }); for (let j = 0; j < 4; j++) { await p.waitForTimeout(1500); await shot(`watch-${k}-${j}`); } }
  if (PARTS.includes('set')) { await run({}); for (const v of ['bright', 'dark', 'normal']) { await p.evaluate((v) => { HS.SAVE.opts = HS.SAVE.opts || {}; HS.SAVE.opts.light = v; for (const e of HS.enemies) e.dead = true; }, v); await p.waitForTimeout(500); await shot(`light-${v}`); } }
  if (PARTS.includes('arms')) for (const hero of ['saint', 'mendicant', 'anchoress']) { await run({ hero, seed: 11, map: 'rooms' }); for (const sk of await p.evaluate(() => HS.PSKINS.map((q) => q.id))) { await p.evaluate((sk) => { HS.SAVE.pskins = HS.PSKINS.map((q) => q.id); HS.SAVE.pskin = sk; const P = HS.player; for (const e of HS.enemies) if (Math.hypot(e.x - P.x, e.y - P.y) < 200) e.dead = true; for (let k = 0; k < 4; k++) { const e = HS.spawnMonster('risen', P.x + 90 + k * 14, P.y - 24 + k * 16, {}); e.hp = e.maxHp = 1e6; } }, sk); await p.waitForTimeout(700); await shot(`arms-${hero}-${sk}`); } }
  console.log('bad', bad, 'errors', errs.length, errs.slice(0, 3)); await b.close();
})();
