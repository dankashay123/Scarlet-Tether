# Round 273: the House Above and what is heard of it from below. Everything here is a house: boards, lids, brooms, a step overhead.
from kit import *
from players import note, held, chord
from voices import ork, rattle, breathy, hiss
from book import snd
from wardens import K, fallv, boom, roar, fall, big, wind, wcast, thr
def board(r, rate=0.6, dur=0.6): return S(['wm/wood_hit_05', 'wm/wood_hit_08'][int(r.integers(2))], rate=rate * r.uniform(0.96, 1.04), dur=dur, fade=dur * 0.5)
@snd('footfall', 4, -17, send=0.45, pr=2, vary=0.04, bal=0.35, fade=0.3, speak=0.7)  # somebody walks on the other side of the ceiling
def _(t, r): return at((0, thump([64, 58, 66, 60][t], 30, 0.07, 0.6, g=2.6)), (0.004, lp(board(r, 0.42, 0.7), 1500), -3), (0.05, lp(S(['kr/creak1', 'kr/creak2'][t % 2], rate=0.5 + 0.06 * t, dur=0.6, fade=0.4), 1900), -13), (0.10, crackle(r, 0.5, 26, 500, 2600), -22))
@snd('creak_above', 3, -21, send=0.5, pr=2, vary=0.05, fade=0.4, speak=0.3)  # boards take a weight
def _(t, r): return at((0, S(['kr/creak1', 'kr/creak2', 'kr/creak1'][t], rate=[0.42, 0.5, 0.36][t], dur=1.5, fade=0.5)), (0.5, S(f'wm/wood_cracking_0{1 + t}', rate=0.5, dur=0.7, fade=0.4), -9), (0, thump(70, 40, 0.1, 0.5), -10))
@snd('lid_shut', 3, -16, send=0.4, pr=3, vary=0.03, bal=0.4, fade=0.25, speak=0.5)  # a heavy lid comes down
def _(t, r): return at((0, whoosh(r, 0.12, (300, 900, 300), 1, 0.8), -14), (0.08, S(['m1/slam_06', 'm1/slam_01', 'm1/slam_07'][t], rate=0.7, dur=0.8, fade=0.4)), (0.08, thump(90, 34, 0.05, 0.5, g=2.4), -2), (0.09, board(r, 0.7), -5), (0.14, struck('iron', [330, 311, 349][t], 0.35, r), -20))
@snd('three_knock', 3, -16, send=0.55, pr=3, vary=0.02, bal=0.4, fade=0.25, speak=0.6)  # one knock on a floor that is somebody else's ceiling
def _(t, r): return at((0, thump(150, 62, 0.025, 0.28, g=2.4)), (0, S('wm/wood_hit_08', rate=0.72, dur=0.35, fade=0.2), -1), (0.002, S('m1/slam_07', rate=1.0, dur=0.25, fade=0.15), -7), (0.03, lp(S('wm/wood_hit_05', rate=0.4, dur=0.6, fade=0.4), 900), -5))
@snd('sweep_row', 3, -22, send=0.3, pr=1, vary=0.05, fade=0.15)  # a broom drawn over boards
def _(t, r): return at((0, whoosh(r, 0.42, (900, 3400, 1500), 1.2, 0.35, 1.6, flutter=0.6)), (0.05, grains(r, [S(f'ken/footstep_grass_00{i}') for i in range(3)], 16, 0.35, (0.9, 1.6), (-16, -4)), -5))
@snd('weave', 1, -17, send=0.5, pr=3, vary=0.0, st=True, fade=0.5, cap=3.2)  # thread drawn through everything you did, and pulled tight
def _(t, r): return at(*[(0.13 * i, whoosh(r, 0.2, (700, 3800, 1500), 0.7, 0.5, 2.4), -9) for i in range(7)], *[(0.13 * i + 0.06, pan(note('harp', n, 1.6, a=0.001, r=0.8), -0.6 + 0.2 * i), -6) for i, n in enumerate((50, 57, 62, 65, 69, 74, 77))], (1.02, wide(note('arco', 38, 1.4, r=0.8)), -5), (1.02, struck('plate', 1175, 1.6, r), -11), (1.02, choir(r, [293.7, 440, 587.3], 1.7, 'o', 'a', voices=3, breath=0.2) * np.linspace(1, 0, int(1.7 * SR))[:, None], -6), (1.0, thump(110, 40, 0.06, 0.5), -5))

