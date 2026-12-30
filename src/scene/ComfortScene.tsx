/**
 * 試作: ソファで、女性がうつむく年配の男性を気づかう場面。斜め向きと座る姿勢が、
 * コードの絵でどこまで描けるかを確かめる。部品化はしていない
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 1100;

const SKIN = "#f6cba6";
const SKIN_S = "#e0a882";
const INK = "#2b2326";
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const Limb: React.FC<{ d: string; w: number; c: string; s: string }> = ({ d, w, c, s }) => (
  <g>
    <path d={d} {...line} stroke={s} strokeWidth={w + 10} />
    <path d={d} {...line} stroke={c} strokeWidth={w} />
  </g>
);

/** 動かせる量。既定値は静止画の姿勢 */
export type Motion = {
  reach: number; // 女性の手: 0 はひざの上、1 は男性の背中
  stroke: number; // 背中をさする量（-1〜1）
  womanNod: number; // 度
  womanBlink: number; // 0 は開く、1 は閉じる
  hold: number; // 男性の手: 0 はひざの前、1 は額
  manEyes: number; // 0 は開く、1 は閉じる
  manNod: number; // 度
  womanBreath: number; // 上半身の上下（px、下が正）
  manBreath: number;
};

const REST: Motion = { reach: 1, stroke: 0, womanNod: 0, womanBlink: 0, hold: 1, manEyes: 1, manNod: 0, womanBreath: 0, manBreath: 0 };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const Room = () => (
  <g>
    <rect width={1280} height={1100} fill="#d8cbb4" />
    <rect y={620} width={1280} height={480} fill="#b9a588" />
    {[[430, -30, 230, 250], [950, 50, 240, 300]].map(([x, y, w, h]) => (
      <g key={x}>
        <rect x={x} y={y} width={w} height={h} fill="#f4efe4" stroke="#7b6247" strokeWidth={16} />
        <path d={`M${x + 20},${y + h - 40} q${w * 0.25},${-h * 0.45} ${w * 0.5},-30 t${w * 0.4},-20`} {...line} stroke="#a9bfb0" strokeWidth={22} />
      </g>
    ))}
    {/* ソファ */}
    <rect x={20} y={340} width={1240} height={480} rx={70} fill="#7d9887" />
    <path d="M640,360 V700" {...line} stroke="#6b8576" strokeWidth={8} />
    <rect x={-30} y={540} width={160} height={400} rx={64} fill="#6f8a7a" />
    <rect x={1150} y={540} width={160} height={400} rx={64} fill="#6f8a7a" />
    <rect x={90} y={690} width={1100} height={170} rx={46} fill="#8ba595" />
    <rect x={120} y={450} width={190} height={210} rx={40} fill="#c7b38f" transform="rotate(-9 215 555)" />
  </g>
);

const Woman: React.FC<Motion> = ({ womanNod, womanBlink, womanBreath }) => (
  <g>
    {/* 後ろ髪 */}
    <g transform={`translate(0,${womanBreath}) rotate(${womanNod} 356 400)`}>
    <path d="M236,230 C236,90 462,90 468,235 C480,350 500,440 462,500 C420,520 390,500 388,440 L280,440 C285,520 220,545 190,505 C215,430 222,340 236,230Z" fill="#221c22" />
    </g>
    {/* 脚 */}
    <Limb d="M300,745 L500,775 L505,1060" w={92} c="#6d6a72" s="#55525a" />
    <Limb d="M350,765 L575,790 L590,1060" w={96} c="#7a767f" s="#5d5a63" />
    <g transform={`translate(0,${womanBreath})`}>
    {/* 胴 */}
    <path d="M318,416 C262,430 244,480 250,560 L236,755 Q340,792 440,755 L432,600 C478,520 460,446 392,420Z" fill="#7b5b8c" />
    <path d="M320,418 L392,420 L404,520 L384,760 L322,760 L330,540Z" fill="#f7f4ef" />
    <path d="M320,418 L330,540 L322,765 M392,420 L404,520 L384,765" {...line} stroke="#5d4370" strokeWidth={9} />
    {/* ひざに置く腕と手 */}
    <Limb d="M288,475 L250,625 L352,708" w={62} c="#7b5b8c" s="#5d4370" />
    <path d="M340,688 C372,682 402,700 424,716 C436,728 424,740 408,734 C410,748 392,752 380,742 C362,748 340,736 332,718Z" fill={SKIN} stroke={SKIN_S} strokeWidth={5} />
    {/* 首と顔（右向きの斜め） */}
    <g transform={`rotate(${womanNod} 356 400)`}>
    <path d="M330,360 L386,360 L390,428 Q360,455 322,420Z" fill={SKIN_S} />
    <path d="M262,232 C262,150 312,122 362,122 C424,122 452,170 450,236 C449,262 456,274 450,296 C440,352 402,396 372,398 C332,400 270,350 262,232Z" fill={SKIN} />
    {/* 前髪（分け目） */}
    <path d="M250,300 C226,150 290,98 372,98 C448,100 478,170 464,282 C448,240 446,196 420,166 C404,150 386,138 376,120 C356,164 322,188 290,204 C272,232 266,268 272,330Z" fill="#2a232a" />
    <g stroke={INK} {...line}>
      <path d="M320,236 Q345,222 368,218" strokeWidth={8} />
      <path d="M408,218 Q424,222 438,234" strokeWidth={8} />
      <path d="M326,263 Q347,253 368,263" strokeWidth={7} />
      <path d="M408,263 Q422,255 436,263" strokeWidth={7} />
      <path d="M402,262 Q412,306 420,318 Q412,328 398,324" stroke={SKIN_S} strokeWidth={7} />
      <path d="M364,354 Q386,342 408,354" stroke="#a9525a" strokeWidth={8} />
    </g>
    {womanBlink < 0.5 ? (
      <>
        <ellipse cx={350} cy={272} rx={8} ry={11} fill={INK} />
        <ellipse cx={420} cy={272} rx={7} ry={11} fill={INK} />
      </>
    ) : (
      <path d="M340,274 Q350,280 361,274 M411,274 Q420,280 429,274" {...line} stroke={INK} strokeWidth={6} />
    )}
    </g>
    </g>
  </g>
);

