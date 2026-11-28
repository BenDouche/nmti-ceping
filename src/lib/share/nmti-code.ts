import { DIMENSION_IDS, type DimensionId } from "@/data/dimensions";
import { TAG_MAP } from "@/data/tags";
import { SPECIAL_CODES, TYPE_MAP } from "@/data/types";
import type { RoleId } from "@/data/roles";
import type { NmtiResult, TagHit } from "@/lib/quiz/result";
import { computeAxisScores, computeAxisSwing } from "@/lib/quiz/scoring";
import type { DimensionScores } from "@/lib/quiz/types";
import { decodePayload, encodePayload, PAYLOAD_VERSION, type ResultPayload } from "./codec";

const MIN_SCORE = 1;
const MAX_SCORE = 5;
const QUANT_MAX = 15;

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/** 1–5 连续分 → 0–15 整数量化 */
export function quantizeScore(score: number): number {
  const ratio = (clamp(score, MIN_SCORE, MAX_SCORE) - MIN_SCORE) / (MAX_SCORE - MIN_SCORE);
  return Math.round(ratio * QUANT_MAX);
}

/** 0–15 整数 → 1–5 连续分（保留两位小数） */
export function dequantizeScore(q: number): number {
  const ratio = clamp(q, 0, QUANT_MAX) / QUANT_MAX;
  return Math.round((MIN_SCORE + ratio * (MAX_SCORE - MIN_SCORE)) * 100) / 100;
}

/** 结果 → payload */
export function resultToPayload(result: NmtiResult): ResultPayload {
  return {
    v: PAYLOAD_VERSION,
    c: result.code,
    s: DIMENSION_IDS.map((id) => quantizeScore(result.dimScores[id])),
    g: result.tags.slice(0, 6).map((t) => t.id),
    n: result.nickname.slice(0, 8) || undefined,
    t: Math.floor(result.completedAt / 60000),
  };
}

/** 结果 → 可分享的 NMTI 码 */
export function resultToCode(result: NmtiResult): string {
  return encodePayload(resultToPayload(result));
}

/** 团队成员：由 payload 还原出的最小可用身份 */
export type NmtiMember = {
  fingerprint: string;
  code: string;
  alias: string;
  nickname: string;
  role: RoleId;
  accent: string;
  isSpecial: boolean;
  dimScores: DimensionScores;
  tagIds: string[];
  tagLabels: string[];
  /** 该成员的 NMTI 码（解码后重新规范化的编码，可直接用于组队链接） */
  shareCode: string;
  /** 完成时间（毫秒），由分钟粒度还原 */
  completedAt: number;
};

function payloadFingerprint(payload: ResultPayload): string {
  return `${payload.c}|${payload.n ?? ""}|${payload.t}`;
}

/** payload → 成员；码不认识时返回 null（调用方按行报错，不影响其他人） */
export function payloadToMember(payload: ResultPayload): NmtiMember | null {
  const type = TYPE_MAP[payload.c];
  if (!type) return null;

  const dimScores = {} as DimensionScores;
  DIMENSION_IDS.forEach((id: DimensionId, i: number) => {
    dimScores[id] = dequantizeScore(payload.s[i]);
  });

  const tagIds = payload.g.filter((id) => TAG_MAP[id]);
  return {
    fingerprint: payloadFingerprint(payload),
    code: type.code,
    alias: type.alias,
    nickname: type.nickname,
    role: type.role,
    accent: type.accent,
    isSpecial: Boolean(type.isSpecial),
    dimScores,
    tagIds,
    tagLabels: tagIds.map((id) => TAG_MAP[id].label),
    shareCode: encodePayload(payload),
    completedAt: payload.t * 60000,
  };
}

/** 结果 → 成员（供「把我自己加进团队」） */
export function resultToMember(result: NmtiResult): NmtiMember | null {
  return payloadToMember(resultToPayload(result));
}

/** NMTI 码 → 成员（含友好错误信息） */
export type MemberDecodeResult =
  | { ok: true; member: NmtiMember }
  | { ok: false; error: string };

export function codeToMember(code: string): MemberDecodeResult {
  const decoded = decodePayload(code);
  if (!decoded.ok) return { ok: false, error: decoded.error };
  const member = payloadToMember(decoded.payload);
  if (!member) return { ok: false, error: "这个类型码不在图鉴里" };
  return { ok: true, member };
}

/**
 * 由成员还原出可渲染的 NmtiResult（供 /r 回放复用结果页组件）。
 * 分享码里不含说明书正文与搭档列表，这两项按空处理。
 */
export function memberToResult(member: NmtiMember): NmtiResult {
  const type = TYPE_MAP[member.code];
  const axisScores = computeAxisScores(member.dimScores);
  const tags: TagHit[] = member.tagIds.map((id) => ({
    id,
    label: TAG_MAP[id].label,
    bucket: TAG_MAP[id].bucket,
  }));
  return {
    code: member.code,
    alias: member.alias,
    nickname: member.nickname,
    snapshot: type?.snapshot ?? "",
    accent: member.accent,
    role: member.role,
    isFallback: member.code === SPECIAL_CODES.fallback,
    isHidden: member.code === SPECIAL_CODES.hidden,
    confidence: 0,
    consistency: 0,
    dimScores: member.dimScores,
    axisScores,
    axisSwing: computeAxisSwing(axisScores),
    tags,
    manual: [],
    compatibility: [],
    completedAt: member.completedAt,
  };
}