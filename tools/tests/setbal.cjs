// Playwright check. Serve the repo on :8123 first (python3 -m http.server 8123).
// Usage: node tools/tests/setbal.cjs [secs] [station]
// Set balance: each vestment set worn whole with its arms and its own rites,
// a few 4+2 mixes, and no set at all, each in the same endless crowd at one
// Station. The Saint stands near the middle, casts every rite as it comes
// up and dashes now and then. Reports kills a second and damage taken a second.
// ENCH=id,id,... puts those enchants on the worn pieces in slot order (ENCHT=1 or 2,
// default 2), so sets can be checked with enchants on (round 40).
const { chromium, devices } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const secs = +(process.argv[2] || 20), station = +(process.argv[3] || 6), seeds = (process.argv[4] || '1,2').split(',').map(Number);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); // ONLY=none,font runs just those builds
const ENCH = (process.env.ENCH || '').split(',').filter(Boolean), ENCHT = +(process.env.ENCHT || 2);
// HERO=anchoress adds her own set (round 71). HERO=mendicant runs the same builds as the Mendicant with his own rites for each set (round 50).
const HERO = process.env.HERO || 'saint';
// Round 81: WOUNDS='{"xHalo":1}' runs every build with those Wounds; HPK=0.4 holds health at 40% (for Martyr's Fury).
const WOUNDS = JSON.parse(process.env.WOUNDS || '{}'), HPK = +(process.env.HPK || 1);
// Round 106: WARDEN=bellwright fights that Warden alone instead of the crowd and reports ttk, the seconds to kill it
// (null when it lives past the time given; the average then counts it at that time). Each try ends once the Warden falls.
const WARDEN = process.env.WARDEN || '';
// Round 209: GEMS=lone,press,... sets gems with those stats at GEMQ (100: the best roll) in every build.
const GEMS = (process.env.GEMS || '').split(',').filter(Boolean), GEMQ = +(process.env.GEMQ || 100);
// Each class's own sets (round 72) and the rites of each set.
const RITES = HERO === 'anchoress'
  ? { none: ['svolley', 'sward', 'shattered'], reliquary: ['svolley', 'sward', 'shattered'], glass: ['shrapnel', 'splinter', 'hundredshards'], thorn: ['flight', 'shardchain', 'relicpyre'], psalter: ['consecrate', 'mending', 'reliquaryfont'], lantern: ['emberrelic', 'shardknell', 'relicjudge'] }
  : HERO === 'mendicant'
  ? { none: ['smite', 'hook', 'tolling'], iron: ['nailburst', 'shards', 'hundredblows'], road: ['charge', 'vow', 'pyre'], alms: ['smite', 'wellspring', 'deluge'], gaol: ['shackleblow', 'chainsweep', 'verdict'], bell: ['cinderslam', 'toll', 'tolling'] }
  : HERO === 'smith'
  ? { none: ['effigy', 'bleedout', 'openfurnace'], cinder: ['dropham', 'lance', 'hunger'], anvil: ['anvilrush', 'carapace', 'ironshrine'], vein: ['boilstride', 'saws', 'monsoon'], furnace: ['redrush', 'spikenova', 'forgeheart'], redchain: ['redhook', 'leash', 'nailfield'] }
  : HERO === 'sling'
  ? { none: ['vault', 'jawbone', 'brokenseal'], stakes: ['vault', 'leadshot', 'fourposts'], lights: ['seals', 'glassfan', 'glassfall'], bonewall: ['palisade', 'skullburst', 'ribdome'], rattle: ['spurs', 'vents', 'collection'], dice: ['bonedust', 'bolas', 'deadodds'] }
  : { none: ['water', 'chain', 'rain'], nails: ['storm', 'nailring', 'volley'], stride: ['step', 'ward', 'pilgrim'], font: ['water', 'asperse', 'font'], confessor: ['brand', 'chain', 'greatpen'], choir: ['hymn', 'censer', 'rain'] };
