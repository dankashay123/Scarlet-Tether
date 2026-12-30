# Rites, Reckonings, the Saint's own magic.
from kit import *
from players import note, held, chord
from book import snd
CH = [0, 3, 7, 10, 12, 15]
@snd('cast', 5, -25, send=0.4, pr=2, vary=0.02)  # a rite leaves the hand
def _(t, r):
    f = 196 * semi([0, 3, 5, 7, 10][t]); c = choir(r, [f, f * 1.5], 0.9, 'o', 'a', voices=2, breath=0.35, buzz=1.1).mean(1); n = len(c)
    return at((0, c * curve(n, (0, 0), (0.12, 1), (1, 0)), -5), (0, whoosh(r, 0.55, (300, 2600, 700), 0.9, 0.22, 1.7), -2), (0.02, struck('bell', f * 2, 0.9, r, det=0.003, soft=0.006), -9), (0, thump(130, 55, 0.05, 0.25), -6))
@snd('thurible', 5, -25, send=0.2, pr=1)
def _(t, r): return at((0, S(f'rpg/chain_0{1 + t % 3}', dur=0.35, rate=r.uniform(0.85, 1.05))), (0.02, struck('bell', 820 + 60 * t, 0.35, r, soft=0.002), -12), (0, whoosh(r, 0.3, (260, 1000, 300), 0.8, 0.4, 2), -5), (0.05, crackle(r, 0.25, 60), -15))
@snd('flask', 5, -19, send=0.18, pr=2)
def _(t, r): return at((0, S(f'bfh/bfh1_glass_breaking_0{1 + t}', pk=True, dur=0.6), -1), (0, S(f'vsco/glass_break{["2", "3", "4", "5", "6"][t]}', pk=True, dur=0.5, fade=0.2), -7), (0.015, S(f'water/splash_{[3, 2, 5, 12, 9][t]:02d}', pk=True, dur=0.7, fade=0.3), -2), (0, thump(140, 55, 0.03, 0.2), -5), (0.1, hp(noise(r, 0.7), 3500) * env(int(0.7 * SR), 0.05, 0.6), -22))
@snd('chain', 6, -18, send=0.18, pr=2)
def _(t, r): return at((0, S(f'rpg/chain_0{1 + t % 3}', rate=r.uniform(0.8, 0.95))), (0.02, S(f'vsco/{["chain_grind", "chain_loop"][t % 2]}', take=t, dur=0.4, fade=0.15), -8), (0, S(f'ken/plate_light_00{t % 5}', pk=True, dur=0.3), -6), (0.03, struck('iron', 520 + 60 * t, 0.3, r), -10), (0, thump(140, 60, 0.03, 0.18), -6))
@snd('penance', 3, -15, send=0.5, pr=3, vary=0.01, st=True, fade=0.8, q=2, bal=0.45)  # a Reckoning
def _(t, r):
    f = 65.4 * semi([0, 3, -2][t]); return room(at((0, struck('bell', f * 2, 4, r, det=0.003, bright=0.9)), (0, S('vsco/gonghit_mf', dur=3, fade=2), -7), (0, thump(92, 30, 0.09, 1.0, g=3), 0), (0.03, choir(r, [f * 2, f * 3, f * 4, f * 4.76], 2.6, 'a', 'o', voices=3, breath=0.2) * curve(int(2.6 * SR), (0, 0), (0.12, 1), (1, 0))[:, None], -3), (0, whoosh(r, 0.9, (200, 3000, 500), 1, 0.12, 1.4), -7), (0, chord('trombone', [int(round(69 + 12 * np.log2(f * 2 / 440)))], 1.6, r=1.2), -9)), 'nave', 0.35, 6000)
@snd('shrine', 4, -18, send=0.5, pr=2, vary=0.01, fade=0.4)
def _(t, r):
    f = 261.6 * semi([0, 2, 5, -3][t]); n = 1.9; c = choir(r, [f / 2, f, f * 1.5], n, 'u', 'a', voices=2, breath=0.3).mean(1); return at((0, c * curve(len(c), (0, 0), (0.3, 1), (1, 0)), -2), *[(0.07 * i, struck('bell', f * semi(q), 1.5, r, det=0.002, soft=0.003), -4 - i) for i, q in enumerate((0, 7, 12, 16, 19))], (0, whoosh(r, 1.0, (1500, 6000, 3000), 0.9, 0.3, 1.5), -17))