@roar('wholeweight', mix=-12.5)  # a body turning over on the floor upstairs
def _(t, r): return big('below', 0.4, (0, wide(S('kr/creak2', rate=0.24, fade=0.8)), 0), (0.25, S('wm/wood_cracking_02', rate=0.35), -2), (0.7, K(held('tuba', 28, 2.8, r=1.2), (0, 0), (0.25, 1), (1, 0)), -4), (0.7, ork('oh_rr1', r, 13, sub=1.0, hz=11, shake=0.6), -1), (0.72, boom(), 1), (0.75, wide(crackle(r, 2.0, 40, 400, 3000)), -14), (1.5, lp(S('m1/slam_01', rate=0.4), 1400), -3))
@fall('wholeweight', mix=-12)
def _(t, r): return big('below', 0.45, (0, fallv('oh_rr1', r, 0.55, 0.25)), (0.1, wide(S('wm/wood_breaking_01', rate=0.32)), -1), (1.0, wide(S('wm/wood_falling_05', rate=0.4)), -1), (1.9, S('m1/slam_01', rate=0.35), 1), (1.9, boom(), 2), (2.0, wide(S('kr/creak1', rate=0.22, fade=1.0)), -5), (3.0, S('wm/wood_hit_08', rate=0.5), -8))
@roar('housekeeper', mix=-13)  # every bell of a servants' stair, and one breath behind an apron
def _(t, r): return big('hall', 0.4, *[(0.05 + 0.09 * i, pan(struck('bell', f, 1.4, r, det=0.012), -0.7 + 0.2 * i), -7) for i, f in enumerate((622, 740, 587, 880, 698, 1047, 622))], (0.5, breathy(r, 1.4, 'a', size=0.7), -3), (0.7, ork('ea_from_bear_rr1', r, 1, sub=0.5, shake=0.3), -1), (0.7, wide(S('vcsl/suscymb1_bow_7', rate=0.8, dur=2.0, fade=1)), -7), (0.7, S('m1/slam_06', rate=0.8), -3), (0.7, boom(), -5))
@fall('housekeeper', mix=-13)
def _(t, r): return big('hall', 0.45, (0, fallv('ea_from_bear_rr1', r, 1.05, 0.5, down=-1), -1), (0.4, whoosh(r, 1.2, (1500, 700, 200), 1.2, 0.2), -7), *[(0.9 + 0.16 * i, pan(struck('bell', 900 / (1 + 0.09 * i), 1.6, r, det=0.02), 0.7 - 0.2 * i), -8) for i in range(7)], (1.9, wide(rattle(r, 1.2, 60, (900, 3600))), -8), (2.1, S('m1/slam_07', rate=0.6), -1), (2.1, boom(), -3))
@roar('saintabove', mix=-13)  # your own choir, a storey higher and not kind
def _(t, r):
    c = choir(r, [146.8, 220, 293.7, 311.1], 2.6, 'a', 'o', voices=4, breath=0.2); return big('nave', 0.5, (0, K(c, (0, 0), (0.12, 1), (0.7, 0.8), (1, 0)), 0), (0, K(chord('organ', [38, 45, 50, 51, 57], 3.0, a=0.01), (0, 0.9), (0.5, 0.6), (1, 0)), -5), (0.15, ork('ay_rr1', r, 5, sub=0.8), -4), (0, struck('bell', 146.8, 4, r, det=0.015), -4), (0, boom(), -2), (0.02, wide(S('vsco/glass_break2', rate=0.6)), -9))
