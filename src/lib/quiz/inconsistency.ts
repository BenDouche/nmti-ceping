import { ANCHOR_GROUPS } from "@/data/questions";
import type { Answers } from "./types";

/**
 * 一致性指数 ∈ [0,1]：取各组锚题的平均归一化差值。
 * 完全一致 = 0；两个极值对撞 = 1。无有效锚题作答时返回 0。
 */
export function computeConsistency(answers: Answers): number {
  const diffs: number[] = [];

  for (const ids of Object.values(ANCHOR_GROUPS)) {
    const values = ids
      .map((id) => answers[id])
      .filter((v): v is number => typeof v === "number");
    if (values.length < 2) continue;

    const pairDiff = Math.abs(values[0] - values[1]) / 4;
    diffs.push(pairDiff);
  }

  if (diffs.length === 0) return 0;
  return diffs.reduce((a, b) => a + b, 0) / diffs.length;
}

/** 单一选项占比：用于识别「一路点同一个键」的敷衍作答 */
export function computeDominantRatio(answers: Answers): number {
  const values = Object.values(answers).filter(
    (v): v is number => typeof v === "number",
  );
  if (values.length === 0) return 0;
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const max = Math.max(...counts.values());
  return max / values.length;
}

export const CONSISTENCY_THRESHOLD = 0.75;
export const FAST_ANSWER_MS = 60_000;
export const DOMINANT_THRESHOLD = 0.7;

/** 低努力 / 高矛盾判定，命中则结果为兜底型 */
export function isFallbackAttempt(
  answers: Answers,
  durationMs: number,
): boolean {
  const consistency = computeConsistency(answers);
  if (consistency > CONSISTENCY_THRESHOLD) return true;

  const dominant = computeDominantRatio(answers);
  if (durationMs < FAST_ANSWER_MS && dominant > DOMINANT_THRESHOLD) return true;

  return false;
}