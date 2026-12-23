#!/usr/bin/env python3
# Builds the round 197 sounds in assets/audio, synthesised here (no sample pack): what a hidden pack sounds like before
# it is seen, and a body being pulled back in.
#   knock.mp3    three knocks on wood from inside something hollow
#   above.mp3    something heavy dragged across the vault overhead, a chain with it
#   dig.mp3      hands scraping at earth from below
#   breath.mp3   one long breath, in and out, too close
#   rustle.mp3   dry stems pushed aside
#   welldeep.mp3 water and a low note at the bottom of a shaft
#   haul.mp3     a chain pulled in hand over hand, something dragging on the end of it
#   lidslam.mp3  a coffin lid thrown shut
# Needs ffmpeg and numpy.  python3 tools/build-lurk.py
import importlib.util, os, sys
import numpy as np
SR = 44100
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build-room.py')).read().split('# stone: a heavy grind')[0]
G = {'__file__': os.path.abspath(__file__)}; exec(compile(src, 'build-room.py', 'exec'), G)
band, smooth, room, write, grains = (G[k] for k in ('band', 'smooth', 'room', 'write', 'grains'))
rng = G['rng'] = np.random.default_rng(197)
def T(s): n = int(s * SR); return n, np.arange(n) / SR
def hit(x, at, L, fn):
    a = int(at * SR); t = np.arange(min(int(L * SR), len(x) - a)) / SR; x[a:a + len(t)] += fn(t)
def noise(n): return rng.standard_normal(n)

# knock: a knuckle on a board (a sharp tick, two board modes) and the box answering under it
n, t = T(1.25); x = np.zeros(n)
for at, v in ((0.04, 0.8), (0.34, 0.7), (0.72, 1.0)):
    hit(x, at, 0.4, lambda u: v * (np.sin(2 * np.pi * 212 * u) * np.exp(-u * 34) + 0.6 * np.sin(2 * np.pi * 347 * u + 1) * np.exp(-u * 52) + 1.1 * np.sin(2 * np.pi * 88 * u) * np.exp(-u * 15)))
    hit(x, at, 0.05, lambda u: v * 0.5 * noise(len(u)) * np.exp(-u * 260))
write('knock', room(band(x, 55, 1700), 0.9, 0.45), 0.6)

# above: stone on stone, far up, with links falling over an edge
n, t = T(1.6); e = np.minimum(1, t / 0.25) * np.clip((1.6 - t) / 0.4, 0, 1) * (0.35 + 0.8 * smooth(n, 7))
x = band(noise(n), 60, 520) * e + grains(n, 60, 900, 2600, e) * 0.5
write('above', room(band(x, 50, 1500), 1.4, 0.8), 0.5)

# dig: four strokes, each a handful of grit
n, t = T(1.3); x = np.zeros(n)
for at, L in ((0.05, 0.2), (0.33, 0.24), (0.68, 0.2), (0.92, 0.3)):
    e = np.exp(-((t - at - L * 0.45) / (L * 0.33)) ** 2); x += band(noise(n), 260, 2600) * e * (0.3 + smooth(n, 90)) * 0.6 + band(noise(n), 70, 240) * e * 0.8 + grains(n, 260, 500, 1900, e) * 0.4
write('dig', room(band(x, 60, 3000), 0.4, 0.2), 0.5)

# breath: noise through a throat, drawn in and let go
n, t = T(2.1); a = np.clip(np.sin(np.pi * np.clip(t / 0.85, 0, 1)), 0, 1) ** 1.4; b = np.clip(np.sin(np.pi * np.clip((t - 1.0) / 1.05, 0, 1)), 0, 1) ** 0.8
x = (band(noise(n), 700, 1500) * 0.7 + band(noise(n), 2100, 3300) * 0.35) * a + (band(noise(n), 320, 760) + band(noise(n), 1100, 1700) * 0.4) * b * (0.75 + 0.5 * smooth(n, 24))
write('breath', room(x, 1.2, 0.5), 0.42)

# rustle: many dry stems, two pushes
n, t = T(1.0); e = np.exp(-((t - 0.24) / 0.13) ** 2) + 0.8 * np.exp(-((t - 0.62) / 0.16) ** 2)
x = band(noise(n), 1500, 6500) * e * (0.2 + smooth(n, 130)) + grains(n, 420, 1400, 5200, np.clip(e, 0, 1)) * 0.35 + band(noise(n), 200, 700) * e * 0.25
write('rustle', x, 0.42)

# welldeep: drops, and a hollow note that swells after them
n, t = T(2.2); x = np.zeros(n)
for at, f in ((0.05, 620), (0.48, 500), (0.6, 760)): hit(x, at, 0.3, lambda u: 0.55 * np.sin(2 * np.pi * (f * u + 900 * u * u)) * np.exp(-u * 24))
e = np.clip(np.sin(np.pi * np.clip((t - 0.5) / 1.6, 0, 1)), 0, 1) ** 1.5; ph = 2 * np.pi * np.cumsum(92 + 5 * np.sin(2 * np.pi * 1.1 * t)) / SR
x += (np.sin(ph) + 0.4 * np.sin(2.01 * ph) + band(noise(n), 90, 420) * 0.8) * e * 0.55
write('welldeep', room(x, 1.8, 0.9), 0.5)

# haul: links over an edge in pulls, a body scraping after them
n, t = T(1.0); x = np.zeros(n); e = np.zeros(n)
for i, at in enumerate((0.02, 0.24, 0.43, 0.59, 0.73, 0.85)):
    e += np.exp(-((t - at - 0.06) / 0.07) ** 2)
    for k in range(4): hit(x, min(0.96, at + k * 0.022 + rng.uniform(0, 0.012)), 0.12, lambda u, f=rng.uniform(1500, 3600): 0.35 * (np.sin(2 * np.pi * f * u) + 0.6 * np.sin(2 * np.pi * f * 1.52 * u)) * np.exp(-u * 60))
x += band(noise(n), 150, 900) * np.clip(e, 0, 1.2) * 0.7
write('haul', room(x, 0.5, 0.25), 0.55)

# lidslam: a heavy board, the case booming, the chain settling on it
n, t = T(0.9); x = np.zeros(n)
hit(x, 0.01, 0.6, lambda u: 1.3 * np.sin(2 * np.pi * (70 * u - 14 * u * u)) * np.exp(-u * 11) + 0.8 * np.sin(2 * np.pi * 168 * u) * np.exp(-u * 24)); hit(x, 0.01, 0.12, lambda u: 0.9 * noise(len(u)) * np.exp(-u * 60))
for k in range(9): hit(x, 0.16 + k * 0.05 * rng.uniform(0.6, 1.3), 0.1, lambda u, f=rng.uniform(1400, 3000): 0.16 * np.sin(2 * np.pi * f * u) * np.exp(-u * 55))
write('lidslam', room(band(x, 40, 4200), 0.9, 0.4), 0.75)
