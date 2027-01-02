# Menus, loot, doors, stone, water, weather, and the far-off things a place
# makes when nobody is near.
from kit import *
from players import note, held, chord
from book import snd
from voices import breathy, rattle, hiss
def soft(x, f=5000): return lp(x, f)

# --- menus: paper, leather, bone and small iron, never a beep ---
@snd('tap', 4, -34, pr=0, vary=0.03, fade=0.02, speak=1.6)
def _(t, r): return at((0, S(f'book/softcover tap {1 + t % 2}', dur=0.09, lo=250, hi=6500)), (0, struck('bone', 620 + 30 * t, 0.035, r), -8), (0, thump(260, 150, 0.01, 0.04), -8))
@snd('open', 3, -30, pr=0, vary=0.03)  # a page comes up
def _(t, r): return at((0, S(['kr/bookopen', 'kr/bookflip2', 'kr/bookflip3'][t], dur=0.45, lo=160, hi=7500, fade=0.2)), (0.02, whoosh(r, 0.22, (300, 1100, 500), 0.8, 0.3, 1.6), -10), (0.05, thump(170, 90, 0.02, 0.08), -9))
@snd('close', 3, -31, pr=0, vary=0.03, speak=1.2)
def _(t, r): return at((0, S(['kr/bookclose', 'kr/bookplace2', 'kr/bookplace3'][t], dur=0.35, hi=6000, fade=0.15)), (0, thump(150, 80, 0.015, 0.09), -6))
@snd('page', 5, -32, pr=0, vary=0.04)
def _(t, r): return S(['book/page turn 1', 'book/page turn 2', 'book/page turn 3', 'kr/bookflip1', 'book/riffle turn page 1'][t], dur=0.4, lo=300, hi=8500, fade=0.15)
@snd('toggle', 3, -32, pr=0, vary=0.02)
def _(t, r): return at((0, S(f'mech/click button {1 + t}', dur=0.1, lo=300, hi=7000)), (0, struck('iron', 900, 0.05, r), -10))
@snd('deny', 3, -27, pr=1, vary=0.02, bal=0.4, speak=1.6)
def _(t, r): return at((0, struck('wood', 150, 0.12, r)), (0.09, struck('wood', 128, 0.16, r), -1), (0, S('ken/wood_heavy_002', dur=0.12, hi=2500), -5), (0.09, S('ken/wood_heavy_003', dur=0.12, hi=2500), -5))
@snd('equip', 5, -25, pr=1, vary=0.04)  # cloth and buckles
def _(t, r): return at((0, S(f'kr/cloth{1 + t % 4}', dur=0.4, fade=0.15)), (0.05, S(f'kr/{["belthandle1", "belthandle2", "clothbelt", "handlesmallleather", "dropleather"][t]}', dur=0.4, fade=0.15), -2), (0.1, S(f'ken/metal_light_00{t}', dur=0.15), -10))
@snd('equip_iron', 4, -24, pr=1, vary=0.04)
def _(t, r): return at((0, S(f'kr/drawknife{1 + t % 3}', dur=0.4, lo=700, fade=0.2)), (0.1, S('kr/metallatch', dur=0.3), -3), (0, S('kr/handlesmallleather2', dur=0.3), -6), (0.1, thump(190, 90, 0.02, 0.08), -8))
@snd('quest', 3, -21, send=0.3, pr=2, vary=0.005)  # a deed done
def _(t, r): return at((0, S('kr/bookplace1', dur=0.2), -6), *[(0.0 + 0.1 * i, note('harp', 62 + q, 1.6, r=1), -2 - i) for i, q in enumerate([(0, 7, 12), (0, 5, 12), (0, 7, 14)][t])], (0.2, struck('bell', 587, 1.4, r, det=0.002), -9))
@snd('quest_new', 3, -23, send=0.25, pr=2, vary=0.005)
def _(t, r): return at((0, S('book/page turn 2', dur=0.35, hi=7000, fade=0.15), -5), (0.06, S(f'book/pen writing {1 + t}', dur=0.55, lo=400, hi=8000, fade=0.2), -8), (0.08, note('harp', [57, 55, 60][t], 1.4, r=1), -1), (0.2, note('harp', [64, 62, 67][t], 1.4, r=1), -3))
@snd('buy', 4, -22, pr=2, vary=0.03)
def _(t, r): return at((0, S(f'kr/{["handlecoins", "handlecoins2"][t % 2]}', dur=0.45, fade=0.15)), (0.12, S(f'rpg/item_coins_0{1 + t}', dur=0.4, fade=0.15), -3), (0.02, S('kr/bookplace2', dur=0.15, hi=3000), -7))
@snd('learn', 3, -17, send=0.35, pr=2, vary=0.005, bal=0.4)
def _(t, r):
    f = 146.8 * semi([0, 2, 5][t]); c = choir(r, [f, f * 1.5, f * 2], 1.5, 'o', 'a', voices=2, breath=0.3, buzz=1.1).mean(1); return at((0, struck('iron', f * 1.5, 0.5, r), -8), (0, thump(110, 50, 0.05, 0.35)), (0, c * curve(len(c), (0, 0), (0.1, 1), (1, 0)), -4), (0.03, struck('bell', f * 2, 1.5, r, det=0.002), -4), (0.0, whoosh(r, 0.6, (300, 3000, 900), 0.8, 0.25, 1.6), -10))
@snd('legend', 2, -14, send=0.4, pr=3, vary=0, st=True, fade=0.8, q=2, bal=0.15)  # a Hallowed piece
def _(t, r):
    k = [50, 53][t]; hz = lambda m: 440 * 2 ** ((m - 69) / 12); c = choir(r, [hz(k), hz(k + 7), hz(k + 12), hz(k + 15), hz(k + 19)], 3.0, 'u', 'a', voices=3, breath=0.25); return room(at((0, struck('bell', hz(k), 3.4, r, det=0.002)), (0, thump(84, 34, 0.08, 0.7), -2), (0, c * curve(len(c), (0, 0), (0.18, 1), (0.5, 0.7), (1, 0))[:, None], -2), *[(0.12 + 0.09 * i, pan(note('harp', k + 12 + q, 2, r=1.4), -0.6 + 0.3 * i), -5) for i, q in enumerate((0, 7, 12, 15, 19))], (0, held('pedal', k - 12, 2.8, a=0.05, r=1.6), -8)), 'nave', 0.3, 7000)
