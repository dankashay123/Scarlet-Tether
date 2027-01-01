# Weapons, blows, deaths, footsteps, breakables: what a fight is made of.
from kit import *
from book import snd

W = lambda a, n: [f'{a}_{i:02d}' for i in n]
def pick(r, keys, **k): return S(keys[r.integers(len(keys))], **k)

# --------------------------------------------------------------- weapons ---
@snd('shoot', 6, -26, send=0.10, pr=1, vary=0.05, bal=0.45, speak=1.8)  # round 264: the stock's knock lay under what a phone plays
def _(t, r):
    string = struck('wood', 210 + 14 * t, 0.10, r) * 0.5 + 0.5 * bp(noise(r, 0.105), 1800, 7000)[: int(0.105 * SR)] * env(int(0.105 * SR), 0.0005, 0.045)
    snap = S(f'wm/wood_cracking_0{1 + t % 4}', rate=r.uniform(0.9, 1.2), dur=0.05, db=-7, hi=9000)
    stock = S(f'ken/wood_medium_00{t % 5}', rate=r.uniform(0.95, 1.15), dur=0.12, db=-4)
    air = whoosh(r, 0.16, (900, 5200, 2600), 0.6, 0.22, 1.6)
    return at((0, stock), (0.001, string, -3), (0, snap), (0.006, air, -13), (0, thump(190, 95, 0.02, 0.09), -6))
@snd('thunk', 5, -29, send=0.18, pr=0, bal=0.5, speak=1.6)  # a bolt in a wall
def _(t, r):
    return at((0, S(f'ken/wood_heavy_00{t}', rate=r.uniform(0.9, 1.1), dur=0.2)), (0.002, S(f'wm/wood_hit_0{1 + t}', dur=0.12, rate=1.1), -8), (0.01, struck('wood', 340 + 40 * t, 0.16, r, soft=0.001), -14), (0.02, grains(r, [S('bfh/rock_falling_04'), S('bfh/rock_hit_01')] if 'rock_hit_01' in files('bfh') else [S('bfh/bfh1_rock_falling_04'), S('bfh/bfh1_rock_hit_01')], 5, 0.18, (1, 1.8), (-26, -14))))
@snd('slash', 6, -23, send=0.08, pr=1, vary=0.05)  # the Vesper's cut
def _(t, r):
    air = whoosh(r, 0.21, (700, 3600 + 300 * (t % 3), 1200), 0.7, 0.32, 2.4, tilt=-2)
    real = S(f'air/{["swish 1", "swish 2", "swish 3", "swish 4", "swish 5", "swish 6"][t]}', dur=0.3, rate=r.uniform(1.15, 1.35), lo=250)
    edge_ = S(f'knife/{["small knife - scrape 1", "small knife - scrape 5", "small knife - scrape 6"][t % 3]}', pk=True, dur=0.14, rate=1.2, lo=3500, db=-15)
    ring = struck('plate', 2900 + 260 * t, 0.22, r, bright=0.8, soft=0.004)
    return at((0, air), (0, real, -5), (0.04, edge_), (0.05, ring, -23))
@snd('stab', 6, -21, send=0.06, pr=1, vary=0.06, bal=0.65)  # a blade going in
def _(t, r):
    return at((0, S(f'mud/mud_{[8, 11, 15, 24, 25, 6][t]:02d}', dur=0.16, rate=r.uniform(0.95, 1.2), pk=True)), (0, S(f'ken/punch_medium_00{t % 5}', pk=True, dur=0.13, rate=1.25), -2), (0, struck('plate', 3300 + 170 * t, 0.06, r), -17), (0, bp(noise(r, 0.03), 2500, 9000) * env(int(0.03 * SR), 0.0004, 0.02), -9), (0, thump(170, 70, 0.02, 0.12), -5))
@snd('shing', 5, -23, send=0.3, pr=1)
def _(t, r):
    f = 2050 * semi([0, 2, 5, -2, 3][t])
    return at((0, S(f'knife/{["big knife - unsheath 1", "big knife - scrape 7", "small knife - scrape 6", "serrated knife - scrape 5", "big knife - scrape 1"][t]}', pk=True, dur=0.35, lo=2200, fade=0.15), -5), (0.015, struck('plate', f, 0.85, r, bright=0.85, soft=0.003), -4), (0.02, struck('iron', f * 0.5, 0.5, r, bright=0.6, soft=0.004), -14))
@snd('whirl', 4, -22, send=0.15, pr=1)
def _(t, r):
    y = at(*[(0.105 * i, whoosh(r, 0.24, (500, 2600 + 300 * (i % 2), 700), 0.65, 0.45, 2), -2 * abs(i - 2)) for i in range(5)])
    return at((0, y), (0, S(f'air/twirl smol {1 + t}', dur=0.6, lo=300), -4), (0.05, struck('plate', 2400 + 200 * t, 0.5, r, soft=0.05), -24))
@snd('glass', 6, -26, send=0.35, pr=1)  # an Anchoress's shard striking hard
def _(t, r):
    f = [1480, 1660, 1870, 1320, 2090, 1760][t]
    return at((0, struck('glass', f, 0.55, r, det=0.03), -3), (0, S(f'ken/glass_light_00{t % 5}', rate=r.uniform(1.0, 1.3)), -4), (0, S(f'bfh/bfh1_glass_hit_0{1 + t % 2}', dur=0.12, rate=1.2, lo=2500), -10), (0.02, grains(r, [struck('glass', 3000 * k, 0.12, r) for k in (1, 1.3, 1.7)], 6, 0.2, (0.8, 1.6), (-26, -14))))
@snd('chime', 6, -25, send=0.5, pr=1, vary=0.012)  # shards leaving the ring: notes of one chord
def _(t, r):
    f = 880 * semi([0, 3, 7, 10, 12, 15][t])
    return at((0, struck('glass', f, 0.9, r, det=0.004, soft=0.002)), (0, struck('glass', f * 2.003, 0.4, r, det=0.004), -12), (0, whoosh(r, 0.13, (2400, 6500, 4000), 0.5, 0.2, 1.4), -17))
