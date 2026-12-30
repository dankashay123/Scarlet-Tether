// Round 261. Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/inwall.cjs [maps] [places]   places: s1r s1o ... s5o, moor fen ash salt isle port (default all)
//   Foes that stand inside a wall, a rock or a building, or where no way leads from the Saint, as a map begins. Keep `bad` at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })(); const N = +(process.argv[2] || 6), PL = (process.argv[3] || 's1r,s1o,s2r,s2o,s3r,s3o,s4r,s4o,s5r,s5o,moor,fen,ash,salt,isle,port').split(',');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; let bad = 0; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room && game.state === 'play', null, { timeout: 60000 });
  for (const pl of PL) { const r = await p.evaluate(`((pl, N) => { persist = () => {}; const out = []; let foes = 0; SAVE.story = 10; SAVE.cleared = 20; SAVE.strat = { c: {}, o: { 2: 1, 3: 1, 4: 1, 5: 1 } }; const M = /^s(\\d)([ro])$/.exec(pl);
    for (let k = 0; k < N; k++) { Object.assign(game, { nextStory: null, nextDiff: 11, nextSeed: 7000 + k * 41, nextRegion: M ? null : pl, nextStratum: M ? +M[1] : 1, nextMap: M ? (M[2] === 'r' ? 'rooms' : 'open') : null }); newRun();
      const w = room.w, h = room.h, F = new Uint8Array(w * h), st = [Math.floor(player.y / TILE) * w + Math.floor(player.x / TILE)]; F[st[0]] = 1; while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !F[j] && !room.isSolid(X, Y)) { F[j] = 1; st.push(j); } } }
      for (const e of enemies) { foes++; const j = Math.floor((e.y - 2) / TILE) * w + Math.floor(e.x / TILE); if (!F[j] && !(e.arr && e.arr.kind === 'place')) out.push([k, e.type, e.tier, Math.round(e.x), Math.round(e.y), room.isSolid(Math.floor(e.x / TILE), Math.floor((e.y - 2) / TILE)) ? 'in something' : 'cut off', e.arr ? e.arr.kind : '', (room.props.map((q) => [Math.hypot(q.x - e.x, q.y - e.y), q.anim || q.kind]).sort((a, b) => a[0] - b[0])[0] || [0, ''])[1]].join(' ')); } }
    return { foes, out }; })('${pl}', ${N})`); bad += r.out.length; console.log(pl, 'foes', r.foes, 'bad', r.out.length, r.out.slice(0, 6).join(' | ')); }
  console.log('bad', bad, 'errors', errs.length, errs.slice(0, 2)); await b.close();
})();
