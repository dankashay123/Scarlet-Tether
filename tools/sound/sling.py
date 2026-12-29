# Round 252: the Ossuarist. Dry bone, a braided cord, lead, and small warm lights. All of it goes in its own pack
# (`sling`), fetched only for those who play one. Recordings come from the first library only (cc0-public-domain-sounds);
# the rest is made here. What plays several times a second (slinghum, slingthrow, boneclick, bonehit, lightshot) is
# short, dry and held down between 2 and 4 kHz, so it does not tire the ear.
from kit import *
from book import snd

P = dict(far='sling')
BONES = [0, 2, 3, 5, 7]  # how far the takes of a bone rise, in semitones
LAMP = [0, 3, 5, 7, 10]  # the notes the little lights sing on
mild = lambda x, g=-5: bell(x, 2900, g, 0.7)  # the band that tires the ear, turned down
def knock(r, f, d=0.05, b=0.6, v=-8):  # two dry bones: the clear part, and the dull touch under it
    return at((0, struck('bone', f, d, r, det=0.03, bright=b, soft=0.0006)), (0, S(f'ken/wood_light_00{r.integers(5)}', rate=r.uniform(1.3, 1.6), dur=0.05), v))
rattle = lambda r, n, dur, lv=(-20, -4), f=640, when=None: grains(r, [knock(r, f * k, 0.045, 0.5) for k in (0.8, 1, 1.3, 1.6)], n, dur, (0.8, 1.3), lv, when)
stones = lambda r, n, dur, lv=(-22, -6): grains(r, [S(f'bfh/bfh1_rock_falling_0{i}', dur=0.14, pk=True, hi=6000) for i in (3, 4, 8)], n, dur, (0.6, 1.2), lv)
panes = lambda r, n, dur, lv=(-22, -6), f=1250: grains(r, [struck('glass', f * k, 0.16, r, bright=0.6) for k in (1, 1.26, 1.5, 1.9)], n, dur, (0.8, 1.3), lv)
crunch = lambda r, t, rate=0.8, d=0.2: S(f'bfh/bfh1_wood_breaking_0{3 + t % 2}', pk=True, rate=rate, dur=d, hi=6500)
def lamp(r, f, d=0.5, soft=0.008): return modal([(f, d, 1), (f * 1.004, d * 0.9, 0.5), (f * 2, d * 0.5, 0.3), (f * 3.01, d * 0.25, 0.1)], d * 1.05, r, soft=soft)  # a small warm light: round, no edge
def shine(r, dur, f, n=5, a=0.12):  # a beam standing in the air
    m = int(dur * SR); t = np.arange(m) / SR; y = sum(np.sin(PI2 * f * k * t * (1 + r.uniform(-0.003, 0.003)) + r.uniform(0, 6)) / (k ** 1.1) for k in range(1, n + 1)); return norm(y * curve(m, (0, 0), (a, 1), (0.55, 0.55), (1, 0)) * (1 + 0.18 * np.sin(PI2 * 7.5 * t)))
def turns(r, dur, hz0, hz1, f, low=0.35):  # something going round: louder and higher each time it comes past
    n = int(dur * SR); t = np.linspace(0, 1, n); ph = np.cumsum(np.linspace(hz0, hz1, n)) / SR; k = (0.5 - 0.5 * np.cos(PI2 * ph)) ** 1.6
    return norm(swept(noise(r, dur, -3), f * 2 ** (0.9 * k), 0.75) * (low + (1 - low) * k))
def cord(r, t, rate=1.0): return S(f'kr/handlesmallleather{["", "2"][t % 2]}', pk=True, rate=rate, dur=0.09, hi=5000)