@snd('bolt_glass', 5, -28, send=0.2, pr=1)  # a shard in flight
def _(t, r): return at((0, whoosh(r, 0.17, (1500, 6200, 3000), 0.5, 0.2, 1.5), -4), (0, struck('glass', 2300 + 210 * t, 0.2, r), -9), (0, S(f'ken/glass_light_00{t}', rate=1.5, dur=0.08), -10))
@snd('swing', 5, -26, send=0.08, pr=1)  # the censer, thrown things
def _(t, r): return at((0, whoosh(r, 0.34, (220, 900 + 120 * t, 280), 0.8, 0.5, 2.2, flutter=0.15)), (0, S(f'air/{["classic swish 1", "classic swish 2", "classic swish 3", "gentle swish", "swish 3"][t]}', rate=0.72, dur=0.5), -5))
# ------------------------------------------------------- blows, by what is hit ---
@snd('hit_flesh', 7, -20, send=0.05, pr=1, vary=0.07, bal=0.7)
def _(t, r):
    return at((0, S(f'ken/punch_medium_00{t % 5}', pk=True, dur=0.17, rate=r.uniform(0.95, 1.2))), (0.002, S(f'mud/mud_{[24, 11, 8, 15, 22, 6, 12][t]:02d}', pk=True, dur=0.14, rate=r.uniform(0.95, 1.25), hi=9000), -6), (0, thump(160, 58, 0.022, 0.15), -3), (0, bp(noise(r, 0.012), 900, 5000), -13))
@snd('hit_bone', 6, -21, send=0.10, pr=1, vary=0.08, bal=0.6)
def _(t, r):
    f = r.uniform(620, 980)
    return at((0, struck('bone', f, 0.07, r, det=0.05)), (0, S(f'wm/wood_hit_0{[1, 2, 3, 6, 7, 5][t]}', dur=0.1, rate=r.uniform(1.2, 1.6)), -4), (0.004, S(f'wm/wood_cracking_0{1 + t % 4}', dur=0.06, rate=r.uniform(0.7, 1)), -9), (0, thump(180, 80, 0.02, 0.1), -5), (0.03, grains(r, [struck('bone', 1100 * k, 0.05, r) for k in (1, 1.3, 1.6)], 3, 0.1, (0.8, 1.4), (-24, -14))))
@snd('hit_iron', 6, -22, send=0.14, pr=1, vary=0.06, bal=0.65)
def _(t, r):
    return at((0, S(f'ken/metal_medium_00{t % 5}', rate=r.uniform(0.85, 1.1), dur=0.25)), (0, struck('plate', r.uniform(560, 860), 0.2, r, det=0.05, bright=0.85), -8), (0, S(f'bfh/bfh1_metal_hit_0{[2, 4, 6, 5, 1, 3][t]}', dur=0.14), -7), (0, thump(150, 62, 0.02, 0.14), -3))
@snd('hit_spirit', 5, -23, send=0.35, pr=1, vary=0.08, bal=0.3)
def _(t, r):
    b = S(f'c2/breath_02', rate=r.uniform(1.0, 1.4), dur=0.22) if t % 2 else S('c1/breath', rate=r.uniform(1.1, 1.5), dur=0.24)
    return at((0, whoosh(r, 0.2, (2600, 900, 400), 0.55, 0.12, 1.2)), (0, b, -7), (0, struck('glass', r.uniform(420, 560), 0.3, r, soft=0.006), -12), (0, thump(200, 90, 0.03, 0.12), -6))
@snd('hit_vermin', 5, -22, send=0.05, pr=1, vary=0.09, bal=0.6)
def _(t, r):
    return at((0, S(f'c1/eat_0{[3, 4, 1, 2, 3][t]}', pk=True, dur=0.1, rate=r.uniform(1.1, 1.5))), (0, S(f'wm/wood_cracking_0{1 + t % 4}', dur=0.07, rate=r.uniform(1.0, 1.4)), -4), (0, S(f'mud/mud_{[22, 21, 23, 24, 11][t]:02d}', pk=True, dur=0.1, rate=1.3), -5), (0, thump(210, 95, 0.02, 0.09), -5))
@snd('crit', 5, -19, send=0.16, pr=2, vary=0.05, bal=0.65)  # laid over the blow
def _(t, r):
    return at((0, S(f'ken/plate_heavy_00{t}', pk=True, dur=0.22, rate=1.2), -4), (0, struck('plate', 1750 + 190 * t, 0.32, r, bright=0.9), -8), (0, thump(120, 42, 0.035, 0.24, g=2.4), 0), (0.004, S(f'wm/wood_breaking_0{1 + t % 2}', dur=0.12, rate=1.1), -7))
@snd('block', 6, -23, send=0.2, pr=2, bal=0.35)
def _(t, r):
    f = r.uniform(900, 1300)
    return at((0, S(f'wm/hammer_0{1 + t % 4}', rate=r.uniform(0.75, 0.95)), -2), (0, struck('iron', f, 0.42, r, det=0.03, bright=0.9), -5), (0, struck('plate', f * 0.61, 0.3, r), -10), (0, thump(170, 75, 0.02, 0.12), -5))
@snd('hurt', 5, -15, send=0.08, pr=3, vary=0.04, bal=0.7)
def _(t, r):
    grunt = S(f'c1/{["hurt_04", "hurt_03", "hurt_05", "grunt_05", "grunt_04"][t]}', rate=[0.82, 0.85, 0.8, 0.78, 0.72][t], dur=0.4, hi=3200, fade=0.12)
    return at((0, S(f'ken/punch_heavy_00{t}', pk=True, dur=0.34)), (0, S(f'mud/mud_{[24, 11, 8, 15, 6][t]:02d}', pk=True, dur=0.16), -7), (0, thump(110, 38, 0.04, 0.34, g=2.6), 0), (0.03, grunt, -11), (0.002, S('rpg/chain_03', dur=0.2, rate=0.9, skip=0.05 * t), -20))