@snd('levelup', 3, -17, send=0.35, pr=3, vary=0, fade=0.5, bal=0.15)
def _(t, r):
    k = [55, 57, 58][t]; hz = lambda m: 440 * 2 ** ((m - 69) / 12); c = choir(r, [hz(k), hz(k + 7), hz(k + 12)], 1.7, 'u', 'a', voices=2, breath=0.3, scoop=-0.05).mean(1); return at((0, whoosh(r, 0.45, (250, 2600, 1200), 0.9, 0.55, 1.7), -8), (0.18, struck('bell', hz(k), 1.9, r, det=0.002)), (0.18, struck('bell', hz(k + 7), 1.6, r, det=0.002), -4), (0.3, struck('bell', hz(k + 12), 1.6, r, det=0.002), -5), (0.12, c * curve(len(c), (0, 0), (0.2, 1), (1, 0)), -4), (0.18, thump(120, 48, 0.06, 0.4), -3))

# --- doors (round 227) ---
@snd('door_open', 3, -23, send=0.3, pr=2, vary=0.03)  # the latch lifts, the hinge gives, the street stays outside
def _(t, r): return at((0, S('kr/metallatch', rate=0.95 + 0.06 * t, dur=0.25), -2), (0.13, S(f'kr/creak{1 + t % 3}', rate=0.86 + 0.05 * t, dur=0.6, fade=0.2), -4), (0.16, S(f'kr/dooropen_{1 + t % 2}', rate=0.9, dur=0.6, fade=0.2), -1), (0.5, thump(120, 60, 0.02, 0.12), -9))
@snd('door_shut', 3, -21, send=0.4, pr=2, vary=0.03, bal=0.3)
def _(t, r): return at((0, S(f'kr/creak{1 + t % 3}', rate=1.05, dur=0.3, fade=0.12), -9), (0.2, S(f'kr/doorclose_{1 + t}', rate=0.9, dur=0.5, fade=0.2)), (0.2, thump(105, 48, 0.03, 0.22), -2), (0.31, S('kr/metallatch', rate=1.1, dur=0.2), -7))
@snd('stairs', 2, -22, send=0.7, pr=2, vary=0.02, fade=0.4)  # the way down: boots on worn steps, going away
def _(t, r): return at(*[(0.31 * i + r.uniform(0, 0.03), S(f'kr/footstep0{(t * 3 + i) % 10}', rate=0.92 - 0.03 * i, hi=6500 - 900 * i), -1.6 * i) for i in range(6)], (0, S('kr/metallatch', rate=0.7, dur=0.3), -5), (0.05, S(f'kr/creak{1 + t}', rate=0.6, dur=0.9, fade=0.3), -8))

# --- loot ---
@snd('find', 3, -21, send=0.28, pr=2, vary=0.005)  # round 227: a Rubric, an ingredient, a Testament, a Tear. They used to ring like a Hallowed piece.
def _(t, r): k = [57, 60, 55][t]; hz = 440 * 2 ** ((k + 12 - 69) / 12); return at((0, S('book/page turn 2', dur=0.2, hi=7000, fade=0.1), -11), (0, note('harp', k, 1.4, r=1), -1), (0.09, note('harp', k + 7, 1.4, r=1), -2), (0.18, struck('bell', hz, 1.3, r, det=0.002), -7))
@snd('set_whole', 2, -14, send=0.4, pr=3, vary=0, st=True, fade=0.8, q=2, bal=0.2)  # round 227: the sixth piece of a set goes on
def _(t, r):
    k = [45, 47][t]; hz = lambda m: 440 * 2 ** ((m - 69) / 12); c = choir(r, [hz(k), hz(k + 7), hz(k + 12), hz(k + 16)], 2.8, 'o', 'a', voices=3, breath=0.25)
    clasp = at(*[(0.11 * i, at((0, S(f'ken/metal_medium_00{i % 5}', rate=0.8 + 0.05 * i, dur=0.25), -3), (0, struck('plate', 420 * 2 ** (i / 6), 0.3, r, bright=0.8), -9)), -9 + 1.6 * i) for i in range(6)])
    return room(at((0, clasp), (0.62, thump(90, 34, 0.08, 0.7, g=2.4), 1), (0.62, struck('bell', hz(k + 12), 3, r, det=0.002)), (0.62, struck('bell', hz(k + 19), 2.4, r, det=0.002), -5), (0.6, c * curve(len(c), (0, 0), (0.12, 1), (0.5, 0.7), (1, 0))[:, None], -1)), 'nave', 0.25, 7000)