# --- the sling and its bones
@snd('slinghum', 5, -31, send=0.04, pr=0, vary=0.05, **P)  # the sling whirled: air and a low note of the cord
def _(t, r): x = turns(r, 0.4, 5.0, 8.6, 380 + 34 * t); n = len(x); u = np.arange(n) / SR; hum = np.sin(PI2 * np.cumsum(np.linspace(190, 300, n) * (1 + 0.012 * t)) / SR); return at((0, x * curve(n, (0, 0), (0.3, 0.6), (0.8, 1), (1, 0))), (0, np.tanh(2 * hum) * curve(n, (0, 0), (0.75, 1), (1, 0)) * (0.6 + 0.4 * np.sin(PI2 * 7 * u)), -15))
@snd('slingthrow', 6, -26, send=0.08, pr=1, vary=0.05, bal=0.2, **P)  # let go: the cord snaps out, the bone is gone
def _(t, r): return at((0, whoosh(r, 0.17 + 0.01 * (t % 3), (420, 1500 + 90 * t, 620), 0.75, 0.24, 1.7, flutter=0.1, tilt=-4)), (0, cord(r, t, 1.1 + 0.05 * t), -5), (0, thump(230, 110, 0.015, 0.07), -7), (0.004, lp(crackle(r, 0.02, 220), 5200), -15))
@snd('boneclick', 6, -26, send=0.1, pr=1, vary=0.02, **P)  # a bone hits and leaves again; each take a step higher than the one before
def _(t, r): f = 520 * semi([0, 2, 4, 5, 7, 9][t]); return at((0, mild(knock(r, f, 0.055, 0.6, -5), -3)), (0, S('wm/wood_hit_05', rate=1.5 + 0.08 * t, dur=0.05, hi=5000), -7), (0, lp(crackle(r, 0.006, 900), 5500), -13), (0, thump(260, 170, 0.01, 0.04), -13))
@snd('bonehit', 6, -22, send=0.1, pr=1, vary=0.05, bal=0.2, **P)  # the last hit, heavier, a splinter breaking off
def _(t, r): f = 330 * semi(BONES[t % 5] * 0.6); return at((0, mild(knock(r, f * 1.25, 0.1, 0.65, -5), -3)), (0, S(f'ken/punch_medium_00{t % 5}', pk=True, dur=0.14, lo=120), -7), (0, thump(180, 74, 0.02, 0.12), -5), (0.006, crunch(r, t, 1.1, 0.09), -7))

# --- stakes
@snd('stakein', 4, -19, send=0.18, pr=2, vary=0.04, bal=0.25, speak=1.6, **P)  # a stake driven up through stone
def _(t, r): return at((0, S(f'ken/mining_00{t}', pk=True, dur=0.35, lo=70), -4), (0, thump(140, 52, 0.03, 0.22, g=2.4), -5), (0, S(f'bfh/bfh1_rock_breaking_01', dur=0.3, rate=0.7 + 0.05 * t, hi=5000), -2), (0.02, knock(r, 300 + 18 * t, 0.18, 0.7), 0), (0.05, stones(r, 6, 0.3), -2))
@snd('stakering', 6, -25, send=0.2, pr=1, vary=0.02, **P)  # a bone off a stake: it rings like a wooden bar, brighter each take
def _(t, r): f = 440 * semi([0, 2, 4, 7, 9, 12][t]); return at((0, struck('bone', f, 0.26, r, det=0.012, bright=0.45, soft=0.0008)), (0, struck('wood', f * 1.5, 0.12, r, bright=0.5), -10), (0, mild(knock(r, f * 1.3, 0.04, 0.5)), -7))
@snd('stakebreak', 4, -21, send=0.14, pr=1, vary=0.05, bal=0.5, **P)
def _(t, r): return at((0, crunch(r, t, 0.65, 0.3)), (0, thump(170, 60, 0.03, 0.16), -3), (0, knock(r, 260 + 20 * t, 0.12, 0.7), -3), (0.03, rattle(r, 9, 0.38, (-18, -5), 560), -3), (0.05, stones(r, 4, 0.3), -9))

# --- hood-lights
@snd('lightup', 5, -28, send=0.3, pr=1, vary=0.008, **P)  # a light caught: small and warm
def _(t, r): f = 440 * semi(LAMP[t]); return at((0, lamp(r, f, 0.42, 0.014)), (0.05, lamp(r, f * 1.5, 0.36, 0.014), -6), (0, lp(whoosh(r, 0.22, (300, 900, 500), 0.8, 0.5, 1.6), 1800), -13))
@snd('lightshot', 5, -27, send=0.16, pr=1, vary=0.015, **P)  # a light let fly: its note falls away with it
def _(t, r): f = 660 * semi(LAMP[t]); n = int(0.2 * SR); u = np.arange(n) / SR; ph = PI2 * np.cumsum(f * (0.72 + 0.55 * np.exp(-u * 22))) / SR; return at((0, (np.sin(ph) + 0.25 * np.sin(2 * ph)) * env(n, 0.003, 0.2)), (0, whoosh(r, 0.18, (700, 1700, 800), 0.8, 0.2, 1.6), -8), (0, thump(260, 140, 0.012, 0.05), -12))

