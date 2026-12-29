#!/usr/bin/env python3
# Pictures and numbers of finished takes, for checking them by eye:
#   python3 tools/sound/look.py out.png name[*] ...     waveform over spectrogram, one tile a take
#   python3 tools/sound/look.py - [names]               numbers only
#   --part=sling                                     read that file's recipes alone
# att: ms to the peak; phone: dB lost on a small speaker (nothing under 280 Hz); hf: share over 6 kHz; same: how alike two takes are.
import glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import kit
from book import BOOK, recipes
recipes(sys.argv)
TMP = os.environ.get('BUILD_DIR', '/tmp/hollow-sound')
def stft(x, N=1024, H=256): x = np.pad(x, (N // 2, N)); w = np.hanning(N); return np.abs(np.stack([np.fft.rfft(x[i:i + N] * w) for i in range(0, len(x) - N, H)], 1)) + 1e-9
def nums(n):
    rows = []; sp = []
    for t in range(BOOK[n]['n']):
        x, _ = sf.read(f'{TMP}/{n}.{t}.wav'); m = x if x.ndim == 1 else x.mean(1); e = np.convolve(np.abs(m), np.ones(96) / 96, 'same'); P = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / 48000)
        rows.append((len(m) / 48000, np.argmax(e) / 48, kit.loud(x), kit.loud(kit.hp(m, 280, 4)) - kit.loud(m), (P * f).sum() / P.sum(), P[f > 6000].sum() / P.sum(), abs(m[0]), abs(m[-1])))
        s = np.log(np.maximum(1e-4, stft(m)[:, :60].mean(1))); sp.append((s - s.mean()) / s.std())
    c = np.corrcoef(sp)[np.triu_indices(len(sp), 1)].max() if len(sp) > 1 else 0; r = np.array(rows)
    return f'{n:14s} dur {r[:,0].min():.2f}-{r[:,0].max():.2f} att {r[:,1].min():.0f}-{r[:,1].max():.0f} L {r[:,2].min():.0f}..{r[:,2].max():.0f} mix {BOOK[n]["mix"]} phone {r[:,3].min():.0f}..{r[:,3].max():.0f} cen {r[:,4].min():.0f}-{r[:,4].max():.0f} hf {r[:,5].max():.2f} same {c:.2f} ends {r[:,6:].max():.3f}'
if __name__ == '__main__':
    sys.argv = [a for a in sys.argv if a[:7] != '--part=']; q = sys.argv[2:]; names = [n for n in BOOK if not q or any(n == a or (a.endswith('*') and n.startswith(a[:-1])) for a in q)]
    if sys.argv[1] == '-':
        for n in names: print(nums(n))
    else:
        from PIL import Image, ImageDraw
        W, H = 230, 150; tiles = [(n, t) for n in names for t in range(BOOK[n]['n'])]; cols = 7; im = Image.new('RGB', (W * cols, H * -(-len(tiles) // cols)), (12, 12, 16)); D = ImageDraw.Draw(im)
        cmap = np.stack([np.interp(np.arange(256), [0, 80, 160, 220, 255], c) for c in ([0, 60, 200, 255, 255], [0, 10, 50, 170, 255], [10, 90, 70, 40, 220])], 1).astype(np.uint8)
        for i, (n, t) in enumerate(tiles):
            x, _ = sf.read(f'{TMP}/{n}.{t}.wav'); m = x if x.ndim == 1 else x.mean(1); X, Y = i % cols * W, i // cols * H; w = W - 6
            S = 20 * np.log10(stft(m)); S = np.clip((S - S.max() + 75) / 75, 0, 1); f = np.geomspace(40, 20000, 96); S = S[np.clip((f / 48000 * 1024).astype(int), 0, 512)][::-1]; S = S[:, np.linspace(0, S.shape[1] - 1, w).astype(int)]
            im.paste(Image.fromarray(cmap[(S * 255).astype(int)]), (X, Y + 50))
            e = np.array_split(m, w)
            for k, v in enumerate(e): D.line([(X + k, Y + 32 - v.max() * 17), (X + k, Y + 32 - v.min() * 17)], fill=(150, 200, 170))
            D.text((X + 2, Y), f'{n}.{t} {len(m) / 48000:.2f}s', fill=(255, 255, 255))
        im.save(sys.argv[1])
