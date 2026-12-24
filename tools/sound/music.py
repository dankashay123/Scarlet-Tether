#!/usr/bin/env python3
"""Round 205: the rain, the embers, and three pieces written for the game and played by the recorded orchestra in players.py.
  python tools/sound/music.py [fen] [ossuary] [warden] [rain] [embers]      (no name: everything)
Each piece's file holds the loop and then TAIL seconds of ringing out. The game starts the piece again at the end of the loop
while the last notes still ring (LOOP_AT in index.html must match what this prints), so there is no gap."""
import sys, os, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from players import *
TAIL = 5.0; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/audio')
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s): return N[s[0]] + {'#': 1, 'b': -1}.get(s[1], 0) + 12 * (int(s[-1]) + 1)
class Score:
    """Parts by name, each with its own place, level and share of the hall."""
    def __init__(s, bpm, beats, seed): s.b = 60 / bpm; s.T = beats * s.b; s.r = np.random.default_rng(seed); s.parts = {}; s.n = int((s.T + TAIL) * SR)
    def add(s, part, beat, x, db=0.0, p=0.0, loose=0.012):
        y = s.parts.setdefault(part, np.zeros((s.n, 2))); i = max(0, int((beat * s.b + s.r.normal(0, loose)) * SR)); x = x if x.ndim == 2 else pan(x, p); e = min(s.n, i + len(x))
        if e > i: y[i:e] += x[: e - i] * dB(db + s.r.normal(0, 0.7))
    def mix(s, how, kind, lufs, air=0):
        """how: {part: (dB, hall share, high-pass, low-pass)}; parts are levelled against each other first."""
        dry = np.zeros((s.n, 2)); wet = np.zeros((s.n, 2))
        for k, y in s.parts.items():
            db, w, lo, hi = how[k]; on = np.abs(y).max(1) > 1e-4; y = y / (np.sqrt((y[on] ** 2).mean()) + 1e-9) * dB(db - 20)
            if lo: y = hp(y, lo)
            if hi: y = lp(y, hi)
            dry += y; wet += y * w
        h = ir(kind); n = s.n; w = np.stack([fftconvolve(hp(wet, 140)[:, c], h[:, c])[:n] for c in range(2)], 1); w *= np.sqrt((wet ** 2).sum() / ((w ** 2).sum() + 1e-9)); y = dry + w
        k = int(2.5 * SR); y[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; y = hp(y, 32); y = shelf(y, 2200, air, True) if air else y; y *= dB(lufs - lufs_of(y)); return limit(y, -1.6, 0.004, 0.16)
def lufs_of(x):
    f = tempfile.mktemp('.wav'); sf.write(f, x, SR, subtype='FLOAT'); o = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.unlink(f); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def ship(name, S, y):
    f = tempfile.mktemp('.wav'); sf.write(f, y, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '112k', os.path.join(OUT, name + '.mp3')], check=True); os.unlink(f); print(f'{name}: LOOP_AT {S.T:.3f}, {os.path.getsize(os.path.join(OUT, name + ".mp3")) >> 10} KB', flush=True)
TRIAD = {'': (0, 4, 7), 'm': (0, 3, 7), '5': (0, 7, 12)}
def ch(name, lo):
    """The notes of a chord, from `lo` up, for three octaves."""
    q = name[1:]; r = N[name[0]]
    if q[:1] in '#b' and q: r += 1 if q[0] == '#' else -1; q = q[1:]
    return [k for k in range(lo, lo + 37) if (k - r) % 12 in {t % 12 for t in TRIAD[q]}], r % 12
def bassn(r, lo): return lo + (r - lo) % 12
def tune(S, part, inst, bar0, per, bars, db=0.0, p=0.0, shift=0, fn=held, legato=1.12, **k):
    for i, B in enumerate(bars):
        t = (bar0 + i) * per
        for n, d in B:
            if n: S.add(part, t, fn(inst, m(n) + shift, max(0.25, d * S.b * legato), cents=S.r.normal(0, 3), **k), db + (1.2 if t % per == 0 else 0), p)
            t += d

