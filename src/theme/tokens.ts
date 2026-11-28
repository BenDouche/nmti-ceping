export const PALETTE = {
  ink: "#0B0B0B",
  paper: "#F4F1E8",
  warn: "#F5E60A",
  alert: "#FF5C00",
  hot: "#E4002B",
  cattle: "#6B4B2A",
} as const;

/** 用于热力图 / 分布图的分位配色（低 → 高） */
export const SCALE_COLORS = [
  "#F4F1E8",
  "#F5E60A",
  "#FFB000",
  "#FF5C00",
  "#E4002B",
] as const;

export function scaleColor(ratio: number): string {
  const clamped = Math.min(1, Math.max(0, ratio));
  const idx = Math.min(
    SCALE_COLORS.length - 1,
    Math.floor(clamped * SCALE_COLORS.length),
  );
  return SCALE_COLORS[idx];
}