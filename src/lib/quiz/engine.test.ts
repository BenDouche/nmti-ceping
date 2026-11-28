import { describe, expect, it } from "vitest";
import { CHOICE_QUESTIONS, CRITICISM_TRIGGER_ID, LIKERT_QUESTIONS, Q31_ID, Q32_ID } from "@/data/questions";
import {
  AXIS_THRESHOLD,
  buildCode,
  computeAxisScores,
  computeAxisSwing,
  computeDimensionScores,
} from "./scoring";
import { computeConsistency } from "./inconsistency";
import { evaluateAnswers } from "./matching";
import { compatScore, rankCompatibility } from "./compatibility";
import type { Answers } from "./types";

function allLikert(value: number): Answers {
  const answers: Answers = {};
  for (const q of LIKERT_QUESTIONS) answers[q.id] = value;
  return answers;
}

const OPTS = { durationMs: 300_000, hour: 14, now: 1_700_000_000_000 };

describe("维度与轴计分", () => {
  it("全选 5 时，各维度按正反向正确计分", () => {
    const scores = computeDimensionScores(allLikert(5));
    expect(scores.grind).toBe(5);
    expect(scores.stability).toBe(5);
    // 反向题（persistence 第二题）取 6-5=1 → 维度均值 3
    expect(scores.persistence).toBe(3);
    expect(scores.loyalty).toBe(3);
  });

  it("反向题按 6 - x 折算", () => {
    const answers = allLikert(3);
    answers.q_persistence_2 = 1; // 反向 → 5
    const scores = computeDimensionScores(answers);
    expect(scores.persistence).toBe(4);
  });

  it("四轴权重公式符合设计", () => {
    const scores = computeDimensionScores(allLikert(5));
    const axes = computeAxisScores(scores);
    expect(axes.drive).toBeCloseTo(4.6, 5);
    expect(axes.emotion).toBeCloseTo(3.8, 5);
    expect(axes.collab).toBeCloseTo(3.8, 5);
    expect(axes.exec).toBeCloseTo(4.2, 5);
  });
});

describe("类型匹配", () => {
  it("全选 5 → GHDP", () => {
    const result = evaluateAnswers({ answers: allLikert(5), ...OPTS });
    expect(result.code).toBe("GHDP");
    expect(result.tags.length).toBe(4);
    expect(result.tags.map((t) => t.id)).toContain("cattle");
  });

  it("全选 1 → CLSF", () => {
    const result = evaluateAnswers({ answers: allLikert(1), ...OPTS });
    expect(result.code).toBe("CLSF");
  });

  it("锚题自相矛盾 → 兜底型 HUHU", () => {
    const answers = allLikert(3);
    answers.q_grind_1 = 1;
    answers.q_grind_2 = 5;
    answers.q_stability_1 = 1;
    answers.q_stability_2 = 5;
    expect(computeConsistency(answers)).toBeGreaterThan(0.75);
    const result = evaluateAnswers({ answers, ...OPTS });
    expect(result.code).toBe("HUHU");
    expect(result.isFallback).toBe(true);
  });

  it("快速且单一选项 → 兜底型 HUHU", () => {
    const result = evaluateAnswers({
      answers: allLikert(4),
      durationMs: 30_000,
      hour: 14,
    });
    expect(result.code).toBe("HUHU");
  });

  it("彩蛋题选 C 且内卷动能拉满 → 隐藏型 NUMA", () => {
    const answers = allLikert(4);
    answers.q_grind_1 = 5;
    answers.q_grind_2 = 5;
    answers[Q31_ID] = "C";
    const result = evaluateAnswers({ answers, ...OPTS });
    expect(result.code).toBe("NUMA");
    expect(result.isHidden).toBe(true);
    expect(result.regularCode).toBeDefined();
  });

  it("摇摆轴 ≥2 时生成影子码", () => {
    const axes = { drive: 3.6, emotion: 3.4, collab: 3.5, exec: 2.0 };
    const swing = computeAxisSwing(axes);
    expect(swing.drive).toBe(true);
    expect(swing.emotion).toBe(true);
    expect(swing.collab).toBe(true);
    expect(swing.exec).toBe(false);

    const flip = {
      drive: swing.drive,
      emotion: swing.emotion,
      collab: swing.collab,
      exec: swing.exec,
    };
    const shadow = buildCode(axes, flip);
    const main = buildCode(axes);
    expect(main).toBe("GLDF");
    expect(shadow).not.toBe(main);
    expect(shadow).toBe("CHSF");
  });

  it("阈值边界：恰好 3.5 判为高位", () => {
    expect(buildCode({ drive: AXIS_THRESHOLD, emotion: 1, collab: 1, exec: 1 })[0]).toBe("G");
  });
});

describe("标签引擎", () => {
  it("配额固定为 4 个", () => {
    const result = evaluateAnswers({ answers: allLikert(5), ...OPTS });
    expect(result.tags).toHaveLength(4);
  });

  it("早八是稀有标签，上午 10 点前命中", () => {
    const result = evaluateAnswers({
      answers: allLikert(3),
      durationMs: 300_000,
      hour: 8,
    });
    expect(result.tags.map((t) => t.id)).toContain("early-eight");
  });
});

describe("协作指数", () => {
  it("手工覆盖对生效：LOUD × BOSS = 0", () => {
    expect(compatScore("LOUD", "BOSS")).toBe(0);
  });

  it("手工覆盖对生效：BEAST × RUSH = 95", () => {
    expect(compatScore("GLDP", "GHDF")).toBe(95);
  });

  it("最佳搭档排行按协作指数从高到低", () => {
    const list = rankCompatibility("GLDP", 5);
    expect(list[0].score).toBeGreaterThanOrEqual(95);
    for (let i = 1; i < list.length; i += 1) {
      expect(list[i].score).toBeLessThanOrEqual(list[i - 1].score);
    }
  });

  it("协作指数恒定落在 0–100", () => {
    const codes = ["GHDP", "CLSF", "CHSP", "GLDF", "NUMA"];
    for (const a of codes) {
      for (const b of codes) {
        const s = compatScore(a, b);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("条件题", () => {
  it("Q32 绑定在被否定的敏感题上，且为高分触发", () => {
    const q32 = CHOICE_QUESTIONS.find((q) => q.id === Q32_ID);
    expect(q32?.condition?.questionId).toBe(CRITICISM_TRIGGER_ID);
    expect(q32?.condition?.gte).toBe(4);
  });
});