def fen():
    """The Sallow Fen: D minor with a flat second, three slow beats a bar. A harp under still water, a cello, a bowed psaltery."""
    S = Score(60, 96, 11); r = S.r
    prog = 'Dm Dm Bb Bb Gm Gm A5 A  Dm F Eb Eb Gm Bb A5 A  D5 Eb D5 Cm Dm Eb Gm A5  Dm Bb F C Gm Eb A5 A'.split()
    for i, c in enumerate(prog):
        t = i * 3; ns, root = ch(c, 50); lone = 16 <= i < 24
        if not i % 2 or prog[i - 1] != c: S.add('drone', t, held('basssoft', bassn(root, 28), 3 * (2 if i < 31 and prog[i + 1] == c else 1) + 0.6, a=0.7, r=1.2), 0, -0.15)
        S.add('low', t, held('cellosoft', bassn(root, 38), 3.6, a=0.6, r=1.1), -2, 0.3)
        if not lone:
            fig = [bassn(root, 38)] + ns[:5]; order = [0, 1, 2, 4, 3, 2] if i % 2 else [0, 2, 3, 5, 4, 3]
            for q, o in enumerate(order):
                if q and r.random() < 0.16: continue
                S.add('harp', t + q * 0.5, note('harp', fig[min(o, len(fig) - 1)], 3.5, r=1.2, a=0.002), [0, -7, -5, -3, -6, -8][q], -0.35 + 0.1 * o, 0.02)
        else: S.add('harp', t, note('harp', bassn(root, 38), 5, r=2, a=0.002), 1, -0.3); S.add('harp', t + 1.5, note('harp', ns[3], 4, r=2, a=0.002), -8, 0.1)
        if i >= 8 and not lone: S.add('veil', t, chord('violatrem', ns[1:4], 3.5, a=1.0, r=1.2), -2 if i < 24 else 0)
        if lone: S.add('voices', t, choir(r, [440 * 2 ** ((n - 69) / 12) for n in (bassn(root, 45), ns[2])], 3.7, 'u', None, 4, 0.05, 0.007, 0, 0.92) * np.sin(np.linspace(0, np.pi, int(3.7 * SR)))[:, None] ** 0.7, 0)
    for b, n in ((48, 'D5'), (51, 'Eb5'), (54, 'A5'), (57.5, 'G5'), (60, 'D5'), (63, 'Bb4'), (66, 'G5'), (69, 'E5'), (13.5, 'D6'), (43.5, 'C#6'), (93, 'A5')): S.add('bells', b, note('handchime', m(n), 7, a=0.001, r=3), 0 if b > 45 else -5, r.uniform(-0.6, 0.6), 0.03)
    tune(S, 'cello', 'cello', 8, 3, [[('A3', 2), ('D4', 1)], [('C4', 3)], [('Bb3', 2), ('G3', 1)], [('G3', 3)], [('Bb3', 1), ('A3', 1), ('G3', 1)], [('D4', 2), ('F4', 1)], [('E4', 3)], [('C#4', 3)]], 0, 0.25, a=0.16, r=0.5, legato=1.2)
    tune(S, 'cello', 'cello', 24, 3, [[('D3', 3)], [('F3', 2), ('D3', 1)], [('A3', 3)], [('G3', 3)], [('Bb3', 2), ('D4', 1)], [('G3', 3)], [('A3', 3)], [('E3', 3)]], -3, 0.25, a=0.2, r=0.6, legato=1.2)
    tune(S, 'saw', 'psaltery', 24, 3, [[('F5', 2), ('E5', 1)], [('D5', 3)], [('C5', 1), ('F5', 2)], [('E5', 3)], [('D5', 2), ('Bb4', 1)], [('Eb5', 2), ('G5', 1)], [('E5', 3)], [('C#5', 3)]], 0, -0.2, a=0.2, r=0.7, legato=1.25)
    tune(S, 'saw', 'psaltery', 4, 3, [[('D5', 3)], [('Bb4', 2), ('D5', 1)], [('E5', 3)], [('C#5', 3)]], -4, -0.2, a=0.3, r=0.8, legato=1.25)
    ship('music_fen', S, S.mix({'drone': (-3, 0.2, 0, 900), 'low': (-6, 0.35, 0, 2600), 'harp': (-1, 0.4, 50, 0), 'veil': (-15, 0.8, 200, 5000), 'voices': (-7, 1.0, 90, 3800), 'bells': (-9, 0.9, 200, 0), 'cello': (-1, 0.5, 60, 6500), 'saw': (-9, 0.9, 300, 6500)}, 'below', -20.5))

