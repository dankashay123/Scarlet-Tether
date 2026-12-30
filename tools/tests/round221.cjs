// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round221.cjs <outDir> [WxH] [parts] [ids]
// Round 221, the Wardens. Parts: seen (the pilot fights each Warden: how much of it is hidden behind the top of the screen or
// cut off, and how the view moves; photos), phases (what each looks like in its three phases: photos standing and at a blow, its
// sheets loaded, the pieces it loses), blows (its own attacks in a fight: frame 5 as each lands, how long each warns), bar (the
// Toll bar giving way to the Warden's, WRATH and the enrage on it, nothing written across the fight). ids picks Wardens. SECS= seconds a fight for seen.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'seen').split(','), IDS = (process.argv[5] || '').split(',').filter(Boolean), PORT = process.env.PORT || 8123, SECS = +(process.env.SECS || 20);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const STR = { tideBishop: 2, organist: 2, ossuarch: 3, ashWidow: 3, doorkeeper: 3, hollowSaint: 4, pruner: 5, firstTree: 5 };
(async () => {
  const b = await chromium.launch(), errs = [], bad = [];
  const open = async (id, o = {}) => {
    const p = await (await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: o.dpr || +(process.env.DPR || 3) })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?run&plain`); await p.waitForFunction('window.HS && HS.room && HS.player', null, { timeout: 60000 });
    await p.evaluate(`SAVE.story = 10; SAVE.cleared = 12; SAVE.descents = 12; SAVE.lvl = 60; SAVE.autoW = { on: true, off: 2, def: 2, util: 0 }; DEV.god = true; SAVE.god = 1; tell = () => {}; SAVE.hero = '${o.hero || 'saint'}'; for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, ${o.st || 6}); applyGear(true); Object.assign(game, { nextMap: '${o.map || 'open'}', nextSeed: ${o.seed || 21}, nextStratum: ${STR[id] || 1}, nextDiff: ${o.st || 6}, nextArena: '${id}' }); newRun(); game.state = 'play'; ${o.auto ? 'game.run.auto = true;' : ''}`);
    await p.waitForTimeout(700); return p;
  };
  const shut = async (p) => { errs.push(...await p.evaluate('(HS.ERRS || []).map(String)')); await p.close(); };
  const ids = async () => { const p = await open('bellwright'), L = await p.evaluate(`Object.keys(MON).filter((k) => MON[k].warden && k !== 'mirror')`); await shut(p); return IDS.length ? L.filter((q) => IDS.includes(q)) : L; };
  const pool = async (L, n, fn) => { const q = L.slice(); await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
  const jobs = {
    async seen() {
      await pool(await ids(), 3, async (id) => { const p = await open(id, { auto: true });
        const run = p.evaluate(async ([id, secs]) => { for (const e of enemies) e.dead = true; { const A = room.arena, X = A && A.room ? A.x : player.x, Y = A && A.room ? A.y : player.y, c = []; for (let i = -8; i <= 8; i++) for (let j = -6; j <= 6; j++) { const x = X + i * 16, y = Y + j * 16, d = Math.hypot(x - X, y - Y); if (d > 62 && d < 120 && !room.isSolid(x >> 4, y >> 4) && !boxSolid(x, y, 8) && roomOf(x, y) === (A && A.room)) c.push([Math.abs(d - 80), x, y]); } c.sort((a, b) => a[0] - b[0]); if (c[0]) [, player.x, player.y] = c[0]; player.target = null; await new Promise((ok) => setTimeout(ok, 250)); for (const e of enemies) e.dead = true; } spawnWarden(id); game.toast = null; const e = game.warden; e.hp = e.maxHp *= 40; const o = { n: 0, hid: 0, bad: 0, top: 0, cut: 0, mv: 0, off: 0 }; let was = null; const t0 = performance.now();
          while (performance.now() - t0 < secs * 1000) { await new Promise((ok) => requestAnimationFrame(ok)); if (game.state !== 'play' || e.dead || e.spawnDelay > 0) continue; for (const q of enemies) if (q !== e && !q.minion) q.dead = true; e.hp = e.maxHp * 0.9;
            const h = spriteTop(e) * (e.scaleK || 1), y1 = e.y - cam.y, y0 = y1 - h, x = e.x - cam.x, bar = HUD.bossH || 58, B = topBand(), over = x + 30 > B.L && x - 30 < B.R ? bar : 0, seen = Math.max(0, Math.min(H, y1) - Math.max(over, y0)) / h; o.n++; o.hid += 1 - seen; if (seen < 0.85) o.bad++; if (y0 < 118 && x > W - 150) o.map = (o.map || 0) + 1; if (y0 < over) o.top++; if (y1 > H) o.cut++; if (x < 0 || x > W || y1 < 0) o.off++;
            const c = [cam.x - player.x, cam.y - player.y]; if (was) o.mv = Math.max(o.mv, Math.hypot(c[0] - was[0], c[1] - was[1])); was = c; }
          return { hid: Math.round(o.hid / o.n * 100), bad: Math.round(o.bad / o.n * 100), top: Math.round(o.top / o.n * 100), cut: Math.round(o.cut / o.n * 100), off: Math.round(o.off / o.n * 100), map: Math.round((o.map || 0) / o.n * 100), jump: +o.mv.toFixed(1), W, H, tall: spriteTop(e) }; }, [id, SECS]);
        for (let k = 1; k <= 3; k++) { await p.waitForTimeout(SECS * 1000 / 4); await p.screenshot({ path: `${S}/shots/seen-${id}-${k}.png` }); }
        console.log('seen', id, JSON.stringify(await run)); await shut(p); });
    },
    // Each phase, standing and at the blow, on the same spot.
    async clear() { // round 263: how much of the ground round the Saint lies under the HUD or off the screen, and what comes out from under it: marks and shots seen for less than 0.45 s before they reach the Saint
      await pool(await ids(), 4, async (id) => { const p = await open(id, { auto: true, dpr: +(process.env.DPR || 2) }), r = await p.evaluate(async ([id, secs]) => { for (const e of enemies) e.dead = true; { const A = room.arena; if (A && A.room) { player.x = A.x + 70; player.y = A.y + 40; unstick(player, 5); } } spawnWarden(id); const e = game.warden; e.hp = e.maxHp *= 40;
          const o = { n: 0, under: 0, near: 0, late: {}, all: 0, W, H, worst: {} }, boxes = () => { const Z = hudZones().map((z) => [z.x, z.y, z.w, z.h, z.k || 'zone']); for (const [k, v] of Object.entries(HUD)) if (v && typeof v === 'object' && v.r && v.x != null) Z.push([v.x - v.r, v.y - v.r, 2 * v.r, 2 * v.r, k]); return Z; }; const t0 = performance.now(), sn = new WeakMap();
          while (performance.now() - t0 < secs * 1000) { await new Promise((ok) => requestAnimationFrame(ok)); if (game.state !== 'play' || e.dead || e.spawnDelay > 0) continue; for (const q of enemies) if (q !== e && !q.minion) q.dead = true; e.hp = e.maxHp * (o.n % 900 < 450 ? 0.9 : 0.5); const Z = boxes(), hid = (x, y) => { x -= cam.x; y -= cam.y; if (x < 0 || y < 0 || x > W || y > H) return 'off'; const z = Z.find((q) => x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]); return z ? z[4] : ''; };
            o.n++; for (let a = 0; a < 12; a++) for (const d of [34, 62]) { const h = hid(player.x + Math.cos(a * 0.5236) * d, player.y - 8 + Math.sin(a * 0.5236) * d); o.near++; if (h) { o.under++; o.worst[h] = (o.worst[h] || 0) + 1; } }
            for (const s of shots) { const h = hid(s.x, s.y); let q = sn.get(s); if (!q) sn.set(s, q = { t: 0, was: '' }); if (h) { q.was = h; q.t = 0; } else q.t = (q.t || 0) + 1 / 60; if (!q.done && Math.hypot(s.x - player.x, s.y - player.y + 10) < 26) { q.done = 1; o.all++; if (q.was && q.t < 0.45) o.late[q.was] = (o.late[q.was] || 0) + 1; } } }
          return o; }, [id, SECS]);
        const top = (O) => Object.entries(O).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${v}`).join(', '), u = (r.under / Math.max(1, r.near) * 100); console.log(`${id.padEnd(12)} ground round the Saint out of sight ${u.toFixed(1)}% (${top(r.worst)})  shots close ${r.all}, seen late: ${top(r.late) || 'none'}  view ${r.W}x${r.H}`); await shut(p); });
    },
    async phases() {
      await pool(await ids(), 3, async (id) => { const p = await open(id);
        await p.evaluate(async (id) => { for (const e of enemies) e.dead = true; await new Promise((ok) => setTimeout(ok, 100)); spawnWarden(id); game.toast = null; const e = game.warden; e.spawnDelay = Math.min(e.spawnDelay, 0.01); game.enter = null; }, id);
        await p.waitForFunction(`game.warden && game.warden.state !== 'spawn'`, null, { timeout: 20000 });
        for (const n of [0, 1, 2]) { const r = await p.evaluate(async ([id, n]) => { const e = game.warden; for (const q of enemies) if (q !== e) q.dead = true; e.hp = e.maxHp * [1, 0.6, 0.3][n]; e.affixes = []; const g0 = gibs.length; await new Promise((ok) => setTimeout(ok, 1200)); for (const q of enemies) if (q !== e) q.dead = true; hazards.length = 0; game.bossSay = null; game.banner = null; e.bound = 9; e.cds = e.cds.map(() => 9); return { phase: e.phase, look: lookOf(e), gibs: gibs.length - g0, w0: IMG[`mon_w0_${id}`] && [IMG[`mon_w0_${id}`].width, IMG[`mon_w0_${id}`].height] }; }, [id, n]);
          if (r.phase !== n || r.look !== `mon_w${n}_${id}`) bad.push(`${id} phase ${n}: ${JSON.stringify(r)}`);
          await p.waitForTimeout(250); await p.screenshot({ path: `${S}/shots/ph-${id}-${n}.png` });
          await p.evaluate(`{ const e = game.warden; e.bound = 0; e.cds = e.cds.map(() => 0); }`); await p.waitForFunction(`game.warden.state === 'act' || (game.warden.state === 'recover' && game.warden.t < 0.1)`, null, { timeout: 9000, polling: 'raf' }).catch(() => {}); await p.screenshot({ path: `${S}/shots/ph-${id}-${n}b.png` }); console.log('phase', id, n, JSON.stringify(r)); }
        await shut(p); });
    },
    async blows() {
      await pool(await ids(), 3, async (id) => { const p = await open(id, { auto: true, dpr: 1 });
        const r = await p.evaluate(async ([id, secs]) => { for (const e of enemies) e.dead = true; await new Promise((ok) => setTimeout(ok, 200)); spawnWarden(id); const e = game.warden, by = {}; e.hp = e.maxHp *= 40; const t0 = performance.now(); let was = null, seq = [];
          while (performance.now() - t0 < secs * 1000) { await new Promise((ok) => requestAnimationFrame(ok)); if (game.state !== 'play' || e.spawnDelay > 0 || !e.cast) continue; const el = (performance.now() - t0) / 1000 / secs; e.hp = e.maxHp * (el < 0.35 ? 0.9 : el < 0.7 ? 0.6 : 0.3); const s = e.state, a = e.atk, on = e.cast[1] === e.def.attack;
            if (s === 'windup') { if (was !== 'windup') seq = []; if (on) seq.push(e.cast[2]); } else if (was === 'windup' && a && (s === 'act' || s === 'recover')) { const q = (by[a.type] ||= { n: 0, land: 0, back: 0, wind: 9, steps: 9 }); q.n++; if (on && e.cast[2] === 5) q.land++; q.wind = Math.min(q.wind, +(a.windup * (e.cdK < 1 ? 0.8 : 1)).toFixed(2)); q.steps = Math.min(q.steps, new Set(seq).size); for (let i = 1; i < seq.length; i++) if (seq[i] < seq[i - 1] && !(seq[i - 1] === 3 && seq[i] === 2)) q.back++; }
            was = s; } return by; }, [id, SECS]);
        for (const k in r) { const q = r[k]; if (q.land < q.n * 0.7) bad.push(`${id} ${k}: frame 5 as it lands only ${q.land} of ${q.n}`); if (q.back) bad.push(`${id} ${k}: the wind-up ran back ${q.back} times`); }
        console.log('blows', id, Object.entries(r).map(([k, q]) => `${k} ${q.n}x wind ${q.wind} steps ${q.steps} land ${q.land}`).join('; ')); await shut(p); });
    },
    async bar() {
      const p = await open(IDS[0] || 'cardinal'); await p.evaluate(`for (const e of enemies) e.dead = true; { const A = room.arena; if (A && A.room) { player.x = A.x; player.y = A.y + 70; } game.curRoom = null; }`); await p.waitForTimeout(1500);
      const shot = (n) => p.screenshot({ path: `${S}/shots/bar-${n}.png` });
      await shot('1-toll'); await p.evaluate(`for (const e of enemies) e.dead = true; game.toll.v = game.toll.max; tollFull()`); for (const k of [2, 3]) { await p.waitForTimeout(700); await shot(`${k}-coming`); }
      await p.waitForFunction(`game.warden && game.warden.state !== 'spawn'`, null, { timeout: 20000 }); await p.waitForTimeout(900); await shot('4-risen'); await p.waitForTimeout(2600); await shot('5-fight');
      await p.evaluate(`game.warden.hp = game.warden.maxHp * 0.6`); await p.waitForTimeout(500); await shot('6-phase'); await p.evaluate(`game.warden.bornT = game.time - 999`); await p.waitForTimeout(600); await shot('7-enraged'); const q = await p.evaluate(`({ banner: game.banner && game.banner.text, mad: game.warden.enraged, h: HUD.bossH, tp: HS.textProblems() })`); if (q.banner || !q.mad || q.tp.length) bad.push(`bar: ${JSON.stringify(q)}`);
      await p.evaluate(`game.warden.hp = 1; hurtEnemy(game.warden, 99, {})`).catch(() => {}); await p.waitForTimeout(1500); await shot('8-dead'); await shut(p);
    },
  };
  for (const k of PARTS) await jobs[k]();
  console.log('bad', bad.length); bad.forEach((q) => console.log(' ', q)); console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
