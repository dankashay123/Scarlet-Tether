#!/usr/bin/env python3
"""Round 206: the rest of the game's music, written for it and played by the orchestra in players.py.
  python tools/sound/pieces.py [town] [undercroft] [vigil] [nave] [moor] [ash] [salt] [warden] [navewarden] [hollow] [hollowwarden]
Vael's tune (A G F D, falling) is the seed of the lot: the Wardens' brass shouts it, and the Hollow Below plays it backwards.
Prints LOOP_AT for index.html, like music.py. TRY=dir writes wavs there instead of into the game."""
import itertools
from music import *
import music as M

# ------------------------------------------------------------- writing it down ---
def bars(text):
    """'A4/3 G4 | F4/2 D4/2': notes with their beats (1 if not said), '-' a rest. Returns [(beat, name or None, beats)]."""
    out, t = [], 0.0
    for w in text.replace('|', ' ').split(): n, _, d = w.partition('/'); d = float(d or 1); out.append((t, None if n == '-' else n, d)); t += d
    return out
def width(text): return sum(d for _, _, d in bars(text))
def tones(c):
    """Pitch classes of a chord, root first. Knows '', m, 5, dim, sus, 7, m7, add9 (m9), and a bass after a slash is dropped."""
    q = c[1:]; r = N[c[0]]
    if q[:1] in ('#', 'b'): r += 1 if q[0] == '#' else -1; q = q[1:]
    return [(r + k) % 12 for k in {'': (0, 4, 7), 'm': (0, 3, 7), '5': (0, 7), 'dim': (0, 3, 6), 'sus': (0, 5, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'm9': (0, 3, 7, 2), 'M7': (0, 4, 7, 11)}[q]]
def lead(prog, lo, hi, n, top=None):
    """Real part-writing: n voices between lo and hi, each moving as little as it can from chord to chord, no two moving in fifths or octaves together.
    `top` gives the highest note at each chord (a tune to be harmonised)."""
    prev, out = None, []
    for i, c in enumerate(prog):
        pc = tones(c); space = [k for k in range(lo, hi + 1) if k % 12 in pc]; best = None; cap = top[i] if top else None
        if cap is not None: space = [k for k in space if k < cap]
        for v in itertools.combinations(space, n - (cap is not None)):
            if cap is not None: v = v + (cap,)
            have = {k % 12 for k in v}; miss = len([p for p in pc[:3] if p not in have]); gaps = [b - a for a, b in zip(v, v[1:])]; cost = miss * 9 + sum(max(0, g - 9) for g in gaps[1:]) * 1.5 + sum(4 for g in gaps if g < 3) + (0 if v[0] % 12 == pc[0] else 1.2)
            if prev:
                cost += sum(abs(a - b) ** 1.25 for a, b in zip(v, prev))
                for a, b in itertools.combinations(range(len(v)), 2):
                    d0, d1 = prev[b] - prev[a], v[b] - v[a]
                    if v[a] != prev[a] and v[b] != prev[b] and d0 % 12 in (0, 7) and d1 % 12 == d0 % 12: cost += 7
            else: cost += abs(sum(v) / len(v) - (lo + hi) / 2)
            if best is None or cost < best[0]: best = (cost, v)
        prev = best[1]; out.append(prev)
    return out
def chords(text): return [(t, n, d) for t, n, d in bars(text)]
def sing(S, part, inst, beat, text, db=0.0, p=0.0, shift=0, fn=held, legato=1.12, swell=2.5, phrase=16, a=0.08, r=0.4, slow=0.0, **k):
    """A tune with the shape of a breath: louder toward the middle of each phrase, first beats leaned on, a little behind the beat if `slow`."""
    for t, n, d in bars(text):
        if n: S.add(part, beat + t + slow, fn(inst, m(n) + shift, max(0.22, d * S.b * legato), cents=S.r.normal(0, 3), a=a, r=r, **k), db + swell * (np.sin(np.pi * ((t % phrase) + d / 2) / phrase) - 0.6) + (0.8 if t % 4 == 0 else 0), p)
def pads(S, part, inst, beat, text, lo, hi, n=4, db=0.0, spread=0.6, a=0.25, r=0.7, top=None, fn=held, over=0.4, vox=None, swell=0.0, **k):
    """Chords laid by voices that hold what they share: `text` is chords with beats."""
    C = chords(text); V = lead([c for _, c, _ in C], lo, hi, n, top)
    for v in range(len(V[0])):
        i = 0
        while i < len(C):
            j = i + 1; d = C[i][2]
            while j < len(C) and V[j][v] == V[i][v] and d + C[j][2] <= 8 and not vox: d += C[j][2]; j += 1
            x = (v / max(1, len(V[0]) - 1) - 0.5) * 2 * spread; e = db + (swell * np.sin(np.pi * i / len(C)) if swell else 0) + S.r.normal(0, 0.4)
            if vox: sec = d * S.b + over; S.add(part, beat + C[i][0], choir(S.r, [440 * 2 ** ((V[i][v] - 69) / 12)], sec, vox[0], vox[1] if len(vox) > 1 else None, 5, 0.05, 0.009, 0, 0.94) * np.sin(np.linspace(0, np.pi, int(sec * SR)))[:, None] ** 0.45, e, 0)
            else: S.add(part, beat + C[i][0], fn(inst, V[i][v], d * S.b + over, a=a, r=r, **k), e, x)
            i = j
    return V
def roots(S, part, inst, beat, text, lo, db=0.0, p=0.0, a=0.15, r=0.5, fn=held, over=0.2, **k):
    C = chords(text); i = 0
    while i < len(C):
        j, d = i + 1, C[i][2]
        while j < len(C) and tones(C[j][1])[0] == tones(C[i][1])[0] and d + C[j][2] <= 8: d += C[j][2]; j += 1
        S.add(part, beat + C[i][0], fn(inst, bassn(tones(C[i][1])[0], lo), d * S.b + over, a=a, r=r, **k), db, p); i = j
def at_beat(text, beat):
    """The chord sounding at a beat."""
    for t, c, d in chords(text):
        if t <= beat % width(text) + 1e-6 < t + d: return c
def left(S, text, beat, ring=0.35):
    """Seconds until the chord changes, and a little more: how long a plucked string may ring before the player damps it."""
    for t, c, d in chords(text):
        if t <= beat % width(text) + 1e-6 < t + d: return (t + d - beat % width(text)) * S.b + ring
def rec(key, **o): return M.S_(('vsco/' if key in files('vsco') else 'vcsl/') + key, **o)
def hits(S, part, beat, keys, pattern, p=0.0, tune=1.0, dur=None, loose=0.006):
    """Drums: pattern is [(beat, dB)]; two or more recordings take turns."""
    for i, (b, v) in enumerate(pattern): S.add(part, beat + b, vari(rec(keys[int(S.r.integers(len(keys)))], dur=dur), tune * S.r.uniform(0.985, 1.015)), v, p, loose)
def wow(y, r, depth=0.0018):
    """A slow warp of pitch, as if heard through water."""
    n = len(y); c = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 40), r.normal(0, 1, 40)); pos = np.arange(n) + np.cumsum(c * depth) - np.linspace(0, 1, n) * np.sum(c * depth); from_ = np.clip(pos, 0, n - 2); return np.stack([map_coordinates(y[:, q], [from_], order=1) for q in range(2)], 1)
TRY = os.environ.get('TRY')
def out(name, S, y):
    if TRY: sf.write(os.path.join(TRY, name + '.wav'), y, SR, subtype='PCM_16'); print(f'{name}: LOOP_AT {S.T:.3f}', flush=True)
    else: ship(name, S, y)
FRAME = ['hdruml_hit_v2_rr1_sum', 'hdruml_hit_v2_rr2_sum']; FRAMEM = ['hdruml_hitmuted_v2_rr1_sum', 'hdruml_hitmuted_v2_rr2_sum']; FRAMES = ['hdrums_hit_v2_rr1_sum', 'hdrums_hit_v2_rr2_sum']
GIANT = ['ethniclargemallet_hit_ff_1', 'ethniclargemallet_hit_ff_2', 'ethniclargemallet_hit_f_1']; GHAND = ['ethniclargehand_hit_f_1', 'ethniclargehand_hit_f_2', 'ethniclargehand_hit_f_4']; GSTICK = ['ethniclargesticks_hit_f_1', 'ethniclargesticks_hit_f_2']
TENOR = ['tenor_ff_1', 'tenor_ff_2', 'tenor_ff_3']; TENORS = ['tenor_mf_1', 'tenor_mf_2', 'tenor_mf_3']; DEEP = ['bdrum_mp_1', 'bdrum_mp_2']; DEEPS = ['bdrum_pp_1', 'bdrum_pp_2']
def timp(S, part, beat, midi, db, dur=None, soft=False): S.add(part, beat, vari(rec('timpani1_hit_v1_rr1_sum' if soft else 'timpani1_hit_v3_rr1_sum', dur=dur), semi(midi - 41.5)), db, -0.35, 0.006)

# ------------------------------------------------------------------- Vael ---
TOWN_A = 'A4/3 G4 | F4/2 D4/2 | E4/2 G4/2 | A4/4 | Bb4/3 A4 | A4/2 F4/2 | G4/2 F4 Eb4 | E4/4'
TOWN_B = 'A4/3 G4 | F4/2 Bb4/2 | C5/3 Bb4 | G4/4 | Bb4/2 D5/2 | A4/3 F4 | E4/2 G4 E4 | D4/4'
TOWN_C = 'C5/3 D5 | E5/2 C5/2 | D5/3 C5 | A4/4 | D5/2 C5 Bb4 | A4/2 D5/2 | Bb4/2 A4 G4 | A4/2 C#5/2'
TOWN_H = 'Dm/4 Dm/4 Gm/4 Dm/4 ' + 'Dm/4 Bb/4 C/4 F/4 Gm/4 Dm/4 Eb/4 A/4 ' + 'Dm/4 Bb/4 F/4 C/4 Gm/4 Dm/4 A/4 Dm/4 ' + 'F/4 C/4 Bb/4 F/4 Gm/4 Dm/4 Gm/4 A/4'
def town(sung=False):
    """Vael: a slow air over a soft organ, for a city most people have left. The sung one is the same music in the cathedral, in step with it."""
    S = Score(63, 112, 21); r = S.r; bell = lambda t, n, db: S.add('bell', t, note('chimes', m(n), 9, a=0.001, r=4), db, 0.45, 0.02)
    for t, n, v in ((0, 'D5', 0), (4, 'D5', -5), (16, 'D5', -5), (48, 'D5', -3), (80, 'C5', -6), (104, 'G4', -6)): bell(t, n, v)
    V = pads(S, 'organ', 'flue', 0, TOWN_H, 50, 71, 4, a=0.12, r=0.5, spread=0.4); roots(S, 'pedal', 'fluepedal', 0, TOWN_H, 28, a=0.12, r=0.5)
    if sung:
        pads(S, 'men', None, 0, TOWN_H, 43, 60, 3, vox='o', over=0.7); pads(S, 'women', None, 48, TOWN_H.split(None, 12)[-1], 62, 79, 2, vox='u', over=0.7)
        for b0, tx, vw in ((16, TOWN_A, 'a'), (48, TOWN_B, 'a'), (80, TOWN_C, 'o')):
            for t, n, d in bars(tx):
                sec = d * S.b * 1.1 + 0.15
                for shift, part in ((-12, 'chant'),) + (((0, 'boys'),) if b0 > 16 else ()): S.add(part, b0 + t, choir(r, [440 * 2 ** ((m(n) + shift - 69) / 12)], sec, vw, 'o' if vw == 'a' else 'a', 7 if shift else 4, 0.06, 0.007, 0.02 if t % 16 == 0 else 0, 0.95 if shift else 0.82, 0.004) * edge(np.ones(int(sec * SR)), 0.09, 0.3)[:, None], 1.6 * np.sin(np.pi * ((t % 16) + d / 2) / 16), 0)
        y = S.mix({'organ': (-7, 0.8, 90, 4200), 'pedal': (-7, 0.5, 0, 1200), 'bell': (-13, 0.9, 150, 0), 'men': (-6, 1.0, 80, 4200), 'women': (-12, 1.2, 200, 6000), 'chant': (0, 0.9, 90, 5200), 'boys': (-8, 1.2, 200, 7500)}, 'nave', -19.5, 3); return out('amb_choir', S, y)
    roots(S, 'low', 'basssoft', 16, TOWN_H.split(None, 4)[-1], 28, a=0.4, r=0.9)
    # a harp walks through the chords, now and then missing a step
    for i in range(28):
        c = tones(at_beat(TOWN_H, i * 4)); lo = bassn(c[0], 43); up = sorted({k for k in range(lo, lo + 30) if k % 12 in c}); quiet = i < 4
        for q, o in enumerate((0, 2, 3, 4, 5, 4, 3, 2) if i % 2 else (0, 2, 4, 3, 5, 3, 4, 2)):
            if (quiet and q % 4) or (q and r.random() < 0.18): continue
            S.add('harp', i * 4 + q * 0.5, note('harp', up[min(o, len(up) - 1)], left(S, TOWN_H, i * 4 + q * 0.5), r=0.7, a=0.002), (0, -8, -6, -7, -3, -8, -6, -8)[q] + (-3 if quiet else 0), -0.4 + 0.12 * o, 0.022)
    sing(S, 'violin', 'violinsoft', 16, TOWN_A, -1, 0.15, a=0.14, r=0.5, slow=0.03); sing(S, 'violin', 'violinsoft', 48, TOWN_B, 0, 0.15, shift=12, a=0.12, r=0.5, slow=0.03); sing(S, 'violin', 'violin', 80, TOWN_C, 0, 0.15, a=0.12, r=0.5, slow=0.02)
    sing(S, 'cello', 'cellosoft', 48, 'D3/2 E3 F3 | Bb3/3 A3 | A3/2 F3/2 | E3/3 C3 | D3/2 G3/2 | F3/3 A3 | C#4/2 A3/2 | F3/4', 0, -0.25, a=0.16, r=0.5); sing(S, 'cello', 'cello', 80, 'A3/4 | G3/2 E3/2 | F3/2 G3 A3 | C4/3 A3 | Bb3/4 | F3/2 A3/2 | G3/2 Bb3/2 | E3/4', 0, -0.25, a=0.16, r=0.5)
    pads(S, 'strings', 'violinssoft', 80, TOWN_H.split(None, 20)[-1], 60, 76, 3, a=0.6, r=1.0, over=0.7, swell=2)
    sing(S, 'pipe', 'recorder', 0, '-/8 | D4/3 E4 | F4/4', -2, -0.3, a=0.12, r=0.6)
    out('music_town', S, S.mix({'organ': (-9, 0.6, 90, 3800), 'pedal': (-9, 0.4, 0, 1000), 'low': (-8, 0.4, 0, 2000), 'bell': (-12, 0.9, 150, 0), 'harp': (-5, 0.5, 60, 0), 'violin': (0, 0.65, 150, 9000), 'cello': (-3, 0.5, 60, 6000), 'strings': (-11, 0.9, 200, 7000), 'pipe': (-5, 0.8, 100, 6000)}, 'hall', -19.5, 2))
