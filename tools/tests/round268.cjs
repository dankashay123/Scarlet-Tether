// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: [HERO=saint,smith (default all five)] [TEXT=large] node tools/tests/round268.cjs <outDir> [parts] [regions]
// people (every person in the regions: beside them, at work, in the talk box; regions picks some), cards (the fullest Wound cards of each class at 667x375, with
// Sutures and held Wounds: text problems and photos), sounds (which sounds each rite of a class asks for in a crowd: name x times @ second, rate, volume; no pictures).
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), OUT = process.argv[2], O = OUT + '/shots', PARTS = (process.argv[3] || 'people,cards').split(','), IDS = process.argv[4] ? process.argv[4].split(',') : null, PORT = process.env.PORT || 8123, HS5 = (process.env.HERO || 'saint,mendicant,anchoress,smith,sling').split(','), BIG = process.env.TEXT === 'large';
fs.mkdirSync(O, { recursive: true });
(async () => { const b = await chromium.launch(), errs = []; let bad = 0;
 if (PARTS.includes('people')) {
 const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
 await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('window.HS && HS.room && HS.player'); await p.waitForTimeout(400);
 for (const id of (IDS || ['moor', 'fen', 'ash', 'salt', 'isle', 'port'])) { await p.evaluate(`persist=()=>{}; tut.on=false; SAVE.story=10; SAVE.ending=SAVE.homecoming=1; SAVE.told=new Proxy({}, {get:()=>1}); SAVE.opts={...(SAVE.opts||{}),};Object.assign(game,{nextStory:null,nextHard:false,nextMap:null,nextStratum:1,nextDiff:11,nextRegion:'${id}',nextSeed:5000}); newRun(); game.state='play'; 0`); await p.waitForFunction(`game.state==='play' && room && room.npcs && game.run && game.run.region==='${id}'`, null, { timeout: 60000 }); await p.waitForTimeout(4500);
  const L = await p.evaluate(`room.npcs.map((n)=>[n.talk,n.x,n.y])`); console.log(id, JSON.stringify(L));
  for (const [t, x, y] of L) { for (const [k, dx] of [['near', 40], ['work', 90]]) { await p.evaluate(`DEV.god=true; enemies=[]; game.banner=null; game.state='play'; player.x=${x}+${dx}; player.y=${y}+16; unstick(player,5); camFollow(true); { const n=room.npcs.find((q)=>q.talk==='${t}'); if (${dx}>60) { n.tk={on:true,t:9,p:0,i:-1,f:1}; } } 0`); await p.waitForTimeout(700);
     const q = await p.evaluate(`[(${x}-cam.x)*innerWidth/W, (${y}-cam.y)*innerHeight/H]`); await p.screenshot({ path: `${O}/r268-${id}-${t}-${k}.png`, clip: { x: Math.max(0, Math.min(624, q[0] - 110)), y: Math.max(0, Math.min(240, q[1] - 110)), width: 220, height: 150 } }); }
   await p.evaluate(`playScene([['${t}','THE WATER TOOK FIVE VILLAGES IN ONE NIGHT. THE CHOIR SAID IT WAS RAIN.']]); 0`); await p.waitForTimeout(600); await p.screenshot({ path: `${O}/r268-${id}-${t}-talk.png`, clip: { x: 0, y: 220, width: 440, height: 170 } }); await p.evaluate(`game.dialog=null; game.state='play'; 0`); } }
 await p.close(); }
 if (PARTS.includes('cards')) {
 for (const h of HS5) { const p = await (await b.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.addInitScript(`localStorage.setItem('hollow-saint', JSON.stringify({hero:'${h}'}))`);
  await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('window.HS && HS.room && HS.player'); await p.waitForTimeout(400);
  const n = await p.evaluate(`persist=()=>{}; tut.on=false; SAVE.hero='${h}'; SAVE.story=10; SAVE.lvl=60; SAVE.told=new Proxy({}, {get:()=>1}); SAVE.opts={...(SAVE.opts||{}),text:'${BIG ? 'large' : 'normal'}'}; Object.assign(game,{nextStory:null,nextRegion:null,nextDiff:8}); newRun(); game.run.gold=9999;
   window.CS=WOUNDS.filter((c)=>!c.mythic&&(!c.hero||c.hero===heroId())&&!(typeof c.hero!=='string'&&false)).sort((a,b)=>heroText(b.text(1)).length-heroText(a.text(1)).length); CS.length`);
  const shot = async (n) => { await p.waitForTimeout(260); const t = await p.evaluate('HS.textProblems()'); if (t.length) (bad++, console.log)(h, n, JSON.stringify(t).slice(0, 300)); await p.screenshot({ path: `${O}/r268-${h}-${n}${BIG ? '-L' : ''}.png` }); };
  const show = (a) => p.evaluate(`game.state='stig'; game.stig={t:9,cards:${a},rolls:0}; 0`);
  await show('CS.slice(0,3)'); await shot('long'); await p.evaluate('for (const S of SUTURES) game.run.wounds[S.of[1]]=1; window.SC=CS.filter((c)=>SUTURES.some((q)=>q.of[0]===c.id)); 0'); await show('SC.slice(0,3)'); await shot('sut'); await show('SC.slice(3,6)'); await shot('sut2'); await show('CS.slice(3,6)'); await shot('long2');
  await p.evaluate(`(()=>{ const T=game.run.wounds||(game.run.wounds={}); for (const S of SUTURES) for (const q of S.of.slice(1)) T[q]=1; })()`);
  await p.evaluate(`(()=>{ const m=WOUNDS.filter((c)=>c.mythic&&(!c.hero||c.hero===heroId())); game.stig={t:9,cards:[m[m.length-1]],reveal:true,lost:['GREAT NAILS','SPLIT NAIL','PILLARS OF LIGHT']}; })()`); await shot('myth');
  await p.close(); }
 }
 if (PARTS.includes('sounds')) for (const h5 of HS5) { console.log(h5);
const HERO=h5, LIST={ saint: 'rites', mendicant: 'mrites', anchoress: 'arites', smith: 'srites', sling: 'lrites' }[HERO], CROWD=16;
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); p.on('pageerror',(e)=>errs.push(e.message)); await p.goto(`http://localhost:${PORT}/?run`); await p.waitForFunction('!!(window.HS && HS.room && HS.player)',null,{timeout:60000}); await p.waitForTimeout(400);
await p.evaluate((h)=>{ persist=()=>{}; SAVE.hero=h; SAVE.story=10; SAVE.cleared=14; SAVE.lvl=60; SAVE.orchard=true; SAVE.riteGot={blossom:1,shearing:1,swarm:1,deeproots:1,redseed:1}; SAVE.told=Object.fromEntries(Object.keys(GUIDE).map((k)=>[k,1])); window.UP0=update; window.SL0=[]; window.ST=0; const f=AUDIO.play; AUDIO.play=(n,o)=>{ SL0.push([n,ST,(o&&o.rate)||1,(o&&o.vol)??1]); }; },HERO);
const ALL=await p.evaluate(()=>['m1','m2','pen'].flatMap((sl)=>riteList(sl).map((r)=>[r.id,sl,r.name])));
for (const [id,sl,name] of ALL) {
      await p.evaluate(([id, sl, LIST, set, skin, CROWD]) => { update = UP0; SAVE[LIST] = { [sl]: id }; for (const q of SLOT_ORDER) SAVE.equip[q] = makeItem(q, 2, 'X', undefined, 12); if (set) for (const q of VSETS[set].slots) { const it = makeItem(q, 4, 'X', undefined, 12); it.set = set; SAVE.equip[q] = it; } if (skin) { SAVE.pskin = skin; SAVE.pskins = [skin]; }
        game.nextDiff = 11; game.nextStratum = 1; game.nextOmens = []; game.nextSeed = 12; game.nextMap = 'open'; game.nextEvs = []; newRun(); tut.on = false; game.state = 'play'; game.dialog = null; game.run.xpBase = 1e15; enemies = []; applyGear(true); player.hp = player.maxHp; DEV.god = true; player.iframes = 99;
        const C = [...room.rooms].sort((a, b) => b.w * b.h - a.w * a.h)[0]; player.x = (C.cx ?? C.x + C.w / 2) * (C.cx > 400 ? 1 : TILE); player.y = (C.cy ?? C.y + C.h / 2) * (C.cy > 400 ? 1 : TILE); unstick(player, 5); camFollow();
        for (let i = 0; i < CROWD; i++) { const a = i * 2.4, d = 34 + (i % 5) * 20 + (i > 15 ? 16 + i : 0), e = spawnMonster(['risen', 'acolyte', 'flagellant'][i % 3], player.x + Math.cos(a) * d, player.y + Math.sin(a) * d * 0.8, {}); e.spawnDelay = 0; e.asleep = false; e.state = 'move'; e.maxHp = e.hp = 1e7; e.cds = (e.cds || []).map(() => 99); unstick(e, 5); }
        game.run.dmgBy = {}; player.fireT = player.fireCd = sl === 'pen' ? 0.3 : 9; game.fervor = 100; if (isSling()) { SL().lights = 6; SL().lightT = game.time + 30; } player.penance = player.penSeen = T.penance.charge; player.m1cd = player.m2cd = 0; update = () => {};
        window.STEP = (n) => { for (let i = 0; i < n; i++) UP0(1 / 60); nums.length = 0; game.banner = game.toast = null; if (game.state !== 'play') game.state = 'play';  return [(player.x - cam.x) / W, (player.y - cam.y) / H]; }; STEP(6); if (isSmith()) { game.fervor = surgeCap(); SM().actT = game.time + 1; } input[sl] = true; }, [id, sl, LIST, process.env.SET || '', process.env.SKIN || '', CROWD]);
 const R=await p.evaluate((n)=>{ SL0.length=0; for (let i=0;i<n;i++){ ST=i; STEP(1); } const m={}; for (const [k,t,r,v] of SL0){ const q=m[k]||(m[k]={n:0,t,r,v}); q.n++; } return Object.entries(m).map(([k,q])=>`${k}x${q.n}@${(q.t/60).toFixed(2)} r${(+q.r).toFixed(2)} v${(+q.v).toFixed(2)}`); }, sl==='pen'?200:80);
 console.log(sl,id.padEnd(12),name.slice(0,22).padEnd(22),R.filter((q)=>!/^(hit_|step|crit|hurt|cry|m[A-Z])/.test(q)).join('  ')); }

 await p.close(); }
 console.log('bad', bad, 'errors', errs.length, errs.slice(0, 3)); await b.close(); process.exit(bad || errs.length ? 1 : 0); })();