@snd('gold', 6, -29, pr=0, vary=0.05)
def _(t, r): return at((0, S(['rpg/item_coins_01', 'rpg/item_coins_02', 'rpg/item_coins_03', 'rpg/item_coins_04', 'kr/handlecoins', 'kr/handlecoins2'][t], dur=0.32, lo=900, fade=0.12)), (0.01, struck('iron', 2300 + 170 * t, 0.12, r, det=0.03), -14))
@snd('pickup', 5, -25, pr=1, vary=0.04)  # a piece of gear goes into the bag
def _(t, r): return at((0, S(f'kr/{["dropleather", "handlesmallleather", "cloth2", "belthandle1", "cloth4"][t]}', dur=0.28, fade=0.12)), (0.03, S(f'ken/metal_light_00{t}', dur=0.14), -8), (0, thump(200, 100, 0.015, 0.07), -7))
@snd('pickup_rare', 3, -21, send=0.2, pr=2, vary=0.01)
def _(t, r): f = 440 * semi([0, 2, -2][t]); return at((0, S('kr/dropleather', dur=0.25), -5), (0, struck('bell', f, 1.0, r, det=0.002)), (0.07, struck('bell', f * 1.5, 1.0, r, det=0.002), -3), (0.0, struck('iron', f * 3, 0.3, r), -13))
@snd('ember_pick', 4, -24, pr=1, vary=0.04)  # an Emberstone
def _(t, r): return at((0, S(f'ken/glass_light_00{t}', dur=0.15), -5), (0, struck('stone', 900 + 80 * t, 0.09, r)), (0.01, S('rpg/spell_fire_06', rate=1.3, dur=0.35, fade=0.2), -7), (0.02, crackle(r, 0.3, 90), -12))
@snd('key', 3, -22, pr=2, vary=0.02)
def _(t, r): return at((0, S(f'wm/keys_0{[2, 5, 7][t]}', dur=0.5, fade=0.2)), (0.02, struck('bell', 660 * semi(t), 0.9, r, det=0.002), -9))
@snd('dose', 4, -23, pr=1, vary=0.04)  # an orb or a vial
def _(t, r): return at((0, S(f'm1/plop_0{1 + t % 2}', rate=0.85 + 0.08 * t)), (0.01, S(f'water/bubble_0{1 + t % 3}', dur=0.3, fade=0.1), -7), (0.02, struck('glass', 760 + 60 * t, 0.35, r), -12))
@snd('drop', 5, -28, send=0.15, pr=0, vary=0.06)  # gear lands
def _(t, r): return at((0, S(f'ken/metal_medium_00{t}', dur=0.2), -4), (0, S('kr/dropleather', dur=0.2), -3), (0.09, S(f'ken/metal_light_00{t}', dur=0.15), -8), (0, thump(140, 70, 0.02, 0.1), -4))
@snd('drop_rare', 3, -19, send=0.4, pr=2, vary=0.01, bal=0.4)  # a beam stands up over it
def _(t, r): f = 330 * semi([0, 3, -2][t]); c = choir(r, [f, f * 1.5], 1.3, 'u', 'a', voices=2, breath=0.3).mean(1); return at((0, S(f'ken/metal_heavy_00{t}', dur=0.3), -4), (0, thump(120, 50, 0.04, 0.3), -2), (0.02, struck('bell', f, 1.6, r, det=0.002), -1), (0.03, c * curve(len(c), (0, 0), (0.15, 1), (1, 0)), -6))
@snd('chest', 4, -18, send=0.3, pr=2, vary=0.03)
def _(t, r): return at((0, S('kr/metallatch', rate=0.8, dur=0.25), -3), (0.12, S(f'kr/creak{1 + t % 3}', rate=0.75, dur=0.7, fade=0.2), -2), (0.55, S(f'wm/wood_slam_0{1 + t}', rate=0.7, dur=0.5, fade=0.2), -2), (0.55, thump(110, 50, 0.03, 0.25), -3), (0.62, S('kr/handlecoins2', dur=0.5, fade=0.2), -9))
# Gems (round 209): glass on glass, set in metal, cut on a wheel, melted into one.
@snd('gem_find', 4, -21, send=0.25, pr=2, vary=0.01)
def _(t, r): f = 880 * semi([0, 2, 5, 7][t]); return at((0, S(f'ken/glass_light_00{t}', dur=0.2), -4), (0, struck('glass', f, 0.9, r, det=0.002), -2), (0.06, struck('glass', f * 1.5, 0.8, r, det=0.002), -5), (0.13, struck('bell', f * 2, 0.9, r, det=0.002), -12))
@snd('gem_set', 4, -21, send=0.15, pr=2, vary=0.02)
def _(t, r): return at((0, S(f'ken/metal_light_00{t}', dur=0.15), -5), (0, S('kr/metallatch', dur=0.3), -4), (0.09, struck('stone', 520 + 50 * t, 0.08, r)), (0.1, struck('glass', 990 + 60 * t, 0.7, r), -7), (0.09, thump(170, 80, 0.02, 0.1), -6))
@snd('gem_cut', 4, -23, send=0.1, pr=2, vary=0.03)
def _(t, r): g = grains(r, [struck('stone', 2100 + 150 * t, 0.03, r)], 26, 0.5, level=(-14, -3)); return at((0, g), (0.02, whoosh(r, 0.5, (2600, 4200, 3000), 0.5, 0.5, 1.4), -13), (0.5, struck('glass', 1250 + 90 * t, 0.6, r), -4))
@snd('gem_break', 4, -21, send=0.15, pr=2, vary=0.04)
def _(t, r): return at((0, S(f'ken/glass_heavy_00{t}', dur=0.45, fade=0.2)), (0, struck('stone', 420, 0.08, r), -3), (0.05, grains(r, [struck('glass', 1900, 0.12, r)], 9, 0.5, level=(-20, -7)), -4))
@snd('gem_fuse', 2, -17, send=0.35, pr=3, vary=0.005, bal=0.3)
def _(t, r):
    f = 294 * semi([0, 2][t]); c = choir(r, [f, f * 1.5, f * 2], 1.8, 'u', 'a', voices=2, breath=0.3).mean(1); return at((0, whoosh(r, 0.6, (400, 3000, 1600), 0.8, 0.8, 1.6), -7), (0, crackle(r, 0.6, 130), -12), *[(0.12 * k, struck('glass', f * [2, 2.5, 3][k], 0.4, r), -7) for k in range(3)], (0.55, struck('bell', f * 2, 1.8, r, det=0.002), -3), (0.55, struck('glass', f * 4, 1.2, r, det=0.002), -8), (0.55, thump(130, 50, 0.04, 0.3), -3), (0.45, c * curve(len(c), (0, 0), (0.15, 1), (1, 0)), -8))
@snd('forge', 4, -19, send=0.25, pr=2, vary=0.02)
def _(t, r): return at((0, S(f'vcsl/{like("vcsl", "anvil_hit")[t % max(1, len(like("vcsl", "anvil_hit")))]}', dur=1.0, fade=0.5)), (0, S(f'wm/hammer_0{1 + t}', dur=0.2), -4), (0, thump(180, 80, 0.015, 0.12), -4), (0.02, crackle(r, 0.4, 120), -14))
@snd('grind', 2, -18, send=0.2, pr=2, vary=0.02)
def _(t, r): return at((0, S('vsco/brick_scrape', rate=0.75 + 0.1 * t, dur=1.1, fade=0.3)), (0.1, S(f'bfh/bfh1_rock_breaking_0{1 + t}', dur=0.8, fade=0.3), -4), (0, S('loop/rolling', rate=0.6, dur=1.1, fade=0.3), -7), (0.9, S('bfh/bfh1_glass_breaking_03', dur=0.4), -9), (0.9, thump(120, 50, 0.03, 0.25), -4))

