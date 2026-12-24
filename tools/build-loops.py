#!/usr/bin/env python3
# Builds the music and ambience loops in assets/audio/*.mp3 from the free packs in
# docs/CREDITS.md. The packs are not committed: download each one and unzip
# it into <src>/<pack> (the OpenGameArt page name, e.g. 80-cc0-rpg-sfx) and
# the Kenney packs into <src>/kenney/<pack>. Then:
#   python3 tools/build-loops.py <src> [name ...]
# Needs ffmpeg and numpy. Each effect is a list of layers (a take from a
# file, trimmed, pitched, offset and mixed), then a fade, an optional hall
# reverb, and a peak level. The Vigil's music and the town's air: tools/build-audio.sh. Sound effects and the three pieces
# written for the game (the fen, the Ossuary and its Wardens): tools/sound/.
import glob, os, subprocess, sys
import numpy as np

SR = 44100
SRC = sys.argv[1] if len(sys.argv) > 1 else sys.exit('usage: build-loops.py <src> [name ...]')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio')
_found = {}

def find(pack, name):
    """A file by pack and base name, anywhere under the pack folder."""
    k = (pack, name)
    if k not in _found:
        hits = [p for p in glob.glob(os.path.join(SRC, pack, '**', '*'), recursive=True) if os.path.basename(p) == name]
        if not hits: sys.exit(f'missing {pack}/{name}')
        _found[k] = hits[0]
    return _found[k]

def load(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

def takes(x, rel=0.03, gap=0.12):
    """Start and end of each take (sound separated by silence)."""
    a = np.abs(x); env = np.convolve(a, np.ones(441) / 441, 'same'); on = env > a.max() * rel
    out, i, n, g = [], 0, len(x), int(gap * SR)
    while i < n:
        if not on[i]: i += 1; continue
        s = last = i
        while i < n and (on[i] or i - last < g):
            if on[i]: last = i
            i += 1
        if (last - s) / SR > 0.02: out.append((s, last))
    return out

def L(pack, name, take=0, at=0.0, db=0.0, rate=1.0, skip=0.0, dur=None, fade=0.03, hp=0, lp=0, pk=False):
    """One layer: take `take` of a file, `skip` s in, `dur` s long, played at `rate`, `at` s into the mix.
    pk starts the layer just before its loudest moment (a hit without its run-up)."""
    return dict(pack=pack, name=name, take=take, at=at, db=db, rate=rate, skip=skip, dur=dur, fade=fade, hp=hp, lp=lp, pk=pk)

def onepole(x, f, high):
    if not f: return x
    k = np.exp(-2 * np.pi * f / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - k) * v + k * s; y[i] = s
    return x - y if high else y

def layer(l):
    x = load(find(l['pack'], l['name']))
    tk = takes(x)
    s, e = tk[min(l['take'], len(tk) - 1)] if tk else (0, len(x) - 1)
    if l['pk']: env = np.convolve(np.abs(x[s:e]), np.ones(88) / 88, 'same'); s += int(np.argmax(env)) - int(0.006 * SR)
    s = max(0, s - int(0.003 * SR)) + int(l['skip'] * SR)
    e = min(len(x), e + int(0.25 * SR))
    if l['dur']: e = min(e, s + int(l['dur'] * l['rate'] * SR))
    y = x[s:e]
    if l['rate'] != 1: y = np.interp(np.arange(0, len(y) - 1, l['rate']), np.arange(len(y)), y)
    y = onepole(onepole(y, l['hp'], True), l['lp'], False)
    f = min(len(y), int(l['fade'] * SR))
    if f: y[-f:] *= np.linspace(1, 0, f) ** 2
    return y * 10 ** (l['db'] / 20)

def hall(x, wet, secs, bright=4000):
    """A stone-hall reverb: convolve with decaying, darkened noise."""
    n = int(secs * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(7)
    ir = onepole(rng.standard_normal(n) * np.exp(-t * 6.9 / secs), bright, False)
    ir[: int(0.012 * SR)] = 0  # a short pre-delay
    ir /= np.sqrt((ir ** 2).sum())
    m = len(x) + n; F = 1 << (m - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:m]
    y = np.concatenate([x, np.zeros(n)])
    return y + w * wet

def loud(x):
    """Level of the loudest tenth of a second (RMS, dBFS)."""
    w = SR // 10; c = np.convolve(x * x, np.ones(w) / w, 'valid') if len(x) > w else [np.mean(x * x)]
    return 10 * np.log10(np.max(c) + 1e-12)

def build(name, layers, length=None, fade=0.05, rev=None, lu=-14.0, peak=-1.0, br='96k'):
    """lu: the loudness to level to, so the game's VOL table stays fair; peaks over -3 dB are softly limited."""
    parts = [(int(l['at'] * SR), layer(l)) for l in layers]
    n = max(o + len(y) for o, y in parts)
    mix = np.zeros(n)
    for o, y in parts: mix[o:o + len(y)] += y
    if rev: mix = hall(mix, *rev)
    if length: mix = mix[: int(length * SR)]
    # Trim the tail once it falls under -60 dB, then fade.
    a = np.abs(mix); idx = np.where(a > a.max() * 1e-3)[0]; mix = mix[: idx[-1] + 1]
    f = min(len(mix), int(fade * SR)); mix[-f:] *= np.linspace(1, 0, f) ** 1.5
    mix *= 10 ** ((lu - loud(mix)) / 20)
    t = 10 ** (-3 / 20); a = np.abs(mix); over = a > t
    mix[over] = np.sign(mix[over]) * (t + (1 - t) * np.tanh((a[over] - t) / (1 - t)))
    mix *= min(1, 10 ** (peak / 20) / (np.abs(mix).max() + 1e-12))
    out = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, out], input=mix.tobytes(), check=True)
    print(f'{name:10s} {len(mix) / SR:5.2f} s  {loud(mix):6.1f} dB')

