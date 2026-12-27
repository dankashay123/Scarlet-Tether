# The twelve Wardens: each has a throat, an instrument and a material of its
# own. In stereo, in their own hall, loaded after the rest of the sounds.
from kit import *
from players import note, held, chord
from voices import ork, rattle, breathy, hiss
from book import snd
def K(x, *p): return x * (curve(len(x), *p) if x.ndim == 1 else curve(len(x), *p)[:, None])
def fallv(name, r, a=0.8, b=0.42, **k): x = vari(S(f'ork/{name}', fade=0.4), np.linspace(a, b, 24)); return beast(x, k.pop('down', 1), r, sub=0.8, shake=k.pop('shake', 0.45), g=2.6, **k)
def boom(): return at((0, thump(86, 30, 0.09, 1.3, g=3)), (0, S('vsco/bdrumnewhit_v7_rr1_sum', fade=0.6), -4))
def roar(name, **k): return snd('roar_' + name, 1, k.pop('mix', -12.5), pr=3, vary=0.015, st=True, far=True, fade=0.3, bal=0.25, q=2, cap=5.2)
def fall(name, **k): return snd('fall_' + name, 1, k.pop('mix', -11.5), pr=3, vary=0.01, st=True, far=True, fade=0.5, bal=0.25, q=2, cap=6.4)
def big(kind='hall', wet=0.3, *layers): return room(at(*layers), kind, wet, 5500)

