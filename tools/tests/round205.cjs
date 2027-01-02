// Round 205. node tools/tests/round205.cjs <outDir> [parts]
// parts: names (every sound the code asks for exists), decode (every take of both packs decodes, with its length and no
// clipping), fight (a crowd and a Warden with the output recorded: level, peaks, what was heard), menus (which sound each
// menu step makes), places (the echo and far-off sounds of each place). Recordings go to <outDir>/*.wav
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [,, out, parts = 'names,decode,fight,menus,places'] = process.argv; const P = new Set(parts.split(',')), errors = [], bad = [];
fs.mkdirSync(out, { recursive: true });
const wav = (file, b64, sr) => { const d = Buffer.from(b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(file, Buffer.concat([h, d])); };
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8'), index = JSON.parse(fs.readFileSync(path.join(__dirname, '../../assets/audio/sounds.json')));
  if (P.has('names')) {
    const have = new Set([...Object.keys(index.snd), 'hit0', 'kill0', 'kill1']), asked = new Set([...src.matchAll(/\bsfx(?:At)?\('(\w+)'/g)].map((m) => m[1]));
    for (const t of ['HIT_OF', 'LAND_OF', 'SHOT_OF', 'STEP_OF', 'TAKE_OF']) { const m = src.match(new RegExp(`const ${t} = \\{([^}]*)\\}`)); for (const q of m[1].matchAll(/'(\w+)'/g)) asked.add(q[1]); }
    const F = src.slice(src.indexOf(', FAR = {'), src.indexOf('const PAGE_DEPTH')).replace(/(\['\w+'), '\w+'\]/g, '$1]'); /* round 279: the second word is the landmark it comes from */ for (const q of F.matchAll(/'(\w+)'/g)) asked.add(q[1]);
    for (const q of src.matchAll(/snd: '(\w+)'/g)) asked.add(q[1]); for (const q of src.matchAll(/snd: \['(\w+)'/g)) asked.add(q[1]);
    for (const n of asked) if (!have.has(n)) bad.push(`no sound called ${n}`); console.log('names', asked.size, 'asked for,', Object.keys(index.snd).length, 'in the packs; never asked for by name:', Object.keys(index.snd).filter((n) => !asked.has(n) && !/^(die|cry|atk|roar|fall)_/.test(n)).join(' '));
  }
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('pageerror', (e) => errors.push(e.message));
  const start = async (q) => { await p.goto(`http://localhost:${process.env.PORT || 8123}/?${q}&dev`); await p.waitForFunction(() => window.HS && HS.room, null, { timeout: 30000 }); await p.waitForTimeout(500); await p.evaluate(() => { HS.tut.on = false; HS.AUDIO.log = {}; HS.AUDIO.played = []; HS.AUDIO.unlock(); }); await p.waitForFunction(() => HS.AUDIO.has('sting_warden'), null, { timeout: 30000 }); await p.waitForTimeout(1200); };
  const rec = () => p.evaluate(() => { const A = HS.AUDIO, s = A.ctx.createScriptProcessor(4096, 2, 2); window.__R = { s, d: [] }; s.onaudioprocess = (e) => { __R.d.push([new Float32Array(e.inputBuffer.getChannelData(0)), new Float32Array(e.inputBuffer.getChannelData(1))]); }; A.out.connect(s); s.connect(A.ctx.destination); });
  const stop = async (name) => { const r = await p.evaluate(() => { const { s, d } = __R; HS.AUDIO.out.disconnect(s); s.disconnect(); let pk = 0, sq = 0, n = 0, clip = 0; const o = new Int16Array(d.length * 8192); let i = 0; for (const [l, r] of d) for (let k = 0; k < 4096; k++) for (const v of [l[k], r[k]]) { const a = Math.abs(v); if (a > pk) pk = a; if (a > 1) clip++; sq += v * v; n++; o[i++] = Math.max(-1, Math.min(1, v)) * 32767; } const u = new Uint8Array(o.buffer); let t = ''; for (let k = 0; k < u.length; k += 32768) t += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return { pk, rms: 10 * Math.log10(sq / Math.max(1, n) + 1e-12), clip, sr: HS.AUDIO.ctx.sampleRate, b: btoa(t) }; }); wav(`${out}/${name}.wav`, r.b, r.sr); return { peak: +r.pk.toFixed(3), rms: +r.rms.toFixed(1), clipped: r.clip }; };
  const heard = () => p.evaluate(() => { const o = {}; for (const q of HS.AUDIO.played) o[q.name] = (o[q.name] || 0) + 1; HS.AUDIO.played = []; return o; });
  if (P.has('decode')) {
    await start('town'); const r = await p.evaluate(async () => { const A = HS.AUDIO, out = []; let n = 0, lead = 0, max = 0; A.wantSkins(); A.wantSmith(); A.wantSling(); for (let i = 0; i < 100 && !(A.packs.skin && A.packs.smith && A.packs.sling); i++) await new Promise((q) => setTimeout(q, 60)); for (const [name, S] of Object.entries(A.snd)) for (let t = 0; t < S.t.length; t++) { const [off, len, g, dur] = S.t[t]; try { const d = await new Promise((ok, no) => A.ctx.decodeAudioData(A.packs[S.p].slice(off, off + len), ok, no)); n++; lead = Math.max(lead, d.duration - dur); max = Math.max(max, g); if (d.duration < dur - 0.005) out.push(`${name}.${t} is cut short`); if (S.p === 'near' && d.duration > 7) out.push(`${name}.${t} is long`); if (!(g > 0) || g > 1.6) out.push(`${name}.${t} gain ${g}`); } catch (e) { out.push(`${name}.${t} does not decode`); } } return { n, lead, max, out }; });
    bad.push(...r.out); console.log('decode', r.n, 'takes, longest padding', r.lead.toFixed(3), 's, highest gain', r.max);
  }
  if (P.has('fight')) {
    for (const [k, hero] of (process.env.HERO ? [process.env.HERO] : ['saint', 'mendicant', 'anchoress', 'smith', 'sling']).entries()) {
      await start('town'); await p.evaluate(([h, st]) => { HS.SAVE.hero = h; HS.SAVE.lvl = 60; HS.SAVE.cleared = 20; HS.SAVE.diff = 5; HS.game.nextMap = 'rooms'; HS.game.nextStratum = st; HS.newRun(); }, [hero, k + 1]); await p.waitForFunction(() => HS.game.scene === 'wound' && HS.game.state === 'play', null, { timeout: 30000 }).catch(() => bad.push('the descent did not start'));
      await p.evaluate(() => { HS.game.god = true; HS.run && 0; if (HS.game.run) HS.game.run.auto = true; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; const ids = ['risen', 'crawler', 'rat', 'wisp', 'acolyte', 'knight']; try { HS.spawnMonster(ids[i % 6], HS.player.x + Math.cos(a) * (60 + i * 4), HS.player.y + Math.sin(a) * 50, {}); } catch { /* a wall */ } } });
      await rec(); await p.waitForTimeout(14000); await p.evaluate(() => { HS.spawnWarden(); }); await p.waitForTimeout(14000); const m = await stop(`fight-${hero}`), h = await heard(); if (m.clipped) bad.push(`${hero}: ${m.clipped} samples over full scale`); if (Object.keys(h).length < 12) bad.push(`${hero}: only ${Object.keys(h).length} sounds heard`);
      const live = await p.evaluate(() => ({ place: HS.AUDIO.at, mb: +(HS.AUDIO.bytes / 1e6).toFixed(1), kept: HS.AUDIO.buf.size, errs: HS.ERRS.length })); if (live.mb > 48) bad.push('too much sound kept'); console.log('fight', hero, JSON.stringify({ ...m, ...live }), JSON.stringify(h));
    }
  }
  if (P.has('menus')) {
    await start('town'); await p.evaluate(() => { HS.game.news = null; HS.game.lvUp = null; HS.game.dialog = null; HS.game.state = 'play'; }); await p.waitForTimeout(400); const step = async (n, fn) => { await heard(); await p.evaluate(fn); await p.waitForTimeout(260); const h = Object.keys(await heard()).filter((q) => !/^(far_|step|gust|crow|shutter)/.test(q)); console.log('menus', n, h.join(' ')); return h; };
    const want = async (n, fn, w) => { const h = await step(n, fn); if (!h.includes(w)) bad.push(`${n}: heard ${h.join(' ') || 'nothing'}, not ${w}`); };
    await want('open the bag', () => { HS.sfx('tap'); HS.game.state = 'inv'; }, 'open'); await want('to the rites', () => { HS.sfx('tap'); HS.game.state = 'rites'; }, 'page'); await want('close', () => { HS.sfx('tap'); HS.game.state = 'play'; }, 'close'); await want('a plain tap', () => { HS.sfx('tap'); }, 'tap');
  }
  if (P.has('places')) {
    await start('town'); for (const n of ['town', 'crypt', 'nave', 'hall', 'below', 'out', 'cell']) { const e = await p.evaluate((k) => { const t = performance.now(), b = HS.AUDIO.echo(k), d = b.getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return { secs: +b.duration.toFixed(2), max: +m.toFixed(2), ms: Math.round(performance.now() - t), nan: d.some((v) => v !== v) }; }, n); if (e.nan || !(e.max > 0.05)) bad.push(`echo ${n} is broken`); console.log('places', n, JSON.stringify(e)); }
    const w = await p.evaluate(() => HS.AUDIO.at); if (w !== 'town') bad.push(`in Vael the echo is ${w}`);
  }
  await b.close(); console.log('problems', bad.length, JSON.stringify(bad.slice(0, 20))); console.log('errors', errors.length, JSON.stringify([...new Set(errors)].slice(0, 6)));
  process.exit(bad.length + errors.length ? 1 : 0);
})();