@snd('heal', 4, -20, send=0.35, pr=2, vary=0.015)
def _(t, r):
    f = 523.3 * semi([0, 2, 4, 5][t]); return at((0, whoosh(r, 0.5, (500, 1900, 900), 0.8, 0.3, 1.5), -9), *[(0.055 * i, struck('glass', f * semi(q), 0.7, r, det=0.002, soft=0.004), -2 - i) for i, q in enumerate((0, 4, 7))], (0, S('m1/plop_02', rate=0.8), -10), (0, thump(180, 90, 0.05, 0.16), -8))
@snd('knell', 5, -22, send=0.55, pr=2, vary=0.008, fade=0.3, bal=0.35)
def _(t, r): f = 220 * (1 + r.uniform(-0.004, 0.004)); return at((0, struck('bell', f, 2.6, r, det=0.004, soft=0.0008)), (0, struck('bell', f * 0.5, 2.0, r, det=0.004), -7), (0, S(f'ken/bell_heavy_00{t % 5}', dur=0.4, fade=0.2), -12), (0, S('ken/wood_heavy_002', dur=0.06), -14))
@snd('sacrifice', 1, -17, send=0.4, pr=3, vary=0, st=True, fade=0.5, q=2)
def _(t, r):
    n = int(1.55 * SR); up = K_ = choir(r, [98, 103.8, 146.8, 155.6], 1.55, 'u', 'a', voices=3, breath=0.5, scoop=0.3) * (np.linspace(0, 1, n) ** 2)[:, None]
    return room(at((0, up, -2), (0, whoosh(r, 1.55, (150, 5000, 5200), 1.1, 0.985, 2.4), -4), (0, grains(r, [S('rpg/spell_fire_06', dur=0.1), S('mud/mud_22', dur=0.08)], 26, 1.5, (0.8, 1.6), (-22, -8), lambda u: u ** 0.5)), (1.55, struck('bell', 130.8, 2.4, r)), (1.55, thump(100, 32, 0.08, 0.9, g=3), 0), (1.55, S('water/slime_13', rate=0.6), -5), (1.55, S('bfh/bfh1_glass_breaking_03', rate=0.8), -10)), 'hall', 0.3, 6000)
