// Playwright check. Serve the repo on :8123 first (PORT= for another).
// Usage: node tools/tests/round244.cjs <outDir> [parts]
// Round 244. parts sheets (a descent lets go of the sheets it cannot use: which ones a place still asks for while it is built or walked; anything listed for a place is
// a hole in the picture for a moment and belongs in no list of spare sheets; then menus and a second Warden send for theirs), over real loading screens. PART=0/2 takes a slice.
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })(), fs = require('fs');
const S = process.argv[2], PARTS = (process.argv[3] || 'sheets').split(','), PORT = process.env.PORT || 8123, [P0, P1] = (process.env.PART || '0/1').split('/').map(Number); fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  if (PARTS.includes('sheets')) {
    const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { if (!localStorage.getItem('hollow-saint')) localStorage.setItem('hollow-saint', JSON.stringify({ story: 10, homecoming: 1, ending: 1, orchard: 1, cleared: 20, lvl: 60, hero: 'saint', introSeen: true, tutorialDone: true, metOdile: true, stations: 1, storyPro: true, walkDone: true, walkStart: true })); });
    await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction('window.HS && HS.game.real > 1', null, { timeout: 60000 }); await p.evaluate('toTown(); 0'); await p.waitForFunction('game.scene === "town" && tierIn("next") === 1', null, { timeout: 60000 });
    await p.evaluate(() => { window.ASKED = []; const a0 = askFor; window.WATCH_ON = false; const add0 = MISS.add.bind(MISS); MISS.add = (n) => { if (window.WATCH_ON) ASKED.push(n); return add0(n); }; });
    const PLACES = []; for (let s = 1; s <= 5; s++) for (const m of ['open', 'rooms']) PLACES.push([`stratum ${s} ${m}`, `nextStratum: ${s}, nextMap: '${m}'`]); for (const r of ['moor', 'fen', 'ash', 'salt', 'isle', 'port']) PLACES.push([r, `nextStratum: 1, nextRegion: '${r}'`]); for (const k of [0, 2, 3, 4, 8, 9]) PLACES.push([`chapter ${k + 1}`, `nextStratum: STORY[${k}].stratum, nextMap: STORY[${k}].map, nextStory: ${k}, nextSeed: STORY[${k}].seed`]);
    PLACES.push(['the sixth grave', 'nextUnder: true, nextMap: "rooms"'], ['an empty house', 'nextOmens: ["empty"]'], ['with a seam', 'nextSeam: "open"'], ['a prisoner', 'nextCaptive: "odo"'], ['a rival', 'nextRival: "bera"']);
    for (const [name, js] of PLACES.filter((q, i) => i % P1 === P0)) {
      await p.evaluate(`ASKED = []; tut.on = false; game.dialog = null; Object.assign(game, { nextRegion: null, nextDiff: 11, nextStratum: 1, nextOmens: [], nextStory: null, nextMap: null, nextSeed: 5, ${js}, state: 'loading', loadT: 0, loadOdds: ODDS[0] }); 0`); await p.waitForTimeout(300); await p.waitForFunction('game.state !== "loading" || game.loadT > 1.7 && nextIn() === 1', null, { timeout: 60000 }); await p.evaluate('ASKED = []; WATCH_ON = true; 0'); await p.waitForFunction('game.scene === "wound" && game.state !== "loading"', null, { timeout: 60000 });
      for (let k = 0; k < 6; k++) { await p.evaluate(`DEV.god = true; game.dialog = null; if (game.run) game.run.pending = 0; if (!['play'].includes(game.state)) { game.stig = null; game.state = 'play'; } { const L = room.props, q = L[Math.floor(L.length * ${k} / 6)]; if (q) { player.x = q.x + 18; player.y = q.y + 20; unstick(player, 5); } } 0`); await p.waitForTimeout(450); }
      if (name === 'stratum 1 open' || name === 'moor') { await p.waitForTimeout(2500); await p.evaluate(`spawnWarden(game.run.region ? 'charnelKing' : WARDEN_NEXT(), {}); 0`.replace('WARDEN_NEXT()', "(room.arena && room.arena.id === 'cardinal' ? 'bellwright' : 'cardinal')")); await p.waitForTimeout(2600); await p.screenshot({ path: `${S}/shots/sheets-${name.replace(/ /g, '-')}-second-warden.png` }); }
      console.log(name.padEnd(18), await p.evaluate(`WATCH_ON = false; JSON.stringify({ asked: [...new Set(ASKED)], here: Object.keys(VER).filter((n) => got(n) && !LATER.test(n)).length, big: got('mon_warden'), errs: ERRS.length ? ERRS.slice(-1)[0].msg : 0 })`));
    }
    await p.evaluate('ERRS.length = 0; game.dialog = null; enterTown(false); 0'); await p.waitForTimeout(800); await p.evaluate("openTravel('moor'); 0"); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/shots/sheets-travel.png` }); await p.evaluate("game.state = 'play'; openDescent(); 0"); await p.waitForTimeout(900); await p.screenshot({ path: `${S}/shots/sheets-descent.png` }); await p.close();
  }
  console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
