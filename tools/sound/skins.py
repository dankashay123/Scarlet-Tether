# Round 207: what each premium skin sounds like. A skin has one voice, `soul`, heard in everything its wearer does with a
# weapon: the Saint's bolt leaving (`shot_<id>`), the Vesper's cut (`cut_<id>`), the Anchoress's shard (`cast_<id>`, notes
# of one chord), what is laid over a blow that lands (`land_<id>`) and wide moves (`wave_<id>`: the censer, the whirl,
# a volley). The weapon itself is still heard underneath: wood and string, steel, glass. All of it goes in its own pack
# (`skin`), fetched only by those who wear one.
from kit import *
from book import snd, BOOK
import combat  # noqa: F401  the plain weapons underneath

under = lambda name, t, r: BOOK[name]['fn'](t % BOOK[name]['n'], r)
def glide(f0, f1, dur, d, wob=0.0, rate=6.0, h=((1, 1.0),)):
    """A tone that slides from f0 to f1, with a wobble; h its harmonics."""
    t = T(dur); f = f0 * (f1 / f0) ** np.clip(t / (dur * 0.7), 0, 1) * (1 + wob * np.sin(PI2 * rate * t)); ph = PI2 * np.cumsum(f) / SR
    y = sum(a * np.sin(k * ph) for k, a in h) * np.exp(-t * 6.9 / d) * np.minimum(1, t / 0.003); return y / (np.abs(y).max() + 1e-9)
def swell(x, p=2.2): return x * (np.linspace(0, 1, len(x)) ** p if x.ndim == 1 else (np.linspace(0, 1, len(x)) ** p)[:, None])
CH = [0, 3, 7, 10]  # the notes four takes sing

def enlightened(t, r, k):  # feathers opening, a violet bell a fifth over itself, half a breath sung
    f = 660 * semi(CH[t % 4]); wings = grains(r, [bp(noise(r, 0.03), 700, 3800) * env(int(0.03 * SR), 0.004, 0.022)], int(5 + 9 * k), 0.10 + 0.2 * k, (0.7, 1.5), (-12, 0), when=lambda u: u)
    sung = choir(r, [f / 2], 0.22 + 0.4 * k, 'u', 'a', voices=3, breath=0.12, vib=0.004).mean(1); sung = norm(sung * env(len(sung), 0.03, 0.2 + 0.4 * k))
    return at((0, wings, -7), (0.004, struck('glass', f * 2, 0.35 + 0.6 * k, r, det=0.003, soft=0.004), -8), (0.012, struck('bell', f * 1.498, 0.3 + 0.7 * k, r, det=0.003, bright=0.7, soft=0.01), -13), (0.0, sung, -11))
def void(t, r, k):  # the air is pulled in before the blow, then nothing where the sound should be: a hole with a gold rim
    pull = swell(whoosh(r, 0.07 + 0.09 * k, (3800, 1400, 260), 0.8, 0.8, 1.6)); n = len(pull) / SR * 0.55
    hole = thump(96, 34, 0.05, 0.26 + 0.3 * k, g=2.6); hum = ringmod(glide(196 * semi([0, -2, 3, -4][t % 4]), 82, 0.24 + 0.4 * k, 0.24 + 0.4 * k, 0.01, 9, ((1, 1), (2, 0.4), (3, 0.3))), 47)
    return at((0, pull, -6), (n, hole, 0), (n, norm(hum), -7), (n + 0.01, struck('plate', 1244 * semi([0, 1, 6, -1][t % 4]), 0.3 + 0.4 * k, r, bright=0.7, soft=0.004), -19))
def psychedelic(t, r, k):  # one string plucked while the tuning melts, answered by itself from the other side
    f = 440 * semi([0, 4, 7, 11, 14, 9][t % 6]); b = semi([5, -4, 7, -5][t % 4]); h = ((1, 1), (2.01, 0.5), (3.02, 0.35), (4.98, 0.16))
    a = glide(f, f * b, 0.24 + 0.4 * k, 0.24 + 0.36 * k, 0.03, 13, h); c = glide(f * 1.5, f * 1.5 / b, 0.2 + 0.4 * k, 0.2 + 0.36 * k, 0.05, 8, h)
    w = swept(np.r_[a, np.zeros(1200)], [900, 5200, 700, 3800], 0.9)
    return at((0, norm(w), -4), (0.055, c, -11), (0.12, vari(a, 1.5), -17), (0, grains(r, [struck('glass', 1800 * semi(q), 0.1, r) for q in (0, 4, 7, 11)], int(3 + 8 * k), 0.16 + 0.3 * k, (0.8, 1.8), (-20, -10)), -4))