/** 男性の肩へ伸ばす腕。男性より手前に描く */
const WomanArm: React.FC<Motion> = ({ reach, stroke, womanBreath, manBreath }) => {
  const elbow = [mix(455, 630, reach), mix(625, 490, reach)];
  const wrist = [mix(540, 874, reach) + stroke * 16, mix(712, 424, reach) + stroke * 24 + manBreath * reach];
  const hand = `translate(${116 + wrist[0] - 874},${-6 + wrist[1] - 424})`;
  return (
    <g>
      <Limb d={`M408,${470 + womanBreath} L${elbow} L${wrist}`} w={60} c="#7b5b8c" s="#5d4370" />
      <path transform={hand} d="M752,412 C780,386 812,388 846,396 C868,402 866,420 846,420 L872,428 C892,436 884,454 862,448 L868,458 C876,474 856,482 836,468 C810,478 778,466 766,452Z" fill={SKIN} stroke={SKIN_S} strokeWidth={5} />
      <path transform={hand} d="M806,424 L846,430 M806,446 L840,458" {...line} stroke={SKIN_S} strokeWidth={5} />
    </g>
  );
};

const ManBody = () => (
  <g>
    <Limb d="M1030,750 L790,755 L800,1060" w={112} c="#53505a" s="#3c3a43" />
    <Limb d="M1050,780 L880,800 L920,1060" w={118} c="#5e5b66" s="#45424c" />
    {/* 丸めた背中 */}
    <path d="M790,520 C815,370 975,320 1050,430 C1120,515 1135,660 1110,790 Q1000,830 915,780 C905,700 870,650 800,640Z" fill="#2f4270" />
    <path d="M850,560 C930,600 960,690 950,780" {...line} stroke="#223157" strokeWidth={10} />
    <path d="M820,600 L900,570 L880,700 L830,660Z" fill="#e9eef5" />
  </g>
);

