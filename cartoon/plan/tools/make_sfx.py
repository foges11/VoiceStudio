"""Synthesized SFX for the geo Shorts (public/geo/sfx/*.wav is gitignored; run this in a fresh session).
Usage: python3 plan/tools/make_sfx.py public/geo/sfx"""
import sys, wave, numpy as np
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(7)
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
def tone(f0, f1, dur):
    n = int(dur * SR); f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(dur): return rng.standard_normal(int(dur * SR))
def lp(x, k):  # simple moving-average low-pass
    return np.convolve(x, np.ones(k) / k, mode="same")
save("pop", tone(900, 300, 0.12) * env(int(0.12 * SR), 0.002, 0.03))
save("zap", (tone(1800, 120, 0.25) + 0.3 * noise(0.25)) * env(int(0.25 * SR), 0.002, 0.07))
save("tick", tone(2400, 2400, 0.05) * env(int(0.05 * SR), 0.001, 0.008))
save("thud", (tone(120, 45, 0.4) + 0.2 * lp(noise(0.4), 40)) * env(int(0.4 * SR), 0.002, 0.1))
n = int(0.45 * SR); s = lp(noise(0.45), 12) * np.sin(np.pi * np.arange(n) / n) ** 2
save("swoosh", s)
n = int(0.6 * SR); save("whoosh", lp(noise(0.6), 30) * np.sin(np.pi * np.arange(n) / n) ** 1.5)
save("ding", (tone(1320, 1320, 0.9) + 0.5 * tone(2640, 2640, 0.9)) * env(int(0.9 * SR), 0.002, 0.3))
save("boom", (tone(80, 30, 1.2) + 0.6 * lp(noise(1.2), 80)) * env(int(1.2 * SR), 0.004, 0.35))
n = int(1.5 * SR); save("riser", (tone(200, 1200, 1.5) * 0.4 + lp(noise(1.5), 6) * 0.6) * (np.arange(n) / n) ** 2)
