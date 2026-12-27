// Playwright check for round 195. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round195.cjs <outDir> [WxH] [parts] [ids]   parts: enter,rise,rules,sound,lair,bits (default: all)
// Each Warden's entrance in its own room (four photos) and with its things rising elsewhere, stories too (round 196), the
// new sounds and the hum's level, the room's mark on both maps and through a resume, the Emberstones for a kill there.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'enter,rise,rules,sound,lair,bits').split(','), IDS = process.argv[5] ? process.argv[5].split(',') : null;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(400);
  const shot = (n) => p.screenshot({ path: `${S}/shots/${n}.png` });
  const run = (o) => p.evaluate((o) => { window.HS_AUTOSTIG = true; HS.tut.on = false; const G = HS.game; G.dialog = null; HS.SAVE.lvl = 60; HS.SAVE.stillHint = 1; HS.SAVE.hero = 'saint'; HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; G.nextDiff = o.diff ?? 4; G.nextOmens = []; G.nextSeed = o.seed ?? 11; G.nextStratum = o.st || 1; G.nextMap = o.map || 'open'; G.nextRegion = null; G.nextStory = o.story ?? null; G.nextArena = o.arena || null; HS.newRun(); HS.tut.on = false; if (o.story == null) { G.state = 'play'; G.dialog = null; } HS.DEV.god = true; G.banner = null; const A = HS.room.arena; return A && { id: A.id, room: A.room && A.room.id }; }, o);
  const ST = { bellwright: 1, candlemass: 1, cardinal: 1, charnelKing: 1, ladyOfNails: 1, tideBishop: 2, organist: 2, ossuarch: 3, ashWidow: 3, doorkeeper: 3, hollowSaint: 4, pruner: 5, firstTree: 5, tallyman: 1 }, ids = IDS || Object.keys(ST);
  const all = Object.keys(await p.evaluate(() => HS.ARENA)); ok(all.every((id) => ST[id]) && await p.evaluate(() => Object.keys(HS.ARENA).every((k) => HS.ENTER[k])), 'every Warden has an entrance');
  // Wait on game time, so a slow machine photographs the same moments.
  const at = (u) => p.waitForFunction((u) => { const E = HS.game.enter; return !E || E.clock >= E.wait * u; }, u, { polling: 'raf', timeout: 30000 });
  const film = async (id, tag) => {
    const w = await p.evaluate(() => { HS.spawnWarden(); const E = HS.game.enter, W0 = HS.game.warden; return { id: W0.type, wait: E && +E.wait.toFixed(2), tall: E && E.tall.length, delay: W0.spawnDelay }; });
    ok(w.id === id && w.wait > 0.5 && w.wait < 3 && w.delay > 0, `${id} ${tag}: waits ${w.wait} s, ${w.tall} pieces`);
    await at(0.45); await shot(`${tag}-${id}-1`); const fr = await p.evaluate(() => HS.game.enter && HS.game.enter.tall.map((q) => q.frame)); ok(fr && (fr.some((f) => f > 0) || id === 'bellwright' || id === 'tideBishop'), `${id} ${tag}: pieces act (${fr})`);
    await at(0.95); await shot(`${tag}-${id}-2`); await p.waitForFunction(() => HS.game.warden.state === 'spawn' && HS.game.warden.t > 0.35 || HS.game.warden.state !== 'spawn', null, { polling: 'raf' }); await shot(`${tag}-${id}-3`);
    await p.waitForFunction(() => HS.game.warden.state !== 'spawn', null, { timeout: 20000 }); await p.waitForTimeout(300); await shot(`${tag}-${id}-4`);
    await p.waitForFunction(() => !HS.game.enter, null, { timeout: 30000 }).catch(() => {}); ok(await p.evaluate(() => !HS.game.enter), `${id} ${tag}: over and cleared`);
  };
  if (PARTS.includes('enter')) for (const [i, id] of ids.entries()) {
    await run({ arena: id, st: ST[id], map: i % 2 ? 'rooms' : 'open', seed: 20 + i });
    await p.evaluate(() => { const A = HS.room.arena; for (const e of HS.enemies) e.dead = true; HS.player.x = A.x + 4; HS.player.y = A.y + 76; HS.G.dmg = 0.01; HS.game.toast = null; }); await p.waitForTimeout(500); await film(id, 'in');
  }
  if (PARTS.includes('rise')) for (const id of IDS || ['bellwright', 'doorkeeper', 'hollowSaint']) {
    await run({ arena: id, st: ST[id], seed: 41 }); await p.evaluate(() => { const A = HS.room.arena, q = HS.room.rooms.filter((r) => r !== A.room && r.type === 'combat')[0]; for (const e of HS.enemies) e.dead = true; HS.player.x = (q.cx + 0.5) * 16; HS.player.y = (q.cy + 0.5) * 16; HS.G.dmg = 0.01; }); await p.waitForTimeout(400); await film(id, 'rise');
  }
  if (PARTS.includes('rules')) {
    await run({ story: 0, diff: 0, seed: 5 }); const s0 = await p.evaluate(() => { const G = HS.game; G.dialog = null; G.state = 'play'; if (G.storyFind) G.storyFind.read = true; HS.spawnWarden(); return { e: !!G.enter, d: G.warden && (G.warden.spawnDelay || 0), intro: !!G.bossIntro }; }); ok(s0.e && s0.d > 0.5 && s0.intro, `round 196: its room acts in a story too ${JSON.stringify(s0)}`);
    await p.evaluate(() => { HS.game.dialog = null; HS.game.bossIntro = null; });
    await run({ arena: 'candlemass', seed: 9 }); const k = await p.evaluate(async () => { const A = HS.room.arena; for (const e of HS.enemies) e.dead = true; HS.player.x = A.x; HS.player.y = A.y + 80; HS.spawnWarden(); const w = HS.game.warden; await new Promise((r) => setTimeout(r, 700)); HS.killEnemy(w); await new Promise((r) => setTimeout(r, 1500)); return { gone: !HS.game.warden, errs: HS.ERRS.length }; }); ok(k.gone && !k.errs, 'a Warden killed before it rises leaves nothing behind');
  }
  if (PARTS.includes('sound')) {
    await run({ arena: 'cardinal', seed: 21 }); await p.mouse.click(400, 200); await p.waitForTimeout(2500);
    const d = await p.evaluate(async () => { const c = new OfflineAudioContext(1, 44100, 44100), out = {}; for (const n of ['stone', 'scrape', 'pipe', 'wave', 'amb_hum']) { const a = n.startsWith('amb_') ? await c.decodeAudioData(await (await fetch(`assets/audio/${n}.mp3`)).arrayBuffer()) : await HS.AUDIO.sample(n); let m = 0, s = 0; const x = a.getChannelData(0); for (const v of x) { m = Math.max(m, Math.abs(v)); s += v * v; } out[n] = [+a.duration.toFixed(2), +m.toFixed(2), +(20 * Math.log10(Math.sqrt(s / x.length))).toFixed(1)]; } return { out, has: ['stone', 'scrape', 'pipe', 'wave'].map((n) => HS.AUDIO.has(n)) }; });
    ok(Object.values(d.out).every(([t, m]) => t > 0.3 && m > 0.2 && m < 1) && d.has.every(Boolean), `sounds ${JSON.stringify(d.out)}`);
    const L = await p.evaluate(async () => { const A = HS.room.arena, o = {}, lv = HS.AUDIO.level; let v = 0; HS.AUDIO.level = (n, q) => { if (n === 'amb_hum') v = q; lv(n, q); }; for (const e of HS.enemies) e.dead = true; const go = async (dx) => { HS.player.x = A.x + dx; HS.player.y = A.y + 40; await new Promise((r) => setTimeout(r, 200)); return +v.toFixed(2); }; o.near = await go(0); const S0 = HS.room.start; HS.player.x = (S0.cx + 0.5) * 16; HS.player.y = (S0.cy + 0.5) * 16; await new Promise((r) => setTimeout(r, 200)); o.start = +v.toFixed(2); await go(0); HS.spawnWarden(); await new Promise((r) => setTimeout(r, 200)); o.fight = +v.toFixed(2); HS.AUDIO.level = lv; return o; }); ok(L.near > 0.9 && L.start < 0.4 && L.fight === 0, `hum ${JSON.stringify(L)}`);
  }
  if (PARTS.includes('lair')) {
    await run({ arena: 'cardinal', seed: 21 }); ok(await p.evaluate(() => !HS.lairShown()), 'no mark before the room is found');
    await p.evaluate(() => { const A = HS.room.arena; for (const e of HS.enemies) if (Math.hypot(e.x - A.x, e.y - A.y) < 420) e.dead = true; HS.player.x = A.x; HS.player.y = A.y + 30; }); await p.waitForTimeout(600); ok(await p.evaluate(() => HS.lairShown()), 'marked once found'); await shot('lair-toast'); console.log('text problems', await p.evaluate(() => HS.textProblems()));
    await p.evaluate(() => { HS.game.state = 'map'; }); await p.waitForTimeout(200); await shot('lair-map'); console.log('text problems', await p.evaluate(() => HS.textProblems())); await p.evaluate(() => { HS.game.state = 'play'; const R = HS.room.rooms.find((r) => r.type === 'start') || HS.room.start; HS.player.x = (R.cx + 0.5) * 16; HS.player.y = (R.cy + 0.5) * 16; }); await p.waitForTimeout(400); await shot('lair-pip');
    const s = await p.evaluate(() => { HS.snapRun(); return HS.SAVE.suspend.lair; }); ok(s === true, 'kept in a suspended run');
    const kill = (dx) => p.evaluate(async (away) => { const A = HS.room.arena; for (const e of HS.enemies) e.dead = true; HS.player.x = A.x; HS.player.y = A.y + 70; HS.game.curRoom = A.room; HS.spawnWarden(); const w = HS.game.warden; w.spawnDelay = 0; HS.G.dmg = 0; if (away) { const q = HS.room.rooms.find((r) => r !== A.room && r.type === 'combat'); w.x = (q.cx + 0.5) * 16; w.y = (q.cy + 0.5) * 16; } HS.drops.length = 0; const in0 = HS.inLair(w), n = HS.lairPay(); HS.killEnemy(w); return { in0, n, e: HS.drops.filter((d) => d.kind === 'ember').length, won: !!A.won }; }, dx);
    const a = await kill(false); await p.waitForTimeout(3200); await shot('lair-paid'); await run({ arena: 'cardinal', seed: 21 }); const c = await kill(true); ok(a.in0 && a.won && !c.in0 && !c.won && a.e - c.e === a.n, `Emberstones in its room ${a.e}, elsewhere ${c.e}, bonus ${a.n}`);
  }
  if (PARTS.includes('bits')) { // the redrawn ground pieces and skulls, by the ones that appear in a descent
    for (const [st, seed] of [[1, 3], [2, 5], [3, 7]]) { await run({ st, seed, map: 'rooms' }); const list = await p.evaluate(() => { const o = {}; for (const d of HS.room.decals) (o[d.kind] ||= [d.x, d.y]); for (const q of HS.room.props) if (['torch', 'bonepile', 'skullpile', 'skulls'].includes(q.kind)) o[q.kind] ||= [q.x, q.y + 20]; for (const e of HS.enemies) e.dead = true; return o; }); for (const [k, [x, y]] of Object.entries(list)) { await p.evaluate(([x, y]) => { HS.player.x = x + 26; HS.player.y = y + 14; }, [x, y]); await p.waitForTimeout(350); await shot(`bit-${st}-${k}`); } console.log('bits', st, Object.keys(list).join(' ')); }
  }
  ok(!(await p.evaluate(() => HS.ERRS.length)), 'no errors logged by the game ' + JSON.stringify(await p.evaluate(() => HS.ERRS.slice(0, 3))));
  console.log('errors', errs.length, errs.slice(0, 4)); console.log(bad ? `BAD ${bad}` : 'all ok'); await b.close();
})();