@snd('heart', 2, -21, pr=2, vary=0.01, speak=2.4)
def _(t, r): return at((0, thump(74, 40, 0.03, 0.2, g=3.2)), (0.0, lp(noise(r, 0.05), 300) * env(int(0.05 * SR), 0.004, 0.04), -8), (0.21, thump(64, 36, 0.03, 0.24, g=3), -4))
@snd('perfect', 3, -17, send=0.4, pr=2, vary=0.01)
def _(t, r):
    f = 1046.5 * semi([0, 2, 3][t])
    return at((0, whoosh(r, 0.3, (500, 4200, 1500), 0.7, 0.35, 2), -6), (0.03, struck('bell', f, 1.3, r, det=0.002, bright=0.85, soft=0.001), 0), (0.03, struck('glass', f * 2, 0.8, r, det=0.003), -10), (0.0, rev(struck('plate', f * 1.5, 0.2, r)), -14))
@snd('dash', 5, -27, send=0.06, pr=1)
def _(t, r):
    return at((0, whoosh(r, 0.26, (260, 1300 + 130 * t, 380), 0.85, 0.35, 1.8)), (0, S(f'kr/cloth{1 + t % 4}', pk=True, dur=0.22, rate=1.15, lo=120), -4), (0.0, S(f'ken/footstep_carpet_00{t}', rate=0.8), -6), (0.02, S('rpg/chain_02', dur=0.12, rate=1.1, skip=0.03 * t), -24))
@snd('land', 4, -28, send=0.06, pr=0, bal=0.4)
def _(t, r): return at((0, S(f'kr/footstep0{t}', rate=0.8)), (0, S(f'ken/soft_medium_00{t}'), -4), (0.01, S(f'kr/cloth{1 + t}', pk=True, dur=0.2), -10))

# -------------------------------------------------------------- footsteps ---
def cloth(r): return S(f'kr/cloth{r.integers(1, 5)}', pk=True, dur=0.14, rate=r.uniform(1.0, 1.4), lo=300)
@snd('step_stone', 8, -37, send=0.22, pr=0, vary=0.07, bal=0.4)
def _(t, r): return at((0, S(f'kr/footstep0{t % 10}', rate=r.uniform(0.95, 1.1), lo=70)), (0.004, S(f'ken/generic_light_00{t % 5}', rate=1.3, dur=0.06), -14), (0.012, grains(r, [S('bfh/bfh1_rock_hit_01')], 3, 0.06, (1.2, 2.2), (-28, -18))), (0.02, cloth(r), -20))
@snd('step_dirt', 6, -39, pr=0, vary=0.08, bal=0.45)
def _(t, r): return at((0, S(f'ken/footstep_grass_00{t % 5}', dur=0.22, lo=90)), (0, S(f'ken/soft_medium_00{t % 5}', rate=1.1), -5), (0.02, cloth(r), -18))
@snd('step_water', 6, -33, send=0.2, pr=0, vary=0.08)
def _(t, r): return at((0, S(f'm2/footstep_wet_0{1 + t % 3}', pk=True, rate=r.uniform(0.95, 1.15))), (0.005, S(f'water/splash_{[9, 10, 6, 14, 2, 15][t]:02d}', dur=0.25, rate=r.uniform(1.0, 1.3), pk=True), -7))
@snd('step_ash', 5, -38, pr=0, vary=0.08, bal=0.4)
def _(t, r): return at((0, S(f'ken/footstep_snow_00{t}', lo=120, rate=1.1)), (0, S(f'ken/soft_medium_00{t}'), -9))

# Round 227: snow that gives, a board that knocks, and water to the shin: the leg goes in, the water closes, the leg comes out.
@snd('step_snow', 6, -36, pr=0, vary=0.07, bal=0.3)
def _(t, r): return at((0, S(f'ken/footstep_snow_00{t % 5}', lo=90, hi=8000, rate=r.uniform(0.82, 0.95))), (0.02, grains(r, [bp(noise(r, 0.012), 900, 3600) * env(int(0.012 * SR), 0.001, 0.006)], 12, 0.13, (0.7, 1.4), (-24, -13)), -2), (0, S(f'ken/soft_medium_00{t % 5}', rate=0.9), -6))
@snd('step_wood', 6, -35, send=0.1, pr=0, vary=0.06, bal=0.4)
def _(t, r): return at((0, S(f'ken/footstep_wood_00{t % 5}', rate=r.uniform(0.85, 1.0), dur=0.22)), (0, struck('wood', 118 + 9 * t, 0.12, r), -7), (0.03, S(f'kr/creak{1 + t % 3}', dur=0.14, rate=1.2, fade=0.08), -21 if t % 3 else -13), (0.02, cloth(r), -18))
@snd('wade', 8, -30, send=0.16, pr=0, vary=0.08)
def _(t, r):
    inn = S(f'water/splash_{[9, 10, 6, 14, 2, 15, 9, 6][t]:02d}', dur=0.34, rate=r.uniform(0.7, 0.9), pk=True, hi=5200, fade=0.16); out = S(f'm2/footstep_wet_0{1 + t % 3}', pk=True, rate=r.uniform(1.05, 1.25), dur=0.2)
    slosh = bp(noise(r, 0.3), 260, 1500)[: int(0.3 * SR)] * np.sin(np.linspace(0, np.pi, int(0.3 * SR))) ** 2
    return at((0, inn), (0, thump(150, 70, 0.02, 0.1), -9), (0.04, slosh, -10), (0.15, out, -8), (0.17, grains(r, [S('water/bubble_02', dur=0.06, rate=1.7)], 4, 0.16, (0.8, 1.7), (-26, -16))))

