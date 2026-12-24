#!/usr/bin/env python3
# Builds the hum by the Warden's room (round 195) in assets/audio, synthesised here (no sample pack):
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

# amb_hum: low fifths beating slowly, breath under them. Every partial fits the loop a whole number of times, so it has no seam.
S = 16; n = S * SR; t = np.arange(n) / SR; q = lambda f: round(f * S) / S
x = np.zeros(n)
for f, a in [(55, 1), (55.4, 0.8), (82.5, 0.45), (82.9, 0.35), (110.2, 0.32), (116.6, 0.16), (165.3, 0.1), (220.6, 0.05)]:
    x += a * np.sin(2 * np.pi * q(f) * t + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * np.pi * rng.integers(1, 5) / S * t + rng.uniform(0, 6)))
b = band(rng.standard_normal(n), 140, 420); b *= 0.5 + 0.5 * np.sin(2 * np.pi * 4 / S * t) ; x += b / np.abs(b).max() * 0.5
write('amb_hum', x, 0.55, '64k', loop=True)
