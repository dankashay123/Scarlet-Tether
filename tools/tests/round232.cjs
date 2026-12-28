// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round232.cjs <outDir> [WxH] [parts] [ids]
// Round 232: the Bloodsmith. Parts:
//   rites   every rite cast in a crowd (ids picks some): photos through its length, what it cost, dealt and healed
//   swing   the sword at three sizes, both swings, close photos
//   film    each swing at each size, frame by frame (round 234: the third at the largest is the heavy one)
//   work    every passive, Hallowed power, enchant, Wound, Calling talent and set piece count of the class: the pilot fights with it for a few
//           seconds (stepped, drawn now and then): errors, damage and health lost against the same fight without it
//   combos  all 216 choices of three rites, a few seconds each: every one is cast, nothing throws, no NaN
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs');
const S = process.argv[2], [VW, VH] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'rites,swing,work,combos').split(','), IDS = (process.argv[5] || '').split(',').filter(Boolean), PORT = process.env.PORT || 8123, DPR = +(process.env.DPR || 2);
fs.mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 400)));
  const shot = (n, clip) => p.screenshot({ path: `${S}/shots/r232-${n}.png`, clip }), wait = (t) => p.waitForTimeout(t), ev = (f, a) => p.evaluate(f, a);
  const errors = async (tag) => { const E = await ev(() => { const L = (HS.ERRS || []).splice(0); return L.map(String).slice(0, 4); }); if (E.length) console.log('ERRS', tag, E); };
  await p.goto(`http://localhost:${PORT}/?run&plain`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)', null, { timeout: 60000 }); await wait(1200); await p.mouse.click(300, 200); await wait(300);
  // A run as the Bloodsmith: gear of its Station, all rites open.
  const run = (o = {}) => ev((o) => {
    window.HS_AUTOSTIG = true; HS.tut.on = false; HS.game.dialog = null; SAVE.lvl = 60; SAVE.hero = 'smith'; SAVE.srites = { ...(o.rites || {}) }; SAVE.passives = o.pas || []; SAVE.censerDev = true; SAVE.altar = { known: o.altar || [], sockets: Object.fromEntries((o.altar || []).map((id, i) => [`s${i}`, id])) };
    SAVE.equip = {}; for (const sl of ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver']) { SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, o.st || 4); }
    if (o.set) { for (const sl of VSETS[o.set].slots.slice(0, o.n || 6)) { const it = makeItem(sl, 4, 'X', undefined, o.st || 4); it.set = o.set; SAVE.equip[sl] = it; } if (!VSETS[o.set].starter) for (const sl of ['bow', 'quiver']) SAVE.equip[sl] = armsItem(o.set, sl, o.st || 4); }
    HS.game.nextYard = false; HS.game.nextStratum = 1; HS.game.nextDiff = (o.st || 4) - 1; HS.game.nextOmens = []; HS.game.nextVigil = 0; HS.game.nextMap = 'open'; HS.game.nextSeed = o.seed || 7; HS.newRun(); HS.tut.on = false; HS.game.state = 'play'; game.run.wounds = o.wounds || {}; applyGear(true); enemies.length = 0; game.banner = null; game.toast = null;
  }, o);
  // A ring of foes that do not die or strike.
  const crowd = (n = 14, r = 60, o = {}) => ev(([n, r, o]) => { enemies.length = 0; for (let k = 0; k < n; k++) { const a = k / n * 6.283, R = r * (0.6 + 0.8 * ((k * 7) % 10) / 10), id = o.id || ['risen', 'flagellant', 'acolyte'][k % 3]; let x = player.x + Math.cos(a) * R, y = player.y + Math.sin(a) * R * 0.8; if (solidAt(x, y)) { x = player.x + 30; y = player.y; } const e = spawnMonster(id, x, y, { room: game.curRoom.id, tier: k < (o.elites || 0) ? 'elite' : 'common', affixes: [] }); e.state = 'move'; e.spawnDelay = 0; e.asleep = false; if (!o.mortal) e.hp = e.maxHp = 1e7; e.speedK = o.still ? 0 : 0.5; if (o.calm !== false) e.cds = e.cds.map(() => 99); } }, [n, r, o]);
  const RITES = await ev(() => Object.entries(SRITES).flatMap(([k, L]) => L.map((r) => [r.id, k])));
  if (PARTS.includes('rites')) {
    for (const [id, sl] of RITES) {
      if (IDS.length && !IDS.includes(id)) continue;
      await run({ rites: { [sl]: id }, st: 4 }); await crowd(14, 62); await wait(250);
      await ev((sl) => { window.__h0 = player.hp; window.__m0 = enemies.reduce((a, e) => a + e.hp, 0); game.fervor = sl === 'pen' ? 100 : 20; player.fireCd = 0.5; updateSmithMirror(); input[sl] = true; }, sl).catch(async () => ev((sl) => { game.fervor = sl === 'pen' ? 100 : 20; player.penance = player.penSeen = T.penance.charge * game.fervor / 100; input[sl] = true; }, sl));
      const T0 = Date.now(); let k = 0; for (const t of sl === 'pen' ? [150, 500, 1100, 2200] : [90, 260, 600, 1300]) { await wait(Math.max(0, t - (Date.now() - T0))); await shot(`${id}-${k++}`); }
      const o = await ev((id) => ({ id, hp0: Math.round(window.__h0), hp: Math.round(player.hp), max: player.maxHp, iron: Math.round(SM().iron), surge: Math.round(game.fervor), by: Object.fromEntries(Object.entries(game.run.dmgBy || {}).map(([k, v]) => [k, Math.round(v)])), cds: [player.m1cd.toFixed(1), player.m2cd.toFixed(1)], drops: SM().drops.length }), id); console.log(JSON.stringify(o)); await errors(id);
    }
  }
  // Round 235: a rite as eight moments by game time, everything near the smith and nothing else (ids; SKIN=void wears a premium skin).
  if (PARTS.includes('ritefilm')) for (const [id, sl] of RITES) { if (IDS.length && !IDS.includes(id)) continue; await ev(() => { if (window.UP0) update = UP0; }); await run({ rites: { [sl]: id }, st: 4 }); await crowd(12, 70, {}); await ev(([sl, sk]) => { if (sk) { SAVE.pskin = sk; SAVE.pskins = [sk]; applyGear(); } for (const e of enemies) { e.maxHp = e.hp = 1e7; if (e.y > player.y - 200) gash(e, 4); } player.maxHp *= 20; player.hp = SM().hp = player.maxHp; player.iframes = 99; player.fireCd = sl === 'pen' ? 0.3 : 9; window.UP0 ||= update; update = () => {}; game.fervor = 100; player.penance = player.penSeen = T.penance.charge; HS.step1 = (n) => { for (let i = 0; i < n; i++) UP0(1 / 60); nums.length = 0; game.banner = null; render(1 / 60); return [(player.x - cam.x) / W, (player.y - cam.y) / H]; }; if (sl === 'm1') input.mx = 0.9; input[sl] = true; }, [sl, process.env.SKIN || '']); let at = 0, k = 0;
    for (const t of sl === 'pen' ? [6, 14, 26, 42, 66, 100, 150, 220] : id === 'effigy' ? [4, 9, 20, 60, 160, 176, 186, 194] : id === 'dropham' ? [6, 16, 30, 39, 42, 46, 54, 66] : id === 'boilstride' ? [10, 25, 40, 60, 80, 100, 120, 140] : [3, 6, 10, 15, 21, 28, 38, 60]) { const [u, v] = await ev(([n, s]) => { if (s) player.maxHp > 0 && (player.hp = SM().hp = player.maxHp); return HS.step1(n); }, [t - at, sl !== 'pen']); at = t; const w = sl === 'pen' ? 420 : 340, h = sl === 'pen' ? 300 : 240; await shot(`rf-${id}-${k++}`, { x: Math.max(0, Math.min(VW - w, u * VW - w / 2)), y: Math.max(0, Math.min(VH - h, v * VH - h * 0.62)), width: w, height: h }); }
    await ev(() => { update = UP0; input.mx = 0; }); await errors(`film ${id}`); }
  if (PARTS.includes('swing')) for (const q of [1, 0.5, 0.12]) { await run({ rites: {} }); await crowd(6, 44); await ev((q) => { player.hp = SM().hp = player.maxHp * q; }, q); for (let k = 0; k < 6; k++) { await wait(130); await shot(`swing-${q}-${k}`, { x: VW / 2 - 90, y: VH / 2 - 100, width: 180, height: 150 }); } await errors(`swing ${q}`); }
  // Round 234: each swing as a strip of ten moments, by game time (the third at the smallest health is the heavy one).
  if (PARTS.includes('film')) for (const q of [1, 0.5, 0.12]) { await run({ rites: {} }); await crowd(4, 50, { still: true }); await ev((q) => { player.hp = SM().hp = player.maxHp * q; SM().third = 0; player.fireCd = 9; window.UP0 ||= update; update = () => {}; HS.step1 = (n) => { for (let i = 0; i < n; i++) UP0(1 / 60); nums.length = 0; render(1 / 60); return [(player.x - cam.x) / W, (player.y - cam.y) / H]; }; }, q);
    for (let w = 0; w < (q < 0.3 ? 3 : 2); w++) { const t = await ev(() => { player.fireCd = 0; let i = 0; while (!(player.swingT > 0) && i++ < 120) HS.step1(1); return [player.swingKind, player.swingMax]; }); for (let k = 0; k < 10; k++) { const [u, v] = await ev((q) => { player.hp = SM().hp = player.maxHp * q; player.fireCd = 9; return HS.step1(3); }, q); await shot(`film-${q}-${w}-${k}`, { x: Math.max(0, Math.min(VW - 260, u * VW - 130)), y: Math.max(0, Math.min(VH - 210, v * VH - 140)), width: 260, height: 210 }); } console.log(q, w, t); } await ev(() => { update = UP0; }); await errors(`film ${q}`); }
  // One stepped fight: the pilot in a crowd that is kept full. Drawn every 24th frame, so a drawing that throws is found too.
  const fight = (o) => ev((o) => {
    let z = 4242 + (o.seed || 0); const R0 = Math.random; Math.random = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
    try { HS.ERRS.length = 0; SAVE.hero = 'smith'; SAVE.lvl = 60; SAVE.talents = o.tal || {}; SAVE.passives = o.pas || []; SAVE.altar = { known: o.altar || [], sockets: Object.fromEntries((o.altar || []).map((id, i) => [`s${i}`, id])) }; SAVE.srites = { ...(o.rites || {}) };
      for (const sl of SLOT_ORDER) SAVE.equip[sl] = makeItem(sl, 2, 'X', undefined, 8); if (o.set) { for (const sl of VSETS[o.set].slots.slice(0, o.n || 6)) { const it = makeItem(sl, 4, 'X', undefined, 8); it.set = o.set; SAVE.equip[sl] = it; } } if (o.ench) { SAVE.equip.hood.ench = o.ench; SAVE.equip.hood.enchT = 2; }
      game.nextDiff = 7; game.nextStratum = 1; game.nextOmens = []; game.nextSeed = 9; game.nextMap = 'open'; newRun(); tut.on = false; game.state = 'play'; game.run.auto = true; game.stigAt = 1e9; game.run.xpBase = 1e15; game.run.wounds = { ...(o.wounds || {}) }; applyGear(true); const P = player; enemies.length = 0; const h = { x: P.x, y: P.y }; let nan = 0, dead = 0, cast = {}, up = 0;
      for (let i = 0; i < 60 * (o.secs || 7); i++) { if (game.state !== 'play') { game.state = 'play'; game.stig = null; game.dialog = null; }
        if (i % 12 === 0) { let n = enemies.filter((e) => !e.dead).length; for (; n < 16; n++) { const a = Math.random() * 6.283, X = P.x + Math.cos(a) * (60 + Math.random() * 60), Y = P.y + Math.sin(a) * 60; if (solidAt(X, Y)) continue; const m = spawnMonster(['risen', 'crawler', 'acolyte', 'flagellant'][n % 4], X, Y, { room: game.curRoom.id, tier: n % 8 === 0 ? 'rare' : undefined }); m.asleep = false; m.spawnDelay = 0; m.state = 'move'; } }
        if (o.low) P.hp = SM().hp = Math.min(P.hp, P.maxHp * 0.3); if (o.force) { if (i % 40 === 5) { game.fervor = 100; P.penance = P.penSeen = T.penance.charge; } if (i === 20) input.m1 = true; if (i === 60) input.m2 = true; if (i === 100) input.pen = true; if (i === 180) input.dash = true; }
        update(1 / 60); if (P.rainT > 0) up++; for (const k in game.run.dmgBy) cast[k] = 1; if (!isFinite(P.hp) || !isFinite(P.x) || !isFinite(SM().iron) || !isFinite(game.fervor) || enemies.some((e) => !isFinite(e.hp) || !isFinite(e.x))) nan++; if (P.hp <= 0) { dead++; P.hp = P.maxHp; P.dead = false; } if (i % 24 === 0) render(1 / 60); }
      const by = game.run.dmgBy || {}; return { dmg: Object.values(by).reduce((a, v) => a + v, 0), lost: Object.values(game.run.hurt || {}).reduce((a, v) => a + v, 0) / P.maxHp, iron: SM().iron / P.maxHp, nan, dead, up, cast: Object.keys(cast), errs: HS.ERRS.map((e) => JSON.stringify(e).slice(0, 260)).slice(0, 2) }; } finally { Math.random = R0; } }, o);
  const pct = (a, b) => `${a >= b ? '+' : ''}${Math.round((a / b - 1) * 100)}%`;
  await ev(() => { SAVE.hero = 'smith'; });
  if (PARTS.includes('work')) {
    const L = await ev(() => ({ pas: myPass().map((q) => q.id), leg: LEGENDS.filter((q) => q.hero === 'smith').map((q) => q.id), ench: ENCHANTS.filter((q) => q.hero === 'smith').map((q) => q.id), w: WOUNDS.filter((w) => w.hero === 'smith' || (w.rite && Object.values(SRITES).flat().some((r) => r.id === w.rite))).map((w) => [w.id, w.max, w.rite || null]), sets: mySets(), call: CALLING.smith.nodes.map((n) => [n.id, n.max]), slot: Object.fromEntries(Object.entries(SRITES).flatMap(([k, q]) => q.map((r) => [r.id, k]))) }));
    const J = [...L.pas.map((id) => [`passive ${id}`, { pas: [id] }]), ...L.leg.map((id) => [`hallowed ${id}`, { altar: [id] }]), ...L.ench.map((id) => [`enchant ${id}`, { ench: id }]), ...L.w.map(([id, m, r]) => [`wound ${id}`, { wounds: { [id]: m || 1 }, rites: r ? { [L.slot[r]]: r } : {} }]), ...L.sets.flatMap((id) => [2, 4, 6].map((n) => [`set ${id} ${n}`, { set: id, n }])), ...L.call.map(([id, m]) => [`calling ${id}`, { tal: { [id]: m }, rites: L.slot[id.slice(2)] ? { [L.slot[id.slice(2)]]: id.slice(2) } : {} }])].filter(([n]) => !IDS.length || IDS.some((q) => n.includes(q)));
    const base = {}; let bad = 0; for (const [n, o] of J) { const key = JSON.stringify(o.rites || {}), b0 = (base[key] ||= [await fight({ rites: o.rites }), await fight({ rites: o.rites, low: true })]), r = await fight(o), q = await fight({ ...o, low: true }); const E = [...r.errs, ...q.errs]; if (E.length || r.nan || q.nan) bad++; console.log(`${n.padEnd(30)} damage ${pct(r.dmg, b0[0].dmg).padStart(6)} low ${pct(q.dmg, b0[1].dmg).padStart(6)}  lost ${r.lost.toFixed(2)} (${b0[0].lost.toFixed(2)}) low ${q.lost.toFixed(2)} (${b0[1].lost.toFixed(2)})  iron ${r.iron.toFixed(2)}${r.nan || q.nan ? ' NAN' : ''}`, E.join(' ')); }
    console.log('work', J.length, 'bad', bad);
  }
  if (PARTS.includes('combos')) {
    const L = await ev(() => ['m1', 'm2', 'pen'].map((k) => SRITES[k].map((r) => r.id))), mod = (process.env.PART || '0/1').split('/').map(Number); let bad = 0, n = 0, i = 0;
    for (const a of L[0]) for (const c of L[1]) for (const d of L[2]) { if (i++ % mod[1] !== mod[0]) continue; const r = await fight({ rites: { m1: a, m2: c, pen: d }, secs: 5, force: true, seed: i }); n++; const miss = [!r.up && d].filter(Boolean); if (r.errs.length || r.nan || miss.length) { bad++; console.log(a, c, d, r.nan ? 'NAN' : '', miss.length ? `never cast ${miss}` : '', r.errs.join(' ')); } }
    console.log('combos', n, 'bad', bad);
  }
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