const SETS = Object.keys(RITES).filter((k) => k !== 'none');
const BUILDS = [['none', null, null], ...SETS.map((k) => [k, k, null]), ...SETS.map((k, i) => [`${k}4+${SETS[(i + 2) % SETS.length]}2`, k, SETS[(i + 2) % SETS.length]])];
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13 landscape'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e)));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/?run'); await p.waitForTimeout(1500); if (process.env.SETK) await p.evaluate((o) => Object.assign(HS.SETK, o), JSON.parse(process.env.SETK)); // SETK='{"choir":1.5}' tries other set numbers
  if (process.env.JS) await p.evaluate(process.env.JS); // round 214: JS='RITE_K.font = 2' tries other numbers; PORT= another build
  // PASSIVES=a,b,c,d wears passives, TALENTS='{"might":5}' learns talents, LVL sets the Saint level (round 89).
  // RUB=might (or might,swift) sockets a tier III Rubric of each kind on all three rites of every build (round 100).
  // Round 126: ALTAR=id,id sockets those Hallowed powers (LEGENDS ids) on every build, as if learned at the altar.
  // Round 129: STRATUM=2|3 runs the descent in that stratum (for its Wardens and foes).
  await p.evaluate((k) => { window.__STR = k; }, +(process.env.STRATUM || 1));
  await p.evaluate((A) => { window.__ALT = A; }, (process.env.ALTAR || '').split(',').filter(Boolean));
  await p.evaluate(([P, T, L, RB]) => { window.__PAS = P; window.__TAL = T; window.__LVL = L; window.__RUB = RB; }, [(process.env.PASSIVES || '').split(',').filter(Boolean), JSON.parse(process.env.TALENTS || '{}'), +(process.env.LVL || 60), (process.env.RUB || '').split(',').filter(Boolean)]);
  if (process.env.NOSUT) await p.evaluate(() => { HS.SUTURES.length = 0; }); // round 199: NOSUT=1 runs the same WOUNDS with no Sutures, to see what the Sutures add
  const rows = [];
  for (const [name, main, second] of BUILDS.filter(([n]) => !ONLY.length || ONLY.includes(n))) for (const seed of seeds) {
    await p.evaluate(([st, main, second, R, seed, ENCH, ENCHT, HERO, WOUNDS, HPK, WARDEN, GEMS, GEMQ]) => {
      // The same dice for every build: items, map and crowd come from one seed.
      let x = seed * 2654435761 >>> 0; Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
      window.HS_AUTOSTIG = true; HS.tut.on = false; HS.DEV.god = false; HS.SAVE.virtues = {}; HS.SAVE.altar = { known: window.__ALT || [], sockets: Object.fromEntries((window.__ALT || []).map((id, i) => [`s${i}`, id])) }; HS.SAVE.passives = window.__PAS || []; HS.SAVE.talents = window.__TAL || {}; HS.SAVE.riteXp = {};
      const il = st, slots = ['hood', 'mantle', 'gloves', 'girdle', 'greaves', 'rosary', 'seal', 'relic', 'bow', 'quiver'];
      HS.SAVE.equip = {}; for (const sl of slots) HS.SAVE.equip[sl] = HS.makeItem(sl, 2, 'X', undefined, il);
      if (main) {
        const ms = HS.VSETS[main].slots.slice(0, second ? 4 : 6);
        for (const sl of ms) { const it = HS.makeItem(sl, 4, 'X', undefined, il); it.set = main; HS.SAVE.equip[sl] = it; }
        if (second) { let n = 0; for (const sl of HS.VSETS[second].slots) { if (n >= 2 || ms.includes(sl)) continue; const it = HS.makeItem(sl, 4, 'X', undefined, il); it.set = second; HS.SAVE.equip[sl] = it; n++; } }
        for (const sl of ['bow', 'quiver']) HS.SAVE.equip[sl] = HS.armsItem(main, sl, il);
      }
      // Each build casts its own set's rites (the braces were missing before round 50, so every build cast the none rites).
      const r = R[main || 'none']; HS.SAVE.lvl = window.__LVL || 60; HS.SAVE.hero = HERO; HS.SAVE[HERO === 'mendicant' ? 'mrites' : HERO === 'anchoress' ? 'arites' : HERO === 'smith' ? 'srites' : HERO === 'sling' ? 'lrites' : 'rites'] = { m1: r[0], m2: r[1], pen: r[2] };
      slots.forEach((sl, i) => { if (ENCH[i]) { HS.SAVE.equip[sl].ench = ENCH[i]; HS.SAVE.equip[sl].enchT = ENCHT; } });
      HS.SAVE.rubrics = []; HS.SAVE.rsock = {}; for (const rid of r) { HS.SAVE.rsock[rid] = []; (window.__RUB || []).forEach((k, j) => { const u = `b${rid}${k}`; HS.SAVE.rubrics.push({ u, r: rid, k, t: 3 }); HS.SAVE.rsock[rid][j] = u; }); } HS.rubBuild();
      HS.SAVE.gems = [0, 1, 2, 3].map((c) => ({ u: `g${c}`, c, r: 4, s: GEMS.filter((k) => HS.GEM_STATS[k].c === c).map((k) => [k, GEMQ]) })); HS.SAVE.gsock = HS.SAVE.gems.map((q) => q.u); HS.game.nextDiff = st - 1; HS.game.nextStratum = window.__STR || 1; HS.game.nextOmens = []; HS.newRun(); HS.tut.on = false; HS.game.stigAt = 1e9; HS.game.run.wounds = WOUNDS; HS.applyGear(true);
      for (const e of HS.enemies) e.dead = true;
      // The crowd: kept at 30 around the Saint. Damage taken is counted and healed back.
      const P = HS.player, home = { x: P.x, y: P.y }, mix = ['risen', 'crawler', 'acolyte', 'flagellant', 'risen'];
      window.__S = { taken: 0, kills0: HS.game.kills, t0: HS.game.time, hp: P.maxHp, dashT: 0, rk: 0, n: 0, ttk: null };
      if (WARDEN) { HS.spawnWarden(WARDEN); window.__W = HS.game.warden; }
      clearInterval(window.__iv);
      window.__iv = setInterval(() => {
        const S = window.__S; if (HS.game.state !== 'play') { HS.game.state = 'play'; HS.game.stig = null; }
        if (HERO === 'smith') { const H = Object.values(HS.game.run.hurt || {}).reduce((a, v) => a + v, 0); S.taken = H; if (P.hp < P.maxHp * 0.12) { S.saved = (S.saved || 0) + 1; P.hp = HS.SM().hp = P.maxHp * 0.6; } S.hpK = (S.hpK || 0) + P.hp / P.maxHp; } /* round 232: their health is what they fight with, so it is left alone but for a rescue under 12% */ else { if (P.hp < S.hp) S.taken += S.hp - P.hp; P.hp = P.maxHp * HPK; S.hp = P.hp; } S.n++; if (P.rainT > 0) S.rk++; // share of the time in Reckoning
        if (WARDEN && window.__W && window.__W.dead && S.ttk === null) S.ttk = HS.game.time - S.t0;
        const alive = WARDEN ? 30 : HS.enemies.filter((e) => !e.dead).length;
        for (let k = alive; k < 30; k++) { const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 60, m = HS.spawnMonster(mix[k % mix.length], home.x + Math.cos(a) * d, home.y + Math.sin(a) * d * 0.7, { room: HS.game.curRoom.id }); if (k % 10 === 0) m.tier = 'rare'; }
        HS.input.m1 = true; HS.input.m2 = true; HS.input.pen = true;
        if ((S.dashT -= 0.05) <= 0) { S.dashT = 1.4; const a = Math.random() * Math.PI * 2; HS.input.mx = Math.cos(a); HS.input.my = Math.sin(a); HS.input.dash = true; setTimeout(() => { HS.input.mx = (home.x - P.x) / 80; HS.input.my = (home.y - P.y) / 80; }, 150); setTimeout(() => { HS.input.mx = 0; HS.input.my = 0; }, 450); }
      }, 50);
    }, [station, main, second, RITES, seed, ENCH, ENCHT, HERO, WOUNDS, HPK, WARDEN, GEMS, GEMQ]);
    if (WARDEN) { for (let t = 0; t < secs * 2; t++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__S.ttk !== null)) break; } } else await p.waitForTimeout(secs * 1000);
    const m = await p.evaluate(() => { clearInterval(window.__iv); const S = window.__S, dt = HS.game.time - S.t0; return { kps: +((HS.game.kills - S.kills0) / dt).toFixed(2), takenPerS: Math.round(S.taken / dt), maxHp: HS.player.maxHp, secs: Math.round(dt), reck: +(S.rk / Math.max(1, S.n)).toFixed(2), ...(S.hpK ? { hpK: +(S.hpK / S.n).toFixed(2), saved: S.saved || 0, by: Object.entries(HS.game.run.dmgBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${Math.round(v / dt)}`).join(' ') } : {}), ttk: S.ttk === null ? null : +S.ttk.toFixed(1), wpart: window.__W ? +(1 - Math.max(0, window.__W.hp) / window.__W.maxHp).toFixed(3) : 0 }; });
    rows.push({ build: name, ...m }); if (m.by) console.log(JSON.stringify(rows[rows.length - 1]));
  }
  // Average the seeds of each build.
  const avg = BUILDS.filter(([n]) => !ONLY.length || ONLY.includes(n)).map(([name]) => { const r = rows.filter((q) => q.build === name), n = r.length; return { build: name, kps: +(r.reduce((a, q) => a + q.kps, 0) / n).toFixed(2), reck: +(r.reduce((a, q) => a + q.reck, 0) / n).toFixed(2), takenPerS: Math.round(r.reduce((a, q) => a + q.takenPerS, 0) / n), maxHp: Math.round(r.reduce((a, q) => a + q.maxHp, 0) / n), ...(WARDEN ? { ttk: +(r.reduce((a, q) => a + (q.ttk ?? secs), 0) / n).toFixed(1), killed: r.filter((q) => q.ttk !== null).length, est: +(r.reduce((a, q) => a + (q.ttk ?? secs / Math.max(0.01, q.wpart)), 0) / n).toFixed(1) } : {}) /* est: the seconds it would take, from the share of health removed */ }; });
  console.table(avg);
  console.log(JSON.stringify(avg));
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})();