@roar('bellwright')  # a cracked bell with a man inside it
def _(t, r): return big('hall', 0.35, (0, struck('bell', 92, 4.5, r, det=0.012), -1), (0, S('vsco/gonghit_f', dur=3, fade=2), -8), (0.12, ork('argh_rr2', r, 9, sub=0.8, hz=24), -1), (0.0, S('wm/hammer_01', rate=0.5), -6), (0.7, struck('bell', 97.5, 3, r), -6), (0, boom(), -4))
@fall('bellwright')
def _(t, r): return big('hall', 0.4, (0, fallv('argh_rr1', r)), (0.5, struck('bell', 87, 3, r, det=0.02), -2), (1.3, struck('bell', 74, 4, r, det=0.03), 0), (1.3, boom(), -2), (1.35, S('bfh/bfh1_metal_falling_01', rate=0.55), -5), (1.9, S('m1/metal_12', rate=0.5), -9))
@roar('candlemass')  # wax and a hundred small flames
def _(t, r): return big('nave', 0.35, (0, K(choir(r, [73.4, 110, 116.5], 3, 'o', 'a', voices=3, breath=0.3), (0, 0), (0.3, 1), (1, 0)), -2), (0.1, ork('oh_rr1', r, 8, sub=0.8, hz=20), 0), (0, wide(S('rpg/spell_fire_03', rate=0.6, fade=0.6)), -4), (0.2, wide(crackle(r, 2.2, 60)), -13), (0, boom(), -6))
@fall('candlemass')
def _(t, r): return big('nave', 0.4, (0, fallv('oh_rr1', r, 0.75, 0.35, shake=0.6)), (0.2, wide(S('mud/mud_14', rate=0.4)), -3), (0.9, wide(S('water/slime_09', rate=0.4)), -4), (1.5, whoosh(r, 1.6, (900, 500, 160), 1, 0.1, 1.1), -4), (1.5, boom(), -4), *[(1.6 + 0.16 * i, S('rpg/spell_fire_06', rate=1.4, dur=0.12), -14) for i in range(7)])
@roar('cardinal')  # a sermon torn out of an organ
def _(t, r): return big('nave', 0.35, (0, K(chord('reed', [38, 45, 50, 53, 56], 3.2, a=0.02), (0, 1), (0.6, 0.6), (1, 0)), -4), (0.1, ork('ay_rr1', r, 7, sub=0.8), 0), (0.75, ork('oi_rr1', r, 9, sub=0.8), -3), (0, S('c1/roar_02', rate=0.6), -8), (0, boom(), -5))
@fall('cardinal')
def _(t, r): return big('nave', 0.4, (0, fallv('ay_rr1', r)), (0.2, vari(chord('reed', [38, 45, 51], 3.4), np.linspace(1, 0.55, 12)), -4), (1.6, boom(), -1), (1.6, S('water/splash_03', rate=0.5), -4), (1.7, K(choir(r, [98, 103.8], 2, 'a', 'u', voices=3), (0, 1), (1, 0)), -11))
@roar('charnelKing')  # a grave's worth of throats at once
def _(t, r): return big('crypt', 0.3, *[(r.uniform(0, 0.35), pan(ork(k, r, 4 + 2 * i, sub=0.7), r.uniform(-0.8, 0.8)), -3 * (i % 3)) for i, k in enumerate(['argh_rr1', 'argh_rr2', 'ey_rr1', 'ugh_rr3', 'oh_rr1'])], (0, wide(rattle(r, 1.6, 50, (260, 800))), -8), (0, S('mud/mud_14', rate=0.4), -7), (0, boom(), -2))
@fall('charnelKing')
def _(t, r): return big('crypt', 0.35, (0, fallv('argh_rr2', r, 0.7, 0.35)), (0.15, pan(fallv('oh_rr1', r, 0.9, 0.5), -0.6), -6), (0.3, pan(fallv('ey_rr1', r, 0.85, 0.5), 0.6), -7), (0.9, boom(), 0), (0.95, wide(rattle(r, 2.0, 80, (240, 1100), lambda u: u ** 1.6)), -3), (1.0, S('water/slime_13', rate=0.4), -5))
@roar('ladyOfNails')  # iron drawn across iron
def _(t, r): return big('hall', 0.35, (0, wide(S('vcsl/brakedrum1_bowed_rr2_mid', rate=0.7, dur=2.6, fade=1)), -9), (0, wide(S('vcsl/suscymb1_bow_7', rate=0.6, dur=2.4, fade=1)), -6), (0.1, S('c1/scream_02', rate=0.55, fade=0.4), -3), (0.1, ork('ey_rr1', r, 4, sub=0.8), -3), (0.0, wide(grains(r, [S(f'ken/metal_light_00{i}') for i in range(5)], 40, 1.2, (0.7, 1.4), (-18, 0))), -7), (0, boom(), -5))
@fall('ladyOfNails')
def _(t, r): return big('hall', 0.35, (0, fallv('ey_rr1', r, 1.0, 0.5), -1), (0, S('c1/scream_01', rate=0.6, fade=0.5), -6), (0.9, boom(), -2), (0.9, wide(S('vcsl/susCymb1_scrape_1'.lower(), rate=0.6, dur=2, fade=1)), -7), (0.8, wide(grains(r, [S(f'ken/metal_light_00{i}') for i in range(5)] + [S('wm/keys_03'), S('wm/metal_falling_02')], 90, 2.2, (0.6, 1.5), (-18, 0), lambda u: u ** 1.4)), -1))
@roar('tideBishop')  # the voice under the water
def _(t, r):
    v = ork('oh_rr1', r, 8, sub=0.9, hz=14, shake=0.7); return big('nave', 0.4, (0, lp(v, 1400), 0), (0.1, v, -8), (0, wide(S('water/loop_bubbles_02', rate=0.5, dur=2.4, fade=1)), -5), (0, held('tuba', 34, 2.6, r=1.4), -5), (0.1, wide(S('water/splash_05', rate=0.5)), -5), (0, boom(), -4))