# --- doors, chains, stone ---
@snd('gate_lock', 2, -18, send=0.45, pr=3, vary=0.02, bal=0.3)
def _(t, r): return at((0, S('rpg/chain_02', rate=0.6, dur=0.5), -4), (0.1, S(f'm1/slam_0{5 + t}', rate=0.6), 0), (0.1, S('ken/plate_heavy_001', rate=0.6), -3), (0.1, struck('iron', 95, 1.5, r), -4), (0.1, thump(95, 36, 0.05, 0.5), -1), (0.42, S('rpg/lock_02', rate=0.7), -8))
@snd('gate_open', 2, -20, send=0.45, pr=2, vary=0.02, bal=0.2)
def _(t, r): return at((0, S('rpg/lock_03', rate=0.7), -5), (0.12, S('vsco/chain_grind', rate=0.7, dur=1.2, fade=0.5), -4), (0.15, S(f'kr/creak{2 + t}', rate=0.4, fade=0.4), -2), (0.2, lp(noise(r, 1.2, -6), 160) * env(int(1.2 * SR), 0.2, 0.9), -6), (1.2, thump(80, 36, 0.05, 0.4), -4))
@snd('scrape', 5, -27, send=0.35, pr=0, vary=0.06)
def _(t, r): return at((0, S('vsco/brick_scrape', skip=0.12 * t, rate=0.72, dur=0.5, fade=0.2)), (0, lp(noise(r, 0.5, -5), 300) * env(int(0.5 * SR), 0.08, 0.4), -5), (0.0, S(f'rpg/item_stone_0{1 + t % 4}', rate=0.7), -8))
@snd('stone', 5, -26, send=0.25, pr=1, vary=0.06, bal=0.4)
def _(t, r): return at((0, S(f'ken/mining_00{t}', rate=0.8, dur=0.3), -1), (0, struck('stone', 300 + 25 * t, 0.12, r), -4), (0.05, S(f'rpg/stones_0{1 + t % 4}', dur=0.4, fade=0.2), -7), (0, thump(140, 60, 0.02, 0.12), -4))
@snd('knock', 5, -21, send=0.4, pr=1, vary=0.04)
def _(t, r): a = lambda g: at((0, S(f'wm/wood_hit_0{1 + (t + g) % 9}', rate=0.62)), (0, struck('wood', 118, 0.2, r), -3), (0, thump(120, 62, 0.02, 0.14), -4)); return at((0, a(0)), (0.17 + r.uniform(0, 0.03), a(2), -2), *([(0.36, a(4), -4)] if t % 2 else []))
@snd('lidslam', 4, -19, send=0.4, pr=2, vary=0.04, bal=0.4)
def _(t, r): return at((0, S(f'wm/wood_slam_0{1 + t}', rate=0.55)), (0, S(f'm1/slam_0{1 + t}', rate=0.7), -4), (0, struck('wood', 88, 0.4, r), -4), (0, thump(100, 38, 0.04, 0.35), -1), (0.08, S(f'bfh/bfh1_wood_falling_0{1 + t % 2}', rate=0.8, dur=0.5, fade=0.2), -9))
@snd('above', 5, -21, send=0.5, pr=1, vary=0.05)  # something moving over the ceiling
def _(t, r): return lp(at(*[(0.02 + 0.13 * i + r.uniform(0, 0.03), at((0, S(f'ken/footstep_wood_00{(t + i) % 5}', rate=0.55)), (0, thump(95, 50, 0.02, 0.12), -2)), -2 * i) for i in range(3 + t % 2)], (0.3, S(f'kr/creak{1 + t % 3}', rate=0.5, dur=0.6, fade=0.3), -8), (0.35, S(f'bfh/bfh1_rock_falling_0{3 + t}', dur=0.4, fade=0.2), -13)), 2600)
@snd('dig', 5, -25, send=0.12, pr=1, vary=0.06)
def _(t, r): return at((0, S(f'ken/footstep_snow_00{t}', rate=0.62)), (0.02, S(f'mud/mud_{[3, 6, 8, 11, 15][t]:02d}', rate=0.7), -4), (0.09, S(f'ken/footstep_grass_00{t}', rate=0.6), -3), (0.16, S(f'rpg/stones_0{1 + t % 4}', dur=0.3, fade=0.1), -11))
@snd('rustle', 5, -25, send=0.05, pr=1, vary=0.07)
def _(t, r): return at((0, S(f'ken/footstep_grass_00{t}', rate=0.8)), (0.07, S(f'ken/footstep_grass_00{(t + 2) % 5}', rate=0.95), -2), (0.02, S(f'shop/course fabric {1 + t}', dur=0.4, lo=700, fade=0.2), -7), (0.17, S(f'ken/footstep_grass_00{(t + 3) % 5}', rate=1.1), -5))
@snd('welldeep', 4, -22, send=0.7, pr=1, vary=0.04)
def _(t, r): f = [82, 77, 87, 73][t]; return at((0, breathy(r, 1.5, 'o', size=0.55), -1), (0.1, bp(noise(r, 1.4), f * 1.9, f * 2.1) * env(int(1.4 * SR), 0.4, 0.9), -4), (0.35, S(f'water/bubble_0{1 + t % 3}', rate=0.5), -9), (0.8, S(f'water/splash_{[9, 12, 13, 14][t]:02d}', rate=0.6, dur=0.6, fade=0.3), -13))
@snd('haul', 4, -23, send=0.2, pr=1, vary=0.04)
def _(t, r): return at((0, S('vsco/chain_grind', skip=0.15 * t, rate=0.85, dur=0.7, fade=0.25)), (0.05, S(f'loop/rolling', skip=0.3 * t, rate=0.7, dur=0.7, fade=0.3), -6), (0, S(f'rpg/chain_0{1 + t % 3}', rate=0.7), -5), (0.05, S(f'mud/mud_{[13, 14, 17, 20][t]:02d}', rate=0.6), -9))
@snd('breath', 5, -25, send=0.4, pr=1, vary=0.05)
def _(t, r): return at((0, breathy(r, [1.0, 1.2, 0.9, 1.1, 1.3][t], 'aoeou'[t], size=0.75)), (0.05, S(f'ork/inhale_rr{1 + t}', rate=0.6, fade=0.2, hi=4000), -8))

# --- water, fire, air ---
@snd('wave', 4, -21, send=0.15, pr=1, vary=0.04)
def _(t, r): return at((0, S(f'vcsl/{like("vcsl", "oceandrum_sus")[t % len(like("vcsl", "oceandrum_sus"))]}', dur=1.4, fade=0.8), -3), (0.1, S(f'water/splash_{[3, 5, 2, 9][t]:02d}', rate=0.6, fade=0.4), -1), (0, whoosh(r, 1.3, (180, 900, 300), 1.2, 0.3, 1.3), -4))
@snd('fire_up', 3, -23, send=0.2, pr=1, vary=0.04)  # a flame takes
def _(t, r): return at((0, S(f'rpg/spell_fire_0{[6, 1, 5][t]}', rate=0.9, dur=0.8, fade=0.4)), (0, whoosh(r, 0.45, (200, 1100, 400), 1, 0.2, 1.4), -5), (0.05, crackle(r, 0.7, 70), -10))
@snd('thunder', 4, -17, pr=2, vary=0.04, fade=1.0, q=2, bal=0.2)
def _(t, r):
    n = int(4.2 * SR); roll = lp(noise(r, 4.2, -7), 190) * curve(n, (0, 0), (0.05, 1), (0.16, 0.5), (0.3, 0.85), (0.5, 0.4), (1, 0)); return at((0, roll), (0, S(f'bang/{["cannon_01", "cannon_03", "bang_02", "cannon_05"][t]}', rate=0.5, fade=0.6, hi=2200), -4), (0.1, S('m2/thunder_01', rate=0.7 + 0.08 * t, dur=3.8, fade=1.5), -3), (0.05, lp(noise(r, 1.2, -3), 1500) * env(int(1.2 * SR), 0.004, 0.5), -9))

