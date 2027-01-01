// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/round273.cjs <outDir> [WxH] [parts] [ids]
// Round 273: the Underfloor and the House Above. Parts:
//   talks   every quest of the Underfloor from its offer to its pay, each line read for its text (ids: quests)
//   hub     the Underfloor on this phone, a flight, its Warden killed, the end card, back to the Underfloor
//   seek    what lies about in the House (ids up1, up3, none0): it is there, can be used, counts
//   home    Nobody walks along through Vael, stays at the grave; also after a reload in between
//   pages   the flights, the loom, the last arms on their cards (HERO=, TEXT=large)
//   stairs  round 274: both stairs, the hole back and the climb (photos, each can be used, they move), health whole again after HALF OF YOU, quests named in the tracker
//   films   every picture of the two films (ids letters, whose)
//   dash    the five looks earned there
//   resume  a flight broken off by a reload goes on; lazy: a first visit without anything loaded
//   arms    the best build with the last arms in a flight (HERO=, FLIGHT=, SECS=, RANK=, NOARMS=1)
// `bad` counts quests that were not paid, texts with a problem and page errors: keep it at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), [, , OUT = 'out', V = '844x390', PARTS = 'talks,hub,seek,home,pages,stairs,films,dash,resume,lazy', IDS = ''] = process.argv, PORT = process.env.PORT || 8123, C = process.env.HERO || 'saint', T = V.split('x')[0] + (process.env.TEXT || ''), ids = IDS ? IDS.split(',') : null;
let bad = 0; const no = (...a) => { bad++; console.log('BAD', ...a); };
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const BASE = `tut.on=false;SAVE.introSeen=SAVE.walkDone=SAVE.walkStart=true;SAVE.ending=SAVE.homecoming=1;SAVE.story=STORY.length;SAVE.cleared=29;SAVE.lvl=100;SAVE.news=null;SAVE.above={f:5,th:0,n:0,hub:1,film:1,said:{},best:{}};`;
async function go(q, fn, keep) {
  const b = await chromium.launch(), [w, h] = V.split('x').map(Number), c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300))); const ev = (s) => p.evaluate(s), w8 = (ms) => p.waitForTimeout(ms), shot = (n) => p.screenshot({ path: `${OUT}/shots/r273-${n}.png` });
  const ready = () => p.waitForFunction(() => window.HS && HS.game && ['town', 'wound'].includes(HS.game.scene) && HS.game.state === 'play', null, { timeout: 90000 });
  const text = async (n) => { const t = await ev('JSON.stringify(HS.textProblems())'); if (t !== '[]') no('text', n, t.slice(0, 300)); };
  const land = async () => { for (let i = 0; i < 80 && (await ev("game.scene+' '+game.state")) !== 'wound play'; i++) await w8(250); await w8(500); };
  await p.goto(`http://localhost:${PORT}/${q}`); await ready(); await w8(500); await ev(`${keep ? '' : 'persist = () => {};'} tut.on = false; ${process.env.TEXT ? "SAVE.opts = { ...(SAVE.opts || {}), text: 'large' };" : ''} 0`);
  try { await fn({ p, ev, shot, w8, text, land, ready }); } catch (e) { no('test', String(e.stack || e).slice(0, 500)); }
  const he = await ev('JSON.stringify((HS.ERRS || []).slice(0, 3).map((e) => e.msg))').catch(() => '[]'); if (errs.length || he !== '[]') no('errors', errs.slice(0, 2), he); await b.close();
}
const PART = {
  talks: () => go(`?town&dev`, async ({ ev, shot, w8, text }) => {
    await ev(BASE + `SAVE.above.f=10;enterUnderfloor(true);0`); await w8(1500);
    const read = async (n) => { let k = 0; for (; k < 16 && (await ev("game.state==='dialog'&&!!game.dialog")); k++) { await ev('game.dialog.t=99;0'); await w8(60); await text(`${n} ${k}`); await ev('onTap(W/2,H-20);0'); await w8(60); } return k; };
    for (const k of ids || ['up0', 'up1', 'up2', 'up3', 'up4', 'up5', 'loom0', 'loom1', 'loom2', 'loom3', 'loom4', 'loom5', 'loom6', 'sum0', 'sum1', 'sum2', 'none0', 'none1']) {
      if (ids) await ev(`for(const q of Object.keys(SIDE))if(SIDE[q].above&&!${JSON.stringify(ids)}.includes(q))QS()['side_'+q]={st:'done',step:1,c:{}};0`);
      await ev(`ensureQuests();game.state='play';game.dialog=null;hubTalk(SIDE.${k}.giver);0`); const a = await read(`${k} offer`), film = await ev(`SIDE.${k}.film||''`);
      if (k === 'loom4') { await ev(`for(let i=0;i<4;i++)SAVE.bag.push(Object.assign(makeItem('hood',3),{ri:3}));SAVE.embers=400;hubTalk('hands');0`); await w8(200); await text('loom4 ask'); await shot(`ask-${T}`); await ev(`game.ask&&game.ask.yes();game.ask=null;0`); if ((await ev('embers()+SAVE.bag.length')) !== 101) no('loom4 did not take three pieces and 300 stones'); }
      else await ev(`{const q=QS().side_${k};for(const [g,m] of SIDE.${k}.goals)questBump(g,m);0}`);
      await w8(120); if ((await ev(`QS().side_${k}.step`)) !== 1) no(k, 'does not count'); if (k !== 'loom4') await ev(`game.state='play';game.dialog=null;hubTalk(SIDE.${k}.turn);0`); const b = await read(`${k} pay${film ? ' and film' : ''}`); await w8(250);
      const st = await ev(`[QS().side_${k}.st,aboveS().th,SAVE.gold]+''`); console.log(`${k}: ${a} lines, then ${b}, ${st}`); if (!st.startsWith('done')) no(k, 'is not paid'); await ev(`game.state='play';game.dialog=null;0`);
    }
    console.log(await ev(`JSON.stringify([armS(),SAVE.equip.bow&&SAVE.equip.bow.name,SAVE.equip.quiver&&SAVE.equip.quiver.name,looks().own.filter(q=>/starless|knock|upstairs|remainder|nobody/.test(q)).length])`));
  }),
  hub: () => go('?town', async ({ ev, shot, w8, text, land }) => {
    await ev(BASE + `SAVE.above.f=3;SAVE.above.th=40;SAVE.lore={m_tor:1,i_cloister:1};enterUnderfloor();0`); await w8(4000); await shot(`hub0-${T}`); await text('hub');
    for (const [i, [x, y]] of [[250, 330], [560, 380], [800, 400]].entries()) { await ev(`player.x=${x};player.y=${y};0`); await w8(1100); await shot(`hub${i + 1}-${T}`); await text(`hub ${i}`); }
    await ev(`openFlights();0`); await w8(300); await ev(`game.fl.f=4;onTap(flightsLayout().L.go.x+20,flightsLayout().L.go.y+8);0`); await land(); if ((await ev('game.run.above&&game.run.above.f')) !== 4) no('the flight did not begin');
    await ev(`game.state='play';spawnWarden(aboveWarden(4));0`); await w8(1200); await ev(`game.dialog=null;game.state='play';for(let i=0;i<4;i++)game.warden&&killEnemy(game.warden,1,0);0`); await w8(5500); await ev(`game.stig=null;game.state='play';finishDescent();0`); await w8(1500); await ev('onTap(W/2,H*0.86);0'); await w8(1300); await shot(`end-${T}`); await text('end card');
    for (let i = 0; i < 14 && (await ev('game.scene')) !== 'house'; i++) { await ev('onTap(W/2,H*0.86);0'); await w8(600); } await w8(1000); if (!(await ev(`game.scene==='house'&&!!room.hub&&aboveS().f===4&&aboveS().th>40`))) no('not back in the Underfloor with the flight cleared and threads', await ev('JSON.stringify([game.scene,aboveS()])')); await shot(`back-${T}`);
  }),
  seek: async () => { await Promise.all((ids || ['up1', 'up3', 'none0']).map((k) => go('?town', async ({ ev, shot, w8, land, text }) => {
    await ev(BASE + `SAVE.told=new Proxy({},{get:()=>1,has:()=>true});for(const q of ['up0','up1','up2','up3'])QS()['side_'+q]={st:'done',step:1,c:{}};QS().side_${k}={st:'active',step:0,c:{}};DEV.god=true;goAbove(4,[]);0`); await land();
    await ev(`enemies.length=0;{const q=room.seeks[0];player.x=q.x;player.y=q.y+26;}0`); await w8(900); await shot(`seek-${k}0`); await text(k); await ev(`room.interact.find(q=>Math.hypot(q.x-player.x,q.y-player.y)<60).use();0`);
    for (let i = 0; i < (k === 'up3' ? 48 : 5); i++) { await w8(1000); if (i === 4 || i === 20) { await shot(`seek-${k}${i}`); if (k === 'up3' && !(await ev(`holdOn()&&/LIGHT: \\d+%/.test(holdLine('side_up3'))?1:0`))) no('nothing says how long the lamp must burn'); } if (k === 'up3') { await ev(`{const q=room.chainM;if(q&&q.inn===false){player.x=q.x;player.y=q.y+26;}}0`); if (i % 6 === 1) { const o = (await ev('HS.textProblems()')).filter((s) => /LIGHT/i.test(s)); if (o.length) no('the lamp', i, JSON.stringify(o)); } } if (await ev(`game.state!=='play'`)) { if (await ev(`game.state==='dialog'`)) await text(`${k} words`); await ev(`if(game.dialog)game.dialog.t=99;if(game.state==='dialog')onTap(W/2,H-20);else{game.stig=null;game.state='play';}0`); } if (k === 'up3' && (await ev('!!QS().side_up3.c.herroom'))) break; }
    const c = await ev(`JSON.stringify(QS().side_${k}.c)`); console.log(k, c); if (c === '{}') no(k, 'did not count');
  }))); },
  home: () => go('?town', async ({ ev, shot, w8, text }) => {
    const S0 = BASE + `for(const k of ['up0','up1','up2','up3','up4','none0'])QS()['side_'+k]={st:'done',step:1,c:{}};`; await ev(S0 + `QS().side_none1={st:'active',step:0,c:{}};enterTown(false);0`); await w8(2200); const o = await ev('JSON.stringify(HS.townOverlaps())'); if (o !== '[]') no('overlaps', o);
    await ev(`player.x=HANG_AT.x;player.y=HANG_AT.y+34;0`); await w8(1000); await shot('home0'); await ev(`player.x=OSANNE_AT.x-160;player.y=OSANNE_AT.y+40;0`); await w8(1000); for (let i = 0; i < 18; i++) { await ev(`player.x+=9;player.y-=1;0`); await w8(110); } await w8(600); await shot('home1'); if ((await ev(`(()=>{const n=room.npcs.find(q=>q.trail);return n?Math.hypot(n.x-player.x,n.y-player.y):999})()`)) > 90) no('Nobody does not follow');
    await ev(`player.x=OSANNE_AT.x;player.y=OSANNE_AT.y+20;room.interact.find(q=>q.osanne).use();0`); const read = async () => { for (let i = 0; i < 14 && (await ev(`game.state==='dialog'`)); i++) { await ev('game.dialog.t=99;0'); await w8(60); await text('home'); await ev('onTap(W/2,H-20);0'); await w8(120); } }; await read(); await w8(1300); await read(); await w8(400); if ((await ev('QS().side_none1.st')) !== 'done') no('home is not paid'); await shot('home2');
    await ev(`QS().side_none1={st:'active',step:1,c:{homeward:1}};enterTown(false);0`); await w8(1800); await ev(`player.x=OSANNE_AT.x+34;player.y=OSANNE_AT.y+30;0`); await w8(800); await shot('home3'); await ev(`room.interact.find(q=>q.who&&q.who.talk==='nobody').use();0`); await read(); await w8(300); if ((await ev('QS().side_none1.st')) !== 'done') no('after a reload Nobody cannot be asked');
  }),
  pages: () => go(`?town&hero=${C}`, async ({ ev, shot, w8, text }) => {
    await ev(BASE + `SAVE.hero='${C}';SAVE.above={f:3,th:63,n:4,hub:1,film:1,said:{},best:{1:412,2:388,3:655}};SAVE.trophies={wholeweight:{n:2,st:{}},saintabove:{n:1,st:{}}};enterUnderfloor(true);0`); await w8(1200);
    const pr = async (n, s) => { await ev(`${s};0`); await w8(400); await text(n); await shot(`${n}-${C}-${T}`); };
    await pr('fl0', `game.state='play';game.dialog=null;game.toast=null;openFlights()`); await pr('fl1', `QS().side_sum0={st:'active',step:0,c:{}};openFlights();game.fl.sub=['half','clock','wounds'];game.fl.f=1`); await pr('loom0', `game.state='play';openLoom()`); await pr('loom1', `armS().bow=4;armGive('bow')`); await pr('loom2', `armS().bow=10;armS().quiver=8;armGive('bow');armGive('quiver');game.loom.sl='quiver'`); await pr('loom3', `game.loom.sl='bow'`);
    await ev(`game.state='play';openInventory();0`); for (const sl of ['bow', 'quiver']) for (let i = 0; i < 3; i++) await pr(`card-${sl}${i}`, `game.inv.sel={from:'equip',slot:'${sl}',pg:${i}}`);
  }),
  stairs: () => go('?town', async ({ ev, shot, w8, land, text }) => {
    const use = (l) => ev(`(()=>{const it=room.interact.find((i)=>i.label==='${l}');if(!it)return 'none';for(let a=0;a<40;a++)for(let r=4;r<(it.r||30);r+=4){const x=it.x+Math.cos(a)*r,y=it.y+Math.sin(a)*r;if(![[-5,0],[5,0],[0,-3],[0,3]].some(([q,w])=>room.isSolid(Math.floor((x+q)/TILE),Math.floor((y+w)/TILE))))return JSON.stringify([Math.round(x),Math.round(y)]);}return 'shut';})()`);
    const stand = async (l) => { const at = await use(l); if (at[0] !== '[') { no(l, at); return; } const [x, y] = JSON.parse(at); await ev(`game.state='play';game.dialog=null;player.x=${x};player.y=${y};0`); await w8(900); if ((await ev(`game.interact?game.interact.label:''`)) !== l) no(l, 'is not the button offered:', await ev(`game.interact?game.interact.label:''`)); };
    const moves = async (k) => { const s = await ev(`(()=>{const p=room.props.find((q)=>q.kind==='${k}');if(!p)return 0;const f=new Set(),o=spr,t=game.real;for(let i=0;i<8;i++){game.real=t+i*0.143;const c=ctx.drawImage;ctx.drawImage=function(im,x,y){if(im===IMG.joist&&SPR.joist.anims[p.anim].some((q)=>q.x===x&&q.y===y))f.add(x+','+y);return c.apply(this,arguments);};render();delete ctx.drawImage;}game.real=t;return f.size})()`); if (s < 4) no(k, 'does not move', s); };
    await ev(BASE + `SAVE.told=new Proxy({},{get:()=>1,has:()=>true});ensureQuests();for(const q of ['up0','loom0','sum0'])QS()['side_'+q]={st:'active',step:0,c:{}};enterTown(false);0`); await w8(4200); await stand('GO UP'); await moves('hangstair'); await shot(`stairs-vael-${T}`); await text('tracker in Vael');
    const full = +(await ev('player.maxHp')); await ev(`goAbove(2,['half']);0`); await w8(700); await shot(`stairs-climb-${T}`); await text('the climb'); await land(); const half = +(await ev('player.maxHp')); if (Math.abs(half / full - 0.5) > 0.02) no('HALF OF YOU takes', half, 'of', full); await ev(`enterUnderfloor(true);0`); await w8(2600);
    const hp = async (w) => { const [a, b] = JSON.parse(await ev('JSON.stringify([player.hp,player.maxHp])')); console.log(w, a, b, 'was', full); if (b !== full || a !== b) no('health in', w, a, b, 'not', full); }; await hp('the Underfloor');
    await stand('GO UP'); await moves('hubstair'); await shot(`stairs-hub-${T}`); await text('tracker in the Underfloor'); await stand('BACK TO VAEL'); await moves('newel'); await shot(`stairs-gap-${T}`); await ev(`enterTown(false);0`); await w8(2600); await hp('Vael');
  }),
  films: () => go('?town', async ({ ev, shot, w8, text }) => { await ev(BASE + '0'); for (const F of ids || ['letters', 'whose']) { await ev(`playFilm('${F}');0`); await w8(1200); const n = await ev(`FILM['${F}'].lines.length`); for (let i = 0; i < n; i++) { await ev(`game.dialog.i=${i};game.dialog.t=0;drawNarration.kind=null;0`); await w8(2200); await shot(`film-${F}${i}a-${T}`); await w8(2600); await shot(`film-${F}${i}b-${T}`); await text(`${F} ${i}`); } await ev(`game.dialog=null;game.state='play';0`); } }),
  dash: () => go('?run&plain', async ({ ev, shot, w8 }) => { await ev(BASE + `SAVE.hero='${C}';DEV.god=true;game.nextDiff=29;game.nextStratum=6;game.nextMap='rooms';game.nextSeed=9;game.nextAbove={f:1,sub:[]};newRun();tut.on=false;game.state='play';enemies.length=0;0`); await w8(1500); for (const id of ['starless', 'knock', 'upstairs', 'remainder', 'nobody']) for (const d of [0, 1]) { await ev(`looks().dash='${id}';startDash(player,{dir:${d ? 'Math.PI' : 0}});0`); await w8(d ? 330 : 170); await shot(`dash-${id}${d}`); await w8(700); } }),
  resume: () => go('?town', async ({ p, ev, shot, w8, land }) => {
    await ev(BASE + `persist();goAbove(3,['half']);0`); await land(); const a = await ev(`(()=>{game.run.gold=1234;threadsGive(3,player.x,player.y);return JSON.stringify([game.run.seed,room.rooms.length,game.run.above,aboveS().th])})()`); await w8(2200); await ev(`game.state='pause';0`); await w8(400);
    await p.goto('about:blank'); await p.goto(`http://localhost:${PORT}/?town`); await w8(3500); if (!(await ev('!!SAVE.suspend'))) return no('nothing kept'); await ev('tut.on=false;resumeGo(SAVE.suspend);0'); await land(); const b = await ev(`JSON.stringify([game.run.seed,room.rooms.length,game.run.above,aboveS().th])`); console.log(a, b, 'gold', await ev('game.run.gold')); if (a !== b || (await ev('game.run.gold')) !== 1234) no('not the same flight'); await shot('resume');
  }, true),
  lazy: () => go('?town&lazy', async ({ p, ev, shot, w8, land, ready }) => { await ev(BASE + 'persist();0'); await p.goto(`http://localhost:${PORT}/?town&lazy`); await ready(); await w8(300); await ev(`tut.on=false;enterUnderfloor(true);0`); for (const t of [300, 1200]) { await w8(t); await shot(`lazy${t}`); } if (!(await ev(`got('joist')`))) no('the Underfloor has no pictures'); await ev('goAbove(1,[]);0'); await land(); if (!(await ev(`got('mon_above')&&got('joist')`))) no('the House has no pictures'); await shot('lazy-up'); }, true),
  arms: () => go(`?town&hero=${C}`, async ({ ev, shot, w8, land }) => {
    const F = +(process.env.FLIGHT || 1), R = +(process.env.RANK || 10), secs = +(process.env.SECS || 30); await ev(BASE + `SAVE.hero='${C}';SAVE.above.f=9;SAVE.told=new Proxy({},{get:()=>1,has:()=>true});bestWear(BEST['${C}']);if(${process.env.NOARMS ? 0 : 1}){armS().bow=${R};armS().quiver=${R};armGive('bow');armGive('quiver');}applyGear(true);goAbove(${F},[]);0`); await land(); await ev(`${process.env.GOD === '0' ? '' : 'DEV.god=true;'}game.run.auto=true;SAVE.autoW={...(SAVE.autoW||{}),on:true};0`);
    for (let t = 0, k = 0; t < secs; t++) { await w8(1000); if (k < 6 && t % 4 === 2) await shot(`arms-${C}${k++}`); if ((await ev('game.state')) === 'dead') break; }
    console.log(C, F, await ev(`JSON.stringify({st:game.state,t:game.time|0,kills:game.kills,hp:[player.hp|0,player.maxHp|0],did:Object.entries(game.run.dmgBy||{}).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([a,b])=>[a,(b/1e9)|0]),warden:game.warden&&[game.warden.type,(game.warden.hp/game.warden.maxHp).toFixed(2)]})`));
  }),
};
(async () => { for (const k of PARTS.split(',')) { if (!PART[k]) { no('no part', k); continue; } console.log(`-- ${k}`); await PART[k](); } console.log('bad', bad); })();
