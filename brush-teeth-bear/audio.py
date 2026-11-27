"""Synthesises the soundtrack (music + sound effects) for the bear short.

Everything is generated from scratch with numpy, so it is royalty-free.
Timings mirror scene.js. Output: out/audio.wav (44.1 kHz stereo, 16-bit).
"""
import os
import wave

import numpy as np

SR = 44100
DUR = 23.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros(N)


def note_hz(n):  # MIDI note -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def add(sig, start, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    mix[i:i + len(sig)] += sig * gain


def tvec(d):
    return np.arange(int(d * SR)) / SR


def marimba(f, d=0.5):
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7)
            + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * (1 - np.exp(-t * 400))


def pluck(f, d=0.6):  # Karplus-Strong
    n = int(d * SR)
    period = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, period)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.996
    return out


def bass(f, d=0.45):
    t = tvec(d)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.exp(-t * 5) * (1 - np.exp(-t * 300))


def musicbox(f, d=1.6):
    t = tvec(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3)
            + 0.25 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9)) * (1 - np.exp(-t * 500))


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def onepole_lp(x, a):
    y = np.empty_like(x)
    acc = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


# ---------------- Music A: upbeat (0 – 18 s), 120 BPM ----------------
BEAT = 0.5
chords = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]  # C Am F G
mel_pattern = [0, 2, 1, 2, 3, 2, 1, None]
music_a = np.zeros(N)


def add_to(buf, sig, start, gain):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    buf[i:i + len(sig)] += sig * gain


for bar in range(9):
    root, tri = chords[bar % 4]
    t0 = bar * 4 * BEAT
    add_to(music_a, bass(note_hz(root)), t0, 0.55)
    add_to(music_a, bass(note_hz(root + 7)), t0 + 2 * BEAT, 0.45)
    for b in (1, 3):
        for k, n in enumerate(tri):
            add_to(music_a, pluck(note_hz(n), 0.5), t0 + b * BEAT + k * 0.012, 0.16)
    tones = tri + [tri[0] + 12]
    for s, idx in enumerate(mel_pattern):
        if idx is None:
            continue
        n = tones[idx] + 12
        if bar % 2 == 1 and s == 6:
            n += 2
        add_to(music_a, marimba(note_hz(n), 0.45), t0 + s * BEAT / 2, 0.22)
    for s in range(8):  # shaker
        sh = noise(0.06) * np.exp(-tvec(0.06) * 60)
        sh = sh - onepole_lp(sh, 0.3)
        add_to(music_a, sh, t0 + s * BEAT / 2, 0.10 if s % 2 else 0.05)
fade_a = np.ones(N)
ta = np.arange(N) / SR
fade_a *= np.clip((18.2 - ta) / 0.6, 0, 1)
fade_a *= np.clip(ta / 0.3, 0, 1)
mix += music_a * fade_a

# ---------------- Music B: lullaby music box (18 – 23 s) ----------------
lull = [(76, 0), (79, .5), (84, 1), (83, 1.5), (81, 2), (79, 2.5), (76, 3.0),
        (77, 3.5), (76, 3.75), (74, 4.0), (72, 4.5)]
for n, off in lull:
    add(musicbox(note_hz(n), 1.8), 18.3 + off, 0.22)
for n, off in [(48, 0), (53, 2.0), (55, 3.0), (48, 4.5)]:
    t = tvec(2.0)
    pad = sum(np.sin(2 * np.pi * note_hz(n + iv) * t) for iv in (0, 7, 16)) / 3
    add(pad * np.sin(np.pi * np.clip(t / 2.0, 0, 1)), 18.3 + off, 0.12)

# ---------------- Sound effects ----------------
# yawn: additive "aah" voice with formants and falling pitch
t = tvec(1.9)
f0 = np.interp(t, [0, 0.4, 1.0, 1.9], [240, 330, 290, 170]) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t))
phase = 2 * np.pi * np.cumsum(f0) / SR
yawn = np.zeros_like(t)
for k in range(1, 18):
    fk = k * f0
    amp = (np.exp(-((fk - 750) / 180) ** 2) + 0.7 * np.exp(-((fk - 1150) / 200) ** 2)
           + 0.25 * np.exp(-((fk - 2600) / 300) ** 2) + 0.15 / k)
    yawn += amp * np.sin(k * phase)
