# The sound workshop (round 205): everything the recipes in tools/sound/ are
# made with. Sounds are numpy arrays at 48 kHz, (n,) mono or (n, 2) stereo.
#   S(key)            a recording from the CC0 libraries (docs/CREDITS.md)
#   thump, noise, modal, whoosh, grains, choir   sounds made from nothing
#   at, mix, env, vari, drive, room ...          putting them together
# Run through tools/sound/build.py.
import math, os, subprocess, zlib
import numpy as np
import soundfile as sf
from scipy.ndimage import map_coordinates
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfilt, sosfiltfilt

SR = 48000
PI2 = 2 * np.pi

# ---------------------------------------------------------------- library ---
LAV = 'cc0-public-domain-sounds'
DIRS = {
    'm1': f'{LAV}/100-CC0-SFX', 'wm': f'{LAV}/100-CC0-wood-metal-SFX', 'm2': f'{LAV}/100-cc0-sfx-2', 'mud': f'{LAV}/25-CC0-mud-sfx',
    'bang': f'{LAV}/25-CC0-bang-sfx', 'loop': f'{LAV}/30-cc0-sfx-loops', 'weird': f'{LAV}/30-cc0-weird-sfx', 'water': f'{LAV}/40-cc0-water-splash-slime-sfx',
    'bfh': f'{LAV}/75-cc0-breaking-falling-hit-sfx', 'rpg': f'{LAV}/80-CC0-RPG-SFX', 'c1': f'{LAV}/80-CC0-creature-SFX', 'c2': f'{LAV}/80-CC0-creature-sfx-2',
    'ken': f'{LAV}/kenney_impactsounds', 'kr': f'{LAV}/kenney_rpgaudio', 'ki': f'{LAV}/kenney_interfacesounds',
    'knife': f'{LAV}/Micro Pack - Kitchen Knives', 'book': f'{LAV}/bb - Books, Paper, Writing (Jan 2021)', 'fan': f'{LAV}/bb - Fans and Drones (Jul 2021)',
    'saw': f'{LAV}/bb - Japanese Pull Saw (Oct 2021)', 'mech': f'{LAV}/bb - Smol Mechanisms (May 2021)', 'tool': f'{LAV}/bb - Toolbox Rummaging (Sept 2021)',
    'air': f'{LAV}/Micro Pack - Organic Wooshes', 'shop': f'{LAV}/BB_Retail Therapy Sample Pack', 'ncello': f'{LAV}/bb - Novice Cello (Nov 2021)',
    'casino': f'{LAV}/kenney_casinoaudio', 'pill': f'{LAV}/bb - Pill Bottles (Jun 2021)',  # round 252: dice, a rattle
    'lav': LAV, 'vcsl': 'vcsl', 'vsco': 'vsco-2-ce', 'ork': 'karoryfer.272-merry-orks', 'sax': 'karoryfer.weresax', 'arco': 'karoryfer.meatbass',
}
LIB = os.environ.get('SOUND_LIB', '')
_index, _cache = {}, {}

def _short(f):
    f = os.path.splitext(os.path.basename(f))[0].lower()
    for p in ('sfx100v2_', 'impact'):
        if f.startswith(p): f = f[len(p):]
    return f

def files(alias):
    """Every recording under one library folder, by short lower-case name."""
    if alias not in _index:
        d = {}; root = os.path.join(LIB, DIRS[alias])
        for base, dirs, fs in os.walk(root):
            dirs[:] = sorted(x for x in dirs if x != '.git')
            for f in sorted(fs):
                if f.lower().endswith(('.wav', '.ogg', '.flac', '.mp3')): d.setdefault(_short(f), os.path.join(base, f))
        if not d: raise SystemExit(f'no sounds under {root}: set SOUND_LIB (see tools/sound/README.md)')
        _index[alias] = d
    return _index[alias]

def like(alias, part):
    """Names in a library that contain `part`, sorted."""
    return sorted(k for k in files(alias) if part in k)

def load(key):
    if key not in _cache:
        a, n = key.split('/', 1); f = files(a).get(n.lower())
        if not f: raise KeyError(f'{key}; near: {[k for k in files(a) if n[:5].lower() in k][:12]}')
        x, sr = sf.read(f, always_2d=True)
        x = x[:, 0] if x.shape[1] == 1 else x.mean(1) if a not in ('vcsl', 'vsco') else x[:, :2].mean(1)
        if sr != SR: g = math.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
        _cache[key] = hp(x - x.mean(), 24)
    return _cache[key]

