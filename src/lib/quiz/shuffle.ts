import {
  ANCHOR_GROUPS,
  CHOICE_QUESTIONS,
  LIKERT_QUESTIONS,
  QUESTION_MAP,
  type Question,
} from "@/data/questions";
import { fisherYates, mulberry32 } from "@/lib/seed-rng";
import type { Answers } from "./types";

export const ANCHOR_MIN_DISTANCE = 8;

function anchorPairsSatisfied(order: string[]): boolean {
  for (const ids of Object.values(ANCHOR_GROUPS)) {
    if (ids.length < 2) continue;
    const positions = ids.map((id) => order.indexOf(id));
    for (let i = 0; i < positions.length; i += 1) {
      for (let j = i + 1; j < positions.length; j += 1) {
        if (Math.abs(positions[i] - positions[j]) < ANCHOR_MIN_DISTANCE) {
          return false;
        }
      }
    }
  }
  return true;
}

/** 兜底：把每组锚题的第二题挪到与第一题间隔 ≥8 的位置 */
function forcePlaceAnchors(order: string[]): string[] {
  const arr = [...order];
  for (const ids of Object.values(ANCHOR_GROUPS)) {
    for (let k = 1; k < ids.length; k += 1) {
      const firstIndex = arr.indexOf(ids[0]);
      const target = Math.min(arr.length - 1, firstIndex + ANCHOR_MIN_DISTANCE);
      const currentIndex = arr.indexOf(ids[k]);
      if (Math.abs(currentIndex - firstIndex) >= ANCHOR_MIN_DISTANCE) continue;
      [arr[target], arr[currentIndex]] = [arr[currentIndex], arr[target]];
    }
  }
  return arr;
}

/**
 * 生成题序：30 道计分题按 seed 洗牌（锚题强制间隔 ≥8），
 * 彩蛋题按 orderPin 固定在最后。
 */
export function buildQuestionOrder(seed: number): string[] {
  const likertIds = LIKERT_QUESTIONS.map((q) => q.id);
  const pinned = CHOICE_QUESTIONS.map((q) => q.id);

  let shuffled: string[] | null = null;
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const candidate = fisherYates(likertIds, mulberry32(seed + attempt * 1013));
    if (anchorPairsSatisfied(candidate)) {
      shuffled = candidate;
      break;
    }
  }
  if (!shuffled) shuffled = forcePlaceAnchors(fisherYates(likertIds, mulberry32(seed)));

  return [...shuffled, ...pinned];
}

/** 条件题是否应在当前作答状态下出现 */
export function isQuestionVisible(q: Question, answers: Answers): boolean {
  const condition = q.kind === "choice" ? q.condition : undefined;
  if (!condition) return true;
  const raw = answers[condition.questionId];
  if (typeof raw !== "number") return false;
  if (condition.gte !== undefined && raw < condition.gte) return false;
  if (condition.lte !== undefined && raw > condition.lte) return false;
  return true;
}

/** 当前作答状态下可见的题目序列 */
export function visibleOrder(order: string[], answers: Answers): string[] {
  return order.filter((id) => {
    const q = QUESTION_MAP[id];
    return q ? isQuestionVisible(q, answers) : false;
  });
}