# ------------------------------------------------------------ gore, bodies ---
WET = ['water/slime_02', 'water/slime_05', 'water/slime_08', 'water/slime_13', 'water/slime_16', 'mud/mud_03', 'mud/mud_05', 'mud/mud_07', 'mud/mud_19', 'mud/mud_18']
@snd('splat', 7, -23, send=0.08, pr=1, vary=0.08, bal=0.55)
def _(t, r):
    return at((0, S(WET[t], pk=True, dur=0.4, rate=r.uniform(0.75, 0.95))), (0, S(f'mud/mud_{[10, 12, 14, 16, 17, 20, 4][t]:02d}', pk=True, dur=0.3, rate=0.9), -5), (0, thump(120, 46, 0.03, 0.18), -5), (0.08, grains(r, [S('mud/mud_22', dur=0.08), S('mud/mud_11', dur=0.08), S('water/slime_12', dur=0.08)], 9, 0.45, (0.9, 1.7), (-24, -10))))
@snd('kill', 7, -17, send=0.10, pr=2, vary=0.06, bal=0.7)
def _(t, r):
    crack = at((0, S(f'wm/wood_breaking_0{1 + t % 2}', rate=r.uniform(0.75, 1.0), dur=0.25)), (0.02, S(f'c1/eat_0{3 + t % 2}', pk=True, dur=0.12, rate=0.7), -4))
    return at((0, S(f'ken/punch_heavy_00{t % 5}', pk=True, dur=0.3)), (0, S(WET[(t * 3) % 10], pk=True, dur=0.45, rate=0.8), -3), (0.008, crack, -6), (0, thump(125, 40, 0.04, 0.3, g=2.6), -1), (0.1, grains(r, [S('mud/mud_22', dur=0.08), S('mud/mud_08', dur=0.1)], 8, 0.4, (0.8, 1.5), (-26, -13))))
@snd('pop', 5, -20, send=0.08, pr=1, bal=0.6)
def _(t, r): return at((0, S(f'm1/plop_0{1 + t % 2}', rate=r.uniform(0.6, 0.85))), (0.004, S(WET[t + 3], pk=True, dur=0.35, rate=0.85), -2), (0, thump(230, 55, 0.045, 0.2), -2), (0.04, grains(r, [S('water/bubble_02', dur=0.08), S('mud/mud_11', dur=0.08)], 7, 0.4, (0.9, 1.8), (-22, -10))))
def bonebits(r): return [struck('bone', r.uniform(500, 1500), r.uniform(0.04, 0.1), r, det=0.06) for _ in range(9)] + [S(f'wm/wood_hit_0{i}', dur=0.1, rate=1.5) for i in (1, 3, 6, 7)]
@snd('clatter', 6, -25, send=0.16, pr=1, bal=0.3)
def _(t, r): return at((0, grains(r, bonebits(r), 16 + 2 * t, 0.65, (0.8, 1.3), (-16, 0), lambda u: u ** 1.5)), (0, S(f'wm/wood_falling_0{1 + t % 5}', rate=1.2, dur=0.5), -9))
@snd('drip', 6, -28, send=0.7, pr=0, vary=0.1)
def _(t, r):
    f = r.uniform(700, 1500); n = int(0.09 * SR); tt = np.arange(n) / SR; y = np.sin(PI2 * np.cumsum(f * (1 + 0.9 * (tt / 0.09) ** 2)) / SR) * np.exp(-tt * 55)
    return at((0, y), (0, bp(noise(r, 0.01), 2000, 9000), -14), (0.06, S(f'water/bubble_0{1 + t % 3}', dur=0.12, rate=1.6), -18))
@snd('ash', 3, -20, send=0.25, pr=1)
def _(t, r):
    fire = bp(noise(r, 1.5, -3), 200, 5000) * curve(int(1.5 * SR), (0, 0), (0.06, 1), (0.3, 0.5), (1, 0))
    return at((0, fire), (0, crackle(r, 1.4, 70), -6), (0, S(f'rpg/spell_fire_0{3 + t}', dur=1.2, fade=0.4), -5), (0.1, S('ken/footstep_snow_002', rate=0.6), -14))
@snd('burn', 4, -18, send=0.18, pr=2)
def _(t, r):
    n = int(1.7 * SR); roar = swept(noise(r, 1.7, -4), np.exp(curve(200, (0, math.log(200)), (0.12, math.log(900)), (1, math.log(260)))), 1.2) * curve(n, (0, 0), (0.05, 1), (0.35, 0.55), (1, 0)) * (1 + 0.3 * lp(noise(r, 1.7), 14))
    return at((0, norm(roar)), (0, S(f'rpg/spell_fire_0{[1, 2, 6, 4][t]}', fade=0.3), -3), (0.03, crackle(r, 1.5, 55), -7), (0, thump(110, 45, 0.05, 0.3), -4))