def choirs(): town(True)

# ------------------------------------------------------------- descents ---
def undercroft():
    """The Undercroft: A minor, a plucked bass that paces, a hand drum far down a passage, a cello that asks and a bowed psaltery that does not answer."""
    S = Score(76, 144, 22); r = S.r
    H = 'Am/8 F/8 Dm/8 E5/4 E/4 ' + 'Am/4 Bb/4 Am/4 F/4 Dm/4 Bb/4 E5/4 E/4 ' + 'Am/4 C/4 F/4 C/4 Dm/4 Am/4 Bb/4 E/4 ' + 'Am/8 Bb/8 Am/8 Dm/4 E/4 ' + 'Am/4 F/4 Bb/4 E/4'
    for i in range(36):
        c = tones(at_beat(H, i * 4)); lo = bassn(c[0], 33); fifth = lo + (7 if 7 in [(k - c[0]) % 12 for k in c] else 6); sec = i // 8; still = sec == 3
        walk = ((0, lo, 0), (1.5, lo, -7), (2, fifth, -4), (3, lo + 12, -6), (3.5, fifth, -9)) if i % 2 == 0 else ((0, lo, 0), (2, fifth, -5), (2.5, lo + 1 if c[0] in (9, 4) else fifth, -8), (3, lo, -4))
        for b, n, v in walk if not still else walk[:1]: S.add('pace', i * 4 + b, note('basspizz', n, 1.6, a=0.002, r=0.5), v, -0.1, 0.01)
        if not still and i >= 4:
            hits(S, 'drum', i * 4, FRAME, [(0, 0), (2.5, -7)] if i % 2 else [(0, -1), (1.5, -9), (3, -5)], 0.3); hits(S, 'tap', i * 4, FRAMEM, [(1, -4), (3.5, -9)], -0.45, 1.2)
        if sec in (1, 2) or i >= 32:
            for q in range(4): S.add('pluck', i * 4 + q + 0.5, note('pizz', bassn(c[(q + i) % len(c[:3])], 48) + (12 if q == 2 else 0), 0.9, a=0.001, r=0.4), -3 - 3 * (q % 2), 0.4, 0.012)
        if i % 4 == 3: S.add('drip', i * 4 + 2 + r.uniform(0, 1), note('handchime', bassn(c[int(r.integers(3))], 84), 5, a=0.001, r=2), -r.uniform(0, 5), r.uniform(-0.8, 0.8))
    roots(S, 'floor', 'basssoft', 0, H, 28, a=0.8, r=1.4); pads(S, 'veil', 'cellosoft', 0, H, 45, 62, 3, a=0.7, r=1.3, over=0.9)
    pads(S, 'shiver', 'violatrem', 64, 'Am/4 C/4 F/4 C/4 Dm/4 Am/4 Bb/4 E/4', 57, 74, 3, a=0.8, r=1.1, over=0.8, swell=3); pads(S, 'shiver', 'violatrem', 128, 'Am/4 F/4 Bb/4 E/4', 57, 74, 3, a=0.8, r=1.1, over=0.8)
    sing(S, 'cello', 'cello', 32, 'E4/3 D4 | F4/2 D4/2 | C4/3 B3 | A3/4 | D4/2 E4 F4 | D4/2 Bb3/2 | B3/3 E3 | G#3/4', 0, 0.2, a=0.12, r=0.5)
    sing(S, 'cello', 'cello', 64, 'A3/2 C4 E4 | E4/3 G4 | A4/2 F4/2 | E4/3 C4 | D4/2 F4 A4 | E4/4 | F4/2 D4 Bb3 | B3/2 G#3/2', 0, 0.2, a=0.1, r=0.45)
    sing(S, 'saw', 'psaltery', 16, 'E5/4 | F5/3 E5 | E5/4 | B4/4', -3, -0.3, a=0.35, r=0.9); sing(S, 'saw', 'psaltery', 72, 'C5/2 A4/2 | G4/4 | F5/2 A5/2 | E5/4 | D5/2 F5/2 | E5/4', -2, -0.3, a=0.25, r=0.8)
    sing(S, 'pipe', 'recorder', 96, '-/2 E4/2 | D4/1.5 C4/.5 A3/2 | -/2 F4/2 | D4 Bb3 D4/2 | -/2 E4 G4 | E4/2 D4 C4 | - F4 E4 D4 | E4/2 B3/2', 0, -0.15, a=0.08, r=0.5)
    for b, n in ((96, 76), (104, 77), (112, 81), (120, 81)): S.add('glass', b, held('glassrub', n, 6.2, a=1.8, r=2.2), 0, r.uniform(-0.5, 0.5))
    pads(S, 'voices', None, 96, 'Am/8 Bb/8 Am/8 Dm/4 E/4', 45, 60, 2, vox='u', over=0.9)
    out('music_undercroft', S, S.mix({'pace': (0, 0.3, 0, 4000), 'drum': (-6, 0.7, 0, 3500), 'tap': (-14, 0.9, 150, 6000), 'pluck': (-9, 0.5, 80, 6000), 'drip': (-15, 1.2, 300, 0), 'floor': (-5, 0.3, 0, 900), 'veil': (-8, 0.6, 60, 2600), 'shiver': (-14, 0.8, 200, 5500), 'cello': (0, 0.55, 60, 6500), 'saw': (-10, 1.0, 300, 6500), 'pipe': (-2, 0.9, 120, 6000), 'glass': (-14, 1.0, 300, 7000), 'voices': (-8, 1.0, 90, 3600)}, 'crypt', -19.5, 2))
def vigil():
    """The Bleeding Vigil: F minor at 120. It starts as a pulse and adds a voice every eight bars, as the levels do."""
    S = Score(120, 208, 23); r = S.r; L = 'Fm/8 Db/8 Bbm/8 C/8 '; H = L * 2 + 'Fm/4 Ab/4 Db/4 Eb/4 Bbm/4 Fm/4 Gdim/4 C/4 ' * 2 + L + 'Db/4 Eb/4 Fm/4 Fm/4 Bbm/4 Db/4 C/4 C/4 ' + 'Fm/4 Db/4 Bbm/4 C/4'
    for i in range(52):
        t = i * 4; c = tones(at_beat(H, t)); lo = bassn(c[0], 41); st = [0, 7, 12, 0, 7, 12, 0, 7] if len(c) < 3 or (c[2] - c[0]) % 12 == 7 else [0, 6, 12, 0, 6, 12, 0, 6]; sec = i // 8; end = i >= 48
        for q in range(8): S.add('pulse', t + q / 2, note('spiccatosoft' if sec < 1 else 'spiccato', lo + st[q], 0.5, a=0.002, r=0.15), (0, -8, -5, 0, -8, -5, -1, -6)[q] - (3 if sec == 0 else 0), 0.25, 0.007)
        if sec >= 2 and not end:
            for q in range(8): S.add('answer', t + q / 2 + 0.25, note('spiccatosoft', lo + 12 + st[(q + 2) % 8], 0.35, a=0.002, r=0.12), (-3, -9, -6, -3, -9, -6, -3, -7)[q], -0.4, 0.007)
        hits(S, 'heart', t, DEEP if sec else DEEPS, [(0, 0), (0.75 if sec < 3 else 1.5, -6)], 0)
        if sec >= 1: hits(S, 'drum', t, GHAND if sec < 4 else GIANT, [(0, 0), (1.5, -4), (3, -3)] + ([(3.5, -7)] if i % 2 else []), -0.15)
        if sec >= 3 and not end: hits(S, 'tenor', t, TENORS if sec == 3 else TENOR, [(1, -3), (2, -7), (2.5, -5), (3.25, -9), (3.5, -6)] if i % 2 else [(1, -3), (2.5, -5)], 0.35)
        if i % 4 == 0: S.add('bell', t, note('chimes', bassn(c[0], 60), min(7, left(S, H, t, 1.0)), a=0.001, r=1.2), 0 if i % 8 == 0 else -5, 0.4)
        if i % 8 == 7 and i < 50: S.add('swell', t, rec('susp_hit_softmall_roll2_cresc'), 0, 0.2); [timp(S, 'drum', t + 2 + q / 4, 41, -16 + q * 1.6, 0.8) for q in range(8)]
        if sec >= 2 and i % 2 and not end: S.add('iron', t + 3, rec('anvil_hit2_v2_rr1_mid', dur=2), -r.uniform(0, 4), -0.6)
    roots(S, 'floor', 'pedal', 0, H, 29, a=0.05, r=0.4); pads(S, 'organ', 'flue', 32, H.split(None, 4)[-1], 53, 72, 3, a=0.1, r=0.4, over=0.15)
    pads(S, 'veil', 'violintremsoft', 64, 'Fm/4 Ab/4 Db/4 Eb/4 Bbm/4 Fm/4 Gdim/4 C/4 ' * 2, 65, 82, 3, a=0.3, r=0.5, swell=3); pads(S, 'veil', 'violintrem', 128, L + 'Db/4 Eb/4 Fm/4 Fm/4 Bbm/4 Db/4 C/4 C/4', 65, 84, 3, a=0.2, r=0.4)
    tuneA = 'C4/3 Db4 | Eb4/2 C4/2 | F4/3 Eb4 | G4/4 | F4/2 Db4/2 | C4/3 Ab3 | Bb3/2 Db4 Bb3 | C4/4'; tuneB = 'C5/3 Bb4 | Ab4/2 C5/2 | F5/3 Db5 | Eb5/4 | Db5/2 F5/2 | C5/3 Ab4 | Bb4/2 Db5/2 | C5/2 E5/2'
    sing(S, 'horn', 'horn', 64, tuneA, 0, -0.3, a=0.06, r=0.3); sing(S, 'violins', 'violins', 96, tuneB, 0, 0.3, a=0.08, r=0.35); sing(S, 'horn', 'horn', 96, 'F3/4 | Eb4/4 | Db4/4 | Bb3/4 | Db4/4 | C4/4 | Db4/2 Bb3/2 | C4/4', -4, -0.3, a=0.08, r=0.35)
    pads(S, 'choir', None, 128, L, 48, 67, 3, vox='o', over=0.4); pads(S, 'choir', None, 160, 'Db/4 Eb/4 Fm/4 Fm/4 Bbm/4 Db/4 C/4 C/4', 50, 72, 4, vox='a', over=0.35, db=2)
    sing(S, 'horn', 'trombone', 160, 'F3/4 | G3/4 | Ab3/3 Bb3 | C4/4 | Db4/2 Bb3/2 | Ab3/4 | G3/2 E3/2 | C3/4', 0, 0.2, a=0.04, r=0.3); sing(S, 'violins', 'violins', 160, 'Ab4/4 | Bb4/4 | C5/3 Db5 | Eb5/2 C5/2 | F5/4 | F5/2 Db5/2 | E5/3 F5 | G5/4', 0, 0.3, a=0.06, r=0.3)
    out('music_dungeon', S, S.mix({'pulse': (-1, 0.3, 60, 6000), 'answer': (-8, 0.4, 100, 6000), 'heart': (-3, 0.25, 0, 2500), 'drum': (-2, 0.4, 0, 6000), 'tenor': (-9, 0.5, 80, 8000), 'bell': (-9, 0.7, 120, 7000), 'swell': (-16, 0.5, 200, 9000), 'iron': (-17, 0.8, 300, 9000), 'floor': (-5, 0.3, 0, 1500), 'organ': (-11, 0.6, 80, 4500), 'veil': (-13, 0.7, 250, 8000), 'horn': (0, 0.6, 70, 5500), 'violins': (-3, 0.6, 150, 8500), 'choir': (-4, 0.8, 90, 6000)}, 'crypt', -19.3, 4))
