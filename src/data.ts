// 由 timeline.py 生成；改人声、字幕、停顿后重跑，不要手改。
// 重跑参数（路径见脚本 --help）：{"order": "s01,P0,s02,P0,s03,P0,s04,P0,s05,P0,s06,P0,s07,P0,s08,P0,s09,P0,s10,P0,s11", "gap": 10, "pause": 45, "tail": 50, "fps": 30, "min-cue": 18}
export const FPS = 30;
export const TOTAL_FRAMES = 1997;
export type Seg = { id: string; from: number; frames: number };
export const SEGMENTS: Seg[] = [{"id": "s01", "from": 0, "frames": 184}, {"id": "s02", "from": 184, "frames": 122}, {"id": "s03", "from": 306, "frames": 184}, {"id": "s04", "from": 490, "frames": 239}, {"id": "s05", "from": 729, "frames": 150}, {"id": "s06", "from": 879, "frames": 195}, {"id": "s07", "from": 1074, "frames": 225}, {"id": "s08", "from": 1299, "frames": 183}, {"id": "s09", "from": 1482, "frames": 198}, {"id": "s10", "from": 1680, "frames": 164}, {"id": "s11", "from": 1844, "frames": 103}];
export type Cue = { seg: string; from: number; to: number; text: string };
export const CUES: Cue[] = [{"seg": "s01", "from": 3, "to": 36, "text": "同样用AI"}, {"seg": "s01", "from": 36, "to": 91, "text": "你盯着它改了一下午"}, {"seg": "s01", "from": 91, "to": 133, "text": "有人睡一觉起来"}, {"seg": "s01", "from": 133, "to": 181, "text": "AI已经把活干完了"}, {"seg": "s02", "from": 187, "to": 233, "text": "差别就在一件事"}, {"seg": "s02", "from": 233, "to": 262, "text": "Loop Engineering"}, {"seg": "s02", "from": 262, "to": 303, "text": "也叫循环工程"}, {"seg": "s03", "from": 309, "to": 335, "text": "说白了"}, {"seg": "s03", "from": 335, "to": 409, "text": "就是别再一句一句地指挥AI"}, {"seg": "s03", "from": 409, "to": 460, "text": "而是给它搭一个圈"}, {"seg": "s03", "from": 460, "to": 486, "text": "让它自己转"}, {"seg": "s04", "from": 493, "to": 544, "text": "这个圈只有四步"}, {"seg": "s04", "from": 544, "to": 594, "text": "定目标 动手做"}, {"seg": "s04", "from": 594, "to": 646, "text": "看结果 再调整"}, {"seg": "s04", "from": 646, "to": 680, "text": "然后接着转"}, {"seg": "s04", "from": 680, "to": 726, "text": "一直转到达标为止"}, {"seg": "s05", "from": 732, "to": 762, "text": "听着简单"}, {"seg": "s05", "from": 762, "to": 822, "text": "可真要让它自己转起来"}, {"seg": "s05", "from": 822, "to": 876, "text": "有三个地方必须设计好"}, {"seg": "s06", "from": 882, "to": 943, "text": "第一 目标得能验证"}, {"seg": "s06", "from": 943, "to": 988, "text": "别说把网站做快点"}, {"seg": "s06", "from": 999, "to": 1071, "text": "要说所有测试都通过才算完"}, {"seg": "s07", "from": 1077, "to": 1149, "text": "第二 干活的和检查的要分开"}, {"seg": "s07", "from": 1160, "to": 1230, "text": "让另一个AI专门挑毛病"}, {"seg": "s07", "from": 1230, "to": 1264, "text": "自己查自己"}, {"seg": "s07", "from": 1264, "to": 1295, "text": "总会放过自己"}, {"seg": "s08", "from": 1302, "to": 1320, "text": "第三 要有刹车"}, {"seg": "s08", "from": 1324, "to": 1357, "text": "最多转几圈"}, {"seg": "s08", "from": 1357, "to": 1393, "text": "最多花多少钱"}, {"seg": "s08", "from": 1393, "to": 1479, "text": "到了就停下来叫人"}, {"seg": "s09", "from": 1485, "to": 1518, "text": "再配一个记事本"}, {"seg": "s09", "from": 1529, "to": 1582, "text": "记下每一圈干了什么"}, {"seg": "s09", "from": 1582, "to": 1607, "text": "错在哪"}, {"seg": "s09", "from": 1607, "to": 1677, "text": "下一圈就不会再犯同样的错"}, {"seg": "s10", "from": 1683, "to": 1720, "text": "所以你的活变了"}, {"seg": "s10", "from": 1731, "to": 1794, "text": "以前是写好一句提示词"}, {"seg": "s10", "from": 1794, "to": 1841, "text": "现在是设计好这个圈"}, {"seg": "s11", "from": 1847, "to": 1880, "text": "圈设计对了"}, {"seg": "s11", "from": 1880, "to": 1940, "text": "AI才能替你一直干下去"}];
export const segFrom = (id: string): number => {
  const s = SEGMENTS.find((item) => item.id === id);
  if (!s) throw new Error(`找不到段 ${id}`);
  return s.from;
};
/** 整条文字相等优先，再找本段第一条包含 text 的字幕，避免短字幕误命中前一条。 */
export const cue = (seg: string, text: string): Cue => {
  if (!text) throw new Error(`字幕查询不能为空 ${seg}`);
  const c = CUES.find((x) => x.seg === seg && x.text === text)
    ?? CUES.find((x) => x.seg === seg && x.text.includes(text));
  if (!c) throw new Error(`找不到字幕 ${seg}:${text}`);
  return c;
};
/** 词起帧的估计值：在字幕里按汉字 1、数字 0.8、字母 0.4 插值。精确跟字用 words.ts。 */
export const at = (seg: string, text: string): number => {
  const c = cue(seg, text);
  const w = (s: string) => [...s].reduce((a, ch) => a +
    (/[\u4e00-\u9fff]/.test(ch) ? 1 : /[0-9]/.test(ch) ? 0.8 : /[A-Za-z]/.test(ch) ? 0.4 : 0), 0);
  const before = c.text.slice(0, c.text.indexOf(text));
  const weight = w(c.text);
  const fraction = weight > 0 ? w(before) / weight : [...before].length / [...c.text].length;
  return Math.round(c.from + fraction * (c.to - c.from));
};
