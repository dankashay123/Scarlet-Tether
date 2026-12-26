// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/round220.cjs <outDir> [WxH] [parts]
// Round 220, movement in a fight. Parts: blows (every foe with nine attack frames runs through them in order, and frame 5 shows the
// moment the blow lands; flinches), film (strips of photos of some foes' blows), hero (dash, flinch and death of the three classes,
// each frame shown in order; strips), pets (every pet going, settling and standing; strips), packs (crowds in real descents: how
// far apart they stand, how many ways they face; photos). MONS= picks foes for film.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const S = process.argv[2], [vw, vh] = (process.argv[3] || '844x390').split('x').map(Number), PARTS = (process.argv[4] || 'blows,film,hero,pets,packs').split(','), PORT = process.env.PORT || 8123;
require('fs').mkdirSync(`${S}/shots`, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [], bad = [];
  const open = async (o = {}) => {
    const p = await (await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: o.dpr || 1 })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('window.HS && HS.room && HS.player', null, { timeout: 60000 });
    await p.evaluate(`SAVE.story = 10; SAVE.cleared = 9; SAVE.descents = 9; DEV.god = true; SAVE.god = 1; tell = () => {}; SAVE.hero = '${o.hero || 'saint'}'; Object.assign(game, { nextMap: '${o.map || 'open'}', nextSeed: ${o.seed || 21}, nextStratum: ${o.str || 1}, nextDiff: ${o.st || 1} }); newRun(); game.state = 'play';`);
    await p.waitForTimeout(900); return p;
  };
  const empty = (p) => p.evaluate(`enemies.length = 0; updateCrossbow = () => {}; populate = () => {}; for (const r of room.rooms) r.done = true; player.iframes = 1e9; game.banner = null; game.toast = null;`);
  const shut = async (p) => { errs.push(...await p.evaluate('(HS.ERRS || []).map(String)')); await p.close(); };
  // a strip: n photos of a box round a world point, laid side by side by the page itself
  const strip = async (p, name, n, gap, box, at) => p.evaluate(async ([n, gap, box, at]) => {
    const c = document.createElement('canvas'), k = 3; c.width = box[0] * n * k; c.height = box[1] * k; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; let i = 0, t0 = performance.now();
    await new Promise((ok) => { const f = () => { const t = performance.now(); if (t - t0 >= i * gap) { const [x, y] = eval(at), sc = buf.width / W; g.drawImage(buf, (x - cam.x - box[0] / 2) * sc, (y - cam.y - box[1] + 14) * sc, box[0] * sc, box[1] * sc, i * box[0] * k, 0, box[0] * k, box[1] * k); i++; } if (i < n) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); return c.toDataURL('image/png');
  }, [n, gap, box, at]).then((d) => require('fs').writeFileSync(`${S}/shots/${name}.png`, Buffer.from(d.split(',')[1], 'base64')));

  const jobs = {
    async blows() {
      const p = await open(); await empty(p);
      const r = await p.evaluate(async () => {
        const out = { n: 0, bad: [], hits: 0 }, ids = Object.keys(MON).filter((id) => { const d = MON[id], A = SPR[d.sheet] && SPR[d.sheet].anims[d.attack]; return A && A.length === 9 && d.attacks.length && !d.past; }), frame = () => new Promise((ok) => requestAnimationFrame(ok));
        const was = performAttack; performAttack = (e) => { e.landT = game.time; e.landI = null; was(e); };
        for (let k = 0; k < ids.length; k += 7) { const L = ids.slice(k, k + 7).map((id, i) => { const e = spawnMonster(id, player.x + 40 + i * 6, player.y + (i - 3) * 14, {}); Object.assign(e, { state: 'move', spawnDelay: 0, asleep: false, awake: true, speedK: 0, seen: [], landT: null }); e.hp = e.maxHp = 1e9; e.cds = e.cds.map(() => 1e9); return e; });
          for (const e of L) { e.atk = e.def.attacks.find((a) => ['swipe', 'cone', 'slam', 'shoot', 'aim', 'fan', 'lob'].includes(a.type)) || e.def.attacks[0]; e.state = 'windup'; e.t = 0; e.ang = 0; e.tx = player.x; e.ty = player.y; }
          const t0 = game.time; while (game.time - t0 < 2.2) { await frame(); for (const e of L) if (!e.dead && e.cast) { const [, an, i] = e.cast; if (an === e.def.attack && e.state !== 'move') { if (e.seen[e.seen.length - 1] !== i) e.seen.push(i); if (e.landT != null && e.landI == null) e.landI = i; } } }
          for (const e of L) { out.n++; const s = e.seen.join(''), core = s.replace(/[23]+/g, '2').replace(/[56]+/g, '5'), none = ['explode', 'blink', 'burrow'].includes(e.atk.type); /* these have no blow; a held pose rocks between 2 and 3 */ if (none) { if (!/^01?24/.test(core) && !/^012$/.test(core)) out.bad.push(`${e.type} ${s} (${e.atk.type})`); } else if (e.landT == null) out.bad.push(`${e.type} never struck (${s}, ${e.atk.type})`); else if (e.landI !== 5 || !/^0?1?24?5/.test(core) || [...core].some((c, i) => i && +c < +core[i - 1])) out.bad.push(`${e.type} ${s} lands on ${e.landI} (${e.atk.type})`); }
          for (const e of L) { e.state = 'move'; e.t = 0; e.hitT = HIT_T; e.seen = []; } const t1 = game.time; while (game.time - t1 < 0.3) { await frame(); for (const e of L) if (e.cast && e.cast[1] === e.def.hit && e.seen[e.seen.length - 1] !== e.cast[2]) e.seen.push(e.cast[2]); }
          const gone = (e) => e.atk.type === 'explode' || e.dead; for (const e of L) { if (e.seen.join('') === '0123') out.hits++; else if (!gone(e) && !e.seen.length) out.bad.push(`${e.type} flinch ${e.seen.join('')}`); e.dead = true; } hazards.length = 0; shots.length = 0; await frame(); }
        return out; });
      console.log('blows', r.n, 'foes, whole flinches', r.hits, 'bad', r.bad.length); bad.push(...r.bad); await shut(p);
    },
    async film() {
      const p = await open(); await empty(p); const ids = (process.env.MONS || 'risen,flagellant,gravewarden,knight,gravedigger,colossus,inquisitor,scarecrow').split(',');
      for (const id of ids) { if (!await p.evaluate(`!!MON['${id}']`)) { console.log('no foe', id); continue; }
        await p.evaluate(`(() => { for (const e of enemies) e.dead = true; const e = window.E = spawnMonster('${id}', player.x + 90, player.y + 10, {}); Object.assign(e, { state: 'move', spawnDelay: 0, asleep: false, speedK: 0, face: -1 }); e.hp = e.maxHp = 1e9; e.cds = e.cds.map(() => 1e9); })()`); await p.waitForTimeout(200);
        await p.evaluate(`E.atk = E.def.attacks.find((a) => ['swipe', 'cone', 'slam'].includes(a.type)) || E.def.attacks[0]; E.state = 'windup'; E.t = 0; E.ang = Math.PI; E.tx = player.x; E.ty = player.y;`); await strip(p, `blow-${id}`, 12, 85, [120, 110], '[E.x, E.y]'); await p.evaluate('hazards.length = 0'); }
      await shut(p);
    },
    async hero() {
      for (const hero of ['saint', 'mendicant', 'anchoress']) { const p = await open({ hero }); await empty(p);
        const r = await p.evaluate(async () => { const frame = () => new Promise((ok) => requestAnimationFrame(ok)), see = async (an, s, go) => { const L = []; go(); const t0 = performance.now(); while (performance.now() - t0 < s * 1000) { await frame(); if (player.shownAnim === an && L[L.length - 1] !== player.shownFrame) L.push(player.shownFrame); } return L.join(''); };
          player.iframes = 0; const o = {}; o.dash = await see('dash', 0.5, () => { startDash(player); }); o.hit = await see('hit', 0.5, () => { player.hurt = 0.3; }); return o; });
        console.log(hero, JSON.stringify(r)); for (const [k, v] of Object.entries(r)) if (v.length < 4 || [...v].some((c, i) => i && +c < +v[i - 1])) bad.push(`${hero} ${k} ${v}`);
        await p.evaluate('player.hurt = 0.3'); await strip(p, `${hero}-hit`, 7, 33, [90, 90], '[player.x, player.y]'); await p.evaluate('startDash(player)'); await strip(p, `${hero}-dash`, 9, 33, [130, 90], '[player.x, player.y]');
        await p.waitForTimeout(400); const die = p.evaluate(async () => { const L = [], t0 = performance.now(); DEV.god = false; SAVE.god = 0; player.iframes = 0; player.hp = 0; die(); while (performance.now() - t0 < 1100) { await new Promise((ok) => requestAnimationFrame(ok)); if (player.shownAnim === 'die' && L[L.length - 1] !== player.shownFrame) L.push(player.shownFrame); } return L.join(''); });
        const c = await p.evaluate('[(player.x - cam.x) / W, (player.y - cam.y) / H]'); for (let k = 0; k < 6; k++) { await p.screenshot({ path: `${S}/shots/die-${hero}-${k}.png`, clip: { x: Math.max(0, c[0] * vw - 110), y: Math.max(0, c[1] * vh - 140), width: 220, height: 190 } }); await p.waitForTimeout(60); } const d = await die; console.log(hero, 'die', d); if (d.length < 7 || !d.endsWith('9')) bad.push(`${hero} die ${d}`); await shut(p); }
    },
    async pets() {
      const p = await open(); await empty(p); const ids = await p.evaluate('PETS.map((q) => q.id)');
      for (const id of ids) { await p.evaluate(`SAVE.pets = PETS.map((q) => q.id); { const E = petEq(), k = PET_BY['${id}'].kind; E[k][0] = '${id}'; E.show = '${id}'; } PETF.on = false; player.face = 1;`); await p.waitForTimeout(80);
        await p.evaluate(`PETF.x = player.x - 100; PETF.y = player.y + 8;`); await strip(p, `pet-${id}`, 14, 105, [130, 70], '[player.x - 44, player.y]');
        const o = await p.evaluate(`[petShown(), PETF.moving, PETF.air, PET_BY['${id}'].fly, !!SPR.pets.anims['${id}_idle'], SPR.pets.anims['${id}'].length]`); if (o[0] !== id || o[1] || o[5] !== 8 || (o[3] && o[4] && o[2] > 0.5)) bad.push(`pet ${id} ${JSON.stringify(o)}`); }
      console.log('pets', ids.length); await shut(p);
    },
    async packs() {
      const one = async ([map, seed, str, st]) => { const p = await open({ map, seed, str, st, dpr: 2 });
        const r = await p.evaluate(`(() => { const L = enemies.filter((e) => e.asleep && e.tier === 'common' && !e.arr && !e.def.fly), near = L.map((e) => Math.min(...L.filter((o) => o !== e && o.type === e.type).map((o) => Math.hypot(o.x - e.x, (o.y - e.y) * 1.5)))).filter((d) => d < 90).sort((a, b) => a - b); return { n: L.length, mid: Math.round(near[near.length >> 1]), close: Math.round(near.filter((d) => d < 18).length / near.length * 100), wall: L.filter((e) => boxSolid(e.x, e.y, 4)).length, left: Math.round(L.filter((e) => sleepPose(e, e.def.walk, e.def.attack, 8)[2] < 0).length / L.length * 100) }; })()`);
        console.log(map, seed, JSON.stringify(r)); /* one or two may touch a prop that is laid after them; they step out as they wake */ if (r.wall > 3 || r.close > 25) bad.push(`packs ${map} ${seed} ${JSON.stringify(r)}`);
        await p.evaluate(`(() => { updateCrossbow = () => {}; updateEnemy = () => {}; player.iframes = 1e9; const L = enemies.filter((e) => e.asleep && !e.arr && e.tier === 'common'); let best = L[0], bs = -1; for (const e of L) { const n = L.filter((o) => o.type === e.type && Math.hypot(o.x - e.x, o.y - e.y) < 70).length; if (n > bs) { bs = n; best = e; } } for (const [a, c] of [[-150, 10], [150, 10], [-120, 60], [120, 60], [0, 110], [0, -110]]) if (!room.isSolid((best.x + a) >> 4, (best.y + c) >> 4)) { player.x = best.x + a; player.y = best.y + c; break; } game.banner = null; wake = (e) => { e.pricked = false; }; hurtEnemy = () => {}; updateThurible = () => {}; })()`);
        await p.waitForTimeout(3800); await p.screenshot({ path: `${S}/shots/pack-${map}-${seed}.png` }); await shut(p); };
      const M = [['rooms', 11, 1, 3], ['open', 12, 1, 6], ['open', 13, 2, 8], ['rooms', 14, 3, 10]]; await Promise.all(M.slice(0, 2).map(one)); await Promise.all(M.slice(2).map(one));
    },
  };
  for (const k of PARTS) await jobs[k]();
  console.log('bad', bad.length); bad.forEach((q) => console.log(' ', q)); console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})();