# ------------------------------------------------------------- breakables ---
def splinters(r): return [S(f'wm/wood_cracking_0{i}') for i in (1, 2, 3, 4)] + [S(f'wm/wood_hit_0{i}', dur=0.12, rate=1.6) for i in (1, 2, 6)]
@snd('break', 6, -23, send=0.14, pr=1, bal=0.6)  # wood
def _(t, r): return at((0, S(f'ken/plank_medium_00{t % 5}', rate=0.95, dur=0.3)), (0, S(f'wm/wood_breaking_0{1 + t % 2}', rate=r.uniform(0.8, 1)), -2), (0.015, S(f'bfh/bfh1_wood_breaking_0{1 + t % 4}', pk=True), -4), (0, thump(120, 50, 0.03, 0.2), -3), (0.06, grains(r, splinters(r), 10, 0.45, (0.8, 1.5), (-22, -8))))
@snd('break_stone', 5, -22, send=0.18, pr=1, bal=0.6)
def _(t, r): return at((0, S(f'ken/mining_00{t}', pk=True, dur=0.4, lo=60)), (0, S(f'bfh/bfh1_rock_breaking_0{1 + t % 3}', pk=True, dur=0.6), -4), (0, struck('stone', r.uniform(260, 380), 0.09, r), -4), (0, thump(110, 42, 0.035, 0.25), -2), (0.07, grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.15, pk=True) for i in (3, 4, 6, 8)], 12, 0.6, (0.8, 1.5), (-20, -6))))
@snd('break_pot', 5, -23, send=0.16, pr=1, bal=0.6)
def _(t, r): return at((0, S(f'bfh/bfh1_breaking_0{1 + t % 3}', pk=True, rate=0.9)), (0, S(f'shop/ceramic bowl {1 + t}', pk=True, dur=0.25, rate=0.85, lo=200), -4), (0, struck('stone', r.uniform(700, 1000), 0.07, r), -6), (0, thump(140, 60, 0.03, 0.14), -5), (0.05, grains(r, [struck('stone', q, 0.06, r) for q in (1800, 2400, 3100, 3900)], 12, 0.4, (0.8, 1.4), (-20, -8))))
@snd('break_glass', 5, -24, send=0.3, pr=1, bal=0.25)
def _(t, r): return at((0, S(f'vsco/glass_break{["", "2", "3", "5", "7"][t]}', pk=True, dur=1.0, fade=0.3)), (0, S(f'bfh/bfh1_glass_breaking_0{1 + t}', pk=True), -5), (0.12, S(f'bfh/bfh1_glass_falling_0{1 + t % 4}'), -8))
@snd('break_iron', 4, -23, send=0.2, pr=1, bal=0.6)
def _(t, r): return at((0, S(f'bfh/bfh1_metal_falling_0{1 + t}', pk=True)), (0, struck('plate', r.uniform(380, 520), 0.5, r), -5), (0, S(f'ken/plate_heavy_00{t}', pk=True, dur=0.3), -3), (0.1, S('rpg/chain_03', dur=0.5), -10))

# -------------------------------------------------------- what monsters throw ---
@snd('eshot', 6, -25, send=0.12, pr=1, vary=0.08)
def _(t, r): return at((0, whoosh(r, 0.22, (1500, 700, 300), 0.7, 0.12, 1.3)), (0, S(f'c1/spit_0{1 + t % 3}', pk=True, dur=0.2, rate=0.8), -6), (0, thump(260, 90, 0.05, 0.14), -5))
@snd('eshot_bone', 4, -25, send=0.12, pr=1, vary=0.08)
def _(t, r): return at((0, whoosh(r, 0.24, (500, 2200, 900), 0.6, 0.3, 1.6, flutter=0.4)), (0, struck('bone', 900 + 90 * t, 0.06, r), -5), (0, S('wm/wood_cracking_02', rate=0.9), -10))
@snd('eshot_fire', 4, -24, send=0.12, pr=1, vary=0.08)
def _(t, r): return at((0, whoosh(r, 0.36, (300, 1400, 500), 1.0, 0.18, 1.3)), (0, S(f'rpg/spell_fire_0{[6, 1, 2, 6][t]}', pk=True, dur=0.35, rate=1.1 + 0.1 * t, fade=0.15), -4), (0, crackle(r, 0.3, 80), -12))
@snd('eshot_holy', 4, -25, send=0.3, pr=1, vary=0.03)
def _(t, r): return at((0, whoosh(r, 0.24, (2200, 5200, 2600), 0.5, 0.2, 1.5), -5), (0, struck('bell', 520 * semi([0, 3, 5, 7][t]), 0.45, r, soft=0.003), -3))
@snd('eshot_water', 4, -24, send=0.18, pr=1, vary=0.08)
def _(t, r): return at((0, S(f'water/splash_{[9, 10, 2, 14][t]:02d}', pk=True, dur=0.25)), (0, S(f'water/bubble_0{1 + t % 3}', dur=0.2, rate=0.8), -5), (0, whoosh(r, 0.2, (900, 2200, 700), 0.8, 0.2, 1.4), -8))
@snd('eshot_iron', 4, -24, send=0.14, pr=1, vary=0.06)
def _(t, r): return at((0, whoosh(r, 0.2, (900, 3800, 1600), 0.5, 0.25, 1.6)), (0, struck('iron', 1500 + 160 * t, 0.2, r), -8), (0, S(f'ken/metal_light_00{t}', dur=0.1), -9))
@snd('mswing', 6, -28, send=0.08, pr=1, vary=0.08)
def _(t, r): return at((0, whoosh(r, 0.27, (240, 1100 + 150 * (t % 3), 320), 0.8, 0.45, 2.4)), (0, S(f'air/swish {1 + t}', rate=0.75, dur=0.4), -5), (0.02, S(f'c1/{["grunt_01", "grunt_02", "misc_04", "misc_09", "grunt_05", "misc_02"][t]}', rate=0.8, dur=0.25, hi=1800), -13))
@snd('mslam', 6, -20, send=0.2, pr=2, vary=0.06, bal=0.65)
def _(t, r): return at((0, S(f'bfh/bfh1_hit_0{[1, 2, 3, 6, 7, 8][t]}', pk=True, dur=0.4, rate=0.85)), (0, S(f'ken/mining_00{t % 5}', pk=True, dur=0.35, rate=0.85, lo=40), -3), (0, thump(95, 32, 0.05, 0.5, g=3), 1), (0.05, grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.15, pk=True) for i in (3, 4, 6, 8)], 14, 0.7, (0.7, 1.4), (-24, -9))), (0.01, lp(noise(r, 0.5, -4), 900) * env(int(0.5 * SR), 0.01, 0.5), -10))
@snd('mcast', 5, -27, send=0.3, pr=1, vary=0.05)
def _(t, r):
    n = int(0.5 * SR); y = swept(noise(r, 0.5, -2), np.exp(curve(200, (0, math.log(400)), (1, math.log(2600)))), 0.5) * curve(n, (0, 0), (0.75, 1), (1, 0))
    return at((0, norm(y)), (0, S(f'c2/{["human_01", "human_05", "human_06", "breath_02", "human_08"][t]}', rate=0.6, dur=0.55, fade=0.25, hi=5000), -7), (0.3, struck('plate', 330 + 40 * t, 0.45, r, soft=0.02), -14))