# --- lead seals, walls, the box
@snd('sealsnap', 5, -20, send=0.14, pr=2, vary=0.05, bal=0.2, speak=0.8, **P)  # lead jaws: a short iron shut with a dull weight in it
def _(t, r): return at((0, S(f'ken/metal_heavy_00{t % 5}', pk=True, dur=0.16, rate=0.8)), (0, mild(struck('iron', 360 + 26 * t, 0.12, r, bright=0.6)), -1), (0, thump(170, 62, 0.02, 0.15, g=2.4), -5), (0.028, S(f'ken/metal_medium_00{(t + 2) % 5}', dur=0.1, rate=0.7), -7), (0, crunch(r, t, 1.0, 0.1), -10))
@snd('wallup', 4, -18, send=0.18, pr=2, vary=0.03, bal=0.3, **P)  # bones pushed up one against the other into a wall
def _(t, r): return at((0, thump(110, 46, 0.05, 0.4, g=2.6), -4), (0, S('bfh/bfh1_rock_breaking_01', rate=0.55 + 0.04 * t, dur=0.5, hi=4500), -5), *[(0.05 * i + r.uniform(0, 0.02), knock(r, 250 * semi(2 * i + t), 0.13, 0.6), -3 - 0.6 * i) for i in range(7)], (0.02, rattle(r, 16, 0.5, (-20, -7), 480), -2), (0.06, stones(r, 8, 0.5), -8))
@snd('boxland', 4, -20, send=0.14, pr=2, vary=0.04, bal=0.3, **P)  # the casket set down hard: wood, a gilt lid, bones shifting
def _(t, r): return at((0, S(f'wm/wood_slam_0{1 + t}', pk=True, rate=0.8, dur=0.3)), (0, thump(140, 56, 0.03, 0.2, g=2.3), -4), (0.004, mild(struck('plate', 540 + 40 * t, 0.26, r, bright=0.55)), -13), (0.03, rattle(r, 8, 0.26, (-18, -6), 700), -5))
@snd('boxswap', 4, -18, send=0.35, pr=2, vary=0.015, fade=0.15, **P)  # two places changed: the air closes twice, a bell, bones
def _(t, r): f = 392 * semi([0, 2, -2, 3][t]); return at((0, rev(whoosh(r, 0.16, (300, 1500, 500), 0.9, 0.2, 1.5)), -6), (0.13, struck('bell', f, 0.95, r, bright=0.7)), (0.13, thump(170, 60, 0.03, 0.2, g=2.3), -2), (0.14, whoosh(r, 0.3, (1400, 700, 280), 0.9, 0.12, 1.6), -7), (0.15, rattle(r, 9, 0.32, (-16, -4), 620), -4))
@snd('dustkick', 4, -24, send=0.08, pr=1, vary=0.06, bal=0.2, **P)  # a slide and a handful of bone dust thrown
def _(t, r): d = 0.36 + 0.03 * t; n = int(d * SR); return at((0, bp(noise(r, d, -2), 350, 4200) * curve(n, (0, 0), (0.08, 1), (0.4, 0.5), (1, 0)) * (0.7 + 0.3 * lp(r.standard_normal(n), 60, 1) / 0.05).clip(0.2, 1.3)), (0.02, whoosh(r, 0.3, (300, 1100, 420), 0.8, 0.25, 1.6), -2), (0, thump(140, 70, 0.02, 0.1), -6), (0.06, stones(r, 6, 0.24, (-22, -10)), -5))
@snd('spurs', 3, -20, send=0.16, pr=2, vary=0.03, bal=0.2, **P)  # the ring of bones starts to turn: it winds up, clicking
def _(t, r): return at((0, turns(r, 0.8, 4, 13, 420 + 40 * t, 0.2) * curve(int(0.8 * SR), (0, 0), (0.6, 1), (1, 0)), -4), *[(0.72 * (1 - (1 - i / 11) ** 1.7), mild(knock(r, 400 * semi(i + t), 0.05, 0.5)), -9 + 0.6 * i) for i in range(11)], (0, thump(130, 70, 0.04, 0.2), -4))

