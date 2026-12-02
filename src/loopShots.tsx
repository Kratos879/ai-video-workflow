import React from "react";
import {AStage} from "./kit/akit";
import {G, morph, ease3o} from "./kit/motion";
import {COL, FONT, T} from "./kit/typekit";
import {TitleFX} from "./kit/titlefx";
import {Word} from "./kit/word";
import {segFrom, TOTAL_FRAMES} from "./data";
import {wordAt} from "./wordAt";

type P = {f: number};
const GOLD = "#C9A86A";
const CREAM = COL.cream;
const DIM = "#8C8478";
const RED = "#E3332A";
const GREEN = "#3DDC84";
const c01 = (n: number) => Math.max(0, Math.min(1, n));

const Safe: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: "absolute", left: 0, top: 0, width: 1920, height: 920, overflow: "hidden"}}>{children}</div>
);

const Head: React.FC<{n: string; label: string}> = ({n, label}) => (
  <>
    <div style={{position: "absolute", left: 126, top: 70, right: 126, display: "flex", justifyContent: "space-between", fontFamily: FONT.mono, fontSize: 23, letterSpacing: "0.075em", color: "#B5AB9A"}}>
      <span style={{display: "flex", alignItems: "center", gap: 16}}>
        <span style={{width: 10, height: 10, background: GOLD, display: "block", rotate: "45deg"}} />
        循环工程 · {label}
      </span>
      <span>{n}</span>
    </div>
    <div style={{position: "absolute", left: 126, right: 126, top: 116, height: 1, background: "rgba(241,233,216,.18)"}} />
  </>
);

const Mono: React.FC<{x: number; y: number; size?: number; color?: string; o?: number; children: React.ReactNode}> = ({x, y, size = 30, color = "#CFC5B3", o = 1, children}) => (
  <div style={{position: "absolute", left: x, top: y, fontFamily: FONT.mono, fontSize: size, color, opacity: o, whiteSpace: "pre", letterSpacing: "0.02em"}}>{children}</div>
);

