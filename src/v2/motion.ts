/** 立っている間の動き。t は秒。画面の確認と動画で同じ値を使う */
export const motionAt = (t: number) => ({
  blink: (t + 1.9) % 2.7 < 0.14,
  // 4秒のうち 2.6 秒話して、残りは黙る
  talk: t % 4 < 2.6 ? Math.abs(Math.sin(t * 13)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 3.1))) : 0,
  breath: Math.sin((t / 3.2) * Math.PI * 2) * 3,
});
