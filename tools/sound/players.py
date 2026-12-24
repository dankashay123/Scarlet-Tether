# The orchestra: real instruments from VSCO 2 CE, VCSL, Weresax and Meatbass
# (all CC0), played by note. note('organ', 48, 3.0) is a C3 for three seconds.
import re
from kit import *
STEP = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
# name: (library, a pattern with the note in it, semitones between the label and the real pitch)
BAND = {
    'organ': ('vcsl', r'^rode_man3open_([a-g]#?)(\d)$', 12), 'pedal': ('vcsl', r'^rode_pedal_([a-g]#?)(\d)$', 12), 'reed': ('vcsl', r'^renorgan_full_room_([a-g]#?)(\d)_rr1$', 24),
    'tuba': ('vsco', r'^tuba3_sus_([a-g]#?)(\d)_v3_rr1_mid$', 24), 'horn': ('vsco', r'^mohorn_sus_([a-g]#?)(\d)_v3_1$', 24), 'trombone': ('vsco', r'^tenortbn_sus_([a-g]#?)(\d)_v[23]_1$', 24), 'buzz': ('vsco', r'^trombone_buzz_([a-g]#?)(\d)_v2_1$', 24), 'tfall': ('vsco', r'^trombone_fall_([a-g]#?)(\d)_1$', 24),
    'cello': ('vsco', r'^susvib_([a-g]#?)(\d)_v3_1$', 24), 'cellosoft': ('vsco', r'^susvib_([a-g]#?)(\d)_v1_1$', 24), 'cellotrem': ('vsco', r'^trem_([a-g]#?)(\d)_v2_1$', 24), 'bass': ('vsco', r'^bkctbss_susnv_([a-g]#?)(\d)_v3_rr1$', 24), 'basssoft': ('vsco', r'^bkctbss_susnv_([a-g]#?)(\d)_v1_rr1$', 24), 'basstrem': ('vsco', r'^bkctbss_trem_([a-g]#?)(\d)_v2_rr1$', 24), 'spic': ('vsco', r'^bkctbss_spic_([a-g]#?)(\d)_v3_rr1$', 24),
    'marimba': ('vsco', r'^marimba_hit_outrigger_([a-g]#?)([1-5])_loud_01$', 24), 'xylo': ('vsco', r'^xylo_medium_([a-g]#?)([3-6])_ff_01_far$', 24),
    'violintrem': ('vsco', r'^vlnens_trem_([a-g]#?)(\d)_v2$', 24), 'violintremsoft': ('vsco', r'^vlnens_trem_([a-g]#?)(\d)_v1$', 24), 'violatrem': ('vsco', r'^violas_trem_([a-g]#?)(\d)_v1_rr1$', 24), 'harp': ('vsco', r'^ksharp_([a-g]#?)(\d)_mf$', 12),
    'chimes': ('vcsl', r'^chimes_([a-g]#?)(\d)_ff?f?_rr\d$', 24), 'chimessoft': ('vcsl', r'^chimes_([a-g]#?)(\d)_pp?_rr\d$', 24), 'handchime': ('vcsl', r'^sus_([a-g]#?)(\d)_r01_main$', 24), 'psaltery': ('vcsl', r'^bowedpsaltery_([a-g]#?)(\d)_main_longbow_rr\d$', 24), 'pluck': ('vcsl', r'^bowedpsaltery_([a-g]#?)(\d)_main_pluck_rr\d$', 24), 'glassrub': ('vcsl', r'^glass\d_([a-g]#?)(\d)_slow_\d_main$', 24),
    'violin': ('vsco', r'^llvln_arcovib_([a-g]#?)(\d)_f$', 12), 'violinsoft': ('vsco', r'^llvln_arcovib_([a-g]#?)(\d)_p$', 12), 'violins': ('vsco', r'^vlnens_susvib_([a-g]#?)(\d)_v2$', 24), 'violinssoft': ('vsco', r'^vlnens_susvib_([a-g]#?)(\d)_v1$', 24),
    'pizz': ('vsco', r'^pizzt_([a-g]#?)(\d)_v1_rr1$', 24), 'pizzloud': ('vsco', r'^pizzt_([a-g]#?)(\d)_v2_rr1$', 24), 'spiccato': ('vsco', r'^spic_([a-g]#?)(\d)_v2_rr1$', 24), 'spiccatosoft': ('vsco', r'^spic_([a-g]#?)(\d)_v1_rr1$', 24), 'basspizz': ('vsco', r'^bkctbss_pizz_([a-g]#?)(\d)_v1_rr1$', 24),
    'recorder': ('vcsl', r'^bassrecorder_sus_([a-g]#?)(\d)_rr1_main$', 24), 'flue': ('vcsl', r'^nt5_man3quiet_([a-g]#?)(\d)_rr1$', 24), 'fluepedal': ('vcsl', r'^nt5_pedalquiet_([a-g]#?)(\d)_rr1$', 24), 'glock': ('vsco', r'^glock_medium_([a-g]#?)(\d)$', 24), 'tubastab': ('vsco', r'^tuba3_stac_([a-g]#?)(\d)_v2_rr1_sum$', 24),
    'sax': ('sax', r'^([a-g][b]?)(\d)_f_rr1_cnd$', 24), 'saxsoft': ('sax', r'^([a-g][b]?)(\d)_p_rr1_cnd$', 24), 'arco': ('arco', r'^([a-g][b]?)(\d)_vl4_down$', 12), 'arcosoft': ('arco', r'^([a-g][b]?)(\d)_vl2_down$', 12),
}
_keys = {}
def keys(name):
    if name not in _keys:
        lib, pat, off = BAND[name]; d = {}
        for k in files(lib):
            m = re.match(pat, k)
            if m: n, o = m.groups(); d[STEP[n[0]] + (1 if n[1:] == '#' else -1 if n[1:] == 'b' else 0) + 12 * int(o) + off] = f'{lib}/{k}'
        if not d: raise SystemExit(f'no notes for {name}')
        _keys[name] = d
    return _keys[name]
