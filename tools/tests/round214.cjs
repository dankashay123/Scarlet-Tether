// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round214.cjs <outDir> [WxH] [parts]   parts: deck (the omens page: lay, swap, take back, ranks, text), cards
// (every card at work in a descent, the readings, a resumed run, the second Warden), drop (which Warden gives which card, copies, pity),
// rites (what each rite leaves on the foes it hits, that all its text fits its page),
// wall (the Offering Wall: the page, leaving pieces, what a row gives, milestones, the pieces on the wall)
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), path = require('path');
const OUT = path.join(process.argv[2] || '.', 'shots'); fs.mkdirSync(OUT, { recursive: true });
const [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'deck,cards,drop,rites,wall').split(',');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: VW, height: VH } })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction(() => window.HS && HS.room); await p.waitForTimeout(700);
  const ev = (f, a) => p.evaluate(f, a), wait = (ms) => p.waitForTimeout(ms), shot = (n) => p.screenshot({ path: path.join(OUT, `${n}_${VW}.png`) });
  const bad = []; const ok = (c, s) => { console.log(`${c ? 'ok  ' : 'BAD '} ${s}`); if (!c) bad.push(s); };
  const text = async (n) => { const t = (await ev(() => HS.textProblems())).filter((q) => !/^UNEVEN [\d.]+: "\d+" \/ "\d+"$/.test(q)); if (t.length) { console.log('  text', n, JSON.stringify(t).slice(0, 500)); bad.push(`text ${n}`); } };
  await ev(`SAVE.story = 10; SAVE.homecoming = SAVE.ending = 1; SAVE.cleared = 20; SAVE.lvl = 60; SAVE.gold = 500; SAVE.autoPlay = false; SAVE.vowSel = []; game.state = 'play'; persist(); 0`);
  const go = async (ids, o = {}) => { await ev(`tut.on = false; SAVE.deck = Object.fromEntries(CARDS.map((c) => [c.id, ${o.n || 1}])); SAVE.omenSel = ${JSON.stringify(ids)}; Object.assign(game, { nextSeed: ${o.seed || 77}, nextMap: '${o.map || 'rooms'}', nextStory: null, nextRegion: null }); game.descent = { i: ${o.i ?? 11}, stratum: ${o.st || 1} }; beginDescent(${o.i ?? 11}); 0`); await wait(200); await p.waitForFunction(() => HS.game.state === 'play' && HS.game.scene === 'wound' && HS.player, null, { timeout: 40000 }); await wait(250); await ev(`DEV.god = true; 0`); };
  const tapCard = (id) => ev(`(() => { const G0 = deckLayout(), c = G0.cell(CARD_BY['${id}'].i); deckTap(c.x + 9, c.y + 20); return omenSel().join(); })()`);
  if (PARTS.includes('deck')) {
    await ev(`SAVE.deck = {}; SAVE.omenSel = []; openDescent(); 0`); await wait(300); await shot('panel_none'); await text('panel');
    await ev(`openDeck(); 0`); await wait(300); await shot('deck_first'); await text('first'); ok(await ev(`cardsHeld() === 6`), 'six cards at the start');
    ok(await tapCard('long') === '', 'a card not found cannot be laid'); await wait(200); await shot('deck_lack'); await text('lack');
    await ev(`SAVE.deck = Object.fromEntries(CARDS.map((c, i) => [c.id, [1, 3, 6, 2][i % 4]])); 0`);
    ok(await tapCard('iron') === 'iron' && await tapCard('swift') === 'iron,swift' && await tapCard('gems') === 'iron,swift,gems', 'three cards laid'); await wait(300); await shot('deck_three'); await text('three');
    ok(await ev(`readingOf(omenSel())`) === 'nail', 'three nails read'); ok(await tapCard('embers') === 'iron,swift,embers', 'a gift takes the place of the other gift'); ok(await tapCard('wrath') === 'iron,swift,embers', 'a fourth card is refused');
    ok(await ev(`(() => { const s = deckLayout().slot(0); deckTap(s.x + 5, s.y + 20); return omenSel().join(); })()`) === 'swift,embers', 'a tap on a laid card takes it back');
    await tapCard('embers'); await tapCard('long'); ok(await tapCard('short') === 'swift,short', 'the short road takes the place of the long one');
    // The longest texts together, and every pair of card and place.
    for (const L of [['curses', 'twice', 'hallowed'], ['long', 'short', 'gold'], ['dark', 'wrath', 'learning'], ['meeting', 'restless', 'embers'], ['house', 'hidden', 'glass'], ['restless', 'twice', 'gold']]) { await ev(`SAVE.omenSel = ${JSON.stringify(L)}; 0`); await wait(120); await text(L.join()); }
    await shot('deck_bells'); await ev(`deckTap(-1, -1); 0`); await wait(300); ok(await ev(`game.state`) === 'descent', 'back to the Descent panel'); await shot('panel_three'); await text('panel three');
    await ev(`openWhere ? 0 : 0`).catch(() => {}); await ev(`SAVE.omenSel = []; game.state = 'play'; 0`);
  }
  if (PARTS.includes('cards')) {
    const look = () => ev(`(() => { const D = curDiff(), T0 = HS.room; return { rooms: T0.rooms.length, foes: HS.enemies.length, chests: T0.rooms.filter((r) => r.type === 'treasury').length, rare: !!T0.rare, meet: !!(T0.trade || T0.captive), gold: D.gold, drop: D.drop, hp: D.hp, dmg: D.dmg, floor: T0.solid.reduce((a, r) => a + r.filter((v) => !v).length, 0), pend: game.run.pending }; })()`);
    for (const map of ['rooms', 'open']) { await go([], { map }); const A = await look(); const D = {}; for (const id of ['long', 'short', 'house', 'hidden', 'meeting', 'restless']) { await go([id], { map }); D[id] = await look(); }
      console.log(map, JSON.stringify(A)); for (const k in D) console.log('  ', k, JSON.stringify(D[k]));
      ok(D.long.floor > A.floor * 1.1, `${map}: the long road is longer`); ok(D.short.floor < A.floor * 0.85 && D.short.floor > A.floor * 0.4, `${map}: the short road is shorter`); ok(D.house.chests === A.chests + 2, `${map}: two more treasure rooms`); ok(D.hidden.rare, `${map}: a rare room`); ok(D.meeting.meet, `${map}: somebody is there`); ok(D.restless.foes > A.foes * 1.15, `${map}: more foes`); }
    await go(['dark']); await wait(600); await shot('dark'); await go(['iron', 'wrath', 'gold'], { n: 6 }); const Q = await look(); console.log('   pay', JSON.stringify(Q)); ok(Math.abs(await ev(`omenV('gold')`) - 45) < 1, 'a purse at rank III beside two of the dead gives 45%');
    await go(['wrath', 'curses', 'glass']); ok(await ev(`game.run.pending`) === 3, 'three candles: three Wounds'); 
    ok(await ev(`(() => { let a = 0, b = 0; const h = omenV('glass'); drops.length = 0; for (let i = 0; i < 4000; i++) maybePane(0, 0, 0.1); a = drops.length; drops.length = 0; game.run.omens = []; for (let i = 0; i < 4000; i++) maybePane(0, 0, 0.1); b = drops.length; drops.length = 0; return h === 200 && a > b * 2.4 && a < b * 3.7; })()`), 'glass drops three times as often');
    await go(['iron', 'swift', 'hallowed']); ok(await ev(`(() => { const f = () => { let n = 0; for (let i = 0; i < 60000; i++) { const q = rollItem(2); if (q.ri >= 3) n++; } return n; }; const a = f(); game.run.omens = []; return a / f(); })()`).then((k) => { console.log('   hallowed x', k); return k > 1.3 && k < 1.95; }), 'more Hallowed and set pieces');
    await go(['restless', 'twice', 'learning']); ok(await ev(`(() => { drops.length = 0; const e = HS.enemies.find((q) => q.tier === 'elite' && !q.minion && !q.dead); if (!e) return false; killEnemy(e, 1, 0); return drops.some((d) => d.kind === 'ember'); })()`), 'three bells: an elite drops an Emberstone');
    ok(await ev(`(() => { const a = SAVE.lxp, l = SAVE.lvl; gainSaintXp(10); return SAVE.lvl === l && Math.abs(SAVE.lxp - a - 10 * 1.6) < 0.1; })()`), 'the book: 60% more experience');
    // Two crowns, with a resume between them.
    const kill = async () => { await ev(`game.toll.v = game.toll.max; game.toll.done = true; if (!game.warden) spawnWarden(); 0`); await p.waitForFunction(() => { const g = HS.game; return g.warden && !g.warden.dead && !(g.warden.spawnDelay > 0); }, null, { timeout: 30000 }); await wait(900); const t = await ev(`game.warden.type`); await ev(`(() => { const e = game.warden; e.hp = 1; killEnemy(e, 1, 0); return 0; })()`); return t; };
    const w1 = await kill(); await wait(1500); ok(!(await ev(`!!game.waystone`)) && await ev(`game.run.second`) === 1, 'no Waystone after the first'); await shot('crown_gap'); await ev(`game.run.pending = 0; if (game.state !== 'play') game.state = 'play'; 0`);
    await p.waitForFunction(() => HS.game.warden && !HS.game.warden.dead, null, { timeout: 30000 }).catch(() => {}); const w2 = await ev(`game.warden && game.warden.type`); ok(w2 && w2 !== w1, `a second Warden rises (${w1}, ${w2})`);
    await ev(`snapRun(); game.resumeRun = SAVE.suspend; SAVE.suspend = null; Object.assign(game, { nextDiff: 11, nextStratum: 1, nextOmens: game.resumeRun.omens, state: 'loading', loadT: 0, loadOdds: ODDS[0] }); 0`); await wait(300); await p.waitForFunction(() => HS.game.state === 'play', null, { timeout: 40000 });
    ok(await ev(`game.run.omens.join() === 'restless,twice,learning' && game.run.second === 1 && game.run.cardR.twice === 1`), 'a resumed run keeps its cards'); await kill(); await wait(2500); ok(await ev(`!!game.waystone`), 'the Waystone after the second');
  }
  if (PARTS.includes('drop')) {
    await go([]); const R = await ev(`(() => { SAVE.deck = {}; SAVE.cardDry = 0; const out = []; for (const c of CARDS) if (c.from) { drops.length = 0; maybeCard({ def: MON[c.from], type: c.from, x: 0, y: 0 }); out.push(drops.length === 1 && drops[0].id === c.id); pickCard(c.id); } drops.length = 0; const all = cardsHeld(); let n = 0; for (let i = 0; i < 4000; i++) { maybeCard({ def: MON.cardinal, type: 'cardinal', x: 0, y: 0 }); } n = drops.length; const own = drops.filter((d) => d.id === 'long').length; SAVE.deck = Object.fromEntries(CARDS.map((c) => [c.id, 6])); drops.length = 0; for (let i = 0; i < 40; i++) maybeCard({ def: MON.cardinal, type: 'cardinal', x: 0, y: 0 }); const em = drops.every((d) => d.kind === 'ember'); drops.length = 0; return { first: out.every(Boolean), all, share: n / 4000, own: own / n, em }; })()`);
    console.log('   ', JSON.stringify(R)); ok(R.first && R.all === 18, 'each Warden gives its own card first'); ok(R.share > 0.4 && R.share < 0.5, 'copies come at a bit under half of the kills'); ok(R.em, 'a whole deck: Emberstones');
    await ev(`SAVE.deck = {}; SAVE.deckSeen = 0; for (const [i, id] of ['long', 'twice', 'gems'].entries()) drops.push({ kind: 'card', id, x: player.x - 60 + i * 60, y: player.y + 44, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }); 0`); await wait(500); await shot('drop'); await ev(`pickCard('long'); 0`); await wait(300); await shot('drop_toast'); await text('toast');
  }
  if (PARTS.includes('rites')) {
    for (const h of ['saint', 'mendicant', 'anchoress']) {
      const miss = await ev(`(() => { SAVE.hero = '${h}'; SAVE.lvl = 60; const out = [], t0 = text; let L = []; openRites('play'); text = function (s, ...a) { L.push(String(s)); return t0(s, ...a); }; try { for (const sl of ['m1', 'm2', 'pen']) for (const q of riteList(sl)) { riteSave()[sl] = q.id; game.riteFocus = sl; L = []; render(); if (!L.some((z) => /^RANK 1|^Rank 1/.test(z))) out.push(q.id); } } finally { text = t0; } return out; })()`);
      ok(!miss.length, `${h}: every rite's page fits (${miss.join()})`); await text(`rites ${h}`); }
    await wait(200); await shot('rites'); await ev(`SAVE.hero = 'saint'; game.state = 'play'; 0`); await go([]);
    const R = await ev(`(() => { applyGear(true); const P = player, mk = (x) => { const e = spawnMonster('risen', P.x + x, P.y, { room: game.curRoom.id }); e.spawnDelay = 0; e.state = 'move'; e.hp = e.maxHp = 1e6; return e; }, out = {}; for (const e of enemies) e.dead = true; const a = mk(40), b2 = mk(60);
      const hit = (e, r, o = {}) => { HIT_RITE = r; const h = e.hp; hurtEnemy(e, 100, false, 0, 0, 0, o); HIT_RITE = null; return h - e.hp; }, av = (f, n = 200) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; };
      G.crit = 0; const plain = av(() => hit(a, 'step')); G.crit = 40; const crit = av(() => hit(a, 'step'), 600); out.crit = crit / plain;
      G.crit = 0; const dry = av(() => hit(a, null)); hit(a, 'water'); out.soak = av(() => hit(a, null)) / dry; a.soakT = 0;
      a.bound = b2.bound = 5; hit(a, 'shackle'); hit(b2, 'shackle'); game.linkPot = 0; game.linkN = 0; const h0 = b2.hp; hit(a, null); linkTick(0.3); out.link = (h0 - b2.hp) / 100; a.bound = b2.bound = 0; a.linkT = b2.linkT = 0;
      a.burn = 3; hit(a, 'hymn'); const n0 = skillFx.length; a.hp = 1; killEnemy(a, 1, 0); out.burst = skillFx.slice(n0).some((f) => f.kind === 'nova' && f.rite === 'hymn');
      const w = mk(80); w.boss = true; w.bound = 9; let still = 0; const g0 = game.time; for (let i = 0; i < 80; i++) { if (!wardenLoose(w)) still++; game.time += 0.1; } game.time = g0; out.still = still / 10; w.dead = true; b2.dead = true; return out; })()`);
    console.log('   ', JSON.stringify(R)); ok(R.crit > 1.22 && R.crit < 1.75, 'a rite crits as often as the weapon'); ok(Math.abs(R.soak - 1.25) < 0.03, 'soaked foes take a quarter more'); ok(R.link > 0.05 && R.link < 0.3, 'a bound foe takes a tenth of what the other takes'); ok(R.burst, 'a burning foe bursts'); ok(R.still > 0.85 && R.still <= 1.2, 'a bound Warden stands still for a second of eight');
  }
  if (PARTS.includes('wall')) {
    await p.goto(`http://localhost:${process.env.PORT || 8123}/?town`); await p.waitForFunction('window.HS && HS.room && HS.room.lamps && player'); await wait(400);
    const R = await ev(`(() => { tut.on = false; SAVE.cleared = 20; SAVE.descents = 30; SAVE.story = 10; SAVE.siteMet = { wall: 1 }; game.dialog = null; game.state = 'play'; SAVE.wall = null; SAVE.bag = []; SAVE.equip = {}; const o = {}; WALL_V.src = null;
      for (const sl of SLOT_ORDER) SAVE.equip[sl] = makeItem(sl, 2, 'WORN PIECE', undefined, 25); applyGear(true); o.bare = [ts('dmg'), ts('vigour')]; const s0 = playerSanctity();
      o.cost = wallSum(10); for (let i = 0; i < 20; i++) { const it = makeItem(SLOT_ORDER[i % 10], i % 3, 'SPARE ' + i, undefined, 3); SAVE.bag.push(it); } const legs = LEGENDS.find((q) => !q.hero && q.slot === 'hood'), dear = makeItem('hood', 3, legs.name, undefined, 20); dear.power = legs.id; SAVE.bag.push(dear);
      openWall(); o.spare = wallSpare().length; o.dear = wallSpare().includes(dear); wallLeave(wallSpare()); o.left = SAVE.bag.length; o.n = SAVE.wall.n; o.pts = SLOT_ORDER.map((sl) => SAVE.wall.p[sl] || 0); o.hang = SAVE.wall.hang.length;
      const lv0 = wallLv('hood'), pt = wallPt(dear); o.pt = pt; game.wall.sl = 'hood'; game.wall.pick = [dear]; const G0 = wallLayout().go; wallTap(G0.x + 5, G0.y + 5); o.ask = !!game.ask; if (game.ask) { game.ask = null; } o.kept = SAVE.bag.includes(dear);
      for (const sl of SLOT_ORDER) SAVE.wall.p[sl] = wallSum(10); WALL_V.src = null; TS.t = -1; applyGear(true); o.full = Object.fromEntries(Object.values(WALL_ROW).map(([k]) => [k, ts(k)])); o.gold = ts('fortune'); o.up = playerSanctity() / s0; o.more = wallLeave.length;
      const x0 = SAVE.lxp; SAVE.lvl = 50; SAVE.lxp = 0; gainSaintXp(100); o.xp = SAVE.lxp; SAVE.lxp = x0; return o; })()`);
    console.log('   ', JSON.stringify(R)); ok(!R.dear && R.left >= 1 && R.spare === R.n, 'ALL SPARE leaves Hallowed pieces and upgrades alone'); ok(R.ask && R.kept, 'a Hallowed piece is asked about first'); ok(R.full.dmg >= 11 && R.full.vigour >= 8 && R.gold === 10, 'a full wall gives what it says'); ok(R.up > 1.05 && R.up < 1.3, 'and raises Sanctity by a little'); ok(Math.abs(R.xp - 110) < 0.5, '10% more Saint XP');
    // earned the slow way: how many descents fill it, at 12 plain pieces each
    const D = await ev(`(() => { const out = {}; let n = 0, all = 0; SAVE.wall = null; WALL_V.src = null; const S = wallS(); while (all < 100 && n < 400) { n++; for (let k = 0; k < 14; k++) { const it = rollItem(0.6, Math.min(30, 2 + Math.floor(n / 5))); if (it.ri < 3) S.p[it.slot] = Math.min(wallSum(10), (S.p[it.slot] || 0) + wallPt(it)); } all = wallAll(); for (const m of [25, 50, 75, 100]) if (all >= m && !out[m]) out[m] = n; } return out; })()`); console.log('    descents to 25, 50, 75, 100 levels:', JSON.stringify(D)); ok(D[25] > 8 && D[100] < 320, 'it fills slowly, but it fills');
    await ev(`SAVE.wall = null; WALL_V.src = null; SAVE.bag = []; for (let k = 0; k < 6; k++) { const L = []; for (let i = 0; i < 16; i++) L.push(rollItem(i % 4, 5 + k * 3)); wallLeave(L); } for (let i = 0; i < 26; i++) SAVE.bag.push(rollItem(i % 3, 12)); game.toast = null; game.ask = null; game.state = 'play'; player.x = WALL_AT.x; player.y = WALL_AT.y + 34; 0`); await wait(3400); await ev('game.toast = null; game.nameT = 0; 0'); await wait(300); await shot('wall-vael');
    for (const sl of ['hood', 'quiver']) { await ev(`openWall(); game.slip = null; game.wall.sl = '${sl}'; game.wall.pick = wallBag('${sl}').slice(0, 2); 0`); await wait(500); await text('wall ' + sl); await shot('wall-' + sl); }
    const T = await ev(`(() => { const Q = wallLayout(), n = Q.niche(3); wallTap(n.x + 4, n.y + 4); const a = game.wall.sl; const I = wallBag(a); if (I.length) { const c = Q.cell(0); wallTap(c.x + 3, c.y + 3); } const b = game.wall.pick.length; wallTap(Q.L.close.x, Q.L.close.y); return [a, b, I.length > 0, game.state]; })()`); ok(T[0] === 'girdle' && (!T[2] || T[1] === 1) && T[3] === 'play', `taps: niche, piece, back (${T.join()})`);
  }
  console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3))); console.log(bad.length ? `BAD ${bad.length}: ${bad.join(' | ')}` : 'all fine'); await b.close();
})();