HYMN = 'B4/2 A4 G4 | F#4/2 E4/2 | G4 A4 B4 C5 | B4/4 | B4/2 C5 D5 | E5/2 D5 C5 | B4/2 A4 F#4 | G4/4 | D5/2 B4 D5 | C5/2 A4/2 | B4 A4 G4 F#4 | F#4/4 | B4/2 A4 G4 | F#4/2 E4 G4 | A4/2 F#4/2 | E4/4'
HYMNH = 'Em/2 Am Em | B/2 Em/2 | C D G Am | B/4 | Em/2 Am G | C/2 G Am | Em/2 F B | Em/4 | G/2 Em G | Am/2 F/2 | Em Am C D | B/4 | Em/2 Am Em | B/2 Em C | Am/2 B/2 | Em/4'
def nave():
    """The Drowned Nave: a hymn that is still being played under the water. The organ's pitch bends as the flood moves; drops fall into it."""
    S = Score(54, 96, 24); r = S.r; top = [m(n) for _, n, _ in bars(HYMN)]
    pads(S, 'organ', 'flue', 0, HYMNH, 52, 74, 4, top=top, a=0.09, r=0.45, over=0.25, spread=0.35); roots(S, 'pedal', 'fluepedal', 0, HYMNH, 28, a=0.1, r=0.4)
    I = 'Em/4 C/4 Am/4 F/4 Em/4 C/4 Am/4 B/4'; pads(S, 'organ', 'flue', 64, I, 52, 71, 3, a=0.6, r=1.1, db=-3, over=0.7); roots(S, 'pedal', 'fluepedal', 64, I, 28, a=0.4, r=0.8)
    sing(S, 'cello', 'cellosoft', 64, 'B3/3 A3 | G3/4 | C4/3 B3 | A3/4 | G3/2 B3/2 | E4/4 | C4/2 A3/2 | B3/4', 0, 0.2, a=0.2, r=0.6); sing(S, 'glass', 'glassrub', 80, 'E5/4 | G5/4 | A5/4 | F#5/4', 0, -0.2, shift=0, a=1.4, r=2.0, legato=1.4)
    pads(S, 'voices', None, 32, HYMNH[HYMNH.index('G/2 Em'):], 47, 64, 3, vox='u', over=0.8); pads(S, 'voices', None, 80, 'Em/4 C/4 Am/4 B/4', 47, 64, 3, vox='u', over=0.9)
    full = HYMNH.replace('|', '') + ' ' + I
    for i in range(24):  # drops: a harp and small bells, running down like water off a roof
        for k in range(int(r.integers(1, 4)) if i % 2 else int(r.integers(3, 6))):
            b = i * 4 + (k * 0.5 if i % 2 == 0 else r.uniform(0, 4)); c = tones(at_beat(full, b)); up = [q for q in range(64, 92) if q % 12 in c]; S.add('drops', b, note('harp', up[max(0, len(up) - 2 - k * 2)], left(S, full, b, 0.6), a=0.001, r=0.8), -2 - 2.5 * k * r.uniform(0.6, 1), 0.6 * np.sin(i * 1.7 + k), 0.03)
        if i % 3 == 1: c = tones(at_beat(full, i * 4)); S.add('bells', i * 4 + r.uniform(0, 2), note('handchime', bassn(c[int(r.integers(3))], 79), 7, a=0.001, r=3), -r.uniform(0, 4), r.uniform(-0.7, 0.7), 0.03)
    for b in range(0, 96, 8): S.add('deep', b, held('basssoft', 28 if b not in (72,) else 29, 9.2, a=2.2, r=3.0), 0, 0)
    for p in ('organ', 'pedal', 'voices'): S.parts[p] = wow(S.parts[p], r, 0.0022)
    out('music_nave', S, S.mix({'organ': (0, 0.8, 80, 3600), 'pedal': (-5, 0.5, 0, 900), 'cello': (-2, 0.7, 60, 4500), 'glass': (-14, 1.0, 300, 6000), 'voices': (-8, 1.1, 90, 3400), 'drops': (-9, 0.9, 200, 0), 'bells': (-14, 1.0, 250, 0), 'deep': (-8, 0.3, 0, 600)}, 'nave', -19.8, 2))

# ----------------------------------------------------------------- regions ---
def moor():
    """The Hollow Moor: an old air in G over two open strings. A bass recorder has it first, then a fiddle, then both."""
    S = Score(69, 120, 25); r = S.r
    A = 'D5/2 C5 | Bb4/1.5 A4/.5 G4 | A4/2 Bb4/.5 C5/.5 | D5/3 | F5/2 E5 | D5/1.5 C5/.5 A4 | Bb4 A4 G4 | G4/3'; HA = 'Gm/3 Gm/3 F/3 Gm/3 F/3 Dm/3 Gm/3 C/3 '; B = 'G5/2 F5 | D5/1.5 F5/.5 G5 | F5/2 D5 | C5/3 | Bb4 C5 D5 | F5/2 D5 | C5 A4 F4 | G4/3'; HB = 'Gm/3 Bb/3 Bb/3 F/3 Gm/3 Bb/3 F/3 Gm/3 '
    H = 'Gm/6 Gm/6 ' + HA + HA + HB + HA + 'Gm/6 F/3 Gm/3'
    for b in range(0, 120, 6): S.add('drone', b, held('cellosoft', 43, 6 * S.b + 0.9, a=0.9, r=1.4), 0, -0.3); S.add('drone', b, held('cellosoft', 50, 6 * S.b + 0.9, a=1.1, r=1.4), -3, 0.3)
    roots(S, 'low', 'basssoft', 12, H.split(None, 2)[-1], 29, a=0.5, r=1.0)
    sing(S, 'pipe', 'recorder', 12, A, 0, -0.2, shift=-12, a=0.06, r=0.35, phrase=12); sing(S, 'fiddle', 'violinsoft', 36, A, 0, 0.2, a=0.08, r=0.4, phrase=12, slow=0.02); sing(S, 'fiddle', 'violin', 60, B, 0, 0.2, a=0.07, r=0.4, phrase=12, slow=0.02)
    sing(S, 'pipe', 'recorder', 84, A, 0, -0.2, shift=-12, a=0.06, r=0.35, phrase=12); sing(S, 'fiddle', 'violinsoft', 84, 'Bb4/3 | D5/2 Bb4 | C5/3 | Bb4/2 A4 | A4/2 C5 | F4/3 | D5/2 Bb4 | E5/3', -4, 0.2, a=0.15, r=0.5, phrase=12)
    pads(S, 'strings', 'violinssoft', 60, HB, 58, 75, 3, a=0.6, r=0.9, over=0.6, swell=3); pads(S, 'strings', 'violatrem', 84, HA, 55, 72, 2, a=0.8, r=1.0, over=0.7, db=-3)
    for i in range(40):
        c = tones(at_beat(H, i * 3)); lo = bassn(c[0], 43); up = [k for k in range(lo, lo + 30) if k % 12 in c]
        if 12 <= i < 36:
            for q, o in ((0, 0), (1, 2), (2, 3)) if i % 2 else ((0, 0), (1, 3), (1.5, 4), (2, 2)): S.add('harp', i * 3 + q, note('harp', up[o], left(S, H, i * 3 + q), a=0.002, r=0.7), -5 * (q > 0), -0.45 + 0.1 * o, 0.02)
            hits(S, 'drum', i * 3, FRAME, [(0, 0)] + ([(2, -7)] if i % 2 else [(1.5, -11), (2, -8)]), 0.1)
        elif i % 4 == 0: hits(S, 'drum', i * 3, FRAME, [(0, -3)], 0.1)
    for b, n in ((3, 'D6'), (9, 'G5'), (33, 'A5'), (81, 'D6'), (109, 'G5'), (114, 'C6')): S.add('far', b, note('handchime', m(n), 7, a=0.001, r=3), 0, r.uniform(-0.8, 0.8), 0.04)
    out('music_moor', S, S.mix({'drone': (-6, 0.4, 0, 1800), 'low': (-8, 0.3, 0, 900), 'pipe': (-1, 0.7, 100, 6000), 'fiddle': (0, 0.6, 150, 9000), 'strings': (-12, 0.9, 200, 6500), 'harp': (-8, 0.5, 60, 0), 'drum': (-9, 0.6, 0, 3500), 'far': (-15, 1.2, 300, 0)}, 'below', -20.6, 2))
