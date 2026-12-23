#!/usr/bin/env python3
# Builds the round 195 sounds in assets/audio, synthesised here (no sample pack):
#   stone.mp3    stone grinding to a stop: a foe that freezes while the Saint faces it
#   scrape.mp3   a statue's head turning: a slow dry scrape with small catches
#   pipe.mp3     one low organ pipe, wet and a little flat: the Drowned Organist's entrance (played at several rates)
#   wave.mp3     a wave running in over a stone floor: the Tide-Bishop's entrance
#   amb_hum.mp3  a seamless 16 s loop, the low hum near the room where the Warden waits
# Needs ffmpeg and numpy.  python3 tools/build-room.py
import os, subprocess
import numpy as np
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio')
rng = np.random.default_rng(195)

def band(x, lo, hi, soft=0.25):  # band pass by spectrum, with soft shoulders
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); w = np.ones_like(f)
    if lo: w *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** (2 / soft))
    if hi: w *= 1 / (1 + (f / hi) ** (2 / soft))
    return np.fft.irfft(X * w, len(x))

def smooth(n, hz):  # slow random curve, 0 to 1
    k = max(2, int(n / SR * hz) + 2); return np.interp(np.linspace(0, k - 1, n), np.arange(k), rng.random(k))

def room(x, secs=0.7, wet=0.25):  # a short stone-room tail
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 7); ir = band(ir, 120, 3200); ir /= np.sqrt((ir ** 2).sum())
    N = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N); return np.concatenate([x, np.zeros(n)]) + y * wet

def write(name, x, peak=0.7, br='96k', loop=False):
    if not loop: x = x * np.minimum(1, np.arange(len(x))[::-1] / (0.03 * SR))
    x = x / np.abs(x).max() * peak
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(SR), '-b:a', br, os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    print('wrote', name, round(len(x) / SR, 2), 's')

def grains(n, rate, lo, hi, shape):  # many small stone ticks, their number following `shape`
    x = np.zeros(n)
    for _ in range(int(n / SR * rate)):
        at = rng.integers(0, n - 1200)
        if rng.random() > shape[at]: continue
        L = int(SR * rng.uniform(0.003, 0.02)); t = np.arange(L) / SR
        x[at:at + L] += np.sin(2 * np.pi * rng.uniform(lo, hi) * t + rng.uniform(0, 6)) * np.exp(-t * rng.uniform(180, 420)) * rng.uniform(0.2, 1)
    return x

# stone: a heavy grind that slows and locks
n = int(0.55 * SR); t = np.arange(n) / SR; e = np.minimum(1, t / 0.02) * np.clip(1 - t / 0.42, 0, 1) ** 0.8
x = band(rng.standard_normal(n), 90, 900) * e * (0.5 + 0.7 * smooth(n, 38)) + grains(n, 420, 240, 1100, e) * 0.5
k = t - 0.4; x += np.where(k > 0, np.sin(2 * np.pi * 74 * k) * np.exp(-k * 26) * np.minimum(1, k / 0.002), 0) * 1.1
write('stone', room(x, 0.5, 0.3), 0.6)

# scrape: slower, higher, with two catches
n = int(0.95 * SR); t = np.arange(n) / SR; e = np.minimum(1, t / 0.12) * np.clip((0.95 - t) / 0.25, 0, 1)
for c in (0.34, 0.62): e *= 1 - 0.85 * np.exp(-((t - c) / 0.03) ** 2)
x = band(rng.standard_normal(n), 420, 2200) * e * (0.35 + 0.8 * smooth(n, 60)) * 0.8 + band(rng.standard_normal(n), 70, 260) * e * 0.7 + grains(n, 500, 700, 2200, e) * 0.35
write('scrape', room(x, 0.8, 0.45), 0.5)

# pipe: a stopped pipe with wind noise, bubbling at the lip
n = int(1.9 * SR); t = np.arange(n) / SR; f = 146.8 * (1 - 0.012 * np.exp(-t * 9)) * (1 + 0.003 * np.sin(2 * np.pi * 4.3 * t))
ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / 0.09) * np.clip((1.9 - t) / 0.7, 0, 1)
x = sum(a * np.sin(h * ph + h) for h, a in [(1, 1), (2, 0.28), (3, 0.5), (4, 0.1), (5, 0.2), (7, 0.07)]) + 0.5 * np.sin(ph * 0.5)
x = x * e * (0.86 + 0.14 * smooth(n, 22)) + band(rng.standard_normal(n), 500, 2600) * e * 0.12 * (1 + 2 * np.exp(-t * 14))
write('pipe', room(x, 1.1, 0.5), 0.55)

# wave: runs in, breaks, draws back over stone
n = int(1.9 * SR); t = np.arange(n) / SR; e = np.where(t < 0.55, (t / 0.55) ** 2, np.exp(-(t - 0.55) * 2.3))
w = rng.standard_normal(n); x = band(w, 160, 1100) * e + band(w, 1400, 6000) * np.where(t < 0.5, (t / 0.5) ** 4, np.exp(-(t - 0.5) * 3.2)) * 0.5 + grains(n, 260, 600, 1800, np.clip((t - 0.6) * 2, 0, 1) * np.clip((1.9 - t), 0, 1)) * 0.25
write('wave', room(x, 0.6, 0.3), 0.6)

# amb_hum: low fifths beating slowly, breath under them. Every partial fits the loop a whole number of times, so it has no seam.
S = 16; n = S * SR; t = np.arange(n) / SR; q = lambda f: round(f * S) / S
x = np.zeros(n)
for f, a in [(55, 1), (55.4, 0.8), (82.5, 0.45), (82.9, 0.35), (110.2, 0.32), (116.6, 0.16), (165.3, 0.1), (220.6, 0.05)]:
    x += a * np.sin(2 * np.pi * q(f) * t + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * np.pi * rng.integers(1, 5) / S * t + rng.uniform(0, 6)))
b = band(rng.standard_normal(n), 140, 420); b *= 0.5 + 0.5 * np.sin(2 * np.pi * 4 / S * t) ; x += b / np.abs(b).max() * 0.5
write('amb_hum', x, 0.55, '64k', loop=True)