@fall('saintabove', mix=-12.5)
def _(t, r): return big('nave', 0.5, (0, vari(choir(r, [146.8, 220, 293.7, 349.2], 3.6, 'a', 'u', voices=4, breath=0.3), np.linspace(1.0, 0.45, 20)), 0), (0.2, fallv('ay_rr1', r, 0.8, 0.4), -4), (1.6, vari(struck('bell', 146.8, 4, r, det=0.02), np.linspace(1, 0.7, 8)), -3), (2.2, wide(S('vsco/glass_break2', rate=0.45)), -5), (2.2, boom(), -1), (3.0, rev(K(choir(r, [293.7, 440], 1.6, 'u', voices=3), (0, 1), (1, 0))), -8))
@wind('wholeweight')  # the boards bend before the step
def _(t, r): return at((0, S(['kr/creak1', 'kr/creak2'][t], rate=0.42, dur=1.0, fade=0.3), 0), (0.15, thr('oh_rr1', r, 13, hz=11), -2), (0.0, rev(lp(S('m1/slam_01', rate=0.5, dur=0.8, fade=0.3), 1200)), -5))
@wcast('wholeweight')
def _(t, r): return at((0, thump([100, 92, 108][t], 36, 0.06, 0.5, g=2.4), 0), (0, S(f'wm/wood_cracking_0{1 + t}', rate=0.5), -2), (0.02, board(r, 0.5), -4), (0.03, held('tuba', [38, 37, 40][t], 0.5, r=0.3), -8))
@wind('housekeeper')  # a hand goes to the bell pull
def _(t, r): return at((0, rev(struck('bell', [740, 698][t], 0.8, r, det=0.01)), -3), (0.1, thr('ea_from_bear_rr1', r, 3), -2), (0.0, whoosh(r, 0.8, (500, 1900, 900), 1, 0.7), -9))
@wcast('housekeeper')
def _(t, r): f = [880, 932, 831][t]; return at((0, struck('bell', f, 0.9, r, det=0.01), 0), (0.05, struck('bell', f * 1.19, 0.8, r, det=0.01), -4), (0, whoosh(r, 0.3, (800, 3600, 1200), 0.9, 0.3, 2.2), -4), (0, S('wm/wood_hit_08', rate=0.9), -7))
@wind('saintabove', speak=0.2)  # a hymn breathed in
def _(t, r): return at((0, rev(K(choir(r, [[293.7, 349.2, 440], [277.2, 329.6, 415.3]][t], 1.0, 'a', 'o', voices=3, breath=0.3), (0, 1), (1, 0))), 0), (0.25, thr('ay_rr1', r, 5, dur=0.6), -6))
@wcast('saintabove', speak=0.1)
def _(t, r): q = [1, 0.944, 1.06][t]; return at((0, K(choir(r, [293.7 * q, 440 * q, 466.2 * q], 0.95, 'a', 'o', voices=3, breath=0.15), (0, 1), (0.3, 0.6), (1, 0)), 0), (0, struck('bell', 587.3 * q, 0.9, r, det=0.012), -5), (0, thump(140, 52, 0.05, 0.3), -5))

@snd('tick', 4, -19, send=0.35, pr=2, vary=0.03, fade=0.12, speak=0.3)  # round 275: the Housekeeper's clock: one beat of something that weighs as much as a door
def _(t, r): return at((0, S('kr/creak1', rate=2.2, dur=0.08, fade=0.04), -12), (0, struck('plate', (392, 370, 392, 349)[t % 4], 0.5, r, det=0.02), -5), (0.004, struck('bell', 1568, 0.22, r), -14), (0, thump(150, 70, 0.03, 0.16), -5))

