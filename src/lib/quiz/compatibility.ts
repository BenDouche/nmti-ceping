import {
  COLLAB_RULES,
  COMPAT_BASE,
  COMPAT_OVERRIDES,
  compatBand,
} from "@/data/compatibility";
import { REGULAR_TYPE_CODES, TYPE_MAP } from "@/data/types";
import type { CompatEntry } from "./result";

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function letters(code: string): [string, string, string, string] | null {
  return /^[A-Z]{4}$/.test(code)
    ? [code[0], code[1], code[2], code[3]]
    : null;
}

function ruleScore(
  rules: Record<string, number>,
  x: string,
  y: string,
): number {
  return rules[`${x}${y}`] ?? rules[`${y}${x}`] ?? 0;
}

/** 覆盖表按英文别名书写（如 LOUD|BOSS），这里做码 → 别名翻译 */
function aliasOf(code: string): string {
  return TYPE_MAP[code]?.alias ?? code;
}

/** 协作指数 0–100：轴级互补规则 + 手工覆盖 */
export function compatScore(a: string, b: string): number {
  const override = COMPAT_OVERRIDES[`${aliasOf(a)}|${aliasOf(b)}`];
  if (override !== undefined) return override;

  if (a === b) return 78;

  const la = letters(a);
  const lb = letters(b);
  if (!la || !lb) return COMPAT_BASE;

  let score = COMPAT_BASE;
  score += ruleScore(COLLAB_RULES.collab, la[2], lb[2]);
  score += ruleScore(COLLAB_RULES.exec, la[3], lb[3]);
  score += ruleScore(COLLAB_RULES.emotion, la[1], lb[1]);
  score += ruleScore(COLLAB_RULES.drive, la[0], lb[0]);

  return clamp(Math.round(score), 0, 100);
}

export function toCompatEntry(code: string, score: number): CompatEntry {
  const type = TYPE_MAP[code];
  const band = compatBand(score);
  return {
    code,
    alias: type?.alias ?? code,
    score,
    band: band.label,
    note: band.note,
  };
}

/** 最佳搭档 Top N */
export function rankCompatibility(code: string, limit = 3): CompatEntry[] {
  return REGULAR_TYPE_CODES.filter((c) => c !== code)
    .map((c) => toCompatEntry(c, compatScore(code, c)))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** 高摩擦预警 Top N */
export function frictionWarnings(code: string, limit = 3): CompatEntry[] {
  return REGULAR_TYPE_CODES.filter((c) => c !== code)
    .map((c) => toCompatEntry(c, compatScore(code, c)))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
}