// Round 251. node tools/tests/round251.cjs <outDir> [WxH] [parts] [ids]
//   both   two of a foe, one on each side of the Saint, make the same attack at the same moment: one row an attack, eight photos. The right half
//          must be the left half in a mirror (ids are foes; PART=0/4 takes a slice; WARD=1 takes the Wardens instead)
//   die    the same two fall at the same moment, by the same death
//   dash   each class in a dash, both ways, every frame of it, with a bought halo (ids are classes; SKIN=void, SET=choir, HALO=rose)
//   never  NEVER PICK in the auto window, by real taps: each tab and page, marks kept, text; then 300 level-ups with marks (never one taken), all three
//          offered marked (the screen opens; an auto play run goes on without one). HERO=, TEXT=large
const { chromium } = require('playwright'); const fs = require('fs');
const [S = '.', size = '844x390', parts = 'both,die,dash', ids = ''] = process.argv.slice(2), [VW, VH] = size.split('x').map(Number), PARTS = parts.split(','), IDS = ids ? ids.split(',') : [], PORT = process.env.PORT || 8123, WARD = !!process.env.WARD;
const [PK, PN] = (process.env.PART || '0/1').split('/').map(Number); fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (hero = 'saint') => { const p = await (await b.newContext({ viewport: { width: VW, height: VH } })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?run&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await p.waitForTimeout(500);
    await p.evaluate(([hero]) => { SAVE.story = 10; SAVE.cleared = 14; SAVE.orchard = true; SAVE.lvl = 60; SAVE.told = Object.fromEntries(Object.keys(GUIDE).map((k) => [k, 1])); SAVE.met = {}; persist = () => {}; tell = () => {}; SAVE.hero = hero; Object.assign(game, { nextMap: 'open', nextSeed: 21, nextOmens: [] }); newRun(); tut.on = false; game.state = 'play'; game.run.xpBase = 1e15;
      enemies.length = 0; populate = () => {}; for (const r of room.rooms) r.done = true; window.bow0 = updateCrossbow; updateCrossbow = () => {}; hurtPlayerRaw = damagePlayer = () => {}; dropLoot = wardenMats = () => {}; setInterval(() => { drops.length = 0; }, 30); game.toast = game.banner = null; window.P0 = [player.x, player.y];
      window.snap = (cx, cy, box) => { const c = document.createElement('canvas'), sc = buf.width / W; c.width = box[0] * 2; c.height = box[1] * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(buf, (cx - cam.x - box[0] / 2) * sc, (cy - cam.y - box[1] + 34) * sc, box[0] * sc, box[1] * sc, 0, 0, c.width, c.height); return c; };
      window.row = (L) => { const c = document.createElement('canvas'); c.width = L[0].width * L.length; c.height = L[0].height; const g = c.getContext('2d'); L.forEach((q, i) => g.drawImage(q, i * q.width, 0)); return c.toDataURL('image/png'); }; }, [hero]); await p.waitForTimeout(500); return p; };
  const save = (n, d) => fs.writeFileSync(`${S}/shots/r251-${n}.png`, Buffer.from(d.split(',')[1], 'base64')), shut = async (p) => { errs.push(...await p.evaluate('(HS.ERRS || []).map((e) => JSON.stringify(e).slice(0, 200))')); await p.close(); };
  if (PARTS.includes('both') || PARTS.includes('die')) {
    const p = await open(), L = (await p.evaluate((W1) => Object.keys(MON).filter((id) => { const d = MON[id]; return SPR[d.sheet] && d.attacks.length && !d.past && !d.rival && (W1 ? !!(d.warden || d.boss) : !(d.warden || d.boss)); }), WARD)).filter((id, i) => (IDS.length ? IDS.includes(id) : i % PN === PK));
    console.log(L.length, 'foes', L.join(' '));
    for (const id of L) for (const what of PARTS.filter((q) => q === 'both' || q === 'die')) {
      const n = what === 'die' ? 1 : await p.evaluate((id) => MON[id].attacks.length, id);
      for (let k = 0; k < n; k++) { const r = await p.evaluate(async ([id, k, what, WARD]) => {
        const next = () => new Promise((ok) => requestAnimationFrame(ok)), D = WARD ? 95 : 62, box = [WARD ? 330 : 230, WARD ? 170 : 130]; enemies.length = 0; hazards.length = 0; shots.length = 0; parts.length = vparts.length = falls.length = gibs.length = 0; player.x = P0[0]; player.y = P0[1]; player.iframes = 1e9; if (WARD) wardenArt(id);
        const E = [-1, 1].map((s) => { const e = spawnMonster(id, player.x + s * D, player.y, {}); Object.assign(e, { state: 'move', spawnDelay: 0, asleep: false, awake: true, face: -s, speedK: 0, hp: 1e9, maxHp: 1e9, cds: (e.cds || []).map(() => 99), affixes: [], ...(WARD ? { boss: true } : null) }); return e; }); if (WARD) wardenSlain = () => {}; for (let q = 0; q < 6; q++) await next();
        const a = MON[id].attacks[k], out = [], t0 = game.time;
        if (what === 'die') { for (const e of E) { e.x = player.x + (e === E[0] ? -D : D); e.face = e === E[0] ? 1 : -1; e.hp = 1; } const R = Math.random; Math.random = () => 0.5; for (const e of E) hurtEnemy(e, 50, false, 0, 0, {}); Math.random = R; }
        else for (const e of E) { const s = e === E[0] ? 1 : -1; e.atk = a; e.state = 'windup'; e.t = 0; e.face = s; e.ang = s > 0 ? 0 : Math.PI; e.tx = player.x; e.ty = player.y; if (a.open) e.openA = openWay(e.x, e.y); }
        const w = what === 'die' ? 0 : windOf(E[0]), at = what === 'die' ? (WARD ? [0.1, 0.5, 1, 1.6, 2.2, 3, 4, 5] : [0.05, 0.15, 0.3, 0.45, 0.65, 0.9, 1.3, 2]) : [w * 0.5, w * 0.95, w + 0.04, w + 0.1, w + 0.2, w + 0.35, w + 0.6, w + 1];
        for (const t of at) { while (game.time - t0 < t) { await next(); for (const e of E) if (!e.dead && what !== 'die' && e.state === 'move') { e.vx = e.vy = 0; } } out.push(snap(player.x, player.y, box)); }
        for (const e of E) e.dead = true; return [a ? a.type : '', row(out)]; }, [id, k, what, WARD]); save(what === 'die' ? `die-${id}` : `both-${id}-${k}-${r[0]}`, r[1]); } }
    await shut(p);
  }
  if (PARTS.includes('never')) {
    const p = await open(process.env.HERO || 'saint'), ev = (f, a) => p.evaluate(f, a), bad = [], [gw, gh] = await ev(() => [W, H]), tap = async (r) => { await p.mouse.click((r.x + r.w / 2) * VW / gw, (r.y + r.h / 2) * VH / gh); await p.waitForTimeout(260); }, shot = (n) => p.screenshot({ path: `${S}/shots/r251-never-${n}.png` });
    if (process.env.TEXT) await ev((t) => { (SAVE.opt ||= {}).text = t; }, process.env.TEXT); const chk = async (n) => { await p.waitForTimeout(200); const t = await ev(() => HS.textProblems()); if (t.length) bad.push(n, ...t.slice(0, 3).map((q) => JSON.stringify(q).slice(0, 160))); };
    await ev(() => { SAVE.woundMark = {}; game.state = 'autow'; }); await p.waitForTimeout(300); await chk('auto'); await shot('auto'); await tap(await ev(() => autoWinLayout().row(6))); if (await ev(() => game.state) !== 'never') bad.push('the row does not open it');
    let names = 0; for (let t = 0; t < 3; t++) { await tap(await ev((t) => neverLayout().tabs[t], t)); for (;;) { const L = await ev(() => { const L = neverLayout(); return { n: L.list.length, id: L.list[0].id, c: L.cell(0), next: L.next, page: game.never.page, pages: L.pages }; }); names += L.n; await tap(L.c); if (await ev((id) => SAVE.woundMark[id], L.id) !== -1) bad.push(`tap ${L.id}`); await chk(`tab ${t} page ${L.page}`); await shot(`${t}-${L.page}`); if (L.page >= L.pages - 1) break; await tap(L.next); } }
    if (names !== await ev(() => neverList().length)) bad.push('not every Wound is on a page'); await ev(() => { game.state = 'autow'; }); await chk('auto with marks'); await shot('auto2');
    const r = await ev(() => { const out = { took: 0, open: 0, none: 0, wrong: [] }, own = neverList(), M = SAVE.woundMark = {}; own.forEach((w, i) => { if (i % 3) M[w.id] = -1; }); autoW().on = true; autoW().stop = false; autoW().reroll = false; const go = (auto) => { game.run.auto = auto; game.run.wounds = {}; game.run.pending = 1; game.state = 'play'; openStigmata(); if (game.state === 'stig') { out.open++; if (!game.stig.cards.every((c) => M[c.id] < 0)) out.wrong.push('opened too soon'); game.state = 'play'; game.stig = null; } else { const got = Object.keys(game.run.wounds); if (!got.length) out.none++; else if (M[got[0]] < 0) out.wrong.push(got[0]); else out.took++; } }; for (let i = 0; i < 150; i++) go(false); for (let i = 0; i < 150; i++) go(true); return out; }); console.log('level-ups', JSON.stringify(r)); if (r.wrong.length || !r.open || !r.none) bad.push('level-ups');
    await ev(() => { game.run.auto = false; for (const w of neverList()) SAVE.woundMark[w.id] = -1; game.run.wounds = {}; game.run.pending = 1; game.state = 'play'; openStigmata(); }); await p.waitForTimeout(900); await chk('all never'); await shot('stig'); await tap(await ev(() => stigButtons().auto)); if (await ev(() => game.state !== 'play' || game.run.pending)) bad.push('TAKE NONE');
    console.log('never pick: Wounds', names, 'bad', bad.length, bad.slice(0, 8)); await shut(p);
  }
  if (PARTS.includes('dash')) for (const hero of ['saint', 'mendicant', 'anchoress', 'smith', 'sling'].filter((h) => !IDS.length || IDS.includes(h))) {
    const p = await open(hero); await p.evaluate(([halo, skin, set]) => { updateCrossbow = bow0; SAVE.looks = { ...(SAVE.looks || {}), halo }; if (skin) SAVE.pskin = skin; if (set) { for (const s of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary']) SAVE.equip[s] = { ...makeItem(s, 4, 'X', null, 20), set }; applyGear(); } }, [process.env.HALO || 'rose', process.env.SKIN || '', process.env.SET || '']);
    for (const f of [1, -1]) { const d = await p.evaluate(async (f) => { const next = () => new Promise((ok) => requestAnimationFrame(ok)); player.x = P0[0] - f * 60; player.y = P0[1]; player.face = f; input.mx = f; input.my = 0; player.dashes = 3; for (let q = 0; q < 14; q++) await next(); const L = []; startDash(player); for (let q = 0; q < 10; q++) { await next(); await next(); L.push(snap(player.x, player.y, [110, 110])); } input.mx = 0; return row(L); }, f); save(`dash-${hero}-${f > 0 ? 'right' : 'left'}`, d); await p.waitForTimeout(500); }
    await shut(p);
  }
  console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