# Round 276: what the House's three Wardens do to a room
@snd('wleg', 3, -14.5, send=0.5, pr=3, vary=0.03, far=True, bal=0.45, fade=0.35, speak=0.6, cap=1.5)  # one leg of a house set down: boards first, then all that stands on them
def _(t, r): return at((0, S(['kr/creak1', 'kr/creak2'][t % 2], rate=0.7, dur=0.2, fade=0.08), -8), (0.03, S(['m1/slam_01', 'm1/slam_06', 'm1/slam_05'][t], rate=0.5, dur=1.0, fade=0.5), 0), (0.03, thump(96, 30, 0.08, 0.8, g=3), 0), (0.03, board(r, 0.48, 0.7), -2), (0.05, S(f'wm/wood_cracking_0{1 + t}', rate=0.6, dur=0.7, fade=0.3), -4), (0.14, grains(r, [S('kr/bookplace1'), S('kr/metallatch'), S('kr/bookplace3')], 7, 0.5, (0.8, 1.5), (-14, -5)), -5))
@snd('wsheet', 4, -19, send=0.35, pr=2, vary=0.05, far=True, fade=0.15, speak=0.2, cap=0.8)  # a bed sheet thrown open: the pull, the crack of the cloth, the air under it
def _(t, r): return at((0, whoosh(r, 0.2, (500, 2600, 1800), 0.9, 0.8, 1.8), -5), (0.14, S('shop/course fabric 1', skip=0.1 * t, dur=0.3, rate=[1.0, 0.9, 1.1, 0.84][t], lo=400, fade=0.1), 0), (0.15, S('kr/dropleather', rate=[1.5, 1.35, 1.6, 1.25][t], dur=0.16, fade=0.08), -2), (0.17, whoosh(r, 0.45, (1700, 800, 400), 1.1, 0.1, 1.3, flutter=0.7), -6))
@snd('wstar', 3, -18, send=0.55, pr=2, vary=0.0, far=True, fade=0.4, speak=0.1, cap=1.3)  # a line of light drawn from one star to the next, and plucked (the game picks the pitch)
def _(t, r): return at((0, whoosh(r, 0.14, (1200, 5200, 2600), 0.6, 0.7, 2.4), -8), (0.05, note('harp', 62, 1.1, a=0.001, r=0.5), -1), (0.05, struck('bell', 587.3, 1.0, r, det=0.006), -5), (0.05, struck('bell', 1174.7, 0.5, r, det=0.01), -12), (0.06, crackle(r, 0.4, 40 + 10 * t, 2200, 8200), -13))
@snd('wheave', 2, -15, send=0.45, pr=3, vary=0.02, far=True, bal=0.3, fade=0.3, speak=0.5, cap=2.4)  # everything in the room leaves the floor at once
def _(t, r): return at((0, S(['kr/creak2', 'kr/creak1'][t], rate=0.45, dur=1.7, fade=0.5), 0), (0.1, K(lp(noise(r, 1.9, -6), 360), (0, 0), (0.7, 1), (1, 0)), -4), (0.1, grains(r, [S('kr/bookplace1'), S('kr/metallatch'), S('wm/wood_hit_08'), S('kr/bookplace3'), S('ken/tin_medium_000')], 22, 1.3, (0.6, 1.3), (-15, -2), lambda u: u ** 0.8), -2), (0.5, whoosh(r, 1.5, (260, 900, 1700), 1, 0.85, 1.4), -5), (1.5, rev(struck('bell', [349.2, 329.6][t], 0.7, r, det=0.012)), -8))

# Round 279: each hour of the House is heard before it does anything
@snd('hr_strike', 2, -15, send=0.5, pr=3, vary=0.0, fade=0.8, cap=3.4, speak=0.3)  # a tall clock: the catch lets go, the train runs, and the hammer falls three times on its rod
def _(t, r):
    f = [196, 185][t]; blow = lambda g: at((0, struck('plate', f, 2.0, r, det=0.006), 0), (0, struck('bell', f * 2.01, 1.6, r, det=0.004), -3), (0.004, struck('bell', f * 4.9, 0.7, r, det=0.01), -13), (0, board(r, 1.1, 0.25), -7), (0, thump(120, 60, 0.03, 0.2), -6))
    return at((0, S('kr/metallatch', rate=0.8), -6), (0.05, grains(r, [S('kr/metalclick', rate=1.3), S('kr/metallatch', rate=1.8, dur=0.06)], 26, 0.62, (0.9, 1.2), (-12, -5), lambda u: u), -7), (0.1, S('kr/creak1', rate=0.7, dur=0.5, fade=0.2), -12), *[(0.72 + 0.62 * i, blow(i), -1.5 * i) for i in range(3)])