/* ---------------- 1 · 钩子：同样用 AI 的两种人（分屏对比，第 0 帧就有动作） ---------------- */
const BallG: React.FC<{id: string}> = ({id}) => (
  <defs><radialGradient id={id}><stop offset="0" stopColor="#FFF4D8" /><stop offset=".45" stopColor="#E8C27A" /><stop offset="1" stopColor="rgba(232,194,122,0)" /></radialGradient></defs>
);
const clockOf = (start: number, mins: number) => {
  const t = (start * 60 + Math.round(mins)) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export const HookShot: React.FC<P> = ({f}) => {
  const tYou = wordAt("s01", "你");
  const tOther = wordAt("s01", "有人");
  const tSleep = wordAt("s01", "睡");
  const tDone = wordAt("s01", "干完");
  const split = morph(f, 0, 8, 0, 1);
  const flash = 1 - morph(f, 0, 22, 0, 1) + (1 - morph(f, tDone - 2, 20, 0, 1)) * (f >= tDone - 2 ? 0.8 : 0);
  // 左：你 ⇄ AI 来回改
  const k = (f % 16) / 16;
  const tri = k < 0.5 ? k * 2 : 2 - k * 2;
  const px = 300 + 360 * (tri * tri * (3 - 2 * tri));
  const rounds = Math.floor(f / 8) + 1;
  const leftDim = morph(f, tOther, 14, 1, 0.4);
  // 右：圈自己高速转
  const RX = 1440, RY = 430, RR = 230;
  const draw = morph(f, 0, 12, 0, 1);
  const ang = (fr: number) => fr * 14 * (fr >= tDone ? 0.5 : 1) + (fr >= tDone ? tDone * 7 : 0);
  const a0 = ang(f);
  const laps = Math.floor(a0 / 60) + 1;
  const bp = (a: number) => [RX + RR * Math.cos(((a - 90) * Math.PI) / 180), RY + RR * Math.sin(((a - 90) * Math.PI) / 180)];
  const done = f >= tDone;
  return (
    <AStage id="hook" back={false} glowY={45} head={42} headX={75} lens={{leak: Math.max(0, Math.min(1, flash)), leakAt: [0.5, 0.1]}}>
      <Safe>
        {/* 分屏线：第 0 帧劈下来 */}
        <div style={{position: "absolute", left: 958, top: 0, width: 4, height: 920 * split, background: `linear-gradient(180deg, ${GOLD}, rgba(201,168,106,.2))`, boxShadow: "0 0 30px rgba(232,194,122,.6)"}} />
        {/* 左半：盯着改 */}
        <div style={{position: "absolute", left: 0, top: 0, width: 958, height: 920, opacity: leftDim, filter: "saturate(.4)"}}>
          <G f={f} t={0} enter="info" d={8} drift={false}>
            <T text="盯着改" x={120} y={110} size={64} font={FONT.sans} weight={900} color={CREAM} shadow="dark" />
          </G>
          <G f={f} t={2} enter="pop" d={8} origin="480px 420px" drift={false}>
            <T text="你" x={230} y={340} size={140} font={FONT.sans} weight={900} color={CREAM} shadow="dark" align="c" />
            <T text="AI" x={740} y={340} size={140} font={FONT.num} weight={900} color={GOLD} shadow="dark" align="c" />
            <svg width={958} height={920} style={{position: "absolute", left: 0, top: 0}}>
              <BallG id="hb" />
              <line x1={300} y1={430} x2={660} y2={430} stroke="rgba(241,233,216,.25)" strokeWidth={3} strokeDasharray="10 12" />
              <circle cx={px} cy={430} r={36} fill="url(#hb)" />
              <circle cx={px} cy={430} r={10} fill="#FFF4D8" />
            </svg>
            <Mono x={380} y={560} size={32} color={DIM}>{`第 ${rounds} 轮`}</Mono>
          </G>
          <G f={f} t={tYou} enter="info" d={10} drift={false}>
            <TitleFX text={clockOf(14, morph(f, tYou, 60, 0, 240))} x={260} y={640} size={130} font={FONT.num} preset="cream" sx={0.9} depth={3} glow={0} edge={0.3} texOpacity={0.3} />
          </G>
        </div>
        {/* 右半：自己转 */}
        <G f={f} t={0} enter="info" d={8} drift={false}>
          <T text="自己转" x={1800} y={110} size={64} font={FONT.sans} weight={900} color={GOLD} shadow="dark" align="r" />
        </G>
        <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0, overflow: "visible"}}>
          <BallG id="rb" />
          <circle cx={RX} cy={RY} r={RR + 34} fill="none" stroke="rgba(241,233,216,.08)" strokeWidth={1} />
          <circle cx={RX} cy={RY} r={RR} fill="none" stroke={done ? GREEN : GOLD} strokeWidth={6} strokeLinecap="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${RX} ${RY})`} />
          {[6, 5, 4, 3, 2, 1].map((i) => {
            const [x, y] = bp(ang(Math.max(0, f - i * 0.5)));
            return <circle key={i} cx={x} cy={y} r={12 - i * 1.2} fill="#E8C27A" opacity={0.5 - i * 0.07} />;
          })}
          {(() => { const [x, y] = bp(a0); return <><circle cx={x} cy={y} r={50} fill="url(#rb)" /><circle cx={x} cy={y} r={13} fill="#FFF4D8" /></>; })()}
        </svg>
        {done ? (
          <G f={f} t={tDone} enter="slam" d={12} origin={`${RX}px ${RY}px`} drift={false}>
            <T text="完成" x={RX} y={RY - 70} size={116} font={FONT.sans} weight={900} color={GREEN} shadow="dark" align="c" />
          </G>
        ) : (
          <T text={`×${laps}`} x={RX} y={RY - 66} size={116} font={FONT.num} weight={900} color={GOLD} shadow="dark" align="c" />
        )}
        <G f={f} t={tSleep} enter="info" d={10} drift={false}>
          <Mono x={1440 - 150} y={740} size={40} color={CREAM}>{`${clockOf(23, morph(f, tSleep, 50, 0, 480))}  ☾→☀`}</Mono>
        </G>
      </Safe>
    </AStage>
  );
};

