// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123). PORT picks another port.
// Usage: node tools/tests/uses.cjs <outDir> [WxH] [places] [seeds]   places: town,house,moor,fen,ash,salt,isle,port,rooms,open (default all)
// Round 207: walks up to everything with a button (people, doors, chests, shrines, landmarks), checks that the button shows from
// somewhere a Saint can stand, presses it, and asks that something happens: a window, words, a message, a sound of its own or the
// thing changing. Lists buttons that never show and presses that do nothing. Keep it at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), out = process.argv[2] || '/tmp/uses', [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PL = (process.argv[4] || 'town,house,moor,fen,ash,salt,isle,port,rooms,open').split(','), SEEDS = +(process.argv[5] || 2); fs.mkdirSync(`${out}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, isMobile: true })).newPage();
  const errs = []; let bad = 0, n = 0; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(900);
  if (process.env.ODD) await p.evaluate('HS.game.forceOdd = true'); // round 213: a strange place in every region
  await p.evaluate((ENV) => { const S = HS.SAVE; S.story = +(ENV.STORY || 5); S.cleared = +(ENV.CLEARED || 29); S.homecoming = 1; S.ending = ENV.NOEND ? 0 : 1; S.descents = 20; S.deaths = 9; S.eliteKills = 50; S.gold = 90000; S.lvl = 60; S.siteMet = {}; for (const q of HS.SITES) S.siteMet[q.id] = 1; HS.tut.on = false; HS.DEV.god = true; HS.ensureQuests();
    window.calm = () => { const G = HS.game; G.state = 'play'; G.dialog = null; G.toast = null; G.banner = null; G.ask = null; HS.enemies.length = 0; };
    window.sig = () => { const G = HS.game; return JSON.stringify([G.scene, G.state, !!G.dialog, G.toast && G.toast.msg, G.banner && G.banner.text, !!G.ask, G.buff && G.buff.kind, HS.SAVE.gold, HS.room.home && [HS.room.home.touch, HS.room.home.play, HS.room.home.n]]); }; }, { STORY: process.env.STORY, CLEARED: process.env.CLEARED, NOEND: process.env.NOEND });
  const place = async (pl, seed) => {
    await p.evaluate(([pl, seed]) => { calm(); const G = HS.game; if (pl === 'town') HS.enterTown(false); else if (pl === 'house') { HS.enterTown(false); HS.enterHome(Object.keys(HS.HOMES)[seed]); } else { G.nextSeed = 100 + seed * 7; if (pl === 'rooms' || pl === 'open') { G.nextRegion = null; G.nextMap = pl; G.nextStratum = 1 + seed % 4; } else G.nextRegion = pl; HS.newRun(); } calm(); }, [pl, seed]); await p.waitForTimeout(500); await p.evaluate(() => calm());
    const N = await p.evaluate(() => HS.room.interact.length);
    for (let i = 0; i < N; i++) {
      const r = await p.evaluate(async (i) => { calm(); const it = HS.room.interact[i]; if (!it || it.done) return { skip: 1, l: it && it.label }; const at = it.who || it, l = it.label + (it.who ? ` ${it.who.talk || it.who.npc}` : it.site ? ` ${it.site.id}` : it.lore ? ` ${it.lore}` : ''), T = [];
        for (const d of [18, 26, 34, 10, 42]) for (let a = 0; a < 8; a++) { const x = at.x + Math.cos(a * 0.785 + 1.57) * d, y = at.y + Math.sin(a * 0.785 + 1.57) * d; if (![[-6, 0], [6, 0], [0, 4], [0, -4]].some(([u, v]) => HS.room.isSolid(Math.floor((x + u) / 16), Math.floor((y + v) / 16)))) T.push([x, y]); }
        let won = null; for (const [x, y] of T.slice(0, 14)) { HS.player.x = x; HS.player.y = y; await new Promise((q) => setTimeout(q, 70)); if (HS.game.interact === it) { won = 1; break; } won = null; }
        return { l, won, over: HS.game.interact && HS.game.interact.label, spots: T.length, x: Math.round(it.x), y: Math.round(it.y) }; }, i);
      if (r.skip) continue; n++;
      if (!r.won) { bad++; console.log('BAD', pl, seed, 'button never shows:', JSON.stringify(r)); continue; }
      const s0 = await p.evaluate(() => sig()); await p.keyboard.press('KeyE'); await p.waitForTimeout(170); const s1 = await p.evaluate((i) => ({ s: sig(), done: !HS.room.interact[i] || !!HS.room.interact[i].done, scene: HS.game.scene, probs: HS.textProblems() }), i);
      if (s0 === s1.s && !s1.done) { bad++; console.log('BAD', pl, seed, 'nothing happens:', JSON.stringify(r)); await p.screenshot({ path: `${out}/shots/${pl}-${seed}-${i}.png` }); }
      if (s1.probs.length) { bad++; console.log('BAD', pl, seed, r.l, JSON.stringify(s1.probs).slice(0, 200)); await p.screenshot({ path: `${out}/shots/${pl}-${seed}-${i}t.png` }); }
      const st = await p.evaluate(() => [HS.game.scene, HS.game.state]);
      if (/loading|tally/.test(st[1]) || (pl === 'town' && st[0] !== 'town') || (pl !== 'town' && st[0] === 'town')) { await p.evaluate(() => calm()); await p.evaluate(([pl, seed]) => { const G = HS.game; if (pl === 'town') HS.enterTown(false); else if (pl === 'house') { HS.enterTown(false); HS.enterHome(Object.keys(HS.HOMES)[seed]); } else { G.nextSeed = 100 + seed * 7; if (pl === 'rooms' || pl === 'open') { G.nextRegion = null; G.nextMap = pl; G.nextStratum = 1 + seed % 4; } else G.nextRegion = pl; HS.newRun(); } calm(); }, [pl, seed]); await p.waitForTimeout(400); }
    }
  };
  for (const pl of PL) for (let s = 0; s < (pl === 'town' ? 1 : pl === 'house' ? 5 : pl === 'rooms' || pl === 'open' ? SEEDS * 2 : 1); s++) { const n0 = n; try { await place(pl, s); } catch (e) { errs.push(String(e).slice(0, 200)); } console.log(pl, s, 'buttons', n - n0); }
  console.log('buttons', n, 'bad', bad); console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4))); await b.close();
})();
