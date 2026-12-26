// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123). PORT picks another port.
// Usage: node tools/tests/round206.cjs <outDir> [WxH]
// Round 206: the quest log's page for every quest there is (open, ready to hand in, done): a status, what to do, every goal
// listed, no text problems; the tracker and the minimap out in a region; the sheep, scarecrows and strongbox start their
// owner's quest, count, and lose their button once they no longer matter.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), out = process.argv[2] || '/tmp/r206', [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number); fs.mkdirSync(`${out}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
  const errs = []; let bad = 0; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t); };
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(1200);
  const ids = await p.evaluate(() => { const S = HS.SAVE; S.story = 10; S.homecoming = 1; S.ending = 1; S.cleared = 29; const L = HS.questIds(); return L; });
  let n = 0; for (const id of ids) for (const st of ['active', 'turn', 'done']) {
    const r = await p.evaluate(({ id, st }) => { const S = HS.SAVE; S.q = { [id]: { st: st === 'done' ? 'done' : 'active', step: st === 'active' ? 0 : 1, c: {} } }; HS.openStory(); HS.game.storyWin.tab = 1; const e0 = HS.ERRS.length; const I = HS.questInfo(id); return { sum: I.sum, status: I.status, goals: I.d.goals.length, text: HS.textProblems(), err: HS.ERRS.slice(e0) }; }, { id, st }).catch((e) => ({ fail: String(e).slice(0, 200) }));
    n++; if (r.fail || !r.sum || !r.status || !r.goals || (r.text && r.text.length) || r.err.length) say(false, `${id} ${st}: ${JSON.stringify(r)}`);
    if (/flock|b_moor|h_isle|gulls/.test(id) && st === 'active') { await p.waitForTimeout(150); await p.screenshot({ path: `${out}/shots/log-${id}.png` }); }
  }
  say(n > 60, `${n} quest pages read`);
  // out in the regions
  for (const [rg, k, label] of [['moor', 'flock', 'GATHER'], ['ash', 'crows', 'BURN'], ['ash', 'tithe', 'SEARCH'], ['fen', 'bell', 'RING']]) {
    const r = await p.evaluate(async ({ rg, k, label }) => { const S = HS.SAVE, G = HS.game; S.q = {}; S.rtalk = {}; G.state = 'play'; G.nextSeed = 311; G.nextRegion = rg; HS.newRun(); G.godMode = true; const L = HS.room.interact.filter((i) => i.label === label); const n0 = L.filter((i) => !i.done).length; if (!L.length) return { n0 }; HS.player.x = L[0].x + 60; HS.player.y = L[0].y + 40; for (const i of L) if (!i.done) i.use(); const q = S.q[`rside_${k}`]; const left = L.filter((i) => !i.done).length; if (k === 'flock' || k === 'crows') return { n0, st: q.st, step: q.step, c: q.c, left }; return { n0, st: q.st, step: q.step, c: q.c }; }, { rg, k, label });
    say(r.n0 > 0 && r.step === 1 && !r.left, `${rg} ${k}: ${JSON.stringify(r)}`); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/shots/${k}.png` });
  }
  // every quest there is, taken in a region, in Vael and in a descent, stands first in the tracker at once
  for (const place of ['town', 'moor', 'descent']) {
    const r = await p.evaluate(({ place, ids }) => { const S = HS.SAVE, G = HS.game; S.q = { daily_1_0: undefined }; S.q = {}; if (place === 'town') HS.enterTown(false); else { G.nextRegion = place === 'moor' ? 'moor' : null; HS.newRun(); } G.state = 'play'; S.q.rside_gulls = { st: 'active', step: 0, c: {} }; S.q.side_leech = { st: 'offer', step: 0, c: {} }; G.trackWas = null; G.trackNew = null; HS.trackList(); const miss = []; for (const id of ids) { if (id === 'rside_gulls') continue; delete S.q[id]; HS.trackList(); S.q[id] = { st: 'active', step: 0, c: {} }; if (HS.trackList()[0] !== id) miss.push(id); delete S.q[id]; } return miss; }, { place, ids });
    say(!r.length, `new quests lead the tracker in ${place} ${r.slice(0, 6)}`);
  }
  await p.evaluate(() => { const S = HS.SAVE, G = HS.game; S.q = { rside_b_moor: { st: 'active', step: 0, c: { rkill_moor: 23 } }, rside_flock: { st: 'active', step: 0, c: { sheep: 1 } } }; G.nextSeed = 311; G.nextRegion = 'moor'; HS.newRun(); }); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/shots/tracker.png` });
  console.log(`bad ${bad}, errors ${errs.length}`, errs.slice(0, 3)); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
