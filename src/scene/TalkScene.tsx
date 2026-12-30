/** 2人が会話する試作の場面。キャラが動画で使えるかを確かめる。音声は無く、字幕で会話を見せる */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Character } from "../v2/Character";
import { motionAt } from "../v2/motion";
import { DRAWN, DrawnPerson, Mood, PoseName } from "../v2/persons";

type Side = "left" | "right";
type Act = { pose: PoseName; mood: Mood };
type Line = { seconds: number; speaker: Side; text: string } & Record<Side, Act>;

const CAST: Record<Side, { person: DrawnPerson; name: string; x: number; color: string }> = {
  left: { person: "adultMan", name: "息子", x: 610, color: "#8fc4ff" },
  right: { person: "oldWoman", name: "母", x: 1310, color: "#ffc48a" },
};

const act = (pose: PoseName, mood: Mood): Act => ({ pose, mood });

const LINES: Line[] = [
  { seconds: 3.4, speaker: "right", text: "さっき、必ずもうかる投資の電話が来たのよ", left: act("stand", "calm"), right: act("call", "laugh") },
  { seconds: 2.8, speaker: "left", text: "え、「必ずもうかる」って言われたの？", left: act("stand", "shock"), right: act("stand", "calm") },
  { seconds: 3.4, speaker: "right", text: "今日中に振り込めば、倍になるんですって", left: act("cross", "think"), right: act("stand", "laugh") },
  { seconds: 3.6, speaker: "left", text: "待って。それは詐欺でよく使われる言い方だよ", left: act("point", "angry"), right: act("stand", "shock") },
  { seconds: 3.4, speaker: "right", text: "ええっ、もう少しで払うところだったわ", left: act("stand", "calm"), right: act("headHold", "sad") },
];

export const TALK_FPS = 30;
export const TALK_FRAMES = Math.round(LINES.reduce((sum, l) => sum + l.seconds, 0) * TALK_FPS);
export const TALK_WIDTH = 1920;
export const TALK_HEIGHT = 1080;

/** 全身の表示範囲（600×1150）で、足元は上から 1090 の位置 */
const BODY_HEIGHT = 900;
const BODY_WIDTH = (BODY_HEIGHT * 600) / 1150;
const FLOOR = 940;

const Room: React.FC = () => (
  <svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <rect width={1920} height={1080} fill="#e9e1d3" />
    <rect y={820} width={1920} height={260} fill="#b99a75" />
    <rect y={806} width={1920} height={18} fill="#f4efe6" />
    {/* 窓とカーテン */}
    <rect x={760} y={150} width={400} height={360} rx={8} fill="#cfe4f2" stroke="#fff" strokeWidth={20} />
    <path d="M960,150 V510 M760,330 H1160" stroke="#fff" strokeWidth={12} />
    <path d="M700,120 H790 C780,300 800,420 740,540 H700Z M1220,120 H1130 C1140,300 1120,420 1180,540 H1220Z" fill="#a9b99a" />
    {/* 額縁 */}
    <rect x={170} y={220} width={230} height={170} fill="#f8f5ee" stroke="#8a6a4c" strokeWidth={14} />
    <path d="M190,370 L260,290 L310,340 L340,310 L380,370Z" fill="#9db4a0" />
    {/* 棚と観葉植物 */}
    <rect x={1620} y={640} width={220} height={190} rx={6} fill="#a07f5e" />
    <path d="M1640,700 H1820 M1640,760 H1820" stroke="#8a6a4c" strokeWidth={8} />
    <path d="M1700,640 L1690,580 H1770 L1760,640Z" fill="#c4704f" />
    <path d="M1730,582 C1660,540 1660,470 1700,470 C1730,490 1736,540 1730,582 C1730,500 1770,440 1800,460 C1810,510 1780,560 1730,582Z" fill="#6f9464" />
  </svg>
);

export const TalkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let start = 0;
  let index = 0;
  while (index < LINES.length - 1 && t >= start + LINES[index].seconds) {
    start += LINES[index].seconds;
    index += 1;
  }
  const line = LINES[index];
  const spoken = t - start;
  return (
    <AbsoluteFill style={{ fontFamily: "'Noto Sans JP', 'Noto Sans CJK JP', sans-serif" }}>
      <Room />
      {(["left", "right"] as Side[]).map((side, i) => {
        const { person, x } = CAST[side];
        // 2人のまばたきと呼吸がそろわないように、時刻をずらす
        const idle = motionAt(t + i * 1.3);
        // 話している間だけ口を動かし、セリフの終わりの少し前に閉じる
        const talking = line.speaker === side && spoken < line.seconds - 0.6;
        return (
          <div key={side} style={{ position: "absolute", left: x - BODY_WIDTH / 2, top: FLOOR - (BODY_HEIGHT * 1090) / 1150, width: BODY_WIDTH, height: BODY_HEIGHT }}>
            <Character
              person={person}
              facing="diagonal"
              colors={DRAWN[person].colors}
              id={side}
              flip={side === "left"}
              blink={idle.blink}
              breath={idle.breath}
              talk={talking ? motionAt(spoken % 2.6).talk : 0}
              {...line[side]}
            />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 260, right: 260, bottom: 30, padding: "20px 0", borderRadius: 18, background: "rgba(30,28,34,0.85)", textAlign: "center", fontSize: 46, fontWeight: 700, color: "#fff" }}>
        <span style={{ color: CAST[line.speaker].color, marginRight: 24 }}>{CAST[line.speaker].name}</span>
        {line.text}
      </div>
    </AbsoluteFill>
  );
};