def takes(x, rel=0.03, gap=0.09):
    """(start, end) of each event in a recording with several."""
    w = 480; e = np.convolve(np.abs(x), np.ones(w) / w, 'same'); on = e > e.max() * rel
    idx = np.flatnonzero(on)
    if not len(idx): return [(0, len(x))]
    cut = np.flatnonzero(np.diff(idx) > gap * SR); st = np.r_[idx[0], idx[cut + 1]]; en = np.r_[idx[cut], idx[-1]]
    return [(max(0, a - 240), min(len(x), b + 2400)) for a, b in zip(st, en) if b - a > 0.012 * SR] or [(0, len(x))]

def S(key, take=None, rate=1.0, db=0.0, skip=0.0, dur=None, fade=0.02, lo=0, hi=0, pk=False, norm=True):
    """A recording: one take of it, trimmed, pitched, filtered; peaks at 0 dB (then `db`)."""
    x = load(key)
    if take is not None: tk = takes(x); a, b = tk[take % len(tk)]; x = x[a:b]
    else: x = trim(x, -46)
    if pk: e = np.convolve(np.abs(x), np.ones(96) / 96, 'same'); x = x[max(0, int(np.argmax(e)) - 260):]
    if skip: x = x[int(skip * SR):]
    if dur: x = x[: int(dur * rate * SR) + 8]
    if rate != 1: x = vari(x, rate)
    if lo: x = hp(x, lo)
    if hi: x = lp(x, hi)
    x = x.copy(); edge(x, 0.001, fade)
    if norm: x = x / (np.abs(x).max() + 1e-9)
    return x * dB(db)

# ----------------------------------------------------------------- basics ---
def dB(v): return 10 ** (v / 20)
def T(dur): return np.arange(int(dur * SR)) / SR
def edge(x, a=0.002, r=0.01):
    na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    s = (slice(None), None) if x.ndim == 2 else slice(None)
    if na: x[:na] *= np.linspace(0, 1, na)[s]
    if nr: x[-nr:] *= (np.linspace(1, 0, nr) ** 2)[s]
    return x
def _f(kind, x, f, o): return sosfilt(butter(o, np.clip(np.array(f) / (SR / 2), 1e-5, 0.999), kind, output='sos'), x, axis=0)
def hp(x, f, o=2): return _f('high', x, f, o)
def lp(x, f, o=2): return _f('low', x, f, o)
def bp(x, a, b, o=2): return _f('band', x, [a, b], o)
def bell(x, f, g, q=1.0):
    """One EQ band: g dB at f."""
    A = 10 ** (g / 40); w = PI2 * f / SR; al = math.sin(w) / (2 * q); c = -2 * math.cos(w)
    b = np.array([1 + al * A, c, 1 - al * A]); a = np.array([1 + al / A, c, 1 - al / A]); return lfilter(b / a[0], a / a[0], x, axis=0)
def shelf(x, f, g, high=True):
    y = hp(x, f, 1) if high else lp(x, f, 1); return x + y * (dB(g) - 1)
def trim(x, db=-55):
    m = np.abs(x) if x.ndim == 1 else np.abs(x).max(1); i = np.flatnonzero(m > m.max() * dB(db))
    return x[max(0, i[0] - 48): i[-1] + 1] if len(i) else x
def curve(n, *pts):
    """A line through (time 0-1, value) points, n samples long."""
    return np.interp(np.linspace(0, 1, n), [p[0] for p in pts], [p[1] for p in pts])
def env(n, a=0.001, d=0.2, hold=0.0):
    """Quick rise, then an exponential fall that reaches -60 dB after d seconds."""
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-5)) * np.exp(-np.maximum(0, t - a - hold) * 6.9 / d)
def vari(x, rate):
    """Tape speed: one number, or a curve over the result."""
    if np.isscalar(rate): pos = np.arange(0, len(x) - 1, rate)
    else:
        r = np.asarray(rate, float); n = int(len(x) / r.mean()); pos = np.cumsum(np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r)); pos = pos[pos < len(x) - 1]
    if (rate if np.isscalar(rate) else np.max(rate)) > 1.05: x = lp(x, min(23000, SR / 2 / (rate if np.isscalar(rate) else np.max(rate))), 4)
    if x.ndim == 2: return np.stack([map_coordinates(x[:, c], [pos], order=3, mode='nearest') for c in range(2)], 1)
    return map_coordinates(x, [pos], order=3, mode='nearest')
