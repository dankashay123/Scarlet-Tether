// Round 211: node tools/tests/round211.cjs <outDir> [WxH] [parts] [ids]
// parts: shapes (every shape and way, the 54 parts, what each piece fits), moved (a save from build 210 keeps its glass), pics (each broken
// picture laid, its page, its power in a fight; ids are pictures).
const { chromium } = require('playwright'), fs = require('fs');
const out = process.argv[2] || '.', [w, h] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'shapes,moved,pics').split(','), ids = (process.argv[5] || '').split(',').filter(Boolean);
(async () => {
  fs.mkdirSync(`${out}/shots`, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const shot = (n) => p.screenshot({ path: `${out}/shots/r211-${n}-${w}.png` }), bad = (m) => { console.log('BAD', m); process.exitCode = 1; };
  const logged = async () => { const L = await p.evaluate(() => (window.HS && HS.ERRS ? HS.ERRS.map((e) => `${e.msg} ${String(e.stack || '').slice(0, 260)}`) : [])).catch(() => []); if (L.length) bad(`LOGGED ${L.length} ${L[0]}`); };
  const open = async (q) => { await logged(); await p.goto(`http://localhost:${process.env.PORT || 8123}/${q}`); await p.waitForFunction(() => window.HS && HS.game && HS.player, null, { timeout: 40000 }); await p.waitForTimeout(400); await p.evaluate((hero) => { HS.tut.on = false; HS.game.dialog = null; HS.game.banner = null; HS.SAVE.hero = hero; HS.applyGear(); }, process.env.HERO || 'saint'); };
  const text = async (n) => { const t = await p.evaluate(() => HS.textProblems()); if (t.length) bad(`TEXT ${n} ${t.length} ${JSON.stringify(t).slice(0, 400)}`); };
  // Lays the four pieces of a picture side by side (`picTestLay` in the page).
  const lay = `(id) => { SAVE.cleared = 25; SAVE.win = { p: [], g: 2, n: 30, seen: 1 }; for (let k = 0; k < 4; k++) { const q = picPiece(id); winPanes().push(q); } winFill(); winSave(); return [!!WIN.pics[id], winLaid().length]; }`;
  if (parts.includes('shapes')) {
    await open('?town'); console.log(await p.evaluate(`(() => { const n = {}; WIN_SHAPE.forEach((s, i) => { (n[s.length] ||= []).push(WIN_TURN[i].length); }); const S = 200, M = winMap(S), px = {}; for (const i of M) px[i] = (px[i] || 0) + 1; const a = WIN_PART.map((_, i) => px[i] || 0); SAVE.cleared = 25; SAVE.win = { p: [], g: 2 };
      const none = WIN_SHAPE.map((s, i) => i).filter((i) => !WIN_MOVES.some(([x, y]) => WIN_TURN[i].some((_, o) => winFit({ f: i, o }, x, y, o)))); if (WIN_PART.length !== 54) throw new Error('parts ' + WIN_PART.length); if (none.length) throw new Error('fits nowhere ' + none); if (WIN_PART.some((P, i) => P.nb.some((j) => j >= 0 && !WIN_PART[j].nb.includes(i)))) throw new Error('neighbours');
      return JSON.stringify({ parts: WIN_PART.length, petals: WIN_OPEN.map((_, k) => WIN_PART.filter((P) => P.petal === k).length), rings: [1, 2, 3].map((r) => WIN_PART.filter((P) => P.ring === r).length), shapes: Object.entries(n).map(([k, v]) => k + ': ' + v.join(' ')), pixels: [Math.min(...a), Math.max(...a)] }); })()`));
  }
  if (parts.includes('moved')) {
    await open('?town'); console.log(await p.evaluate(`(() => { SAVE.cleared = 25; const P = []; for (let k = 0; k < 30; k++) P.push({ u: 'old' + k, c: k % 4, r: k % 4, s: WIN_STAT[(k % 4) * 6][0], q: 50, f: k % 15, o: 1, l: k % 4 === 2 ? 'under' : k % 4 === 3 ? 'sun' : undefined, ...(k < 12 ? { x: k % 5, y: 3 } : {}) }); SAVE.win = { p: P, seen: 9 }; applyGear(); const out = [winPanes().length, winLaid().length, SAVE.win.g, WIN.petals]; applyGear(); if (winPanes().length !== 30 || winLaid().length < 10) throw new Error('lost glass ' + out); return JSON.stringify(out); })()`));
  }
  if (parts.includes('pics')) {
    const all = ['bell', 'candles', 'grave', 'eclipse', 'sower', 'thread'], use = ids.length ? ids : all;
    await open('?town'); for (const id of use) { let r; for (let k = 0; k < 6; k++) { r = await p.evaluate(`(${lay})('${id}')`); if (r[0]) break; } if (!r[0]) bad(`${id} never whole`); await p.evaluate(() => { HS.openWindow(); HS.game.toast = null; }); await p.waitForTimeout(250); await text(id); await shot(`pic-${id}`); await p.evaluate(`game.winP.pics = true; delete game.winP.ps;`); await p.waitForTimeout(120); await text(`${id} page`); if (id === use[0]) await shot('pic-page'); await p.evaluate(`game.winP.pics = false; game.winP.u = winLaid()[0].u; game.winP.all = false;`); await p.waitForTimeout(120); await text(`${id} card`); if (id === use[0]) await shot('pic-card'); }
    for (const id of use) {
      await open('?run'); for (let k = 0; k < 6; k++) if ((await p.evaluate(`(${lay})('${id}')`))[0]) break;
      const r = await p.evaluate(`(() => { const P = player; DEV.god = false; enemies.length = 0; P.maxHp = P.hp = 1e5; for (let k = 0; k < 9; k++) { const a = k * 0.7, e = spawnMonster(Object.keys(MON)[k % 3], P.x + Math.cos(a) * 46, P.y + Math.sin(a) * 34, { room: 0, tier: k === 8 ? 'rare' : undefined }); e.spawnDelay = 0; e.state = 'move'; e.hp = e.maxHp = 8e4; e.dmgK = 0.01; } P.sunT = 0.3; P.tieT = 0.3; P.bellT = 0.5; return enemies.length; })()`);
      if (id === 'grave') { await p.waitForTimeout(300); await p.evaluate(`(() => { const e = enemies.find((o) => o.tier === 'rare'); hurtEnemy(e, 1e9, false, 1, 0, 0); })()`); } if (id === 'sower') await p.evaluate(`(() => { player.sowN = 9; const e = enemies[3]; e.x = player.x + 60; e.y = player.y + 10; hurtEnemy(e, 1e9, false, 1, 0, 0); })()`);
      for (let k = 0; k < 4; k++) { await p.waitForTimeout(420); if (k) await shot(`fight-${id}${k}`); }
      console.log(id, r, await p.evaluate(`JSON.stringify({ cnd: player.cnd, relics: relics.map((q) => q.kind), slow: enemies.filter((e) => (e.boltSlowT || 0) > game.time).length, still: enemies.filter((e) => e.bound > 0).length, k: Math.round(picFoeK(enemies[0]) * 100) / 100 })`));
      if (id === 'thread') console.log('tie', await p.evaluate(`(() => { const r = relics.find((q) => q.kind === 'tie'); if (!r) return 'none'; const h = r.L.map((e) => e.hp); hurtEnemy(r.L[0], 1000, false, 0, 0, 0, { share: true }); return JSON.stringify(r.L.map((e, i) => h[i] - e.hp)); })()`)); if (id === 'sower') console.log('reap', await p.evaluate(`(() => { const r = relics.find((q) => q.kind === 'wheat'); if (!r) return 'none'; player.hp = 5e4; player.x = r.x; player.y = r.y; r.t = 1; picTick(0.01); return player.hp; })()`));
    }
  }
  await logged(); console.log('errors', errs.length, errs.slice(0, 3)); if (errs.length) process.exitCode = 1; await b.close();
})();