# --- pipes, clocks, the rare rooms ---
@snd('pipe', 3, -21, send=0.6, pr=1, vary=0.004)
def _(t, r): return at((0, note('organ', 43, 1.2, a=0.01, r=0.4)), (0, note('reed', 43, 1.2, a=0.02, r=0.4), -7), (0, breathy(r, 1.1, 'u'), -20))
@snd('bell_great', 3, -14, send=0.6, pr=3, vary=0.004, fade=1.0, q=2, bal=0.4)
def _(t, r): f = 98; return at((0, struck('bell', f, 5, r, det=0.003, bright=0.95)), (0, struck('bell', f * 1.004, 4.5, r, det=0.003), -6), (0, S('m1/gong_02', rate=0.6, fade=1.5), -9), (0, S('wm/hammer_02', rate=0.5), -8), (0, thump(100, 48, 0.06, 0.5), -4))
@snd('book_slam', 4, -21, send=0.25, pr=1, vary=0.04, bal=0.4)
def _(t, r): return at((0, S(f'book/hardcover tap {1 + t % 2}', rate=0.7)), (0, S('kr/bookclose', rate=0.75), -3), (0.03, S(f'book/riffle pages {1 + t % 3}', dur=0.4, fade=0.2), -7), (0, thump(130, 60, 0.02, 0.14), -3))

# --- what a place does by itself, heard from far off ---
def far(x, f=1500): return lp(x, f)
@snd('far_door', 3, -31, send=0.95, pr=0, vary=0.04)
def _(t, r): return far(at((0, S(f'kr/creak{1 + t}', rate=0.4, fade=0.3), -3), (1.1, S(f'm1/slam_0{1 + t}', rate=0.6)), (1.1, thump(80, 36, 0.05, 0.5), -2)), 1400)
@snd('far_chain', 3, -32, send=0.95, pr=0, vary=0.05)
def _(t, r): return far(at((0, S('vsco/chain_loop', skip=0.4 * t, rate=0.7, dur=1.6, fade=0.8)), (0.4, S(f'rpg/chain_0{1 + t}', rate=0.6), -3)), 2600)
@snd('far_moan', 5, -32, send=1.0, pr=0, vary=0.05)
def _(t, r): x = S(['c1/howl', 'c1/ooh', 'ork/oh_rr1', 'ork/o_from_go_rr1', 'c2/human_08'][t], rate=[0.45, 0.45, 0.6, 0.55, 0.5][t], fade=0.6); return edge(far(x, 1300), 0.2, 0.5)
@snd('far_knock', 3, -31, send=0.95, pr=0, vary=0.04)
def _(t, r): return far(at(*[(0.36 * i + r.uniform(0, 0.05), S(f'wm/wood_hit_0{1 + (t + i) % 9}', rate=0.5), -i) for i in range(3)]), 1500)
@snd('far_stone', 3, -32, send=0.9, pr=0, vary=0.06)
def _(t, r): return far(at((0, S(f'bfh/bfh1_rock_falling_0{1 + t}', rate=0.6, fade=0.4)), (0.1, S(f'ken/mining_00{t}', rate=0.5), -6)), 2200)
@snd('far_choir', 4, -34, send=1.0, pr=0, vary=0.02)
def _(t, r): f = 146.8 * semi([0, 3, -2, 5][t]); c = choir(r, [f, f * 1.5, f * [1.06, 2, 1.19, 1.41][t]], 3.2, 'o', 'u', voices=3, breath=0.3).mean(1); return far(c * curve(len(c), (0, 0), (0.35, 1), (0.6, 0.8), (1, 0)), 1500)
@snd('far_organ', 3, -34, send=1.0, pr=0, vary=0)
def _(t, r): return far(at(*[(0.8 * i, held('organ', m, 1.3, a=0.08, r=0.5), -2 * (i % 2)) for i, m in enumerate([(50, 53, 49), (45, 46, 41), (57, 56, 50)][t])]), 1500)
@snd('far_bones', 3, -32, send=0.95, pr=0, vary=0.06)
def _(t, r): return far(rattle(r, 1.3, 22, (320, 1000), lambda u: u ** 1.7), 2600)
@snd('far_whisper', 5, -34, send=0.8, pr=0, vary=0.04)
def _(t, r):
    y = []; p = 0.0
    for i in range(5 + t % 3): d = r.uniform(0.07, 0.17); n = int(d * SR); s = r.uniform(1800, 5200); x = norm(bp(noise(r, d), s * 0.7, s * 1.3)) * 0.6 + norm(breathy(r, d, 'aeou'[r.integers(4)], size=1.1))[: n] * 0.8; y.append((p, x * env(n, d * 0.3, d * 0.6), -r.uniform(0, 6))); p += d * r.uniform(0.85, 1.5)
    return lp(at(*y), 6000)
@snd('crow', 4, -31, send=0.5, pr=0, vary=0.06)
def _(t, r):
    def caw(d, f): x = choir(r, [f], d, 'a', 'e', voices=2, breath=0.5, scoop=0.12, size=1.35, det=0.05, buzz=0.5).mean(1); x = rough(x, r, 0.7, 75); n = len(x); return drive(x * curve(n, (0, 0), (0.12, 1), (0.7, 0.8), (1, 0)), 2.5)
    return bp(at(*[(0.42 * i + r.uniform(0, 0.06), caw(r.uniform(0.24, 0.34), r.uniform(430, 520)), -2 * i) for i in range(2 + t % 2)]), 600, 4200)
