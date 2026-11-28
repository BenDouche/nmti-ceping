import { describe, expect, it } from "vitest";
import { DIMENSIONS } from "@/data/dimensions";
import { LIKERT_QUESTIONS } from "@/data/questions";
import { TYPE_MAP } from "@/data/types";
import type { NmtiType } from "@/data/types";
import { buildManual } from "@/lib/quiz/manual-generator";
import {
  buildCode,
  computeAxisScores,
  computeDimensionScores,
} from "@/lib/quiz/scoring";
import type { Answers, DimensionScores } from "@/lib/quiz/types";
import {
  MANUAL_CONTENT_LINE_BUDGET,
  gridCost,
  pickPanels,
  selectManualPanels,
} from "./manual-panels";

/** 海报页会过滤掉「最适合与我搭档」一栏，只保留前 6 个面板 */
function posterSections(type: NmtiType, scores: DimensionScores) {
  return buildManual(type, scores, []).filter((s) => s.id !== "compatibility");
}

/** 固定种子的伪随机，保证测试可复现 */
function makeRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

/**
 * 模拟真实答题：走与线上一致的评分链路（Likert 作答 → 维度分 → 四轴 → 四字母码），
 * 得到真实会出现的型号与维度分组合。
 */
function realAnswerVectors(): Answers[] {
  const rand = makeRandom(20261017);
  const vectors: Answers[] = [];
  const distributions = [
    (r: number) => 1 + Math.round(r * 4), // 全量作答（1–5 均匀）
    (r: number) => 2 + Math.round(r * 2), // 中间偏好（2–4）
    (r: number) => (r < 0.5 ? 1 + Math.round(r * 4) : 1 + Math.floor(r * 5)), // 两极作答
  ];
  for (const dist of distributions) {
    for (let n = 0; n < 2000; n += 1) {
      const answers: Answers = {};
      for (const q of LIKERT_QUESTIONS) answers[q.id] = dist(rand());
      vectors.push(answers);
    }
  }
  return vectors;
}

function scoresFrom(fill: number, overrides: Partial<DimensionScores> = {}): DimensionScores {
  const base = {} as DimensionScores;
  for (const d of DIMENSIONS) base[d.id] = fill;
  return { ...base, ...overrides };
}

describe("说明书版面板选择", () => {
  it("真实答题分布下零裁剪（走线上评分链路采样）", () => {
    const histogram = new Map<number, number>();
    let overBudget = 0;
    let total = 0;

    for (const answers of realAnswerVectors()) {
      const scores = computeDimensionScores(answers);
      const code = buildCode(computeAxisScores(scores));
      const type = TYPE_MAP[code];
      if (!type) continue;
      const sections = posterSections(type, scores);
      const raw = gridCost(pickPanels(sections));
      histogram.set(raw, (histogram.get(raw) ?? 0) + 1);
      total += 1;
      if (raw > MANUAL_CONTENT_LINE_BUDGET) overBudget += 1;
      // 兜底硬保证：选择结果不超预算，底部二维码与页脚永不被挤出
      expect(gridCost(selectManualPanels(sections))).toBeLessThanOrEqual(
        MANUAL_CONTENT_LINE_BUDGET,
      );
    }

    const sorted = [...histogram.entries()].sort((a, b) => a[0] - b[0]);
    const maxCost = sorted[sorted.length - 1][0];
    console.log(
      "真实分布成本直方图",
      sorted.map(([cost, n]) => `${cost}:${n}`).join(" "),
      `| 最贵 ${maxCost} | 超预算 ${overBudget}/${total}`,
    );
    expect(total).toBeGreaterThan(1000);
    // 真实答题下零裁剪：预算必须覆盖实测最贵组合
    expect(maxCost).toBeLessThanOrEqual(MANUAL_CONTENT_LINE_BUDGET);
    expect(overBudget).toBe(0);
  });

  it("正常内容裁剪为零：6 个面板全部保留", () => {
    const type = TYPE_MAP["GHDP"];
    const sections = posterSections(type, scoresFrom(5));
    const panels = selectManualPanels(sections);
    expect(panels).toHaveLength(6);
    expect(panels.map((p) => p.section.id)).toEqual([
      "profile",
      "energy",
      "communication",
      "collaboration",
      "feedback",
      "landmines",
    ]);
  });

  it("极端超长内容会裁末段行数，且裁后成本必落在预算内", () => {
    const long = "很长的一段职场描述文字".repeat(20);
    const sections = Array.from({ length: 6 }, (_, i) => ({
      id: `s${i}`,
      title: `标题${i}`,
      kind: "text" as const,
      paragraphs: [long, long],
    }));
    // 单条远超单面板可用行数，6 面板总量远超预算 23
    const panels = selectManualPanels(sections, 23);
    expect(gridCost(panels)).toBeLessThanOrEqual(23);
    expect(panels.length).toBeGreaterThan(0);
    // 裁剪确实发生：面板数少于 6，或末段行数被裁短
    const trimmed = panels.length < 6 || panels[panels.length - 1].lines.length < 2;
    expect(trimmed).toBe(true);
  });

  it("行数裁空后面板整块少放", () => {
    const long = "很长的一段职场描述文字".repeat(13); // 单条成本 ≈ 13 视觉行
    const sections = [
      { id: "a", title: "A", kind: "list" as const, items: [long] },
      { id: "b", title: "B", kind: "list" as const, items: [long] },
      { id: "c", title: "C", kind: "list" as const, items: [long] },
    ];
    // 预算装不下 3 个面板（26 行），放 2 个（13 行）刚好
    const panels = selectManualPanels(sections, 14);
    expect(panels.map((p) => p.section.id)).toEqual(["a", "b"]);
  });

  it("无内容的分栏被跳过，空输入返回空", () => {
    const sections = [
      { id: "empty", title: "空", kind: "list" as const, items: [] },
      { id: "ok", title: "有", kind: "list" as const, items: ["一条"] },
    ];
    expect(selectManualPanels(sections).map((p) => p.section.id)).toEqual(["ok"]);
    expect(selectManualPanels([])).toEqual([]);
  });

  it("裁剪优先从末尾面板裁行，前面面板保持完整", () => {
    const sections = ["s0", "s1", "s2", "s3", "s4", "s5"].map((id, i) => ({
      id,
      title: `标题${i}`,
      kind: "list" as const,
      items: ["一条", "二条", "三条"],
    }));
    // 6 个面板成本 9 行，预算 5 行 → 从末尾逐条裁行，直到落进预算
    const panels = selectManualPanels(sections, 5);
    expect(gridCost(panels)).toBeLessThanOrEqual(5);
    // 前面面板未被裁剪
    expect(panels[0].lines).toEqual(["一条", "二条", "三条"]);
    expect(panels[1].lines).toEqual(["一条", "二条", "三条"]);
    // 末尾面板被裁短（行数少于原始 3 条），面板本身仍保留
    const last = panels[panels.length - 1];
    expect(last.lines.length).toBeLessThan(3);
  });
});
