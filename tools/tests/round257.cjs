// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123; PORT= another build).
// Usage: node tools/tests/round257.cjs [maps a stratum and kind] [strata]
// Round 257, the dungeons' rooms by the numbers, nothing drawn: `before` tall things in front of or on a chest, shrine, person or anything else that can be used,
// (Round 258: stratum 6 is the ground under the sixth grave.)
// `twins` two of one piece on one spot, `bare` paved clearings of open maps with nothing on them. All must be 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const N = +(process.argv[2] || 10), KS = (process.argv[3] || '1,2,3,4,5,6').split(',').map(Number);
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0;
  await Promise.all(KS.map(async (K) => {
    const p = await b.newPage(); p.on('pageerror', (e) => errs.push(String(e).slice(0, 200))); await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction('!!(window.HS && HS.room && HS.room.props)', null, { timeout: 60000 });
    const T = { maps: 0, before: [], twins: [], bare: [] };
    for (let i = 0; i < N; i++) for (const kind of K === 6 ? ['rooms'] : ['rooms', 'open']) { // one map a call, so that the page breathes
      const r = await p.evaluate(`(() => { tut.on = false; persist = () => {}; SAVE.story = 10; SAVE.cleared = 29; SAVE.strat = { c: {}, o: { 2: 1, 3: 1, 4: 1, 5: 1 } }; const seed = 5000 + ${i} * 17 + ${K}, R = { before: [], twins: [], bare: [] }; Object.assign(game, { nextMap: '${kind}', nextStory: null, nextSeed: seed, nextStratum: ${K === 6 ? 1 : K}, nextDiff: 11, nextUnder: ${K === 6} }); newRun(); const at = '${K}/${kind}/' + seed;
        const V = room.props.filter((q) => !q.gone && !q.over).map((q) => { const A = SPR[q.sheet || 'props'] && SPR[q.sheet || 'props'].anims[q.anim || q.kind]; if (!A) return null; const f = A[q.frame || 0] || A[0]; return { q, an: q.anim || q.kind, h: f.ay ?? f.h, w: f.w, x: q.x, y: q.y }; }).filter(Boolean), own = new Set(room.rooms.flatMap((r) => [r.chest, r.shrine]).filter(Boolean));
        for (const I of room.interact.filter((q) => q.label)) for (const v of V) { const d = Math.hypot(v.x - I.x, v.y - I.y); if (own.has(v.q) && d < 24 || d < 18 || v.an === 'kneel' || v.an === 'stock') continue; const dx = Math.abs(v.x - I.x), dy = v.y - I.y; if (v.h > 26 && dy > 3 && dy < 46 && dx < Math.max(14, v.w * 0.42)) R.before.push(at + ' ' + v.an + ' before ' + I.label); }
        for (let a = 0; a < V.length; a++) for (let c = a + 1; c < V.length; c++) { const A = V[a], B = V[c]; if (A.an === B.an && A.h >= 14 && Math.hypot(A.x - B.x, (A.y - B.y) * 1.3) < A.w * 0.6) R.twins.push(at + ' ' + A.an); }
        for (const r of room.rooms) if (r.pave && !r.rare) { const [a, b, c, d] = r.pave, n = V.filter((v) => v.x >= a * 16 - 24 && v.x <= c * 16 + 40 && v.y >= b * 16 - 16 && v.y <= d * 16 + 40).length; if (!n && r.use !== 'cistern') R.bare.push(at + ' ' + r.use); }
        return R; })()`); T.maps++; for (const k in r) T[k].push(...r[k]); }
    for (const k of ['before', 'twins', 'bare']) { bad += T[k].length; if (T[k].length) console.log('stratum', K, k, T[k].length, T[k].slice(0, 5)); } console.log('stratum', K, 'maps', T.maps); await p.close();
  }));
  console.log('bad', bad, 'errors', errs.length, errs.slice(0, 3)); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