@snd('far_forge', 3, -33, send=0.6, pr=0, vary=0.02)
def _(t, r): h = like('vcsl', 'anvil_hit'); return far(at(*[(0.55 * i + r.uniform(0, 0.04), S(f'vcsl/{h[(t + i) % len(h)]}', dur=0.7, fade=0.4), -r.uniform(0, 5)) for i in range(4)]), 3400)
@snd('far_bell', 2, -31, send=0.8, pr=0, vary=0, fade=0.8)
def _(t, r): return far(at(*[(2.1 * i, struck('bell', 147, 3, r, det=0.003), -i) for i in range(2 + t)]), 1500)
@snd('far_dog', 3, -34, send=0.7, pr=0, vary=0.05)
def _(t, r):
    def bark(): x = beast(S(f'c2/{["attack_01", "misc_19", "grunt_08"][t]}', dur=0.2, fade=0.06), -2, r, sub=0.2, shake=0.4, g=2); return x
    return far(at(*[(0.3 * i + r.uniform(0, 0.08), bark(), -r.uniform(0, 4)) for i in range(3 + t)]), 2200)
@snd('shutter', 3, -30, send=0.4, pr=0, vary=0.05)
def _(t, r): return far(at((0, S(f'kr/creak{1 + t}', rate=0.7, dur=0.6, fade=0.2), -4), (0.5, S(f'kr/doorclose_{1 + t}', rate=0.8)), (0.68, S('wm/wood_hit_05', rate=0.9), -8)), 4000)
@snd('gust', 4, -31, pr=0, vary=0.04)
def _(t, r): return whoosh(r, 2.6, (200, [700, 520, 900, 610][t], 220), 0.7, [0.4, 0.55, 0.35, 0.5][t], 1.2, 0.35)

# Round 279: what the roads of each region sound like between one place and the next
@snd('far_sheepbell', 3, -30, send=0.5, pr=0, vary=0.05)  # a wether walks on somewhere in the heather, its bell with it
def _(t, r): return lp(at(*[(0.31 * i + r.uniform(0, 0.13), at((0, struck('iron', r.uniform(560, 620), 0.3, r, det=0.04)), (0, struck('wood', 430, 0.06, r), -8)), -r.uniform(0, 8)) for i in range(6 + t)], (1.2, S(f'ken/footstep_grass_00{t}', rate=0.7), -17)), 3800)
@snd('far_curlew', 3, -31, send=0.7, pr=0, vary=0.03)  # two rising calls and a trill that runs out
def _(t, r):
    def cry(d, a, b, trill=0.0): n = int(d * SR); u = np.linspace(0, 1, n); f = a + (b - a) * u ** 1.7; f = f * (1 + trill * np.sin(PI2 * 13 * u * d)); ph = PI2 * np.cumsum(f) / SR; return (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.05 * bp(noise(r, d), 1500, 4000)[:n]) * curve(n, (0, 0), (0.2, 0.7), (0.8, 1), (1, 0))
    return far(at((0, cry(0.5, 980, 1700 + 60 * t)), (0.66, cry(0.46, 1040, 1850)), *([(1.24, cry(1.0, 1500, 1250, 0.13), -2)] if t else [])), 3600)
@snd('far_frogs', 3, -32, send=0.35, pr=0, vary=0.05)  # one begins, and the whole ditch answers
def _(t, r):
    def croak(f): d = r.uniform(0.16, 0.26); n = int(d * SR); x = np.zeros(n); k = np.arange(0, n, int(SR / r.uniform(34, 46))); x[k] = 1; y = bp(x, f * 0.8, f * 1.25) + 0.5 * bp(x, f * 2.1, f * 2.9); return norm(y * curve(n, (0, 0), (0.3, 1), (0.8, 0.8), (1, 0)))
    f = [[620, 760, 480], [540, 700, 820], [660, 500, 900]][t]; return at(*[(r.uniform(0, 0.1) + 0.27 * i, pan(croak(f[i % 3] * r.uniform(0.96, 1.04)), r.uniform(-0.8, 0.8)), -2 - r.uniform(0, 8) + (4 if i < 2 else 0)) for i in range(9)])
@snd('far_bittern', 2, -29, send=0.6, pr=0, vary=0.03, speak=0.8)  # a bird in the reeds that sounds like a jug blown across its mouth
def _(t, r):
    def boom(): n = int(0.75 * SR); ph = PI2 * np.cumsum(np.linspace(172, 148, n)) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.16 * np.sin(4 * ph)) * curve(n, (0, 0), (0.12, 1), (0.4, 0.7), (1, 0))
    return at(*[(0.95 * i, at((0, breathy(r, 0.18, 'u'), -14), (0.16, boom(), 0)), -i) for i in range(2 + t)])
@snd('far_timber', 3, -30, send=0.6, pr=0, vary=0.05)  # a burnt beam gives up, months after the fire
def _(t, r): return far(at((0, S(f'wm/wood_cracking_0{1 + t}', rate=0.7, fade=0.3), -4), (0.55, S(f'bfh/bfh1_wood_falling_0{1 + t % 2}', rate=0.65, fade=0.4)), (0.6, thump(110, 44, 0.04, 0.3), -4), (0.8, crackle(r, 1.3, 26, 900, 4200), -13)), 3000)
@snd('far_cinders', 3, -32, send=0.3, pr=0, vary=0.05)  # something under the ash is still alight: it draws, spits and sinks
def _(t, r): return at((0, whoosh(r, 1.6, (300, 1300, 500), 1.1, 0.4, 1.2, flutter=0.5), -4), (0.15, crackle(r, 1.5, [40, 28, 54][t], 900, 5200), 0), (0.9, S(f'ken/footstep_snow_00{t}', rate=0.6), -9))
@snd('far_gulls', 4, -31, send=0.45, pr=0, vary=0.05)  # three or four of them over something that washed up
def _(t, r):
    def cry(d, f): n = int(d * SR); u = np.linspace(0, 1, n); q = f * (1 + 0.3 * np.sin(np.pi * u ** 0.6) - 0.16 * u); ph = PI2 * np.cumsum(q) / SR; x = np.sin(ph) + 0.7 * np.sin(2 * ph + 0.4) + 0.4 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph); x = x * (1 + 0.35 * np.sin(PI2 * 47 * u * d)) + 0.25 * bp(noise(r, d), 1200, 4200)[:n]; return norm(x * curve(n, (0, 0), (0.08, 1), (0.6, 0.8), (1, 0)))
    n = [5, 6, 4, 7][t]; return bp(at(*[(0.3 * i + r.uniform(0, 0.08), pan(cry(r.uniform(0.2, 0.42) * (1.5 if i == 0 else 1), r.uniform(780, 980)), -0.6 + 1.2 * i / n), -1.1 * i) for i in range(n)]), 500, 5200)