def semi(n): return 2 ** (n / 12)
def stretch(x, time=1.0, pitch=0.0, formant=True):
    """Longer or shorter without changing pitch, or the other way round (rubberband)."""
    ch = 1 if x.ndim == 1 else 2
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-af', f'rubberband=tempo={1 / time}:pitch={semi(pitch)}:formant={"preserved" if formant else "shifted"}:pitchq=quality', '-f', 'f64le', '-'], input=np.ascontiguousarray(x, np.float64).tobytes(), capture_output=True, check=True)
    y = np.frombuffer(r.stdout, np.float64).copy(); return y if ch == 1 else y.reshape(-1, 2)
def drive(x, g=2.0, bias=0.0):
    """Warm overdrive, worked out at 4x so it does not alias."""
    p = np.abs(x).max() + 1e-9; y = resample_poly(x / p, 4, 1, axis=0) * g + bias; y = np.tanh(y); y = resample_poly(y, 1, 4, axis=0); y = hp(y, 22)[: len(x)]; edge(y, 0.001, 0.02); return y / (np.abs(y).max() + 1e-9) * p
def punch(x, amount=0.6, ms=18):
    """Sharper attacks: lifts what is louder than the moments before it."""
    m = np.abs(x) if x.ndim == 1 else np.abs(x).max(1)
    f = lfilter([1 - np.exp(-1 / (SR * 0.0008))], [1, -np.exp(-1 / (SR * 0.0008))], m); s = lfilter([1 - np.exp(-1 / (SR * ms / 1000))], [1, -np.exp(-1 / (SR * ms / 1000))], m)
    g = np.clip((f + 1e-6) / (s + 1e-6), 0.5, 4) ** amount; return x * (g if x.ndim == 1 else g[:, None])
def gate(x, db=-40, rel=0.05):
    """Pull the noise between sounds down."""
    m = np.abs(x); e = lfilter([1 - np.exp(-1 / (SR * rel))], [1, -np.exp(-1 / (SR * rel))], m); e = np.maximum(e, np.roll(e, -240)); th = e.max() * dB(db); return x * np.clip(e / th, 0, 1) ** 1.5
def norm(x, db=0.0): return x / (np.abs(x).max() + 1e-9) * dB(db)
def stereo(x): return x if x.ndim == 2 else np.stack([x, x], 1)
def pan(x, p):
    """-1 left, 1 right."""
    a = (p + 1) * np.pi / 4; return np.stack([x * math.cos(a), x * math.sin(a)], 1) * 1.2
def wide(x, ms=11.0, k=0.35, r=None):
    """A mono sound given some width."""
    d = int(ms * SR / 1000); y = lp(hp(np.r_[np.zeros(d), x], 300), 7000); a = np.r_[x, np.zeros(d)]; return np.stack([a + y * k, a - y * k], 1)
def at(*layers):
    """Lay sounds over each other: (seconds, sound[, dB]) or just a sound at 0."""
    L = [(l if isinstance(l, tuple) else (0.0, l)) for l in layers]; L = [(l[0], l[1] * dB(l[2]) if len(l) > 2 else l[1]) for l in L]
    st = any(l[1].ndim == 2 for l in L); n = max(int(max(0, l[0]) * SR) + len(l[1]) for l in L); y = np.zeros((n, 2) if st else n)
    for t, x in L:
        o = int(max(0, t) * SR); y[o:o + len(x)] += stereo(x) if st else x
    return y
def pad(x, a=0.0, b=0.0):
    z = lambda s: np.zeros((int(s * SR),) + x.shape[1:]); return np.concatenate([z(a), x, z(b)])
def rev(x): return x[::-1].copy()

# ------------------------------------------------------- made from nothing ---
def noise(r, dur, tilt=0.0):
    """White noise; tilt in dB per octave (-3 pink, -6 brown)."""
    n = int(dur * SR); X = np.fft.rfft(r.standard_normal(n)); f = np.maximum(20, np.fft.rfftfreq(n, 1 / SR)); y = np.fft.irfft(X * (f / 1000) ** (tilt / 6.02), n); return y / (np.abs(y).max() + 1e-9)
