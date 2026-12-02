#!/usr/bin/env bash
# 一键出片：配音对齐 → 字幕/时间线 → 渲染 → BGM（闪避）→ 响度 −14 LUFS → 自动质检
#
# 用法：
#   bash workflow/make_film.sh                         # 用 public/voice 里现成的分段配音
#   bash workflow/make_film.sh voice/jianying/xx.wav   # 先把一整段剪映配音对齐切分，再出片
#   bash workflow/make_film.sh --edge                  # 不用剪映，改用免费 edge-tts 生成配音
#
# 环境变量：OUT=成片文件名  BGM_VOL=0.22  BGM_SEED=1  SK=技能脚本目录（默认 vendor/ 内置副本）
set -euo pipefail
cd "$(dirname "$0")/.."
PROJ="$PWD"
SK="${SK:-$PROJ/vendor/xiaopu-motion-generator}"
OUT="${OUT:-out/成片.mp4}"
BGM_VOL="${BGM_VOL:-0.22}"
mkdir -p out/audio

# 1) 配音
if [[ "${1:-}" == "--edge" ]]; then
  echo "▶ edge-tts 生成配音"
  python3 workflow/tts_edge.py "$PROJ" "${2:-zh-CN-YunxiNeural}" "${3:-+8%}"
elif [[ -n "${1:-}" ]]; then
  echo "▶ 对齐并切分整段配音：$1"
  python3 workflow/align_voice.py "$PROJ" "$1"
fi

# 2) 字幕 + 时间线（句间不额外加停顿，保持配音原有节奏）
ORDER=$(python3 -c "import json;d=json.load(open('voice/segments.json'));d=d if isinstance(d,list) else d['segments'];print(',P0,'.join(s['id'] for s in d))")
python3 "$SK/scripts/cues.py" --proj "$PROJ" --max-chars 12
python3 "$SK/scripts/timeline.py" "$PROJ" --order "$ORDER" --tail 50
npx tsc --noEmit

# 3) 渲染（人声 + 字幕 + 音效）
bash "$SK/scripts/render.sh" --project "$PROJ" --composition Main --output out/film_raw.mp4 \
  --props='{"voice":true,"subs":true,"sfx":true}'

# 4) BGM：原创合成，人声出现时自动压低（sidechain 闪避）
FRAMES=$(grep -o 'TOTAL_FRAMES = [0-9]*' src/data.ts | grep -o '[0-9]*')
SECS=$(python3 -c "print($FRAMES/30)")
python3 workflow/gen_bgm.py out/audio/bgm.wav --seconds "$SECS" --seed "${BGM_SEED:-1}"
ffmpeg -y -loglevel error -i out/film_raw.mp4 -i out/audio/bgm.wav -filter_complex \
  "[0:a]asplit=2[v][sc];[1:a]volume=${BGM_VOL}[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=30:release=450[md];[v][md]amix=inputs=2:duration=first:normalize=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a pcm_s16le out/film_mix.mov

# 5) 响度标准化
python3 "$SK/scripts/loudnorm.py" out/film_mix.mov "$OUT" --project "$PROJ"

# 6) 质检：二维码 / 闪烁 / 画面静止且无声
for s in qr_scan flicker_scan static_talk_scan; do
  echo "== $s"; python3 "$SK/scripts/$s.py" "$OUT" 2>&1 | tail -3 | cut -c1-300
done
echo "✓ 成片：$OUT"
