import type { DimensionScores, AxisScores, AxisSwing } from "./types";

export type TagHit = { id: string; label: string; bucket: string };

export type ManualSection = {
  id: string;
  title: string;
  kind: "text" | "list";
  paragraphs?: string[];
  items?: string[];
};

export type CompatEntry = {
  code: string;
  alias: string;
  score: number;
  band: string;
  note: string;
};

export type NmtiResult = {
  code: string;
  alias: string;
  nickname: string;
  snapshot: string;
  accent: string;
  role: string;
  /** 影子码：摇摆轴翻转后的第二人格 */
  shadowCode?: string;
  shadowAlias?: string;
  shadowNickname?: string;
  isFallback: boolean;
  isHidden: boolean;
  /** 隐藏型命中时，附带的常规形态码 */
  regularCode?: string;
  confidence: number;
  consistency: number;
  dimScores: DimensionScores;
  axisScores: AxisScores;
  axisSwing: AxisSwing;
  tags: TagHit[];
  manual: ManualSection[];
  compatibility: CompatEntry[];
  completedAt: number;
};