def thump(f0, f1, drop=0.03, d=0.3, dur=None, g=1.8, click=0.0):
    """A body blow: a sine falling from f0 to f1, overdriven so a phone's small speaker still carries it."""
    t = T(dur or d * 1.1); ph = PI2 * np.cumsum(f1 + (f0 - f1) * np.exp(-t / drop)) / SR; y = np.sin(ph) * np.exp(-t * 6.9 / d) * np.minimum(1, t / 0.0012)
    y = np.tanh(y * g) / np.tanh(g)
    if click: y[:96] += click * np.exp(-np.arange(96) / 12) * np.sign(np.sin(np.arange(96) * 0.9))
    return y
def modal(parts, dur, r=None, wob=0.0, soft=0.0):
    """Something struck: (frequency, seconds to -60 dB, level) for each way it rings."""
    t = T(dur); y = np.zeros(len(t))
    for f, d, a in parts:
        if f > 21000: continue
        ph = 0 if r is None else r.uniform(0, 0.4); w = PI2 * f * t + ph
        if wob: w = w + wob * np.sin(PI2 * (r.uniform(2, 6) if r is not None else 4) * t)
        y += a * np.sin(w) * np.exp(-t * 6.9 / d)
    y *= np.minimum(1, t / max(0.0002, soft)); return y / (np.abs(y).max() + 1e-9)
RATIO = {  # how the partials of a thing lie, measured or worked out from plates, bars and bells
    'bell': [(0.5, 1.0, 0.6), (1, 0.8, 1), (1.19, 0.6, 0.75), (1.5, 0.45, 0.35), (2, 0.5, 0.8), (2.52, 0.28, 0.3), (2.67, 0.25, 0.28), (3.01, 0.22, 0.32), (4.17, 0.16, 0.22), (5.43, 0.1, 0.14), (6.8, 0.07, 0.08)],
    'iron': [(1, 1, 1), (2.76, 0.6, 0.7), (4.1, 0.5, 0.35), (5.4, 0.42, 0.5), (7.2, 0.3, 0.25), (8.93, 0.26, 0.3), (11.7, 0.18, 0.2), (13.34, 0.15, 0.16), (17.1, 0.1, 0.1)],
    'plate': [(1, 1, 0.7), (1.58, 0.9, 0.9), (2.24, 0.8, 0.6), (2.92, 0.7, 1), (3.46, 0.6, 0.5), (4.32, 0.5, 0.7), (5.18, 0.45, 0.4), (6.71, 0.3, 0.4), (8.4, 0.22, 0.3), (10.6, 0.16, 0.2)],
    'glass': [(1, 1, 1), (2.32, 0.7, 0.6), (4.25, 0.4, 0.45), (6.63, 0.25, 0.3), (9.38, 0.15, 0.2)],
    'wood': [(1, 1, 1), (2.45, 0.5, 0.5), (3.9, 0.35, 0.3), (6.1, 0.2, 0.18), (9.2, 0.12, 0.1)],
    'bone': [(1, 1, 1), (2.7, 0.7, 0.75), (5.2, 0.5, 0.4), (7.6, 0.3, 0.22), (10.1, 0.2, 0.12)],
    'stone': [(1, 1, 1), (1.7, 0.7, 0.8), (2.6, 0.5, 0.6), (3.4, 0.4, 0.5), (5.1, 0.25, 0.3)],
}
def struck(kind, f, d, r, det=0.02, dur=None, bright=1.0, soft=0.0):
    """A bell, bar, pane, plank or bone of pitch f that rings d seconds; every one a little different."""
    p = [(f * k * (1 + r.uniform(-det, det)), max(0.012, d * dk * r.uniform(0.8, 1.2)), a * r.uniform(0.7, 1.2) * bright ** i) for i, (k, dk, a) in enumerate(RATIO[kind])]
    if kind in ('bell', 'iron', 'plate'): p += [(q[0] * (1 + r.uniform(0.0008, 0.003)), q[1], q[2] * 0.6) for q in p[:5]]  # close pairs beat against each other
    return modal(p, dur or d * 1.05, r, soft=soft)
