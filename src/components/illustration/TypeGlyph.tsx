import { AXIS_SYMBOLS, ROLE_SYMBOLS, type GlyphSymbol } from "@/data/glyphs";
import type { RoleId } from "@/data/roles";

const GLYPH_RATIO = 0.6;

/**
 * 尺寸档位。tile 为桌面基准像素（海报导出依赖精确像素，见 TemplateManual 用 md）；
 * tileClass/glyphClass 用响应式类表达宽度：lg 在窄屏收窄，避免 4 字母 + 角色块把页面撑宽。
 */
const SIZE = {
  sm: {
    tile: 38,
    tileClass: "w-[38px] h-[38px]",
    glyphClass: "w-[23px] h-[23px]",
    glyphFont: "text-[23px]",
  },
  md: {
    tile: 52,
    tileClass: "w-[52px] h-[52px]",
    glyphClass: "w-[31px] h-[31px]",
    glyphFont: "text-[31px]",
  },
  lg: {
    tile: 68,
    tileClass: "w-11 h-11 sm:w-[68px] sm:h-[68px]",
    glyphClass: "w-[26px] h-[26px] sm:w-[41px] sm:h-[41px]",
    glyphFont: "text-[26px] sm:text-[41px]",
  },
} as const;

const INK = "#0B0B0B";

/** 单个符号渲染器：填充型用实心色块，线性符号用圆头描边 */
export function GlyphIcon({
  symbol,
  size,
  color,
  strokeWidth = 1.9,
  className,
}: {
  symbol: GlyphSymbol;
  size: number;
  color: string;
  strokeWidth?: number;
  /** 响应式尺寸类，覆盖 width/height 属性（海报导出为固定尺寸，不受影响） */
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ display: "block" }}
    >
      {symbol.paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={symbol.fill ? color : "none"}
          stroke={symbol.fill ? "none" : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

type Props = {
  code: string;
  accent?: string;
  role?: RoleId;
  size?: keyof typeof SIZE;
  /** 是否附加一个团队角色符号（默认开启） */
  showRole?: boolean;
};

/**
 * 类型符号徽章：工牌造型 + 四轴符号（按轴方向着 accent 色）+ 角色符号。
 * 纯内联 SVG，无外部请求，可安全进入海报导出子树。
 */
export function TypeGlyph({
  code,
  accent = INK,
  role,
  size = "md",
  showRole = true,
}: Props) {
  const { tile, tileClass, glyphClass, glyphFont } = SIZE[size];
  const glyphSize = Math.round(tile * GLYPH_RATIO);
  const letters = code.toUpperCase().split("");
  const roleSymbol = role ? ROLE_SYMBOLS[role] : undefined;

  return (
    <div className="inline-flex items-stretch border-2 border-ink shadow-brutal">
      <div className="w-3" style={{ backgroundColor: accent }} />
      {letters.map((letter, index) => {
        const symbol = AXIS_SYMBOLS[letter];
        const isHigh = symbol?.pole === "high";
        const bg = symbol ? (isHigh ? accent : "#FFFFFF") : "#FFFFFF";
        const fg = symbol && isHigh ? "#FFFFFF" : INK;
        return (
          <div
            key={`${letter}-${index}`}
            className={`flex flex-col items-center justify-center gap-1 border-l-2 border-ink ${tileClass}`}
            style={{ backgroundColor: bg }}
          >
            {symbol ? (
              <GlyphIcon symbol={symbol} size={glyphSize} color={fg} className={glyphClass} />
            ) : (
              <span
                className={`font-display font-black leading-none ${glyphFont}`}
                style={{ color: fg }}
              >
                ?
              </span>
            )}
            <span
              className="font-mono font-black leading-none"
              style={{ fontSize: 11, color: fg, opacity: 0.75 }}
            >
              {letter}
            </span>
          </div>
        );
      })}
      {showRole && roleSymbol ? (
        <div
          className={`flex flex-col items-center justify-center gap-1 border-l-2 border-ink bg-paper ${tileClass}`}
        >
          <GlyphIcon symbol={roleSymbol} size={glyphSize} color={INK} className={glyphClass} />
          <span className="font-black leading-none" style={{ fontSize: 10, color: "#6B4B2A" }}>
            角色
          </span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * 图鉴移动端格子里的微型符号：只保留 4 个轴符号小方块，不含字母、不含角色块。
 * 整体宽约 54px，可塞进 320px 视口下 4 列网格的格子（约 66px）。
 * 仅适用于四轴常规码（见 data/glyphs 的 isRegularCode）；特殊型码没有轴符号，请直接展示代号。
 */
export function TypeGlyphMini({ code, accent = INK }: { code: string; accent?: string }) {
  const letters = code.toUpperCase().split("");
  return (
    <div className="inline-flex items-stretch border-2 border-ink">
      {letters.map((letter, index) => {
        const symbol = AXIS_SYMBOLS[letter];
        const isHigh = symbol?.pole === "high";
        const bg = symbol ? (isHigh ? accent : "#FFFFFF") : "#FFFFFF";
        const fg = symbol && isHigh ? "#FFFFFF" : INK;
        return (
          <div
            key={`${letter}-${index}`}
            className="flex h-[11px] w-[11px] items-center justify-center border-l-2 border-ink first:border-l-0"
            style={{ backgroundColor: bg }}
          >
            {symbol ? <GlyphIcon symbol={symbol} size={7} color={fg} strokeWidth={2.4} /> : null}
          </div>
        );
      })}
    </div>
  );
}