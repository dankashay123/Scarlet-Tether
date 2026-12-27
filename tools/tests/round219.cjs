// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round219.cjs <outDir> [WxH] [regions]
// Round 219: walks up to every landmark of a region in play, as a player does, and photographs the moment its name shows. The
// name's plate must lie clear of the Saint, of the health and the minimap, and no text may overlap. Then what errands pay.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number), IDS = (process.argv[4] || 'moor,fen,ash,salt,isle,port').split(',');
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], bad = [];
  for (const id of IDS) {
    const p = await (await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction('window.HS && HS.room && HS.player', null, { timeout: 60000 });
    await p.evaluate(`HS.SAVE.story = 10; HS.SAVE.homecoming = HS.SAVE.ending = 1; HS.SAVE.cleared = 9; HS.SAVE.descents = 9; HS.DEV.god = true; HS.SAVE.god = 1; tell = () => {}; worldRise = () => {}; Object.assign(HS.game, { nextRegion: '${id}', nextStory: null, nextSeed: ${+(process.env.SEED || 4000)}, nextStratum: 1, nextDiff: 3, nextHard: false }); HS.newRun(); HS.game.state = 'play'; room.stormSeen = true; for (const e of enemies) e.dead = true;`);
    await p.waitForTimeout(4200); const kinds = await p.evaluate('room.marks.map((m) => m.kind)');
    for (const k of kinds) {
      await p.evaluate(`(() => { const m = room.marks.find((q) => q.kind === '${k}'), r = [[0, 70], [40, 80], [-40, 80], [80, 60], [-80, 60], [0, 100]].map(([a, c]) => [m.x + a, m.y + c]).find(([x, y]) => !room.isSolid(x >> 4, y >> 4)) || [m.x, m.y]; for (const e of enemies) e.dead = true; for (const q of room.marks) if (q !== m && !q.found && Math.hypot(q.x - r[0], q.y - r[1]) < 240) q.found = true; game.banner = null; game.toast = null; m.found = false; player.x = r[0]; player.y = r[1]; })()`);
      await p.waitForTimeout(900);
      const o = await p.evaluate(`(() => { const B = game.banner, q = B && B.box, w = player.x - cam.x, h = player.y - cam.y, M = HUD.minimap; return { text: B && B.text, state: game.state, prob: HS.textProblems(), saint: q && w + 14 > q.x && w - 14 < q.x + q.w && h > q.y && h - 54 < q.y + q.h, map: q && M && q.x + q.w > M.x - 2, left: q && q.x < HUD_X() + hudW(), box: q && [q.x, q.y, q.w, q.h] }; })()`);
      await p.screenshot({ path: `${S}/shots/name-${id}-${k}.png` });
      if (!o.text || !o.box || o.saint || o.map || o.left || (o.prob && o.prob.length)) bad.push([id, k, JSON.stringify(o)]);
    }
    if (id === IDS[0]) { const pay = await p.evaluate(`[0, 5, 11, 29].map((c) => { SAVE.cleared = c; return c + 1 + ': ' + ['flock', 'bell', 'eels', 'crows', 'tithe', 'gulls', 'lamps', 'tenth', 'h_moor'].map((k) => k + ' ' + rsideGold(RSIDE[k])).join(', '); })`); console.log(pay.join('\n')); }
    errs.push(...await p.evaluate('(HS.ERRS || []).map(String)')); await p.close();
  }
  console.log('bad', bad.length); bad.forEach((q) => console.log(...q)); console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