/* ---------------- 2 · 点题 ---------------- */
export const TitleShot: React.FC<P> = ({f}) => {
  const end = segFrom("s03");
  const tL = wordAt("s02", "Loop");
  const tC = wordAt("s02", "循环工程");
  const ring = morph(f, segFrom("s02"), 50, 0, 1);
  return (
    <AStage id="title" back={false} glowY={48} head={46} headX={50}>
      <Safe>
        <Head n="02" label="点题" />
        <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0}}>
          <circle cx={960} cy={430} r={330} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.5 * ring}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(${-90 + (f - segFrom("s02")) * 0.6} 960 430)`} />
          <circle cx={960} cy={430} r={372} fill="none" stroke="rgba(241,233,216,.12)" strokeWidth={1} opacity={ring} />
        </svg>
        <G f={f} t={tL} out={end - 8} enter="slam" d={20} origin="960px 400px">
          <TitleFX text="LOOP" x={960 - 430} y={190} size={330} font={FONT.num} preset="gold" sx={1} depth={6} glow={0.35} edge={0.45} texOpacity={0.55} shine={morph(f, tL + 10, 40, 0, 1)} />
        </G>
        <G f={f} t={tC} out={end - 8} enter="wipe" d={18}>
          <T text="循环工程" x={960} y={570} size={120} font={FONT.sans} weight={900} color={CREAM} shadow="dark" ls={0.12} align="c" />
        </G>
      </Safe>
    </AStage>
  );
};

/* ---------------- 圈：全片的主图 ---------------- */
type RingState = {
  draw: number;      // 圈画出来 0→1
  nodes: number[];   // 四个节点出现进度
  angle: number;     // 小球角度（度）
  ballO: number;
  hl?: number;       // 高亮哪个节点
  hlO?: number;
  grey?: number;     // 刹车后变灰 0→1
  center?: React.ReactNode;
  checker?: number;  // 第二个小球（检查者）
};
const NODES = [
  {en: "GOAL", zh: "目标", a: -90},
  {en: "ACT", zh: "执行", a: 0},
  {en: "OBSERVE", zh: "观察", a: 90},
  {en: "ADJUST", zh: "调整", a: 180},
];
const R = 290;
const CX = 960;
const CY = 450;
const pt = (a: number, r = R) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)];

const Ring: React.FC<RingState> = ({draw, nodes, angle, ballO, hl, hlO = 0, grey = 0, center, checker = 0}) => {
  const stroke = grey > 0 ? `rgba(201,168,106,${0.9 - grey * 0.6})` : GOLD;
  const [bx, by] = pt(angle - 90);
  const [kx, ky] = pt(angle - 90 - 140, R + 40);
  return (
    <>
      <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0, overflow: "visible"}}>
        <defs>
          <radialGradient id="ballg"><stop offset="0" stopColor="#FFF4D8" /><stop offset=".45" stopColor="#E8C27A" /><stop offset="1" stopColor="rgba(232,194,122,0)" /></radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={R + 40} fill="none" stroke="rgba(241,233,216,.08)" strokeWidth={1} opacity={draw} />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={stroke} strokeWidth={6} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${CX} ${CY})`} />
        {/* 方向箭头 */}
        {[45, 135, 225, 315].map((a) => {
          const [x, y] = pt(a - 90);
          return <path key={a} d="M -14 -12 L 8 0 L -14 12" fill="none" stroke={stroke} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
            transform={`translate(${x} ${y}) rotate(${a})`} opacity={c01(draw * 2 - 1)} />;
        })}
        {checker > 0 ? <circle cx={kx} cy={ky} r={14} fill={RED} opacity={checker} /> : null}
        {checker > 0 ? <circle cx={CX} cy={CY} r={R + 40} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="6 14" opacity={checker * 0.6} /> : null}
        <circle cx={bx} cy={by} r={46} fill="url(#ballg)" opacity={ballO * (1 - grey * 0.7)} />
        <circle cx={bx} cy={by} r={13} fill="#FFF4D8" opacity={ballO} />
      </svg>
      {NODES.map((n, i) => {
        const p = nodes[i] ?? 0;
        if (p <= 0) return null;
        const [x, y] = pt(n.a);
        const on = hl === i ? hlO : 0;
        const lx = n.a === 0 ? x + 44 : n.a === 180 ? x - 44 : x;
        const ly = n.a === -90 ? y - 112 : n.a === 90 ? y + 34 : y - 40;
        const align = n.a === 0 ? "l" : n.a === 180 ? "r" : "c";
        const e = ease3o(p);
        return (
          <React.Fragment key={n.en}>
            <div style={{position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, rotate: "45deg", background: on > 0 ? RED : "#1A1815", border: `4px solid ${on > 0 ? RED : GOLD}`, transform: `scale(${0.4 + 0.6 * e})`, opacity: e * (1 - grey * 0.5), boxShadow: on > 0 ? `0 0 ${40 * on}px rgba(227,51,42,.7)` : undefined}} />
            <div style={{opacity: e * (1 - grey * 0.5)}}>
              <T text={n.zh} x={lx} y={ly} size={50} font={FONT.sans} weight={900} color={on > 0 ? "#FF6A5E" : CREAM} shadow="dark" align={align} />
            </div>
          </React.Fragment>
        );
      })}
      {center}
    </>
  );
};