def ossuary():
    """The Ossuary Spire: a waltz in G minor for bones. Marimba and xylophone, plucked basses, glass, then strings and low voices."""
    S = Score(100, 144, 12); r = S.r
    prog = 'Gm Gm Cm Gm Eb Eb Ab D Gm Bb F Cm Eb Cm D D'.split()
    tuneA = [[('D5', 1), ('Bb4', .5), ('A4', .5), ('G4', 1)], [('D4', 1), ('G4', 1), ('Bb4', 1)], [('C5', 1), ('Eb5', .5), ('D5', .5), ('C5', 1)], [('D5', 3)], [('G5', 1), ('Eb5', .5), ('D5', .5), ('Bb4', 1)], [('G4', 1), ('Bb4', 1), ('Eb5', 1)], [('C5', 1), ('Ab4', 1), ('C5', 1)], [('F#4', 1.5), ('A4', 1.5)],
             [('G4', 1), ('A4', .5), ('Bb4', .5), ('D5', 1)], [('F5', 2), ('D5', 1)], [('C5', 1), ('A4', .5), ('C5', .5), ('F5', 1)], [('Eb5', 3)], [('D5', .5), ('Eb5', .5), ('G5', 1), ('Bb4', 1)], [('G4', 1), ('C5', 1), ('Eb5', 1)], [('D5', 1.5), ('C5', 1.5)], [('A4', 1), ('F#4', 2)]]
    hit = dict(a=0.001, r=0.25, fn=note, legato=2.2)
    tune(S, 'xylo', 'marimba', 0, 3, tuneA, 0, 0.2, **hit); tune(S, 'xylo', 'marimba', 16, 3, tuneA, -1, 0.2, **hit); tune(S, 'bones', 'xylo', 16, 3, tuneA, 0, -0.25, shift=12, **hit)
    tune(S, 'saw', 'psaltery', 24, 3, tuneA[8:], 0, -0.3, a=0.12, r=0.5); tune(S, 'cello', 'cello', 32, 3, tuneA, 0, 0.2, shift=-12, a=0.1, r=0.4)
    tune(S, 'bones', 'xylo', 40, 3, tuneA[8:], -4, -0.25, shift=12, **hit)
    for i in range(48):
        c = prog[i % 16]; t = i * 3; part = i // 16; ns, root = ch(c, 55); lo = bassn(root, 28); v = [0, -2, 0][part]
        if part < 2 or i >= 40: S.add('bass', t, note('spic', lo, 1.4, a=0.002, r=0.3), v, -0.1); S.add('bass', t + (2 if i % 2 else 1.5), note('spic', lo + 7 if lo < 34 else lo - 5, 0.9, a=0.002, r=0.3), v - 8, -0.1)
        for q in (1, 2):
            if part == 2 and i < 40: S.add('chime', t + q, note('harp', ns[1 + q % 2], 2.5, a=0.002, r=0.8), -4, -0.4); continue
            for j, n in enumerate(ns[0:2]): S.add('oom', t + q, note('marimba', n, 1.2, a=0.001, r=0.4), -3 * q + v, 0.35 + 0.1 * j)
        if part >= 1: S.add('veil', t, chord('violintremsoft', ns[2:5], 2.1, a=0.4, r=0.6), 0 if part == 2 else -4)
        if part == 2: S.add('low', t, held('cellosoft', bassn(root, 38), 2.2, a=0.25, r=0.6), 0, -0.3); S.add('low', t, held('basssoft', lo, 2.2, a=0.25, r=0.6), 0, 0)
        if (part == 1 and i % 2 == 0) or part == 2: d = 3.9 if part == 1 else 2.2; S.add('voices', t, choir(r, [440 * 2 ** ((n - 69) / 12) for n in (bassn(root, 43), ns[1])], d, 'u' if part == 1 else 'o', None, 4, 0.05, 0.008, 0, 0.95) * np.sin(np.linspace(0, np.pi, int(d * SR)))[:, None] ** 0.6, 0 if part == 2 else -4)
        if i % 4 == 3: S.add('chime', t + 2, note('handchime', ns[4], 5, a=0.001, r=2), -3, r.uniform(-0.6, 0.6))
        if part != 0 and i % 2 == 1:
            for q in (2, 2.5): S.add('click', t + q, S_('vsco/claves2_hit_v2_rr1_mid') if 'claves2_hit_v2_rr1_mid' in files('vsco') else S_('vcsl/claves2_hit_v2_rr1_mid'), -6 if q > 2 else 0, -0.5)
        if i in (15, 31, 47): S.add('gong', t, S_('vsco/gong_hit_pp' if 'gong_hit_pp' in files('vsco') else 'vcsl/gong_hit_pp', dur=5), 0, 0.2)
    ship('music_ossuary', S, S.mix({'xylo': (0, 0.4, 60, 0), 'bones': (-7, 0.6, 200, 9000), 'saw': (-11, 0.9, 300, 6500), 'cello': (0, 0.5, 60, 6500), 'bass': (-1, 0.3, 0, 2500), 'chime': (-9, 0.8, 100, 0), 'oom': (-6, 0.4, 80, 5000), 'veil': (-14, 0.9, 200, 7000), 'low': (-4, 0.4, 0, 2500), 'voices': (-7, 0.9, 90, 4000), 'click': (-19, 0.8, 200, 7000), 'gong': (-14, 0.6, 40, 5000)}, 'hall', -19.5, 3))
