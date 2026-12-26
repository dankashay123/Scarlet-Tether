// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123). PORT picks another port.
// SEASON=0..3 holds one season of the year (snow, flood, candles, ash).
// Usage: node tools/tests/marks.cjs [maps] [regions]   regions: moor,fen,ash,salt,isle,port (default all)
// Round 206: every landmark, LOOK spot, cache, person, sheep and door of a region can be reached on foot from the camp, and
// every landmark is found by walking there. A person and most buttons need two tiles of room; lists what cannot be reached. Keep it at 0.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const SEASON = process.env.SEASON ?? null, N = +(process.argv[2] || 12), IDS = (process.argv[3] || 'moor,fen,ash,salt,isle,port').split(',');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'] })).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(800); let bad = 0;
  if (process.env.ODD) await p.evaluate('HS.game.forceOdd = true'); // round 213: a strange place in every region
  for (const id of IDS) { let maps = 0; const out = [];
    for (let i = 0; i < N; i += 3) { const res = await p.evaluate(({ id, i, N, SEASON }) => { const out = []; const S = HS.SAVE, g = HS.game; S.story = 10; S.homecoming = 1; S.ending = 1; S.cleared = 29; if (HS.setSeason) HS.setSeason(SEASON); let n = 0;
      for (let k = i; k < Math.min(N, i + 3); k++) { n++; const seed = 3000 + k * 41; Object.assign(g, { nextStory: null, nextHard: false, nextMap: null, nextStratum: 1, nextDiff: 11, nextRegion: id, nextSeed: seed }); HS.newRun();
        const R = HS.room, T = 16, w = R.w, h = R.h, ok = (x, y) => x >= 0 && y >= 0 && x < w - 1 && y < h - 1 && !R.isSolid(x, y) && !R.isSolid(x + 1, y) && !R.isSolid(x, y + 1) && !R.isSolid(x + 1, y + 1);
        let s = null; const px = Math.floor(HS.player.x / T), py = Math.floor(HS.player.y / T); for (let r = 0; r < 9 && !s; r++) for (let dy = -r; dy <= r && !s; dy++) for (let dx = -r; dx <= r; dx++) if (ok(px + dx, py + dy)) { s = [px + dx, py + dy]; break; }
        const seen = new Uint8Array(w * h), q = [s]; seen[s[1] * w + s[0]] = 1; for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (seen[Y * w + X] || !ok(X, Y)) continue; seen[Y * w + X] = 1; q.push([X, Y]); }
        const gap = (x, y) => { let d = 1e9; for (const [a, c] of q) d = Math.min(d, Math.hypot((a + 1) * T - x, (c + 1) * T - y)); return Math.round(d); };
        const want = Object.keys(HS.REGIONS[id].marks).length; if (R.marks.length !== want) out.push(`${id} ${seed}: ${R.marks.length} of ${want} landmarks (${R.marks.map((m) => m.kind)})`);
        for (const m of R.marks) { const d = gap(m.x, m.y); if (d > 110) out.push(`${id} ${seed}: ${m.kind} ${d} px from any way`); }
        for (const it of R.interact) { const d = gap(it.x, it.y); if (d > (it.r || 30) - 2) out.push(`${id} ${seed}: ${it.label} button ${d} px off, reach ${it.r || 30}`); }
        for (const c of R.npcs) { const d = gap(c.x, c.y); if (d > 34) out.push(`${id} ${seed}: ${c.talk || c.npc} ${d} px off`); } }
      return { out, n }; }, { id, i, N, SEASON }); out.push(...res.out); maps += res.n; }
    bad += out.length; console.log(id, 'maps', maps, 'out of reach', out.length); for (const l of out.slice(0, 12)) console.log('  ', l); }
  console.log(`marks: ${bad}, errors ${errs.length}`, errs.slice(0, 3)); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