# --- lead, glass, the skull, the jaw
@snd('leadthrow', 5, -21, send=0.08, pr=1, vary=0.04, bal=0.35, **P)  # a heavy ball leaves the sling
def _(t, r): return at((0, whoosh(r, 0.3, (180, 760 + 40 * t, 240), 0.8, 0.26, 1.7, flutter=0.15, tilt=-4)), (0, cord(r, t, 0.8), -5), (0, thump(150, 62, 0.03, 0.17, g=2.3), -2), (0.01, mild(struck('iron', 300 + 18 * t, 0.12, r, bright=0.4)), -16))
@snd('leadbank', 6, -20, send=0.16, pr=2, vary=0.04, bal=0.15, speak=1.8, **P)  # the ball on wall or stake: lead does not ring, the stone cracks
def _(t, r): return at((0, S(f'ken/plate_heavy_00{t % 5}', pk=True, dur=0.13, rate=0.7, hi=4000), -3), (0, thump(170, 58, 0.025, 0.2, g=2.5), -5), (0, struck('stone', 420 * semi(t), 0.09, r, bright=0.8), 0), (0.004, S('bfh/bfh1_rock_hit_01', rate=0.7 + 0.05 * t), -4), (0.03, stones(r, 5, 0.24), -7))
@snd('glassbeam', 5, -21, send=0.35, pr=2, vary=0.012, fade=0.12, **P)  # light through a leaded pane
def _(t, r): f = 330 * semi([0, 3, 5, 7, 10][t]); return at((0, shine(r, 0.62, f, 6, 0.08)), (0, lamp(r, f * 2, 0.4, 0.004), -5), (0, mild(struck('glass', f * 4, 0.22, r, bright=0.5)), -13), (0, whoosh(r, 0.5, (500, 2100, 900), 0.9, 0.14, 1.5), -8), (0, thump(150, 70, 0.03, 0.14), -5))
@snd('skullthump', 5, -17, send=0.2, pr=2, vary=0.04, bal=0.4, speak=1.2, **P)  # the burst: hollow, then shards
def _(t, r): return at((0, thump(150, 44, 0.04, 0.32, g=2.7), -2), (0, struck('wood', 215 + 14 * t, 0.16, r, bright=0.8), -3), (0, crunch(r, t, 0.6, 0.26), -3), (0, S(f'ken/punch_heavy_00{t}', pk=True, dur=0.2, rate=0.8), -4), (0.02, rattle(r, 14, 0.42, (-18, -4), 600), -4), (0.01, whoosh(r, 0.32, (1100, 600, 200), 1, 0.1, 1.4), -9))
@snd('jawspin', 4, -24, send=0.12, pr=1, vary=0.03, **P)  # the jawbone turning in the air: it beats as it comes past
def _(t, r): d = 0.7; n = int(d * SR); a = curve(n, (0, 0), (0.15, 1), (0.6, 0.8), (1, 0)); return at((0, turns(r, d, 11, 9, 430 + 35 * t, 0.12) * a), *[(0.045 + 0.095 * i, struck('bone', 310 * semi(t) * (1 + 0.02 * i), 0.07, r, bright=0.4, soft=0.004), -13 - 0.8 * i) for i in range(6)], (0, shine(r, d, 392 + 22 * t, 3, 0.3), -19))
@snd('bolaswrap', 4, -21, send=0.1, pr=2, vary=0.05, bal=0.35, **P)  # cords whip round and pull tight, three weights knock
def _(t, r): return at(*[(0.075 * i, whoosh(r, 0.12, (420 + 120 * i, 1300 + 200 * i, 600), 0.7, 0.4, 1.6), -5) for i in range(3)], *[(0.1 + 0.07 * i * (1 - 0.12 * i), mild(knock(r, (360 + 30 * t) * semi(3 * i), 0.07, 0.55)), -2) for i in range(3)], (0.25, cord(r, t, 0.75), -1), (0.26, S(f'wm/wood_squeak_0{1 + t % 2}', dur=0.16, rate=0.6, hi=4000), -14), (0.25, thump(150, 72, 0.025, 0.13), -3))
@snd('ventsopen', 4, -20, send=0.16, pr=2, vary=0.03, bal=0.3, **P)  # the lid unlatched, the bones in it rattle, light comes out
def _(t, r): return at((0, S('kr/metallatch', pk=True, rate=0.9 + 0.04 * t, dur=0.12, hi=6500), -7), (0.05, S(f'wm/wood_close_0{1 + t % 2}', rate=0.9, dur=0.2), -3), (0.07, vari(S(f'pill/{["glucosamine", "multivitamin"][t % 2]} - shake {1 + t // 2}', hi=6500), 0.72), -5), (0.09, rattle(r, 18, 0.5, (-18, -4), 560, lambda u: u ** 1.2), -2), (0.06, shine(r, 0.7, 262 * semi([0, 3, 5, 7][t]), 5, 0.25), -10), (0.05, thump(130, 66, 0.03, 0.15), -4))