_off = {}
def off(name, midi, key):
    """How far a recording is from its true pitch, in cents (round 206): measured from its period, left alone where that is unsure."""
    if key not in _off:
        x = trim(load(key), -40); i = int(len(x) * 0.2); x = x[i:i + int(0.5 * SR)]; x = x * np.hanning(len(x)); X = np.abs(np.fft.rfft(x, 1 << 17)); a = np.fft.irfft(X ** 2)[: 1 << 16]; p = SR / (440 * 2 ** ((midi - 69) / 12)); m = max(1, int(900 / p)); lo, hi = int(p * m * 0.972), int(p * m * 1.029) + 2; k = lo + int(a[lo:hi].argmax()); v = a[k] / (a[0] + 1e-9)
        if lo < k < hi - 1: k += 0.5 * (a[k - 1] - a[k + 1]) / (a[k - 1] - 2 * a[k] + a[k + 1] + 1e-12)
        c = 1200 * np.log2(p * m / k); _off[key] = c if v > 0.8 and abs(c) < 45 else 0.0
    return _off[key]
def note(name, midi, dur=None, db=0.0, a=0.01, r=0.3, skip=0.0, cents=0.0):
    """One note (60 is middle C), from the nearest one that was recorded."""
    d = keys(name); k = min(d, key=lambda q: abs(q - midi)); x = trim(load(d[k]), -50)[int(skip * SR):]; x = vari(x, semi(midi - k + (cents - off(name, k, d[k])) / 100))
    if dur: x = x[: int(dur * SR)]
    x = x.copy(); edge(x, a, min(r, len(x) / SR * 0.6)); return norm(x, db)
def held(name, midi, dur, db=0.0, a=0.05, r=0.5, cents=0.0, body=(0.3, 0.8)):
    """A note longer than its recording: the middle of it laid end to end, crossfaded."""
    x = note(name, midi, a=0.002, r=0.01, cents=cents)
    if len(x) < dur * SR:
        i, j = int(len(x) * body[0]), int(len(x) * body[1]); seg = x[i:j]; f = len(seg) // 3; out = x[:j]; up = np.sin(np.linspace(0, np.pi / 2, f)); dn = np.cos(np.linspace(0, np.pi / 2, f))
        while len(out) < dur * SR + f: out = np.concatenate([out[:-f], out[-f:] * dn + seg[:f] * up, seg[f:]])
        x = out
    x = x[: int(dur * SR)].copy(); edge(x, a, r); return norm(x, db)
def chord(name, notes, dur, spread=0.6, fn=held, **k):
    y = [pan(fn(name, m, dur, **k), (i / max(1, len(notes) - 1) - 0.5) * 2 * spread) for i, m in enumerate(notes)]; n = max(map(len, y)); z = np.zeros((n, 2))
    for v in y: z[: len(v)] += v
    return z / (np.abs(z).max() + 1e-9)
