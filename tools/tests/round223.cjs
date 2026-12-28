// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round223.cjs <outDir> [WxH] [parts]
// Round 223, fewer taps and less to read. Parts: bag (every group, page and tile answers a tap, a group opens the page last used),
// quests (sorted by place, this place first, every open quest says what it pays, every page), descent (short and in detail, the
// Warden's card), altar (a burn that works, one that fails, a grinding; taps run ahead; what is won is there), notes (no two messages
// over each other, none over a menu, no loot names under a talk), words (every menu: text that overlaps and text cut off for lack of
// room). HERO= the class, TEXT=large the text size, DUMP=1 prints every line the menus show.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [w, h] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'bag,quests,descent,altar,notes,words').split(','), PORT = process.env.PORT || 8123;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
const MENUS = { ...Object.fromEntries(['gear', 'items', 'ingr', 'rubrics', 'pets', 'gems', 'window', 'rites', 'talents', 'censer'].map((t) => [t, `openInventory();hubGo('${t}')`])),
  piece: "openInventory();game.inv.sel={from:'bag',i:0}", selling: 'openInventory();game.inv.selling=true', altar: 'openAltar()', memory: "openAltar();openAltarPick('vest')", descent: 'openDescent()', details: 'openDescent();game.descent.more=true', vigil: 'openVigil()', week: 'openWeek()', vows: 'openDescent();openVows()', deck: 'openDescent();openDeck()',
  stall: 'openShop()', ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[`forge${i}`, `openForge();game.forge.tab=${i}`], [`plush${i}`, `openPlush();game.plush.tab=${i}`], [`store${i}`, `openStore(${i},'play')`]])), enchanter: 'openEnchant()', board: 'openBoard()', pool: 'openPool()', roll: 'openRoll()', gaol: 'openGaol()', past: 'openPast()', wall: 'openWall()', graft: 'openGraft()', cells: 'openCells()',
  grove: "for (const A of APPLES) basket()[A.id] = 2; treeOf().gard = 2; for (const k of [0, 1, 2]) QS()['side_orch' + k] = { st: 'done', step: 1, c: {} }; for (const k of [0, 1]) QS()['side_gard' + k] = { st: 'done', step: 1, c: {} }; openGrove(); Object.assign(game.grove, { a: 'gilt', b: 'bitter' });",
  kin: "SAVE.freed={odo:1,merrin:1,tamsin:1};SAVE.comp={on:'merrin',b:{merrin:{x:1900,p:[1]}}};openKin('merrin')", travel: "openTravel('moor')", story: 'openStory()', quests: "openStory(0,'play',1)", ...Object.fromEntries([0, 1, 2].map((i) => [`settings${i}`, `game.setSec=${i};game.state='settings'`])), pause: "game.state='pause'", map: "game.mapTab=0;game.state='map'", people: "game.mapTab=1;game.state='map'", ...Object.fromEntries([...Array(9).keys()].map((i) => [`codex${i}`, `openCodex(${i},'play')`])) };