const ManHead: React.FC<Motion> = ({ manEyes, manNod, manBreath }) => (
  <g transform={`translate(-8,${72 + manBreath}) rotate(${-20 + manNod} 790 520)`}>
    <path d="M806,590 L892,560 L902,640 L830,660Z" fill={SKIN_S} />
    <path d="M690,500 C690,400 748,372 806,372 C884,372 920,436 912,520 C904,590 860,628 800,640 C742,652 704,614 696,566 C692,544 680,536 690,500Z" fill={SKIN} />
    <ellipse cx={872} cy={530} rx={24} ry={34} fill={SKIN} stroke={SKIN_S} strokeWidth={6} />
    {/* 後ろへ流した白髪 */}
    <path d="M688,474 C672,380 744,326 834,336 C926,348 970,428 940,520 C930,562 912,582 894,590 C910,540 896,506 876,492 L856,482 C852,440 828,416 800,406 C774,436 730,440 688,474Z" fill="#c9c6c4" />
    <path d="M722,420 Q790,366 876,388 M752,400 Q840,372 912,450 M872,420 Q932,470 916,548" {...line} stroke="#94908f" strokeWidth={8} />
    <g stroke={INK} {...line}>
      <path d="M712,488 Q736,490 756,500" strokeWidth={9} stroke="#8d8886" />
      <path d="M788,500 Q812,488 838,488" strokeWidth={9} stroke="#8d8886" />
      {manEyes >= 0.5 ? (
        <path d="M716,524 Q734,536 752,526 M790,526 Q810,538 830,524" strokeWidth={7} />
      ) : (
        <>
          <ellipse cx={736} cy={527} rx={6} ry={9} fill={INK} stroke="none" />
          <ellipse cx={808} cy={527} rx={6} ry={9} fill={INK} stroke="none" />
        </>
      )}
      <path d="M768,522 Q752,566 744,576 Q756,588 772,582" stroke={SKIN_S} strokeWidth={8} />
      <path d="M740,612 Q760,596 790,606" stroke="#9a5650" strokeWidth={8} />
      <path d="M722,455 Q748,448 772,456 M802,556 Q826,578 818,604 M834,545 l18,8" stroke={SKIN_S} strokeWidth={6} />
    </g>
  </g>
);

/** ひざにひじをつき、手で額を支える腕 */
const ManArm: React.FC<Motion> = ({ hold, manBreath }) => {
  const elbow = [mix(880, 815, hold), mix(775, 800, hold)];
  const wrist = [mix(770, 690, hold), mix(810, 650, hold)];
  return (
  <g>
    <Limb d={`M960,${600 + manBreath} L${elbow} L${wrist}`} w={80} c="#34497b" s="#223157" />
    <g transform={`translate(${-6 + wrist[0] - 690},${70 + wrist[1] - 650}) rotate(${-125 * (1 - hold)} 696 580)`}>
    <path d="M664,570 C646,530 650,492 666,468 C672,450 690,452 690,472 C698,440 720,440 718,470 C730,446 752,452 742,484 C764,476 772,494 750,512 L724,544 C726,566 712,580 696,588Z" fill={SKIN} stroke={SKIN_S} strokeWidth={5} />
    <path d="M690,474 L688,516 M718,472 L708,516" {...line} stroke={SKIN_S} strokeWidth={5} />
    <path d="M660,566 L718,590" {...line} stroke="#e9eef5" strokeWidth={18} />
    </g>
  </g>
  );
};

const Table = () => (
  <g>
    <rect x={110} y={965} width={1060} height={46} rx={12} fill="#8a6242" />
    <rect x={160} y={1010} width={30} height={90} fill="#6d4b31" />
    <rect x={1090} y={1010} width={30} height={90} fill="#6d4b31" />
    <path d="M706,908 q48,-4 40,30 q-6,20 -40,14" {...line} stroke="#6f8fae" strokeWidth={13} />
    <path d="M630,890 h86 l-6,66 q-37,16 -74,0Z" fill="#8fb0cc" />
    <ellipse cx={673} cy={890} rx={43} ry={11} fill="#5c4033" stroke="#b9d0e3" strokeWidth={6} />
  </g>
);

export const ComfortScene: React.FC<Partial<Motion>> = (props) => {
  const m = { ...REST, ...props };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} width="100%" height="100%">
      <Room />
      <Woman {...m} />
      <g transform={`translate(0,${m.manBreath})`}>
        <ManBody />
      </g>
      <ManHead {...m} />
      <WomanArm {...m} />
      <ManArm {...m} />
      <Table />
    </svg>
  );
};

/** 5秒の動き。秒の区切りは CharAI 版の台本と合わせる */
export const ComfortMotion: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ease = (from: number, to: number) =>
    interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const blink = [0.5, 2.3, 3.9].some((at) => t >= at && t < at + 0.14) ? 1 : 0;
  const breath = Math.sin((t / 3.2) * Math.PI * 2) * 3;
  const rub = ease(2.5, 2.8);
  const sigh = ease(3.4, 4.3);

  return (
    <ComfortScene
      reach={ease(1.5, 2.5)}
      stroke={Math.sin((t - 2.5) * Math.PI * 2 * 1.1) * rub}
      womanNod={Math.max(0, Math.sin((t - 3) * Math.PI * 2 * 0.9)) * 5 * ease(3, 3.2)}
      womanBlink={blink}
      hold={ease(0.8, 1.5)}
      manEyes={t >= 1.3 ? 1 : 0}
      manNod={-5 * ease(0.8, 1.5) + 5 - 4 * sigh}
      womanBreath={breath}
      manBreath={breath - 7 * ease(2.8, 3.3) * (1 - sigh) + 12 * sigh}
    />
  );
};
