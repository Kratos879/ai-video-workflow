"""无需 ASR 的口播对齐：标点 <-> 停顿 动态规划匹配，再无缝切成 s01..sNN。
用法: python3 dp_align.py <proj> <full.wav>
"""
import json, os, re, sys, subprocess

proj, wav = sys.argv[1], sys.argv[2]
segs = json.load(open(os.path.join(proj, "voice/segments.json")))
segs = segs if isinstance(segs, list) else segs.get("segments", segs)

out = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=noise=-35dB:d=0.08", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
h, m_, s_ = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out).groups()
dur = int(h) * 3600 + int(m_) * 60 + float(s_)
st_ = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
en_ = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
sil = list(zip(st_, en_ + [dur] * (len(st_) - len(en_))))
s0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
s1 = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
P = [(a, b) for a, b in sil if a > s0 + 0.05 and b < s1 - 0.05]

UNIT = re.compile(r"[A-Za-z]+|[一-鿿0-9]|[，、：；,。！？!?]")
def wt(u): return 2.2 if re.match(r"[A-Za-z]", u) else 1.0
# 展开：字单元 与 标点 交错序列
seq = []  # (seg, kind, unit)  kind: 'u' | 'c' | 'e'
for i, s in enumerate(segs):
    toks = UNIT.findall(s["text"])
    for k, t in enumerate(toks):
        if re.match(r"[，、：；,]", t):
            seq.append((i, "c", t))
        elif re.match(r"[。！？!?]", t):
            pass
        else:
            seq.append((i, "u", t))
    if i < len(segs) - 1:
        seq.append((i, "e", "。"))
# 每个标点的累计字权重位置
W = 0; marks = []  # (seq_idx, cumW, kind)
for k, (i, kind, u) in enumerate(seq):
    if kind == "u": W += wt(u)
    else: marks.append((k, W, kind))
TOTW = W

def predict(anchors):
    # anchors: [(cumW, time)] 单调；分段线性插值
    pts = [(0.0, s0)] + anchors + [(TOTW, s1)]
    def f(w):
        for (w0, t0), (w1, t1) in zip(pts, pts[1:]):
            if w0 <= w <= w1:
                return t0 if w1 == w0 else t0 + (t1 - t0) * (w - w0) / (w1 - w0)
        return pts[-1][1]
    return f

def dp(pred):
    n, m = len(marks), len(P)
    INF = 1e9
    SKIP_M, SKIP_P = 0.9, 0.5
    C = [[INF] * (m + 1) for _ in range(n + 1)]; B = [[None] * (m + 1) for _ in range(n + 1)]
    C[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            c = C[i][j]
            if c >= INF: continue
            if i < n and c + SKIP_M < C[i + 1][j]: C[i + 1][j] = c + SKIP_M; B[i + 1][j] = (i, j, None)
            if j < m and c + SKIP_P < C[i][j + 1]: C[i][j + 1] = c + SKIP_P; B[i][j + 1] = (i, j, None)
            if i < n and j < m:
                a, b = P[j]; mid = (a + b) / 2
                cost = abs(pred[i] - mid)
                if marks[i][2] == "e": cost -= 0.8 * (b - a)  # 句末偏好长停顿
                if c + cost < C[i + 1][j + 1]: C[i + 1][j + 1] = c + cost; B[i + 1][j + 1] = (i, j, (i, j))
    i, j = n, m; match = {}
    while (i, j) != (0, 0):
        pi, pj, mt = B[i][j]
        if mt: match[mt[0]] = mt[1]
        i, j = pi, pj
    return match

anchors = []
for it in range(3):
    f = predict(anchors)
    pred = [f(w) for _, w, _ in marks]
    match = dp(pred)
    anchors = [(marks[i][1], (P[j][0] + P[j][1]) / 2) for i, j in sorted(match.items())]
print(f"dur={dur:.2f} pauses={len(P)} marks={len(marks)} matched={len(match)}")

# 每个标点 -> (停顿开始, 停顿结束)
f = predict(anchors)
mark_span = []
for i, (k, w, kind) in enumerate(marks):
    if i in match: mark_span.append(P[match[i]])
    else:
        t = f(w); mark_span.append((t, t))
# 逐字时间
times = {}; cur = s0; mi = 0; buf = []
def flush(end):
    if not buf: return
    tw = sum(wt(seq[k][2]) for k in buf); t = cur
    for k in buf:
        d = (end - cur) * wt(seq[k][2]) / tw; times[k] = (t, t + d); t += d
for k, (i, kind, u) in enumerate(seq):
    if kind == "u": buf.append(k)
    else:
        a, b = mark_span[mi]; flush(a); buf = []; cur = b; mi += 1
flush(s1)

# 段边界 = 句末标点对应的停顿
ends = [mark_span[i] for i, (_, _, kind) in enumerate(marks) if kind == "e"]
N = len(segs)
vdir = os.path.join(proj, "public/voice"); os.makedirs(os.path.join(vdir, "check"), exist_ok=True)
rows = []
for i, s in enumerate(segs):
    lo = 0.0 if i == 0 else sum(ends[i - 1]) / 2
    hi = None if i == N - 1 else sum(ends[i]) / 2
    words = [{"text": seq[k][2], "type": "word", "start": round(times[k][0] - lo, 3), "end": round(times[k][1] - lo, 3)}
             for k in range(len(seq)) if seq[k][0] == i and seq[k][1] == "u"]
    o = os.path.join(vdir, f"{s['id']}.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ss", f"{lo:.3f}"] + (["-to", f"{hi:.3f}"] if hi else []) +
                   ["-ar", "44100", "-ac", "1", "-b:a", "192k", o], check=True)
    json.dump({"text": s["text"], "words": words}, open(os.path.join(vdir, "check", f"{s['id']}.scribe.json"), "w"), ensure_ascii=False)
    d = (hi or dur) - lo; n = len(words)
    nm = sum(1 for q, (kk, _, kind) in enumerate(marks) if seq[kk][0] == i and q in match)
    nt = sum(1 for (kk, _, kind) in marks if seq[kk][0] == i)
    rows.append(f"| {s['id']} | {d:.2f} | {round(d*30)} | {n} | {n/d*60:.0f} | {s['text']} |")
    print(f"{s['id']} {lo:6.2f}-{(hi or dur):6.2f}  标点对上 {nm}/{nt}  首字 {words[0]['text']}@{words[0]['start']:.2f}")
open(os.path.join(vdir, "TIMECODES.md"), "w").write("| 段 | 秒 | 帧 | 字数 | 字/分钟 | 文本 |\n|---|---|---|---|---|---|\n" + "\n".join(rows) + "\n")
