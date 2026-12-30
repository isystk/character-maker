/** 持ち物と漫符。どちらも原点が中心。mirrored は全体が左右反転しているとき */
import React from "react";
import { ItemName, MarkName } from "./persons";

const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** 持ち物の横幅の半分。手を添える位置に使う */
export const ITEM_HALF: Record<Exclude<ItemName, "none">, number> = { flip: 150, money: 116, document: 92 };

const BOARD = { width: 224, height: 160, size: 76 };

/** 全角を1、半角を0.6として、行の幅を数える */
const columns = (line: string) => [...line].reduce((sum, c) => sum + (c.charCodeAt(0) < 0x100 ? 0.6 : 1), 0);

const Lettering: React.FC<{ text: string; mirrored?: boolean }> = ({ text, mirrored }) => {
  const lines = text.split("\n");
  const size = Math.min(BOARD.size, BOARD.width / Math.max(1, ...lines.map(columns)), BOARD.height / (lines.length * 1.2));
  return (
    // 反転した絵の中では、もう一度反転して文字を読めるようにする
    <g data-part="upright" transform={mirrored ? "scale(-1,1)" : undefined} fontFamily="'Noto Sans JP','Noto Sans CJK JP','Hiragino Sans','Yu Gothic',sans-serif" fontWeight={700} fontSize={size} textAnchor="middle" fill="#2a2730" stroke="#2a2730" strokeWidth={size * 0.035}>
      {lines.map((line, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.2 + size * 0.36}>{line}</text>
      ))}
    </g>
  );
};

/** 札束1つ。(x, y) は中心 */
const Bills: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-112} y={-26} width={224} height={52} rx={6} fill="#cfe3c4" stroke="#5f8259" strokeWidth={6} />
    <ellipse rx={30} ry={17} fill="none" stroke="#5f8259" strokeWidth={5} />
    <rect x={46} y={-26} width={30} height={52} fill="#e8c36a" />
  </g>
);

export const Item: React.FC<{ item: ItemName; text?: string; mirrored?: boolean }> = ({ item, text = "", mirrored }) => {
  if (item === "flip") {
    return (
      <g data-part="item">
        <rect x={-150} y={-95} width={300} height={190} rx={10} fill="#fff" stroke="#3d3a45" strokeWidth={10} />
        <Lettering text={text} mirrored={mirrored} />
      </g>
    );
  }
  if (item === "money") {
    return (
      <g data-part="item">
        <Bills x={-4} y={46} />
        <Bills x={4} y={0} />
        <Bills x={-2} y={-46} />
      </g>
    );
  }
  if (item === "document") {
    return (
      <g data-part="item">
        <path d="M-92,-118 H56 L92,-82 V118 H-92Z" fill="#fff" stroke="#6b7280" strokeWidth={7} {...round} />
        <path d="M56,-118 V-82 H92Z" fill="#dfe3e8" stroke="#6b7280" strokeWidth={7} {...round} />
        <path d="M-62,-72 H22" stroke="#3d3a45" strokeWidth={14} {...round} />
        <path d="M-62,-28 H62 M-62,6 H62 M-62,40 H62 M-62,74 H10" stroke="#aab2bd" strokeWidth={10} {...round} />
        <circle cx={48} cy={80} r={20} fill="none" stroke="#c25b62" strokeWidth={6} />
      </g>
    );
  }
  return null;
};

export const Mark: React.FC<{ mark: MarkName; mirrored?: boolean }> = ({ mark, mirrored }) => {
  if (mark === "none") return null;
  // 白い縁を先に描いて、髪や背景に沈まないようにする
  const stroked = (d: string, color: string, width: number) => (
    <g fill="none" {...round}>
      <path d={d} stroke="#fff" strokeWidth={width + 14} />
      <path d={d} stroke={color} strokeWidth={width} />
    </g>
  );
  return (
    <g data-part="mark" transform={mirrored ? "scale(-1,1)" : undefined}>
      {mark === "exclaim" && stroked("M0,-60 L0,14 M0,56 L0,57", "#e5484d", 28)}
      {mark === "question" && stroked("M-30,-32 C-30,-72 34,-72 34,-32 C34,-6 0,-6 0,22 M0,58 L0,59", "#3b6fd1", 24)}
      {mark === "sweat" && <path d="M0,-52 C18,-18 38,4 38,26 C38,48 21,62 0,62 C-21,62 -38,48 -38,26 C-38,4 -18,-18 0,-52Z" fill="#8fd0ff" stroke="#3b8fc4" strokeWidth={7} {...round} />}
      {mark === "anger" && stroked("M-48,-14 Q-12,-12 -14,-48 M14,-48 Q12,-12 48,-14 M48,14 Q12,12 14,48 M-14,48 Q-12,12 -48,14", "#e5484d", 14)}
    </g>
  );
};
