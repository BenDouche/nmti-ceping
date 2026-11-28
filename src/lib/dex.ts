/**
 * 人格图鉴解锁：纯函数。
 * 解锁状态本身存放在 `nmti:result:v1` 的 unlocked 字段里（localStorage 仍只有 quiz/result/team 三键）。
 */

/** 合并一个新解锁的类型码：去重、保持既有顺序；已在列表中时原样返回（便于调用方跳过写入） */
export function mergeUnlocked(list: string[], code: string): string[] {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return list;
  if (list.includes(normalized)) return list;
  return [...list, normalized];
}

/**
 * 批量合并多个类型码（彩蛋钥匙一次性解锁用）：逐个复用 mergeUnlocked，去重保序。
 * 无任何新增时返回原引用（沿用 mergeUnlocked 的语义），便于调用方跳过写盘。
 */
export function mergeUnlockedMany(list: string[], codes: string[]): string[] {
  let next = list;
  for (const code of codes) {
    next = mergeUnlocked(next, code);
  }
  return next;
}

export type DexProgress = {
  /** 已解锁数量（只统计在册的类型码） */
  unlocked: number;
  /** 图鉴总数 */
  total: number;
  /** 0–1 的完成比例 */
  ratio: number;
};

/** 根据已解锁列表与全量类型码算出图鉴进度 */
export function dexProgress(
  unlockedList: string[],
  allCodes: string[],
): DexProgress {
  const unlockedSet = new Set(unlockedList.map((c) => c.toUpperCase()));
  const unlocked = allCodes.filter((c) => unlockedSet.has(c)).length;
  const total = allCodes.length;
  return { unlocked, total, ratio: total > 0 ? unlocked / total : 0 };
}