def dread(t, r, k):  # a scythe drawn over stone, cold air, somebody breathing out close by, a cracked bell a long way under
    sc = S(f'knife/{["big knife - scrape 7", "serrated knife - scrape 5", "small knife - scrape 6", "big knife - scrape 1"][t % 4]}', pk=True, dur=0.16 + 0.2 * k, rate=r.uniform(0.62, 0.78), lo=900, fade=0.08); out = S(['c2/breath_02', 'c1/breath'][t % 2], rate=r.uniform(0.6, 0.75), dur=0.3 + 0.4 * k, fade=0.14)
    return at((0, sc, -6), (0.0, whoosh(r, 0.2 + 0.3 * k, (1700, 700, 190), 0.6, 0.18, 1.5, flutter=0.3), -5), (0.03, lp(out, 2600), -6), (0, struck('bell', 233 * semi([0, -1, 1, -6][t % 4]), 0.4 + 0.9 * k, r, det=0.03, bright=0.75, soft=0.006), -11))
def radiant(t, r, k):  # sun on brass: struck gold, its overtones climbing one after another, warm
    f = 523 * semi([0, 4, 7, 12][t % 4]); up = at(*[(0.018 * i, struck('plate', f * q, 0.22 + 0.4 * k, r, det=0.004, bright=0.55, soft=0.003), -5 - 3 * i) for i, q in enumerate((1, 1.5, 2, 3))])
    brass = glide(f / 2, f / 2 * 1.003, 0.16 + 0.35 * k, 0.17 + 0.35 * k, 0.006, 6, tuple((i, 1 / i ** 0.9) for i in range(1, 11))); brass = swept(brass, [500, 2600, 900], 1.3)
    return at((0, up, -2), (0.004, norm(brass), -8), (0.02, hp(crackle(r, 0.18 + 0.3 * k, 90, 5000, 14000), 4500), -22))
def divine(t, r, k):  # a small pipe speaking, a harp string, water falling on a teal stone
    f = 587 * semi([0, 5, 7, 12][t % 4]); chiff = bp(noise(r, 0.05), f * 2, f * 7) * env(int(0.05 * SR), 0.002, 0.04); n = 0.2 + 0.45 * k; tt = T(n); pipe = sum(a * np.sin(PI2 * f * q * tt) for q, a in ((1, 1), (2, 0.32), (3, 0.22), (4, 0.08))) * np.minimum(1, tt / 0.018) * np.minimum(1, (n - tt) / (n * 0.6))
    harp = modal([(f * q, (0.5 + 0.5 * k) / q ** 0.8, 1 / q ** 1.3) for q in range(1, 9)], 0.5 + 0.5 * k, r, soft=0.001); dr = glide(1500 * semi([0, 3, 5, 7][t % 4]), 2900, 0.06, 0.06)
    return at((0, chiff, -14), (0.002, norm(pipe), -7), (0, harp, -5), (0.07, dr, -17), (0.075, struck('glass', f * 4, 0.3, r, det=0.004), -20))
def demonic(t, r, k):  # something large lets go of a breath of fire
    fire = whoosh(r, 0.2 + 0.3 * k, (300, 1500, 240), 1.0, 0.16, 1.4, flutter=0.4); throat = beast(S(f'c1/roar_0{1 + t % 3}', dur=0.3 + 0.3 * k, rate=1.25, fade=0.12), 4, r, 0.7, 0.6, 3, 34)
    return at((0, fire, -2), (0, throat, -7), (0, crackle(r, 0.22 + 0.4 * k, 130, 900, 9000), -9), (0.0, S(f'wm/wood_breaking_0{1 + t % 2}', dur=0.09, rate=0.8), -10), (0, thump(118, 40, 0.04, 0.24 + 0.15 * k, g=2.6), -2))

def elegy(t, r, k):  # a music box in a cold room, petals let go, a wick taking
    f = 784 * semi([0, 3, 7, 10][t % 4]); box = at((0, struck('glass', f, 0.4 + 0.6 * k, r, det=0.002, soft=0.002), -3), (0.05, struck('glass', f * 1.498, 0.3 + 0.5 * k, r, det=0.002), -9), (0.11, struck('glass', f * 2, 0.3 + 0.4 * k, r), -13))
    fall = grains(r, [bp(noise(r, 0.04), 1500, 6000) * env(int(0.04 * SR), 0.01, 0.03)], int(4 + 9 * k), 0.14 + 0.3 * k, (0.7, 1.4), (-14, -4), when=lambda u: u)
    return at((0, box, -1), (0.01, fall, -9), (0, whoosh(r, 0.1 + 0.2 * k, (500, 1600, 700), 0.6, 0.3, 1.4), -14))
