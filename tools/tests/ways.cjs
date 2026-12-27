// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// SEASON=0..3 holds one season of the year (snow, flood, candles, ash).
// Usage: node tools/tests/ways.cjs [maps] [kinds]   kinds: regions,rooms,open,story,under,town (default all); one region by its id: moor,fen,ash,salt,isle,acre
// Round 206: nothing that stands on a map may close a way. Ground a Saint could walk over with two tiles of room before
// anything was placed must still be reached that way from the start, however the map is dressed. Lists every pocket cut off
// (12 places or more), what closes it, and the ways left narrower than two tiles. Keep it at 0.
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const SEASON = process.env.SEASON ?? null, N = +(process.argv[2] || 12), KINDS = (process.argv[3] || 'regions,rooms,open,story,under,town').split(',');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?run`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(800);
  if (process.env.ODD) await p.evaluate('HS.game.forceOdd = true'); // round 213: a strange place in every region
  let total = 0, maps = 0;
  for (const kind of KINDS) {
    const res = await p.evaluate(({ N, kind, SEASON }) => {
      const out = []; let maps = 0; const S = HS.SAVE, g = HS.game; S.story = 10; S.homecoming = 1; S.ending = 1; S.cleared = 29; if (HS.setSeason) HS.setSeason(SEASON);
      const check = (tag) => { maps++; const R = HS.room, T = 16, w = R.w, h = R.h, base = R.baseSolid, sol = (x, y) => R.isSolid(x, y);
        const gates = new Set((R.rooms || []).flatMap((r) => (r.gates || []).flatMap((q) => q.tiles.map(([x, y]) => y * w + x))));
        const f0 = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (!(base ? base[y * w + x] : sol(x, y)) || gates.has(y * w + x)), f1 = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (!sol(x, y) || gates.has(y * w + x));
        const sq = (f) => (x, y) => f(x, y) && f(x + 1, y) && f(x, y + 1) && f(x + 1, y + 1), a0 = sq(f0), a1 = sq(f1);
        const flood = (ok, s) => { const seen = new Uint8Array(w * h), q = [s]; seen[s[1] * w + s[0]] = 1; for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || seen[k] || !ok(X, Y)) continue; seen[k] = 1; q.push([X, Y]); } return [seen, q.length]; };
        const px = Math.floor(HS.player.x / T), py = Math.floor(HS.player.y / T); let s = null; for (let r = 0; r < 9 && !s; r++) for (let dy = -r; dy <= r && !s; dy++) for (let dx = -r; dx <= r; dx++) if (a1(px + dx, py + dy)) { s = [px + dx, py + dy]; break; }
        if (!s) { out.push(`${tag}: no ground at the start`); return; }
        const [s0] = flood(a0, s), [s1] = flood(a1, s), done = new Uint8Array(w * h);
        for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const k = y * w + x; if (done[k] || s1[k] || !s0[k] || !a1(x, y)) continue; const [sp, n] = flood(a1, [x, y]); for (let i = 0; i < sp.length; i++) if (sp[i]) done[i] = 1; if (n < 12) continue;
          const near = {}; for (const q of R.props) { if (q.gone) continue; const tx = Math.floor(q.x / T), ty = Math.floor(q.y / T); let hit = false; for (let dy = -3; dy <= 2 && !hit; dy++) for (let dx = -3; dx <= 3; dx++) { const i = (ty + dy) * w + tx + dx; if (sp[i]) { hit = true; break; } } if (hit) near[q.anim || q.kind] = (near[q.anim || q.kind] || 0) + 1; }
          out.push(`${tag}: ${n} places cut off at ${x},${y} by ${JSON.stringify(near)}`); } };
      const build = (o) => { g.nextStory = null; g.nextHard = false; g.nextRegion = null; g.nextMap = null; g.nextStratum = 1; g.nextDiff = 11; Object.assign(g, o); HS.newRun(); };
      const RG = kind === 'regions' ? ['moor', 'fen', 'ash', 'salt', 'isle', 'port', 'acre'] : ['moor', 'fen', 'ash', 'salt', 'isle', 'port', 'acre'].includes(kind) ? [kind] : []; for (const id of RG) for (let i = 0; i < N; i++) { build({ nextRegion: id, nextSeed: 100 + i * 37 }); check(`${id} seed ${100 + i * 37}`); }
      if (kind === 'rooms' || kind === 'open') for (let st = 1; st <= 5; st++) for (let i = 0; i < N; i++) { build({ nextMap: kind, nextStratum: st, nextDiff: 4 + (i % 5) * 5, nextSeed: 500 + i * 37 + st }); check(`${kind} ${st} seed ${500 + i * 37 + st}`); }
      if (kind === 'story') for (let c = 0; c < 10; c++) { try { build({ nextStory: c, nextDiff: 0 }); if (HS.room.baseSolid) check(`story ${c + 1}`); } catch (e) { out.push(`story ${c + 1}: ${e.message}`); } }
      if (kind === 'under' && HS.goUnder) for (let i = 0; i < Math.min(N, 8); i++) { g.nextSeed = 900 + i * 37; HS.goUnder(); g.dialog = null; g.ask = null; HS.newRun(); g.state = "play"; if (HS.room.baseSolid) check(`under ${900 + i * 37}`); }
      if (kind === 'town') { HS.enterTown(false); check('town'); }
      return { out, maps };
    }, { N, kind, SEASON });
    total += res.out.length; maps += res.maps; console.log(kind, 'maps', res.maps, 'closed', res.out.length); for (const l of res.out.slice(0, 14)) console.log('  ', l);
  }
  console.log(`ways: ${maps} maps, closed ${total}`); console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
