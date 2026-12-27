// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/storyplay.cjs <outDir> [chapter] [WxH]   (HERO=smith picks the class)
// Round 169: one story chapter played through the way a player would, with the auto pilot fighting (god mode on):
// a new character, the prologue, walking up to the giver and pressing E, the cathedral doors, the descent, the
// message, the Warden's lines, the fight, the Waystone, the tally, the Saint level summary back in Vael, the ? and the
// closing scene. Every frame's text is checked along the way for UNDEFINED, NULL, NAN and [OBJECT; every string seen
// is written to <outDir>/story-text-<chapter>.txt for a read-through.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], CH = +(process.argv[3] || 0), [VW, VH] = (process.argv[4] || '844x390').split('x').map(Number);
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const seen = new Set(), bad = [], log = [];
  const scan = async (where) => { const L = await p.evaluate(() => HS.textAudit().flat().map((q) => q.s)).catch(() => []);
    for (const s of L) { if (!seen.has(s)) { seen.add(s); log.push(`[${where}] ${s}`); } if (/undefined|\bnull\b|\bnan\b|\[object|infinity/i.test(s) && !bad.some((q) => q.s === s)) bad.push({ where, s }); } };
  const st = () => p.evaluate(() => ({ state: HS.game.state, scene: HS.game.scene }));
  const tap = async (x, y) => { const pos = await p.evaluate(([x, y]) => { const r = document.getElementById('screen').getBoundingClientRect(); return [r.left + x / HS.W * r.width, r.top + y / HS.H * r.height]; }, [x, y]); await p.mouse.click(pos[0], pos[1]); };
  const go = async () => { const y = await p.evaluate("game.state === 'create' ? createLayout().create.y + 12 : 0").catch(() => 0); await tap(W / 2, y || Math.round(H * 0.8)); }; // START and CREATE (round 232: CREATE stands lower)
  const shot = (n) => p.screenshot({ path: `${S}/shots/play${CH}-${n}.png` });
  const closeDialog = async (where) => { let n = 0; for (let i = 0; i < 120 && (await st()).state === 'dialog'; i++) { await p.evaluate(() => { if (HS.game.dialog) HS.game.dialog.t = 99; }); await p.waitForTimeout(40); await scan(where); if (n++ === 0) await shot(where); await tap(200, 150); await p.waitForTimeout(60); } return n; };
  const press = async (key) => { await p.keyboard.press(key); await p.waitForTimeout(120); };
  const walkTo = async (x, y) => { await p.evaluate(([x, y]) => { HS.player.x = x; HS.player.y = y; HS.game.toast = null; }, [x, y]); await p.waitForTimeout(400); };
  const out = { chapter: CH };
  // A new character and the prologue.
  await p.goto(`http://localhost:${process.env.PORT || 8123}/`); await p.waitForFunction(() => window.HS && HS.game.state === 'title', null, { timeout: 60000 }); await p.waitForTimeout(900);
  const W = await p.evaluate(() => HS.W), H = await p.evaluate(() => HS.H);
  await go(); await p.waitForTimeout(500);
  if (process.env.HERO) await p.evaluate(`game.create.hero = '${process.env.HERO}'; 0`);
  await go(); await p.waitForTimeout(1200); await p.waitForFunction(() => window.HS && HS.room && HS.player && HS.game.scene === 'town', null, { timeout: 60000 }); await p.waitForTimeout(700);
  out.prologue = await closeDialog('prologue');
  await p.evaluate((k) => { HS.tut.on = false; HS.SAVE.tutorialDone = true; HS.game.news = null; HS.SAVE.walkDone = true; if (HS.STORY[k].ending || k > 6) HS.SAVE.homecoming = HS.SAVE.ending = true; if (k > 0) { HS.SAVE.story = k; HS.SAVE.lvl = Math.max(HS.SAVE.lvl || 1, 2 + k * 3); } HS.ensureQuests(); HS.game.state = 'play'; HS.persist(); }, CH);
  const C = await p.evaluate((k) => ({ giver: HS.STORY[k].giver, turn: HS.STORY[k].turn, goals: HS.STORY[k].goals, title: HS.STORY[k].title }), CH);
  out.title = C.title;
  // The giver: walk up and press E.
  const npcAt = async (id) => { await p.waitForFunction(() => !HS.game.stage, null, { timeout: 8000 }).catch(() => {}); return p.evaluate((id) => { const n = HS.room.npcs.find((m) => (m.talk || m.npc) === id); return n && { x: n.x, y: n.y }; }, id); }; // round 225: people walk home after a scene
  { const n = await npcAt(C.giver); await walkTo(n.x - 24, n.y + 6); await scan('town'); await shot('giver'); out.giverButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); }
  out.intro = await closeDialog('intro');
  out.taken = await p.evaluate((k) => HS.qOf(`story${k}`).st, CH);
  await p.waitForTimeout(300); await scan('town-taken');
  // The cathedral doors, or for a region chapter (round 171) the Pilgrims' Gate, the steps out there and the barrow door.
  if (await p.evaluate((k) => !!HS.STORY[k].region, CH)) {
    const G0 = await p.evaluate((k) => { const rg = HS.STORY[k].region, it = HS.room.interact.find((q) => q.label === 'LEAVE VAEL' && (rg === 'fen' ? q.y > HS.room.ph - 300 : rg === 'ash' ? q.x > HS.room.pw - 200 : q.y <= HS.room.ph - 300 && q.x <= HS.room.pw - 200)); return it && { x: it.x, y: it.y }; }, CH); /* round 172: the South Gate for the fen */ await walkTo(G0.x, G0.y); out.doorButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); await p.evaluate(() => { if (HS.game.ask) { const L = HS.askLayout(); HS.askTap(L.yes.x + 4, L.yes.y + 4); } });
    await scan('travel'); await p.evaluate((k) => { if (HS.game.state === 'travel') HS.travelRegion(HS.STORY[k].region); }, CH); // round 175: the gates open the travel map
    for (let i = 0; i < 100 && !(await p.evaluate(() => HS.game.scene === 'wound' && HS.room.region && HS.room.marks)); i++) await p.waitForTimeout(100);
    out.gateTo = await p.evaluate(() => ({ scene: HS.game.scene, region: HS.room.region }));
    await p.waitForTimeout(600); await scan('moor'); await shot('moor');
    for (const who of await p.evaluate(() => Object.keys(HS.REGION_NPC).filter((id) => HS.REGION_NPC[id].region === HS.room.region))) { const n = await npcAt(who); if (!n) continue; await p.evaluate(() => { HS.DEV.god = true; if (HS.game.state !== 'dialog') HS.game.state = 'play'; }); await p.evaluate(([x, y]) => { for (const e of HS.enemies) if (Math.hypot(e.x - x, e.y - y) < 500) e.dead = true; }, [n.x, n.y]); await walkTo(n.x - 20, n.y + 10); await press('KeyE'); await closeDialog(`npc-${who}`); }
    for (const L of await p.evaluate((k) => [...new Set([...(HS.REGION_LORE[HS.room.region] || []).filter((L) => L.story === k).map((L) => L.id), ...HS.loreStepSpots().map((q) => q.lore)])], CH)) { /* round 203: also what a step counts by LOOK */ const at = await p.evaluate((id) => { const it = HS.room.interact.find((q) => q.lore === id); return it && { x: it.x, y: it.y }; }, L); if (!at) continue; await p.evaluate(([x, y]) => { for (const e of HS.enemies) if (Math.hypot(e.x - x, e.y - y) < 500) e.dead = true; }, [at.x, at.y]); await walkTo(at.x, at.y); await p.evaluate((id) => HS.room.interact.find((q) => q.lore === id).use(), L); await closeDialog(`lore-${L}`); }
    for (const kind of ['wagons', 'dam']) { const Mw = await p.evaluate((kind) => { const m = HS.room.marks.find((q) => q.kind === kind); return m && { x: m.x, y: m.y }; }, kind); if (Mw) { await walkTo(Mw.x, Mw.y + 30); await p.waitForTimeout(500); } }
    out.regionSteps = await p.evaluate((k) => ({ ...HS.qOf(`story${k}`).c }), CH);
    const Dr = await p.evaluate(() => { const it = HS.room.interact.find((q) => q.label === 'ENTER'); return it && { x: it.x, y: it.y }; }); await p.evaluate(([x, y]) => { for (const e of HS.enemies) if (Math.hypot(e.x - x, e.y - y) < 500) e.dead = true; }, [Dr.x, Dr.y]); await walkTo(Dr.x, Dr.y + 4);  await press('KeyE');
    for (let i = 0; i < 250 && !(await p.evaluate(() => HS.game.scene === 'wound' && !HS.room.region && HS.game.state === 'play')); i++) await p.waitForTimeout(100);
  } else { const D = await p.evaluate(() => { const d = HS.room.interact.find((q) => q.door); return d && { x: d.x, y: d.y }; }); await walkTo(D.x, D.y + 4); out.doorButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); await scan('door'); await shot('door'); out.asked = await p.evaluate(() => { const A = HS.game.ask; if (!A) return null; HS.game.ask = null; A.yes(); return A.yesLabel; }); /* round 207: chapters after the ending share the doors with the Stations */ }
  for (let i = 0; i < 60 && (await st()).scene !== 'wound'; i++) await p.waitForTimeout(100);
  await p.waitForTimeout(800); await scan('arrive'); await shot('arrive');
  out.run = await p.evaluate(() => ({ story: HS.game.run.story, find: !!HS.storyFind, lvl: HS.SAVE.lvl }));
  // The pilot fights (god mode) until every goal but the message and the Warden is met.
  await p.evaluate(() => { HS.DEV.god = true; HS.DEV.speed = 2; HS.game.run.auto = true; });
  const goalsMet = () => p.evaluate((k) => { const q = HS.qOf(`story${k}`), d = HS.STORY[k]; return d.goals.filter(([g]) => g !== 'read' && g !== 'warden' && g !== 'chest').every(([g, m]) => (q.c[g] || 0) >= m); }, CH);
  const tick = async (where) => { const s0 = await st(); if (s0.state === 'stig') await p.evaluate(() => HS.pickStigma(0)); else if (s0.state === 'dialog') await closeDialog(where); else if (s0.state !== 'play' && s0.state !== 'loading' && s0.state !== 'tally') await p.evaluate(() => { HS.game.state = 'play'; }); await scan(where); };
  const t0 = Date.now(); let shots = 0;
  while (Date.now() - t0 < 240000 && !(await goalsMet())) { await tick('fight'); if (Date.now() - t0 > 15000 * (shots + 1) && shots < 3) await shot(`fight${shots++}`); await p.waitForTimeout(450); }
  // The pilot never opens chests: when a chapter asks for one, walk to the nearest unopened chest and press E.
  for (let k = 0; k < 3 && await p.evaluate((ch) => { const q = HS.qOf(`story${ch}`), g = HS.STORY[ch].goals.find(([x]) => x === 'chest'); return g && (q.c.chest || 0) < g[1]; }, CH); k++) {
    const C0 = await p.evaluate(() => { const r = HS.room.rooms.filter((q) => q.chest && !q.chest.open).sort((a, b) => Math.hypot(a.chest.x - HS.player.x, a.chest.y - HS.player.y) - Math.hypot(b.chest.x - HS.player.x, b.chest.y - HS.player.y))[0]; return r && { x: r.chest.x, y: r.chest.y }; });
    if (!C0) break; await walkTo(C0.x, C0.y + 14); out.chestButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); await p.waitForTimeout(400); await tick('chest');
  }
  out.fightSecs = Math.round((Date.now() - t0) / 1000);
  out.counts = await p.evaluate((k) => ({ ...HS.qOf(`story${k}`).c }), CH);
  // The message, then the Warden's lines.
  await p.evaluate(() => { HS.game.run.auto = false; });
  for (let k = 0; k < 4; k++) { const B = await p.evaluate(() => { const it = HS.room.interact.find((q) => q.label === 'SILENCE' && !q.done); return it && { x: it.x, y: it.y }; }); if (!B) break; await tick('bell'); await p.evaluate(([x, y]) => { for (const e of HS.enemies) if (Math.hypot(e.x - x, e.y - y) < 300) e.dead = true; if (HS.game.state === 'stig') HS.pickStigma(0); HS.game.state = 'play'; }, [B.x, B.y]); await walkTo(B.x, B.y); await press('KeyE'); await p.waitForTimeout(300); } out.bells = await p.evaluate((k) => HS.qOf(`story${k}`).c.bells || 0, CH); // round 174: the belfry's bells
  { const F = await p.evaluate(() => HS.storyFind && { x: HS.storyFind.x, y: HS.storyFind.y }); await walkTo(F.x, F.y + 12); await scan('message'); await shot('message'); out.readButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); }
  out.note = await closeDialog('note');
  // Until the Toll fills, the pilot keeps fighting; then the Warden rises and speaks.
  out.tollAtRead = await p.evaluate(() => HS.game.toll && Math.round(100 * HS.game.toll.v / HS.game.toll.max));
  await p.evaluate(() => { HS.game.run.auto = true; });
  const t2 = Date.now(); while (Date.now() - t2 < 240000 && !(await p.evaluate(() => !!HS.game.warden))) { await tick('toll'); await p.waitForTimeout(450); }
  out.tollSecs = Math.round((Date.now() - t2) / 1000);
  for (let i = 0; i < 20 && (await st()).state !== 'dialog'; i++) await p.waitForTimeout(100);
  out.spawn = await closeDialog('warden');
  // The fight with the Warden.
  await p.evaluate(() => { HS.game.run.auto = true; });
  const t1 = Date.now(); while (Date.now() - t1 < 120000 && await p.evaluate(() => HS.game.warden && !HS.game.warden.dead)) { await tick('warden'); await p.waitForTimeout(450); }
  out.wardenSecs = Math.round((Date.now() - t1) / 1000);
  out.wardenByPilot = await p.evaluate(() => !(HS.game.warden && !HS.game.warden.dead));
  if (!out.wardenByPilot) await p.evaluate(() => { const e = HS.game.warden; if (e) HS.hurtEnemy(e, e.hp + 10); });
  await p.evaluate(() => { HS.game.run.auto = false; });
  for (let i = 0; i < 40 && (await st()).state !== 'dialog'; i++) { await tick('fall'); await p.waitForTimeout(150); }
  out.death = await closeDialog('death');
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!HS.game.waystone)); i++) { await tick('waystone-wait'); await p.waitForTimeout(150); }
  out.step = await p.evaluate((k) => HS.qOf(`story${k}`).step, CH);
  // The Waystone, the tally, back to Vael.
  { const Wy = await p.evaluate(() => HS.game.waystone && { x: HS.game.waystone.x, y: HS.game.waystone.y }); if (Wy) { await walkTo(Wy.x, Wy.y + 14); out.stoneButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); } }
  for (let i = 0; i < 30 && (await st()).state !== 'tally'; i++) await p.waitForTimeout(100);
  await p.waitForTimeout(1600); await scan('tally'); await shot('tally');
  await tap(W / 2, H / 2); for (let i = 0; i < 30 && (await st()).scene !== 'town'; i++) await p.waitForTimeout(100);
  for (let i = 0; i < 40 && (await st()).state === 'play'; i++) await p.waitForTimeout(100);
  out.backState = (await st()).state;
  if (out.backState === 'saintlv') { await scan('saintlv'); await shot('saintlv'); out.saintLv = await p.evaluate(() => HS.game.lvUp && `${HS.game.lvUp.from} to ${HS.game.lvUp.to}`); await tap(4, 4); await p.waitForTimeout(200); }
  if ((await st()).state === 'dialog') out.townScene = await closeDialog('town-back');
  await p.waitForTimeout(2800); await scan('town-back');
  // The ? and the closing scene.
  out.where = await p.evaluate(() => ({ state: HS.game.state, scene: HS.game.scene, npcs: HS.room.npcs.map((m) => m.talk || m.npc).filter(Boolean).join(',') }));
  if (!(await npcAt(C.turn))) { console.log(JSON.stringify(out, null, 1)); fs.writeFileSync(`${S}/story-text-${CH}.txt`, log.join('\n')); console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); return; }
  { const n = await npcAt(C.turn); await walkTo(n.x - 24, n.y + 6); await scan('turnin'); await shot('turnin'); out.turnButton = await p.evaluate(() => HS.interact && HS.interact.label); await press('KeyE'); }
  out.outro = await closeDialog('outro');
  await p.waitForTimeout(500); await scan('reward'); await shot('reward');
  out.after = await p.evaluate((k) => ({ quest: HS.qOf(`story${k}`).st, story: HS.SAVE.story, next: HS.qOf(`story${k + 1}`) && HS.qOf(`story${k + 1}`).st }), CH);
  out.strings = seen.size; out.bad = bad;
  fs.writeFileSync(`${S}/story-text-${CH}.txt`, log.join('\n'));
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
