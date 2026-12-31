// Playwright check. Serve the repo on :8123 first (PORT=).
// Usage: [HERO=saint] [TEXT=large] node tools/tests/round272.cjs <outDir> [WxH] [parts] [ids]
// Round 272. Parts:
//   ends     what happens at the end of each chapter: the films and the scenes in the streets, three photos each, their text; every chapter has one (ids: chapters)
//   skins    the four grand skins standing, running and dashing (ids: skins)
//   portals  the five grand portals open in Vael (ids: portals)
//   home     the way home after a Warden is the portal that is worn
//   xp       every quest gives experience
// `bad` counts what is missing, text problems and page errors: keep it at 0.
const { chromium } = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch { return require('playwright'); } })();
const fs = require('fs'), [, , OUT = 'out', V = '844x390', PARTS = 'ends,skins,portals,home,xp', IDS = ''] = process.argv, PORT = process.env.PORT || 8123, C = process.env.HERO || 'saint', T = V.split('x')[0] + (process.env.TEXT || ''), ids = IDS ? IDS.split(',') : null;
let bad = 0; const no = (...a) => { bad++; console.log('BAD', ...a); }; fs.mkdirSync(`${OUT}/shots`, { recursive: true });
async function go(q, fn) {
  const b = await chromium.launch(), [w, h] = V.split('x').map(Number), p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
  const ev = (s) => p.evaluate(s), w8 = (ms) => p.waitForTimeout(ms), shot = (n) => p.screenshot({ path: `${OUT}/shots/r272-${n}.png` }), text = async (n) => { const t = await ev('JSON.stringify(HS.textProblems())'); if (t !== '[]') no('text', n, t.slice(0, 300)); };
  await p.goto(`http://localhost:${PORT}/${q}`); await p.waitForFunction(() => window.HS && HS.game && ['town', 'wound'].includes(HS.game.scene) && HS.game.state === 'play', null, { timeout: 90000 }); await w8(500);
  await ev(`persist = () => {}; tut.on = false; SAVE.hero = '${C}'; SAVE.introSeen = SAVE.walkDone = SAVE.walkStart = true; ${process.env.TEXT ? "SAVE.opts = { ...(SAVE.opts || {}), text: 'large' };" : ''} 0`);
  try { await fn({ ev, w8, shot, text }); } catch (e) { no('test', String(e.stack || e).slice(0, 400)); } const he = await ev('JSON.stringify((HS.ERRS || []).slice(0, 3).map((e) => e.msg))'); if (errs.length || he !== '[]') no('errors', errs.slice(0, 2), he); await b.close();
}
const PART = {
  ends: () => go('?town', async ({ ev, w8, shot, text }) => {
    await ev(`SAVE.story = 9; openArt(); ['salt', 'past', 'front', 'mon_warden'].forEach((s) => sheet(s)); 0`); await w8(2500); const all = await ev('STORY.map((C, k) => [k, FILM[`ch${k}`] ? 1 : 0, CH_EV[k] ? 1 : 0])');
    for (const [k, film, scene] of all) { if (!film && !scene) no('chapter', k + 1, 'has no end'); if (ids && !ids.includes(String(k + 1))) continue;
      for (const kind of [film && 'film', scene && 'scene'].filter(Boolean)) { await ev(`game.dialog = null; game.stage = null; game.state = 'play'; window.ENDED = 0; ${kind === 'film' ? `playFilm('ch${k}', () => { ENDED = 1; })` : `chEvent(${k}, () => { ENDED = 1; })`}; 0`); await w8(500); const n = await ev('game.dialog.lines.length');
        for (let i = 0; i < n; i++) { await ev(`game.dialog.i = ${i}; game.dialog.t = 0; 0`); await w8(1900); await ev('game.dialog.t = 99; 0'); await w8(150); await shot(`end${k + 1}-${kind}${i}-${T}`); await text(`${k + 1} ${kind} ${i}`); }
        for (let i = 0; i < 6 && !(await ev('ENDED')); i++) { await ev('if (game.dialog) { game.dialog.i = game.dialog.lines.length - 1; game.dialog.t = 99; onTap(W / 2, H - 20); } 0'); await w8(250); } if (!(await ev('ENDED'))) no('chapter', k + 1, kind, 'does not end'); await ev(`stageEnd(true); 0`).catch(() => {}); } }
  }),
  skins: () => go('?run&plain', async ({ ev, w8, shot }) => { const L = ids || await ev(`PSKINS.filter((s) => s.grand).map((s) => s.id)`); if (!ids && L.length !== 4) no('grand skins', L); await ev('DEV.god = true; enemies.length = 0; 0'); for (const id of L) { await ev(`SAVE.pskins = [...new Set([...(SAVE.pskins || []), '${id}'])]; SAVE.pskin = '${id}'; 0`); await w8(1800); if ((await ev('pskin()')) !== id) no('skin', id, 'is not worn'); await shot(`skin-${id}-${C}0`); await ev('startDash(player, { dir: 0 }); 0'); await w8(180); await shot(`skin-${id}-${C}1`); await w8(700); } }),
  portals: () => go('?town', async ({ ev, w8, shot }) => { const L = ids || await ev('PORTALS.filter((s) => s.grand).map((s) => s.id)'); if (!ids && L.length !== 5) no('grand portals', L); for (const id of L) { await ev(`SAVE.portals = ['${id}']; SAVE.portalSkin = '${id}'; sheet('portal_${id}'); 0`); await w8(900); if (!(await ev(`got('portal_${id}') && portalSkin().id === '${id}'`))) no('portal', id); } }),
  home: () => go('?run&plain', async ({ ev, w8, shot }) => { const id = await ev('PORTALS.filter((s) => s.grand)[0].id'); await ev(`SAVE.portals = ['${id}']; SAVE.portalSkin = '${id}'; sheet('portal_${id}'); DEV.god = true; spawnWarden('bellwright'); 0`); await w8(1500); await ev(`game.state = 'play'; game.dialog = null; for (let i = 0; i < 4; i++) if (game.warden) killEnemy(game.warden, 1, 0); 0`); await w8(6000); await ev(`game.stig = null; game.state = 'play'; if (game.waystone) { player.x = game.waystone.x - 50; player.y = game.waystone.y + 20; } 0`); await w8(900); for (let i = 0; i < 6; i++) { await ev(`game.stig = null; if (game.state !== 'play') game.state = 'play'; 0`); await w8(80); } await shot('wayhome'); if (!(await ev('!!game.waystone'))) no('no way home'); }),
  xp: () => go('?town', async ({ ev }) => { const r = await ev(`(() => { const o = []; for (const [k, D] of Object.entries(SIDE)) { SAVE.lvl = 20; SAVE.lxp = 0; const a = qxpGive('side_' + k); if (!/[1-9]/.test(a)) o.push(k); } for (let k = 0; k < STORY.length; k++) if (!/[1-9]/.test(qxpGive('story' + k))) o.push('story' + k); for (const k of Object.keys(RSIDE)) if (!/[1-9]/.test(qxpGive('rside_' + k))) o.push(k); return JSON.stringify(o); })()`); if (r !== '[]') no('no experience for', r); }),
};
(async () => { for (const k of PARTS.split(',')) { if (!PART[k]) { no('no part', k); continue; } console.log(`-- ${k}`); await PART[k](); } console.log('bad', bad); })();