# --- round 269: a foe's blow by what it holds, and the attacks that had been silent (chains, beams, rings that roll outward) ---
@snd('mblade', 5, -26, send=0.14, pr=1, vary=0.06)  # iron with an edge
def _(t, r): return at((0, whoosh(r, 0.26, (420, 3000 + 260 * (t % 3), 700), 0.55, 0.42, 2.6)), (0, S(f'air/swish {1 + t}', rate=0.85, dur=0.32), -6), (0.03, struck('iron', 760 + 90 * t, 0.42, r, soft=0.012), -9), (0.03, S(f'knife/{["big knife - unsheath 1", "big knife - unsheath 2"][t % 2]}', dur=0.22, lo=1500, rate=0.8, fade=0.12), -12))
@snd('mclub', 5, -25, send=0.12, pr=1, vary=0.06, speak=0.15)  # something long and heavy brought round
def _(t, r): return at((0, whoosh(r, 0.36, (180, 780 + 70 * t, 240), 1.0, 0.5, 2.0)), (0, S(f'air/swish {1 + t}', rate=0.55, dur=0.5), -4), (0.05, S(f'wm/wood_cracking_02', rate=0.75 + 0.06 * t, dur=0.2), -12), (0.12, thump(150, 60, 0.04, 0.2), -7))
@snd('mclaw', 6, -26, send=0.08, pr=1, vary=0.08)  # claws, teeth, a beak
def _(t, r): return at(*[(0.028 * i, whoosh(r, 0.09, (900, 3300 - 300 * i, 1100), 0.6, 0.35, 3), -1 - 1.5 * i) for i in range(3)], (0.05, S(WET[t % 4], pk=True, dur=0.12, rate=1.35), -8), (0.05, S(f'c1/{["grunt_01", "misc_04", "grunt_05", "misc_09", "grunt_02", "misc_02"][t]}', rate=1.25, dur=0.18, hi=4000), -9))
@snd('mlash', 5, -24, send=0.18, pr=1, vary=0.06)  # cords and small chains
def _(t, r): return at((0, whoosh(r, 0.2, (400, 3200, 1100), 0.7, 0.8, 2.6), -4), (0.16, hp(noise(r, 0.05), 800) * env(int(0.05 * SR), 0.0005, 0.02), -1), (0.15, S(f'rpg/chain_0{1 + t % 3}', pk=True, dur=0.26, rate=1.05), -5), (0.16, thump(200, 80, 0.015, 0.1), -4))
@snd('hookthrow', 4, -21, send=0.25, pr=2, vary=0.04)  # a chain runs out and snaps tight
def _(t, r): return at((0, whoosh(r, 0.3, (300, 1900, 900), 0.8, 0.6, 2), -5), (0, grains(r, [struck('iron', q, 0.05, r) for q in (620, 780, 940, 1180)], 11, 0.26, (0.9, 1.15), (-10, -2), lambda u: u)), (0, S(f'rpg/chain_0{1 + t % 3}', rate=1.15, dur=0.35), -4), (0.28, S(f'ken/plate_light_00{t}', pk=True, dur=0.25), -2), (0.28, struck('iron', 430 + 40 * t, 0.5, r), -5), (0.28, thump(150, 60, 0.03, 0.18), -4))
@snd('mbeam', 4, -21, send=0.35, pr=2, vary=0.03)  # a line of light burns across the floor
def _(t, r):
    f = 330 * semi([0, 1, 3, -2][t]); n = int(0.5 * SR); y = np.sin(PI2 * f * T(0.5)) + 0.7 * np.sin(PI2 * f * 1.503 * T(0.5)) + 0.45 * np.sin(PI2 * f * 2.76 * T(0.5))
    return at((0, rough(y, r, 46, 0.8) * env(n, 0.006, 0.34), -4), (0, hp(noise(r, 0.5), 1700) * env(n, 0.003, 0.26), -6), (0, whoosh(r, 0.4, (4200, 1500, 500), 0.8, 0.08, 1.3), -3), (0, thump(170, 60, 0.03, 0.2), -4), (0.04, crackle(r, 0.4, 80), -13))
@snd('roll_stone', 3, -20, send=0.3, pr=2, vary=0.04, speak=0.25)  # the floor lifts in a ring and runs outward
def _(t, r): return at((0, S(f'ken/mining_00{t}', pk=True, rate=0.7), -2), (0, thump(98, 36, 0.06, 0.6, g=3)), (0, whoosh(r, 1.0, (420, 900, 260), 1.1, 0.12, 1.2), -5), (0, grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.18, pk=True) for i in (3, 4, 6, 8)], 26, 1.0, (0.7, 1.3), (-16, -3), lambda u: u ** 0.9)))
@snd('roll_bone', 3, -20, send=0.25, pr=2, vary=0.04)  # a wave of bones stands up and falls, outward
def _(t, r): return at((0, thump(110, 42, 0.05, 0.4, g=2.6), -2), (0, grains(r, [struck('bone', q, 0.1, r, det=0.05) for q in (300, 380, 480, 640, 880, 1080)], 34, 0.95, (0.8, 1.25), (-13, -1), lambda u: u ** 0.95)), (0, whoosh(r, 0.9, (500, 1300, 400), 1.0, 0.15, 1.2), -9), (0, S(f'wm/wood_breaking_0{1 + t % 2}', rate=0.75), -5))
@snd('roll_bell', 4, -19, send=0.5, pr=2, vary=0.01, fade=0.3)  # one stroke, and the air goes out in a ring
def _(t, r): f = [246.9, 261.6, 220, 233.1][t]; return at((0, struck('bell', f, 1.7, r, det=0.004, soft=0.001)), (0, struck('bell', f / 2, 1.5, r, det=0.004), -4), (0, S(f'ken/bell_heavy_00{t}', dur=0.4, fade=0.2), -8), (0, whoosh(r, 0.9, (1600, 700, 260), 1.0, 0.1, 1.2), -8), (0, thump(120, 46, 0.05, 0.35), -3))
@snd('roll_fire', 3, -20, send=0.2, pr=2, vary=0.04)  # fire or blood driven outward along the floor
def _(t, r): return at((0, S(f'rpg/spell_fire_0{[6, 1, 5][t]}', pk=True, rate=0.8, dur=0.9, fade=0.5), 0), (0, whoosh(r, 0.95, (700, 1300, 300), 1.1, 0.12, 1.2), -2), (0.05, crackle(r, 0.8, 80, 900, 7000), -11), (0, thump(110, 40, 0.05, 0.4), -2))
@snd('mblink', 4, -23, send=0.35, pr=1, vary=0.05)  # drawn in, gone, and there again
def _(t, r): return at((0, rev(whoosh(r, 0.24, (2600, 900, 400), 0.7, 0.2, 1.8)), -1), (0.22, S(f'c2/breath_02', rate=0.8 + 0.08 * t, dur=0.3, fade=0.2, hi=5000), -8), (0.22, whoosh(r, 0.24, (500, 1700, 700), 0.9, 0.15, 1.4), -3), (0.22, thump(190, 80, 0.03, 0.14), -5))