def ash():
    """The Ashfields: a cello alone after the fire, a march too far off to follow, and low brass that remembers a hymn."""
    S = Score(58, 104, 26); r = S.r
    A = 'B3/3 C4 | B3/2 G3/2 | A3/3 B3 | F#3/4 | G3/2 A3 B3 | E4/3 D4 | C4/2 A3/2 | B3/4'; HA = 'Em/4 G/4 Am/4 Bm/4 Em/4 C/4 F/4 B/4 '; B = 'E4/3 F#4 | G4/2 E4/2 | D4/3 B3 | C4/4 | A3/2 C4 E4 | D#4/2 B3/2 | G3/2 F#3/2 | E3/4'; HB = 'Em/4 C/4 G/4 Am/4 Am/4 B/4 C/2 B/2 Em/4 '
    H = 'Em/8 ' + HA + HB + HA
    sing(S, 'cello', 'cello', 8, A, 0, 0.1, a=0.14, r=0.5, slow=0.04); sing(S, 'cello', 'cello', 40, B, 0, 0.1, a=0.12, r=0.5, slow=0.03); sing(S, 'cello', 'cellosoft', 72, A, -1, 0.1, shift=-12, a=0.2, r=0.6, slow=0.04)
    roots(S, 'low', 'basssoft', 0, H, 28, a=0.7, r=1.2); pads(S, 'veil', 'violatrem', 0, H, 52, 69, 3, a=1.0, r=1.3, over=0.9)
    pads(S, 'brass', 'trombone', 40, HB, 43, 60, 3, a=0.18, r=0.6, over=0.2, swell=3); roots(S, 'brass', 'tuba', 40, HB, 34, a=0.15, r=0.6); pads(S, 'brass', 'trombone', 72, HA, 43, 57, 2, a=0.3, r=0.8, over=0.3, db=-6)
    sing(S, 'violin', 'violinsoft', 40, 'G4/4 | E5/3 D5 | B4/4 | A4/2 E5/2 | C5/3 A4 | F#4/4 | E5/2 D#5/2 | B4/4', -1, -0.3, a=0.3, r=0.8, slow=0.02); sing(S, 'violin', 'violinsoft', 72, 'E5/4 | D5/4 | C5/3 E5 | D5/4 | B4/3 E5 | G5/4 | F5/2 A5/2 | F#5/3 D#5', -2, -0.3, a=0.35, r=0.9)
    drum = ['snare2_nosnare_p_1', 'snare2_nosnare_p_2', 'snare2_nosnare_p_3']
    for i in range(26):
        if i % 2 == 0 or 10 <= i < 18: hits(S, 'march', i * 4, drum, [(0, 0), (1, -5), (2, -2), (2.75, -9), (3, -5), (3.25, -10), (3.5, -8), (3.75, -9)], -0.5, 0.8, loose=0.012)
        hits(S, 'deep', i * 4, DEEPS, [(0, 0), (2, -6)] if 10 <= i < 18 else [(0, -3)], -0.3)
        if i % 4 == 1: c = tones(at_beat(H, i * 4)); S.add('bell', i * 4 + 2, note('chimessoft', bassn(c[2], 60), left(S, H, i * 4 + 2, 1.2), a=0.001, r=1.4), 0, 0.5, 0.03)
    out('music_ash', S, S.mix({'cello': (0, 0.55, 60, 6500), 'low': (-5, 0.3, 0, 1200), 'veil': (-13, 0.8, 150, 4200), 'brass': (-7, 0.8, 0, 2600), 'violin': (-8, 0.8, 200, 7000), 'march': (-17, 1.6, 150, 3000), 'deep': (-10, 0.8, 0, 1500), 'bell': (-15, 1.2, 150, 6000)}, 'below', -20.3, 2))
def salt():
    """The Saltreach: a rocking tune in B minor for people who work at sea. A bell buoy that keeps no time, a reed organ in the chapel."""
    S = Score(132, 216, 27); r = S.r
    A = 'F#4/3 B4/3 | C#5/2 D5 C#5/2 B4 | A4/3 F#4/3 | A4/6 | B4/3 D5/3 | E5/2 F#5 E5/2 D5 | C#5/3 A4/3 | B4/6'; HA = 'Bm/6 F#m/3 Bm/3 D/6 A/6 G/6 A/6 F#m/6 Bm/6 '; B = 'F#5/3 E5/2 D5 | E5/3 C#5/3 | D5/3 B4/2 C#5 | D5/3 A4/3 | G4/3 B4/3 | A4/2 B4 C#5/3 | B4/2 A4 F#4/3 | B4/6'; HB = 'Bm/6 A/6 G/6 D/6 Em/6 A/6 F#m/6 Bm/6 '
    H = 'Bm/12 ' + HA + HA + HB + HA + 'Bm/6 F#m/6'
    for i in range(36):
        c = tones(at_beat(H, i * 6)); lo = bassn(c[0], 40); up = [k for k in range(lo, lo + 32) if k % 12 in c]; big = 18 <= i < 26
        for q, o, v in ((0, 0, 0), (2, 2, -6), (3, 1, -4), (4, 3, -7), (5, 4, -6)):
            c2 = tones(at_beat(H, i * 6 + q)); n = min((k for k in range(lo, lo + 32) if k % 12 in c2), key=lambda k: abs(k - up[o])); S.add('harp', i * 6 + q, note('harp', n, left(S, H, i * 6 + q), a=0.002, r=0.7), v, -0.4 + 0.1 * o, 0.03)
        if i >= 10: S.add('pull', i * 6, note('basspizz', bassn(c[0], 33), 1.8, a=0.002, r=0.6), 0, 0.1, 0.02); S.add('pull', i * 6 + 3, note('basspizz', bassn(c[2 if len(c) > 2 else 1], 33), 1.2, a=0.002, r=0.5), -5, 0.1, 0.02)
        if big or i >= 26: hits(S, 'drum', i * 6, FRAMES, [(0, 0), (3, -5)] + ([(5, -11)] if i % 2 else []), -0.2, 0.8, loose=0.02)
    t = 2.0
    while t < 214: S.add('buoy', t, struck('bell', 415, 5, r, 0.004), -r.uniform(0, 6), 0.65, 0.05); t += r.uniform(9, 23) if r.random() < 0.7 else r.uniform(2.2, 3.4)
    pads(S, 'reed', 'reed', 0, H, 50, 69, 3, a=0.35, r=0.7, over=0.35, spread=0.3)
    sing(S, 'saw', 'psaltery', 12, A, 0, -0.2, a=0.1, r=0.6, phrase=24, legato=1.2); sing(S, 'fiddle', 'violinsoft', 60, A, 0, 0.2, a=0.08, r=0.4, phrase=24, slow=0.05); sing(S, 'fiddle', 'violin', 108, B, 0, 0.2, a=0.07, r=0.4, phrase=24, slow=0.04); sing(S, 'pipe', 'recorder', 156, A, 0, -0.1, shift=-12, a=0.06, r=0.4, phrase=24)
    sing(S, 'cello', 'cello', 108, 'B3/6 | A3/3 C#4/3 | B3/3 G3/3 | F#3/3 A3/3 | B3/6 | E3/3 A3/3 | F#3/3 C#4/3 | D4/6', 0, -0.35, a=0.12, r=0.5, phrase=24); sing(S, 'fiddle', 'violinsoft', 156, 'D5/6 | C#5/3 D5/3 | F#5/6 | E5/6 | D5/3 G5/3 | E5/6 | C#5/3 F#5/3 | F#5/6', -5, 0.2, a=0.25, r=0.8, phrase=24)
    pads(S, 'strings', 'violinssoft', 108, HB, 57, 74, 3, a=0.5, r=0.9, over=0.5, swell=3); roots(S, 'low', 'basssoft', 108, HB, 28, a=0.4, r=0.8)
    out('music_salt', S, S.mix({'harp': (-4, 0.45, 60, 0), 'pull': (-5, 0.35, 0, 2500), 'drum': (-12, 0.6, 0, 4000), 'buoy': (-17, 1.6, 150, 5000), 'reed': (-12, 0.7, 100, 3500), 'saw': (-3, 0.9, 200, 7000), 'fiddle': (0, 0.6, 150, 9000), 'pipe': (-1, 0.7, 100, 6000), 'cello': (-4, 0.5, 60, 6000), 'strings': (-12, 0.9, 200, 6500), 'low': (-7, 0.3, 0, 900)}, 'below', -20.6, 2))

# ----------------------------------------------------------------- Wardens ---
def bang(S, part, t, db=0): S.add(part, t, rec('cymbal_crash1_mf2', dur=4), db, 0.3); S.add(part, t, rec('gong_hit_ff_hard', dur=5), db - 4, -0.2)
def warden_():
    """A Warden: D minor at 150. Vael's tune, shouted. Celli and basses in threes against the drums, horns, then a choir over all of it."""
    S = Score(150, 224, 28); r = S.r
    I = 'Dm/16 Bb/8 A/8 '; A = 'Dm/4 Bb/4 C/4 F/4 Gm/4 Dm/4 Eb/4 A/4 '; B = 'Bb/4 C/4 Dm/4 Dm/4 Gm/4 Bb/4 A/4 A/4 '; Q = 'Dm/8 Eb/8 Dm/8 Eb/4 A/4 '; C = 'Dm/4 Bb/4 F/4 C/4 Gm/4 Dm/4 A/4 Dm/4 '; H = I + A + B + Q + A + C + B
    for i in range(56):
        t = i * 4; sec = i // 8; c = tones(at_beat(H, t)); lo = bassn(c[0], 29); th = (c[1] - c[0]) % 12 if len(c) > 2 else 7; quiet = sec == 3; full = sec in (4, 5, 6)
        for q, st in enumerate((0, 0, 12, 0, 0, 12, 0, 7) if i % 2 == 0 else (0, 0, 12, 0, 0, 12, 7, th)):
            v = (0, -6, -2, 0, -6, -2, -1, -4)[q] - (5 if quiet or i < 2 else 0); S.add('drive', t + q / 2, note('spic', lo + st, 0.36, a=0.002, r=0.08), v, -0.15, 0.006); S.add('celli', t + q / 2, note('spiccato', lo + 12 + st, 0.32, a=0.002, r=0.1), v, 0.3, 0.007)
            if full or sec == 1: S.add('celli', t + q / 2 + 0.25, note('spiccatosoft', lo + 24 + st, 0.22, a=0.002, r=0.08), v - 6, 0.45, 0.007)
        hits(S, 'giant', t, GIANT, [(0, 0), (1.5, -3), (3, -2)] if not quiet else ([(0, 0), (0.75, -5), (1.5, -3), (2.5, -6), (3, -2), (3.5, -4)] if i % 2 else [(0, 0), (1.5, -4), (3, -3)]), 0)
        if sec >= 1 and not quiet: hits(S, 'snare', t, ['snare2_f_1', 'snare2_f_2', 'snare2_f_3'], [(1, 0), (3, -1)] + ([(3.5, -8), (3.75, -5)] if i % 2 else [(2.25, -9)]), 0.15)
        if quiet: hits(S, 'snare', t, TENORS, [(1, -4), (2, -8), (2.25, -9), (2.5, -7), (3.5, -6)], 0.35)
        if i >= 2: [timp(S, 'timp', t + b, bassn(c[0], 38), v) for b, v in ((0, 0), (1.5, -5), (3, -3))]
        if i % 8 == 7: S.add('crash', t, rec('susp_hit_woodmall_roll_cresc'), -4, 0.3); [timp(S, 'timp', t + 2 + q / 4, 45, -13 + q * 1.5, 0.7) for q in range(8)]
        if i % 8 == 0 and i: bang(S, 'crash', t, 0 if sec != 3 else -4)
    roots(S, 'floor', 'tuba', 32, A + B, 34, a=0.03, r=0.2, over=0); roots(S, 'floor', 'tuba', 128, A + C + B, 34, a=0.03, r=0.2, over=0)
    for t, c, d in chords(I):  # stabs before the tune
        for b in (0, 1.5, 4, 5.5, 7) if t >= 8 else (0,): [S.add('brass', t + b, note('trombone', n, 0.45, a=0.008, r=0.15), -2 * (b != 0), 0.25 + 0.1 * j) for j, n in enumerate(lead([c], 43, 60, 3)[0])] if t + b < 32 else None
    pads(S, 'brass', 'trombone', 64, B, 46, 62, 3, a=0.04, r=0.25, over=0); pads(S, 'brass', 'trombone', 160, C + B, 46, 62, 3, a=0.04, r=0.25, over=0)
    T = 'A3 A3 A3 G3 | F3/2 D3/2 | E3 E3 F3 G3 | A3/4 | Bb3 Bb3 Bb3 A3 | A3/2 F3/2 | G3 G3 F3 Eb3 | E3/2 C#4/2'
    sing(S, 'horn', 'horn', 32, T, 0, -0.3, a=0.02, r=0.16, legato=0.98, swell=1.5); sing(S, 'horn', 'trombone', 32, T, -5, 0.1, shift=-12, a=0.02, r=0.16, legato=0.95, swell=1.5); sing(S, 'horn', 'horn', 128, T, 0, -0.3, a=0.02, r=0.16, legato=0.98, swell=1.5); sing(S, 'high', 'violins', 128, T, 0, 0.35, shift=24, a=0.03, r=0.2, legato=1.0)
    sing(S, 'high', 'violins', 64, 'D5/2 F5/2 | E5/3 C5 | F5/2 A5/2 | D5/4 | G5/2 Bb5 A5 | F5/3 D5 | E5/2 C#5/2 | A5/4', 0, 0.35, a=0.04, r=0.25)
    pads(S, 'veil', 'violintrem', 32, A, 69, 86, 3, a=0.1, r=0.3); pads(S, 'veil', 'violatrem', 96, Q, 57, 74, 3, a=0.4, r=0.5, swell=5)
    sing(S, 'low', 'cello', 96, 'D3/3 E3 | D3/2 A2/2 | G3/3 F3 | Eb3/2 Bb2/2 | D3/3 E3 | F3/2 D3/2 | G3/3 Eb3 | C#3/2 E3/2', 0, 0.1, a=0.06, r=0.3)
    pads(S, 'choir', None, 64, B, 50, 69, 3, vox='a', over=0.3); pads(S, 'choir', None, 192, B, 50, 74, 4, vox='a', over=0.3)
    for t, n, d in bars('A4/3 G4 | F4/2 Bb4/2 | C5/3 Bb4 | G4/4 | Bb4/2 D5/2 | A4/3 F4 | E4/2 C#5/2 | D5/4'):
        sec = d * S.b + 0.25; S.add('choir', 160 + t, choir(r, [440 * 2 ** ((m(n) + k - 69) / 12) for k in (-12, 0)], sec, 'a', None, 6, 0.05, 0.009, 0.02, 0.95) * edge(np.ones(int(sec * SR)), 0.05, 0.25)[:, None], 1, 0)
    sing(S, 'horn', 'horn', 160, 'F3/4 | D3/4 | A3/4 | E3/4 | G3/4 | F3/4 | C#4/4 | D4/4', -3, -0.3, a=0.04, r=0.25); sing(S, 'horn', 'horn', 192, 'D4/4 | E4/4 | F4/3 E4 | D4/4 | Bb3/4 | D4/4 | C#4/2 E4/2 | A3/4', 0, -0.3, a=0.03, r=0.25); sing(S, 'high', 'violins', 192, 'F5/4 | G5/4 | A5/3 G5 | F5/2 A5/2 | Bb5/4 | F5/2 D5/2 | E5/4 | A5/2 C#5/2', 0, 0.35, a=0.04, r=0.25)
    out('music_warden', S, S.mix({'drive': (-3, 0.2, 0, 5000), 'celli': (-5, 0.3, 80, 7000), 'giant': (0, 0.35, 0, 7000), 'snare': (-10, 0.4, 120, 9000), 'timp': (-5, 0.35, 0, 5000), 'crash': (-12, 0.4, 80, 10000), 'floor': (-5, 0.35, 0, 2500), 'brass': (-4, 0.45, 0, 5500), 'horn': (0, 0.55, 80, 6500), 'high': (-4, 0.55, 200, 9000), 'low': (-1, 0.4, 0, 5000), 'veil': (-14, 0.7, 250, 8000), 'choir': (-2, 0.7, 100, 7000)}, 'hall', -18.4, 5))