# Packs (see docs/CREDITS.md).
MED = 'medieval-sound-effects-weapon-textures'; MEDI = 'medieval-sound-effects-weapon-impacts'
HITS = '37-hitspunches'; WET = '8-wet-squish-slurp-impacts'; BONE = 'deep-bone-crackbreak-sfx'
RPG = '80-cc0-rpg-sfx'; C100 = '100-cc0-sfx'; BFH = '75-cc0-breaking-falling-hit-sfx'; WATER = '40-cc0-water-splash-slime-sfx'
TINY = 'fantasy-sound-effects-tinysized-sfx'; ART = 'rpg-sound-pack'; SWISH = 'swishes-sound-pack'; BELL = 'bell-dingschimes'
CURE = 'cure-magic'; MAGIC = 'magic-spell-sfx'; CHANT = 'creepy-incoherent-chanting'; ROAR = 'cc0-deep-monster-roar'
FIREB = 'fireball-1'; GHAST = '7-ghast-sounds'; CHEST = 'open-chest-sfx'; COINS = '12-coin-sound-effects'; UI = '51-ui-sound-effects-buttons-switches-and-clicks'
KI = 'kenney/impact-sounds'; KR = 'kenney/rpg-audio'; KS = 'kenney/sci-fi-sounds'; KU = 'kenney/interface-sounds'

SFX = {}

def loop(name, pack, file, start, secs, xf=1.5, lu=-24.0, hp=0, lp=0, br='48k'):
    """A seamless loop: the tail is crossfaded into the head."""
    x = load(find(pack, file))[int(start * SR):int((start + secs + xf) * SR)]
    x = onepole(onepole(x, hp, True), lp, False)
    n, f = int(secs * SR), int(xf * SR); w = np.linspace(0, 1, f)
    y = x[:n].copy(); y[:f] = x[:f] * np.sqrt(w) + x[n:n + f] * np.sqrt(1 - w)
    y *= 10 ** ((lu - 10 * np.log10(np.mean(y * y) + 1e-12)) / 20)
    y *= min(1, 0.9 / np.abs(y).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, os.path.join(OUT, name + '.mp3')], input=y.tobytes(), check=True)
    print(f'{name:10s} {secs:5.2f} s loop')

