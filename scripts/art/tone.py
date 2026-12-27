"""Sound helpers shared by every game: notes, noise, voices and files.

Import it from a script in this folder, as scripts/art/example_sound.py does:

    from tone import *

Needs numpy, scipy and lameenc, installed as docs/ART.md explains. All of it is
computed from fixed seeds, so nothing comes from a third party.
"""

import wave
from pathlib import Path

import lameenc
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

RATE = 44100
rng = np.random.default_rng(11)


# --- tools -------------------------------------------------------------------
def pitch(name):
    """'A4' or 'F#3' in hertz."""
    step = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[name[0]]
    step += name.count("#") - name.count("b")
    return 440 * 2 ** ((step - 9) / 12 + int(name[-1]) - 4)


def band(x, low=None, high=None, order=2):
    if low and high:
        sos = butter(order, [low, high], "band", fs=RATE, output="sos")
    else:
        sos = butter(order, low or high, "high" if low else "low", fs=RATE, output="sos")
    return sosfilt(sos, x)


def put(track, at, sound, gain=1.0):
    i = max(0, int(at * RATE))
    n = min(len(sound), len(track) - i)
    if n > 0:
        track[i : i + n] += sound[:n] * gain


def time(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def fade(x, start=0.004, end=0.01):
    a, b = int(start * RATE), int(end * RATE)
    x = x.copy()
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b)
    return x


def room(x, seconds=1.5, wet=0.22):
    """A small wooden room."""
    t = time(seconds)
    tail = np.random.default_rng(3).normal(size=len(t)) * np.exp(-t * 4.6 / seconds)
    tail = band(tail, 180, 4200)
    tail /= np.sqrt((tail**2).sum())
    return x + wet * fftconvolve(x, tail)[: len(x)]


def level(x, rms, peak=-1.5):
    """Sets the loudness in dB and rounds the few peaks over the limit."""
    x = x * 10 ** (rms / 20) / np.sqrt((x**2).mean())
    top = 10 ** (peak / 20)
    return np.tanh(x / top) * top


# --- instruments -------------------------------------------------------------
def piano(f, seconds, force=1.0):
    """Felt piano: few partials, slow hammers."""
    t = time(seconds + 1.4)
    x = np.zeros(len(t))
    for n in range(1, 9):
        g = n * f * np.sqrt(1 + 0.0004 * n * n)
        if g > 9000:
            break
        amp = n**-1.5 * np.exp(-0.26 * n / force)
        life = 2.6 * (220 / f) ** 0.45 / n**0.7
        for detune in (-0.0004, 0.0005):
            x += amp * np.sin(2 * np.pi * g * (1 + detune) * t + n) * np.exp(-t / life)
    x *= 1 - np.exp(-t / 0.006)
    x *= np.clip((seconds + 1.4 - t) / 1.2, 0, 1) ** 1.5
    felt = band(rng.normal(size=int(0.05 * RATE)), 90, 700) * np.exp(-time(0.05) / 0.012)
    x[: len(felt)] += 0.12 * felt
    return x * force


def guitar(f, seconds, force=1.0):
    """A plucked nylon string."""
    n = int(RATE / f)
    burst = band(rng.uniform(-1, 1, n * 3), None, 2600)[n : 2 * n]
    burst -= burst.mean()
    size = int((seconds + 0.9) * RATE)
    x = np.zeros(size)
    x[:n] = burst / np.abs(burst).max()
    # y[i] = x[i] + r * (y[i-n] + y[i-n-1]) / 2
    r = 0.9965 ** (220 / f) if f > 220 else 0.9965
    a = np.zeros(n + 2)
    a[0], a[n], a[n + 1] = 1, -r / 2, -r / 2
    y = lfilter([1.0], a, x)
    y *= np.clip((seconds + 0.9 - time(seconds + 0.9)[:size]) / 0.7, 0, 1)
    return fade(y, 0.002, 0.02) * force


def reed(f, seconds, force=1.0):
    """A soft clarinet, for the song of the radio."""
    t = time(seconds + 0.12)
    sway = 1 + 0.004 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - 0.25) / 0.4, 0, 1)
    phase = 2 * np.pi * np.cumsum(f * sway) / RATE
    x = sum(a * np.sin(n * phase) for n, a in ((1, 1), (2, 0.08), (3, 0.42), (5, 0.2), (7, 0.08)))
    x += 0.03 * band(rng.normal(size=len(t)), 900, 4000)
    env = np.clip(t / 0.06, 0, 1) * np.clip((seconds + 0.12 - t) / 0.12, 0, 1)
    return x * env * force