@fall('tideBishop')
def _(t, r): v = fallv('argh_rr2', r, 0.7, 0.3); return big('nave', 0.4, (0, lp(v, 1700)), (0.7, wide(S('water/splash_03', rate=0.45)), -1), (0.9, wide(S('water/splash_12', rate=0.45)), -3), (0.9, boom(), -3), (1.1, wide(S('water/loop_bubbles_1', rate=0.6, dur=2, fade=1.2)), -5), (0.3, vari(held('tuba', 34, 3, r=1.5), np.linspace(1, 0.7, 9)), -7))
@roar('organist')  # every key at once
def _(t, r): return big('nave', 0.45, (0, K(chord('organ', [36, 43, 48, 54, 55, 60, 61, 66], 3.4, a=0.004), (0, 1), (0.55, 0.85), (1, 0)), 0), (0, held('pedal', 24, 3.4, r=1.2), -2), (0.25, ork('ay_rr1', r, 8, sub=0.8), -4), (0, S('m1/slam_07', rate=0.6), -6))
@fall('organist')
def _(t, r): return big('nave', 0.45, (0, vari(chord('organ', [36, 42, 48, 55, 61], 5, a=0.004), curve(30, (0, 1), (0.35, 0.96), (0.7, 0.7), (1, 0.45))), -1), (0.1, fallv('ay_rr1', r), -4), (1.7, boom(), -1), (1.7, S('vcsl/rode_blower', dur=1.8, fade=1.2), -10), (1.75, wide(S('bfh/bfh1_metal_falling_01', rate=0.6)), -5), (1.9, wide(S('wm/wood_falling_05', rate=0.5)), -6))
@roar('ossuarch')  # a tower of bones breathing in
def _(t, r): return big('hall', 0.35, (0, rev(breathy(r, 0.7, 'a', size=0.6)), -5), (0.5, ork('ugh_rr3', r, 10, sub=0.9, hz=20), 0), (0.5, breathy(r, 1.8, 'o', size=0.6), -3), (0.45, wide(rattle(r, 1.6, 70, (200, 900))), -2), (0.5, S('vcsl/vibraslap_rr2', rate=0.35, fade=1), -6), (0.5, boom(), -3))
@fall('ossuarch')
def _(t, r): return big('hall', 0.35, (0, fallv('ugh_rr3', r, 0.7, 0.4), -1), (0, S('wm/wood_breaking_01', rate=0.4), -2), (0.7, wide(rattle(r, 2.6, 170, (180, 1500), lambda u: u ** 1.5)), 0), (0.7, S('ken/mining_001', rate=0.5), -4), (0.7, boom(), -1), (1.0, breathy(r, 2.0, 'u', size=0.6), -8))
@roar('ashWidow')  # a fire that grieves
def _(t, r): return big('hall', 0.35, (0, S('c1/scream_01', rate=0.62, fade=0.5), -3), (0.05, ork('ea_from_bear_rr1', r, 2, sub=0.6, shake=0.35), 0), (0, wide(S('rpg/spell_fire_04', rate=0.6, fade=0.7)), -3), (0.1, wide(crackle(r, 2.2, 90)), -12), (0, K(choir(r, [220, 233, 311], 2.4, 'a', 'o', voices=2, scoop=-0.1), (0, 0), (0.2, 1), (1, 0)), -8), (0, boom(), -6))
@fall('ashWidow')
def _(t, r): return big('hall', 0.4, (0, fallv('ea_from_bear_rr1', r, 1.0, 0.45, down=0), -1), (0, S('c1/scream_02', rate=0.5, fade=0.8), -6), (0.8, wide(S('rpg/spell_fire_03', rate=0.5, fade=1)), -2), (0.9, boom(), -3), (1.0, wide(crackle(r, 2.6, 70)), -9), (1.0, K(choir(r, [220, 207.7], 2.6, 'a', 'u', voices=3, scoop=0.1), (0, 0.8), (1, 0)), -8), (1.8, wide(S('ken/footstep_snow_002', rate=0.4)), -8))
@roar('doorkeeper', mix=-12)  # a gate that speaks
def _(t, r): return big('below', 0.35, (0, S('m2/door_03', rate=0.6), -1), (0.02, wide(S('kr/creak2', rate=0.28, fade=0.6)), -3), (0.1, wide(S('m1/door_01', rate=0.4, fade=0.8)), -6), (0.6, ork('oh_rr1', r, 11, sub=0.9, hz=18), 0), (0.6, struck('iron', 62, 3, r), -4), (0.6, boom(), -2), (1.4, S('m1/slam_05', rate=0.5), -5), (1.4, thump(80, 34, 0.08, 0.7), -4))
@fall('doorkeeper', mix=-12)
def _(t, r): return big('below', 0.4, (0, fallv('oh_rr1', r, 0.62, 0.3)), (0.4, wide(S('kr/creak1', rate=0.25, fade=0.8)), -3), (1.9, S('m1/slam_01', rate=0.45), 0), (1.9, boom(), 1), (1.9, struck('iron', 55, 3.5, r), -3), (2.1, wide(S('bfh/bfh1_metal_falling_01', rate=0.5)), -6))
@roar('hollowSaint', mix=-13)  # the choir, backwards
def _(t, r):
    c = choir(r, [110, 164.8, 220, 233.1], 2.4, 'a', 'o', voices=4, breath=0.25); c = K(c, (0, 1), (1, 0)); return big('below', 0.5, (0, rev(c), 0), (2.3, choir(r, [55, 110, 116.5], 1.8, 'o', 'u', voices=4) * np.linspace(1, 0, int(1.8 * SR))[:, None], -2), (2.3, ork('o_from_go_rr1', r, 9, sub=0.9, hz=16, shake=0.3), -3), (2.3, boom(), -2), (0, held('glassrub', 75, 4, r=2), -16))
