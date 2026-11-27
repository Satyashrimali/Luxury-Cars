"""Synthesises the soundtrack (music + sound effects) for the red car short.

Everything is generated from scratch with numpy, so it is royalty-free.
Timings mirror scene.js. Output: out/audio.wav (44.1 kHz stereo, 16-bit).
"""
import os
import wave

import numpy as np

SR = 44100
DUR = 22.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
mix = np.zeros(N)

PAINT_HITS = [3.9, 6.9, 9.9, 12.9]
RAINBOW_HIT = 15.9
SPEED = 700


def note_hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def tvec(d):
    return np.arange(int(d * SR)) / SR


def add(sig, start, gain=1.0, buf=None):
    buf = mix if buf is None else buf
    i = int(start * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    buf[i:i + len(sig)] += sig * gain


def onepole_lp(x, a):
    y = np.empty_like(x)
    acc = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def sweep(f1, f2, d, shape='sin'):
    t = tvec(d)
    f = np.geomspace(f1, f2, len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == 'square':
        return np.tanh(4 * np.sin(ph))
    if shape == 'saw':
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    return np.sin(ph)


def marimba(f, d=0.45):
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 8)
            + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 35)) * (1 - np.exp(-t * 400))


def pluck(f, d=0.5):  # Karplus-Strong
    n = int(d * SR)
    period = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, period)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.995
    return out


def bass(f, d=0.3):
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7) * (1 - np.exp(-t * 300))


def kick():
    t = tvec(0.18)
    return sweep(140, 45, 0.18) * np.exp(-t * 22)


def bell(f, d=1.2):
    t = tvec(d)
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dec)
               for m, a, dec in [(1, 1, 3), (2.0, 0.5, 5), (3.0, 0.25, 8), (4.2, 0.15, 12)])


def boop(f1=500, f2=1100, d=0.14):
    return sweep(f1, f2, d) * np.sin(np.pi * tvec(d) / d)


def whoosh(d=0.45, lo=0.02, hi=0.35):
    t = tvec(d)
    env = np.sin(np.pi * t / d) ** 2
    return onepole_lp(noise(d), lo + (hi - lo) * np.sin(np.pi * t / d)) * env * 3


# ---------------- Music: bouncy 132 BPM in G major ----------------
BEAT = 60 / 132
music = np.zeros(N)
prog_ = [(43, [67, 71, 74]), (40, [64, 67, 71]), (36, [64, 67, 72]), (38, [66, 69, 74])]  # G Em C D
melody = [0, 1, 2, 1, 3, None, 2, 1]
bar_len = 4 * BEAT
nbars = int(DUR / bar_len) + 1
for bar in range(nbars):
    root, tri = prog_[bar % 4]
    t0 = bar * bar_len
    for b in range(4):
        add(kick(), t0 + b * BEAT, 0.35 if b % 2 == 0 else 0.2, music)
        add(bass(note_hz(root + (7 if b % 2 else 0))), t0 + b * BEAT, 0.5, music)
        if b % 2:
            for k, n in enumerate(tri):
                add(pluck(note_hz(n), 0.4), t0 + b * BEAT + k * 0.01, 0.13, music)
    tones = tri + [tri[0] + 12]
    for s, idx in enumerate(melody):
        if idx is None or (bar == 0 and s < 4):
            continue
        n = tones[idx] + (12 if bar % 4 == 3 and s > 4 else 0)
        add(marimba(note_hz(n)), t0 + s * BEAT / 2, 0.2, music)
    for s in range(8):
        sh = noise(0.05) * np.exp(-tvec(0.05) * 70)
        add(sh - onepole_lp(sh, 0.3), t0 + s * BEAT / 2 + BEAT / 4, 0.07, music)
ta = np.arange(N) / SR
music *= np.clip(ta / 0.4, 0, 1)
# duck music a little at the very end; final chord replaces it
music *= np.clip((21.0 - ta) / 0.8, 0, 1)
mix += music

# final chord
for n in (55, 67, 71, 74, 79):
    add(bell(note_hz(n), 1.6), 20.95, 0.10)