/* 小球角度：开转后匀速；停的时候冻结 */
const spin = (f: number, start: number, speed: number, stopAt?: number) => {
  const ff = stopAt !== undefined ? Math.min(f, stopAt) : f;
  return Math.max(0, ff - start) * speed;
};

/* ---------------- 3 · 搭一个圈 + 四步 ---------------- */
export const RingShot: React.FC<P> = ({f}) => {
  const tLine = segFrom("s03");
  const tCircle = wordAt("s03", "搭一个圈");
  const tSpin = wordAt("s03", "自己转");
  const tMore = wordAt("s04", "接着转");
  const tPass = wordAt("s04", "达标");
  const nodes = ["目标", "动手做", "看结果", "再调整"].map((w) => morph(f, wordAt("s04", w) - 3, 14, 0, 1));
  const line = 1 - morph(f, tCircle - 6, 14, 0, 1);
  // 说到哪一步，小球就走到哪个节点（GOAL=0°, ACT=90°, OBSERVE=180°, ADJUST=270°）
  const step = (w: string) => 90 * morph(f, wordAt("s04", w) - 8, 12, 0, 1);
  const lapStart = tMore + 6;
  const fastLaps = Math.max(1, Math.round(((tPass - lapStart) * 4) / 360));
  const angle = 360 * morph(f, tSpin, 40, 0, 1)
    + step("动手做") + step("看结果") + step("再调整") + step("接着转")
    + 360 * fastLaps * morph(f, lapStart, tPass - lapStart, 0, 1);
  const laps = Math.max(1, Math.min(fastLaps, Math.floor((angle - 720) / 360) + 1));
  const passed = f >= tPass;
  // 直线：一句一句的指挥
  const ticks = Math.min(7, Math.floor(Math.max(0, f - tLine - 6) / 9));
  return (
    <AStage id="ring" back={false} glowY={50} head={50} headX={50}>
      <Safe>
        <Head n="03" label="这个圈" />
        <div style={{opacity: line}}>
          <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0}}>
            <line x1={330} y1={450} x2={330 + 180 * ticks} y2={450} stroke={DIM} strokeWidth={4} strokeDasharray="22 14" />
            {Array.from({length: ticks}).map((_, i) => <circle key={i} cx={330 + 180 * (i + 1)} cy={450} r={9} fill={CREAM} />)}
          </svg>
          <Mono x={330} y={490} size={24} color={DIM}>提问 → 提问 → 提问 → …</Mono>
        </div>
        <Ring
          draw={morph(f, tCircle - 4, 34, 0, 1)}
          nodes={nodes}
          angle={angle}
          ballO={morph(f, tSpin - 4, 10, 0, 1)}
          center={
            f >= tMore - 2 ? (
              passed ? (
                <G f={f} t={tPass} enter="slam" d={14} origin={`${CX}px ${CY}px`}>
                  <T text="达标" x={CX} y={CY - 72} size={120} font={FONT.sans} weight={900} color={GREEN} shadow="dark" align="c" />
                </G>
              ) : (
                <T text={`×${laps}`} x={CX} y={CY - 70} size={120} font={FONT.num} weight={900} color={GOLD} shadow="dark" align="c" />
              )
            ) : null
          }
        />
      </Safe>
    </AStage>
  );
};

