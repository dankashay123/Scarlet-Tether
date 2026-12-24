// Round 210: how foes and the Saint get round what stands in a room, worked out without drawing.
// node tools/tests/nav.cjs [seeds] [strata]   PORT=8124 measures another build on the same maps
// foes: groups set behind furniture, no attacks (one that keeps its distance counts once it sees the Saint); `slow` = time taken against the shortest way at full speed, `late` = share
// still not there after four times that. Saint: a held stick from beside each prop; `move` = share of the free distance made.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const seeds = Number(process.argv[2]) || 6, strata = (process.argv[3] || '1,2,3').split(',').map(Number);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.game && HS.player, null, { timeout: 40000 });
  await p.evaluate(() => { HS.tut.on = false; HS.SAVE.story = 10; HS.SAVE.cleared = 6; HS.DEV.god = true; });
  const F = {}, S = { move: 0, n: 0, stuck: 0 };
  for (const st of strata) for (let s = 1; s <= seeds; s++) {
    await p.evaluate(([st, s]) => { HS.game.dialog = null; HS.game.run && (HS.game.run.was = 1); Object.assign(HS.game, { nextDiff: 4, nextStratum: st, nextOmens: [], nextVigil: 0, nextCell: null, nextSeed: s * 31, nextRare: s % 3 === 0 ? { 1: 'chapel', 2: 'library', 3: 'furnace' }[st] : null, nextMap: s % 2 ? 'rooms' : 'open', state: 'loading', loadT: 0 }); }, [st, s]);
    await p.waitForFunction(() => HS.game.scene === 'wound' && HS.game.state === 'play' && HS.game.run && !HS.game.run.was, null, { timeout: 25000 });
    const r = await p.evaluate(`(() => {
      game.state = 'pause'; let sd = 5; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, out = { F: {}, S: { move: 0, n: 0, stuck: 0 } };
      const free = (x, y) => !boxSolid(x, y, 7), W1 = room.w, dist = (sx, sy) => { const D = new Int32Array(W1 * room.h).fill(-1), q = [[sx, sy]]; D[sy * W1 + sx] = 0; for (let i = 0; i < q.length; i++) { const [x, y] = q[i], n = D[y * W1 + x] + 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (room.isSolid(X, Y) || D[Y * W1 + X] >= 0) continue; D[Y * W1 + X] = n; q.push([X, Y]); } } return D; };
      const props = room.props.filter((q) => q.solid !== false && q.tiles && q.tiles.length > 1); if (!props.length) return out; const dt = 1 / 60;
      const go = game.state; 
      for (let k = 0; k < 5; k++) {
        const q = props[Math.floor(R() * props.length)]; let A = null; for (let t = 0; t < 60 && !A; t++) { const a = R() * 6.28, d = 60 + R() * 60, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d, X = q.x - Math.cos(a) * d, Y = q.y - Math.sin(a) * d; if (free(x, y) && free(X, Y) && !autoSees(x, y, X, Y)) A = [x, y, X, Y]; } if (!A) continue;
        player.x = A[0]; player.y = A[1]; player.dashT = 0; player.pull = null; player.kx = player.ky = 0; const D = dist(Math.floor(A[0] / TILE), Math.floor(A[1] / TILE)), L0 = D[Math.floor(A[3] / TILE) * W1 + Math.floor(A[2] / TILE)]; if (L0 < 0 || L0 > 34) continue;
        const L = ['crawler', 'risen', 'gravewarden', 'bishop', 'colossus', 'golem'].map((id) => { const e = spawnMonster(id, A[2] + R() * 6 - 3, A[3] + R() * 6 - 3); Object.assign(e, { state: 'move', t: 1, spawnDelay: 0, still: false, frozen: false, affixes: [] }); e.cds = e.cds.map(() => 1e9); return e; }); enemies = L; const T0 = L.map(() => 0);
        const lim = L.map((e) => L0 * TILE / (e.def.speed * e.speedK));
        for (let f = 0; f < 60 * 40; f++) { game.time += dt; awake = L.filter((e, i) => !T0[i]); for (let i = 0; i < L.length; i++) { const e = L[i]; if (T0[i]) continue; if (f * dt > lim[i] * 4) { T0[i] = -1; continue; } e.hp = e.maxHp; updateEnemy(e, dt); const near = Math.hypot(e.x - player.x, e.y - player.y); if (near < 34 + e.r || (e.def.keep && near < e.def.keep + 30 && autoSees(e.x, e.y, player.x, player.y))) T0[i] = f * dt; } if (T0.every((t) => t)) break; }
        L.forEach((e, i) => { const o = out.F[e.type] || (out.F[e.type] = { n: 0, k: 0, late: 0 }); o.n++; if (T0[i] < 0) o.late++; o.k += T0[i] < 0 ? 4 : T0[i] / lim[i]; }); enemies = []; awake = [];
      }
      // The Saint: from open ground, a stick held one way for 0.8 s, wherever a prop (not a wall of the room) is in the way.
      for (let k = 0; k < 260; k++) { const q = props[Math.floor(R() * props.length)], a = R() * 6.28, d = 26 + R() * 30, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (!free(x, y)) continue; const h = Math.floor(R() * 16) * Math.PI / 8, mx = Math.cos(h), my = Math.sin(h);
        const V = T.moveSpeed * (1 + G.speed / 100) * 0.8; if (!free(x + mx * V, y + my * V) || autoSees(x, y, x + mx * V, y + my * V)) continue; // free at the end, something in between
        Object.assign(player, { x, y, dashT: 0, pull: null, lungeT: 0, slowT: 0, rootT: 0 }); for (let f = 0; f < 48; f++) { input.mx = mx; input.my = my; input.dash = false; game.time += dt; updatePlayer(dt); } const m = Math.max(0, ((player.x - x) * mx + (player.y - y) * my) / V); out.S.n++; out.S.move += m; if (m < 0.25) out.S.stuck++; }
      input.mx = input.my = 0; game.state = go; return out; })()`);
    for (const [id, o] of Object.entries(r.F)) { const a = F[id] || (F[id] = { n: 0, k: 0, late: 0 }); for (const q in o) a[q] += o[q]; } for (const q in S) S[q] += r.S[q];
  }
  let n = 0, k = 0, l = 0; for (const [id, o] of Object.entries(F)) { n += o.n; k += o.k; l += o.late; console.log(id.padEnd(12), 'n', o.n, 'slow', (o.k / o.n).toFixed(2), 'late', (o.late / o.n * 100).toFixed(0) + '%'); }
  console.log('all foes     slow', (k / n).toFixed(2), 'late', (l / n * 100).toFixed(0) + '%'); console.log('Saint        n', S.n, 'move', (S.move / S.n).toFixed(2), 'stuck', (S.stuck / S.n * 100).toFixed(0) + '%');
  const logged = await p.evaluate(() => (HS.ERRS || []).map((e) => e.msg)); console.log('errors', errs.length + logged.length, errs.concat(logged).slice(0, 3)); await b.close();
})();
