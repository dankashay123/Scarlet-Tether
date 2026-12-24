// Round 209: node tools/tests/round209.cjs <outDir> [WxH] [parts] [ids]
// parts: stats (each of the 32 gem stats against the same blow without it), drops (gems by Station and source, the first
// Warden, a full pouch, fusing, recutting), page (the bag's GEMS tab in every state, with text checks), ground (a gem of
// each rarity lying on the floor and the shield on the health bar). HERO= picks the class.
const { chromium } = require('/opt/node-tools/node_modules/playwright'), fs = require('fs');
const out = process.argv[2] || '.', [w, h] = (process.argv[3] || '844x390').split('x').map(Number), parts = (process.argv[4] || 'stats,drops,page,ground').split(','), arg = process.argv[5] || '';
fs.mkdirSync(`${out}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const hero = process.env.HERO || 'saint', shot = (n) => p.screenshot({ path: `${out}/shots/r209-${n}-${hero[0]}.png` });
  const open = async (q) => { await p.goto(`http://localhost:8123/${q}`); await p.waitForFunction(() => window.HS && HS.game && HS.player, null, { timeout: 40000 }); await p.waitForTimeout(400); await p.evaluate((hero) => { HS.tut.on = false; HS.game.dialog = null; HS.game.banner = null; HS.SAVE.hero = hero; HS.applyGear(); }, hero); };
  const text = async (n) => { const t = await p.evaluate(() => HS.textProblems()); if (t.length) { console.log('TEXT', n, t.length, JSON.stringify(t).slice(0, 400)); process.exitCode = 1; } };
  if (parts.includes('stats')) {
    await open('?run'); const r = await p.evaluate(`(() => {
      const G = game, P = player, out = {}; G.state = 'pause'; enemies.length = 0; SAVE.opts = { ...(SAVE.opts || {}), gore: 'off' };
      const only = (id) => { SAVE.gems = id ? [{ u: 'x', c: GEM_STATS[id].c, r: 0, s: [[id, 100]] }] : []; SAVE.gsock = [null, null, null, null]; if (id) SAVE.gsock[GEM_STATS[id].c] = 'x'; applyGear(); };
      const R0 = Math.random; let rnd = 0.5; const still = (f) => { Math.random = () => rnd; try { return f(); } finally { Math.random = R0; } };
      const foe = (dx = 60, o = {}) => { const e = spawnMonster(Object.keys(MON)[0], P.x + dx, P.y, { room: 0, ...o }); e.state = 'move'; e.maxHp = e.hp = o.hp || 1e6; e.spawnDelay = 0; return e; };
      const hit = (e, rite) => still(() => { const a = e.hp, H = HIT_BOLT; HIT_RITE = rite || null; HIT_BOLT = !rite; hurtEnemy(e, 1000, false, 0, 0, 0, { kind: rite ? 'rite' : 'bolt' }); HIT_BOLT = H; HIT_RITE = null; return a - Math.max(0, e.hp); });
      const ready = () => { enemies.length = 0; nums.length = 0; drops.length = 0; G.fervor = 0; P.penance = 0; P.hp = P.maxHp; P.owed = []; P.veil = 0; P.gemNear = 0; P.gemHitT = G.time; P.charges = 2; P.iframes = 0; P.grudge = null; P.pairT = 0; P.riteN = 0; G.run.clock = 0; G.run.troph = 0; P.rallyT = 0; input.mx = input.my = 0; P.dashT = 0; P.rainT = 0; G.warden = null; };
      const cmp = (id, f) => { only(null); ready(); const a = f(); only(id); ready(); const b = f(); out[id] = [Math.round(a * 100) / 100, Math.round(b * 100) / 100, a ? Math.round((b / a - 1) * 1000) / 10 + '%' : '']; };
      const blow = (how) => { P.iframes = 0; P.dashStart = -9; P.hp = P.maxHp; const e = foe(40), a = P.hp + 0; still(() => damagePlayer(e, 10, [[P.x, P.y]], how)); return a - P.hp; };
      cmp('lone', () => hit(foe()));
      cmp('press', () => { for (let k = 0; k < 9; k++) foe(50); P.gemT = 0; gemTick(0.01); return hit(enemies[0]); });
      cmp('grudge', () => { const e = foe(); P.grudge = e; return hit(e); });
      cmp('opening', () => { const e = foe(); e.state = 'windup'; return hit(e); });
      cmp('spent', () => { P.charges = 0; return hit(foe()); });
      cmp('toil', () => { G.run.clock = 700; return hit(foe()); });
      cmp('onrun', () => { input.mx = 1; const v = hit(foe()); input.mx = 0; return v; });
      cmp('spill', () => { const o = foe(100), e = foe(60, { hp: 100 }); hit(e); G.state = 'play'; for (let k = 0; k < 6; k++) update(0.03); G.state = 'pause'; return 1e6 - o.hp; });
      const rt = riteOf('m1').id, r2 = riteOf('m2').id;
      cmp('soaked', () => { const e = foe(); hit(e, rt); return hit(e); });
      cmp('firsthit', () => hit(foe(), rt));
      cmp('pair', () => { P.m1cd = P.m2cd = 1; P.castR = null; rubricCast(rt, 'm1'); rubricCast(r2, 'm2'); return hit(foe(), r2); });
      cmp('overflow', () => { G.fervor = 100; still(() => addFervor(10)); return P.penance; });
      cmp('harvest', () => { G.fervor = 0; const e = foe(60, { hp: 50 }); hit(e, rt); return P.penance; });
      cmp('hizeal', () => { G.fervor = 80; P.m1cd = 10; updateAbilities(1); return 10 - P.m1cd; });
      cmp('dodgepen', () => { perfectDodge(); return P.penance; });
      cmp('fourth', () => { for (let k = 0; k < 4; k++) { P.m1cd = 10; rubricCast(rt, 'm1'); } return P.m1cd; });
      cmp('owed', () => blow('swipe')); { only('owed'); ready(); const a = blow('swipe'); G.state = 'play'; const h = P.hp; for (let k = 0; k < 50; k++) gemTick(0.1); G.state = 'pause'; out.owedLater = [Math.round(h - P.hp), P.owed.length, 'paid after ' + Math.round(a) + ' at once']; }
      cmp('veil', () => { for (let k = 0; k < 60; k++) gemTick(0.1); const v = P.veil; blow('swipe'); return P.maxHp - P.hp + 0.0001 * v; });
      cmp('rally', () => { blow('swipe'); const a = P.hp; hit(foe(60, { hp: 10 })); hit(foe(60, { hp: 10 })); return P.hp - a; });
      cmp('shots', () => blow('shot')); cmp('rested', () => { P.gemHitT = -99; return blow('swipe'); });
      cmp('miss', () => { rnd = 0.05; const v = blow('swipe'); rnd = 0.5; return v; });
      cmp('trophy', () => { for (let k = 0; k < 12; k++) hit(foe(60, { hp: 10, tier: 'rare' })); return P.maxHp; });
      cmp('through', () => { const e = foe(0); G.state = 'play'; startDash(P, { dir: 0 }); for (let k = 0; k < 8; k++) update(0.016); G.state = 'pause'; P.iframes = 0; P.dashStart = -9; P.hp = P.maxHp; P.dashT = 0; P.dashStart = -9; const a = P.hp; still(() => damagePlayer(e, 10, [[P.x, P.y]], 'swipe')); return a - P.hp; });
      cmp('reach', () => { drops.push({ kind: 'gold', amount: 1, x: P.x + 90, y: P.y, z: 0, vx: 0, vy: 0, vz: 0, t: 2 }); G.state = 'play'; for (let k = 0; k < 14; k++) update(0.016); G.state = 'pause'; return drops.length ? Math.round(90 - Math.abs(drops[0].x - P.x)) : 90; });
      cmp('wisdom', () => { const a = SAVE.lxp || 0, l = saintLv(); gainSaintXp(10); return (SAVE.lxp || 0) - a; });
      cmp('tolls', () => { const T0 = G.toll; T0.done = false; T0.v = 0; T0.max = 1e4; addToll({ tier: 'elite', type: 'x' }); const v = T0.v; T0.v = 0; return v; });
      cmp('calm', () => { P.gemT = 0; const x = P.x, y = P.y; G.state = 'play'; for (let k = 0; k < 10; k++) { keys.add('KeyD'); update(0.016); } keys.delete('KeyD'); G.state = 'pause'; const d = Math.hypot(P.x - x, P.y - y); P.x = x; P.y = y; return d; });
      cmp('haggle', () => sellFor(3));
      cmp('twice', () => { rnd = 0.1; const a = embers(); drops.push({ kind: 'ember', x: P.x, y: P.y, z: 0, vx: 0, vy: 0, vz: 0, t: 2 }); G.state = 'play'; still(() => { for (let k = 0; k < 6; k++) update(0.016); }); G.state = 'pause'; rnd = 0.5; return embers() - a; });
      cmp('chest', () => { rnd = 0.3; still(() => openChest({ x: P.x, y: P.y, r: { id: 0 } }, {})); rnd = 0.5; const n = drops.filter((d) => d.kind === 'item').length; drops.length = 0; return n; });
      cmp('vein', () => { let n = 0; SAVE.gemsSeen = 5; drops.length = 0; G.run.df = DIFF[5]; for (let k = 0; k < 4000; k++) maybeGem(P.x, P.y, 0.3); n = drops.length; drops.length = 0; return n; });
      return out; })()`);
    console.table(r); const flat = Object.entries(r).filter(([k, v]) => k !== 'owedLater' && Math.abs(v[0] - v[1]) < 1e-6).map(([k]) => k); console.log('stats that change nothing:', flat.join(' ') || 'none'); if (flat.length) process.exitCode = 1;
  }
  if (parts.includes('drops')) {
    await open('?run'); console.log(JSON.stringify(await p.evaluate(`(() => { const o = {}, D0 = game.run.diff; SAVE.gemsSeen = 1;
      for (const n of [2, 6, 12, 20, 30]) for (const [nm, L] of [['plain', 1], ['warden', 2]]) { const c = [0, 0, 0, 0, 0]; for (let k = 0; k < 20000; k++) c[gemRarity(n, L)]++; o[n + nm] = c.map((v) => Math.round(v / 20) / 10).join(' '); }
      SAVE.gems = []; SAVE.gsock = null; for (let k = 0; k < 70; k++) pickGem(gemMake(Math.min(4, k % 5), k % 4)); o.full = gems().length; o.set = gsock().filter(Boolean).length;
      const twin = new Set(gems().map((q) => q.u)).size; o.unique = twin; const bad = gems().filter((q) => new Set(q.s.map((s) => s[0])).size !== q.r + 1 || q.s.some((s) => GEM_STATS[s[0]].c !== q.c)).length; o.bad = bad;
      SAVE.gems = [0, 1, 2].map(() => gemMake(1, 2)); SAVE.gsock = null; const f = gemFuse(gems()[0]); o.fuse = [f.r, f.s.length, gems().length]; SAVE.embers = 50; const s0 = f.s[0][0]; gemRecut(f, 0); o.recut = [embers(), new Set(f.s.map((s) => s[0])).size]; return o; })()`), null, 1));
  }
  if (parts.includes('page')) {
    await open('?town'); await p.evaluate(`(() => { let sd = 7; const R = Math.random; Math.random = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let c = 0; c < 4; c++) for (let r = 0; r < 5; r++) for (let k = 0; k < (c === 3 ? 1 : r === 4 ? 1 : 3); k++) gems().push(gemMake(r, c)); for (const c of [0, 1, 2]) gsock()[c] = gems().filter((q) => q.c === c)[[12, 6, 9][c]].u; Math.random = R; applyGear(); SAVE.embers = 400; })()`);
    const S = { set: 'openInventory(); hubGo("gems"); game.inv.gc = 0; game.inv.gu = null', loose: 'game.inv.gu = gems().find((q) => q.c === 0 && q.r === 3).u; game.inv.gi = 1', grave: 'game.inv.gc = 2; game.inv.gu = gems().find((q) => q.c === 2 && q.r === 4 && !gemUsed(q)).u; game.inv.gi = null', amber: 'game.inv.gc = 3; game.inv.gu = null' };
    for (const c of [0, 1, 2, 3]) { S['long' + c] = `game.inv.gc = ${c}; game.inv.gAll = false; { const L0 = gemPool(${c}).sort((a, b) => GEM_STATS[b].text(99).length - GEM_STATS[a].text(99).length).slice(0, 5); const q = { u: 'L${c}', c: ${c}, r: 4, s: L0.map((k) => [k, 100]) }; gems().push(q); game.inv.gu = q.u; }`; S['all' + c] = 'game.inv.gAll = true'; }
    S.empty = 'SAVE.gems = []; SAVE.gsock = null; applyGear(); game.inv.gc = 2; game.inv.gAll = false; game.inv.gu = null';
    for (const [n, js] of Object.entries(S)) { await p.evaluate(js); await p.waitForTimeout(220); await shot(`page-${n}`); await text(n); }
  }
  if (parts.includes('ground')) {
    await open('?run'); await p.evaluate(`(() => { game.state = 'play'; DEV.god = true; enemies.length = 0; for (let k = 0; k < 5; k++) drops.push({ kind: 'gem', gem: gemMake(k, k % 4), x: player.x - 110 + k * 55, y: player.y - 62, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }); const q = { u: 'v', c: 2, r: 0, s: [['veil', 100]] }; SAVE.gems = [q]; SAVE.gsock = [null, null, 'v', null]; applyGear(); player.veil = player.maxHp * 0.14; })()`); await p.waitForTimeout(900); await shot('ground');
  }
  if (parts.includes('where')) { // every WHERE TO FIND page, for a new Saint and an old one, and the button on each window
    for (const [tag, cl] of [['new', -1], ['old', 17]]) { await open('?town'); await p.evaluate(`SAVE.cleared = ${cl}; SAVE.gemsSeen = ${cl > 0}; openInventory(); 0`);
      for (const k of await p.evaluate('WHERE_ALL')) { await p.evaluate(`game.where = { topic: '${k}', first: null, pg: 0 }`); await p.waitForTimeout(70); await shot(`where-${tag}-${k}`); await text(`where-${tag}-${k}`); const n = await p.evaluate('wherePages(whereGeo()).length'); if (n > 1) { await p.evaluate('game.where.pg = 1'); await p.waitForTimeout(70); await text(`where-${tag}-${k}-2`); console.log(tag, k, 'pages', n); } }
      await p.evaluate('game.where = null'); }
    // Every window that has the button: it is there, it opens the right page, and BACK returns to the window.
    const P = { gear: 'openInventory(); game.inv.tab = 0', items: 'openInventory(); game.inv.tab = 1', ingr: 'openInventory(); game.inv.tab = 2', rub: 'openInventory(); game.inv.tab = 3', pets: 'openInventory(); game.inv.tab = 4', gems: 'openInventory(); game.inv.tab = 5', rites: "hubEnter(); game.state = 'rites'", talents: "hubEnter(); game.state = 'canonry'; game.talTab = 0", calling: "hubEnter(); game.state = 'canonry'; game.talTab = 3", forge: 'openForge(); game.forge.tab = 0', affix: 'openForge(); game.forge.tab = 1', buy: 'openForge(); game.forge.tab = 3', ench: 'openEnchant()', altar: "game.state = 'altar'", stall: 'openShop()', shop: "openStore(0, 'play')", packs: "openStore(2, 'play')", ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((k) => ['codex' + k, `openCodex(${k}, 'play'); game.codex.sel = 1`])) };
    for (const [k, js] of Object.entries(P)) { await p.evaluate(`game.where = null; game.state = 'play'; ${js}; 0`); await p.waitForTimeout(160); await shot(`btn-${k}`); await text(`btn-${k}`);
      const r = await p.evaluate(`(() => { const b = WHERE_BTNS[0]; if (!b) return 'NO BUTTON'; const st = game.state; onTap(b.x + b.w / 2, b.y + b.h / 2); const t = game.where && game.where.topic, Q = whereGeo(); if (game.where) onTap(Q.close.x, Q.close.y); return t + (game.state === st && !game.where ? '' : ' DOES NOT RETURN'); })()`); console.log('button', k, r); }
  }
  if (parts.includes('trade')) { // round 209: the Enchanter's trade
    await open('?town'); await p.evaluate(`(() => { const a = ingrs(); for (let i = 0; i < a.length; i++) a[i] = i % 5 === 0 ? 4 : i % 3 === 0 ? 1 : 0; SAVE.gold = 9e4; openEnchant(); game.ench.sel = 1; })()`); await p.waitForTimeout(300); await shot('trade-card'); await text('trade-card');
    const tapAt = (r) => p.evaluate(`onTap(${r}.x + 4, ${r}.y + 4)`); const say = () => p.evaluate(`JSON.stringify({ swap: game.ench.swap && { i: game.ench.swap.i, paid: swapPaid(game.ench.swap) }, ask: !!game.ask, have: ingrs().reduce((a, b) => a + b, 0), got: ingrs()[4] })`);
    await tapAt('enchChip(featLayout(), 1)'); await p.waitForTimeout(200); await shot('trade-open'); await text('trade-open'); console.log('open', await say());
    await tapAt('swapGeo().fill'); await p.waitForTimeout(200); await shot('trade-paid'); await text('trade-paid'); console.log('spares', await say()); await tapAt('swapGeo().go'); console.log('done', await say());
    await p.evaluate(`game.ench.sel = ENCHANTS.findIndex((E) => E.rare)`); await tapAt('enchChip(featLayout(), 0)'); for (const j of [0, 1, 2, 3, 4, 5, 6, 7, 8]) await tapAt(`swapGeo().at(${j})`); await p.waitForTimeout(200); await shot('trade-rare'); await text('trade-rare'); console.log('rare', await say()); await tapAt('swapGeo().go'); await p.waitForTimeout(200); await shot('trade-ask'); console.log('asks', await say());
    await p.evaluate(`game.ask = null; game.ench.swap = { i: 4, use: {}, pg: 0 }; SAVE.ingr = []`); await p.waitForTimeout(200); await shot('trade-none'); await text('trade-none');
  }
  console.log('errors', errs.length, errs.slice(0, 3)); if (errs.length) process.exitCode = 1; await b.close();
})();