def music(name, pack, file, start=0.0, secs=None, xf=3.0, lu=-20.0, lp=0, br='96k', seamless=False, tail=0.0):
    """A stereo music loop. A seamless source plays whole; any other has its
    tail (the xf seconds after `secs`) crossfaded over its head. `tail`
    fades the last seconds out, for a seamless source that stops hard."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', find(pack, file), '-ac', '2', '-ar', str(SR), '-f', 'f64le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float64).reshape(-1, 2)[int(start * SR):].copy()
    if lp: x = np.stack([onepole(x[:, c], lp, False) for c in (0, 1)], 1)
    if seamless: y = x if not secs else x[:int(secs * SR)]
    else:
        n = int((secs or (len(x) / SR - xf)) * SR); f = int(xf * SR); w = np.linspace(0, 1, f)[:, None]
        y = x[:n].copy(); y[:f] = x[:f] * np.sqrt(w) + x[n:n + f] * np.sqrt(1 - w)
    if tail: f = int(tail * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]  # a source that stops hard: no click at the seam
    y *= 10 ** ((lu - 10 * np.log10(np.mean(y ** 2) + 1e-12)) / 20)
    y *= min(1, 0.95 / np.abs(y).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', br, os.path.join(OUT, name + '.mp3')], input=y.tobytes(), check=True)
    print(f'{name:14s} {len(y) / SR:6.1f} s music')

# Monster deaths by family (two of each; the game voices only some deaths).
NPC = 'rpg-sound-pack'; C80 = '80-cc0-creature-sfx'; C80B = '80-cc0-creture-sfx-2'; GHOST = 'ghost-monster-voice-moaning-growling'
TROLL = 'big-scary-troll-sounds'; HORROR = 'horror-sfx'# Music: Vael's chant (the sung one rises near the cathedral), each stratum, the Warden's sting.
SFX['music_town'] = lambda: music('music_town', 'chant-instrumental', 'ChantInstrumental_0.mp3', 0, None, 4, lu=-21)
SFX['amb_choir'] = lambda: music('amb_choir', 'chant', 'chant_0.ogg', 0, None, 4, lu=-21)
SFX['music_undercroft'] = lambda: music('music_undercroft', 'evil-temple-ambiance-loop', 'evil_temple.ogg', seamless=True, lu=-20)
SFX['music_nave'] = lambda: music('music_nave', 'underwater-theme-ii', 'Underwater Theme II.ogg', 0, None, 4, lu=-21)
# A Warden's battle: orchestral in the Undercroft and the Vigil, the organ in the Drowned Nave.
SFX['music_warden'] = lambda: music('music_warden', 'boss-battle-music', 'Juhani Junkala - Epic Boss Battle [Seamlessly Looping].wav', seamless=True, lu=-20)
SFX['music_warden_nave'] = lambda: music('music_warden_nave', 'epic-version-toccata-and-fugue', 'epic_version_-_toccata_and_fugue.wav', 0, 140, 4, lu=-20)

# Round 174: each region's own music and ambience (CC0, see docs/CREDITS.md).
SFX['music_moor'] = lambda: music('music_moor', 'birds-and-wind', 'final.ogg', 20, 150, 4, lu=-23, br='64k')
SFX['music_ash'] = lambda: music('music_ash', 'ruined-city', 'Ruined City Theme.ogg', 0, None, 4, lu=-22, br='64k')
SFX['music_salt'] = lambda: music('music_salt', 'birds-and-wind', 'ambient.ogg', 0, None, 4, lu=-23, br='64k')
SFX['amb_wind'] = lambda: loop('amb_wind', 'wind1', 'wind1.wav', 0, 55, 3, lu=-27)
SFX['amb_swamp'] = lambda: loop('amb_swamp', 'swamp', 'swamp.ogg', 5, 90, 3, lu=-26)
SFX['amb_waves'] = lambda: build('amb_waves', [L('waves', 'wave1.flac', at=t, db=d, rate=r, fade=0.6) for t, d, r in [(0, 0, 1), (3.1, -3, 0.92), (6.4, -1, 1.05), (9.2, -4, 0.88), (12.5, -2, 0.97), (15.8, -1, 1.02), (19.0, -3, 0.9), (22.1, 0, 1)]], length=26, fade=0.8, lu=-25)

# Loops (ambience near a site).
SFX['amb_fire'] = lambda: loop('amb_fire', 'fireplace-sound-loop', 'fire.wav', 2, 12, lu=-22, hp=80)

if __name__ == '__main__':
    names = sys.argv[2:] or list(SFX)
    for n in names: SFX[n]()