def runs(S, part, inst, beat, text, lo, shape, step=0.25, db=0.0, p=0.0, **k):
    """Fast figures on the chords: shape picks chord tones from lo up, one a step."""
    n = int(width(text) / step)
    for i in range(n):
        t = i * step; c = tones(at_beat(text, t)); b = bassn(c[0], lo); up = [q for q in range(b, b + 30) if q % 12 in c]; o = shape[i % len(shape)]; x = up[int(o)] if o == int(o) else up[int(o)] + (1 if (up[int(o)] - c[0]) % 12 in (7, 0) else 2)
        S.add(part, beat + t, note(inst, x, step * S.b * 1.25, a=0.004, r=0.05, **k), db + (1.5 if i % len(shape) == 0 else -1.5 * (i % 2)), p, 0.004)
def navewarden():
    """The Nave's Wardens: a toccata in E minor for the drowned organ. The hymn comes back in the brass, in notes twice as long."""
    S = Score(138, 208, 29); r = S.r
    I = 'Em/8 C/8 Am/8 B/8 '; A = 'Em/4 G/4 Am/4 B/4 C/4 G/4 F/4 B/4 '; HY = 'Em/4 Am/2 Em/2 B/4 Em/4 C/2 D/2 G/2 Am/2 B/8 '; HZ = 'Em/4 Am/2 G/2 C/4 G/2 Am/2 Em/4 F/2 B/2 Em/8 '; Q = 'Em/8 F/8 Em/8 Am/4 B/4 '; H = I + A + HY + HZ + Q + A + 'Em/4 C/4 Am/4 B/4'
    up = (0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1); br = (3, 0, 4, 0, 5, 0, 4, 0, 3, 0, 4, 0, 6, 0, 5, 0); wave = (0, 2, 3, 5, 3, 2, 4, 2)
    runs(S, 'toccata', 'organ', 0, I, 52, up); runs(S, 'toccata', 'organ', 32, A, 52, br); runs(S, 'toccata', 'flue', 64, HY + HZ, 64, wave, db=-3); runs(S, 'toccata', 'organ', 160, A, 52, br); runs(S, 'toccata', 'organ', 192, 'Em/4 C/4 Am/4 B/4', 52, up)
    pads(S, 'organ', 'organ', 32, A, 47, 64, 3, a=0.02, r=0.12, over=0); pads(S, 'organ', 'organ', 160, A, 47, 64, 3, a=0.02, r=0.12, over=0); roots(S, 'pedal', 'pedal', 0, H, 28, a=0.03, r=0.2, over=0)
    HYM = [(t * 2, n, d * 2) for t, n, d in bars(HYMN)][:26]
    for t, n, d in HYM:
        if t < 64: S.add('horn', 64 + t, held('horn', m(n) - 12, d * S.b * 1.02, a=0.03, r=0.2), 0.8 * np.sin(np.pi * (t % 16) / 16), -0.3); S.add('horn', 64 + t, held('trombone', m(n) - 24 if m(n) - 24 >= 40 else m(n) - 12, d * S.b, a=0.03, r=0.2), -4, 0.2)
        if 32 <= t < 64: sec = d * S.b + 0.25; S.add('choir', 64 + t, choir(r, [440 * 2 ** ((m(n) + k - 69) / 12) for k in (-12, 0)], sec, 'a', 'o', 6, 0.05, 0.009, 0.01, 0.95) * edge(np.ones(int(sec * SR)), 0.06, 0.25)[:, None], 0, 0)
    pads(S, 'choir', None, 128, Q, 47, 66, 3, vox='o', over=0.4, db=-3); pads(S, 'choir', None, 160, A, 52, 71, 3, vox='a', over=0.3)
    sing(S, 'low', 'cello', 128, 'E3/3 F#3 | G3/2 E3/2 | F3/3 G3 | A3/4 | B3/3 A3 | G3/2 E3/2 | C4/2 A3/2 | B3/2 D#4/2', 0, 0.2, a=0.05, r=0.3); sing(S, 'horn', 'horn', 160, 'E4/3 F#4 | G4/2 D4/2 | C4/3 A3 | B3/4 | E4/3 G4 | D4/2 B3/2 | C4/2 A3/2 | B3/2 F#4/2', 0, -0.3, a=0.03, r=0.2)
    pads(S, 'veil', 'violintrem', 160, A, 67, 84, 3, a=0.1, r=0.3); pads(S, 'brass', 'trombone', 160, A, 43, 59, 3, a=0.03, r=0.2, over=0)
    for i in range(52):
        t = i * 4; sec = i // 8; c = tones(at_beat(H, t)); quiet = sec == 4; hy = 2 <= sec < 4
        if i >= 4: hits(S, 'giant', t, GIANT, [(0, 0), (2, -5)] if hy and not i % 2 else [(0, 0), (1.5, -4), (3, -3)], 0)
        if i >= 8: hits(S, 'snare', t, ['snare2_f_1', 'snare2_f_2', 'snare2_f_3'] if not quiet else TENORS, [(1, 0), (3, -1)] + ([(3.5, -7), (3.75, -5)] if i % 4 == 3 else []) if not quiet else [(1, -4), (1.5, -7), (3, -4), (3.5, -8)], 0.15)
        [timp(S, 'timp', t + b, bassn(c[0], 36), v) for b, v in (((0, 0), (3, -4), (3.5, -6)) if i % 2 else ((0, 0), (2, -5)))]
        for q in range(8) if i >= 8 else (): S.add('drive', t + q / 2, note('spic', bassn(c[0], 28) + (12 if q in (3, 6) else 0), 0.34, a=0.002, r=0.08), (0, -6, -4, -1, -6, -4, -1, -5)[q] - (3 if quiet else 0), -0.15, 0.006)
        if i % 8 == 7: S.add('crash', t, rec('susp_hit_woodmall_roll_cresc'), -4, 0.3)
        if i % 8 == 0 and i: bang(S, 'crash', t, -1)
        if hy and i % 2 == 0 or i % 8 == 0: S.add('bell', t, note('chimes', bassn(c[0], 60), min(6, left(S, H, t, 0.6)), a=0.001, r=0.8), 0, 0.4)
    S.parts['toccata'] = wow(S.parts['toccata'], r, 0.0012)
    out('music_warden_nave', S, S.mix({'toccata': (-3, 0.5, 60, 6500), 'organ': (-6, 0.5, 40, 5000), 'pedal': (-4, 0.3, 0, 1800), 'horn': (0, 0.55, 70, 6000), 'choir': (-3, 0.8, 100, 6500), 'low': (0, 0.4, 0, 5000), 'veil': (-14, 0.7, 250, 8000), 'brass': (-7, 0.45, 0, 4500), 'giant': (-1, 0.35, 0, 6500), 'snare': (-11, 0.4, 120, 9000), 'timp': (-5, 0.35, 0, 5000), 'drive': (-5, 0.2, 0, 4500), 'crash': (-13, 0.4, 80, 10000), 'bell': (-9, 0.8, 100, 7000)}, 'nave', -18.4, 5))

# -------------------------------------------------------- the Hollow Below ---
def back(text): return ' '.join(f'{n or "-"}/{d}' for _, n, d in bars(text)[::-1])
def hollow():
    """The Hollow Below: Vael's music from the wrong side. The tune runs backwards, the chords lean off their roots, and notes arrive before they are struck."""
    S = Score(56, 96, 30); r = S.r; H = 'Dm/8 Eb/8 Dm/8 Dbm/8 Bbm/8 Dm/8 Eb/8 Abm/4 A/4 Dm/8 Dbm/8 Bbm/8 A/8'
    def ahead(part, beat, x, db, p): S.add(part, beat - len(x) / SR / S.b, rev(x), db, p)  # swells up to its beat
    for b in range(0, 96, 8): S.add('floor', b, held('arcosoft', 26 if b not in (24, 32, 72, 80) else 25 if b in (24, 72) else 22, 8 * S.b + 1, a=1.6, r=2.4), 0, 0); S.add('floor', b + 4, held('basstrem', 38 if b not in (24, 72) else 37, 5, a=1.5, r=2), -9, 0.3)
    for i in range(24): hits(S, 'heart', i * 4, DEEPS, [(0, 0), (0.55, -5)] if i % 4 != 3 else [(0, -2)], 0, 0.8, loose=0.02)
    sing(S, 'glass', 'psaltery', 8, back(TOWN_B), 0, -0.2, shift=12, a=0.5, r=1.0, legato=1.3, slow=0.1); sing(S, 'glass', 'psaltery', 60, back(TOWN_A), 0, 0.2, shift=12, a=0.5, r=1.0, legato=1.3, slow=0.1)
    for b0, tx in ((8, TOWN_B), (60, TOWN_A)):  # the harp a fifth of a second early, in reverse
        for t, n, d in bars(back(tx)):
            if d >= 2: ahead('harp', b0 + t, note('harp', m(n), 1.9, a=0.001, r=0.9), 0, r.uniform(-0.6, 0.6)); S.add('harp', b0 + t, note('harp', m(n) - 12, 3, a=0.002, r=1.5), -7, r.uniform(-0.6, 0.6))
    pads(S, 'voices', None, 0, H, 46, 63, 3, vox='uo', over=1.2); S.parts['voices'] = wow(S.parts['voices'], r, 0.004)
    pads(S, 'veil', 'violatrem', 40, 'Dm/8 Eb/8 Abm/4 A/4', 57, 73, 3, a=1.4, r=1.6, over=1.0, swell=3)
    for b, n in ((15.5, 'D4'), (31, 'Db4'), (55.5, 'Ab3'), (71, 'Bb3'), (92, 'A3')): S.add('falls', b, note('tfall', max(43, m(n)), 3, a=0.02, r=0.8), -r.uniform(0, 3), r.uniform(-0.5, 0.5))
    for b in (24, 56, 80): ahead('gong', b, rec('gong_hit_mf', dur=5), 0, 0.3); S.add('gong', b, rec('gong_hit_pp', dur=6), -3, -0.3)
    for b, n in ((4, 'D5'), (36, 'Db5'), (52, 'D5'), (88, 'Eb5')): ahead('bell', b, note('chimes', m(n), 4, a=0.001, r=1.5), 0, 0.4)
    y = S.mix({'floor': (-1, 0.3, 0, 900), 'heart': (-4, 0.4, 0, 1200), 'glass': (-4, 1.1, 250, 6500), 'harp': (-5, 0.9, 80, 0), 'voices': (-3, 1.0, 80, 3800), 'veil': (-13, 0.9, 150, 5000), 'falls': (-10, 1.2, 80, 3000), 'gong': (-12, 0.7, 50, 6000), 'bell': (-11, 1.1, 120, 7000)}, 'below', -19.6, 2); out('music_hollow', S, y)
