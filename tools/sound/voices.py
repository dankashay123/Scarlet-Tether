# Throats: monsters by family (cry when they notice you, wind up, hurt, die),
# the townsfolk's murmurs under their hoods, the pets.
from kit import *
from players import note, held
from book import snd
ORK = {k: like('ork', k + '_rr') for k in ('argh', 'ugh', 'ey', 'oh')} if LIB else {}
def ork(name, r, down=4, dur=None, **k): return beast(S(f'ork/{name}', dur=dur, fade=0.12), down, r, **k)
def dry(x, lo=70, hi=9000): return lp(hp(x, lo), hi)
def rattle(r, dur, n=26, f=(420, 1100), when=None):
    b = [struck('bone', r.uniform(*f), r.uniform(0.03, 0.08), r, det=0.05) for _ in range(8)]; return grains(r, b, n, dur, (0.85, 1.2), (-16, 0), when or (lambda u: u))
def hiss(r, dur, f=(900, 2400, 1200), bw=0.7): return whoosh(r, dur, f, bw, 0.35, 1.3)
def breathy(r, dur, vowel='o', f0=90, size=0.85):
    n = int(dur * SR); x = noise(r, dur, -3); y = np.zeros(n)
    for fc, bw, g in VOWEL[vowel]: y += g * bp(x, fc * size * 0.88, fc * size * 1.12)
    return norm(y * curve(n, (0, 0), (0.25, 1), (0.6, 0.7), (1, 0)))

# --- bone: dry clatter, air pushed through a chest with nothing in it ---
@snd('cry_bone', 5, -25, send=0.25, pr=1, vary=0.08)
def _(t, r):
    v = S(f'vcsl/vibraslap_rr{1 + t % 4}', rate=[0.62, 0.7, 0.55, 0.66, 0.6][t], dur=0.7, fade=0.4); return at((0, v, -3), (0.05, breathy(r, 0.7, 'o', size=0.8)), (0, rattle(r, 0.5, 16), -5), (0.1, beast(S(f'c1/weird_0{[1, 2, 3, 1, 3][t]}', dur=0.6, fade=0.2), 6, r, shake=0.7, hz=22), -9))
@snd('atk_bone', 4, -22, send=0.15, pr=1, vary=0.08)
def _(t, r): return at((0, rattle(r, 0.28, 12, when=lambda u: u ** 0.6)), (0, breathy(r, 0.35, 'a'), -4), (0.05, struck('wood', 210 + 20 * t, 0.12, r), -8))
@snd('die_bone', 5, -22, send=0.25, pr=1, vary=0.08)
def _(t, r): return at((0, S(f'wm/wood_breaking_0{1 + t % 2}', rate=0.7), -3), (0.02, rattle(r, 0.9, 34, (360, 1300), lambda u: u ** 1.7)), (0.05, breathy(r, 0.8, 'u'), -5), (0, S(f'vcsl/vibraslap_rr{1 + t % 4}', rate=0.5, dur=0.5, fade=0.3), -9), (0, thump(130, 50, 0.04, 0.2), -6))
# --- flesh: wet, heavy throats ---
FL = ['c1/monster_03', 'c1/roar_03', 'c1/grunt_03', 'c1/troll_02', 'c2/monster_10', 'c2/roar_04', 'c1/monster_06']
@snd('cry_flesh', 6, -23, send=0.18, pr=1, vary=0.08, bal=0.35)
def _(t, r): return at((0, beast(S(FL[t], fade=0.15), 3 + t % 3, r, shake=0.45, g=2.2, air=0.4)), (0.1, S(f'water/slime_{[2, 5, 8, 13, 16, 10][t]:02d}', rate=0.6, dur=0.5, fade=0.2), -13), (0, S('c2/breath_02', rate=0.6), -12))
@snd('atk_flesh', 5, -21, send=0.12, pr=1, vary=0.09, bal=0.35)
def _(t, r): return beast(S(['c1/grunt_01', 'c1/grunt_05', 'c2/attack_01', 'c1/misc_09', 'c2/misc_19'][t], pk=False, dur=0.5, fade=0.15), 4, r, shake=0.4, g=2, air=0.5)
@snd('die_flesh', 6, -22, send=0.18, pr=1, vary=0.08, bal=0.35)
def _(t, r): return at((0, beast(S(['c2/die_01', 'c2/die_02', 'c2/die_03', 'c1/hurt_05', 'c1/burp_02', 'c1/troll_01'][t], fade=0.25), 5, r, shake=0.5, g=2.4, air=0.4)), (0.15, S(f'c1/burble_0{1 + t % 2}', rate=0.62, dur=0.8, fade=0.3), -8), (0.3, S(f'water/slime_{[9, 13, 5, 2, 16, 8][t]:02d}', rate=0.6), -10))
# --- spirit: far voices, the wrong way round ---
@snd('cry_spirit', 5, -25, send=0.75, pr=1, vary=0.06)
def _(t, r):
    f = 220 * semi([0, 1, -2, 6, 3][t]); v = choir(r, [f, f * 1.06], 1.2, 'u', 'a', voices=2, breath=0.4, scoop=0.12).mean(1); n = len(v)
    s = S(['c1/howl', 'c1/ooh', 'c1/scream_02', 'c1/howl', 'c2/human_08'][t], rate=[0.7, 0.6, 0.5, 0.55, 0.6][t], dur=1.1, fade=0.5, hi=3500); return at((0, v * curve(n, (0, 0), (0.45, 1), (1, 0)), 0), (0.05, rev(s), -6), (0, hiss(r, 1.1), -14))