# ---------------- Sound effects ----------------
# car zooms in (engine rev) + skid
t = tvec(1.2)
f = np.interp(t, [0, 0.9, 1.2], [70, 150, 110])
eng = 2 * ((np.cumsum(f) / SR) % 1) - 1
eng = onepole_lp(eng, 0.08) * np.interp(t, [0, 0.2, 1.0, 1.2], [0, 1, 1, 0])
add(eng, 0.0, 0.6)
sk = noise(0.55)
sk = (sk - onepole_lp(sk, 0.5)) * np.interp(tvec(0.55), [0, 0.05, 0.4, 0.55], [0, 1, 0.6, 0])
add(sk * (1 + 0.5 * np.sin(2 * np.pi * 30 * tvec(0.55))), 1.02, 0.25)
# beep beep (two-tone horn)
for ts in (1.75, 2.1):
    d = 0.22
    horn = (np.tanh(3 * np.sin(2 * np.pi * 440 * tvec(d))) + np.tanh(3 * np.sin(2 * np.pi * 554 * tvec(d)))) / 2
    horn = onepole_lp(horn, 0.25) * np.interp(tvec(d), [0, 0.01, 0.18, d], [0, 1, 1, 0])
    add(horn, ts, 0.35)

# caption pop-ins
for ts in [0.5] + [h - 0.3 for h in PAINT_HITS] + [14.95, 15.9, 19.1]:
    add(boop(), ts, 0.2)


for k, h in enumerate(PAINT_HITS):
    for wt in (h - 185 / SPEED, h + 180 / SPEED):  # front and rear wheel hit the puddle
        d = 0.45
        s = onepole_lp(noise(d), np.interp(tvec(d), [0, d], [0.6, 0.05])) * np.exp(-tvec(d) * 8) * 2.5
        add(s, wt, 0.4)
        add(sweep(250, 800, 0.15) * np.exp(-tvec(0.15) * 15), wt, 0.25)
    # colour-change chime, rising each time
    add(bell(note_hz(79 + [0, 2, 4, 7][k]), 1.0), h, 0.22)
    add(bell(note_hz(86 + [0, 2, 4, 7][k]), 0.8), h + 0.08, 0.12)
    # happy hop "boing"
    t = tvec(0.4)
    add(np.sin(2 * np.pi * np.cumsum(220 + 160 * np.sin(np.pi * t / 0.4) + 25 * np.sin(2 * np.pi * 14 * t)) / SR)
        * np.sin(np.pi * t / 0.4), h + 0.55, 0.22)

# rainbow: harp glissando + sparkle + party horn
for k in range(14):
    add(pluck(note_hz(67 + [0, 2, 4, 7, 9][k % 5] + 12 * (k // 5)), 0.9), RAINBOW_HIT - 0.45 + k * 0.045, 0.16)
for k, n in enumerate([91, 95, 98, 103, 98, 103, 107]):
    add(bell(note_hz(n), 0.6), RAINBOW_HIT + 0.05 + k * 0.07, 0.09)
t = tvec(0.7)
ph = 2 * np.pi * np.cumsum(np.interp(t, [0, 0.15, 0.7], [300, 520, 540]) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))) / SR
party = onepole_lp(np.tanh(2 * np.sin(ph)) + 0.5 * np.tanh(2 * np.sin(1.5 * ph)), 0.3) * np.interp(t, [0, 0.05, 0.55, 0.7], [0, 1, 0.8, 0])
add(party, RAINBOW_HIT + 0.1, 0.25)
for k in range(10):  # confetti pops
    add(sweep(1400, 500, 0.06) * np.exp(-tvec(0.06) * 40), RAINBOW_HIT + 0.1 + rng.uniform(0, 1.5), 0.15)

# end: stop, hops and wink
add(whoosh(0.6, 0.01, 0.15), 18.6, 0.2)
for h in (19.6, 20.9):
    t = tvec(0.4)
    add(np.sin(2 * np.pi * np.cumsum(240 + 180 * np.sin(np.pi * t / 0.4) + 25 * np.sin(2 * np.pi * 14 * t)) / SR)
        * np.sin(np.pi * t / 0.4), h, 0.22)
add(bell(note_hz(96), 0.7), 20.2, 0.15)  # wink "ting"
add(bell(note_hz(103), 0.6), 20.27, 0.08)

# ---------------- master ----------------
mix[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix *= 0.89 / np.max(np.abs(mix))
pcm = (mix * 32767).astype(np.int16)
stereo = np.repeat(pcm[:, None], 2, axis=1)

out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(out_dir, exist_ok=True)
path = os.path.join(out_dir, 'audio.wav')
with wave.open(path, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print('wrote', path)