def throng(t, r, k):  # many hands at once: skin on cloth, knuckles, a breath shared by all of them
    kn = grains(r, [struck('plate', 1400 * q, 0.04, r, bright=0.4) * 0.6 + 0 for q in (0.8, 1, 1.3)], int(6 + 10 * k), 0.12 + 0.24 * k, (0.7, 1.4), (-16, -4)); skin = grains(r, [bp(noise(r, 0.05), 400, 2600) * env(int(0.05 * SR), 0.006, 0.04)], int(5 + 8 * k), 0.12 + 0.2 * k, (0.6, 1.3), (-10, 0))
    br = choir(r, [146 * semi([0, -1, 2, -3][t % 4]) * q for q in (1, 1.06, 1.5)], 0.24 + 0.4 * k, 'u', 'a', voices=5, breath=0.7, vib=0.01).mean(1); br = norm(br * env(len(br), 0.04, 0.2 + 0.36 * k))
    return at((0, skin, -3), (0.01, kn, -8), (0, br, -8), (0, thump(130, 60, 0.03, 0.14), -6))
def unmade(t, r, k):  # a square cut out of the sound: a tone, nothing, the same tone from somewhere else
    f = 494 * semi([0, 6, 1, 7][t % 4]); n = int((0.2 + 0.4 * k) * SR); u = np.arange(n) / SR; y = np.sign(np.sin(PI2 * f * u)) * 0.5 + np.sin(PI2 * f / 2 * u) * 0.6; g = ((u * 26).astype(int) % 3 != 1) * np.exp(-u * (9 - 5 * k)); y = lp(y * g, 3400)
    return at((0, norm(y), -7), (0.045, norm(vari(y, 1.06)), -14), (0, struck('glass', f * 4, 0.12 + 0.2 * k, r), -13), (0.0, thump(170, 70, 0.02, 0.1), -4))
def puppet(t, r, k):  # wood knocks on wood, a string is pulled tight, porcelain
    kn = at(*[(q, struck('plate', 520 * semi([0, 3, -2, 5][t % 4]) * m, 0.09, r, bright=0.35, soft=0.001), v) for q, m, v in ((0, 1, 0), (0.045 + 0.03 * k, 1.26, -5), (0.1 + 0.08 * k, 0.84, -9))]); st = glide(330 * semi([0, 2, 5, 7][t % 4]), 660, 0.14 + 0.3 * k, 0.16 + 0.3 * k, 0.01, 22, tuple((i, 1 / i) for i in range(1, 9)))
    return at((0, kn, -1), (0.012, swept(st, [900, 3600, 1600], 1.1), -9), (0.03, struck('glass', 2093 * semi([0, 2, 5, 7][t % 4]), 0.2 + 0.3 * k, r, det=0.004), -14))

SOULS = {'enlightened': enlightened, 'void': void, 'psychedelic': psychedelic, 'dread': dread, 'radiant': radiant, 'divine': divine, 'demonic': demonic, 'elegy': elegy, 'throng': throng, 'unmade': unmade, 'puppet': puppet}
# How loud a skin stands over its weapon (dB), a little less for those that ring.
OVER = {'enlightened': -3, 'void': 0, 'psychedelic': -4, 'dread': 0, 'radiant': -4, 'divine': -4, 'demonic': -1, 'elegy': -3, 'throng': -1, 'unmade': -4, 'puppet': -2}
def put(id, soul):
    o = OVER[id]; P = dict(far='skin', send=0.2, pr=1, vary=0.02)
    P = {**P, 'speak': 0.8} if id == 'void' else P  # round 245: all of it lay under what a phone plays
    LOW = {**P, 'speak': 0.6 if id == 'divine' else 2.0 if id == 'void' else 1.4}  # round 264: the shot and where it lands were mostly under it too
    @snd(f'shot_{id}', 4, -26, bal=0.25, **LOW)
    def _(t, r): return at((0, under('shoot', t, r), -3), (0, soul(t, r, 0.0), o - 2))
    @snd(f'cut_{id}', 4, -23, bal=0.2, **P)
    def _(t, r): return at((0, under('slash', t, r), -2), (0.03, soul(t, r, 0.05), o - 4))
    @snd(f'cast_{id}', 4, -25, **{**P, 'send': 0.4})
    def _(t, r): return at((0, under('bolt_glass', t, r), -9), (0, soul(t, r, 0.35), o - 1))
    @snd(f'land_{id}', 4, -26, **LOW)
    def _(t, r): return at((0, thump(150, 60, 0.025, 0.14), -5), (0, soul(t + 1, r, 0.12), o))
    @snd(f'wave_{id}', 3, -21.5, bal=0.15, **{**P, 'send': 0.35, 'pr': 2})
    def _(t, r): return at((0, under('swing', t, r), -5), (0.02, soul(t, r, 1.0), o), (0.11, soul(t + 2, r, 0.6), o - 7))
for _i, _s in SOULS.items(): put(_i, _s)