@snd('atk_spirit', 4, -22, send=0.5, pr=1, vary=0.07)
def _(t, r): x = S(['c2/human_01', 'c2/human_05', 'c2/human_02', 'c2/human_08'][t], rate=0.65, dur=0.5, fade=0.3, hi=4500); return at((0, rev(x)), (0, hiss(r, 0.5, (500, 3000, 1500)), -8))
@snd('die_spirit', 5, -23, send=0.8, pr=1, vary=0.06)
def _(t, r):
    x = S(f'c1/scream_0{1 + t % 2}', rate=[0.72, 0.8, 0.6, 0.9, 0.66][t], fade=0.5); x = lp(x, 4200); f = 330 * semi([0, -3, 2, 5, -5][t]); v = choir(r, [f], 1.6, 'a', 'u', voices=3, breath=0.6, scoop=-0.2).mean(1)
    return at((0, x, -4), (0, v * curve(len(v), (0, 0.4), (0.1, 1), (1, 0)), -1), (0.1, hiss(r, 1.4, (2600, 1200, 500)), -9), (0, struck('glass', f * 2, 1.2, r, soft=0.02), -18))
# --- vermin: chitter and squeal ---
@snd('cry_vermin', 6, -26, send=0.12, pr=1, vary=0.1)
def _(t, r):
    c = S(f'c2/bug_{[5, 6, 7, 8, 10, 11][t]:02d}', rate=r.uniform(0.8, 1.1), dur=0.4); return at(*[(0.055 * k + r.uniform(0, 0.02), vari(c, r.uniform(0.9, 1.2))[: int(0.06 * SR)] * r.uniform(0.4, 1)) for k in range(5)], (0.1, S(f'c1/{["bug_01", "bug_02", "bug_04", "alien_05", "bug_03", "alien_06"][t]}', rate=0.85), -3), (0, S('c1/spit_02', dur=0.3), -14))
@snd('atk_vermin', 4, -23, send=0.08, pr=1, vary=0.1)
def _(t, r): return at((0, S(['c1/spit_01', 'c1/spit_03', 'c2/attack_05', 'c2/attack_03'][t], dur=0.3, rate=0.9)), (0, S(f'c2/bug_{[9, 12, 13, 5][t]:02d}', rate=0.9, dur=0.2), -3))
@snd('die_vermin', 5, -23, send=0.12, pr=1, vary=0.1)
def _(t, r): return at((0, S(['c1/alien_01', 'c1/bug_01', 'c1/hurt_02', 'c2/alien_12', 'c1/alien_02'][t], rate=[0.85, 0.75, 1.1, 0.8, 0.8][t], fade=0.2), -2), (0, S('wm/wood_cracking_03', rate=0.8), -5), (0.04, S(f'mud/mud_{[22, 21, 23, 9, 12][t]:02d}', rate=0.9), -4), (0.2, S('c1/alien_06', rate=0.6, dur=0.3), -14))
# --- cleric: a torn chant ---
@snd('cry_cleric', 6, -24, send=0.4, pr=1, vary=0.05, bal=0.2)
def _(t, r):
    k = ['ey_rr1', 'oh_rr1', 'argh_rr2', 'oi_rr1', 'ay_rr1', 'ugh_rr3'][t]; f = 98 * semi([0, 1, 5, -2, 3, 0][t]); c = choir(r, [f, f * 1.5], 1.0, 'o', 'a', voices=2, breath=0.2).mean(1)
    return at((0, ork(k, r, 5, sub=0.6, shake=0.3), -2), (0, c * curve(len(c), (0, 0), (0.2, 1), (1, 0)), -7))
