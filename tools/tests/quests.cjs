// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123). PORT picks another port.
// Usage: node tools/tests/quests.cjs <outDir> [WxH] [parts]
// Round 207: every quest played by hand, the way a player does it: walk up to the giver until the TALK button shows, use it,
// read the lines, count the goal, go back, get paid. parts: side (Vael's own, with a full bag), site (each place's first visit), region (the ones out in the regions), tracker.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), out = process.argv[2] || '/tmp/quests', [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'side,site,region').split(','); fs.mkdirSync(`${out}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, isMobile: true })).newPage();
  const errs = []; let bad = 0; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t); };
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(1000);
  await p.evaluate(() => { const S = HS.SAVE; S.story = 5; S.cleared = 29; S.descents = 20; S.deaths = 9; S.eliteKills = 50; S.gold = 5000; S.lvl = 60; S.siteMet = {}; for (const q of HS.SITES) S.siteMet[q.id] = 1; HS.tut.on = false; HS.game.godMode = true;
    // Walk up to something until its button shows; the spots tried are the ones a player would stand on.
    window.walkTo = async (pick) => { const it = HS.room.interact.find((q) => !q.done && pick(q)); if (!it) return 'missing'; const dirs = [[0, 18], [-18, 8], [18, 8], [-14, 16], [14, 16], [0, 26], [-24, 0], [24, 0], [0, -14]];
      for (const [dx, dy] of dirs) { const x = it.x + dx, y = it.y + dy; if (HS.room.isSolid(Math.floor(x / 16), Math.floor(y / 16))) continue; HS.player.x = x; HS.player.y = y; await new Promise((r) => setTimeout(r, 130)); if (HS.game.interact === it) return 'ok'; } return 'no button'; }; });
  const use = async () => { await p.keyboard.press('KeyE'); await p.waitForTimeout(160); };
  const read = async () => { let n = 0; while (n < 60 && await p.evaluate(() => HS.game.state === 'dialog')) { await p.touchscreen.tap(VW / 2, VH * 0.5); await p.waitForTimeout(110); n++; } return n; };
  const quest = (id) => p.evaluate((id) => { const q = HS.SAVE.q[id]; return q ? { st: q.st, step: q.step, c: { ...q.c } } : null; }, id);
  const st = () => p.evaluate(() => ({ state: HS.game.state, gold: HS.SAVE.gold, bag: HS.SAVE.bag.length, toast: HS.game.toast && HS.game.toast.msg, probs: HS.textProblems() }));
  if (parts.includes('side')) for (const k of await p.evaluate(() => Object.keys(HS.SIDE))) {
    if (k === 'leech' || k === 'chore' || k.startsWith('err_') || k.startsWith('kin_') || k.startsWith('seam') || k.startsWith('rv_')) continue; // round218.cjs tales and glass, round217.cjs tack, round202.cjs leech, round209.cjs errands, round213.cjs tale
    const D = await p.evaluate((k) => { const S = HS.SAVE, D = HS.SIDE[k]; S.q = { [`side_${k}`]: { st: 'offer', step: 0, c: {} } }; if (D.season) { const n = HS.SEASONS.indexOf(HS.SEASON_BY[D.season]); HS.game.forceSeason = n; S.season = { n: 1000 + n, d: [], told: 1 }; S.story = 10; for (let i = 0; i < D.part; i++) S.q[`side_sn_${D.season}_${i}`] = { st: 'done', step: 1, c: {} }; } else { S.story = 5; for (const z in HS.SIDE) if (z.startsWith('sn_')) S.q[`side_${z}`] = { st: 'done', step: 1, c: {} }; } S.gold = 1000; while (S.bag.length < 30) S.bag.push(HS.rollItem(2, 3)); for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'bow', 'rosary', 'seal', 'relic', 'greaves', 'quiver']) if (!S.equip[sl]) { const it = HS.rollItem(2, 3); it.slot = sl; S.equip[sl] = it; } HS.enterTown(false); HS.game.state = 'play'; return { giver: D.giver, turn: D.turn, goals: D.goals, gold: D.reward.gold, ri: D.reward.ri, look: D.reward.look }; }, k);
    await p.waitForTimeout(350); const a = await p.evaluate((who) => walkTo((q) => q.who && (q.who.talk || q.who.npc) === who), D.giver); await use(); const n1 = await read(), q1 = await quest(`side_${k}`);
    const tr = await p.evaluate((id) => HS.trackList().some((t) => (t.id || t) === id || (t.id && t.id === id)), `side_${k}`);
    await p.evaluate((g) => { for (const [key, m] of g) for (let i = 0; i < m; i++) HS.questBump(key); }, D.goals); const q2 = await quest(`side_${k}`);
    await p.waitForTimeout(200); const c = await p.evaluate((who) => walkTo((q) => q.who && (q.who.talk || q.who.npc) === who), D.turn), g0 = (await st()).gold; await use(); const n2 = await read(), q3 = await quest(`side_${k}`), e = await st(), look = await p.evaluate((t) => !t || HS.SAVE.looks.own.includes(t), D.look);
    say(a === 'ok' && c === 'ok' && n1 && n2 && q1 && q1.st === 'active' && tr && q2.step === 1 && q3.st === 'done' && e.gold - g0 >= D.gold && look && (D.ri == null || e.bag >= 31), `side ${k}: ${JSON.stringify({ a, n1, q1, tr, q2, c, n2, q3: q3 && q3.st, paid: e.gold - g0, look, bag: e.bag, probs: e.probs })}`);
  }
  if (parts.includes('site')) for (const id of await p.evaluate(() => Object.keys(HS.QSITE))) {
    await p.evaluate((id) => { const S = HS.SAVE; S.q = { [`site_${id}`]: { st: 'offer', step: 0, c: {} } }; S.bag.length = Math.min(S.bag.length, 12); HS.enterTown(false); HS.game.state = 'play'; }, id); await p.waitForTimeout(350);
    const a = await p.evaluate((id) => { const s = HS.SITES.find((q) => q.id === id); return walkTo((q) => !q.who && Math.hypot(q.x - s.x, q.y - (HS.room.top * 16 + s.dy)) < 4); }, id); await use(); const n1 = await read(); await p.waitForTimeout(250); const q1 = await quest(`site_${id}`), s1 = await st(); await p.screenshot({ path: `${out}/shots/site-${id}.png` });
    const goal = await p.evaluate((id) => HS.QSITE[id].goal, id); if (!goal[0].startsWith('site:')) await p.evaluate((g) => { HS.game.state = 'play'; HS.questBump(g); }, goal[0]); const q2 = await quest(`site_${id}`);
    say(a === 'ok' && n1 && q1 && s1.state !== 'play' && s1.state !== 'dialog' && q2.st === 'done' && !s1.probs.length, `site ${id}: ${JSON.stringify({ a, n1, q1: q1 && q1.st, state: s1.state, q2: q2.st, probs: s1.probs })}`);
  }
  if (parts.includes('region')) for (const k of await p.evaluate(() => Object.keys(HS.RSIDE))) {
    const D = await p.evaluate((k) => { const S = HS.SAVE, G = HS.game, D = HS.RSIDE[k]; S.q = {}; S.homecoming = 1; S.ending = 1; S.rtalk = { [D.giver]: 1 }; for (const [q, E] of Object.entries(HS.RSIDE)) if (q !== k && E.giver === D.giver && !(D.hunt && q.startsWith('h_')) && (!E.hunt || (D.hunt && !k.startsWith('t_') && q < 'z' && (k.startsWith('h_') || q.startsWith('t_'))))) S.q[`rside_${q}`] = { st: 'done', step: 1, c: {} }; G.state = 'play'; G.nextSeed = 77; G.nextRegion = D.region; HS.newRun(); G.godMode = true; HS.enemies.length = 0; return { giver: D.giver, goals: D.goals, gold: D.reward.gold, next: D.next, look: D.reward.look }; }, k);
    await p.waitForTimeout(500); await read(); const a = await p.evaluate((who) => walkTo((q) => q.who && (q.who.talk || q.who.npc) === who), D.giver); await use(); const n1 = await read(), q1 = await quest(`rside_${k}`);
    const tr = await p.evaluate((id) => HS.trackList().some((t) => (t.id || t) === id), `rside_${k}`); const marks = await p.evaluate(() => HS.questTargets().filter((t) => t.ch === '!').length);
    await p.evaluate((g) => { for (const [key, m] of g) for (let i = 0; i < m; i++) HS.questBump(key); }, D.goals); const q2 = await quest(`rside_${k}`); await p.waitForTimeout(150);
    const c = await p.evaluate((who) => walkTo((q) => q.who && (q.who.talk || q.who.npc) === who), D.giver), g0 = (await st()).gold; await use(); const n2 = await read(), q3 = await quest(`rside_${k}`), e = await st(); let nx = null; if (D.next) { for (let i = 0; i < 16 && !(nx && nx.st === 'active'); i++) { await p.waitForTimeout(500); nx = await quest(`rside_${D.next}`); } }
    say(a === 'ok' && c === 'ok' && q1 && q1.st === 'active' && tr && q2.step === 1 && q3.st === 'done' && e.gold - g0 >= D.gold && (!D.next || (nx && nx.st === 'active')), `region ${k}: ${JSON.stringify({ a, n1, q1, tr, marks, q2: q2 && q2.step, c, n2, q3: q3 && q3.st, paid: e.gold - g0, nx: nx && nx.st })}`);
  }
  console.log('bad', bad); console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4))); await b.close();
})();
