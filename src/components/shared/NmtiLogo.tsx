import type { ReactNode } from "react";

/**
 * NMTI 品牌标识（字母几何方案）
 * - NmtiMark：四格图章，用 N/M/T/I 四格分色承载品牌首字母，小尺寸下靠图案辨识
 * - NmtiWordmark：横排字标，供页头/页脚/OG 等需要读出全称的场合
 *
 * 所有字母用矩形与线段绘制，不依赖任何字体，保证跨设备/跨浏览器渲染一致。
 */

const INK = "#0B0B0B";
const PAPER = "#F4F1E8";
const WARN = "#F5E60A";
const HOT = "#E4002B";

type LetterName = "N" | "M" | "T" | "I";

/** 单个字母：统一在 12×12 局部坐标内绘制，便于用 translate/scale 复用 */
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

type LetterProps = {
  name: LetterName;
  x: number;
  y: number;
  scale?: number;
  color: string;
};

function Letter({ name, x, y, scale = 1, color }: LetterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color} color={color}>
      {LETTER_FORMS[name]}
    </g>
  );
}

type TileProps = {
  x: number;
  y: number;
  background: string;
  letter: LetterName;
  letterColor: string;
};

/** 单个 28×28 方块：字母盒 12×12 居中，故偏移 8 */
function Tile({ x, y, background, letter, letterColor }: TileProps) {
  return (
    <>
      <rect x={x} y={y} width={28} height={28} fill={background} />
      <Letter name={letter} x={x + 8} y={y + 8} color={letterColor} />
    </>
  );
}

type NmtiMarkProps = {
  className?: string;
  /** 深色底反白版：方块改用纸色，字母改回墨色 */
  inverse?: boolean;
};

export function NmtiMark({ className, inverse = false }: NmtiMarkProps) {
  const tileFill = inverse ? PAPER : INK;
  const letterOnTile = inverse ? INK : PAPER;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <Tile x={2} y={2} background={tileFill} letter="N" letterColor={letterOnTile} />
      <Tile x={34} y={2} background={tileFill} letter="M" letterColor={letterOnTile} />
      <Tile x={2} y={34} background={WARN} letter="T" letterColor={INK} />
      <Tile x={34} y={34} background={tileFill} letter="I" letterColor={letterOnTile} />
    </svg>
  );
}

type NmtiWordmarkProps = {
  className?: string;
};

/** 横排字标：纸底 + 墨框 + NMTI + 品牌黄条与红点 */
export function NmtiWordmark({ className }: NmtiWordmarkProps) {
  return (
    <svg
      viewBox="0 0 176 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="174" height="46" fill={PAPER} />
      <rect x="1" y="1" width="174" height="46" fill="none" stroke={INK} strokeWidth="2" />
      <Letter name="N" x={14} y={15} scale={1.5} color={INK} />
      <Letter name="M" x={35} y={15} scale={1.5} color={INK} />
      <Letter name="T" x={56} y={15} scale={1.5} color={INK} />
      <Letter name="I" x={77} y={15} scale={1.5} color={INK} />
      <rect x="104" y="21" width="40" height="6" fill={WARN} />
      <circle cx="160" cy="24" r="6" fill={HOT} />
    </svg>
  );
}