@snd('atk_cleric', 5, -22, send=0.3, pr=1, vary=0.07)
def _(t, r): return ork(['ugh_rr1', 'ey_rr2', 'oh_rr3', 'ugh_rr2', 'argh_rr3'][t], r, 3 + t % 3, dur=0.5, sub=0.5, shake=0.3, g=2)
@snd('die_cleric', 6, -22, send=0.35, pr=1, vary=0.06, bal=0.2)
def _(t, r):
    x = S(f'ork/{["argh_rr1", "argh_rr2", "argh_rr3", "ay_rr2", "oh_rr2", "ugh_rr3"][t]}', fade=0.3); x = vari(x, np.linspace(0.82, 0.5, 20)); return at((0, beast(x, 1, r, sub=0.6, shake=0.45, g=2.2)), (0.5, S(f'ork/inhale_rr{1 + t}', rate=0.7, fade=0.2), -14), (0, S(f'c1/burble_0{1 + t % 2}', rate=0.7), -14))
@snd('pain', 6, -26, send=0.1, pr=0, vary=0.12, bal=0.3, speak=1.0)  # a rare or elite struck hard
def _(t, r): return beast(S(['c1/hurt_04', 'c1/hurt_05', 'c1/grunt_02', 'c1/misc_02', 'c2/grunt_08', 'c1/troll_03'][t], dur=0.4, fade=0.15), 4, r, shake=0.4, g=2)
@snd('growl', 6, -20, send=0.3, pr=2, vary=0.07, bal=0.3, speak=0.7)  # an elite's or Warden's breath as it winds up
def _(t, r): return at((0, beast(S(['c1/roar_02', 'c2/roar_05', 'c1/monster_07', 'c2/monster_09', 'rpg/creature_monster_04', 'c2/roar_06'][t], fade=0.25), 5, r, sub=0.7, shake=0.55, g=2.6, hz=26, air=0.5)), (0, S('fan/furnace fan', dur=0.8, fade=0.4, hi=500), -14))
@snd('rush', 6, -24, send=0.15, pr=1, vary=0.08, bal=0.35)  # round 250: a fast foe gathers itself: claws scrabble for hold, quicker and quicker, before it runs
def _(t, r):
    L = []; at_ = 0.0; n = 6 + t % 3
    for i in range(n):
        d = 0.03 + r.uniform(0, 0.012); f = r.uniform(1300, 2100) * (1 + i * 0.05); k = bp(noise(r, d), f * 0.7, f * 2.2) * env(int(d * SR), 0.001, d * 0.5); c = modal([(f * 0.6, 0.05, 0.6), (f * 1.7, 0.03, 0.3)], 0.06, r)
        L += [(at_, norm(k), -10 + i * 1.2), (at_, norm(c), -13 + i * 1.2)]; at_ += (0.062 - i * 0.005) * r.uniform(0.85, 1.15)
    w = whoosh(r, 0.24, f=(700, 2600, 1200), peak=0.35); return at(*L, (at_ - 0.02, norm(w), -7))
@snd('charge', 4, -18, send=0.3, pr=3, vary=0.05, bal=0.35, speak=1.0)  # round 250: a rare or elite foe stamps twice and comes on at a run
def _(t, r):
    f = [96, 84, 108, 90][t]; st = lambda: norm(thump(f * 1.6, f * 0.5, 0.05, 0.28, g=2.4, click=0.5)); sc = lambda d: norm(bp(noise(r, d), 500, 2600) * env(int(d * SR), 0.004, d * 0.6))
    g = choir(r, [f, f * 1.5], 0.6, 'o', 'a', voices=2, breath=0.35, buzz=1.7, scoop=0.12); g = g.mean(1) if g.ndim == 2 else g; g = rough(norm(g), r, 27, 0.7) * curve(len(g), (0, 0.1), (0.7, 1), (1, 0))
    return at((0, st(), -2), (0.02, sc(0.16), -6), (0.24, st()), (0.26, sc(0.2), -4), (0.12, norm(hp(drive(g, 3.2), 220)), -3), (0.46, norm(whoosh(r, 0.35, f=(300, 1500, 600))), -9))
