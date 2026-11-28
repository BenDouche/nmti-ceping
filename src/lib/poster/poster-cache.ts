"use client";

import type { ManualDraft } from "@/lib/quiz/manual-edit";
import type { PosterTemplateId } from "./poster-config";

/**
 * 海报预渲染缓存：只活在当前页面会话里（模块级内存），刷新即失效。
 * 不写入 localStorage，也不写入 sessionStorage——持久存储仍只有 quiz / result / team 三类。
 * 结果页在空闲时段预先渲染好图片，用户进分享页时直接取用，不必当场等待出图。
 */
type CacheEntry = {
  /** 生成这张图时的说明书草稿指纹；指纹一变即视为失效，需重新渲染 */
  fingerprint: string;
  file: File;
};

const buckets = new Map<string, Partial<Record<PosterTemplateId, CacheEntry>>>();

/**
 * 草稿指纹：说明书草稿每次保存都会刷新 editedAt，可直接当版本号用。
 * 没有草稿（或草稿不属于当前结果）时统一记为 default。
 */
export function posterDraftFingerprint(
  code: string,
  draft?: ManualDraft | null,
): string {
  return draft && draft.code === code ? String(draft.editedAt) : "default";
}

/** 读缓存：命中条件为「同一结果 + 同一模板 + 同一草稿指纹」三者全等 */
export function readPosterCache(
  code: string,
  templateId: PosterTemplateId,
  fingerprint: string,
): File | null {
  const entry = buckets.get(code)?.[templateId];
  return entry && entry.fingerprint === fingerprint ? entry.file : null;
}

/** 写缓存：同一模板只保留最新指纹的一张，旧的自动被覆盖，避免内存随编辑次数增长 */
export function writePosterCache(
  code: string,
  templateId: PosterTemplateId,
  fingerprint: string,
  file: File,
): void {
  const bucket = buckets.get(code) ?? {};
  bucket[templateId] = { fingerprint, file };
  buckets.set(code, bucket);
}