def swept(x, fc, bw):
    """A band that moves: fc and bw (octaves) are curves over the sound."""
    N, H = 1024, 256; w = np.hanning(N + 1)[:N]; n = len(x); x = np.r_[np.zeros(N), x, np.zeros(N)]; out = np.zeros(len(x)); f = np.maximum(10, np.fft.rfftfreq(N, 1 / SR)); lf = np.log2(f)
    fc = np.asarray(fc, float) * np.ones(n) if np.isscalar(fc) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(fc)), fc); bw = bw * np.ones(n) if np.isscalar(bw) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(bw)), bw)
    for i in range(0, len(x) - N, H):
        k = min(n - 1, max(0, i + N // 2 - N)); g = np.exp(-0.5 * ((lf - math.log2(max(20, fc[k]))) / bw[k]) ** 2); out[i:i + N] += np.fft.irfft(np.fft.rfft(x[i:i + N] * w) * g, N) * w
    return out[N:N + n] / 1.5
def whoosh(r, dur, f=(300, 1800, 500), bw=0.8, peak=0.45, sharp=2.2, flutter=0.0, tilt=-3):
    """Air cut by something fast: a noise band that rises and falls in pitch and level."""
    n = int(dur * SR); x = noise(r, dur, tilt); y = swept(x, np.exp(curve(200, (0, math.log(f[0])), (peak, math.log(f[1])), (1, math.log(f[2])))), bw)
    t = np.linspace(0, 1, n); a = np.where(t < peak, (t / peak) ** sharp, ((1 - t) / (1 - peak)) ** (sharp * 0.8))
    if flutter: a = a * (1 + flutter * np.sin(PI2 * 27 * t * dur + r.uniform(0, 6)))
    y = y * a; return y / (np.abs(y).max() + 1e-9)
def grains(r, src, n, dur, rate=(0.8, 1.3), level=(-18, 0), when=None, length=None, fade=0.02):
    """Many small pieces of sounds: rubble, embers, sinew. `when` maps 0-1 to a time 0-1 (default: thinning out)."""
    y = np.zeros(int((dur + 1.2) * SR)); when = when or (lambda u: u ** 1.8)
    for _ in range(n):
        g = src[r.integers(len(src))]; g = g(r) if callable(g) else g
        g = vari(g, r.uniform(*rate))
        if length: g = edge(g[: int(r.uniform(*length) * SR)].copy(), 0.001, fade)
        o = int(when(r.uniform()) * dur * SR); y[o:o + len(g)] += g[: len(y) - o] * dB(r.uniform(*level))
    return trim(y, -60)
def crackle(r, dur, rate=60, lo=1200, hi=9000, fade=True):
    """Fire: tiny snaps at uneven moments."""
    y = np.zeros(int(dur * SR) + 2400); k = r.poisson(rate * dur)
    for _ in range(k):
        u = r.uniform() ** (1.6 if fade else 1); o = int(u * dur * SR); m = int(r.uniform(0.0006, 0.006) * SR); g = r.standard_normal(m) * np.exp(-np.arange(m) / (m / 5)); y[o:o + m] += g * r.exponential(0.4)
    return norm(bp(y, lo, hi, 1))
VOWEL = {'a': [(730, 90, 1), (1090, 110, 0.5), (2440, 170, 0.16), (3400, 250, 0.08)], 'o': [(480, 70, 1), (840, 90, 0.4), (2410, 170, 0.06), (3300, 250, 0.03)], 'u': [(310, 60, 1), (700, 80, 0.2), (2240, 170, 0.03), (3200, 250, 0.015)], 'e': [(530, 70, 1), (1840, 110, 0.35), (2480, 170, 0.2), (3500, 250, 0.08)], 'i': [(290, 60, 1), (2250, 110, 0.22), (3010, 170, 0.14), (3700, 250, 0.06)]}
def choir(r, notes, dur, vowel='a', to=None, voices=4, breath=0.05, vib=0.012, scoop=0.0, size=1.0, det=0.006, buzz=1.25):
    """People singing: each a buzzing throat with its own drift, through the shape of a vowel (or from one to another)."""
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for f0 in notes:
        for v in range(voices):
            drift = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 9), r.normal(0, det, 9)); vr = r.uniform(4.6, 5.8); on = np.clip((t - r.uniform(0, 0.12)) / 0.5, 0, 1)
            f = f0 * (1 + r.normal(0, det) + drift + vib * on * np.sin(PI2 * vr * t + r.uniform(0, 6)) - scoop * np.exp(-t * 5)); ph = PI2 * np.cumsum(f) / SR
            y = np.zeros(n)
            for h in range(1, int(min(60, 9000 / f0)) + 1): y += np.sin(h * ph + r.uniform(0, 0.5)) / h ** buzz
            y = y + breath * r.standard_normal(n) * 3
            def shape(vw):
                z = np.zeros(n); k = size * r.uniform(0.95, 1.06)
                for fc, bw, g in VOWEL[vw]:
                    q = np.exp(-np.pi * bw * 1.4 / SR); w = PI2 * fc * k / SR; z += g * lfilter([(1 - q) * np.sqrt(1 - 2 * q * math.cos(2 * w) + q * q)], [1, -2 * q * math.cos(w), q * q], y)
                return z
            z = shape(vowel)
            if to: m = np.linspace(0, 1, n) ** 1.2; z = z * (1 - m) + shape(to) * m
            out += pan(z, r.uniform(-0.8, 0.8))
    return out / (np.abs(out).max() + 1e-9)