def hollowwarden():
    """The Hollow Saint and the Wardens it calls: F sharp minor in sevens at 156. The town's tune upside down, brass that slides off its notes, a choir that starts as a breath and ends as a shout."""
    S = Score(156, 224, 31); r = S.r; W = 3.5
    row = lambda s: ' '.join(f'{c}/{W}' for c in s.split()) + ' '
    I = row('F#m F#m G G F#m F#m D C#'); A = row('F#m D E A Bm F#m G C#'); B = row('D E F#m F#m Bm D C# C#'); Q = row('F#m F#m G G F#m F#m Cm C#'); H = I + A + B + Q + A + B + A + row('F#m F#m G G D D C# C#')
    for i in range(64):
        t = i * W; sec = i // 8; c = tones(at_beat(H, t + 0.1)); lo = bassn(c[0], 30); quiet = sec == 3; full = sec in (4, 5, 6)
        for q, st in enumerate((0, 0, 12, 0, 0, 12, 1) if i % 2 else (0, 12, 0, 0, 12, 0, 7)):
            v = (0, -6, -3, -6, -1, -6, -3)[q] - (4 if quiet or i < 4 else 0); S.add('drive', t + q / 2, note('spic', lo + st, 0.33, a=0.002, r=0.08), v, -0.15, 0.006); S.add('celli', t + q / 2, note('arco', lo + 12 + st, 0.2, a=0.005, r=0.06), v, 0.3, 0.007)
            if full or sec == 1: S.add('bones', t + q / 2, note('xylo', lo + 36 + st + (12 if lo + 36 < 67 else 0), 0.35, a=0.001, r=0.15), v - 4, 0.5, 0.006)
        hits(S, 'giant', t, GIANT, [(0, 0), (2, -2)] + ([(3, -6)] if i % 2 else []), 0)
        if i >= 8: hits(S, 'snare', t, GSTICK if not quiet else TENORS, [(1, -2), (2.5, -4)] + ([(3, -5), (3.25, -7)] if i % 4 == 3 else []), 0.2)
        [timp(S, 'timp', t + b, bassn(c[0], 36), v) for b, v in ((0, 0), (2, -3))]
        if i % 8 == 7: S.add('crash', t, rec('susp_hit_woodmall_roll_cresc'), -5, 0.3)
        if i % 8 == 0 and i: bang(S, 'crash', t, 0 if not quiet else -5)
        if sec in (0, 3) and i % 2: S.add('falls', t + 1.5, note('tfall', 43 + int(r.integers(0, 10)), 1.6, a=0.01, r=0.4), 0, r.uniform(-0.5, 0.5))
    roots(S, 'floor', 'tuba', 28, A + B, 34, a=0.03, r=0.2, over=0); roots(S, 'floor', 'tuba', 112, A + B + A, 34, a=0.03, r=0.2, over=0)
    T = 'C#4/2 D4/1.5 | F#4/2 A4/1.5 | G#4/2 E4/1.5 | C#4/3.5 | B3/2 D4/1.5 | F#4/3.5 | G4/2 D4/1.5 | C#4/2 F4/1.5'  # Vael's falling line, climbing
    for b0 in (28, 112, 168): sing(S, 'horn', 'horn', b0, T, 0, -0.3, a=0.02, r=0.18, legato=1.0, swell=1.5, phrase=14); sing(S, 'horn', 'buzz', b0, T, -7, 0.25, a=0.02, r=0.18, legato=0.95, swell=1.5, phrase=14)
    for b0 in (56, 140): sing(S, 'high', 'violins', b0, 'F#5/2 A5/1.5 | G#5/2 E5/1.5 | A5/2 C#6/1.5 | F#5/3.5 | D5/2 F#5/1.5 | A5/3.5 | G#5/2 F5/1.5 | C#5/3.5', 0, 0.35, a=0.03, r=0.22, phrase=14); pads(S, 'brass', 'trombone', b0, B, 46, 62, 3, a=0.03, r=0.2, over=0)
    pads(S, 'choir', None, 56, B, 49, 68, 3, vox='o', over=0.3); pads(S, 'choir', None, 84, Q, 49, 66, 2, vox='uo', over=0.4, db=-5, swell=5); pads(S, 'choir', None, 140, B, 49, 73, 4, vox='a', over=0.3); pads(S, 'choir', None, 168, A, 49, 73, 4, vox='a', over=0.3, db=1)
    pads(S, 'veil', 'violintrem', 84, Q, 66, 82, 3, a=0.4, r=0.4, swell=5); pads(S, 'veil', 'violintrem', 168, A, 69, 86, 3, a=0.08, r=0.25); pads(S, 'organ', 'reed', 140, B + A, 47, 66, 3, a=0.03, r=0.2, over=0.05)
    out('music_warden_hollow', S, S.mix({'drive': (-3, 0.2, 0, 5000), 'celli': (-6, 0.25, 80, 5500), 'bones': (-11, 0.4, 200, 9000), 'giant': (0, 0.35, 0, 7000), 'snare': (-9, 0.45, 100, 9000), 'timp': (-5, 0.35, 0, 5000), 'crash': (-12, 0.4, 80, 10000), 'falls': (-9, 0.8, 60, 5000), 'floor': (-5, 0.35, 0, 2500), 'horn': (0, 0.55, 80, 6500), 'high': (-4, 0.55, 200, 9000), 'brass': (-5, 0.45, 0, 5500), 'choir': (-2, 0.75, 100, 7000), 'veil': (-14, 0.7, 250, 8000), 'organ': (-9, 0.5, 60, 5500)}, 'below', -18.4, 5))
def orchard():
    """The Red Orchard: a harvest round that nobody is left to dance. Three to the bar in A minor with a flat second. It starts as plucked strings with a wooden flute on Vael's falling tune, sinks to a cello among bare notes, and comes back whole: a frame drum, flute and saw against each other, voices behind."""
    S = Score(84, 144, 32); r = S.r; P = 'Am Am G Am F Em Bb Am Dm Am F Em Bb Dm Em Am'.split()
    H = ' '.join(f'{c}/3' for c in P)
    for b0 in (0, 48, 96):
        thin = b0 == 48; full = b0 == 96
        for i, c in enumerate(P):
            t = b0 + i * 3; pc = tones(c); lo = bassn(pc[0], 31); up = [k for k in range(52, 80) if k % 12 in pc]; k = -4 if thin else min(0, i - 4) if b0 == 0 else 1.5
            if b0 or i > 1: S.add('floor', t, held('basssoft', lo, 3.4 * S.b, a=0.2, r=0.7), k, 0)
            S.add('pluck', t, note('basspizz', lo + 12, 1.6, a=0.002, r=0.5), k, -0.2)
            if not thin or i % 2 == 0:
                for q, j in ((1, 1), (2, 2)): S.add('pluck', t + q, note('pizz', up[j], 0.8, a=0.002, r=0.3), -6 - q + k, 0.25)
            for q, j in enumerate((0, 2, 3, 4, 3, 2) if i % 2 else (0, 1, 3, 2, 4, 3)):
                if thin and r.random() < 0.55: continue
                S.add('harp', t + q * 0.5, note('harp', up[j] + (12 if full and q in (1, 4) else 0), 2.4, a=0.002, r=0.9), (0, -7, -4, -6, -3, -6)[q] - (4 if thin else 0), -0.4 + 0.12 * j, 0.016)
            if full: hits(S, 'drum', t, FRAMES, [(0, 0), (1, -8), (2, -5)] + ([(2.5, -9)] if i % 2 else []), 0.1)
            elif b0 == 0 and i >= 8: hits(S, 'drum', t, FRAMEM, [(0, -5), (2, -9)], 0.1)
            if i % 4 == 3: S.add('knock', t + 2, rec('claves2_hit_v2_rr1_mid') if 'claves2_hit_v2_rr1_mid' in files('vsco') else S_('vcsl/claves2_hit_v2_rr1_mid'), -2, 0.5); S.add('knock', t + 2.5, S_('vcsl/claves2_hit_v2_rr1_mid') if 'claves2_hit_v2_rr1_mid' in files('vcsl') else rec('claves2_hit_v2_rr1_mid'), -8, 0.5)
    sing(S, 'flute', 'recorder', 0, ORCH_A, 0, -0.25, a=0.09, r=0.3, legato=1.02, phrase=12); sing(S, 'cello', 'cello', 48, ORCH_A, 0, 0.2, shift=-12, a=0.14, r=0.45, phrase=12); sing(S, 'saw', 'psaltery', 72, ' | '.join(ORCH_B.split(' | ')[8:]), -1, -0.3, a=0.25, r=0.8, legato=1.25)
    sing(S, 'flute', 'recorder', 96, ORCH_A, 1, -0.25, a=0.07, r=0.3, legato=1.02, phrase=12); sing(S, 'cello', 'cello', 96, ORCH_A, -3, 0.2, shift=-12, a=0.1, r=0.4, phrase=12); sing(S, 'saw', 'psaltery', 96, ORCH_B, 0, 0.35, a=0.25, r=0.8, legato=1.25)
    pads(S, 'voices', None, 48, H, 48, 62, 2, vox='uo', over=0.6, db=-2); pads(S, 'voices', None, 96, H, 52, 67, 3, vox='o', over=0.6); pads(S, 'veil', 'violatrem', 96, H, 57, 74, 3, a=0.8, r=1.0, over=0.5, swell=2)
    for b, n in ((45, 'E5'), (69, 'Bb5'), (93, 'A5'), (141, 'E5')): S.add('bell', b, note('handchime', m(n), 6, a=0.001, r=2.5), 0, r.uniform(-0.5, 0.5))
    for b in (22, 64, 86, 118): S.add('creak', b, wow(pan(S_('kr/creak2', rate=0.45, dur=2.4), r.uniform(-0.8, 0.8)), r, 0.003), 0)
    y = S.mix({'floor': (-6, 0.3, 0, 900), 'pluck': (-5, 0.35, 0, 6000), 'harp': (-4, 0.45, 90, 0), 'drum': (-9, 0.4, 50, 5000), 'knock': (-17, 0.5, 200, 0), 'flute': (2, 0.6, 180, 7500), 'cello': (1, 0.5, 80, 7000), 'saw': (-3, 0.9, 250, 7500), 'voices': (-7, 1.0, 110, 4200), 'veil': (-13, 0.8, 180, 6000), 'bell': (-10, 0.9, 200, 0), 'creak': (-19, 0.8, 100, 4000)}, 'hall', -19.6, 2); out('music_orchard', S, y)