@fall('hollowSaint', mix=-13)
def _(t, r): return big('below', 0.5, (0, vari(choir(r, [110, 164.8, 220, 246.9, 330], 3.6, 'a', 'u', voices=4, breath=0.3), np.linspace(1.0, 0.5, 20)), 0), (0.3, fallv('o_from_go_rr1', r, 0.7, 0.35), -4), (2.4, wide(S('vsco/glass_break2', rate=0.5)), -8), (2.4, boom(), -1), (2.6, struck('bell', 110, 3, r), -7))
@roar('tallyman', mix=-13)  # a bow drawn over a coffin lid
def _(t, r): return big('crypt', 0.3, (0, wide(note('arco', 26, 2.4, r=1.2)), -1), (0.0, wide(note('arco', 27, 2.4, r=1.2)), -4), (0.2, ork('ugh_rr3', r, 9, sub=0.8, hz=15), -1), (0, wide(S('vsco/brick_scrape', rate=0.6, dur=1.6, fade=0.8)), -8), *[(1.5 + 0.22 * i, S('wm/wood_hit_08', rate=0.8), -3 - i) for i in range(4)], (0, boom(), -6))
@fall('tallyman', mix=-13)
def _(t, r): return big('crypt', 0.35, (0, vari(note('arco', 28, 3.6, r=1.6), np.linspace(1, 0.5, 16)), -1), (0.1, fallv('ugh_rr3', r, 0.7, 0.35), -2), (1.6, S('m1/slam_06', rate=0.45), 0), (1.6, boom(), -1), (1.7, wide(S('book/riffle pages 1', dur=1.8, fade=0.8)), -8), (2.0, wide(S('mud/mud_04', rate=0.4)), -7))

@roar('pruner', mix=-13)  # shears opened wide, and a breath under glass
def _(t, r): return big('hall', 0.35, (0, wide(S('vcsl/brakedrum1_bowed_rr2_mid', rate=0.55, dur=2.4, fade=1)), -6), (0.0, S('bfh/bfh1_metal_falling_01', rate=0.9, dur=0.8, fade=0.4), -8), (0.5, struck('iron', 155, 2.2, r), -5), (0.12, breathy(r, 1.0, 'a', size=0.7), -6), (0.55, ork('ey_rr1', r, 6, sub=0.8, hz=26), 0), (0.55, S('m1/slam_05', rate=0.8), -5), (0.55, boom(), -4))
@fall('pruner', mix=-13)
def _(t, r): return big('hall', 0.4, (0, fallv('ey_rr1', r, 0.85, 0.4)), (0.45, wide(grains(r, [S(f'ken/metal_light_00{i}') for i in range(5)], 50, 1.4, (1.1, 1.9), (-16, 0), lambda u: u ** 0.8)), -4), (0.9, S('wm/wood_breaking_01', rate=0.55), -1), (1.7, S('wm/wood_falling_05', rate=0.6), -3), (1.7, boom(), -2), (1.8, struck('iron', 98, 3, r), -7))
@roar('firstTree', mix=-13)  # a trunk that bends, and everybody hanging in it
def _(t, r): return big('below', 0.35, (0, wide(S('kr/creak2', rate=0.3, fade=0.6)), 0), (0.2, S('wm/wood_cracking_02', rate=0.4), -2), (0.5, K(choir(r, [73.4, 87.3, 110, 116.5], 2.4, 'u', 'a', voices=4, breath=0.3), (0, 0), (0.35, 1), (1, 0)), -4), (0.6, ork('oh_rr1', r, 12, sub=1.0, hz=14, shake=0.5), 0), (0.6, boom(), -2), (0.3, wide(S('vsco/brick_scrape', rate=0.4, fade=0.8)), -10))
@fall('firstTree', mix=-13)
def _(t, r): return big('below', 0.4, (0, fallv('oh_rr1', r, 0.6, 0.28)), (0.1, wide(S('kr/creak1', rate=0.25, fade=0.9)), -1), (0.9, S('wm/wood_breaking_01', rate=0.35), 0), (0.2, wide(S('rpg/spell_fire_03', rate=0.5, fade=1)), -6), (2.0, S('wm/wood_falling_05', rate=0.45), -1), (2.0, boom(), 0), (1.0, K(choir(r, [110, 130.8, 164.8], 2.8, 'a', 'u', voices=4), (0, 0.9), (1, 0)), -8))
@snd('break_wood', 3, -15, pr=2, vary=0.05, st=False, far=True, fade=0.2)  # a bough gives way
def _(t, r): return at((0, S(['wm/wood_breaking_01', 'wm/wood_cracking_02', 'wm/wood_cracking_03'][t], rate=0.75)), (0.02, S('wm/wood_hit_05', rate=0.6), -5), (0.12, S('wm/wood_falling_05', rate=0.8, dur=0.7, fade=0.4), -8))
@snd('bees', 3, -24, pr=1, vary=0.05, st=False, far=True, fade=0.25)  # a handful of bees let go
def _(t, r):
    n = int(0.9 * SR); y = np.zeros(n)
    for i in range(9):
        f = r.uniform(190, 265) * (1 + 0.05 * np.cumsum(r.normal(0, 1, n)) / np.sqrt(n)) * (1 + 0.03 * np.sin(np.arange(n) / SR * r.uniform(20, 40) + r.uniform(0, 6))); ph = 2 * np.pi * np.cumsum(f) / SR; a = np.sin(np.clip(np.linspace(-r.uniform(0, 0.4), 1.2, n), 0, 1) * np.pi) ** 0.7
        y += a * sum(np.sin(h * ph) / h ** 0.75 for h in range(1, 14)) * r.uniform(0.5, 1)
    return lp(hp(y / (np.abs(y).max() + 1e-9), 180), 4200)
