/** 選択画面の共通の部品と、ファイルの保存 */
import React from "react";

const PNG_HEIGHT = 2048;

export const download = (blob: Blob, name: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/** 画面の SVG を、背景が透明の PNG にする */
export const toPng = async (svg: SVGSVGElement): Promise<Blob> => {
  const { width: w, height: h } = svg.viewBox.baseVal;
  const width = Math.round((PNG_HEIGHT * w) / h);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(PNG_HEIGHT));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = PNG_HEIGHT;
    canvas.getContext("2d")!.drawImage(img, 0, 0, width, PNG_HEIGHT);
    return await new Promise((ok, ng) => canvas.toBlob((b) => (b ? ok(b) : ng(new Error("PNG を作れません"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
};

/** enabled を渡すと、それ以外は押せない */
export const Choices: React.FC<{ title: string; values: Record<string, { label: string; color?: string }>; value: string; enabled?: string[]; onPick: (v: string) => void }> = ({ title, values, value, enabled, onPick }) => (
  <fieldset>
    <legend>{title}</legend>
    {Object.entries(values).map(([key, v]) => (
      <button key={key} type="button" aria-pressed={key === value} disabled={enabled && !enabled.includes(key)} onClick={() => onPick(key)}>
        {v.color && <i style={{ background: v.color }} />}
        {v.label}
      </button>
    ))}
  </fieldset>
);