yawn *= np.interp(t, [0, 0.25, 1.3, 1.9], [0, 1, 0.8, 0])
add(yawn / np.max(np.abs(yawn)), 0.35, 0.35)


def pop(f1=900, f2=250, d=0.09):
    t = tvec(d)
    f = np.geomspace(f1, f2, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)


def boop(f1=500, f2=1100, d=0.14):
    t = tvec(d)
    f = np.geomspace(f1, f2, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)


def whoosh(d=0.45, lo=0.02, hi=0.35):
    t = tvec(d)
    env = np.sin(np.pi * t / d) ** 2
    a = lo + (hi - lo) * np.sin(np.pi * t / d)
    return onepole_lp(noise(d), a) * env * 3


def bell(f, d=1.4):
    t = tvec(d)
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * dec)
               for m, a, dec in [(1, 1, 3), (2.0, 0.5, 5), (3.0, 0.25, 8), (4.2, 0.15, 12)])


# caption pop-ins
for ts in (0.2, 3.0, 6.1, 10.1, 14.1, 18.5):
    add(boop(), ts, 0.25)
add(pop(), 3.05, 0.45)          # brush arrives
add(pop(700, 200), 3.45, 0.45)  # tube arrives
add(boop(220, 620, 0.35) * (1 + 0.3 * np.sin(2 * np.pi * 18 * tvec(0.35))), 4.25, 0.3)  # squish
add(boop(260, 700, 0.3), 4.65, 0.25)
add(whoosh(0.4), 5.0, 0.35)     # tube flies off
add(whoosh(0.6, 0.01, 0.2), 5.45, 0.3)  # brush to mouth

# brushing swish synced to brush speed
OMEGA = 2 * np.pi * 2.2
tt = np.arange(N) / SR
amp = (np.clip((tt - 6.2) / 0.25, 0, 1) * (1 - np.clip((tt - 9.8) / 0.2, 0, 1))
       + np.clip((tt - 10.3) / 0.2, 0, 1) * (1 - np.clip((tt - 13.8) / 0.2, 0, 1)))
speed = np.abs(np.cos(OMEGA * (tt - 6.2))) ** 1.5
nz = rng.uniform(-1, 1, N)
hp = nz - onepole_lp(nz, 0.25)
mix += hp * amp * speed * 0.16

# germ pops (when each germ vanishes, matches scene.js)
for thr in (0.22, 0.52, 0.82):
    add(pop(1200, 400, 0.08), 6.4 + (thr + 0.07) * 3.2, 0.35)
    add(pop(1200, 400, 0.08), 10.5 + (thr + 0.07) * 3.1, 0.35)

add(whoosh(0.5), 14.0, 0.3)     # brush flies away
add(bell(note_hz(91)), 14.4, 0.32)  # "ding!"
for k, n in enumerate([96, 100, 103, 108, 103, 108]):  # sparkle arpeggio
    add(bell(note_hz(n), 0.6), 14.55 + k * 0.08, 0.10)
for ts in (14.95, 15.3, 15.6):
    add(bell(note_hz(103 + 2 * int(ts * 10 % 3)), 0.5), ts, 0.06)

add(whoosh(0.7, 0.01, 0.3), 17.75, 0.35)  # star wipe
for k in range(10):  # harp-ish glissando
    add(pluck(note_hz(72 + [0, 2, 4, 7, 9][k % 5] + 12 * (k // 5)), 0.8), 17.8 + k * 0.05, 0.14)
for k in range(4):  # Zzz
    add(boop(700, 420, 0.25) * 0.8, 18.9 + k * 1.1, 0.12)

# ---------------- master ----------------
mix[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix *= 0.89 / np.max(np.abs(mix))
pcm = (mix * 32767).astype(np.int16)
stereo = np.repeat(pcm[:, None], 2, axis=1)

os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
path = os.path.join(os.path.dirname(__file__), 'out', 'audio.wav')
with wave.open(path, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print('wrote', path)
