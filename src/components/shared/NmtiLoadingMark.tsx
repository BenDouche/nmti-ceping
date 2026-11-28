import type { ReactNode } from "react";

/**
 * NMTI logo 逐个脉冲 loading 动画（加载态通用组件）。
 *
 * 造型复用品牌图章：四格分别绘制 N/M/T/I，按「左上 → 右上 → 左下 → 右下」
 * 的时序依次放大再回落，1.4s 一个循环（见 globals.css 的 nmti-load-pulse）。
 * 几何形状内联绘制、不依赖字体，保证跨设备渲染一致；本组件仅用于屏幕上的
 * 加载过渡，不进入海报导出子树。
 *
 * 说明：几何形状与 NmtiLogo 的静态图章同源，这里为保证四格可独立做时序动画
 * 而单独包了一层 <g>，故未直接复用 NmtiLogo（避免为动画去改动已上线的日志组件）。
 */

const INK = "#0B0B0B";
const PAPER = "#F4F1E8";
const WARN = "#F5E60A";

type LetterName = "N" | "M" | "T" | "I";

/** 单个字母：统一在 12×12 局部坐标内绘制，与 NmtiLogo 字形一致 */
const LETTER_FORMS: Record<LetterName, ReactNode> = {
  N: (
    <>
      <rect x="0" y="0" width="4" height="12" />
      <rect x="8" y="0" width="4" height="12" />
      <line x1="2.6" y1="1" x2="9.4" y2="11" stroke="currentColor" strokeWidth="4" />
    </>
  ),
  M: (
    <>
      <rect x="0" y="0" width="4" height="12" />
      <rect x="8" y="0" width="4" height="12" />
      <path
        d="M1.4 1 L6 7.4 L10.6 1"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </>
  ),
  T: (
    <>
      <rect x="0" y="0" width="12" height="4" />
      <rect x="4" y="4" width="4" height="8" />
    </>
  ),
  I: <rect x="4" y="0" width="4" height="12" />,
};

/** 四格位置与配色；数组顺序即脉冲时序（左上 → 右上 → 左下 → 右下） */
const TILES: readonly {
  letter: LetterName;
  x: number;
  y: number;
  background: string;
  color: string;
}[] = [
  { letter: "N", x: 2, y: 2, background: INK, color: PAPER },
  { letter: "M", x: 34, y: 2, background: INK, color: PAPER },
  { letter: "T", x: 2, y: 34, background: WARN, color: INK },
  { letter: "I", x: 34, y: 34, background: INK, color: PAPER },
];

/** 相邻两格的启动间隔：1.4s 周期 ÷ 4 格 = 350ms，四格峰值依次错开 */
const PULSE_STEP_MS = 350;

export function NmtiLoadingMark({
  size = 64,
  className = "",
}: {
  /** 渲染边长（像素） */
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="正在加载"
    >
      {TILES.map((tile, index) => (
        <g
          key={tile.letter}
          className="nmti-load-tile"
          style={{ animationDelay: `${index * PULSE_STEP_MS}ms` }}
        >
          <rect x={tile.x} y={tile.y} width={28} height={28} fill={tile.background} />
          <g
            transform={`translate(${tile.x + 8} ${tile.y + 8})`}
            fill={tile.color}
            color={tile.color}
          >
            {LETTER_FORMS[tile.letter]}
          </g>
        </g>
      ))}
    </svg>
  );
}
