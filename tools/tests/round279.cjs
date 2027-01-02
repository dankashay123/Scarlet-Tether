// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: node tools/tests/round279.cjs <outDir> [WxH] [parts] [ids]
// Round 279. Parts:
//   rooms   the House's supper room, bedroom and picture room (ids): each there on SEEDS= maps, furnished with its own things only; one wide photo each
//   ends    the House's common foes falling (ids vacancy, borrowed, remainder, guest): seven moments in a row, the sounds, that they lie and then go
//   night   Vael after dark, each season (ids snow, flood, candles, ash): the light of its windows on the street, the lamps' air, walkers' lanterns; six photos a season
// Keep `bad` at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), [, , OUT = 'out', V = '844x390', PARTS = 'rooms,ends,night', IDS = ''] = process.argv, PORT = process.env.PORT || 8123, C = process.env.HERO || 'saint', ids = IDS ? IDS.split(',') : null;
let bad = 0; const no = (...a) => { bad++; console.log('BAD', ...a); }; fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const BASE = `tut.on=false;SAVE.introSeen=SAVE.walkDone=SAVE.walkStart=true;SAVE.ending=SAVE.homecoming=1;SAVE.story=STORY.length;SAVE.cleared=29;SAVE.lvl=100;SAVE.news=null;SAVE.told=Object.fromEntries(Object.keys(GUIDE).map((k)=>[k,1]));SAVE.above={f:5,down:5,th:0,n:0,hub:1,film:1,said:{},best:{}};`;
async function go(fn, o = {}) {
  const b = await chromium.launch(), [w, h] = (o.view || V).split('x').map(Number), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DPR || 1 }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300))); const ev = (f, a) => p.evaluate(f, a), w8 = (ms) => p.waitForTimeout(ms), shot = (n) => p.screenshot({ path: `${OUT}/shots/r279-${n}.png` });
  const text = async (n) => { const t = await ev('JSON.stringify(HS.textProblems())'); if (t !== '[]') no('text', n, t.slice(0, 300)); };
  const land = async () => { for (let i = 0; i < 120 && (await ev("game.scene+' '+game.state")) !== 'wound play'; i++) await w8(250); await w8(400); };
  await p.goto(`http://localhost:${PORT}/?town&plain`); await p.waitForFunction(() => window.HS && HS.game && HS.game.scene === 'town' && HS.game.state === 'play', null, { timeout: 90000 }); await w8(300);
  await ev(`persist = () => {}; SAVE.hero = '${C}'; ${process.env.TEXT ? "SAVE.opts = { ...(SAVE.opts || {}), text: 'large' };" : ''} ${BASE} applyGear(true); 0`);
  try { await fn({ p, ev, shot, w8, text, land }); } catch (e) { no('test', String(e.stack || e).slice(0, 500)); }
  const he = await ev('JSON.stringify((HS.ERRS || []).slice(0, 3).map((e) => e.msg + " " + (e.stack || "").slice(0, 200)))').catch(() => '[]'); if (errs.length || he !== '[]') no('errors', errs.slice(0, 2), he); await b.close();
}
const calm = `window.cl=setInterval(()=>{if(game.state==='stig')game.state='play';player.hp=player.maxHp;if(game.run){game.run.pending=0;game.run.level=1;game.run.xp=0;}},50);0`, up = (f, seed) => `game.nextSeed=${seed};if(game.run)game.run.homed=1;goAbove(${f},[]);0`;
const PART = {
  rooms: () => go(async ({ ev, shot, w8, land }) => {
    const want = ids || ['supperroom', 'bedroom', 'pictureroom'], seen = {}; for (const seed of (process.env.SEEDS || '7,31').split(',')) { await ev(up(3, seed)); await land(); await ev(calm); await ev(`T.viewH = ${(process.env.WH || '1000x560').split('x')[1]}; resize(); renderHud = () => {}; renderBanner = () => {}; drawPlayer = () => {}; updateCrossbow = () => {}; for (const k in room.hour || {}) delete room.hour[k]; room.hour = { t: 999 }; 0`);
      const L = JSON.parse(await ev(`JSON.stringify(room.rooms.filter((r) => ${JSON.stringify(want)}.includes(r.use)).map((r) => { const q = room.props.filter((p) => p.x > r.x0 * 16 && p.x < (r.x1 + 1) * 16 && p.y > r.y0 * 16 && p.y < (r.y1 + 2) * 16); return [r.use, r.cx, r.cy, q.filter((p) => p.sheet === 'hroom').length, q.filter((p) => /^rm_(table|bench|bed|cupboard|chair)$/.test(p.anim || p.kind)).length]; }))`));
      for (const [u, x, y, n, old] of L) { (seen[u] ||= []).push(n); if (old) no(u, 'still has furniture of Vael', old); if (seen[u].length > 2) continue; await ev(`enemies.length=0;player.x=${x}*16+8;player.y=${y}*16+8;game.banner=game.toast=null;0`); await w8(450); await ev('enemies.length=0;0'); await w8(60); await shot(`room-${u}-${seed}`); } }
    for (const u of want) { console.log(u, 'pieces', (seen[u] || []).join(' ')); if (!seen[u]) no(u, 'is in no flight'); else if (Math.max(...seen[u]) < 5) no(u, 'is hardly furnished'); }
  }, { view: process.env.WH || '1000x560' }),
  ends: () => go(async ({ p, ev, w8, land }) => {
    await ev(up(2, 7)); await land(); await ev(calm); const L = ids || await ev('Object.keys(OWN_END)'), at = [0.04, 0.16, 0.28, 0.4, 0.55, 0.9, 7.0];
    await ev(([n, m]) => { const c = document.createElement('canvas'); c.width = n * 200; c.height = m * 150; window.REEL = c; window.HEARD = null; const play = AUDIO.play; AUDIO.play = (q, o = {}) => { if (HEARD) HEARD.push([q, +(game.time - T0).toFixed(2)]); return play(q, o); }; const r = room.rooms.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a), room.rooms[0]); room.hour = { t: 999 }; window.P0 = [r.cx * 16 + 8, r.cy * 16 + 30]; player.x = P0[0] - 90; player.y = P0[1]; unstick(player, 5); player.fireCd = 1e9; DEV.god = true; }, [at.length, L.length]);
    for (const [r, id] of L.entries()) { await ev((id) => { enemies.length = 0; hazards.length = 0; falls.length = 0; gores.length = 0; drops.length = 0; player.fireCd = 1e9; const e = spawnMonster(id, P0[0], P0[1], { room: 0, affixes: [] }); e.spawnDelay = 0; e.state = 'move'; e.speed = e.speedK = 0; e.cds = e.cds.map(() => 99); e.face = -1; window.EE = e; }, id); await w8(300);
      await ev(() => { EE.x = P0[0]; EE.y = P0[1]; window.T0 = game.time; window.HEARD = []; killEnemy(EE, 1, 0); drops.length = 0; });
      for (const [k, t] of at.entries()) { await p.waitForFunction((t) => game.time - T0 >= t, t, { timeout: 30000, polling: 'raf' }); await ev(([k, r, t, id]) => { const C = document.querySelector('canvas'), z = C.width / W, g = REEL.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(C, (P0[0] - cam.x - 50) * z, (P0[1] - cam.y - 60) * z, 100 * z, 75 * z, k * 200, r * 150, 198, 148); g.fillStyle = '#ffd66e'; g.font = '11px sans-serif'; g.fillText(k ? t : id, k * 200 + 4, r * 150 + 12); drops.length = 0; player.fireCd = 1e9; game.banner = game.toast = null; }, [k, r, t, id]); }
      const q = await ev(() => ({ n: falls.length, H: HEARD })); if (!q.n) no(id, 'does not lie there'); await p.waitForFunction(() => game.time - T0 > 8.2, null, { timeout: 20000 }); if (await ev('falls.length')) no(id, 'never goes'); const own = q.H.filter(([s]) => /down_|rustle|cordsnap/.test(s)); if (own.length < 2) no(id, 'falls without its sounds'); console.log(id, q.H.map(([s, t]) => `${s}@${t}`).join(' ').slice(0, 200)); }
    fs.writeFileSync(`${OUT}/shots/r279-ends.png`, Buffer.from((await ev(() => REEL.toDataURL())).split(',')[1], 'base64'));
  }),
  night: async () => { for (const id of ids || ['snow', 'flood', 'candles', 'ash']) await go(async ({ ev, shot, w8 }) => {
    await ev(async (id) => { game.forceSeason = SEASONS.findIndex((S) => S.id === id); await seasonArt(seasonNow().S.fall); enterTown(false); game.state = 'play'; game.dialog = null; for (const w of room.wins) { w.life = 1; w.on = true; w.k = 1; w.t = 99; } for (const L of room.lamps) { L.on = true; L.t = 300; } renderHud = () => {}; renderBanner = () => {}; }, id); await w8(800);
    const s = await ev('({ season: room.season, w: room.wins.length, f: room.wins.filter((w) => w.foot != null).length, lan: room.npcs.filter((n) => n.lan).length, lamps: room.lamps.length })'); console.log(id, JSON.stringify(s)); if (s.season !== id || s.f < 20 || s.lan < 2) no(id, 'has no light outside', JSON.stringify(s));
    for (let k = 0; k < 7; k++) { await ev((k) => { const L = [[1180, 1596], [640, 1400], [1000, 1070], [2360, 1400], [1440, 1000]], n = room.npcs.filter((q) => q.lan)[k - 5], [x, y] = L[k] || [n.x - 24, n.y + 24]; player.x = x; player.y = y; unstick(player, 5); camFollow(); game.banner = game.toast = null; }, k); await w8(700); await shot(`night-${id}-${k}`); } }); },
};
(async () => { for (const k of PARTS.split(',')) { const was = bad; await PART[k](); console.log('part', k, bad === was ? 'ok' : 'BAD'); } console.log('bad', bad); console.log('errors', bad); process.exit(bad ? 1 : 0); })();