# --- Reckonings
@snd('ribsup', 3, -16, send=0.3, pr=3, vary=0.02, bal=0.3, fade=0.2, speak=1.6, **P)  # great ribs break out of the floor on both sides and close
def _(t, r): return at((0, thump(100, 38, 0.07, 0.7, g=2.8), -4), (0, S('bfh/bfh1_rock_breaking_01', rate=0.42 + 0.03 * t, dur=0.9, hi=4500), -4), (0.04, S(f'bfh/bfh1_rock_falling_0{[1, 3, 9][t]}', rate=0.6, dur=0.9, hi=5000), -9), *[(0.06 + 0.075 * i, at((0, struck('wood', 220 * semi(2 * i + t), 0.32, r, bright=0.75)), (0, knock(r, 260 * semi(2 * i + t), 0.12, 0.6), -5), (0, crunch(r, i, 0.6, 0.16), -9)), -3) for i in range(8)], (0.72, at((0, thump(150, 50, 0.04, 0.35, g=2.6), -4), (0, knock(r, 230, 0.2, 0.7))), -1), (0.1, stones(r, 18, 1.0), -7))
@snd('windowfall', 3, -15.5, send=0.4, pr=3, vary=0.015, bal=0.3, fade=0.4, **P)  # the great window breaks upward out of the floor
def _(t, r): f = 294 * semi([0, 2, 3][t]); return at((0, thump(110, 42, 0.05, 0.5, g=2.6), -3), (0, S(f'bfh/bfh1_glass_breaking_0{[1, 3, 6][t]}', rate=0.55, dur=0.9, hi=9000, pk=True), -3), (0, S(f'ken/glass_heavy_00{t}', rate=0.7, pk=True), -4), *[(0.035 * i, struck('glass', f * 2 * semi(k), 0.8, r, bright=0.55), -8 - 0.5 * i) for i, k in enumerate((0, 7, 12, 15, 19, 24))], (0, whoosh(r, 0.9, (260, 1500, 2600), 1.0, 0.35, 1.3), -5), (0.1, panes(r, 40, 1.1, (-20, -5)), 0), (0.02, shine(r, 1.2, f, 6, 0.1), -7))
@snd('postfall', 4, -17, send=0.35, pr=3, vary=0.03, bal=0.2, fade=0.15, speak=2.2, **P)  # a gilded post lands on its end
def _(t, r): f = 196 * semi([7, 9, 10, 12][t]); return at((0, thump(120, 40, 0.05, 0.42, g=2.8), -5), (0, S(f'ken/plate_heavy_00{t}', pk=True, rate=0.6, dur=0.4), -5), (0, struck('bell', f, 0.9, r, bright=0.85), 1), (0, struck('wood', 170 + 12 * t, 0.2, r), -2), (0, S('bfh/bfh1_rock_breaking_01', rate=0.6, dur=0.35, hi=5500), -4), (0.05, stones(r, 9, 0.45), -8))
@snd('sealbroken', 3, -15.5, send=0.4, pr=3, vary=0.01, bal=0.25, fade=0.5, **P)  # the seal cracks, the great beam, a crowd of small voices in it
def _(t, r):
    f = 220 * semi([0, 2, -2][t]); c = choir(r, [f * 2, f * 2 * semi(3), f * 2 * semi(7), f * 4], 1.5, 'u', 'a', voices=5, breath=0.09, size=1.18, det=0.011, scoop=0.06).mean(1); n = len(c)
    return at((0, S(f'bfh/bfh1_rock_breaking_01', rate=0.8, dur=0.2, hi=6000), -4), (0, S(f'ken/metal_heavy_00{t}', pk=True, rate=0.6, dur=0.25), -5), (0.03, thump(120, 40, 0.06, 0.55, g=2.8), -2), (0.03, norm(c) * curve(n, (0, 0), (0.12, 1), (0.6, 0.8), (1, 0)), -1), (0.03, shine(r, 1.35, f, 9, 0.05), -4), (0.03, whoosh(r, 1.2, (400, 2000, 700), 1.1, 0.15, 1.2), -6), (0.05, panes(r, 14, 0.9, (-26, -12)), -8))
