/** 协作指数基准分，最终裁剪到 0–100 */
export const COMPAT_BASE = 50;

/** 轴级互补规则：字母对 → 加/减分 */
export const COLLAB_RULES: Record<string, Record<string, number>> = {
  // 协作轴：直球 × 软化
  collab: { DS: 25, DD: -10, SS: -5 },
  // 执行轴：计划 × 临场（最强互补）
  exec: { PF: 30, PP: 10, FF: -25 },
  // 情绪轴：浓 × 淡
  emotion: { HL: 20, HH: -10, LL: -15 },
  // 动力轴：卷 × 躺
  drive: { GC: -25, GG: 10, CC: 15 },
};

/** 手工覆盖对（双向各一条），键为 "CODE|CODE" */
export const COMPAT_OVERRIDES: Record<string, number> = {
  "LOUD|BOSS": 0,
  "BOSS|LOUD": 0,
  "BEAST|RUSH": 95,
  "RUSH|BEAST": 95,
  "BEAST|MUM": 92,
  "MUM|BEAST": 92,
  "CALM|LOUD": 85,
  "LOUD|CALM": 85,
};

/** 协作指数分档说明 */
export const COMPAT_BANDS = [
  { min: 80, label: "天作之合", note: "你们的差异刚好互补，配合起来几乎不用磨合。" },
  { min: 60, label: "相处愉快", note: "分工清楚的话，你们能形成很稳的搭档。" },
  { min: 40, label: "需要默契", note: "节奏不太一样，靠沟通和明确分工可以共存。" },
  { min: 20, label: "摩擦预警", note: "你们的默认做事方式容易撞车，需要有人做缓冲。" },
  { min: 0, label: "天生宿敌", note: "除非分工非常明确，否则建议不要放在同一条线上。" },
] as const;

export function compatBand(score: number) {
  return COMPAT_BANDS.find((b) => score >= b.min) ?? COMPAT_BANDS[COMPAT_BANDS.length - 1];
}