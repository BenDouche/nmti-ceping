import { TAGS, TAG_BUCKETS, type Tag } from "@/data/tags";
import type { DimensionScores, TagContext } from "./types";
import type { TagHit } from "./result";

export const TAG_QUOTA = 4;

/**
 * 标签选择：
 * 1. 稀有标签（rarity）命中即无条件插入；
 * 2. 身份 / 状态 / 抽象 三类各必出 1 个（该类无命中时用全局最高优先级补位）；
 * 3. 按 priority 补满到 max 个。
 */
export function selectTags(
  scores: DimensionScores,
  ctx: TagContext,
  max = TAG_QUOTA,
): TagHit[] {
  const hits = TAGS.filter((t) => t.test(scores, ctx));
  const byPriority = [...hits].sort((a, b) => b.priority - a.priority);
  const chosen: Tag[] = [];

  const push = (t: Tag) => {
    if (!chosen.some((c) => c.id === t.id)) chosen.push(t);
  };

  for (const t of byPriority.filter((x) => x.rare)) push(t);

  for (const bucket of TAG_BUCKETS) {
    if (chosen.length >= max) break;
    const inBucket = byPriority.find(
      (t) => t.bucket === bucket && !chosen.some((c) => c.id === t.id),
    );
    const fallback = inBucket ?? byPriority.find((t) => !chosen.some((c) => c.id === t.id));
    if (fallback) push(fallback);
  }

  for (const t of byPriority) {
    if (chosen.length >= max) break;
    push(t);
  }

  return chosen
    .slice(0, max)
    .map((t) => ({ id: t.id, label: t.label, bucket: t.bucket }));
}