import { DIMENSION_IDS } from "@/data/dimensions";
import { LIKERT_QUESTIONS } from "@/data/questions";
import type { Answers, AxisScores, AxisSwing, DimensionScores } from "./types";

export const NEUTRAL_SCORE = 3;
export const MIN_SCORE = 1;
export const MAX_SCORE = 5;
export const AXIS_THRESHOLD = 3.5;
export const SWING_BAND = 0.25;

function clamp(v: number, min = MIN_SCORE, max = MAX_SCORE) {
  return Math.min(max, Math.max(min, v));
}

/** 维度分 = 加权均值（反向题取 6 - x），范围 1–5；无作答的维度取中性值 3 */
export function computeDimensionScores(answers: Answers): DimensionScores {
  const acc: Record<string, { sum: number; weight: number }> = {};
  for (const id of DIMENSION_IDS) acc[id] = { sum: 0, weight: 0 };

  for (const q of LIKERT_QUESTIONS) {
    const raw = answers[q.id];
    if (typeof raw !== "number") continue;
    const w = q.weight ?? 1;
    const value = q.reverse ? 6 - raw : raw;
    acc[q.dimension].sum += value * w;
    acc[q.dimension].weight += w;
  }

  const scores = {} as DimensionScores;
  for (const id of DIMENSION_IDS) {
    const { sum, weight } = acc[id];
    scores[id] = weight > 0 ? clamp(sum / weight) : NEUTRAL_SCORE;
  }
  return scores;
}

/**
 * 四轴得分（1–5 连续）：
 * drive   = .50*grind + .30*ambition + .20*persistence
 * emotion = .70*expression + .30*(6-stability)
 * collab  = .60*comm_direct + .40*conflict
 * exec    = .60*structure + .20*detail + .20*(6-decision)
 */
export function computeAxisScores(s: DimensionScores): AxisScores {
  return {
    drive: 0.5 * s.grind + 0.3 * s.ambition + 0.2 * s.persistence,
    emotion: 0.7 * s.expression + 0.3 * (6 - s.stability),
    collab: 0.6 * s.comm_direct + 0.4 * s.conflict,
    exec: 0.6 * s.structure + 0.2 * s.detail + 0.2 * (6 - s.decision),
  };
}

export function computeAxisSwing(axes: AxisScores): AxisSwing {
  return {
    drive: Math.abs(axes.drive - AXIS_THRESHOLD) < SWING_BAND,
    emotion: Math.abs(axes.emotion - AXIS_THRESHOLD) < SWING_BAND,
    collab: Math.abs(axes.collab - AXIS_THRESHOLD) < SWING_BAND,
    exec: Math.abs(axes.exec - AXIS_THRESHOLD) < SWING_BAND,
  };
}

export type AxisLetterPair = {
  high: string;
  low: string;
};

export const AXIS_LETTERS: Record<keyof AxisScores, AxisLetterPair> = {
  drive: { high: "G", low: "C" },
  emotion: { high: "H", low: "L" },
  collab: { high: "D", low: "S" },
  exec: { high: "P", low: "F" },
};

export const AXIS_ORDER: (keyof AxisScores)[] = [
  "drive",
  "emotion",
  "collab",
  "exec",
];

/** 由轴分构建四字母码；flip 中的轴取反（用于影子码） */
export function buildCode(
  axes: AxisScores,
  flip: Partial<Record<keyof AxisScores, boolean>> = {},
): string {
  return AXIS_ORDER.map((axis) => {
    const isHigh = axes[axis] >= AXIS_THRESHOLD;
    const flipped = flip[axis] ? !isHigh : isHigh;
    const pair = AXIS_LETTERS[axis];
    return flipped ? pair.high : pair.low;
  }).join("");
}