(async () => {
  const b = await chromium.launch(), errs = [], bad = []; let texts = 0;
  const check = (name, ok, more = '') => { if (!ok) bad.push(name); console.log(ok ? 'ok ' : 'BAD', name, more); };
  const open = async (run) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR || (w > 700 ? 3 : 2)), isMobile: true, hasTouch: true })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?${run ? 'run' : 'town'}`); await p.waitForFunction("window.HS && HS.room && HS.player && HS.game.state === 'play'", null, { timeout: 60000 }); await p.waitForTimeout(900);
    p.ev = (s) => p.evaluate((s) => window.eval(s), s); if (process.env.TEXT) await p.ev(`setOpt('text', '${process.env.TEXT}')`);
    await p.ev(`SAVE.hero = '${process.env.HERO || 'saint'}'; window.tell0 = tell; tell = () => {}; tut.on = false; game.dialog = null; game.news = null; game.toast = null; game.state = 'play';
      SAVE.descents = 40; SAVE.cleared = 11; SAVE.gold = 19000; SAVE.lvl = 60; SAVE.embers = 66; SAVE.story = 10; SAVE.vkeys = 2; SAVE.homecoming = SAVE.ending = 1; SAVE.eliteKills = 40; SAVE.deaths = 9; SAVE.gaol = { l: [], n: 1 };
      for (const s of SLOT_ORDER) { const it = rollItem(5, 9); SAVE.equip[it.slot] = it; } for (let i = 0; i < 9; i++) bagAdd(rollItem(2, 9), true); for (let k = 0; k < 30; k++) ensureQuests();
      Object.keys(QS()).slice(0, 16).forEach((id) => { const q = QS()[id]; if (q.st === 'offer' && !/^site/.test(id)) { q.st = 'active'; q.step = 0; q.c = {}; } }); applyGear(); 0`);
    p.at = async (r) => { const P = await p.ev(`(() => { const r = ${r}; const x = r.x + r.w / 2, y = r.y + r.h / 2; onTap(x, y); return [x, y]; })()`); await p.waitForTimeout(60); return P; };
    p.shot = (n) => p.screenshot({ path: `${S}/shots/${n}-${w}.png` });
    p.clean = () => p.ev("game.state = 'play'; game.inv = null; game.altarPick = null; game.ask = null; game.told = null; game.tellQ = []; game.dialog = null; game.where = null; game.toast = null; 0");
    p.text = async (n) => { const pr = await p.ev('HS.textProblems()'); texts += pr.length; if (pr.length) console.log('text', n, pr.slice(0, 5).join('; ')); };
    return p;
  };
  const shut = async (p) => { errs.push(...await p.ev("(HS.ERRS || []).map((e) => e.msg + ' ' + String(e.stack || '').slice(0, 200))")); await p.close(); };
  const jobs = {
    async bag() {
      const p = await open(); await p.ev('openInventory(); 0'); await p.waitForTimeout(300);
      const ids = await p.ev('HUB_ORDER.filter(hubHas)'); const seen = [];
      for (const [g, , pages] of await p.ev('HUB_GROUPS')) { const P = pages.filter((q) => ids.includes(q)); if (!P.length) continue;
        if (!await p.ev(`hubTabs(invLayout()).some((t) => t.open && t.id === '${P[0]}')`)) await p.at(`hubTabs(invLayout()).find((t) => t.g === '${g}')`);
        for (const id of P) { await p.at(`hubTabs(invLayout()).find((t) => t.open && t.id === '${id}')`); await p.waitForTimeout(150); const on = await p.ev('hubOn()'); if (on === id) seen.push(id); else check(`page ${id}`, false, on); await p.text(id); } await p.shot(`bag-${g}`); }
      check('every page opens from its tab', seen.length === ids.length, `${seen.length}/${ids.length}`);
      await p.ev("openInventory(); hubGo('talents'); hubGo('gear'); 0"); await p.at("hubTabs(invLayout()).find((t) => t.g === 'skills')"); check('a group opens where you left it', await p.ev("hubOn() === 'talents'") || await p.ev('hubDot(hubOn())'), await p.ev('hubOn()'));
      check('tabs are wide enough for a thumb', await p.ev('hubTabs(invLayout()).every((t) => t.w >= 24)'));
      await p.ev("openInventory(); hubGo('gear'); game.inv.sel = null; 0"); await p.waitForTimeout(150); if (await p.ev('invLayout().card.w >= 150 && !invLayout().narrow')) { const T = await p.ev('hubTileList(invLayout()).map((t) => t[0])'); let ok = 0; for (const [i, id] of T.entries()) { await p.ev("openInventory(); hubGo('gear'); game.inv.sel = null; 0"); await p.at(`hubTileRect(invLayout(), ${i}, ${T.length})`); if (await p.ev('hubOn()') === id) ok++; } check('every tile opens its page', ok === T.length, `${ok}/${T.length}`); }
      await shut(p);
    },
    async quests() {
      const p = await open(); await p.ev("openStory(0, 'play', 1); 0"); await p.waitForTimeout(300);
      const o = await p.ev("(() => { const ids = questLog(), w = ids.map(questWhere), runs = w.filter((q, i) => q !== w[i - 1]); return { n: ids.length, runs, once: new Set(runs).size === runs.length, here: placeHere(), pay: ids.filter((id) => QS()[id].st !== 'done' && !questPay(id).length) }; })()");
      check('each place once', o.once, o.runs.join(' ')); check('this place first', o.runs[0] === o.here || !o.runs.includes(o.here), o.here); check('every open quest pays', !o.pay.length, o.pay.join(' '));
      const n = await p.ev('questPages(storyLayout(), questLog()).length'); let rows = 0; for (let k = 0; k < n; k++) { if (k) await p.at('storyLayout().pg.next'); const L = await p.ev(`questPages(storyLayout(), questLog())[${k}].filter((r) => r.id).length`); for (let i = 0; i < L; i++) { await p.at(`questPages(storyLayout(), questLog())[${k}].filter((r) => r.id)[${i}]`); rows++; await p.text(`quest ${k}.${i}`); } await p.shot(`quests-${k + 1}`); }
      check('every quest can be read', rows === o.n && await p.ev(`game.storyWin.qsel === questLog().length - 1`), `${rows}/${o.n} on ${n} pages`);
      await p.clean(); await p.waitForTimeout(300); const T = await p.ev('(() => { const a = trackList(); return [a.near, a.slice(0, a.near).filter((id) => !id.startsWith("story") && !(game.trackNew && game.trackNew.id === id)).map(questWhere)]; })()'); check('the tracker starts here', T[1].every((q) => q === o.here) || T[0] <= 2, T[1].join(' ')); await p.shot('tracker'); await shut(p);
    },
    async descent() {
      const p = await open(); for (const st of [0, 5, 11]) { await p.ev(`openDescent(); game.descent.sel = ${st}; 0`); await p.waitForTimeout(250); await p.text(`short ${st}`); await p.shot(`descent-${st}`); await p.at('descentLayout().more'); check(`details ${st}`, await p.ev('!!game.descent.more')); await p.waitForTimeout(150); await p.text(`details ${st}`); await p.shot(`descent-${st}-more`); await p.at('descentLayout().more'); check(`and back ${st}`, await p.ev('!game.descent.more')); }
      await p.ev("SAVE.lairs = { 1: wardenPool()[0] }; openDescent(); 0"); await p.waitForTimeout(250); const r = await p.ev('game.descent.lairR'); if (r) { await p.ev(`onTap(${r.x + 20}, ${r.y + 20}); 0`); await p.waitForTimeout(100); check("the Warden's card opens its Codex page", await p.ev("game.state === 'codex'")); } else console.log('    no Warden waits here'); await shut(p);
    },
    async altar() {
      const p = await open(); const lay = "SAVE.chrism = [2, 2, 2, 2]; SAVE.bag = []; altar().known = []; for (const l of LEGENDS.filter((q) => !q.hero || q.hero === heroId()).slice(0, 5)) { const it = makeItem(l.slot, 3, l.name, undefined, 8); it.power = l.id; SAVE.bag.push(it); } openAltar(); game.altarSel = SAVE.bag[0].id; 0", fx = (t) => p.ev(`if (game.altarFx) game.altarFx.t0 = game.real - ${t}; 0`);
      for (const [kind, go, at] of [['win', 'burnAtAltar(SAVE.bag[0], 0)', [0.4, 1.1, 2, 2.6, 3.4]], ['ash', 'burnAtAltar(SAVE.bag[0], 0.999)', [0.4, 1.3, 2.1, 3]], ['grind', 'game.altarSel = null; grindAtAltar(0.5)', [0.4, 1.2, 2, 3]]]) {
        await p.clean(); await p.ev(lay); const was = await p.ev('[SAVE.bag.length, altar().known.length, SAVE.chrism.reduce((a, c) => a + c, 0)]'); await p.waitForTimeout(300); await p.ev(`${go}; 0`); for (const t of at) { await fx(t); await p.waitForTimeout(50); await p.shot(`altar-${kind}-${t}`); await p.text(`${kind} ${t}`); }
        const now = await p.ev('[SAVE.bag.length, altar().known.length, SAVE.chrism.reduce((a, c) => a + c, 0)]'); check(`${kind}: what it took and gave`, kind === 'win' ? now[0] === was[0] - 1 && now[1] === was[1] + 1 : kind === 'ash' ? now[0] === was[0] - 1 && now[1] === was[1] : now[0] === was[0] - 3 && now[2] === was[2] + 1, `${was} > ${now}`);
        await fx(0.5); await p.ev('altarTap(W / 2, H / 2); 0'); check(`${kind}: a tap runs ahead`, await p.ev(`!!game.altarFx && game.real - game.altarFx.t0 >= ALTAR_V['${kind}'] - 0.1`)); await fx(await p.ev(`ALTAR_V['${kind}'] + 0.7`)); await p.ev('altarTap(W / 2, H / 2); 0'); await p.waitForTimeout(150); check(`${kind}: the next one ends it`, await p.ev('!game.altarFx || game.real - game.altarFx.t0 >= ALTAR_FX_T[game.altarFx.kind]')); }
      await shut(p);
    },
    async notes() {
      const p = await open(); const over = () => p.ev('(() => { const A = HUD.told, B = game.toast && HUD.note && game.real - HUD.note.t < 0.2 ? HUD.note : null; return !!(A && B && A.x < B.x + B.w && A.x + A.w > B.x && A.y < B.y + B.h && A.y + A.h > B.y); })()');
      await p.ev("tell = tell0; SAVE.told = {}; game.banner = null; game.toldAt = -99; game.cardAt = -99; tell('wall'); 0"); let up = false; for (let i = 0; i < 40 && !up; i++) { await p.waitForTimeout(100); up = await p.ev('!!HUD.told'); } check('a slip comes', up); await p.shot('slip');
      await p.ev("townSay('9 PLACES ARE NOW OPEN IN VAEL. THE TOWN MAP SHOWS WHERE THEY ARE.', 10, 5); 0"); let n = 0, came = false; for (let i = 0; i < 160 && !(came && i > 130); i++) { await p.waitForTimeout(100); if (await over()) n++; if (!came && await p.ev('!!game.toast')) { came = true; await p.shot('slip-then-note'); break; } } check('the message waits for the slip', came && !n, `${n} frames over each other`);
      await p.clean(); await p.ev("openInventory(); townSay('A MESSAGE FOR VAEL', 10, 3); 0"); await p.waitForTimeout(1500); check('nothing over a menu', await p.ev('!game.toast')); await p.clean(); await p.waitForTimeout(1200); check('it comes once the menu is shut', await p.ev("!!game.toast && /VAEL/.test(game.toast.msg)"));
      await p.clean(); await p.ev("tell = tell0; SAVE.told = {}; game.toldAt = -99; game.cardAt = -99; tell('graft'); 0"); for (let i = 0; i < 40 && !await p.ev('!!HUD.told'); i++) await p.waitForTimeout(100); await p.ev("toast('SOMETHING LONG ENOUGH TO NEED TWO LINES IN THE MIDDLE OF THE SCREEN, SO THAT IT GROWS.', 3); 0"); n = 0; for (let i = 0; i < 10; i++) { await p.waitForTimeout(60); if (i > 2 && await over()) n++; } check('a slip gives way to a message on it', !n);
      await shut(p); const q = await open(true); await q.ev("game.cardAt = -99; for (let i = 0; i < 6; i++) drops.push({ kind: 'item', item: rollItem(2, 9), x: player.x + (i - 3) * 30, y: player.y + 10, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }); 0"); await q.waitForTimeout(200); const a = await q.ev('LAB_BOX.length'); await q.ev("playScene([['odile', 'A LINE.']]); 0"); await q.waitForTimeout(300); const c = await q.ev('LAB_BOX.filter((q) => q.h === 12).length'); check('no loot names under a talk', a > 0 && c === 0, `${a} > ${c}`); await q.shot('talk'); await shut(q);
    },
    async words() {
      const p = await open(); const M = { ...MENUS }; for (const k of await p.ev('Object.keys(WHERE)')) M[`where-${k}`] = `openWhere('${k}')`; let cut = 0;
      for (const [n, js] of Object.entries(M)) { await p.clean(); await p.ev(`${js}; game.toast = null; 0`); await p.waitForTimeout(200); await p.text(n);
        const C = await p.ev("(() => { const C = [], F = fitText; fitText = (s, w, sh, sm) => { const o = F(s, w, sh, sm); if (o !== s && o !== sh && o !== s.replace(/^THE /, '') && !/[0-9]%$/.test(s)) C.push(s + ' > ' + o); return o; }; try { render(); } finally { fitText = F; } return [...new Set(C)]; })()"); cut += C.length; if (C.length) console.log('cut', n, C.join('; '));
        if (process.env.DUMP) { const T = await p.ev('(() => { TEXT_LOG = []; render(); const o = TEXT_LOG.flat().sort((a, b) => Math.round(a.y / 6) - Math.round(b.y / 6) || a.x - b.x).map((q) => q.s); TEXT_LOG = null; return o; })()'); console.log(`## ${n}\n${T.join(' | ')}`); } if (/^(map|people|where-cards|where-wall|vigil|week)$/.test(n)) await p.shot(`words-${n}`); }
      check('no text cut off', !cut, `${cut} in ${Object.keys(M).length} windows`); await shut(p);
    },
  };
  for (const k of PARTS) { console.log(`-- ${k}`); await jobs[k](); }
  console.log('text problems', texts, 'bad', bad.length, bad, 'errors', errs.length, errs.slice(0, 4)); await b.close();
})();
