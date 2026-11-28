import { describe, expect, it } from "vitest";
import { dexProgress, mergeUnlocked, mergeUnlockedMany } from "./dex";

describe("mergeUnlocked", () => {
  it("新码追加到末尾并保持既有顺序", () => {
    expect(mergeUnlocked(["GHDP"], "HUHU")).toEqual(["GHDP", "HUHU"]);
  });

  it("去重：已在列表中时返回原引用，便于调用方跳过写盘", () => {
    const list = ["GHDP"];
    expect(mergeUnlocked(list, "GHDP")).toBe(list);
  });

  it("忽略大小写与首尾空白", () => {
    const list = ["GHDP"];
    expect(mergeUnlocked(list, " ghdp ")).toBe(list);
    expect(mergeUnlocked([], " ghdp ")).toEqual(["GHDP"]);
  });

  it("空码原样返回", () => {
    const list: string[] = [];
    expect(mergeUnlocked(list, "   ")).toBe(list);
  });
});

describe("mergeUnlockedMany", () => {
  it("批量追加并保持顺序", () => {
    expect(mergeUnlockedMany(["GHDP"], ["HUHU", "NUMA"])).toEqual([
      "GHDP",
      "HUHU",
      "NUMA",
    ]);
  });

  it("跳过重复码与空码", () => {
    expect(mergeUnlockedMany(["GHDP"], [" ghdp ", "  ", "HUHU"])).toEqual([
      "GHDP",
      "HUHU",
    ]);
  });

  it("无任何新增时返回原引用", () => {
    const list = ["GHDP", "HUHU"];
    expect(mergeUnlockedMany(list, ["GHDP", "HUHU"])).toBe(list);
  });

  it("传入空数组时原样返回", () => {
    const list = ["GHDP"];
    expect(mergeUnlockedMany(list, [])).toBe(list);
  });
});

describe("dexProgress", () => {
  const ALL = ["GHDP", "HUDL", "NUMA"];

  it("只统计在册的类型码，忽略未知码", () => {
    expect(dexProgress(["GHDP", "XXXX"], ALL)).toEqual({
      unlocked: 1,
      total: 3,
      ratio: 1 / 3,
    });
  });

  it("忽略已解锁列表里的大小写差异", () => {
    expect(dexProgress(["ghdp", "hudl"], ALL).unlocked).toBe(2);
  });

  it("全部解锁时比例为 1", () => {
    expect(dexProgress(ALL, ALL)).toEqual({ unlocked: 3, total: 3, ratio: 1 });
  });

  it("空类型表时比例为 0，不产生 NaN", () => {
    expect(dexProgress([], [])).toEqual({ unlocked: 0, total: 0, ratio: 0 });
  });
});