# ------------------------------------------- what comes down, by what it is made of ---
@snd('land_blood', 4, -21, send=0.12, pr=2, bal=0.6)
def _(t, r): return at((0, S(WET[t], pk=True, rate=0.65)), (0, S(f'water/splash_0{[2, 3, 9, 5][t]}', pk=True, dur=0.5, rate=0.7), -4), (0, thump(100, 36, 0.05, 0.4, g=2.6)))
@snd('land_bone', 4, -21, send=0.18, pr=2, bal=0.6)
def _(t, r): return at((0, grains(r, [struck('bone', q, 0.12, r, det=0.05) for q in (280, 360, 460, 620, 840)], 12, 0.35, (0.8, 1.2), (-12, 0), lambda u: u ** 2.4)), (0, S(f'wm/wood_breaking_0{1 + t % 2}', rate=0.7), -3), (0, thump(105, 38, 0.05, 0.4, g=2.6)))
@snd('land_iron', 4, -21, send=0.25, pr=2, bal=0.6)
def _(t, r): return at((0, S(f'wm/metal_hit_0{1 + t}', rate=0.7), -2), (0, struck('iron', 210 + 26 * t, 1.1, r, bright=0.8), -5), (0, S(f'ken/plate_heavy_00{t}', pk=True, rate=0.8), -2), (0, thump(100, 36, 0.05, 0.4, g=2.6)))
@snd('land_fire', 4, -20, send=0.15, pr=2, bal=0.6)
def _(t, r): return at((0, S(f'bang/{["cannon_02", "bang_03", "bang_07", "cannon_01"][t]}', rate=0.9, dur=0.8, fade=0.4), -2), (0, S(f'rpg/spell_fire_0{[2, 4, 6, 1][t]}', pk=True, fade=0.3), -3), (0.03, crackle(r, 1.0, 70), -9), (0, thump(100, 34, 0.06, 0.45, g=2.8)))
@snd('land_holy', 4, -21, send=0.45, pr=2, bal=0.35)
def _(t, r):
    f = 261.6 * semi([0, 3, 5, 7][t]); return at((0, struck('bell', f, 1.8, r, det=0.003, soft=0.002)), (0, struck('bell', f / 2, 1.4, r, det=0.003), -4), (0, whoosh(r, 0.5, (5000, 2500, 900), 0.8, 0.08, 1.2), -8), (0, thump(110, 42, 0.05, 0.35), -2))
@snd('land_water', 4, -20, send=0.2, pr=2, bal=0.6)
def _(t, r): return at((0, S(f'water/splash_{[3, 5, 12, 4][t]:02d}', pk=True, rate=0.7)), (0, S(f'water/splash_{[1, 7, 13, 8][t]:02d}', pk=True, rate=0.85), -5), (0, thump(95, 36, 0.06, 0.4, g=2.4), -1), (0.2, grains(r, [S('water/bubble_01', dur=0.1), S('water/splash_10', dur=0.1)], 9, 0.7, (0.8, 1.5), (-24, -12))))
@snd('land_stone', 4, -20, send=0.2, pr=2, bal=0.6)
def _(t, r): return at((0, S(f'ken/mining_00{t}', pk=True, rate=0.8)), (0, S(f'bfh/bfh1_rock_breaking_0{1 + t % 3}', pk=True, rate=0.75), -3), (0, thump(92, 32, 0.06, 0.5, g=3)), (0.06, grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.2, pk=True) for i in (3, 4, 6, 8)], 16, 0.9, (0.6, 1.3), (-20, -5))))
@snd('land_spirit', 4, -22, send=0.5, pr=2, bal=0.35)
def _(t, r):
    v = S(f'c1/scream_0{1 + t % 2}', rate=0.55, dur=0.8, fade=0.5, hi=3000); return at((0, rev(whoosh(r, 0.5, (400, 2600, 900), 0.7, 0.3, 1.8)), -3), (0, v, -9), (0, struck('glass', 220 + 25 * t, 0.9, r, soft=0.01), -8), (0, thump(120, 40, 0.06, 0.4), -1))
@snd('land_wax', 3, -23, send=0.12, pr=2, bal=0.6)
def _(t, r): return at((0, S(f'mud/mud_{[4, 14, 18][t]:02d}', pk=True, rate=0.6)), (0, S(f'water/slime_{[9, 15, 13][t]:02d}', pk=True, rate=0.65), -3), (0, thump(115, 45, 0.05, 0.3)))

