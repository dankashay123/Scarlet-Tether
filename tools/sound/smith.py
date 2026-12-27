# Round 232: the Bloodsmith. Everything they do is a forge's noise with something wet in it: heavy iron, coals,
# steam, and blood. All of it goes in its own pack (`smith`), fetched only for those who play one. Recordings come
# from the first library only (cc0-public-domain-sounds); the rest is made here.
from kit import *
from book import snd

P = dict(far='smith')
wet = lambda r, t, **k: S(f'mud/mud_{[8, 11, 15, 24, 25, 6, 22, 12][t % 8]:02d}', pk=True, **{'dur': 0.18, 'rate': r.uniform(0.85, 1.15), **k})
clang = lambda r, f, d=0.4, b=0.85: struck('iron', f, d, r, det=0.03, bright=b)
stones = lambda r, n, dur, lv=(-22, -6): grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.14, pk=True) for i in (3, 4, 6)], n, dur, (0.7, 1.4), lv)
def hiss(r, dur, a=0.01, lo=2400, hi=9500):
    n = int(dur * SR); return bp(noise(r, dur), lo, hi)[:n] * curve(n, (0, 0), (a / dur, 1), (0.35, 0.5), (1, 0))
def spurt(r, dur=0.3): return whoosh(r, dur, (900, 340, 150), 0.8, 0.12, 1.4, flutter=0.35)

