// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round103.cjs <outDir> [WxH]
// Round 103: the pet that follows in town and in a descent, and the Tithe Cat's drops. (Pets and the shop: round229.cjs.)
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [VW, VH] = (process.argv[3] || '932x430').split('x').map(Number);
(async () => {
  const b = await chromium.launch(); const errs = [], out = {}, probs = [];
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n) => p.screenshot({ path: `${S}/shots/r103-${n}-${VW}.png` });
  const check = async (n) => { const pr = await p.evaluate(() => HS.textProblems()); if (pr.length) probs.push(`${n}: ${pr.slice(0, 3).join('; ')}`); };
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { HS.tut.on = false; HS.game.dialog = null; HS.game.news = null; HS.SAVE.indul = 0; HS.SAVE.pets = []; HS.SAVE.petEq = null; });
  await p.evaluate(() => { HS.SAVE.pets = ['lamb']; HS.petEq().battle = ['lamb', null]; HS.petEq().show = 'lamb'; HS.PETF.on = false; });
  // The follower in town.
  await p.evaluate(() => { HS.game.state = 'play'; }); await p.waitForTimeout(900); await shot('town-pet');
  out.follow = await p.evaluate(() => ({ on: HS.PETF.on, near: Math.round(Math.hypot(HS.PETF.x - HS.player.x, HS.PETF.y - HS.player.y)) }));
  await p.evaluate(() => { HS.SAVE.pets = HS.PETS.map((P) => P.id); HS.SAVE.hero = 'anchoress'; HS.game.nextDiff = 2; HS.newRun(); HS.tut.on = false; HS.applyGear(true); HS.DEV.god = true; for (const e of HS.enemies) e.dead = true; });
  // The Tithe Cat: rates over many rolls; nothing without the cat; a drop is picked up.
  out.cat = await p.evaluate(async () => { const E = HS.petEq(), roll = (ch) => { const n0 = HS.drops.length; for (let i = 0; i < 4000; i++) HS.maybeIndul({ x: 0, y: 0 }, ch); const n = HS.drops.length - n0; HS.drops.length = n0; return n / 4000; };
    E.drop = [null, null]; const none = roll(1); E.drop = ['tithecat', null]; const r = { none, warden: roll(HS.INDUL_DROP.warden), elite: roll(HS.INDUL_DROP.elite), other: roll(HS.INDUL_DROP.other) };
    const P = HS.player, i0 = HS.indul(); HS.drops.push({ kind: 'indul', x: P.x + 8, y: P.y, z: 0, vx: 0, vy: 0, vz: 0, t: 1 }); await new Promise((q) => setTimeout(q, 1200)); r.picked = HS.indul() - i0; return r; });
  await p.evaluate(() => { const E = HS.petEq(); E.battle = ['glassmoth', 'votivewisp']; E.show = 'votivewisp'; HS.PETF.on = false; }); await p.waitForTimeout(700); await shot('fight-pet');
  console.log(JSON.stringify(out, null, 1)); console.log('text problems', probs.length, probs.slice(0, 6));
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
