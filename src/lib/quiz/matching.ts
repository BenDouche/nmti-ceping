import { Q31_ID } from "@/data/questions";
import { SPECIAL_CODES, TYPE_MAP } from "@/data/types";
import {
  AXIS_ORDER,
  buildCode,
  computeAxisScores,
  computeAxisSwing,
  computeDimensionScores,
} from "./scoring";
import { computeConsistency, isFallbackAttempt } from "./inconsistency";
import { selectTags } from "./tag-engine";
import { buildManual } from "./manual-generator";
import { rankCompatibility } from "./compatibility";
import type { Answers } from "./types";
import type { NmtiResult } from "./result";

export type EvaluateInput = {
  answers: Answers;
  /** 从开始作答到提交的毫秒数，用于识别敷衍作答 */
  durationMs: number;
  /** 本地作答时刻（0–23），用于「早八」标签 */
  hour: number;
  now?: number;
};

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export function evaluateAnswers(input: EvaluateInput): NmtiResult {
  const { answers, durationMs, hour } = input;
  const now = input.now ?? Date.now();

  const dimScores = computeDimensionScores(answers);
  const axisScores = computeAxisScores(dimScores);
  const axisSwing = computeAxisSwing(axisScores);
  const consistency = computeConsistency(answers);
  const confidence = clamp(1 - consistency, 0, 1);

  const regularCode = buildCode(axisScores);
  const isFallback = isFallbackAttempt(answers, durationMs);
  const isHidden = !isFallback && answers[Q31_ID] === "C" && dimScores.grind >= 4.5;

  const code = isFallback
    ? SPECIAL_CODES.fallback
    : isHidden
      ? SPECIAL_CODES.hidden
      : regularCode;

  const type = TYPE_MAP[code] ?? TYPE_MAP[regularCode];

  // 影子码：两个及以上摇摆轴翻转
  let shadowCode: string | undefined;
  if (!isFallback && !isHidden) {
    const swingAxes = AXIS_ORDER.filter((a) => axisSwing[a]);
    if (swingAxes.length >= 2) {
      const flip = Object.fromEntries(swingAxes.map((a) => [a, true]));
      shadowCode = buildCode(axisScores, flip);
    }
  }
  const shadowType = shadowCode ? TYPE_MAP[shadowCode] : undefined;

  const tags = isFallback ? [] : selectTags(dimScores, { hour, answers });
  const compatibility = isFallback ? [] : rankCompatibility(code, 3);
  const manual = isFallback ? [] : buildManual(type, dimScores, compatibility);

  return {
    code,
    alias: type.alias,
    nickname: type.nickname,
    snapshot: type.snapshot,
    accent: type.accent,
    role: type.role,
    shadowCode,
    shadowAlias: shadowType?.alias,
    shadowNickname: shadowType?.nickname,
    isFallback,
    isHidden,
    regularCode: isHidden ? regularCode : undefined,
    confidence,
    consistency,
    dimScores,
    axisScores,
    axisSwing,
    tags,
    manual,
    compatibility,
    completedAt: now,
  };
}