ORCH_A = 'A4/2 G4 | E4/2 C4 | D4/2 B3 | A3/3 | C4 A3 F4 | E4/3 | F4/2 D4 | E4/3 | F4 A4 F4 | E4/2 C4 | A4 G4 F4 | G4/2 E4 | F4 D4 Bb3 | D4 F4 A4 | G4 E4 B3 | A3/3'
ORCH_B = 'E5/3 | C5/2 A4 | B4/3 | C5/3 | F5/2 E5 | B4/3 | D5/2 Bb4 | A4/3 | F5/3 | E5/2 C5 | A4/3 | B4/2 G4 | F5/2 D5 | A4/3 | B4/2 E5 | A4/3'
def orchardwarden():
    """The orchard's Wardens: the same round at twice the pace, danced by something that does not tire. A minor, three to the bar at 176. Stamping drums, fiddles sawing across the beat, the tune in the horns, a shear that closes on the last beat of every fourth bar."""
    S = Score(176, 240, 37); r = S.r; row = lambda t: ' '.join(f'{c}/3' for c in t.split()) + ' '
    P = 'Am Am G Am F Em Bb Am Dm Am F Em Bb Dm Em Am'; I = row('Am Am Bb Bb Am Am E E'); A = row(P); Q = row('Am Am Bb Bb Am Am Bb E'); B = row('F G Am Am Dm F E E'); H = I + A + B + Q + A + B + A
    for i in range(80):
        t = i * 3; sec = 'I' if i < 8 else 'A' if i < 24 else 'B' if i < 32 else 'Q' if i < 40 else 'A2' if i < 56 else 'B2' if i < 64 else 'A3'; c = tones(at_beat(H, t + 0.1)); lo = bassn(c[0], 29); th = (c[1] - c[0]) % 12; quiet = sec == 'Q'; full = sec in ('A2', 'B2', 'A3'); up = [k for k in range(57, 88) if k % 12 in c]
        for q, st in enumerate((0, 12, 0, 12, 0, 7) if i % 2 == 0 else (0, 0, 12, 0, 12, th)):
            v = (0, -5, -3, -4, -2, -5)[q] - (5 if quiet or i < 2 else 0); S.add('drive', t + q / 2, note('spic', lo + st, 0.33, a=0.002, r=0.08), v, -0.15, 0.006); S.add('celli', t + q / 2, note('spiccato', lo + 12 + st, 0.3, a=0.002, r=0.1), v, 0.3, 0.007)
        if not quiet and i >= 4:
            for q, j in enumerate((0, 2, 1, 3, 2, 4) if i % 2 else (4, 2, 3, 1, 2, 0)): S.add('fiddle', t + q / 2, note('spiccatosoft', up[j], 0.24, a=0.002, r=0.08), (0, -5, -3, -4, -1, -5)[q] + (1 if full else -2), 0.45, 0.008); full and S.add('harp', t + q / 2, note('pizz', up[j], 0.5, a=0.002, r=0.2), (0, -5, -3, -5, -2, -5)[q], -0.45, 0.008)
        else:
            for q in (0, 1, 2) if quiet else (): S.add('harp', t + q, note('harp', up[(i + q * 2) % 5], 1.6, a=0.002, r=0.6), -1 - 2 * q, -0.3 + 0.3 * q, 0.01)
        hits(S, 'giant', t, GIANT, [(0, 0), (2, -4)] + ([(1, -6), (2.5, -5)] if i % 4 == 3 else []) if not quiet else [(0, -3)] + ([(1.5, -7), (2, -5), (2.5, -3)] if i % 4 == 3 else []), 0)
        if i >= 8: hits(S, 'snare', t, GSTICK if quiet else ['snare2_f_1', 'snare2_f_2', 'snare2_f_3'], [(1, -5), (2, -7)] if quiet else [(1, -1), (2, -4)] + ([(2.5, -6), (2.75, -4)] if i % 4 == 3 else []), 0.15)
        if i % 4 == 3: S.add('shear', t + 2, S_('vcsl/claves2_hit_v2_rr1_mid') if 'claves2_hit_v2_rr1_mid' in files('vcsl') else rec('claves2_hit_v2_rr1_mid'), 0, -0.5)
        if i >= 4: [timp(S, 'timp', t + b, bassn(c[0], 38), v) for b, v in (((0, 0), (2, -5)) if i % 2 == 0 else ((0, -2),))]
        if i in (7, 23, 39, 55, 63, 79): S.add('crash', t - 1, rec('susp_hit_woodmall_roll_cresc'), -4, 0.3)
        if i in (8, 24, 40, 56, 64): bang(S, 'crash', t, 0)
    for b0, h in ((24, A), (72, B), (120, A), (168, B), (192, A)): roots(S, 'floor', 'tuba', b0, h, 33, a=0.03, r=0.2, over=0)
    for i, c in enumerate('Am Am Bb Bb Am Am E E'.split()):  # stabs, one beat late, like a partner who missed the step
        if i % 2: [S.add('brass', i * 3 + b, note('trombone', n, 0.4, a=0.008, r=0.15), -2 * (b > 1), 0.2 + 0.1 * j) for b in (1, 2) for j, n in enumerate(lead([c], 43, 60, 3)[0])]
    for b0, d in ((24, 0), (120, 0), (192, 1)): sing(S, 'horn', 'horn', b0, ORCH_A, d, -0.3, a=0.02, r=0.16, legato=1.0, swell=1.5, phrase=12); sing(S, 'horn', 'trombone', b0, ORCH_A, d - 5, 0.1, shift=-12 if b0 == 24 else 0, a=0.02, r=0.16, legato=0.95, swell=1.5, phrase=12)
    for b0 in (120, 192): sing(S, 'high', 'violins', b0, ORCH_B, 0, 0.35, shift=12 if b0 == 192 else 0, a=0.03, r=0.2, phrase=12)
    BT = 'C5/3 | D5/2 B4 | E5/3 | C5/2 A4 | F5/3 | D5/2 A4 | B4/3 | G#4/2 B4'
    for b0 in (72, 168): sing(S, 'high', 'violins', b0, BT, 0, 0.35, a=0.03, r=0.22, phrase=12); sing(S, 'horn', 'horn', b0, BT, -2, -0.3, shift=-12, a=0.03, r=0.2, phrase=12); pads(S, 'brass', 'trombone', b0, B, 46, 62, 3, a=0.03, r=0.2, over=0)
    sing(S, 'saw', 'psaltery', 96, 'E5/6 | F5/3 D5/3 | C5/6 | Bb4/3 E5/3', 0, -0.3, a=0.2, r=0.7, legato=1.2); pads(S, 'choir', None, 96, Q, 48, 64, 2, vox='uo', over=0.4, db=-4, swell=4)
    pads(S, 'choir', None, 168, B, 50, 72, 4, vox='a', over=0.3); pads(S, 'choir', None, 192, A, 50, 74, 4, vox='a', over=0.3, db=1); pads(S, 'veil', 'violintrem', 96, Q, 66, 82, 3, a=0.4, r=0.4, swell=5); pads(S, 'veil', 'violintrem', 192, A, 69, 86, 3, a=0.08, r=0.25)
    out('music_warden_orchard', S, S.mix({'drive': (-3, 0.2, 0, 5000), 'celli': (-6, 0.3, 80, 7000), 'fiddle': (-7, 0.4, 200, 8000), 'harp': (-7, 0.45, 100, 0), 'giant': (-1, 0.35, 0, 7000), 'snare': (-11, 0.4, 120, 9000), 'shear': (-12, 0.5, 200, 0), 'timp': (-6, 0.35, 0, 5000), 'crash': (-13, 0.4, 80, 10000), 'floor': (-6, 0.35, 0, 2500), 'brass': (-5, 0.45, 0, 5500), 'horn': (0, 0.55, 80, 6500), 'high': (-3, 0.55, 200, 9000), 'saw': (-3, 0.8, 250, 7500), 'choir': (-2, 0.75, 100, 7000), 'veil': (-14, 0.7, 250, 8000)}, 'hall', -18.4, 5))
HOUSE_A = 'A4/2 G4 | F4/2 D4 | E4/2 G4 | A4/3 | Bb4/2 A4 | A4/2 F4 | G4 F4 Eb4 | E4/3'  # Vael's falling tune as a parlour waltz
HOUSE_B = 'D5/2 E5 | F5/2 A5 | G5/2 E5 | D5/3 | C#5/2 D5 | F5/2 A5 | Bb5 A5 G5 | A5/3'  # the same tune climbing, as it was meant upstairs
def house():
    """The House Above: Vael's tune is not Vael's. A parlour waltz in D minor on glockenspiel and harp, in a room nobody has left; a clock that ticks four against its three;
    somebody walks across the floor in between. The middle is only the walking. At the end the tune climbs instead of falling."""
    S = Score(76, 144, 41); r = S.r; P = 'Dm Dm A5 Dm Bb F Eb A5'.split(); R = 'Dm Dm C Bb A Dm Gm A'.split(); L = 'Dm Dm Eb Eb Dm Dbm Bbm A5'.split(); prog = P + P + L + L + R + R
    def ahead(part, beat, x, db, p): S.add(part, beat - len(x) / SR / S.b, rev(x), db, p)
    for i, c in enumerate(prog):
        t = i * 3; sec = i // 8; pc = tones(c); lo = bassn(pc[0], 31); up = [k for k in range(56, 86) if k % 12 in pc]; mid = sec in (2, 3); late = sec == 5
        if sec or i > 3: S.add('floor', t, held('basssoft', lo, 3.3 * S.b, a=0.3, r=0.9), 0 if not mid else -2, 0)
        S.add('low', t, note('harp', lo + 12, 3, a=0.002, r=1.2), 0 if not mid else -3, -0.35)
        if not mid:
            for q, j in ((1, 1), (2, 2)): S.add('pluck', t + q, note('pizz', up[j] - 12 if up[j] > 66 else up[j], 0.7, a=0.002, r=0.3), -2 - q, 0.3)
            for q in range(6):
                if q == 0 or r.random() < (0.45 if sec < 1 else 0.2): continue
                S.add('harp', t + q * 0.5, note('harp', up[(q * 2 + i) % 5], 2.2, a=0.002, r=1.0), -4 - (q % 2) * 2, -0.4 + 0.15 * q, 0.02)
        for q in range(4): S.add('clock', t + q * 0.75, vari(S_('vcsl/claves2_hit_v2_rr1_mid') if 'claves2_hit_v2_rr1_mid' in files('vcsl') else rec('claves2_hit_v2_rr1_mid'), 0.72 if q % 2 else 0.8), (0, -4, -2, -5)[q] - (0 if not mid else -2), 0.6, 0.004)
        if mid or i % 8 == 7:  # the steps
            for b, v in ((0.2, 0), (1.55, -2)) if i % 8 != 7 else ((0.2, 0), (0.9, 0), (1.6, 0)): S.add('steps', t + b, vari(rec(DEEP[int(r.integers(2))]), 0.72 * r.uniform(0.98, 1.02)), v, -0.5 + 0.125 * (i % 8), 0.01); S.add('boards', t + b + 0.12, wow(pan(S_('kr/creak2', rate=r.uniform(0.5, 0.62), dur=0.8, fade=0.4), -0.5 + 0.125 * (i % 8)), r, 0.002), v - 3)
    for b0, tx, d in ((0, HOUSE_A, 0), (24, HOUSE_A, 0), (96, HOUSE_B, 0), (120, HOUSE_B, 1)): sing(S, 'box', 'glock', b0, tx, d, -0.15, shift=12 if tx is HOUSE_A else 0, fn=note, a=0.001, r=1.2, legato=2.4, phrase=12)
    sing(S, 'cello', 'cello', 24, HOUSE_A, 0, 0.25, shift=-12, a=0.14, r=0.5, phrase=12); sing(S, 'cello', 'cello', 120, HOUSE_B, 0, 0.25, shift=-12, a=0.12, r=0.45, phrase=12)
    sing(S, 'saw', 'psaltery', 48, 'A5/6 | Bb5/6 | A5/3 Ab5/3 | F5/3 E5/3', -1, -0.3, a=0.6, r=1.2, legato=1.2, phrase=24); sing(S, 'saw', 'psaltery', 96, HOUSE_B, 0, 0.35, a=0.25, r=0.8, legato=1.25, phrase=12)
    row = lambda q: ' '.join(f'{c}/3' for c in q)
    pads(S, 'voices', None, 48, row(L + L), 50, 66, 3, vox='uo', over=1.0, swell=3); pads(S, 'voices', None, 96, row(R + R), 53, 69, 3, vox='o', over=0.8); S.parts['voices'] = wow(S.parts['voices'], r, 0.003)
    pads(S, 'veil', 'violintrem', 72, row(L + R + R), 64, 80, 3, a=0.8, r=1.0, over=0.6, swell=3)
    for b, n in ((21, 'A5'), (45, 'E5'), (71, 'Bb5'), (95, 'A5'), (141, 'E5')): ahead('bell', b, note('chimes', m(n), 3.5, a=0.001, r=1.5), 0, r.uniform(-0.5, 0.5)); S.add('bell', b, note('handchime', m(n), 5, a=0.001, r=2.5), -2, r.uniform(-0.5, 0.5))
    y = S.mix({'floor': (-7, 0.3, 0, 900), 'low': (-6, 0.4, 0, 5000), 'pluck': (-10, 0.4, 120, 6000), 'harp': (-7, 0.5, 90, 0), 'clock': (-21, 0.5, 300, 7000), 'steps': (-5, 0.7, 0, 1400), 'boards': (-17, 0.8, 120, 3500), 'box': (-1, 0.8, 200, 0), 'cello': (0, 0.5, 80, 7000), 'saw': (-4, 1.0, 250, 7000), 'voices': (-4, 1.0, 110, 4500), 'veil': (-11, 0.9, 180, 6000), 'bell': (-10, 1.0, 200, 0)}, 'below', -19.6, 2); out('music_above', S, y)