@snd('far_surf', 3, -29, send=0.2, pr=0, vary=0.04, st=True, fade=0.8)  # the big one of every seven, and the stones drawn back after it
def _(t, r): return at((0, wide(whoosh(r, 2.0, (200, 1000, 400), 1.3, 0.35, 1.3))), (0.55, S(f'water/splash_{[3, 5, 2][t]:02d}', rate=0.5, fade=0.5), -5), (1.1, wide(grains(r, [S(f'rpg/stones_0{1 + i}', dur=0.2, fade=0.08) for i in range(4)], 40, 1.5, (1.0, 1.9), (-16, -5), lambda u: u ** 0.8)), -8), (1.0, whoosh(r, 1.7, (900, 2600, 1100), 1, 0.25, 1.4), -9))
@snd('far_arch', 3, -32, send=0.9, pr=0, vary=0.02)  # wind finds the one broken window of the abbey and blows across it
def _(t, r):
    f = [392, 440, 349][t]; n = int(2.8 * SR); x = noise(r, 2.8, -1); y = bp(x, f * 0.985, f * 1.015) * 3 + bp(x, f * 1.97, f * 2.03) * 1.2 + bp(x, f * 2.96, f * 3.04) * 0.5; return norm(y) * curve(n, (0, 0), (0.3, 0.6), (0.55, 1), (0.8, 0.5), (1, 0)) + 0.1 * whoosh(r, 2.8, (200, 800, 250), 0.9, 0.5, 1.2)[:n]
@snd('far_rigging', 3, -30, send=0.4, pr=0, vary=0.05)  # a hull leans on its rope; a loose block knocks against the mast
def _(t, r): return far(at((0, S(f'kr/creak{1 + t}', rate=0.45, dur=1.3, fade=0.5), 0), (1.0, S(f'kr/creak{1 + (t + 1) % 3}', rate=0.55, dur=0.9, fade=0.4), -4), *[(0.5 + 0.52 * i + r.uniform(0, 0.1), at((0, S(f'wm/wood_hit_0{2 + i}', rate=0.9)), (0, struck('wood', 300, 0.1, r), -5)), -3 - 2 * i) for i in range(3 + t % 2)]), 3200)
@snd('far_buoy', 3, -31, send=0.7, pr=0, vary=0.0, fade=0.8)  # a bell on the water that only the swell rings
def _(t, r): p = [(0, 0.9, 2.3, 2.9), (0, 1.6, 2.1), (0, 0.6, 1.9, 3.1)][t]; return far(at(*[(q, struck('bell', 415 * (1 if i % 2 else 1.006), 2.0, r, det=0.008), -r.uniform(0, 6)) for i, q in enumerate(p)], (0.4, S(f'water/splash_{[9, 12, 13][t]:02d}', rate=0.7, dur=0.5, fade=0.3), -14)), 2600)

# --------------------------------------------------------------- the empty houses (round 207) ---
@snd('musicbox', 1, -30, send=0.5, pr=2, far=True, vary=0.0, st=True)  # a little comb and pins, slowing as the spring runs out
def _(t, r):
    tune = [(0, 0), (1, 3), (2, 7), (3, 8), (4, 7), (5, 3), (6, 2), (7, 3), (8, 0), (10, -5), (11, 0), (12, 2), (13, 3), (14, 8), (15, 7), (16, 5), (17, 3), (18, 2), (20, 3), (21, 0), (22, -1), (24, 0)]
    low = [(0, -12), (4, -9), (8, -12), (12, -4), (16, -7), (20, -5), (24, -12)]; when = lambda b: 9.2 * (b / 24) ** 1.28; L = []
    note = lambda f, d, g: at((0, struck('iron', f, d, r, det=0.002, bright=0.45, soft=0.0008)), (0, struck('wood', 1900, 0.02, r), -20), (0, struck('glass', f * 2, d * 0.4, r, det=0.002), -16))
    for b, n in tune: L.append((when(b), pan(note(880 * semi(n) * (1 + r.normal(0, 0.0015)), 1.5, 0), r.uniform(-0.25, 0.25)), -r.uniform(0, 3)))
    for b, n in low: L.append((when(b), pan(note(880 * semi(n), 1.9, 0), 0), -5))
    n = int(9.6 * SR); L.append((0, pan(grains(r, [struck('wood', 2600, 0.012, r), struck('plate', 4200, 0.02, r)], 70, 9.2, (0.8, 1.3), (-14, -6), when=lambda u: u), 0), -21))
    return at(*L)
@snd('creak', 3, -30, send=0.4, pr=1, vary=0.05)  # an old board taking weight
def _(t, r):
    n = int((0.7 + 0.2 * t) * SR); tt = np.arange(n) / SR; f = 26 + 20 * np.sin(tt * (4 + t)) + 12 * np.sin(tt * 9.7); ph = np.cumsum(f) / SR; tick = np.zeros(n); k = np.flatnonzero(np.diff(np.floor(ph))); tick[k] = r.uniform(0.5, 1, len(k))
    y = sum(a * bp(tick, q * 0.93, q * 1.07) for q, a in ((420 + 40 * t, 1), (980, 0.8), (1700, 0.4), (2900, 0.2))); return y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7

# --- round 210: the Window's panes, the Gaol, the candles of Those Before You ---
@snd('pane_find', 3, -20, send=0.35, pr=3, vary=0.02)
def _(t, r): f = [880, 988, 784][t]; return at((0, struck('glass', f * 2, 0.35, r), -5), (0.03, grains(r, [struck('glass', f * 3.1, 0.1, r)], 7, 0.35, level=(-22, -9)), -5), (0.1, struck('glass', f, 1.2, r, det=0.003), -2), (0.24, struck('glass', f * 1.5, 1.4, r, det=0.003), -4), (0.1, struck('bell', f / 2, 1.0, r, det=0.002), -10))
@snd('pane_lay', 4, -21, send=0.2, pr=2, vary=0.03)
def _(t, r): f = 620 + 45 * t; return at((0, struck('stone', 380, 0.05, r), -5), (0, struck('glass', f * 2, 0.25, r), -4), (0.015, thump(170, 85, 0.015, 0.1), -6), (0.07, S(f'rpg/lock_0{1 + t % 3}', rate=1.1, dur=0.2), -9), (0.1, struck('glass', f, 0.5, r, det=0.002), -7))
@snd('win_beam', 2, -18, send=0.5, pr=3, vary=0.005, bal=0.3)
def _(t, r):
    f = [294, 330][t]; c = choir(r, [f, f * 1.25, f * 1.5], 1.7, 'u', 'a', voices=2, breath=0.2).mean(1)
    return at((0, whoosh(r, 0.7, (500, 3200, 2000), 0.8, 0.8, 1.6), -9), *[(0.1 * k, struck('glass', f * m, 0.7, r, det=0.002), -5 - k) for k, m in enumerate([2, 2.5, 3, 4])], (0.1, c * curve(len(c), (0, 0), (0.25, 1), (1, 0)), -7), (0, struck('bell', f, 1.6, r, det=0.002), -7))