/* ---------------- 4 · 三个设计点 + 记事本 ---------------- */
const Side: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: "absolute", left: 1010, top: 0, width: 800, height: 920}}>{children}</div>;

export const DesignShot: React.FC<P> = ({f}) => {
  const s5 = segFrom("s05");
  const s6 = segFrom("s06");
  const s7 = segFrom("s07");
  const s8 = segFrom("s08");
  const s9 = segFrom("s09");
  const end = segFrom("s10");
  const shift = morph(f, s5, 24, 0, 1);
  const tStop = wordAt("s08", "停下来");
  const angle = spin(f, s5, 3, tStop);
  const hl = f < s7 ? 0 : f < s8 ? 2 : -1;
  const hlO = f >= s6 ? 1 : 0;
  const grey = morph(f, tStop, 16, 0, 1) * (1 - morph(f, s9, 16, 0, 1));
  const tests = Math.round(morph(f, wordAt("s06", "所有测试"), 50, 0, 42));
  const cost = morph(f, wordAt("s08", "花多少钱"), 36, 0, 1);
  const laps = morph(f, wordAt("s08", "转几圈"), 30, 0, 1);
  return (
    <AStage id="design" back={false} glowY={50} head={45} headX={40}>
      <Safe>
        <Head n="04" label="三个关键" />
        <div style={{position: "absolute", inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `translateX(${-470 * shift}px) scale(${1 - 0.22 * shift})`}}>
          <Ring draw={1} nodes={[1, 1, 1, 1]} angle={angle} ballO={1} hl={hl} hlO={hlO} grey={grey}
            checker={morph(f, wordAt("s07", "另一个"), 14, 0, 1) * (1 - morph(f, s8, 12, 0, 1))} />
        </div>
        <Side>
          {/* s05：三处 */}
          <G f={f} t={wordAt("s05", "三个")} out={s6 - 8} enter="slam" d={18} origin="300px 400px">
            <TitleFX text="3" x={60} y={150} size={460} font={FONT.num} preset="gold" sx={1} depth={6} glow={0.3} edge={0.45} texOpacity={0.55} />
            <T text="个关键" x={330} y={420} size={96} font={FONT.sans} weight={900} color={CREAM} shadow="dark" />
          </G>
          {/* s06：可验证的目标 */}
          <G f={f} t={s6 + 4} out={s7 - 8} enter="info">
            <T text="01" x={0} y={170} size={40} font={FONT.mono} weight={400} color={GOLD} shadow="none" />
            <Word text="可验证" x={0} y={220} size={150} sx={0.92} color={CREAM} shadow="dark" glow={false} />
          </G>
          <G f={f} t={wordAt("s06", "网站做快")} out={s7 - 8} enter="info">
            <div style={{opacity: f >= wordAt("s06", "所有测试") ? 0.38 : 1}}>
              <Mono x={0} y={450} size={34} color={DIM}>「把网站做快点」</Mono>
            </div>
          </G>
          <G f={f} t={wordAt("s06", "所有测试")} out={s7 - 8} enter="info">
            <Mono x={0} y={530} size={34} color={CREAM}>{`测试通过  ${tests} / 42`}</Mono>
            <div style={{position: "absolute", left: 0, top: 600, width: 720, height: 10, background: "rgba(241,233,216,.12)"}} />
            <div style={{position: "absolute", left: 0, top: 600, width: 720 * tests / 42, height: 10, background: tests === 42 ? GREEN : GOLD}} />
          </G>
          {/* s07：做的和查的分开 */}
          <G f={f} t={s7 + 4} out={s8 - 8} enter="info">
            <T text="02" x={0} y={170} size={40} font={FONT.mono} weight={400} color={GOLD} shadow="none" />
          </G>
          <G f={f} t={wordAt("s07", "干活的")} out={s8 - 8} enter="slam" d={16} origin="150px 360px">
            <Word text="做" x={0} y={220} size={210} color={CREAM} shadow="dark" glow={false} />
            <T text="干活" x={10} y={470} size={34} font={FONT.sans} weight={700} color={DIM} shadow="none" />
          </G>
          <G f={f} t={wordAt("s07", "检查的")} out={s8 - 8} enter="slam" d={16} origin="560px 360px">
            <div style={{position: "absolute", left: 300, top: 250, width: 3, height: 230, background: "rgba(241,233,216,.3)"}} />
            <Word text="查" x={400} y={220} size={210} color={COL.red2} shadow="dark" glow={false} />
            <T text="挑毛病" x={410} y={470} size={34} font={FONT.sans} weight={700} color={RED} shadow="none" />
          </G>
          <G f={f} t={wordAt("s07", "自己查自己")} out={s8 - 8} enter="info">
            <T text="别让它自己批自己的作业" x={0} y={580} size={46} font={FONT.song} weight={900} color="#C08A5C" shadow="none" />
          </G>
          {/* s08：刹车 */}
          <G f={f} t={s8 + 4} out={s9 - 8} enter="info">
            <T text="03" x={0} y={170} size={40} font={FONT.mono} weight={400} color={GOLD} shadow="none" />
            <Word text="刹车" x={0} y={220} size={150} sx={0.92} color={CREAM} shadow="dark" glow={false} />
          </G>
          <G f={f} t={wordAt("s08", "转几圈")} out={s9 - 8} enter="info">
            <Mono x={0} y={450} size={32} color={CREAM}>{`圈数   ${Math.round(laps * 10)} / 10`}</Mono>
            <div style={{position: "absolute", left: 0, top: 505, width: 720 * laps, height: 10, background: GOLD}} />
          </G>
          <G f={f} t={wordAt("s08", "花多少钱")} out={s9 - 8} enter="info">
            <Mono x={0} y={560} size={32} color={CREAM}>{`预算   ¥${Math.round(cost * 50)} / ¥50`}</Mono>
            <div style={{position: "absolute", left: 0, top: 615, width: 720 * cost, height: 10, background: cost >= 0.999 ? RED : GOLD}} />
          </G>
          <G f={f} t={tStop} out={s9 - 8} enter="pop" origin="200px 700px">
            <T text="停下 · 叫人" x={0} y={665} size={64} font={FONT.sans} weight={900} color={RED} shadow="dark" />
          </G>
          {/* s09：记事本 */}
          <G f={f} t={wordAt("s09", "记事本")} out={end - 8} enter="info">
            <T text="进度记事本" x={0} y={168} size={44} font={FONT.sans} weight={700} color={GOLD} shadow="none" />
            <div style={{position: "absolute", left: 0, top: 240, width: 760, height: 470, background: "linear-gradient(170deg,#2A2621,#1A1815)", borderLeft: `4px solid ${GOLD}`, boxShadow: "-12px 24px 40px rgba(0,0,0,.5)"}}>
              {Array.from({length: 6}).map((_, i) => <div key={i} style={{position: "absolute", left: 30, right: 30, top: 92 + i * 70, height: 1, background: "rgba(241,233,216,.08)"}} />)}
            </div>
          </G>
          {([
            ["每一圈", "#1  改导航栏      ✗ 2 处失败"],
            ["干了什么", "#2  修按钮尺寸    ✗ 1 处失败"],
            ["错在哪", "#3  补上边界判断  ✓ 全部通过"],
          ] as const).map(([w, line], i) => (
            <G key={w} f={f} t={wordAt("s09", w)} out={end - 8} enter="info" d={12}>
              <Mono x={34} y={290 + i * 70} size={30} color={i === 2 ? "#FFD9A0" : CREAM}>{line}</Mono>
            </G>
          ))}
          <G f={f} t={wordAt("s09", "不会再犯")} out={end - 8} enter="info">
            <Mono x={34} y={500} size={26} color={DIM}>{"→ 下一圈先读这里"}</Mono>
          </G>
        </Side>
      </Safe>
    </AStage>
  );
};