@snd('dicethrow', 5, -19, send=0.16, pr=2, vary=0.03, bal=0.3, **P)  # bone dice on stone
def _(t, r): return at((0, S(f'casino/dicethrow{1 + t % 4}', rate=0.92 + 0.04 * (t // 4), dur=0.6)), *[(0.02 + 0.3 * (i / 5) ** 0.8 + r.uniform(0, 0.015), mild(knock(r, 460 * semi(r.integers(0, 8)), 0.06, 0.5)), -4 - 1.6 * i) for i in range(5)], (0.01, thump(190, 90, 0.02, 0.09), -6))
@snd('luckycoin', 4, -21, send=0.3, pr=2, vary=0.012, fade=0.12, **P)  # a coin flicked, ringing as it turns
def _(t, r): f = 1175 * semi([0, 2, 3, 5][t]); n = int(0.75 * SR); u = np.arange(n) / SR; y = modal([(f, 0.7, 1), (f * 1.006, 0.65, 0.7), (f * 1.52, 0.5, 0.45), (f * 2.41, 0.3, 0.22), (f / 2, 0.4, 0.35)], 0.75, r, soft=0.001); return at((0, y * (0.62 + 0.38 * np.cos(PI2 * (17 * u - 5 * u * u)))), (0, S('ken/tin_medium_000', dur=0.07, hi=5000), -9), (0, thump(240, 130, 0.012, 0.05), -10))
@snd('collectbell', 3, -18, send=0.5, pr=3, vary=0.006, fade=0.4, **P)  # a small altar bell rung twice, many lights answering
def _(t, r): f = 587 * semi([0, 2, 3][t]); return at((0, struck('bell', f, 1.1, r, bright=0.6)), (0.2, struck('bell', f, 1.2, r, bright=0.5), -3), *[(0.12 + 0.055 * i, lamp(r, f * semi([0, 3, 7, 10, 12, 15, 19, 12, 7, 15][i]), 0.5, 0.012), -11 - 0.4 * i) for i in range(10)], (0, thump(170, 80, 0.03, 0.16), -5), (0.05, whoosh(r, 0.9, (400, 1300, 700), 0.9, 0.4, 1.3), -13))
@snd('seedgrow', 4, -20, send=0.16, pr=2, vary=0.03, bal=0.35, fade=0.1, **P)  # wood growing: it creaks up and spreads, leaves open
def _(t, r): d = 0.85; n = int(d * SR); return at((0, vari(S(f'kr/creak{1 + t % 3}', hi=5000), np.linspace(0.55, 0.95, 50) * (1 + 0.04 * t)), -8), (0, grains(r, [S(f'wm/wood_cracking_0{i}', pk=True, dur=0.07, hi=5000) for i in (1, 2, 4)], 16, 0.7, (0.5, 0.9), (-18, -4), lambda u: u ** 0.8), -4), *[(0.09 * i, struck('wood', 200 * semi(3 * i + t), 0.14, r, bright=0.6, soft=0.003), -8) for i in range(7)], (0, thump(120, 60, 0.05, 0.3), -3), (0.3, bp(noise(r, d - 0.3, -2), 900, 4800) * curve(int((d - 0.3) * SR), (0, 0), (0.4, 1), (1, 0)), -17))