@snd('win_gold', 1, -16, send=0.6, pr=3, vary=0, bal=0.2)
def _(t, r):
    c = choir(r, [220, 277.2, 329.6, 440], 3.0, 'o', 'a', voices=3, breath=0.2).mean(1)
    return at((0, thump(120, 45, 0.05, 0.5), -5), (0, struck('bell', 220, 3.0, r, det=0.002), -3), (0.05, struck('bell', 440, 2.4, r, det=0.002), -7), *[(0.14 * k, struck('glass', 440 * m, 1.1, r, det=0.002), -7) for k, m in enumerate([1, 1.25, 1.5, 2, 2.5, 3])], (0.1, c * curve(len(c), (0, 0), (0.2, 1), (0.7, 0.8), (1, 0)), -4))
@snd('winch', 2, -20, send=0.4, pr=2, vary=0.03, bal=0.2)
def _(t, r): return at((0, S('vsco/chain_grind', rate=0.62 + 0.05 * t, dur=1.5, fade=0.4), -5), (0, S(f'kr/creak{2 + t}', rate=0.45, fade=0.4), -4), *[(0.19 * i, at((0, struck('iron', 210 + 14 * (i % 3), 0.12, r)), (0, struck('wood', 130, 0.1, r), -2), (0, thump(130, 60, 0.015, 0.1), -4)), -3) for i in range(8)])
@snd('gate_up', 3, -20, send=0.45, pr=2, vary=0.03, bal=0.2)
def _(t, r): return at((0, S('rpg/lock_03', rate=0.75), -5), (0.06, S('vsco/chain_grind', rate=0.85 + 0.06 * t, dur=0.8, fade=0.3), -4), (0.08, S('vsco/brick_scrape', rate=0.7, dur=0.7, fade=0.2), -9), (0.78, S(f'm1/slam_0{5 + t % 2}', rate=0.7), -4), (0.78, struck('iron', 120 + 9 * t, 0.9, r), -5), (0.78, thump(105, 42, 0.04, 0.35), -3))
@snd('chain_drag', 3, -23, send=0.35, pr=1, vary=0.04)
def _(t, r): return at((0, S('rpg/chain_02', rate=0.72 + 0.05 * t, dur=0.6, fade=0.2)), (0.16, S('vsco/chain_grind', rate=0.95, skip=0.1 * t, dur=0.6, fade=0.3), -5), (0.4, S('rpg/chain_02', rate=0.62, dur=0.5, fade=0.3), -7))

# --- round 216: the Seams: cloth and stone torn together, the needle going through, a thread giving way, an old scar pulling ---
def _rip(r, dur, n, lo, hi):
    when = np.sort(r.uniform(0, dur, n)); x = np.zeros(int((dur + 0.12) * SR)); up = np.linspace(0, 1, n)
    for w, u in zip(when, up): k = int(w * SR); m = int(r.uniform(0.004, 0.014) * SR); x[k:k + m] += r.standard_normal(m) * np.exp(-np.linspace(0, 5, m)) * r.uniform(0.35, 1) * (0.4 + 0.9 * u)
    return hp(lp(x, hi), lo)
@snd('portal', 2, -19, send=0.5, pr=3, vary=0.02)  # round 233: the portal home opens: a slit of light, then voices behind it
def _(t, r): c = [392, 440][t]; return at((0, whoosh(r, 0.7, (300, 3200, 900), 0.7, 0.7, 2.2), -5), (0.12, struck('glass', c * 2, 1.1, r, bright=0.7), -13), (0.34, struck('bell', c / 2, 1.6, r, bright=0.6, soft=0.01), -14), (0.3, choir(r, [c / 2, c * 0.75], 1.3, 'u', 'o', 3, 0.08, 0.008) * np.sin(np.linspace(0, np.pi, int(1.3 * SR)))[:, None] ** 0.8, -8))
@snd('portal_in', 2, -19, send=0.45, pr=3, vary=0.02)  # stepping through
def _(t, r): return at((0, whoosh(r, 0.55, (2600, 700, 180), 0.8, 0.25, 2.0), -3), (0, thump(120, 44, 0.05, 0.4), -7), (0.06, struck('glass', 1320 + 140 * t, 0.7, r, bright=0.5), -17))
@snd('seam_rip', 3, -17, send=0.45, pr=3, vary=0.03)
def _(t, r): return at((0, _rip(r, 0.75 + 0.1 * t, 210, 500, 6500)), (0.02, _rip(r, 0.7, 80, 160, 1400), -3), (0, S(f'shop/course fabric {1 + t}', rate=0.7, dur=0.8, fade=0.3), -6), (0.55, thump(150, 48, 0.05, 0.4), -5), (0.6, grains(r, [struck('stone', 300, 0.06, r), struck('stone', 520, 0.04, r)], 12, 0.6, level=(-20, -8)), -4), (0.4, breathy(r, 1.2, 'o', size=0.6), -11))
@snd('seam_sew', 5, -22, send=0.35, pr=1, vary=0.05)
def _(t, r): return at((0, struck('bone', 300 + 26 * t, 0.07, r), -3), (0, thump(190, 90, 0.02, 0.12), -4), (0.05, S(f'kr/cloth{1 + t % 4}', rate=0.8, dur=0.25, fade=0.1), -8), (0.12, whoosh(r, 0.34, (500, 2400, 900), bw=0.4, peak=0.6), -8), (0.42, S('kr/handlesmallleather2', rate=1.2 + 0.05 * t, dur=0.18, fade=0.08), -9))
@snd('seam_snap', 3, -18, send=0.4, pr=2, vary=0.04)
def _(t, r): f = [196, 220, 175][t]; return at((0, note('harp', 45 + 2 * t)[:int(0.6 * SR)], -3), (0, hp(noise(r, 0.012), 1500), -4), (0.07, hp(noise(r, 0.01), 1800), -8), (0.13, struck('wood', f * 3, 0.1, r), -8), (0.02, whoosh(r, 0.22, (2400, 900, 400), peak=0.2), -9))
@snd('seam_creak', 3, -26, send=0.4, pr=1, vary=0.05)
def _(t, r): return at((0, S(f'kr/{["dropleather", "handlesmallleather2", "clothbelt"][t]}', rate=0.6, dur=0.6, fade=0.2)), (0.1, _rip(r, 0.4, 14, 400, 3000), -5))
