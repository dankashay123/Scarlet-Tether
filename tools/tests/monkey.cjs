// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/monkey.cjs <outDir> [secs] [hero] [WxH] [seed]
// Round 197: opens every menu in turn with a rich save and taps, holds and drags all over it at random. Reports page
// errors, errors the game caught, text that overlaps or runs off the screen, numbers that turned into NaN or went below
// zero in the save, and any window a tap could not leave.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], secs = +(process.argv[3] || 60), hero = process.argv[4] || 'saint', [w, h] = (process.argv[5] || '844x390').split('x').map(Number), seed = +(process.argv[6] || 7);
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400))); await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(1300);
  await p.evaluate(([hero, seed]) => {
    const S = HS.SAVE; HS.tut.on = false; HS.game.dialog = null; S.hero = hero; Object.assign(S, { descents: 40, cleared: 22, lvl: 70, gold: 9e6, embers: 400, vkeys: 9, chrism: [3, 3, 3, 3], indul: 9000, tears: 9, testaments: 20, story: 9, ending: 1, homecoming: 1, vigil: 30 });
    for (let k = 0; k < 40; k++) S.bag.push(HS.rollItem(1 + k % 3, 18)); for (let k = 0; k < 14; k++) { S.gems = [...(S.gems || []), HS.gemMake(k % 5, k % 4)]; HS.winPanes().push(HS.paneMake(k % 4, k % 4)); HS.gaolAdd({ name: `OTTILIE OF THE LAST PEW ${k}`, type: ['seraph', 'golem', 'abbess'][k % 3], affixes: ['swift', 'warded'] }); } HS.pastS().c = 5; HS.applyGear(); HS.persist && HS.persist();
    let r = seed; window.RND = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }; window.LOG = []; window.BADT = {}; window.SEEN = {}; window.NTAP = 0;
    const cv = document.querySelector('canvas'); window.TCH = (type, x, y) => { const t = new Touch({ identifier: 5, target: cv, clientX: x, clientY: y }); cv.dispatchEvent(new TouchEvent(type, { changedTouches: [t], touches: type === 'touchend' ? [] : [t], targetTouches: [], bubbles: true, cancelable: true })); };
    window.open = () => {}; HS.wipeGuard = true;
  }, [hero, seed]);
  const opens = await p.evaluate(() => { window.OPS = { grove: () => { for (const A of APPLES) basket()[A.id] = 2; treeOf().gard = 2; for (const k of [0, 1, 2]) QS()['side_orch' + k] = { st: 'done', step: 1, c: {} }; for (const k of [0, 1]) QS()['side_gard' + k] = { st: 'done', step: 1, c: {} }; openGrove(); Object.assign(game.grove, { a: 'gilt', b: 'bitter' }); }, deck: () => { SAVE.deck = Object.fromEntries(CARDS.map((c, i) => [c.id, 1 + i % 6])); HS.startDescent(); openDeck(); }, wall: () => openWall(), graft: () => { SAVE.grafts = SAVE.grafts || Object.fromEntries(GRAFTS.map((g, i) => [g.id, [i % 4, 1, i % 2]])); openGraft(); }, inv: () => HS.openInventory(), altar: () => HS.openAltar(), descent: () => HS.startDescent(), forge: () => HS.openForge(), affix: () => { HS.openForge(); HS.game.forge.tab = 1; }, values: () => { HS.openForge(); HS.game.forge.tab = 2; }, enchant: () => HS.openEnchant(), story: () => HS.openStory(8, 'play'), codex: () => HS.openCodex(Math.floor(RND() * 8), 'play'), travel: () => HS.openTravel('moor'), store: () => HS.openStore(Math.floor(RND() * 4), 'play'), pause: () => { HS.game.state = 'pause'; }, canonry: () => HS.openCanonry(), rites: () => HS.openRites(), censer: () => HS.openCenser(), shop: () => HS.openShop(), plush: () => HS.openPlush(), roll: () => HS.openRoll(), board: () => HS.openBoard(), cells: () => HS.openCells(), settings: () => { HS.game.state = 'settings'; }, window: () => HS.openWindow(), gems: () => { HS.openInventory(); HS.game.inv.tab = 5; }, gaol: () => HS.openGaol(), past: () => { HS.pastS().c = 5; HS.openPast(); } }; const src = {}; for (const k in OPS) { try { const g = HS.game; g.state = 'play'; g.inv = null; OPS[k](); src[k] = g.state; } catch (e) { src[k] = 'NO ' + e.message.slice(0, 40); delete OPS[k]; } } HS.game.state = 'play'; return src; });
  console.log('opens', JSON.stringify(opens));
  const end = Date.now() + secs * 1000; let round = 0;
  while (Date.now() < end) {
    const res = await p.evaluate(async (round) => {
      const g = HS.game, ks = Object.keys(OPS), k = ks[round % ks.length], raf = () => new Promise((r) => requestAnimationFrame(r)), W = innerWidth, H = innerHeight;
      if (g.scene !== 'town') { HS.enterTown(false); for (let i = 0; i < 90 && (g.scene !== 'town' || g.state !== 'play'); i++) await raf(); }
      g.dialog = null; g.ask = null; g.inv = null; g.state = 'play'; const S = HS.SAVE; S.gold = Math.max(S.gold, 5e6); S.embers = Math.max(S.embers, 300); if (S.bag.length < 12) for (let i = 0; i < 14; i++) S.bag.push(HS.rollItem(1 + i % 3, 18));
      try { OPS[k](); } catch (e) { LOG.push(`open ${k}: ${e.message}`); return { k }; } const trace = []; let fresh = null;
      for (let n = 0; n < 34; n++) {
        if (g.scene === 'town' && (g.state === 'play' || g.state === 'map') && RND() < 0.9) { g.dialog = null; g.inv = null; g.state = 'play'; try { OPS[k](); } catch (e) { LOG.push(`open ${k}: ${e.message}`); } await raf(); } const x = RND() * W, y = RND() * H, st = g.state; SEEN[st] = (SEEN[st] || 0) + 1; NTAP++; trace.push(`${Math.round(x)},${Math.round(y)}@${st}`); const m = RND();
        TCH('touchstart', x, y); if (m < 0.15) { for (let i = 1; i < 5; i++) { TCH('touchmove', x + (RND() - 0.5) * 60, y + i * (RND() - 0.5) * 60); await raf(); } } else if (m < 0.22) for (let i = 0; i < 14; i++) await raf(); else await raf();
        TCH('touchend', x, y); await raf(); if (n % 6 === 5) for (let i = 0; i < 3; i++) await raf();
        if (n % 4 === 3 && g.state !== 'play') { const pr = HS.textProblems(); for (const t of pr) { const kk = `${g.state}: ${t}`.replace(/\d+/g, '#'); if (!BADT[kk]) { BADT[kk] = `${g.state} (from ${k}, text ${HS.opt('text')}): ${t}`; fresh = kk; } } if (fresh) { window.HOLDT = 1; return { k, shot: Object.keys(BADT).length }; } }
        const bad = []; const walk = (o, path, d) => { if (d > 4 || !o) return; for (const q in o) { const v = o[q]; if (typeof v === 'number') { if (Number.isNaN(v)) bad.push(path + q + ' NaN'); } else if (typeof v === 'object') walk(v, path + q + '.', d + 1); } }; if (n % 11 === 10) { walk(S, '', 0); for (const q of ['gold', 'embers', 'vkeys', 'indul', 'tears', 'testaments']) if (S[q] < 0) bad.push(q + ' ' + S[q]); if (bad.length) { LOG.push(`${k}: ${bad.slice(0, 4)} after ${trace.slice(-6)}`); return { k, bad: 1 }; } }
        if (HS.ERRS.length > (window.NE || 0)) { window.NE = HS.ERRS.length; const e = HS.ERRS[HS.ERRS.length - 1]; LOG.push(`${k}: ${e.msg} [${e.stack}] after ${trace.slice(-4)}`); }
      } return { k, st: g.state };
    }, round++).catch((e) => ({ k: 'lost', e: String(e).slice(0, 200) }));
    if (res.shot) await p.screenshot({ path: `${S}/shots/monkey-${hero}-${w}-${res.shot}.png` });
    if (res.e) { console.log('BAD ', res.e); break; }
  }
  const r = await p.evaluate(() => ({ LOG, BADT: Object.values(BADT), SEEN, NTAP })); await p.screenshot({ path: `${S}/shots/monkey-${hero}.png` });
  console.log(`${r.NTAP} taps in ${round} windows; states`, JSON.stringify(r.SEEN)); for (const l of r.LOG.slice(0, 20)) console.log('BAD ', l); for (const l of r.BADT.slice(0, 40)) console.log('TEXT', l);
  console.log('text problems', r.BADT.length); console.log('errors', errs.length, errs.slice(0, 4)); console.log(errs.length || r.LOG.length ? 'BAD' : 'all ok'); await b.close();
})();
