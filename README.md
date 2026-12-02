# AI 全自动知识讲解视频 · 工作流（示例：Loop Engineering 循环工程）

从一个主题出发，**不露脸、不剪辑、几乎零成本**，用代码生成一条 1 分钟左右的横屏知识讲解视频：
口播稿 → 配音 → 代码绘制动画（Remotion）→ 字幕 → 音效 + BGM → 响度标准化 → 自动质检。

本仓库自带一条完整成片示例：**《Loop Engineering：让 AI 自己转起来》**（约 66 秒，1920×1080，30fps）。
成片见 [Releases](../../releases)。

## 一键出片

```bash
npm install                       # 首次
bash workflow/make_film.sh        # 用现成配音直接出片 → out/成片.mp4
```

换配音的两种方式：

```bash
# A. 剪映免费音色（推荐，更有人味）：在剪映里用「文本朗读」生成整段配音，拿到 wav 后
bash workflow/make_film.sh voice/jianying/新闻女声_v2.wav

# B. 完全免费、无需剪映：微软 edge-tts（自带逐字时间戳）
pip install edge-tts
bash workflow/make_film.sh --edge zh-CN-YunxiNeural +8%
```

剪映生成的朗读音频在草稿目录的 `textReading/` 下：
`~/Movies/JianyingPro/User Data/Projects/com.lveditor.draft/<草稿名>/textReading/*.wav`

## 流水线

| 步骤 | 做什么 | 文件 |
| --- | --- | --- |
| 1 口播稿 | 每句一段，s01…s11 | `voice/segments.json`、`script/SCRIPT.md` |
| 2 配音 | 剪映免费音色 / edge-tts | `workflow/tts_edge.py` |
| 3 对齐 | 不用语音识别：标点 ↔ 停顿动态规划匹配，按句无缝切开，估算逐字时间 | `workflow/align_voice.py` |
| 4 字幕与时间线 | 逐字时间 → 字幕条、整片帧号；句间不加额外停顿 | `vendor/…/cues.py`、`timeline.py` |
| 5 画面 | 所有动画锚定到「说到某个词」的那一帧（`wordAt`） | `src/loopShots.tsx` |
| 6 音效 | 跟着关键词触发，统一压低 | `src/loopShots.tsx` 中 `LOOP_SFX` |
| 7 BGM | numpy 合成原创配乐（无版权问题），人声出现时自动闪避 | `workflow/gen_bgm.py` |
| 8 响度 | −14 LUFS（抖音 / B 站 / YouTube 通用） | `vendor/…/loudnorm.py` |
| 9 质检 | 二维码误检、闪烁、画面静止且无声 | `vendor/…/*_scan.py` |

全部串在 `workflow/make_film.sh` 里。

## 做一条新主题

1. 改 `voice/segments.json`（口播稿）和 `script/SCRIPT.md`
2. 生成配音（剪映或 edge-tts）
3. 改 `src/loopShots.tsx` 里的镜头：用 `wordAt("s03", "搭一个圈")` 把动画卡在说到这个词的那一刻
4. `bash workflow/make_film.sh [配音.wav]`

预览 / 手动微调画面：`npm run studio`（Remotion Studio，浏览器里逐帧看）。

## 环境

- Node.js ≥ 18，Python 3.9+（numpy），ffmpeg（≥ 7；脚本已适配 ffmpeg 9 去掉 `-vsync` 的变化）
- Remotion 4.0.547，首次渲染会下载 Chrome Headless Shell

## 目录

```
voice/segments.json      口播稿（逐句）
voice/jianying/          剪映导出的整段配音
public/voice/            切好的分段配音 + check/*.scribe.json 逐字时间
public/sfx/              音效
src/loopShots.tsx        全部镜头与音效事件
src/data.ts、words.ts    自动生成的时间线（勿手改）
workflow/                本工作流脚本
vendor/xiaopu-motion-generator/  上游开源脚本（MIT）
```

## 致谢

画面模板与渲染、字幕、响度、质检脚本来自
[xiaopu-ai/xiaopu-motion-generator](https://github.com/xiaopu-ai/xiaopu-motion-generator)（MIT License，见 `vendor/xiaopu-motion-generator/LICENSE`）。