def rough(x, r, hz=32, k=0.6):
    """A torn throat: fast uneven shaking of the level."""
    n = len(x); f = hz * (1 + 0.35 * np.interp(np.arange(n), np.linspace(0, n, max(4, n // 2400)), r.standard_normal(max(4, n // 2400)))); m = 0.5 + 0.5 * np.sin(PI2 * np.cumsum(f) / SR); m = m ** 1.5
    a = 1 - k + k * m * 1.6; return x * (a if x.ndim == 1 else a[:, None])
def ringmod(x, hz): t = np.arange(len(x)) / SR; s = np.sin(PI2 * hz * t); return x * (s if x.ndim == 1 else s[:, None])
def beast(x, down=5, r=None, sub=0.5, shake=0.5, g=2.5, hz=30, air=0.0):
    """A big throat made of a small one: pitched down, an octave below laid under it, torn and overdriven."""
    y = vari(x, semi(-down)); s = vari(x, semi(-down - 12)); s = lp(s, 700); m = len(y)
    z = y + sub * (s[:m] if len(s) >= m else np.pad(s, (0, m - len(s))))
    if shake and r is not None: z = rough(z, r, hz, shake)
    z = drive(z, g)
    if air: z = z + hp(z, 2500) * air
    return norm(edge(z, 0.002, 0.03))

# ------------------------------------------------------------------- rooms ---
ROOM = {  # seconds to -60 dB at low, middle and high pitch, first echo (ms), how many early echoes
    'crypt': (2.4, 1.7, 0.7, 14, 9), 'nave': (3.6, 2.9, 1.2, 24, 12), 'hall': (3.0, 2.2, 0.9, 20, 10), 'below': (4.6, 3.2, 0.9, 30, 8), 'cell': (0.9, 0.6, 0.35, 5, 10), 'out': (0.8, 0.5, 0.3, 45, 4),
}
_ir = {}
def ir(kind):
    if kind not in _ir:
        lo, mid, hi, first, taps = ROOM[kind]; r = np.random.default_rng(zlib.crc32(kind.encode())); n = int(max(lo, mid) * 1.05 * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
        for a, b, d in ((60, 350, lo), (350, 2200, mid), (2200, 9000, hi)): y += bp(r.standard_normal((n, 2)), a, b, 1) * np.exp(-t * 6.9 / d)[:, None]
        y *= np.clip((t - first / 1000) / 0.03, 0, 1)[:, None]
        for i in range(taps): o = int((first + r.exponential(first * 1.3)) / 1000 * SR); g = 5 * np.exp(-i * 0.16); k = r.uniform(0.2, 0.8); w = int(0.0012 * SR); y[o:o + w] += (np.hanning(w) * g * r.choice([-1, 1]))[:, None] * np.array([k, 1 - k])
        _ir[kind] = y / np.sqrt((y ** 2).sum(0).mean())
    return _ir[kind]
def room(x, kind='hall', wet=0.25, dark=0, keep=1.0):
    """The sound in a stone room, tail and all (only for big moments; the game adds its own room to the rest)."""
    s = stereo(x); h = ir(kind); w = np.stack([fftconvolve(s[:, c], h[:, c]) for c in range(2)], 1)
    if dark: w = lp(w, dark)
    w *= np.sqrt((s ** 2).sum()) / (np.sqrt((w ** 2).sum()) + 1e-9); y = w * wet * 1.4; y[: len(s)] += s * keep; return y

# ---------------------------------------------------------- level and finish ---
def _k(x):  # K-weighting (how loud the ear hears it), 48 kHz
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0); return lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x, axis=0)
def loud(x, win=0.1):
    """The loudest tenth of a second as the ear hears it (dB)."""
    k = _k(x); p = k * k if k.ndim == 1 else (k * k).mean(1); w = int(win * SR); p = np.pad(p, (w, w)); c = np.cumsum(p); return 10 * np.log10(((c[w:] - c[:-w]) / w).max() + 1e-12)
def limit(x, ceil=-1.0, look=0.002, rel=0.06):
    """A limiter that sees peaks coming."""
    c = dB(ceil); m = np.abs(x) if x.ndim == 1 else np.abs(x).max(1); need = np.minimum(1, c / (m + 1e-9)); w = int(look * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(need, 2 * w + 1); a = np.exp(-1 / (rel * SR)); inv = 1 - g; y = lfilter([1], [1, -a], np.maximum(0, inv - a * np.r_[0, inv[:-1]])); g = 1 - np.maximum(inv, np.minimum(y, inv.max() if len(inv) else 0)); g = uniform_filter1d(np.minimum(g, 1 - inv), w)
    y = x * (g if x.ndim == 1 else g[:, None]); return np.clip(y, -c, c)
BLOW = [(40, -7), (63, -3), (100, 0), (200, 0), (400, -1.5), (800, -3), (1600, -4), (3200, -5), (6400, -9), (12000, -15), (20000, -24)]
def tone(x, k=0.6, most=11.0, target=BLOW):
    """Mastering: moves the balance of a blow k of the way to a well-recorded one (dB per octave band), at most `most` dB anywhere."""
    m = x if x.ndim == 1 else x.mean(1); n = 1 << (len(m) + SR // 10 - 1).bit_length(); P = np.abs(np.fft.rfft(m, n)) ** 2; f = np.fft.rfftfreq(n, 1 / SR); fc = np.geomspace(40, 20000, 28); c = np.r_[0, np.cumsum(P)]
    have = np.array([10 * np.log10(c[np.searchsorted(f, q * 1.41)] - c[np.searchsorted(f, q / 1.41)] + 1e-9) for q in fc]); want = np.interp(np.log(fc), np.log([t[0] for t in target]), [t[1] for t in target])
    d = (want - have); w = 10 ** (want / 10); d = d - (d * w).sum() / w.sum(); g = np.clip(k * d, -most, most); g = np.convolve(np.pad(g, 1, 'edge'), [0.25, 0.5, 0.25], 'valid'); G = dB(np.interp(np.log(np.maximum(f, 20)), np.log(fc), g))
    h = np.fft.irfft(np.log(G), n); h[1:n // 2] *= 2; h[n // 2 + 1:] = 0; H = np.exp(np.fft.rfft(h))  # minimum phase: nothing smears ahead of the blow
    ap = lambda y: np.fft.irfft(np.fft.rfft(y, n) * H, n)[: len(y) + SR // 20]
    return ap(x) if x.ndim == 1 else np.stack([ap(x[:, 0]), ap(x[:, 1])], 1)
def speak(x, k):
    """Round 245: overtones for a phone's speaker, which plays nothing under 350 Hz: what is low in the sound is bent, and the part of that between 350 and 2200 Hz laid over it."""
    lo = lp(x, 400); p = np.abs(lo).max() + 1e-9; return x + lp(hp(np.tanh(6 * lo / p + 0.8) * p, 350), 2200) * k
def finish(x, hot=3.0, tail=-58, fade=0.03, low=30, st=False, bal=0.0):
    """Clean ends, no rumble, peaks held `hot` dB under where they were so the body is louder."""
    x = np.nan_to_num(x); x = hp(x, low); x = tone(x, bal) if bal else x; x = trim(x, tail); x = x.copy(); edge(x, 0.0006, min(fade, len(x) / SR / 3))
    if not st and x.ndim == 2: x = x.mean(1)
    return limit(norm(x, hot), -1.0)
def rng(name, k=0): return np.random.default_rng(zlib.crc32(f'{name}:{k}'.encode()))
