// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round222.cjs <outDir> [WxH] [parts] [names]
// Round 222, the windows made new. Parts: photos (each window in several states, its text checked; names picks some; HERO= the class,
// TEXT=large the text size), taps (real taps on every one: the vow sworn and taken back, a wager placed and withdrawn, halos read,
// looks bought and worn, a pet and a skin, captives picked and fought, a robe tapped, a power put in its socket, settings, pause),
// dyes (each robe colour really changes each class, by how many pixels), pause (in a run with Wounds).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [w, h] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'photos,taps,dyes,pause').split(','), NAMES = (process.argv[5] || '').split(',').filter(Boolean), PORT = process.env.PORT || 8123;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const N = { vows:"SAVE.vowK={feet:3};SAVE.vowSel=['fast'];openDescent();openVows()", vows2:"SAVE.vow=true;SAVE.vowsKept=2;SAVE.vowsFallen=1;openVows('play')", vows0:"SAVE.vow=false;SAVE.descents=3;openDescent();openVows()", pool:"SAVE.wager=null;openPool()", pool2:"SAVE.wager={diff:9,mark:0,stake:1000,k:2.1};openPool()", pool3:"SAVE.wager=null;openPool();game.pool.mark=2;game.pool.s=5", roll:"SAVE.vigilRoll=null;SAVE.vigilBest=0;openRoll()", roll2:"rollVigil(12,271);rollVigil(9,402);rollVigil(14,95);for(const q of EARNED)looks().own.push('h:'+q.id);openRoll();game.rollSel=7", roll3:"looks().own=looks().own.filter(q=>!/h:(rot|ink|slate)/.test(q));openRoll();game.rollSel=9",
  plush:"openPlush()", plushv:"openPlush();game.plush.sel='violet'", plushm:"openPlush();game.plush.sel='moss'", plush1:"openPlush();game.plush.tab=1;game.plush.sel='bone'", plush2:"openPlush();game.plush.tab=2;game.plush.sel='rose'", plush3:"openPlush();game.plush.tab=3;game.plush.sel='ember'",
  gaol:"openGaol()", gaol2:"openGaol();game.gaol.pick=gaolNames().slice(0,3).map(q=>q.u);game.gaol.sel=1", gaol0:"SAVE.gaol={l:[],n:0};openGaol()", past:"openPast()", past2:"SAVE.past={log:[{h:'saint',n:'Edda',lv:40,s:9,b:'saint_nails',d:'crimson',o:'gold',p:'rain'},{h:'mendicant',n:'Tove',lv:22,s:6,b:'mendicant',d:'teal',o:'gold',p:'pyre'},{h:'saint',n:'Edda',lv:12,s:4,b:'saint',d:'violet',o:'ember',p:'font'}],c:3,best:7,n:2};openPast()",
  mem:"openAltar();openAltarPick('vest')", mem2:"SAVE.altar={known:['stormHands','pallWard','chainHands','veilFont'],sockets:{vest:'pallWard'}};applyGear();openAltar();openAltarPick('vest');game.altarPick.sel='stormHands'", mem3:"openAltar();openAltarPick('relic');game.altarPick.sel=altarPickLegends('relic')[2].id", set0:"game.setSec=0;game.state='settings'", set1:"game.setSec=1;game.state='settings'", set2:"game.setSec=2;game.state='settings'", pause:"game.state='pause'", store0:"openStore(0,'play')", store1:"openStore(1,'play')", store2:"openStore(2,'play')", store3:"openStore(3,'play')" };