@snd('smithswing', 5, -22, send=0.1, pr=1, vary=0.05, bal=0.3, **P)  # a long heavy blade going round, its edge singing
def _(t, r): return at((0, whoosh(r, 0.4, (150, 700 + 60 * t, 200), 0.85, 0.46, 2.2, flutter=0.08)), (0.03, whoosh(r, 0.26, (900, 3000 + 240 * (t % 3), 900), 0.7, 0.4, 2.4, tilt=-2), -9), (0, S(f'air/classic swish {1 + t % 3}', rate=0.62, dur=0.5), -6), (0.07, struck('plate', 1500 + 130 * t, 0.4, r, bright=0.6, soft=0.006), -24))
@snd('smithhit', 6, -20, send=0.12, pr=1, vary=0.06, bal=0.6, **P)  # the greatsword going through: the edge, the weight, the iron ringing after
def _(t, r): return at((0, S(f'knife/{["small knife - scrape 1", "small knife - scrape 5", "small knife - scrape 6"][t % 3]}', pk=True, dur=0.13, rate=0.7, lo=900), -10), (0, wet(r, t, dur=0.2), -3), (0, S(f'ken/punch_heavy_00{t % 5}', pk=True, dur=0.2, rate=0.85), -2), (0, thump(140, 46, 0.03, 0.22, g=2.4)), (0.004, struck('plate', r.uniform(820, 1080), 0.42, r, bright=0.75), -14), (0, clang(r, r.uniform(260, 330), 0.2, 0.6), -15))
@snd('bloodpay', 5, -22, send=0.05, pr=2, vary=0.04, bal=0.3, **P)  # health paid: a pulse and something let go
def _(t, r): return at((0, thump(88, 44, 0.04, 0.16), -2), (0.0, wet(r, t + 2, rate=0.8, dur=0.2), -3), (0.03, spurt(r, 0.26), -6), (0.05, hiss(r, 0.2, 0.02), -20))
@snd('steam', 4, -23, send=0.2, pr=1, vary=0.05, **P)
def _(t, r): return at((0, hiss(r, 0.62 + 0.06 * t, 0.012)), (0, hiss(r, 0.3, 0.05, 700, 3000), -7), (0, thump(130, 60, 0.03, 0.12), -8), (0.02, crackle(r, 0.4, 40), -18))
@snd('ironup', 4, -24, send=0.25, pr=1, vary=0.03, bal=0.3, **P)  # plates closing over the body
def _(t, r): return at(*[(0.055 * i, S(f'ken/metal_medium_00{(t + i) % 5}', rate=0.9 + 0.13 * i, dur=0.16), -5 + 1.5 * i) for i in range(3)], (0.11, clang(r, 520 + 40 * t, 0.5, 0.6), -9), (0, thump(140, 70, 0.03, 0.12), -8))
@snd('ironhit', 5, -22, send=0.16, pr=2, vary=0.05, bal=0.45, **P)  # Iron takes the blow
def _(t, r): return at((0, S(f'ken/plate_heavy_00{t % 5}', pk=True, dur=0.24, rate=0.95)), (0, clang(r, r.uniform(420, 560), 0.36), -6), (0, thump(150, 60, 0.025, 0.14), -3), (0.02, crackle(r, 0.12, 60), -20))
@snd('ironbreak', 3, -17, send=0.25, pr=3, vary=0.03, bal=0.45, **P)  # the last of it goes
def _(t, r): return at((0, S(f'bfh/bfh1_metal_hit_0{1 + t}', pk=True, rate=0.7, dur=0.4)), (0, clang(r, 300 + 30 * t, 0.7, 0.9), -5), (0.015, S(f'bfh/bfh1_glass_breaking_0{1 + t}', dur=0.3, rate=0.6), -11), (0.04, grains(r, [clang(r, 900 * k, 0.12) for k in (1, 1.3, 1.7)], 9, 0.5, (0.7, 1.5), (-22, -8))), (0, thump(120, 40, 0.04, 0.3, g=2.6)))
@snd('bloodburst', 5, -19, send=0.12, pr=2, vary=0.06, bal=0.5, **P)
def _(t, r): return at((0, thump(116, 40, 0.045, 0.3, g=2.6)), (0, S(f'water/splash_{[3, 2, 5, 12, 9][t]:02d}', pk=True, dur=0.45, fade=0.2, rate=0.75), -5), (0, wet(r, t, rate=0.7, dur=0.25), -2), (0.01, spurt(r, 0.34), -5), (0.06, grains(r, [wet(r, k, dur=0.07) for k in range(3)], 7, 0.35, (1, 1.8), (-22, -10))))
@snd('blooddrop', 4, -27, send=0.05, pr=0, vary=0.1, bal=0.3, **P)
def _(t, r): return at((0, wet(r, t, dur=0.1, rate=1.4)), (0.02, wet(r, t + 3, dur=0.08, rate=1.8), -8), (0, spurt(r, 0.14), -10))
@snd('bloodnail', 5, -23, send=0.1, pr=1, vary=0.06, bal=0.5, **P)  # a nail of blood leaves the hand
def _(t, r): return at((0, whoosh(r, 0.2, (900, 3400, 1200), 0.6, 0.22, 1.8), -3), (0, wet(r, t, rate=1.25, dur=0.12), -4), (0, clang(r, 1250 + 90 * t, 0.16), -14), (0, thump(170, 80, 0.02, 0.1), -7))
@snd('bloodlance', 4, -18, send=0.18, pr=2, vary=0.04, bal=0.45, **P)
def _(t, r): return at((0, whoosh(r, 0.42, (380, 2400, 520), 0.8, 0.18, 1.6)), (0.02, S(f'water/splash_{[2, 3, 9, 12][t]:02d}', pk=True, dur=0.4, fade=0.2, rate=0.9), -8), (0, clang(r, 640 + 50 * t, 0.5, 0.75), -10), (0, thump(128, 46, 0.04, 0.24), -2), (0.05, hiss(r, 0.3), -18))
@snd('furnaceblast', 4, -17, send=0.2, pr=2, vary=0.04, bal=0.5, **P)  # the door in the chest thrown open
def _(t, r): return at((0, S(f'ken/metal_heavy_00{t % 5}', dur=0.2, rate=0.8), -5), (0.03, whoosh(r, 0.7, (180, 1300, 260), 1.1, 0.16, 1.3, flutter=0.35)), (0.03, S(f'rpg/spell_fire_0{[6, 1, 2, 4][t]}', pk=True, dur=0.8, fade=0.4, rate=0.75), -2), (0.05, crackle(r, 0.7, 110, 800, 8000), -9), (0.03, thump(108, 34, 0.06, 0.45, g=2.8)))
@snd('furnace', 3, -22, send=0.2, pr=1, vary=0.03, **P)  # coals fanned
def _(t, r): return at((0, whoosh(r, 0.8, (160, 700, 200), 1.1, 0.4, 1.3, flutter=0.5)), (0, crackle(r, 0.8, 90, 700, 7000), -7), (0, S(f'rpg/spell_fire_0{[1, 2, 4][t]}', dur=0.8, fade=0.4, rate=0.6), -5))
@snd('smithleap', 3, -21, send=0.08, pr=2, bal=0.3, **P)
def _(t, r): return at((0, S(f'ken/footstep_concrete_00{t}', pk=True, rate=0.7), -5), (0.02, whoosh(r, 0.46, (160, 900, 340), 0.9, 0.5, 1.8)), (0.02, S(f'rpg/chain_0{1 + t}', dur=0.3), -14), (0, thump(120, 50, 0.04, 0.16), -4))
@snd('smithcharge', 3, -20, send=0.12, pr=2, bal=0.35, **P)
def _(t, r): return at((0, whoosh(r, 0.6, (220, 1100, 300), 1.0, 0.25, 1.4, flutter=0.3)), *[(0.09 * i, S(f'ken/metal_medium_00{(t + i) % 5}', dur=0.1, rate=0.7), -9) for i in range(4)], (0, thump(120, 48, 0.04, 0.24), -3), (0.04, crackle(r, 0.5, 70), -14))
@snd('smithrush', 3, -21, send=0.12, pr=2, bal=0.3, **P)
def _(t, r): return at((0, whoosh(r, 0.42, (420, 2300, 600), 0.8, 0.22, 1.7)), (0, wet(r, t + 4, rate=0.85, dur=0.2), -5), (0.03, spurt(r, 0.4), -5), (0, thump(130, 56, 0.03, 0.15), -5))
@snd('smithslam', 4, -14, send=0.25, pr=3, vary=0.03, bal=0.55, **P)  # the biggest blows
def _(t, r): return at((0, S(f'wm/hammer_0{1 + t}', rate=0.5), -4), (0, clang(r, 196 * semi(t), 1.1, 0.85), -5), (0, S(f'ken/mining_00{t % 5}', pk=True, rate=0.65), -3), (0, thump(96, 28, 0.08, 0.7, g=3)), (0, S('bang/cannon_02', rate=0.75, dur=0.8, fade=0.4), -7), (0.05, stones(r, 10, 0.7)))
@snd('spikes', 4, -17, send=0.18, pr=2, vary=0.04, bal=0.5, **P)  # iron out of the floor
def _(t, r): return at((0, S(f'ken/mining_00{t}', pk=True, rate=0.85), -3), *[(0.03 * i + r.uniform(0, 0.012), struck('plate', 700 * semi(2 * i + t), 0.3, r, soft=0.003), -9 - i) for i in range(5)], (0, thump(120, 42, 0.04, 0.3, g=2.4)), (0.03, stones(r, 7, 0.4)), (0.01, whoosh(r, 0.22, (800, 3600, 1800), 0.6, 0.3, 1.8), -9))
@snd('rainblades', 3, -21, send=0.3, pr=2, vary=0.03, fade=0.3, **P)  # red rain begins
def _(t, r): return at((0, grains(r, [wet(r, k, dur=0.06, rate=1.5) for k in range(5)], 46, 1.2, (1, 2.2), (-20, -6))), (0, whoosh(r, 1.3, (1400, 4200, 1600), 1.1, 0.35, 1.2), -9), (0, thump(100, 40, 0.06, 0.4), -4), (0, grains(r, [struck('plate', 1900 * k, 0.1, r) for k in (1, 1.2, 1.5)], 14, 1.0, (0.8, 1.5), (-28, -16))))
def teeth(r, dur, f, n):
    x = bp(noise(r, dur), 700, 6500); m = np.arange(len(x)) / SR; return x * (0.35 + 0.65 * (np.sin(PI2 * n * m) > 0)) * (1 + 0.5 * np.sin(PI2 * f * m)) * curve(len(x), (0, 0), (0.12, 1), (0.6, 0.8), (1, 0))