S_ = S  # kit's recording loader; the score inside each piece is called S

def warden():
    """The Spire's Wardens: C minor at 132. Basses and bones drive, drums, brass, an organ and a choir."""
    S = Score(132, 192, 13); r = S.r; F = 'vsco'; perc = lambda k, **o: S_((F if k in files(F) else 'vcsl') + '/' + k, **o)
    I = 'Cm Cm Cm Cm Ab Ab G G'.split(); A = 'Cm Eb Bb Ab Cm Db Ab G'.split(); C = 'Ab Bb Cm Cm Ab Bb G G'.split(); Q = 'Fm Cm Db Ab Fm Cm Db G'.split(); prog = I + A + C + Q + A + C
    big = lambda i: 8 <= i < 24 or i >= 32
    for i, c in enumerate(prog):
        t = i * 4; sec = i // 8; ns, root = ch(c, 48); lo = bassn(root, 29); minor = c.endswith('m'); quiet = sec == 3; third = 3 if minor else 4
        if not quiet or i >= 28:
            for q, st in enumerate((0, 0, third, 0, 0, 7, third, 2 if minor else 0)):
                acc = 0 if q in (0, 3, 6) else -6; v = acc - (4 if quiet else 0)
                S.add('drive', t + q / 2, note('spic', lo + st, 0.34, a=0.002, r=0.08), v, -0.15, 0.006); S.add('drive2', t + q / 2, note('arco', lo + 12 + st, 0.24, a=0.006, r=0.07), v, 0.3, 0.008)
                if sec != 0 or i >= 4: S.add('bones', t + q / 2, note('marimba', lo + 24 + st, 0.5, a=0.001, r=0.2), v, -0.4, 0.006)
                if sec in (4, 5): S.add('bones', t + q / 2, note('xylo', lo + 48 + st, 0.4, a=0.001, r=0.2), v - 9, 0.45, 0.006)
        # drums
        beats = [(0, 0), (1.5, -4), (3, -3)] if not quiet else [(0, -6)]
        for b, v in beats: S.add('drum', t + b, perc(f'bdrumnewhit_v{7 if v > -4 else 5}_rr{1 + int(r.integers(2))}_sum', dur=1.6), v, 0, 0.006)
        if big(i):
            for b, v in ((1, -5), (2.5, -9), (3.5, -4)) if i % 2 else ((1, -5), (2, -8)): S.add('snare', t + b, perc(f'snare2_{"ff" if v > -6 else "mf"}_1') if f'snare2_{"ff" if v > -6 else "mf"}_1' in files(F) or f'snare2_{"ff" if v > -6 else "mf"}_1' in files('vcsl') else perc('snare2_fff_1'), v, 0.15, 0.006)
        for b, v in (((0, 0), (1.5, -5), (3, -3)) if not quiet else ((0, -4),)): k = bassn(root, 36); S.add('timp', t + b, vari(perc('timpani1_hit_v3_rr1_sum'), semi(k - 41.5)), v, -0.35, 0.006)
        if i % 8 == 7:
            for q in range(8): S.add('timp', t + 2 + q / 4, vari(perc('timpani1_hit_v3_rr1_sum', dur=0.8), semi(43 - 41.5)), -14 + q * 1.6, -0.35, 0.005)
            S.add('gong', t + 0.5, perc('susp_hit_woodmall_roll_cresc') if i != 31 else perc('susp_hit_woodmall_roll_cresc'), -4, 0.3)
        if i % 8 == 0 and i: S.add('gong', t, perc('cymbal_crash1_mf2', dur=4), 0, 0.3); S.add('gong', t, perc('gong_hit_ff_hard', dur=5), -4, -0.2)
        # low brass: stabs at first, then long chords
        if sec == 0 and i >= 2 and i % 2 == 0:
            for b in (0, 1.5): S.add('brass', t + b, note('trombone', bassn(root, 43), 0.5, a=0.01, r=0.15), 0, 0.3); S.add('brass', t + b, note('tuba', bassn(root, 34), 0.5, a=0.01, r=0.15), 0, 0)
        if big(i): S.add('brass', t, held('tuba', bassn(root, 34), 4 * S.b, a=0.03, r=0.2), -3, 0); [S.add('brass', t, held('trombone', n, 4 * S.b, a=0.03, r=0.25), -4, 0.25 + 0.15 * j) for j, n in enumerate(ns[:2])]
        if sec in (2, 5) or quiet: S.add('organ', t, chord('reed', [bassn(root, 36)] + ns[1:4], 4 * S.b + 0.15, a=0.03, r=0.25), 0 if not quiet else -7)
        if sec in (2, 3, 5): S.add('choir', t, choir(r, [440 * 2 ** ((n - 69) / 12) for n in ([bassn(root, 43)] + ns[2:5 if sec != 3 else 4])], 4 * S.b + 0.35, 'a' if sec != 3 else 'o', None, 4, 0.05, 0.01, 0.02, 1.0) * edge(np.ones(int((4 * S.b + 0.35) * SR)), 0.12, 0.35)[:, None], 0 if sec != 3 else -6)
        if sec in (1, 2, 4, 5): S.add('veil', t, chord('violintrem', [n + 12 for n in ns[1:4]], 4 * S.b + 0.1, a=0.1, r=0.3), 0)
        if quiet and i % 2 == 0: S.add('bell', t, note('chimes', 60 + (root if root < 9 else root - 12) + (12 if root < 0 else 0), 6, a=0.001, r=2), 0, -0.2)
    mel = [[('C4', 3), ('D4', 1)], [('Eb4', 2), ('G4', 2)], [('F4', 3), ('D4', 1)], [('Eb4', 4)], [('G4', 3), ('Eb4', 1)], [('F4', 2), ('Ab4', 2)], [('G4', 2), ('Eb4', 2)], [('D4', 2), ('B3', 2)]]
    for b0 in (8, 32): tune(S, 'horn', 'horn', b0, 4, mel, 0, -0.25, a=0.03, r=0.25, legato=1.05); tune(S, 'horn', 'trombone', b0, 4, mel, -5, 0.2, shift=-12, a=0.03, r=0.25, legato=1.05)
    tune(S, 'saw', 'violintrem', 32, 4, mel, 0, -0.3, shift=24, a=0.05, r=0.3)
    q = [[('Ab4', 2), ('C5', 2)], [('G4', 4)], [('F4', 2), ('Ab4', 2)], [('Eb4', 4)], [('Ab4', 1), ('G4', 1), ('F4', 2)], [('Eb4', 2), ('G4', 2)], [('Ab4', 2), ('F4', 2)], [('D4', 4)]]
    tune(S, 'horn', 'cello', 24, 4, q, -2, 0.1, a=0.08, r=0.3, legato=1.15)
    ship('music_warden_ossuary', S, S.mix({'drive': (-3, 0.2, 0, 5000), 'drive2': (-6, 0.25, 80, 4500), 'bones': (-5, 0.35, 90, 9000), 'drum': (-1, 0.3, 0, 5000), 'snare': (-8, 0.4, 120, 9000), 'timp': (-4, 0.35, 0, 5000), 'gong': (-12, 0.4, 60, 10000), 'brass': (-3, 0.45, 0, 5000), 'organ': (-7, 0.5, 40, 5500), 'choir': (-4, 0.7, 100, 6500), 'veil': (-14, 0.7, 250, 8000), 'bell': (-7, 0.7, 100, 7000), 'horn': (0, 0.55, 80, 6000), 'saw': (-12, 0.7, 300, 8000)}, 'hall', -18.5, 6))
