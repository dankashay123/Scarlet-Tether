#!/usr/bin/env python3
# Builds the game's sound effects: python3 tools/sound/build.py [names or parts ...]
# SOUND_LIB is the folder with the CC0 libraries (tools/sound/README.md); BUILD_DIR keeps the finished
# takes between runs, so naming a few sounds only rebuilds those. Writes assets/audio/near.pack,
# far.pack, core.pack (the first minutes, fetched first), skin.pack (the premium skins' weapons), smith.pack (the Bloodsmith),
# sling.pack (the Ossuarist) and sounds.json. --pack only cuts the packs anew. The 48 kHz wav of each take stays in BUILD_DIR. --only skips the packs.
# --swap (round 264) builds the named sounds and puts their takes into the packs in place of the old ones; every other take is copied as it is.
# --part=sling (round 252) builds that file's sounds and its pack alone: every other pack, and every other line of sounds.json, stays as it is.
import hashlib, json, os, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import kit
from book import BOOK, recipes
PART = recipes(sys.argv)  # each file fills the book
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'audio')
TMP = os.environ.get('BUILD_DIR', '/tmp/hollow-sound')
# What the menus, Vael and the first fights need (round 228).
CORE = set('tap open close page shoot slash stab shing chime glass dash hit_flesh hit_bone hit_spirit hit_vermin crit kill hurt gold pickup dose swing mswing mslam mcast eshot block thunk splat break cast knell step_stone step_dirt wade door_open door_shut stairs atk_flesh atk_bone growl levelup chain thurible flask'.split())

def make(job):
    name, t = job; b = BOOK[name]; t0 = time.time()
    try: x = b['fn'](t, kit.rng(name, t))
    except Exception as e: return name, t, f'{type(e).__name__}: {e}'
    x = np.asarray(x, float)
    if b['cap'] and len(x) > b['cap'] * kit.SR: x = kit.edge(x[: int(b['cap'] * kit.SR)].copy(), 0, b['cap'] / 3)
    if b['speak']: x = kit.speak(x, b['speak'])
    x = kit.finish(np.asarray(x, float), b['hot'], fade=b['fade'], low=b['low'], st=b['st'], bal=b['bal'])
    f = os.path.join(TMP, f'{name}.{t}'); sf.write(f + '.wav', x, kit.SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-c:a', 'libmp3lame', '-q:a', str(b['q']), '-ar', '48000', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '1', f + '.mp3'], check=True)
    json.dump({'L': round(float(kit.loud(x)), 2), 'dur': round(len(x) / kit.SR, 3)}, open(f + '.json', 'w'))
    return name, t, f'{len(x) / kit.SR:.2f}s L{kit.loud(x):.0f} {time.time() - t0:.1f}s'

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; os.makedirs(TMP, exist_ok=True)
    names = [n for n in BOOK if not a or any(n == q or (q.endswith('*') and n.startswith(q[:-1])) for q in a)]
    jobs = [(n, t) for n in names for t in range(BOOK[n]['n'])] if '--pack' not in sys.argv else []; bad = 0
    with ProcessPoolExecutor(int(os.environ.get('JOBS', os.cpu_count()))) as ex:
        for n, t, m in ex.map(make, jobs, chunksize=2):
            if 'Error' in m: bad += 1; print('FAIL', n, t, m)
            elif a: print(n, t, m)
    print(f'{len(jobs)} takes, {bad} failed')
    if bad or '--only' in sys.argv: sys.exit(1 if bad else 0)
    index, packs = {'packs': {}, 'snd': {}}, ('core', 'near', 'far', 'skin', 'smith', 'sling')
    if '--swap' in sys.argv:
        index = json.load(open(os.path.join(OUT, 'sounds.json'))); was = {p: open(os.path.join(OUT, p + '.pack'), 'rb').read() for p in packs}
        for n in names: index['snd'].setdefault(n, {'p': {True: 'far', False: 'near'}.get(BOOK[n]['far'], BOOK[n]['far']), 't': []})  # round 268: a sound the packs do not hold yet goes into near.pack (round 270: or far.pack, as its recipe says)
        for pack in {index['snd'][n]['p'] for n in names}:
            blob = bytearray()
            for n, s in index['snd'].items():
                if s['p'] != pack: continue
                tk = []
                for t, (o, l, g, d) in enumerate(s['t']) if n not in names else [(t, (0, 0, 0, 0)) for t in range(BOOK[n]['n'])]:
                    if n in names: f = os.path.join(TMP, f'{n}.{t}'); by = open(f + '.mp3', 'rb').read(); m = json.load(open(f + '.json')); g, d = round(10 ** ((BOOK[n]['mix'] - m['L']) / 20), 3), m['dur']
                    else: by = was[pack][o:o + l]
                    tk.append([len(blob), len(by), g, d]); blob += by
                s['t'] = tk
                if n in names: s.update(r=BOOK[n]['send'], k=BOOK[n]['pr'], v=BOOK[n]['vary'])
            open(os.path.join(OUT, pack + '.pack'), 'wb').write(blob); index['packs'][pack] = [len(blob), hashlib.sha1(blob).hexdigest()[:10]]
        json.dump(index, open(os.path.join(OUT, 'sounds.json'), 'w'), separators=(',', ':')); print('swapped', len(names), {k: f'{v[0] / 1e6:.2f} MB' for k, v in index['packs'].items()}); return
    if PART:
        index = json.load(open(os.path.join(OUT, 'sounds.json'))); packs = [PART]
        for n, b in BOOK.items(): assert b['far'] == PART and n not in CORE and index['snd'].get(n, {'p': PART})['p'] == PART, f'{n} belongs to another pack'
        for n in [n for n, s in index['snd'].items() if s['p'] == PART and n not in BOOK]: del index['snd'][n]
    for pack in packs:
        blob = bytearray()
        for n, b in BOOK.items():
            if ('core' if n in CORE else {True: 'far', False: 'near'}.get(b['far'], b['far'])) != pack: continue
            tk = []
            for t in range(b['n']):
                f = os.path.join(TMP, f'{n}.{t}'); d = open(f + '.mp3', 'rb').read(); m = json.load(open(f + '.json'))
                tk.append([len(blob), len(d), round(10 ** ((b['mix'] - m['L']) / 20), 3), m['dur']]); blob += d
            index['snd'][n] = {'p': pack, 't': tk, 'r': b['send'], 'k': b['pr'], 'v': b['vary']}
        open(os.path.join(OUT, pack + '.pack'), 'wb').write(blob); index['packs'][pack] = [len(blob), hashlib.sha1(blob).hexdigest()[:10]]
    json.dump(index, open(os.path.join(OUT, 'sounds.json'), 'w'), separators=(',', ':'))
    print({k: f'{v[0] / 1e6:.2f} MB' for k, v in index['packs'].items()}, len(index['snd']), 'sounds', sum(len(s['t']) for s in index['snd'].values()), 'takes')
main() if __name__ == '__main__' else None