@snd('hymn', 4, -24, send=0.6, pr=1, vary=0.01)  # a rite's second blow, a ward taking hold
def _(t, r): f = 293.7 * semi([0, 3, 7, 5][t]); c = choir(r, [f, f * 1.5], 1.1, 'a', 'o', voices=3, breath=0.2).mean(1); return at((0, c * curve(len(c), (0, 0), (0.1, 1), (1, 0))), (0, struck('bell', f * 2, 1, r, det=0.002), -8))
@snd('judge', 3, -16, send=0.45, pr=3, vary=0.02, bal=0.35)  # a pillar of light, a great blade
def _(t, r): return at((0, whoosh(r, 0.34, (5000, 1500, 300), 0.9, 0.6, 1.6), -4), (0.2, thump(98, 30, 0.08, 0.8, g=3)), (0.2, S(f'ken/mining_00{t}', pk=True, rate=0.7), -3), (0.2, struck('bell', 196 * semi(t * 2), 1.6, r, det=0.003), -4), (0.2, S('bang/cannon_02', rate=0.7, dur=1.0, fade=0.5), -5), (0.25, grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.15, pk=True) for i in (3, 4, 6)], 10, 0.7, (0.7, 1.3), (-22, -9))))
@snd('ember', 4, -21, send=0.15, pr=1, vary=0.05)  # a burst of fire at the feet
def _(t, r): return at((0, S(f'rpg/spell_fire_0{[6, 1, 2, 4][t]}', pk=True, dur=0.7, fade=0.4, rate=0.9)), (0, whoosh(r, 0.5, (250, 1500, 400), 1.1, 0.15, 1.3), -3), (0.02, crackle(r, 0.6, 90), -9), (0, thump(125, 48, 0.05, 0.25), -3))
@snd('storm', 3, -20, send=0.25, pr=2, vary=0.03)  # the Vesper's daggers let go
def _(t, r): return at(*[(0.05 * i, whoosh(r, 0.22, (900, 4600 - 300 * i, 1500), 0.55, 0.35, 2), -1.5 * i) for i in range(4)], (0, S(f'knife/{["big knife - unsheath 1", "small knife - unsheath 1", "big knife - unsheath 2"][t]}', pk=True, dur=0.5, lo=1500, fade=0.2), -5), (0.03, struck('plate', 1900 + 150 * t, 0.7, r, soft=0.004), -8))
@snd('nail', 5, -23, send=0.12, pr=1, vary=0.06)  # nails driven home
def _(t, r): return at((0, S(f'wm/hammer_0{1 + t % 4}', rate=0.85)), (0, S(f'ken/wood_heavy_00{t}', pk=True, dur=0.16), -2), (0, struck('iron', 1100 + 90 * t, 0.12, r), -9), (0, thump(160, 65, 0.02, 0.12), -4))
# --- round 268: the rites of the older three classes sound like what they look like (they had shared a crossbow's shot, a flask and a censer) ---
@snd('crest', 4, -18, send=0.25, pr=2, vary=0.03, speak=0.2)  # a wall of water rolls out and breaks
def _(t, r): return at((0, whoosh(r, 1.15, (260, 1500, 500), 1.3, 0.42, 1.5), -1), (0, hp(noise(r, 1.0, -2), 700) * curve(int(1.0 * SR), (0, 0), (0.4, 1), (1, 0)), -10), (0.34, S(f'water/splash_{[3, 5, 2, 9][t]:02d}', pk=True, rate=0.62, dur=1.0, fade=0.5), 0), (0.42, S(f'water/splash_{[12, 9, 14, 3][t]:02d}', pk=True, rate=0.85, dur=0.7, fade=0.4), -4), (0.34, thump(120, 44, 0.06, 0.35), -4), (0.6, grains(r, [S('water/bubble_01', dur=0.12), S('water/bubble_02', dur=0.12)], 7, 0.5, (0.9, 1.7), (-20, -9))))
@snd('spring', 3, -18, send=0.45, pr=2, vary=0.02, fade=0.5, speak=0.2)  # water wells up out of the floor: the great pools
def _(t, r): return at((0, whoosh(r, 1.5, (160, 900, 1300), 1.2, 0.6, 1.5), -3), (0, grains(r, [S(f'water/bubble_0{i}', dur=0.25) for i in (1, 2, 3)], 20, 1.3, (0.5, 1.3), (-16, -3), lambda u: u ** 0.8)), (0.45, S(f'water/splash_{[5, 9, 14][t]:02d}', pk=True, rate=0.55, dur=1.1, fade=0.5), 0), (0.45, thump(98, 38, 0.08, 0.6), -2), (0.5, struck('bell', [392, 440, 349.2][t], 1.3, r, det=0.003, soft=0.01), -13), (0.7, hp(noise(r, 1.0), 2600) * env(int(1.0 * SR), 0.15, 0.7), -23))
@snd('blaze', 4, -18, send=0.22, pr=2, vary=0.03, speak=0.2)  # a ring of fire goes up
def _(t, r): return at((0, S(f'rpg/spell_fire_0{[6, 1, 5, 3][t]}', pk=True, rate=0.78, dur=1.0, fade=0.5), 0), (0, whoosh(r, 0.95, (220, 1900, 420), 1.2, 0.2, 1.3), -1), (0.05, crackle(r, 1.0, 110, 900, 7000), -8), (0, thump(118, 42, 0.06, 0.4), -2), (0.12, S(f'rpg/spell_fire_0{[2, 4, 1, 6][t]}', rate=0.6, dur=0.9, fade=0.5), -6))
@snd('knives', 4, -21, send=0.18, pr=2, vary=0.04)  # a fan of thin blades leaves the hands
def _(t, r): return at(*[(0.052 * i, whoosh(r, 0.075, (1500, 5600 - 520 * i, 2100), 0.45, 0.35, 3), -1 - 0.9 * i) for i in range(5)], (0, S(f'knife/{["small knife - unsheath 1", "big knife - unsheath 1", "big knife - unsheath 2", "small knife - unsheath 1"][t]}', pk=True, dur=0.32, lo=1300, rate=1.1 + 0.08 * t, fade=0.15), -2), *[(0.052 * i, struck('plate', 2300 + 260 * i + 90 * t, 0.26, r, soft=0.001), -8 - i) for i in range(5)])
@snd('nailfan', 4, -21, send=0.18, pr=2, vary=0.04)  # a handful of nails let fly
def _(t, r): return at(*[(0.044 * i, whoosh(r, 0.07, (900, 3400 - 260 * i, 1200), 0.55, 0.3, 3), -3 - 0.7 * i) for i in range(6)], (0, S(f'rpg/chain_0{1 + t % 3}', pk=True, dur=0.2, rate=1.35), -7), *[(0.044 * i, struck('iron', 1250 + 170 * ((i * 3 + t) % 5), 0.16, r), -5 - i) for i in range(6)], (0, thump(170, 70, 0.02, 0.12), -5))
@snd('glassfly', 4, -21, send=0.3, pr=2, vary=0.03)  # splinters of crystal leave her ring
def _(t, r):
    f = 1046.5 * semi([0, 2, 5, -3][t]); return at((0, whoosh(r, 0.22, (1400, 5200, 2400), 0.7, 0.3, 2.2), -11), *[(0.03 * i, struck('glass', f * semi(q), 0.4, r, det=0.002, soft=0.001), -3 - 1.2 * i) for i, q in enumerate((0, 7, 3, 12, 10))], (0, S(f'vsco/glass_break{["2", "3", "4", "5"][t]}', pk=True, dur=0.22, lo=1800, fade=0.12), -9), (0, thump(190, 90, 0.02, 0.1), -9))