def K(x, *p): k = curve(len(x), *p); return x * (k if x.ndim == 1 else k[:, None])  # a level that changes on the way
# Round 277: how rares and elites fall (END in index.html): a body comes down, by what it is made of; then what it wore.
@snd('down_flesh', 4, -20, send=0.16, pr=2, vary=0.05, bal=0.6, speak=0.45)  # a heavy body, cloth and all
def _(t, r): return at((0, S(f'mud/mud_{[14, 5, 9, 12][t]:02d}', rate=0.62, dur=0.5, fade=0.2), -3), (0, thump(120, 44, 0.05, 0.34, g=2.6), 0), (0.01, S(f'ken/footstep_grass_00{t}', rate=0.55), -4), (0.0, S('shop/course fabric 1', dur=0.4, lo=300, rate=0.8 + 0.06 * t, fade=0.2), -6), (0.11, S(f'mud/mud_{[9, 12, 14, 5][t]:02d}', rate=0.9, dur=0.25, fade=0.1), -11))
@snd('down_iron', 4, -19, send=0.22, pr=2, vary=0.05, bal=0.5, speak=0.35)  # a harness hits the stones and goes on settling
def _(t, r): return at((0, S(f'ken/plate_heavy_00{t}', pk=True, rate=0.72), 0), (0, S(f'bfh/bfh1_metal_falling_0{1 + t}', pk=True, rate=0.8), -3), (0, struck('plate', [212, 236, 198, 224][t], 0.5, r), -7), (0, thump(112, 42, 0.05, 0.34, g=2.6), -2), (0.17, S(f'ken/plate_heavy_00{(t + 2) % 5}', pk=True, rate=1.05, dur=0.25), -9), (0.31, S(f'ken/plate_heavy_00{(t + 3) % 5}', pk=True, rate=1.3, dur=0.2), -14))
@snd('down_stone', 4, -19, send=0.24, pr=2, vary=0.05, bal=0.6, speak=0.4)
def _(t, r): return at((0, S(f'ken/mining_00{t}', rate=0.55, lo=40), 0), (0, S(f'bfh/bfh1_rock_breaking_0{1 + t % 3}', pk=True, rate=0.7, dur=0.8, fade=0.3), -2), (0, thump(118, 36, 0.06, 0.45, g=3), 0), (0.16, S(f'ken/mining_00{(t + 2) % 5}', rate=1.0, dur=0.3, fade=0.1), -10), (0.3, S(f'ken/mining_00{(t + 3) % 5}', rate=1.25, dur=0.25, fade=0.1), -14))
@snd('down_wood', 3, -20, send=0.18, pr=2, vary=0.05, bal=0.6, speak=0.35)
def _(t, r): return at((0, S(f'wm/wood_hit_0{5 + t}', rate=0.55), 0), (0, S(f'wm/wood_falling_0{1 + t}', rate=0.75, dur=0.7, fade=0.3), -3), (0, thump(120, 44, 0.05, 0.3, g=2.6), -2), (0.02, S(f'ken/footstep_grass_00{t}', rate=0.7), -8))
@snd('down_cloth', 3, -23, send=0.3, pr=2, vary=0.05, bal=0.4)  # nothing much was in it
def _(t, r): return at((0, S('shop/course fabric 1', dur=0.5, rate=0.7 + 0.08 * t, fade=0.25), 0), (0, whoosh(r, 0.4, (900, 420, 200), 1, 0.2, 1.4), -4), (0.05, thump(100, 52, 0.05, 0.2), -6), (0.06, S(f'ken/footstep_snow_00{t}', rate=0.6), -7))
@snd('sinkin', 3, -22, send=0.2, pr=1, vary=0.05, bal=0.5, fade=0.3, speak=0.4)  # flesh or wax lets go and runs
def _(t, r): n = [5, 9, 12][t]; return at((0, K(S(f'mud/mud_{n:02d}', rate=0.42, dur=0.9, fade=0.4), (0, 0.4), (0.3, 1), (1, 0.2)), 0), *[(0.1 + 0.13 * i, S(f'water/bubble_0{1 + (i + t) % 3}', dur=0.14, rate=0.55 + 0.09 * ((i * 5 + t) % 4)), -7 - i) for i in range(6)], (0.05, lp(whoosh(r, 0.9, (700, 380, 200), 1, 0.3, 1.2), 900), -8))
@snd('crownspin', 4, -24, send=0.35, pr=2, vary=0.04, bal=0.2, fade=0.2)  # a ring of metal dances on the stones, faster and lower, and lies still
def _(t, r):
    f = [1180, 1040, 1320, 930][t]; L, x, gap = [], 0.0, 0.17
    while gap > 0.014: L.append((x, struck('iron', f * r.uniform(0.985, 1.015), 0.28, r, bright=1.1), -min(16, len(L) * 0.75))); x += gap; gap *= 0.84
    return at(*L, (x, struck('iron', f * 0.75, 0.5, r), -9))
@snd('ashrise', 3, -21, send=0.3, pr=2, vary=0.05, bal=0.4, fade=0.3)  # fire runs along a body from one end to the other
def _(t, r): return at((0, K(S(f'rpg/spell_fire_0{[4, 3, 1][t]}', rate=0.72, dur=1.3, fade=0.5), (0, 0.4), (0.25, 1), (1, 0.1)), 0), (0, whoosh(r, 1.1, (380, 1900, 800), 1, 0.45, 1.3), -4), (0.05, crackle(r, 1.3, 95), -7), (0.9, S('ken/footstep_snow_002', rate=0.55), -10))
@snd('cordsnap', 4, -22, send=0.2, pr=2, vary=0.06, bal=0.4)  # a chain, a cord or a thread gives
def _(t, r): return at((0, whoosh(r, 0.09, (2600, 1500, 700), 1, 0.1, 1.5), -2), (0, struck('plate', [620, 700, 560, 760][t], 0.16, r), -4), (0.0, S(f'ken/plank_medium_00{t}', pk=True, rate=1.5, dur=0.12), 0), (0.05, K(whoosh(r, 0.3, (400, 1300, 500), 0.8, 0.3, 1.4, flutter=0.7), (0, 1), (1, 0)), -9))