@snd('sawup', 3, -21, send=0.15, pr=2, vary=0.03, bal=0.3, **P)
def _(t, r): return at((0, teeth(r, 0.75, 210 + 20 * t, 42), -3), (0, struck('plate', 980 + 80 * t, 0.7, r, soft=0.05, bright=0.8), -10), (0, whoosh(r, 0.6, (300, 1500, 600), 0.9, 0.5, 1.6), -4), (0, S(f'ken/metal_medium_00{t}', dur=0.14), -8))
@snd('sawhit', 5, -25, send=0.06, pr=0, vary=0.08, bal=0.5, **P)
def _(t, r): return at((0, teeth(r, 0.16, 260, 60), -3), (0, wet(r, t, dur=0.13, rate=1.1), -2), (0, struck('plate', 1500 + 130 * t, 0.1, r), -13), (0, thump(160, 70, 0.02, 0.09), -6))
@snd('hookbite', 4, -20, send=0.12, pr=2, vary=0.05, bal=0.55, **P)
def _(t, r): return at((0, S(f'rpg/chain_0{1 + t % 3}', rate=1.1, dur=0.3), -5), (0.01, clang(r, 760 + 60 * t, 0.24), -9), (0.01, wet(r, t + 1, rate=0.95), -1), (0, thump(145, 58, 0.03, 0.16), -3))