@snd('hr_wash', 2, -18, send=0.35, pr=3, vary=0.02, fade=0.4, cap=2.6, speak=0.2)  # a line runs out over a dry pulley, and wet linen is slapped straight on it
def _(t, r):
    sq = lambda f: at((0, K(struck('glass', f, 0.16, r, det=0.03), (0, 0), (0.3, 1), (1, 0)), 0), (0, S('kr/creak2', rate=2.1, dur=0.14, fade=0.06), -4)); slap = lambda k: at((0, S('kr/dropleather', rate=[1.1, 0.95, 1.25][k], dur=0.2, fade=0.1), 0), (0.01, S('shop/course fabric 1', skip=0.12 * k, dur=0.35, lo=350, fade=0.15), -1), (0.02, S(f'water/splash_{[9, 12, 13][k]:02d}', rate=1.2, dur=0.3, fade=0.15), -8))
    return at(*[(0.15 * i, sq(1150 + 130 * (i % 3) + 40 * t), -9 - i % 2) for i in range(6)], (0, whoosh(r, 0.9, (500, 1400, 700), 0.8, 0.5, 1.2), -13), *[(0.92 + 0.34 * k, pan(slap(k), -0.5 + 0.5 * k), -k) for k in range(3)], *[(1.9 + 0.17 * i + r.uniform(0, 0.04), struck('glass', r.uniform(1500, 2600), 0.06, r), -17) for i in range(4)])
@snd('hr_dinner', 2, -16, send=0.4, pr=3, vary=0.0, fade=0.5, cap=2.8, speak=0.1)  # a hand bell rung on the stairs, chairs drawn up, and the knives laid straight
def _(t, r):
    f = [988, 932][t]; ring = [(0.105 * i + r.uniform(0, 0.012), struck('bell', f * (1 if i % 2 else 1.012), 0.9, r, det=0.01), -2 - 3 * (i % 2) - 0.3 * i) for i in range(9)]
    return at(*ring, *[(1.05 + 0.27 * i, pan(S(['kr/creak1', 'kr/creak2', 'kr/creak3'][i], rate=0.9 - 0.1 * i, dur=0.32, fade=0.1), -0.6 + 0.6 * i), -7) for i in range(3)], (1.2, thump(150, 70, 0.03, 0.16), -9), *[(1.75 + 0.11 * i + r.uniform(0, 0.03), pan(struck('plate', r.uniform(1900, 3300), 0.3, r, det=0.03), 0.7 - 0.24 * i), -13) for i in range(6)])
@snd('hr_sleep', 2, -17, send=0.6, pr=3, vary=0.0, fade=0.7, cap=3.2, speak=0.4, st=True)  # take 0: the whole House draws in its breath, every board with it. Take 1: it lets it go
def _(t, r):
    n = 2.7 if t == 0 else 2.1; c = choir(r, [110, 164.8, 220] if t == 0 else [98, 146.8, 196], n, 'u', 'o' if t == 0 else 'u', voices=3, breath=0.7); w = whoosh(r, n, (220, 1500, 900) if t == 0 else (1100, 700, 200), 1.1, 0.75 if t == 0 else 0.2, 1.2)
    L = [(0, wide(w), 0), (0, K(c, (0, 0), (0.7, 1), (1, 0)) if t == 0 else K(c, (0, 0), (0.15, 1), (1, 0)), -5), (0.1, wide(breathy(r, n - 0.1, 'o', size=0.6)), -3)]
    return at(*L, *[(0.25 + 0.55 * i, pan(S(f'kr/creak{1 + (i + t) % 3}', rate=0.5 + 0.06 * i, dur=0.7, fade=0.3), [-0.7, 0.6, -0.2, 0.8][i]), -9) for i in range(4 if t == 0 else 2)])
