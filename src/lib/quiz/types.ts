import type { DimensionId } from "@/data/dimensions";

/** 15 个维度的得分，取值 1–5 */
export type DimensionScores = Record<DimensionId, number>;

/** 原始作答：Likert 题为 1–5，Choice 题为选项 key */
export type Answers = Record<string, number | string>;

export type TagContext = {
  /** 本地作答时刻（0–23），用于「早八」等时区标签 */
  hour: number;
  answers: Answers;
};

export type ResultCode = string;

export type AxisKey = "drive" | "emotion" | "collab" | "exec";

export type AxisScores = Record<AxisKey, number>;

export type AxisSwing = Record<AxisKey, boolean>;