def underfloor():
    """The Underfloor: the ceiling of Vael and the floor of the House. A quiet organ holds two notes that never quite agree, a psaltery turns the first four notes of Vael's tune over and over, a low choir breathes. Every thirty beats somebody knocks three times."""
    S = Score(52, 88, 42); r = S.r; H = 'Dm/8 Dm/8 Eb/8 Dm/8 Bbm/8 Dbm/8 A5/8 Dm/8 Gm/8 Eb/8 A5/8'
    def ahead(part, beat, x, db, p): S.add(part, beat - len(x) / SR / S.b, rev(x), db, p)
    for i, (t, c, d) in enumerate(chords(H)):
        pc = tones(c); lo = bassn(pc[0], 26); S.add('floor', t, held('arcosoft', lo, d * S.b + 1.2, a=1.6, r=2.4), 0, 0); S.add('organ', t, held('flue', bassn(pc[0], 50), d * S.b + 1, a=1.0, r=1.6), 0, -0.4); S.add('organ', t + 1, held('flue', bassn(pc[-1], 57), d * S.b, a=1.2, r=1.6, cents=9), -2, 0.4)
        S.add('harp', t + 4, note('harp', bassn(pc[1 % len(pc)], 62), 4, a=0.002, r=2), -2, r.uniform(-0.6, 0.6)); S.add('harp', t + 5.5, note('harp', bassn(pc[-1], 69), 4, a=0.002, r=2), -6, r.uniform(-0.6, 0.6))
    for b, tx in ((2, 'A5/3 G5 | F5/2 D5/4'), (18, 'A5/3 G5 | F5/2 Eb5/4'), (34, 'F5/3 Eb5 | Db5/2 Bb4/4'), (50, 'A5/3 G5 | E5/2 A4/4'), (66, 'Bb5/3 A5 | G5/2 Eb5/4'), (80, 'E5/3 D5/4')): sing(S, 'saw', 'psaltery', b, tx, 0, r.uniform(-0.4, 0.4), a=0.5, r=1.4, legato=1.35, phrase=8)
    for b, tx in ((26, 'A3/4 G3/2 F3/2 | D3/6'), (58, 'D4/4 C#4/2 D4/2 | E4/6')): sing(S, 'cello', 'cello', b, tx, 0, 0.25, a=0.3, r=0.9, legato=1.2, phrase=12)
    pads(S, 'voices', None, 0, H, 48, 65, 3, vox='uo', over=1.4); S.parts['voices'] = wow(S.parts['voices'], r, 0.004)
    for b in (15, 45, 75):
        for k in range(3): S.add('knock', b + k * 0.8, vari(rec(DEEPS[k % 2]), 1.25), 0, 0.2, 0.004); S.add('knock', b + k * 0.8, lp(S_('wm/wood_hit_08', rate=0.6, dur=0.5, fade=0.3), 1600), -2, 0.2, 0.004)
    for b, n in ((9, 'A5'), (31, 'Eb6'), (41, 'F5'), (63, 'E6'), (85, 'D6')): ahead('bell', b, note('chimes', m(n) - 12, 4, a=0.001, r=1.5), 0, r.uniform(-0.6, 0.6)); S.add('glass', b, note('glock', m(n), 3, a=0.001, r=2), -4, r.uniform(-0.6, 0.6))
    y = S.mix({'floor': (-5, 0.3, 0, 900), 'organ': (-5, 0.9, 120, 3500), 'harp': (-5, 0.8, 90, 0), 'saw': (-3, 1.1, 250, 7000), 'cello': (-2, 0.7, 80, 6000), 'voices': (-3, 1.0, 100, 4200), 'knock': (-9, 1.0, 0, 2200), 'bell': (-11, 1.1, 150, 7000), 'glass': (-10, 1.2, 250, 0)}, 'below', -20.2, 2); out('music_underfloor', S, y)
def housewarden():
    """The Wardens of the House: D minor, four to the bar at 138. Every fourth bar opens with three knocks and everything holds its breath for them. The parlour waltz squeezed into four, brass that climbs, a choir a storey up."""
    S = Score(138, 192, 43); r = S.r; row = lambda t: ' '.join(f'{c}/4' for c in t.split()) + ' '
    I = row('Dm Dm Eb Eb'); A = row('Dm Bb Gm A Dm F Eb A'); B = row('F C Gm Dm Bb F Eb A'); Q = row('Dm Dbm Dm Dbm Bbm Bbm Eb A'); H = I + A + B + Q + A + B + row('Dm Eb Dm A')
    for i in range(48):
        t = i * 4; sec = 'I' if i < 4 else 'A' if i < 12 else 'B' if i < 20 else 'Q' if i < 28 else 'A2' if i < 36 else 'B2' if i < 44 else 'E'; c = tones(at_beat(H, t + 0.1)); lo = bassn(c[0], 29); th = (c[1] - c[0]) % 12; quiet = sec == 'Q'; full = sec in ('A2', 'B2', 'E'); up = [k for k in range(60, 88) if k % 12 in c]; knock = i % 4 == 0
        for q, st in enumerate((0, 0, 12, 0, th, 0, 7, 12) if i % 2 == 0 else (0, 12, 0, 0, 7, 0, 12, th)):
            if knock and q < 5: continue
            v = (0, -5, -3, -5, -1, -5, -3, -4)[q] - (5 if quiet else 0); S.add('drive', t + q / 2, note('spic', lo + st, 0.33, a=0.002, r=0.08), v, -0.15, 0.006); S.add('celli', t + q / 2, note('spiccato', lo + 12 + st, 0.3, a=0.002, r=0.1), v, 0.3, 0.007)
        if knock:
            for k in range(3): hits(S, 'giant', t + k * 0.75, GIANT, [(0, 2)], 0, 0.9); timp(S, 'timp', t + k * 0.75, bassn(c[0], 36), 1); S.add('knock', t + k * 0.75, S_('m1/slam_06', rate=0.8, dur=0.6, fade=0.3), 0, 0.1, 0.003)
        else:
            hits(S, 'giant', t, GIANT, [(0, 0), (2.5, -4)] + ([(1.5, -6), (3.5, -3)] if i % 2 else []) if not quiet else [(0, -4), (2, -8)], 0); timp(S, 'timp', t, bassn(c[0], 38), -1); i % 2 and timp(S, 'timp', t + 3, bassn(c[0], 38), -4)
            if i >= 4: hits(S, 'snare', t, GSTICK if quiet else ['snare2_f_1', 'snare2_f_2', 'snare2_f_3'], [(1, -3), (3, -2)] + ([(3.5, -6), (3.75, -4)] if i % 4 == 3 else []) if not quiet else [(1, -5), (3, -5)], 0.15)
        if not quiet and i >= 4:
            for q in range(8):
                if not (knock and q < 4): S.add('fiddle', t + q / 2, note('spiccatosoft', up[(0, 2, 1, 3, 2, 4, 3, 1)[(q + i) % 8]], 0.24, a=0.002, r=0.08), (0, -5, -3, -5, -1, -5, -3, -4)[q] + (1 if full else -2), 0.45, 0.008)
        elif quiet:
            for q in range(4): S.add('box', t + q, note('glock', up[(i * 2 + q) % 5] + 12, 1.6, a=0.001, r=0.8), -2 - q % 2, -0.2 + 0.15 * q, 0.01)
        if i in (3, 11, 27, 35, 43): S.add('crash', t + 2, rec('susp_hit_woodmall_roll_cresc'), -4, 0.3)
        if i in (4, 12, 28, 36, 44): bang(S, 'crash', t, 0)
    for b0, h in ((16, A), (48, B), (112, A), (144, B)): roots(S, 'floor', 'tuba', b0, h, 33, a=0.03, r=0.2, over=0)
    TA = 'D4/3 E4 | F4/3 G4 | A4/2 Bb4/2 | A4/4 | D5/3 C5 | A4/2 C5/2 | Bb4/2 G4/2 | A4/2 C#5/2'; TB = 'F5/3 E5 | E5/2 C5/2 | D5/3 Bb4 | A4/4 | D5/2 F5/2 | A5/3 F5 | G5/2 Eb5/2 | E5/2 C#5/2'
    for b0, d in ((16, 0), (112, 1)): sing(S, 'horn', 'horn', b0, TA, d, -0.3, a=0.02, r=0.16, legato=1.0, swell=1.5, phrase=16); sing(S, 'horn', 'trombone', b0, TA, d - 4, 0.1, a=0.02, r=0.16, legato=0.95, swell=1.5, phrase=16)
    for b0, d in ((48, 0), (144, 1)): sing(S, 'high', 'violins', b0, TB, d, 0.35, a=0.03, r=0.2, phrase=16); sing(S, 'horn', 'horn', b0, TB, d - 2, -0.3, shift=-12, a=0.03, r=0.2, phrase=16); pads(S, 'brass', 'trombone', b0, B, 46, 62, 3, a=0.03, r=0.2, over=0)
    sing(S, 'high', 'violins', 112, 'A5/4 | D6/4 | Bb5/4 | A5/4 | F5/4 | A5/4 | G5/4 | E5/4', -2, 0.35, a=0.05, r=0.25, phrase=16)
    sing(S, 'saw', 'psaltery', 80, 'A5/4 | Ab5/4 | A5/4 | Ab5/4 | F5/4 | Db5/4 | Eb5/4 | E5/4', 0, -0.3, a=0.25, r=0.8, legato=1.2); pads(S, 'choir', None, 80, Q, 48, 64, 2, vox='uo', over=0.4, db=-3, swell=4)
    pads(S, 'choir', None, 48, B, 52, 70, 3, vox='o', over=0.3, db=-3); pads(S, 'choir', None, 112, A, 50, 72, 4, vox='a', over=0.3); pads(S, 'choir', None, 144, B, 52, 76, 4, vox='a', over=0.3, db=1); pads(S, 'choir', None, 176, row('Dm Eb Dm A'), 50, 74, 4, vox='a', over=0.3, db=1); pads(S, 'organ', 'reed', 144, B, 47, 66, 3, a=0.03, r=0.2, over=0.05); pads(S, 'veil', 'violintrem', 80, Q, 66, 82, 3, a=0.4, r=0.4, swell=5); pads(S, 'veil', 'violintrem', 176, row('Dm Eb Dm A'), 69, 86, 3, a=0.05, r=0.3)
    y = S.mix({'drive': (-3, 0.2, 0, 5000), 'celli': (-6, 0.3, 80, 7000), 'fiddle': (-8, 0.4, 200, 8000), 'giant': (-1, 0.35, 0, 7000), 'timp': (-5, 0.35, 0, 5000), 'knock': (-7, 0.8, 0, 5000), 'snare': (-11, 0.4, 120, 9000), 'box': (-9, 0.7, 250, 0), 'crash': (-13, 0.4, 80, 10000), 'floor': (-7, 0.25, 0, 1800), 'horn': (1, 0.45, 90, 7000), 'high': (-2, 0.5, 200, 9000), 'brass': (-7, 0.4, 100, 6000), 'saw': (-5, 0.8, 250, 7500), 'choir': (-4, 0.8, 110, 6000), 'organ': (-9, 0.6, 80, 5000), 'veil': (-12, 0.7, 200, 7000)}, 'below', -16.5, 2); out('music_warden_above', S, y)
ALL = {'house': house, 'underfloor': underfloor, 'housewarden': housewarden, 'orchard': orchard, 'orchardwarden': orchardwarden, 'town': town, 'choir': choirs, 'undercroft': undercroft, 'vigil': vigil, 'nave': nave, 'moor': moor, 'ash': ash, 'salt': salt, 'warden': warden_, 'navewarden': navewarden, 'hollow': hollow, 'hollowwarden': hollowwarden}
if __name__ == '__main__':
    for k in sys.argv[1:] or ALL: ALL[k]()