/* ---------------- 5 · 收尾：从提示词到圈 ---------------- */
export const EndShot: React.FC<P> = ({f}) => {
  const tOld = segFrom("s10") + 6;
  const tNew = wordAt("s10", "现在");
  const tCircle = wordAt("s10", "这个圈");
  const draw = morph(f, tCircle - 4, 30, 0, 1);
  const rot = (f - tCircle) * 1.2;
  const fade = 1 - morph(f, TOTAL_FRAMES - 16, 14, 0, 1);
  return (
    <AStage id="end" back={false} glowY={48} head={46} headX={62}>
      <Safe>
        <div style={{opacity: fade}}>
          <Head n="05" label="你的新活" />
          <G f={f} t={tOld} enter="info">
            <div style={{opacity: f >= tNew ? 0.35 : 1}}>
              <T text="提示词" x={150} y={330} size={150} font={FONT.sans} weight={900} color={f >= tNew ? COL.warm : CREAM} shadow="dark" />
              <Mono x={160} y={520} size={30} color={DIM}>写好一句话</Mono>
            </div>
          </G>
          <G f={f} t={tNew} enter="info" drift={false}>
            <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0}}>
              <line x1={835} y1={420} x2={960} y2={420} stroke={GOLD} strokeWidth={4} />
              <path d="M 948 406 L 966 420 L 948 434" fill="none" stroke={GOLD} strokeWidth={4} />
            </svg>
          </G>
          <G f={f} t={tNew + 4} enter="slam" d={18} origin="1330px 420px" drift={0.12} driftFrames={400}>
            <TitleFX text="循环" x={1110} y={290} size={230} font={FONT.sans} preset="gold" sx={1} depth={5} glow={0.35} edge={0.45} texOpacity={0.55} shine={morph(f, tNew + 14, 40, 0, 1)} />
          </G>
          <svg width={1920} height={920} style={{position: "absolute", left: 0, top: 0, overflow: "visible"}}>
            <circle cx={1330} cy={420} r={300} fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(${-90 + Math.max(0, rot)} 1330 420)`} />
            {draw > 0.98 ? (() => {
              const a = ((rot * 1.6) - 90) * Math.PI / 180;
              const bx = 1330 + 300 * Math.cos(a), by = 420 + 300 * Math.sin(a);
              return <><defs><radialGradient id="endball"><stop offset="0" stopColor="#FFF4D8" /><stop offset=".45" stopColor="#E8C27A" /><stop offset="1" stopColor="rgba(232,194,122,0)" /></radialGradient></defs><circle cx={bx} cy={by} r={52} fill="url(#endball)" /><circle cx={bx} cy={by} r={14} fill="#FFF4D8" /></>;
            })() : null}
          </svg>
          <G f={f} t={segFrom("s11") + 30} enter="info" drift={false}>
            <T text="设计好一个会自己转的圈" x={1330} y={760} size={50} font={FONT.song} weight={900} color="#C08A5C" shadow="none" align="c" />
          </G>
        </div>
      </Safe>
    </AStage>
  );
};

export const LOOP_SHOTS = [
  {id: "hook", from: 0, to: segFrom("s02") - 6, El: HookShot},
  {id: "title", from: segFrom("s02") - 6, to: segFrom("s03") - 6, El: TitleShot},
  {id: "ring", from: segFrom("s03") - 6, to: segFrom("s05"), El: RingShot},
  {id: "design", from: segFrom("s05"), to: segFrom("s10") - 6, El: DesignShot},
  {id: "end", from: segFrom("s10") - 6, to: 99999, El: EndShot},
];

/* 音效：新东西出现才配声，同一种声音不连着用 */
const ev = (id: string, from: number, src: string, volume = 0.55, frames = 45) => ({id, from: Math.max(0, from - 2), frames, src, volume: volume * 0.4});
export const LOOP_SFX = [
  {id: "open", from: 0, frames: 60, src: "sfx/w-push.wav", volume: 0.3},
  ev("you", wordAt("s01", "你"), "sfx/w-short.wav", 0.35),
  ev("sleep", wordAt("s01", "睡"), "sfx/felt.wav", 0.4),
  ev("done", wordAt("s01", "干完") - 2, "sfx/tock-1.wav", 0.65),
  ev("ring0", wordAt("s02", "Loop") - 10, "sfx/sweep.wav", 0.35, 60),
  ev("loop", wordAt("s02", "Loop") - 4, "sfx/wood.wav", 0.6),
  ev("ring", wordAt("s03", "搭一个圈") - 4, "sfx/w-long.wav", 0.4, 60),
  ev("n1", wordAt("s04", "目标") - 3, "sfx/tock-2.wav", 0.45),
  ev("n2", wordAt("s04", "动手做") - 3, "sfx/felt.wav", 0.45),
  ev("n3", wordAt("s04", "看结果") - 3, "sfx/tock-3.wav", 0.45),
  ev("n4", wordAt("s04", "再调整") - 3, "sfx/felt.wav", 0.45),
  ev("pass", wordAt("s04", "达标") - 4, "sfx/wood.wav", 0.6),
  ev("three", wordAt("s05", "三个") - 4, "sfx/tock-1.wav", 0.6),
  ev("verify", segFrom("s06") + 4, "sfx/w-mid.wav", 0.35),
  ev("maker", wordAt("s07", "干活的") - 4, "sfx/tock-2.wav", 0.55),
  ev("checker", wordAt("s07", "检查的") - 4, "sfx/wood.wav", 0.55),
  ev("brake", segFrom("s08") + 4, "sfx/w-mid-2.wav", 0.35),
  ev("stop", wordAt("s08", "停下来") - 2, "sfx/tock-3.wav", 0.65),
  ev("note", wordAt("s09", "记事本"), "sfx/w-short-2.wav", 0.35),
  ev("l1", wordAt("s09", "每一圈"), "sfx/felt.wav", 0.35),
  ev("l3", wordAt("s09", "错在哪"), "sfx/felt.wav", 0.35),
  ev("prompt", wordAt("s10", "以前"), "sfx/w-short.wav", 0.3),
  ev("endloop", wordAt("s10", "现在"), "sfx/wood.wav", 0.6),
  ev("endring", wordAt("s10", "这个圈") - 4, "sfx/sweep-2.wav", 0.35, 60),
];
