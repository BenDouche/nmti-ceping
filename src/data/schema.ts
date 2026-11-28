import { z } from "zod";
import { DIMENSIONS } from "./dimensions";
import { CLUSTERS } from "./clusters";
import { ALL_QUESTIONS, LIKERT_QUESTIONS, CHOICE_QUESTIONS } from "./questions";
import { NMTI_TYPES, SPECIAL_CODES } from "./types";
import { TAGS, TAG_BUCKETS } from "./tags";
import { ROLES } from "./roles";

const dimensionIdEnum = z.enum(
  DIMENSIONS.map((d) => d.id) as [string, ...string[]],
);
const clusterIdEnum = z.enum(
  CLUSTERS.map((c) => c.id) as [string, ...string[]],
);
const roleIdEnum = z.enum(ROLES.map((r) => r.id) as [string, ...string[]]);

export const dimensionSchema = z.object({
  id: dimensionIdEnum,
  name: z.string().min(1),
  cluster: clusterIdEnum,
  summary: z.string().min(1),
  high: z.string().min(1),
  low: z.string().min(1),
  inAxis: z.boolean(),
});

export const clusterSchema = z.object({
  id: clusterIdEnum,
  code: z.string().regex(/^M[1-5]$/),
  name: z.string().min(1),
  summary: z.string().min(1),
});

export const likertQuestionSchema = z.object({
  id: z.string().min(1),
  kind: z.literal("likert"),
  text: z.string().min(1),
  dimension: dimensionIdEnum,
  reverse: z.boolean().optional(),
  weight: z.number().positive().optional(),
  anchorGroup: z.string().optional(),
  orderPin: z.number().optional(),
});

export const choiceQuestionSchema = z.object({
  id: z.string().min(1),
  kind: z.literal("choice"),
  text: z.string().min(1),
  options: z
    .array(
      z.object({
        key: z.string().min(1),
        label: z.string().min(1),
        trigger: z.string().optional(),
      }),
    )
    .min(2),
  condition: z
    .object({
      questionId: z.string().min(1),
      gte: z.number().optional(),
      lte: z.number().optional(),
    })
    .optional(),
  orderPin: z.number().optional(),
});

export const questionSchema = z.discriminatedUnion("kind", [
  likertQuestionSchema,
  choiceQuestionSchema,
]);

export const nmtiTypeSchema = z.object({
  code: z.string().regex(/^[A-Z]{4}$/),
  alias: z.string().min(1),
  nickname: z.string().min(1),
  snapshot: z.string().min(1),
  role: roleIdEnum,
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  profile: z.string().min(40),
  isSpecial: z.boolean().optional(),
});

/** 标签带函数，只校验元数据部分 */
export const tagMetaSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  bucket: z.enum(TAG_BUCKETS as [string, ...string[]]),
  priority: z.number(),
  rare: z.boolean().optional(),
  blurb: z.string().min(1),
});

export const roleSchema = z.object({
  id: roleIdEnum,
  name: z.string().min(1),
  summary: z.string().min(1),
  contribution: z.string().min(1),
});

/** 一次性自校验所有静态数据，返回问题列表（空数组表示全部通过） */
export function validateData(): string[] {
  const errors: string[] = [];

  const push = (label: string, res: z.SafeParseReturnType<unknown, unknown>) => {
    if (!res.success) {
      for (const issue of res.error.issues) {
        errors.push(`${label}: ${issue.path.join(".")} ${issue.message}`);
      }
    }
  };

  CLUSTERS.forEach((c, i) => push(`clusters[${i}]`, clusterSchema.safeParse(c)));
  DIMENSIONS.forEach((d, i) =>
    push(`dimensions[${i}]`, dimensionSchema.safeParse(d)),
  );
  ALL_QUESTIONS.forEach((q, i) =>
    push(`questions[${i}]`, questionSchema.safeParse(q)),
  );
  NMTI_TYPES.forEach((t, i) =>
    push(`types[${i}]`, nmtiTypeSchema.safeParse(t)),
  );
  TAGS.forEach((t, i) => push(`tags[${i}]`, tagMetaSchema.safeParse(t)));
  ROLES.forEach((r, i) => push(`roles[${i}]`, roleSchema.safeParse(r)));

  // 结构约束
  if (DIMENSIONS.length !== 15) errors.push(`dimensions: 期望 15 个，实际 ${DIMENSIONS.length}`);
  if (DIMENSIONS.filter((d) => d.inAxis).length !== 10)
    errors.push("dimensions: 参与轴的维度应恰好 10 个");
  if (LIKERT_QUESTIONS.length !== 30)
    errors.push(`likert questions: 期望 30 个，实际 ${LIKERT_QUESTIONS.length}`);
  if (CHOICE_QUESTIONS.length !== 2)
    errors.push(`choice questions: 期望 2 个，实际 ${CHOICE_QUESTIONS.length}`);
  if (LIKERT_QUESTIONS.filter((q) => q.reverse).length !== 5)
    errors.push("likert questions: 反向计分题应恰好 5 个");
  if (NMTI_TYPES.filter((t) => !t.isSpecial).length !== 16)
    errors.push("types: 常规型应恰好 16 个");
  if (NMTI_TYPES.length !== 18) errors.push("types: 总数应恰好 18 个");
  if (TAGS.length !== 28) errors.push(`tags: 期望 28 个，实际 ${TAGS.length}`);
  if (TAGS.filter((t) => t.rare).length !== 1)
    errors.push("tags: 稀有标签应恰好 1 个（早八）");

  // 唯一性
  const dup = (arr: string[], label: string) => {
    const seen = new Set<string>();
    for (const x of arr) {
      if (seen.has(x)) errors.push(`${label}: 重复 id "${x}"`);
      seen.add(x);
    }
  };
  dup(DIMENSIONS.map((d) => d.id), "dimensions");
  dup(ALL_QUESTIONS.map((q) => q.id), "questions");
  dup(NMTI_TYPES.map((t) => t.code), "types");
  dup(TAGS.map((t) => t.id), "tags");

  // 特殊型码存在
  const codes = new Set(NMTI_TYPES.map((t) => t.code));
  if (!codes.has(SPECIAL_CODES.fallback) || !codes.has(SPECIAL_CODES.hidden)) {
    errors.push("types: 缺少特殊型 HUHU / NUMA");
  }

  // 每个维度至少 2 道计分题
  for (const d of DIMENSIONS) {
    const count = LIKERT_QUESTIONS.filter((q) => q.dimension === d.id).length;
    if (count < 2) errors.push(`questions: 维度 ${d.id} 少于 2 题`);
  }

  return errors;
}