@snd('sting_warden', 1, -14, pr=3, vary=0, st=True, far=True, fade=1.5, q=2)
def _(t, r):
    low = at((0, chord('bass', [28, 35], 6, r=3)), (0, chord('tuba', [28, 35, 40], 4.5, r=3), -4), (0, chord('trombone', [40, 46, 47], 4, r=2.5), -6)); tr = K(chord('cellotrem', [40, 46, 52, 53], 6, r=2), (0, 0.2), (0.45, 1), (0.6, 0.5), (1, 0))
    return room(at((0, S('vsco/gonghit_fff', dur=6, fade=4), -4), (0, low), (0, tr, -5), (0, S('vsco/timpani3_hit_v4_rr1_sum', fade=0.8), -2), (0.34, S('vsco/timpani3_hit_v4_rr2_sum', fade=0.8), -5), (2.7, S('vsco/timpani1_hit_v3_rr1_sum', fade=0.8), 0), (2.7, chord('trombone', [34, 40, 46], 3, r=2.4), -3), (0, K(choir(r, [82.4, 123.5, 130.8], 6, 'o', 'a', voices=3), (0, 0), (0.45, 1), (1, 0)), -8)), 'hall', 0.3, 5000)
@snd('elite', 3, -14, pr=3, vary=0.02, st=True, fade=0.8, bal=0.2, q=2)
def _(t, r):
    n = [31, 30, 33][t]; return room(at((0, chord('trombone', [n + 3, n + 9, n + 10], 2.2, r=1.6)), (0, chord('tuba', [n - 9, n + 3], 2.4, r=1.6), -2), (0, S('vsco/timpani2_hit_v4_rr1_sum', fade=0.6), -1), (0, S('vsco/gonghit_mf', dur=2.5, fade=2), -9), (0.05, ork(['argh_rr1', 'ey_rr1', 'ay_rr2'][t], r, 7, sub=0.8), -5), (0, boom(), -4)), 'hall', 0.3, 5000)
@snd('death', 1, -12, pr=3, vary=0, st=True, fade=1.2, q=2, bal=0.5)
def _(t, r):
    return room(at((0, struck('bell', 98, 4, r), -1), (0, S('vsco/gonghit_f', dur=4, fade=3), -7), (0, boom(), -1), (0.0, S('mud/mud_14', rate=0.5), -7), (0.25, chord('basssoft', [26, 33, 38], 4, r=2.6), -3), (0.4, K(choir(r, [73.4, 110, 146.8, 174.6], 3.8, 'a', 'u', voices=3), (0, 0), (0.25, 1), (1, 0)), -5), (1.8, struck('bell', 92.5, 3, r), -6), (0.6, S('ork/inhale_rr6', rate=0.6, fade=0.3), -13)), 'nave', 0.4, 4500)
