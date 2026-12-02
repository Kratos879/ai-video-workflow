#!/usr/bin/env python3
"""零成本原创装饰性 BGM：纯 numpy 合成（电钢琴琶音 + 柔和铺底 + 贝斯 + 轻鼓），无版权问题。

用法: python3 gen_bgm.py <输出.wav> --seconds 70 [--bpm 96] [--seed 1]
"""
import argparse, wave
import numpy as np

SR = 44100

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

def env(n, a=0.005, d=0.4, s=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.exp(-t / max(d, 1e-3)) * (1 - s) + s
    e *= np.minimum(1, t / a)
    tail = int(r * SR)
    if tail and tail < n:
        e[-tail:] *= np.linspace(1, 0, tail)
    return e

def epiano(f, dur, vel=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    mod = np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 6) * 1.2
    x = np.sin(2 * np.pi * f * t + mod) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    return x * env(n, 0.003, 0.9, 0.0, 0.08) * vel

def pad(f, dur, vel=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * (1 + dt) * t + ph) for dt, ph in [(-0.004, 0), (0.0, 1.3), (0.005, 2.1)])
    x = x / 3
    a = np.minimum(1, t / 0.8); r = np.minimum(1, (dur - t) / 0.8)
    return x * a * np.clip(r, 0, 1) * vel

def bass(f, dur, vel=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return x * env(n, 0.01, 0.6, 0.35, 0.08) * vel

def kick(vel=0.55):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vel

def hat(rng, vel=0.06):
    n = int(0.06 * SR); x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))  # 简单高通
    return x * np.exp(-np.arange(n) / SR * 70) * vel

def snap(rng, vel=0.12):
    n = int(0.18 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * np.exp(-t * 25) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return x * vel

def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out"); ap.add_argument("--seconds", type=float, default=70)
    ap.add_argument("--bpm", type=float, default=96); ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)
    beat = 60 / a.bpm; bar = 4 * beat
    total = int((a.seconds + 3) * SR)
    L = np.zeros(total); R = np.zeros(total)
    # Am9 - Fmaj7 - C - G6 （A 小调，科技感又不吵）
    prog = [(57, [0, 3, 7, 10, 14]), (53, [0, 4, 7, 11, 14]), (48, [0, 4, 7, 12, 16]), (55, [0, 4, 7, 9, 14])]
    bars = int(a.seconds / bar) + 2
    for b in range(bars):
        t0 = b * bar
        root, iv = prog[b % 4]
        notes = [root + 12 + i for i in iv]
        # 铺底
        for nn in notes[:3]:
            p = pad(midi(nn), bar + 0.4)
            add(L, p, t0); add(R, p, t0)
        # 贝斯（第 3 小节后进）
        if b >= 2:
            add(L, bass(midi(root - 12), beat * 2.5), t0); add(R, bass(midi(root - 12), beat * 2.5), t0)
            add(L, bass(midi(root - 12), beat * 1.4), t0 + beat * 2.5); add(R, bass(midi(root - 12), beat * 1.4), t0 + beat * 2.5)
        # 电钢琴八分音符琶音，左右轻微摆位
        pattern = [0, 2, 1, 3, 4, 3, 1, 2]
        for k, idx in enumerate(pattern):
            v = 0.16 + 0.05 * (k % 2 == 0) + rng.uniform(-0.02, 0.02)
            x = epiano(midi(notes[idx]), beat * 1.6, v)
            pan = 0.5 + 0.3 * np.sin(k * 0.8 + b)
            add(L, x * (1 - pan) * 1.4, t0 + k * beat / 2); add(R, x * pan * 1.4, t0 + k * beat / 2)
        # 鼓（第 5 小节后进，最后两小节收）
        if 4 <= b < bars - 3:
            for k in range(4):
                if k in (0, 2): add(L, kick(), t0 + k * beat); add(R, kick(), t0 + k * beat)
                if k in (1, 3): s = snap(rng); add(L, s, t0 + k * beat); add(R, s, t0 + k * beat)
            for k in range(8):
                h = hat(rng, 0.05 if k % 2 else 0.035)
                add(L, h * 0.8, t0 + k * beat / 2); add(R, h, t0 + k * beat / 2)
    # 简易混响：多抽头延迟
    for d, g in [(0.031, 0.25), (0.047, 0.2), (0.073, 0.15), (0.11, 0.1), (0.17, 0.07)]:
        n = int(d * SR)
        L[n:] += R[:-n] * g; R[n:] += L[:-n] * g
    n = int(a.seconds * SR)
    L, R = L[:n], R[:n]
    fade = int(3 * SR); L[-fade:] *= np.linspace(1, 0, fade); R[-fade:] *= np.linspace(1, 0, fade)
    fi = int(1.0 * SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
    peak = max(np.abs(L).max(), np.abs(R).max())
    st = (np.stack([L, R], 1) / peak * 0.89 * 32767).astype(np.int16)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    print(f"✓ {a.out}  {a.seconds:.1f}s  {a.bpm}bpm")

if __name__ == "__main__":
    main()