@snd('spires', 3, -18, send=0.5, pr=2, vary=0.02, fade=0.5)  # crystal grows up out of the floor
def _(t, r):
    f = 392 * semi([0, 3, -2][t]); return at((0, grains(r, [S(f'vsco/glass_break{i}', pk=True, dur=0.14, lo=900) for i in (2, 3, 4)], 16, 0.8, (0.6, 1.3), (-20, -8), lambda u: u)), (0, S(f'bfh/bfh1_rock_falling_0{[3, 4, 6][t]}', pk=True, rate=0.75, dur=0.9, fade=0.4), -5), *[(0.12 * i, struck('glass', f * semi(q), 1.2, r, det=0.003, soft=0.003), -2 - i) for i, q in enumerate((0, 7, 12, 15, 19))], (0, thump(110, 40, 0.07, 0.5), -3))
@snd('sear', 3, -20, send=0.15, pr=2, vary=0.03)  # hot iron set down
def _(t, r): n = int(0.8 * SR); return at((0, hp(noise(r, 0.8), 2200) * env(n, 0.004, 0.5), -8), (0, S(f'rpg/spell_fire_0{[4, 2, 6][t]}', pk=True, rate=1.1, dur=0.5, fade=0.3), -4), (0, struck('iron', 430 + 50 * t, 0.5, r), -3), (0, thump(150, 55, 0.03, 0.2), -3), (0.05, crackle(r, 0.6, 70), -12))
@snd('arc', 5, -24, send=0.15, pr=1, vary=0.05)  # lightning from one foe to the next
def _(t, r):
    n = int(0.34 * SR); g = np.repeat(0.25 + 0.75 * r.uniform(0, 1, n // 420 + 1) ** 2, 420)[:n]; return at((0, bp(noise(r, 0.34), 1100, 7500) * g * env(n, 0.001, 0.24), 3), (0, rough(bp(noise(r, 0.3), 700, 3200), r, 95, 0.9) * env(int(0.3 * SR), 0.001, 0.2), 0), (0, hp(noise(r, 0.02), 1500) * env(int(0.02 * SR), 0.0005, 0.01), 0), (r.uniform(0.09, 0.15), hp(noise(r, 0.03), 1200) * env(int(0.03 * SR), 0.0005, 0.015), -4), (0, thump(320, 110, 0.012, 0.07), -7))
@snd('lash', 5, -23, send=0.2, pr=1, vary=0.05)  # a lash out of the dark
def _(t, r): return at((0, whoosh(r, 0.16, (500, 3800, 1500), 0.7, 0.85, 2.6), -5), (0.13, hp(noise(r, 0.05), 900) * env(int(0.05 * SR), 0.0005, 0.02), 0), (0.13, S(f'rpg/chain_0{1 + t % 3}', pk=True, dur=0.22, rate=1.2), -7), (0.13, thump(210, 75, 0.015, 0.1), -3))
