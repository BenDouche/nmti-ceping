import { describe, expect, it } from "vitest";
import type { ManualDraft } from "@/lib/quiz/manual-edit";
import {
  posterDraftFingerprint,
  readPosterCache,
  writePosterCache,
} from "./poster-cache";

function png(name: string): File {
  return new File(["fake-png"], name, { type: "image/png" });
}

describe("海报预渲染缓存", () => {
  it("未写入时读不到（miss）", () => {
    expect(readPosterCache("GHDP", "badge", "default")).toBeNull();
  });

  it("写入后同指纹可命中（hit）", () => {
    const file = png("a.png");
    writePosterCache("GHDP", "badge", "default", file);
    expect(readPosterCache("GHDP", "badge", "default")).toBe(file);
  });

  it("草稿指纹变化即失效（Q3A：草稿一改就重渲染）", () => {
    writePosterCache("GHDP", "manual", "1000", png("old.png"));
    expect(readPosterCache("GHDP", "manual", "2000")).toBeNull();
  });

  it("同一模板只留最新指纹的一张，旧图被覆盖不堆积", () => {
    writePosterCache("GHDP", "manual", "1000", png("old.png"));
    const latest = png("new.png");
    writePosterCache("GHDP", "manual", "2000", latest);
    expect(readPosterCache("GHDP", "manual", "1000")).toBeNull();
    expect(readPosterCache("GHDP", "manual", "2000")).toBe(latest);
  });

  it("不同结果 / 不同模板互不串味", () => {
    const badge = png("badge.png");
    writePosterCache("GHDP", "badge", "default", badge);
    expect(readPosterCache("GHDP", "manual", "default")).toBeNull();
    expect(readPosterCache("GHSP", "badge", "default")).toBeNull();
  });
});

describe("草稿指纹", () => {
  const draft: ManualDraft = {
    version: 1,
    code: "GHDP",
    editedAt: 1712345678,
    sections: [],
  };

  it("无草稿记为 default", () => {
    expect(posterDraftFingerprint("GHDP", null)).toBe("default");
  });

  it("草稿属于当前结果时用 editedAt", () => {
    expect(posterDraftFingerprint("GHDP", draft)).toBe("1712345678");
  });

  it("草稿不属于当前结果时退回 default", () => {
    expect(posterDraftFingerprint("GHSP", draft)).toBe("default");
  });
});
