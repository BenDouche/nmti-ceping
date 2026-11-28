import { describe, expect, it } from "vitest";
import {
  CRITICISM_TRIGGER_ID,
  LIKERT_QUESTIONS,
  Q31_ID,
  Q32_ID,
} from "@/data/questions";
import { ANCHOR_GROUPS } from "@/data/questions";
import { ANCHOR_MIN_DISTANCE, buildQuestionOrder, visibleOrder } from "./shuffle";

describe("buildQuestionOrder", () => {
  it("同一 seed 产出完全一致的题序", () => {
    expect(buildQuestionOrder(12345)).toEqual(buildQuestionOrder(12345));
  });

  it("不同 seed 产出不同题序", () => {
    expect(buildQuestionOrder(1)).not.toEqual(buildQuestionOrder(2));
  });

  it("包含全部 30 道计分题，彩蛋题固定在最后", () => {
    const order = buildQuestionOrder(777);
    expect(order).toHaveLength(LIKERT_QUESTIONS.length + 2);
    expect(order.slice(-2)).toEqual([Q31_ID, Q32_ID]);
    for (const q of LIKERT_QUESTIONS) expect(order).toContain(q.id);
  });

  it("同组锚题间距 ≥ ANCHOR_MIN_DISTANCE（跨多个 seed）", () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const order = buildQuestionOrder(seed);
      for (const ids of Object.values(ANCHOR_GROUPS)) {
        for (let i = 0; i < ids.length; i += 1) {
          for (let j = i + 1; j < ids.length; j += 1) {
            const distance = Math.abs(order.indexOf(ids[i]) - order.indexOf(ids[j]));
            expect(distance).toBeGreaterThanOrEqual(ANCHOR_MIN_DISTANCE);
          }
        }
      }
    }
  });
});

describe("visibleOrder", () => {
  it("未被刺激时隐藏条件题 Q32", () => {
    const order = buildQuestionOrder(42);
    expect(visibleOrder(order, {})).not.toContain(Q32_ID);
  });

  it("抗压触发题 ≥4 时出现 Q32", () => {
    const order = buildQuestionOrder(42);
    expect(visibleOrder(order, { [CRITICISM_TRIGGER_ID]: 4 })).toContain(Q32_ID);
  });

  it("抗压触发题 ≤3 时不出现 Q32", () => {
    const order = buildQuestionOrder(42);
    expect(visibleOrder(order, { [CRITICISM_TRIGGER_ID]: 3 })).not.toContain(Q32_ID);
  });
});