def fold(y, secs, f):
    """A seamless loop: what runs past the end is laid over the start."""
    n, k = int(secs * SR), int(f * SR); y = y[: n + k].copy(); a = np.linspace(0, np.pi / 2, k)[:, None]; y[:k] = y[:k] * np.sin(a) + y[n:n + k] * np.cos(a); return y[:n]
def air(name, y, lufs, br='80k'):
    y = limit(y * dB(lufs - lufs_of(y)), -3); f = tempfile.mktemp('.wav'); sf.write(f, y, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', br, os.path.join(OUT, name + '.mp3')], check=True); os.unlink(f); print(name, len(y) / SR, 's')
def rain():
    """Steady rain on stone: pieces of two recordings laid over each other so nothing repeats, left and right apart."""
    r = np.random.default_rng(3); n = int(27 * SR); y = np.zeros((n, 2)); A, B = trim(load('loop/rain')), trim(load('water/loop_rain'))
    for x, g in ((A, 1.0), (B, 0.8)):
        x = x / np.sqrt((x ** 2).mean()); L = int(2.4 * SR); w = np.sin(np.linspace(0, np.pi, L))
        for c in (0, 1):
            t = -L // 2
            while t < n: o = int(r.integers(0, len(x) - L)); a, b = max(0, t), min(n, t + L); y[a:b, c] += (x[o:o + L] * w)[a - t:b - t] * g * r.uniform(0.85, 1.1); t += L // 2
    y = hp(shelf(y, 5000, -5), 110); air('amb_rain', fold(y, 24, 3), -24.1)
def embers():
    """Fire burning low all round: a soft roar that breathes, and sparks near and far."""
    r = np.random.default_rng(4); D = 23; y = np.stack([crackle(r, D, 9, 1200, 9000, False) + 0.35 * crackle(r, D, 38, 2500, 8000, False) for _ in range(2)], 1); n = len(y); q = np.interp(np.linspace(0, 60, n), np.arange(61), r.uniform(0.4, 1, 61))
    y = y + np.stack([bp(r.standard_normal(n), 60, 420, 1) for _ in range(2)], 1) * 0.11 * q[:, None]; air('amb_embers', fold(y, 20, 2.5), -27.3)
if __name__ == '__main__':
    for k in sys.argv[1:] or ['fen', 'ossuary', 'warden', 'rain', 'embers']: globals()[k]()