(async () => {
  const b = await chromium.launch(), errs = [], bad = []; let texts = 0;
  const open = async (run) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR || (w > 700 ? 3 : 2)), isMobile: true, hasTouch: true })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?${run ? 'run' : 'town'}`); await p.waitForFunction("window.HS && HS.room && HS.player && HS.game.state === 'play'", null, { timeout: 60000 }); await p.waitForTimeout(900);
    p.ev = (s) => p.evaluate((s) => window.eval(s), s); if (process.env.TEXT) await p.ev(`setOpt('text', '${process.env.TEXT}')`);
    await p.ev(`SAVE.hero = '${process.env.HERO || 'saint'}'; tell = () => {}; applyGear(); tut.on = false; game.dialog = null; game.news = null; game.state = 'play'; SAVE.descents = 12; SAVE.cleared = 9; SAVE.gold = 9000; SAVE.vkeys = 2; SAVE.lvl = 60; for (let k = 0; k < 14; k++) gaolAdd({ name: 'OTTILIE OF THE LAST PEW ' + k, type: ['seraph', 'golem', 'abbess'][k % 3], affixes: ['swift', 'warded'] }); pastS().c = 5; 0`);
    return p;
  };
  const shot = (p, n) => p.screenshot({ path: `${S}/shots/${n}-${w}.png` }), shut = async (p) => { errs.push(...await p.ev("(HS.ERRS || []).map((e) => e.msg + ' ' + String(e.stack || '').slice(0, 200))")); await p.close(); };
  const clear = (p) => p.ev("game.state = 'play'; game.inv = null; game.altarPick = null; game.ask = null; game.slip = null; game.dialog = null; 0");
  const check = (name, ok, more = '') => { if (!ok) bad.push(name); console.log(ok ? 'ok ' : 'BAD', name, more); };
  const jobs = {
    async photos() {
      const p = await open(); for (const n of NAMES.length ? NAMES : Object.keys(N)) { await clear(p); await p.ev(`${N[n]}; 0`); await p.waitForTimeout(420); await shot(p, n); const pr = await p.ev('HS.textProblems()'); texts += pr.length; if (pr.length) console.log('text', n, pr.slice(0, 6).join('; ')); }
      await shut(p);
    },
    async taps() {
      const p = await open(), at = async (expr) => { const r = await p.ev(`(() => { const r = ${expr}; return { x: r.x + r.w / 2, y: r.y + r.h / 2, W, H }; })()`); await p.touchscreen.tap(r.x / r.W * w, r.y / r.H * h); await p.waitForTimeout(260); };
      const st = () => p.ev('game.state'), yes = async () => { if (await p.ev('!!game.ask')) await p.ev('game.ask.yes(); game.ask = null; 0'); };
      // The Martyr's vow, from its place in town.
      await p.ev("SAVE.vow = false; openSite(SITES.find((q) => q.id === 'martyr')); 0"); await p.waitForTimeout(300); check('the vow opens the Vows page', await st() === 'vows');
      await at('vowsLayout().sworn'); await yes(); check('the great vow is sworn', await p.ev('SAVE.vow === true')); await shot(p, 't-vow'); await at('vowsLayout().sworn'); check('and taken back', await p.ev('!SAVE.vow'));
      await at('vowsLayout().box(0)'); check('a small vow beside it', await p.ev('vowSel().length === 1')); await at('vowsLayout().L.go'); check('back to the town', await st() === 'play');
      await p.ev('openDescent(); openVows(); 0'); await at('vowsLayout().L.go'); check('back to the descent', await st() === 'descent'); await clear(p);
      await p.ev("SAVE.descents = 3; game.descent = null; openVows('play'); 0"); check('no great vow before its place opens', await p.ev('!vowsLayout().great')); await p.ev('SAVE.descents = 12; 0'); await clear(p);
      // The pool.
      await p.ev('SAVE.wager = null; openPool(); 0'); for (const k of [0, 1, 2]) { await at(`poolGeo().mark(${k})`); check(`mark ${k}`, await p.ev(`game.pool.mark === ${k}`)); } const g0 = await p.ev('SAVE.gold'); await at('poolGeo().go'); check('a wager is placed', await p.ev(`!!SAVE.wager && SAVE.gold < ${g0}`)); await at('poolGeo().go'); check('and withdrawn', await p.ev(`!SAVE.wager && SAVE.gold === ${g0}`)); await clear(p);
      // The roll.
      await p.ev('openRoll(); 0'); for (let k = 0; k < 13; k++) { await at(`rollGeo().niche(${k})`); if (!await p.ev(`game.state === 'roll' && game.rollSel === ${k}`)) check(`niche ${k}`, false); } check('every niche answers', true); await at('rollTrophyBtn()'); check('trophies', await st() === 'codex'); await clear(p);
      // The stall: every tile answers, one of each kind is bought and worn.
      await p.ev('SAVE.gold = 90000; openPlush(); 0'); for (let t = 0; t < 4; t++) { await at(`plushGeo().tabs[${t}]`); const n = await p.ev(`plushList(${t}).length`); for (let i = 0; i < n; i++) { await p.ev(`{ const r = plushGeo().row(${i}); plushTap(r.x + r.w / 2, r.y + r.h / 2); } 0`); if (!await p.ev(`game.plush.sel === plushList(${t})[${i}].id`)) check(`tile ${t} ${i}`, false); }
        await at('plushGeo().row(1)'); await at('plushGeo().btn'); check(`look ${t} bought and worn`, await p.ev(`plushWorn(${t}) === plushList(${t})[1].id`)); await shot(p, `t-plush${t}`); } await clear(p);
      // The shop.
      await p.ev("openStore(0, 'play'); SAVE.indul = 9000; 0"); await at('featLayout().btnB'); await yes(); check('a pet is bought', await p.ev('petsOwned().length > 0')); await shot(p, 't-pet'); await p.waitForTimeout(600); await at('petNewGeo().b'); await at('storeTabs(featLayout())[3]'); await at('featLayout().btnB'); await yes(); check('a skin is bought and worn', await p.ev('!!pskin()')); await p.waitForTimeout(300); await shot(p, 't-skin'); await at('featLayout().btnA'); check('and taken off', await p.ev('!pskin()')); await clear(p);
      // The altar's memory.
      await p.ev("SAVE.altar = { known: ['stormHands', 'pallWard', 'bledHands'], sockets: {} }; window.PW = isMelee() ? altarPickLegends('vest')[0].id : isSmith() ? 'bledHands' : 'stormHands'; SAVE.altar.known.push(PW); applyGear(); openAltar(); openAltarPick('vest'); 0"); await at("altarPickGeo().cell(altarPickLegends('vest').findIndex((L) => L.id === PW))"); await at('altarPickGeo().set'); check('a power is socketed', await p.ev("SAVE.altar.sockets.vest === PW")); await at('altarPickGeo().clear'); check('and taken out', await p.ev('!SAVE.altar.sockets.vest')); await clear(p);
      // Settings: every choice of every row.
      await p.ev("game.setSec = 0; game.state = 'settings'; 0"); for (let s = 0; s < 3; s++) { await at(`setLayout().tab(${s})`); check(`settings page ${s}`, await p.ev(`game.setSec === ${s}`)); check(`rows clear of the slip ${s}`, await p.ev('(() => { const L = setLayout(), l = L.line(L.rows.length - 1); return l.y + l.h <= L.slip.y; })()')); const n = await p.ev('setLayout().rows.length'); for (let i = 0; i < n; i++) { const r = await p.ev(`(() => { const L = setLayout(), R = L.rows[${i}], b = L.row(${i}), was = opt(R.k); const ok = R.vals.every((v, j) => { settingsTap(b.x + (j + 0.5) * b.w / R.vals.length, b.y + b.h / 2); return opt(R.k) === v; }); setOpt(R.k, was); return [R.k, ok]; })()`); if (!r[1]) check(`setting ${r[0]}`, false); } } await clear(p);
      // The pause tiles: none lies on another, RESUME reaches the edge of its row.
      await p.ev("game.state = 'pause'; 0"); check('pause tiles', await p.ev('(() => { const T = pauseLayout().tiles, r = T[T.length - 1]; return T.every((a, i) => T.every((b, j) => i >= j || a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)) && r.x + r.w >= T[2].x + T[2].w - 2 && r.y + r.h <= H; })()')); await at('pauseLayout().tiles[pauseLayout().tiles.length - 1]'); check('resume', await st() === 'play');
      // Robes on their hooks, then the cells, and a fight from there.
      await p.ev('openPast(); 0'); const n = await p.ev('pastGeo(featLayout()).n'); for (let i = 0; i < n; i++) { await at(`pastGeo(featLayout()).hook(${i})`); if (!await p.ev(`game.past.sel === ${i}`)) check(`hook ${i}`, false); } check('every robe answers', n > 5, n); await clear(p);
      await p.ev('openGaol(); 0'); const G = await p.ev('(() => { const G = gaolGeo(featLayout()); return [G.per, G.pages]; })()'); await at('gaolGeo(featLayout()).row(0)'); await at('gaolGeo(featLayout()).row(1)'); check('two cells picked', await p.ev('game.gaol.pick.length === 2'), G); await at('gaolGeo(featLayout()).row(1)'); check('one let go', await p.ev('game.gaol.pick.length === 1')); if (G[1] > 1) { await at('gaolGeo(featLayout()).next'); check('next page', await p.ev('game.gaol.page === 1')); }
      await at('({ x: featLayout().btnA.x, y: featLayout().btnA.y, w: featLayout().card.w - 12, h: featLayout().btnA.h })'); await p.waitForTimeout(2500); check('the fight begins', await p.ev("!!(game.run && game.run.hall === 'gaol')")); await shut(p);
    },
    async dyes() {
      const p = await open(); for (const hero of ['saint', 'mendicant', 'anchoress', 'smith', 'sling']) {
        const r = await p.ev(`(() => { const base = HEROES['${hero}'].sheet, px = (d) => { const P = lookPic(base, 'idle', 0, d, 'gold'); return P.c.getContext('2d').getImageData(0, 0, P.c.width, P.c.height).data; }, a = px('crimson'); return DYES.filter((d) => d.id !== 'crimson').map((d) => { const q = px(d.id); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== q[i] || a[i + 1] !== q[i + 1] || a[i + 2] !== q[i + 2]) n++; return [d.id, n]; }); })()`);
        check(`dyes on ${hero}`, r.every((q) => q[1] > 200), r.map((q) => q.join(' ')).join(', ')); } await shut(p);
    },
    async pause() {
      const p = await open(true); for (const n of [0, 6, 22]) { await p.ev(`game.run.wounds = Object.fromEntries(WOUNDS.filter((w) => !w.hero && !w.rite).slice(0, ${n}).map((w, i) => [w.id, 1 + i % 3])); game.state = 'pause'; 0`); await p.waitForTimeout(400); await shot(p, `pause-run${n}`); const pr = await p.ev('HS.textProblems()'); texts += pr.length; if (pr.length) console.log('text pause', n, pr.join('; ')); } await shut(p);
    },
  };
  for (const k of PARTS) await jobs[k]();
  console.log('text problems', texts, 'bad', bad.length, bad, 'errors', errs.length, errs.slice(0, 4)); await b.close();
})();