def bass(f, seconds, force=1.0):
    t = time(seconds + 0.2)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.22 * np.sin(6 * np.pi * f * t)
    return x * np.exp(-t / 0.9) * np.clip(t / 0.012, 0, 1) * np.clip((seconds + 0.2 - t) / 0.2, 0, 1) * force


def tune(track, notes, beat, play, gain, start=0.0):
    """Notes as 'beat:length:name', a little late or early like a hand."""
    for note in notes.split():
        at, long, name = note.split(":")
        put(track, start + float(at) * beat + rng.normal(0, 0.007), play(pitch(name), float(long) * beat, 0.9 + rng.uniform(-0.1, 0.12)), gain)


# --- music -------------------------------------------------------------------


# --- voices ------------------------------------------------------------------
VOWELS = {"a": (720, 1250, 2500), "e": (480, 1850, 2550), "i": (310, 2150, 2900), "o": (470, 880, 2400), "u": (330, 760, 2300), "m": (260, 1050, 2200)}


def voice(words, base, rate, breath, end):
    """Murmured syllables that carry the mood and no words."""
    parts = []
    total = len(words)
    for i, syllable in enumerate(words):
        if syllable == "-":
            parts.append(np.zeros(int(0.13 * RATE)))
            continue
        long = rate * rng.uniform(0.85, 1.2) * (1.5 if i == total - 1 else 1)
        t = time(long)
        place = i / max(1, total - 1)
        tone = base * (1.12 - 0.16 * place + 0.07 * np.sin(i * 2.4)) * (1 + (end * np.clip((t / long), 0, 1) if i == total - 1 else 0.03 * np.sin(np.pi * t / long)))
        phase = np.cumsum(tone) / RATE
        # A soft pulse of the throat: falling harmonics.
        source = sum(np.sin(2 * np.pi * n * phase) * n**-1.25 for n in range(1, 26))
        source += breath * rng.normal(size=len(t))
        x = np.zeros(len(t))
        for f, wide, gain in zip(VOWELS[syllable[-1]], (90, 130, 190), (1, 0.55, 0.22)):
            r = np.exp(-np.pi * wide / RATE)
            x += gain * (1 - r) * lfilter([1], [1, -2 * r * np.cos(2 * np.pi * f / RATE), r * r], source)
        env = np.clip(t / 0.035, 0, 1) * np.clip((long - t) / 0.06, 0, 1)
        parts.append(band(x, None, 3000, 1) * env)
    x = np.concatenate(parts)
    return level(room(np.concatenate([x, np.zeros(int(0.25 * RATE))]), 0.5, 0.12), -19)


# --- touch -------------------------------------------------------------------
def ring(partials, seconds):
    t = time(seconds)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in partials) * np.clip(t / 0.0008, 0, 1)


def scrape(seconds, low, high, waves):
    t = time(seconds)
    grain = np.abs(band(rng.normal(size=len(t)), None, 60, 1))
    x = band(rng.normal(size=len(t)), low, high) * (0.35 + grain / grain.max())
    return x * np.sin(np.pi * t / seconds) ** 0.8 * (0.6 + 0.4 * np.sin(2 * np.pi * waves * t))


# --- files -------------------------------------------------------------------
def effect(path, x, rms=-20):
    """A short WAV, 22 kHz mono. The level is the average, never the peak: two
    sounds with the same peak can be 14 dB apart to the ear."""
    x = fade(level(x, rms), 0.001, 0.02)
    half = x[: len(x) // 2 * 2].reshape(-1, 2).mean(1)
    with wave.open(str(path), "wb") as file:
        file.setnchannels(1), file.setsampwidth(2), file.setframerate(RATE // 2)
        file.writeframes((half * 32767).astype("<i2").tobytes())


def track(path, x, rms, kbps=96):
    """A long MP3 without tags. End `x` in silence or the loop will click."""
    coder = lameenc.Encoder()
    coder.set_bit_rate(kbps), coder.set_in_sample_rate(RATE), coder.set_channels(1), coder.set_quality(2)
    coder.silence()
    data = coder.encode((level(x, rms) * 32767).astype("<i2").tobytes()) + coder.flush()
    Path(path).write_bytes(bytes(data))
    print(Path(path).name, round(len(x) / RATE, 1), "s", len(data), "bytes")
