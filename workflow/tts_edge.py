# 用免费 edge-tts 合成每段人声，并写出 scribe 格式逐字时间码与 TIMECODES.md
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts
proj = Path(sys.argv[1]); voice = sys.argv[2] if len(sys.argv) > 2 else "zh-CN-YunxiNeural"; rate = sys.argv[3] if len(sys.argv) > 3 else "+8%"
segs = json.loads((proj/"voice/segments.json").read_text())
out = proj/"public/voice"; (out/"check").mkdir(parents=True, exist_ok=True)
async def one(s):
    c = edge_tts.Communicate(s["text"], voice, rate=rate, boundary="WordBoundary")
    words = []; audio = bytearray()
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            st = ch["offset"]/1e7; words.append({"text": ch["text"], "type": "word", "start": round(st,3), "end": round(st+ch["duration"]/1e7,3)})
    (out/f'{s["id"]}.mp3').write_bytes(audio)
    (out/"check"/f'{s["id"]}.scribe.json').write_text(json.dumps({"text": s["text"], "words": words}, ensure_ascii=False))
    return words
def dur(p):
    r = subprocess.run(["ffmpeg","-i",str(p)], capture_output=True, text=True).stderr
    h,m,sec = r.split("Duration: ")[1].split(",")[0].split(":"); return int(h)*3600+int(m)*60+float(sec)
async def main():
    rows = []
    for s in segs:
        w = await one(s); d = dur(out/f'{s["id"]}.mp3')
        rows.append(f'| {s["id"]} | {d:.3f} | {round(d*30)} | {len(s["text"])} | {len(s["text"])/d*60:.0f} | {s["text"]} |')
        print(s["id"], f"{d:.2f}s", len(w), "words")
    (out/"TIMECODES.md").write_text("# TIMECODES · edge-tts\n\n| 段 | 秒 | 帧 | 字数 | 字/分钟 | 文本 |\n|---|---|---|---|---|---|\n" + "\n".join(rows) + "\n")
asyncio.run(main())
