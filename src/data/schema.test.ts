import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { validateData } from "./schema";
import { DIMENSIONS } from "./dimensions";
import { NMTI_TYPES, REGULAR_TYPE_CODES } from "./types";
import { TAGS } from "./tags";
import { LIKERT_QUESTIONS } from "./questions";

describe("内容数据层自校验", () => {
  it("validateData() 返回空问题列表", () => {
    expect(validateData()).toEqual([]);
  });

  it("每个维度与类型数量符合设计", () => {
    expect(DIMENSIONS).toHaveLength(15);
    expect(NMTI_TYPES).toHaveLength(18);
    expect(REGULAR_TYPE_CODES).toHaveLength(16);
    expect(TAGS).toHaveLength(28);
    expect(LIKERT_QUESTIONS).toHaveLength(30);
  });

  it("每个类型都有对应的火柴人角色 SVG（与 CharacterArt 拼接规则一致）", () => {
    for (const t of NMTI_TYPES) {
      const file = join(
        process.cwd(),
        "public/characters",
        `type-${t.code}-${t.alias}.svg`,
      );
      expect(existsSync(file), `缺少角色图：${file}`).toBe(true);
    }
  });

  it("每个维度的 ID 唯一且命名完整", () => {
    const ids = DIMENSIONS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DIMENSIONS) {
      expect(d.name.length).toBeGreaterThan(0);
      expect(d.high.length).toBeGreaterThan(0);
      expect(d.low.length).toBeGreaterThan(0);
    }
  });

  it("每个类型都有完整画像与快照", () => {
    for (const t of NMTI_TYPES) {
      expect(t.profile.length).toBeGreaterThan(40);
      expect(t.snapshot.length).toBeGreaterThan(0);
      expect(t.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});