@snd('roar', 4, -15, send=0.4, pr=3, vary=0.04, bal=0.35)
def _(t, r):
    a = ork(['argh_rr2', 'ey_rr1', 'argh_rr1', 'ay_rr1'][t], r, 7, sub=0.8, shake=0.5, g=3, hz=28); b = beast(S(['c1/roar_02', 'c2/roar_06', 'c1/monster_01', 'c2/roar_04'][t], fade=0.3), 5, r, sub=0.8, shake=0.5, g=3)
    return at((0, a), (0.04, b, -2), (0, thump(80, 34, 0.1, 0.8), -5), (0.1, breathy(r, 1.3, 'a', size=0.7), -13))

# --- the townsfolk: a few low syllables from deep in a hood ---
def murmur(r, f0, size, k):
    y = []; at_ = 0.0
    for i in range(k):
        d = r.uniform(0.11, 0.2) * (1.25 if i == k - 1 else 1); vs = 'aoeu'; a, b = vs[r.integers(4)], vs[r.integers(4)]; f = f0 * semi(r.uniform(-2, 2.5) - i * 0.9); x = choir(r, [f], d + 0.04, a, b, voices=1, breath=0.12, vib=0.003, scoop=r.uniform(-0.05, 0.07), size=size, det=0.008, buzz=0.85).mean(1)
        n = len(x); x = norm(x) * np.sin(np.pi * np.linspace(0, 1, n) ** 0.7) ** 0.8 * r.uniform(0.7, 1); c = bp(noise(r, 0.03), 1800, 5200) * env(int(0.03 * SR), 0.004, 0.03); y.append((at_, x)); y.append((max(0, at_ - 0.01), c, -20 - r.uniform(0, 8))); at_ += d * r.uniform(0.8, 1.15)
    return shelf(lp(hp(at(*y), 150), 3600, 1), 260, -7, False)
@snd('voice_lo', 8, -36, send=0.3, pr=2, vary=0.02)
def _(t, r): return murmur(r, 104, 0.92, 2 + t % 3)
@snd('voice_mid', 8, -36, send=0.3, pr=2, vary=0.02)
def _(t, r): return murmur(r, 158, 1.02, 2 + t % 3)
@snd('voice_hi', 8, -36, send=0.3, pr=2, vary=0.02)
def _(t, r): return murmur(r, 214, 1.14, 2 + t % 3)

# --- pets, all very quiet (the owner's wish) ---
@snd('chirp', 3, -38, send=0.1, pr=0)
def _(t, r):
    n = int(0.07 * SR); u = np.linspace(0, 1, n); y = lambda f, d: np.sin(PI2 * np.cumsum(f * (1 + d * np.sin(np.pi * u))) / SR) * np.sin(np.pi * u) ** 1.2; return at((0, y(3100 + 200 * t, 0.25)), (0.085, y(3500 + 150 * t, 0.18), -2), *([(0.17, y(3300, 0.3), -4)] if t else []))
@snd('bleat', 3, -39, send=0.1, pr=0)
def _(t, r):
    x = choir(r, [430 + 30 * t], 0.42, 'e', 'a', voices=1, breath=0.05, vib=0, size=1.25).mean(1); n = len(x); u = np.arange(n) / SR; return x * (0.55 + 0.45 * np.sin(PI2 * 11 * u)) * curve(n, (0, 0), (0.12, 1), (0.7, 0.8), (1, 0))
@snd('puff', 3, -38, pr=0)
def _(t, r): return at((0, whoosh(r, 0.24, (500, 900, 300), 0.8, 0.15, 1.3)), (0, crackle(r, 0.25, 50), -12))
@snd('buff', 3, -38, send=0.3, pr=0, vary=0.01)
def _(t, r): f = 784 * semi([0, 2, 5][t]); return at((0, struck('bell', f, 0.7, r, det=0.002, soft=0.004)), (0.07, struck('bell', f * 1.5, 0.7, r, det=0.002, soft=0.004), -3))
