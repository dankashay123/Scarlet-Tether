// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/still.cjs [seeds]
// Round 223: props that play their pictures as an animation though they are only different looks of one thing (a planter with
// leaves, a planter with flowers): they flash. Builds Vael in every season, every region in every season, all strata in both
// map kinds, the halls, the sixth grave and the houses, and lists what plays (MOVES in index.html) and is not one of the
// movements looked at and listed below. A new moving prop needs a name in both; keep `flashing` at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const N = +(process.argv[2] || 3), PORT = process.env.PORT || 8123;
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction("window.HS && HS.room && HS.player", null, { timeout: 60000 }); await p.waitForTimeout(1200);
  // What plays and was looked at: one movement each.
  const KNOWN = ['trove/sh_fervor 8', 'trove/sh_judgement 8', 'trove/sh_haste 8', 'trove/sh_warding 8', 'trove/sh_plenty 8', 'town2/campfire 8', 'town/waystone 4', 'camp/kiln 8', 'port/tar 8', 'city/vigil 2', 'hall/torch 8', 'props/candelabra 6', 'trade/wife 4', 'rare/bell 3', 'props/cairn 2', 'rare/desk 2', 'rare/furnace 9', 'town/lamp 6', 'town2/brazier 8', 'town2/waymark 6', 'town2/stake 8', 'town2/lectern 6', 'town2/ashaltar 8', 'town2/vigilroll 6', 'town/fountain 2', 'graft/table 8', 'props/rm_hearth 8', 'joist/vstair 8', 'orchard/lamp 4'];
  const res = await p.evaluate((src) => window.eval(src), `(() => { const KN = ${JSON.stringify(KNOWN)};
    const plays = {}, moves = {}; let maps = 0, props = 0; const M = typeof MOVES === 'undefined' ? null : MOVES, KNOWN = new Set(KN);
    const look = (where) => { maps++; for (const q of room.props) { props++; const s = q.sheet || 'props', a = q.anim || q.kind, A = SPR[s] && SPR[s].anims[a]; if (!A || A.length < 2 || q.frame !== undefined || q.breakable || HEADS[a] || q.kind === "captive") continue; const k = s + '/' + a + ' ' + A.length, T = M && !M.has(a) ? null : KNOWN.has(k) ? moves : plays; if (!T) continue; (T[k] = T[k] || {})[where] = 1; } };
    const tryIt = (where, f) => { try { f(); look(where); } catch (e) { plays['FAILED ' + where + ' ' + e.message] = {}; } };
    SAVE.story = 10; SAVE.homecoming = SAVE.ending = 1; SAVE.cleared = 29; SAVE.descents = 40;
    for (let s = 0; s < 4; s++) { setSeasonT(s); for (const id of ['moor', 'fen', 'ash', 'salt', 'isle', 'port', 'acre']) for (let i = 0; i < ${N}; i++) tryIt(id + s, () => { game.nextRegion = id; game.nextStory = null; game.nextSeed = 4000 + i * 13; game.nextDiff = 11; if (i % 2) game.forceOdd = true; newRun(); }); game.forceOdd = false; }
    for (let k = 1; k < 6; k++) for (const m of ['open', 'rooms']) for (let i = 0; i < ${N} * 3; i++) tryIt('stratum ' + k + m, () => { game.nextRegion = null; game.nextMap = m; game.nextStratum = k; game.nextSeed = 77 + i * 31; game.nextDiff = 14; if (i % 3 === 1) game.nextTrade = true; if (i % 3 === 2) game.nextRare = true; newRun(); });
    for (const w of [false, true]) for (let i = 0; i < 3; i++) tryIt('grave', () => goUnder(w));
    for (let k = 0; k < 14; k++) gaolAdd({ name: 'X', type: 'golem', affixes: [] });
    for (const h of Object.keys(HALL)) tryIt('hall ' + h, () => openHall(h, { list: SAVE.gaol.l.slice(0, 3) }));
    for (let s = 0; s < 4; s++) { setSeasonT(s); for (const c of [0, 3, 9, 20]) { SAVE.cleared = c; tryIt('vael' + s, () => enterTown(false)); } } SAVE.cleared = 29;
    for (const h of Object.keys(HOMES)) tryIt('home ' + h, () => enterHome(h));
    return { maps, props, plays, moves };
    function setSeasonT(i) { game.forceSeason = i; }
  })()`);
  for (const [t, T] of [['moves', res.moves], ['PLAYS', res.plays]]) for (const k in T) console.log(t, k, Object.keys(T[k]).join(', ').slice(0, 120));
  console.log('maps', res.maps, 'props', res.props, 'flashing', Object.keys(res.plays).length, 'errors', errs.length, errs.slice(0, 3)); await b.close();
})();
