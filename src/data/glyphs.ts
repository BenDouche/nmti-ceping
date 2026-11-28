import type { RoleId } from "./roles";

export type AxisPole = "high" | "low";

export type GlyphSymbol = {
  /** 以 24×24 viewBox 绘制的 SVG path 集合 */
  paths: string[];
  /** true 使用填充绘制，否则使用描边 */
  fill?: boolean;
};

export type AxisSymbol = GlyphSymbol & {
  axis: string;
  pole: AxisPole;
};

/**
 * 8 个轴符号：4 轴 × 高位/低位。
 * 全部为自有 SVG path，程序化组合出 18 型，无外部素材、无版权风险。
 */
export const AXIS_SYMBOLS: Record<string, AxisSymbol> = {
  // 动力轴
  G: { axis: "drive", pole: "high", fill: true, paths: ["M13 2 L4 14 H11 L9 22 L20 9 H13 Z"] },
  C: { axis: "drive", pole: "low", fill: true, paths: ["M20.5 15 A8.5 8.5 0 1 1 9 3.5 A6.8 6.8 0 0 0 20.5 15 Z"] },
  // 情绪轴
  H: {
    axis: "emotion",
    pole: "high",
    fill: true,
    paths: [
      "M12 2 C12 2 6 8.5 6 13 A6 6 0 0 0 18 13 C18 10.5 15.5 8 15.5 8 C15.5 10.5 13.5 11.5 13.5 11.5 C13.5 8.5 12 2 12 2 Z",
    ],
  },
  L: { axis: "emotion", pole: "low", fill: true, paths: ["M12 2.5 C12 2.5 5.5 11 5.5 15 A6.5 6.5 0 0 0 18.5 15 C18.5 11 12 2.5 12 2.5 Z"] },
  // 协作轴
  D: { axis: "collab", pole: "high", paths: ["M4 12 H19", "M13 6 L19 12 L13 18"] },
  S: { axis: "collab", pole: "low", paths: ["M3 14 C6 8 9 8 12 14 C15 20 18 20 21 14"] },
  // 执行轴
  P: {
    axis: "exec",
    pole: "high",
    paths: ["M4 4 H11 V11 H4 Z", "M13 4 H20 V11 H13 Z", "M4 13 H11 V20 H4 Z", "M13 13 H20 V20 H13 Z"],
  },
  F: { axis: "exec", pole: "low", paths: ["M4 16 C7 7 10 21 13 12 C16 3 18 19 21 9"] },
};

/** 6 个团队角色符号，与 data/roles.ts 的 RoleId 一一对应 */
export const ROLE_SYMBOLS: Record<RoleId, GlyphSymbol> = {
  pusher: { paths: ["M6 6 L12 12 L6 18", "M12 6 L18 12 L12 18"] },
  glue: {
    paths: [
      "M9 7 A5 5 0 1 0 9 17 A5 5 0 1 0 9 7 Z",
      "M15 7 A5 5 0 1 0 15 17 A5 5 0 1 0 15 7 Z",
    ],
  },
  mascot: {
    fill: true,
    paths: ["M12 2.5 L14.8 9.4 L22 10 L16.5 14.6 L18.3 21.5 L12 17.7 L5.7 21.5 L7.5 14.6 L2 10 L9.2 9.4 Z"],
  },
  watcher: {
    paths: ["M12 3 L19.5 6 V12 C19.5 17 16 20.3 12 21.8 C8 20.3 4.5 17 4.5 12 V6 Z"],
  },
  cleaner: {
    fill: true,
    paths: ["M12 2 L13.6 10.4 L22 12 L13.6 13.6 L12 22 L10.4 13.6 L2 12 L10.4 10.4 Z"],
  },
  strategist: {
    paths: [
      "M12 4 A8 8 0 1 0 12 20 A8 8 0 1 0 12 4 Z",
      "M12 9 A3 3 0 1 0 12 15 A3 3 0 1 0 12 9 Z",
      "M12 2 V5",
      "M12 19 V22",
      "M2 12 H5",
      "M19 12 H22",
    ],
  },
};

/** 常规型码：四个字母均来自 8 个轴字母集合 */
export function isRegularCode(code: string): boolean {
  return /^[GCHLDSPF]{4}$/.test(code.toUpperCase());
}