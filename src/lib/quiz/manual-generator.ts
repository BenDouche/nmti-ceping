import { DIMENSIONS, DIMENSION_MAP, type DimensionId } from "@/data/dimensions";
import {
  COMM_LINES,
  DIM_PHRASES,
  DONT_LINES,
  DO_LINES,
  ENERGY_LINES,
  FEEDBACK_LINES,
  PROFILE_CLOSERS,
  RECHARGE_LINES,
} from "@/data/manual-templates";
import { TYPE_MAP } from "@/data/types";
import { ROLE_MAP } from "@/data/roles";
import type { NmtiType } from "@/data/types";
import type { DimensionScores } from "./types";
import type { CompatEntry, ManualSection, NmtiResult } from "./result";

const POLE_THRESHOLD = 3.5;

type Pole = "high" | "low";

function pole(scores: DimensionScores, id: DimensionId): Pole {
  return scores[id] >= POLE_THRESHOLD ? "high" : "low";
}

/** 按「极端程度」排序，越极端越靠前 */
function byExtremeness(dims: DimensionId[], scores: DimensionScores): DimensionId[] {
  return [...dims].sort(
    (a, b) => Math.abs(scores[b] - 3) - Math.abs(scores[a] - 3),
  );
}

function pickLines(
  bank: Partial<Record<DimensionId, Record<Pole, string>>>,
  dims: DimensionId[],
  scores: DimensionScores,
  limit: number,
): string[] {
  return byExtremeness(dims, scores)
    .map((d) => bank[d]?.[pole(scores, d)])
    .filter((line): line is string => Boolean(line))
    .slice(0, limit);
}

function topAndBottom(scores: DimensionScores): {
  top: DimensionId;
  bottom: DimensionId;
} {
  const ids = DIMENSIONS.map((d) => d.id);
  let top = ids[0];
  let bottom = ids[0];
  for (const id of ids) {
    if (scores[id] > scores[top]) top = id;
    if (scores[id] < scores[bottom]) bottom = id;
  }
  return { top, bottom };
}

export function buildManual(
  type: NmtiType,
  scores: DimensionScores,
  compatibility: CompatEntry[],
): ManualSection[] {
  const { top, bottom } = topAndBottom(scores);

  const profileParagraphs = [
    type.profile,
    `在 15 个维度里，你最突出的是「${DIMENSION_MAP[top].name}」——${DIM_PHRASES[top].top}；` +
      `最弱的是「${DIMENSION_MAP[bottom].name}」——${DIM_PHRASES[bottom].bottom}。`,
    PROFILE_CLOSERS[type.code] ?? "",
  ].filter(Boolean);

  const energyItems = [
    ENERGY_LINES.grind[pole(scores, "grind")],
    ENERGY_LINES.persistence[pole(scores, "persistence")],
    ENERGY_LINES.boundary[pole(scores, "boundary")],
  ];

  const commItems = pickLines(
    COMM_LINES,
    ["comm_direct", "async_sync", "expression", "visibility", "boundary", "conflict", "stability"],
    scores,
    4,
  );

  const doItems = pickLines(
    DO_LINES,
    ["structure", "detail", "decision", "async_sync", "comm_direct", "conflict"],
    scores,
    5,
  );

  const feedbackItems = pickLines(
    FEEDBACK_LINES,
    ["conflict", "stability", "detail"],
    scores,
    2,
  );

  const dontItems = pickLines(
    DONT_LINES,
    ["boundary", "conflict", "loyalty", "stability", "structure"],
    scores,
    4,
  );

  const rechargeItems = pickLines(
    RECHARGE_LINES,
    ["boundary", "expression", "irony", "grind"],
    scores,
    2,
  );

  const role = ROLE_MAP[type.role as keyof typeof ROLE_MAP];

  return [
    {
      id: "profile",
      title: "我的职场画像",
      kind: "text",
      paragraphs: profileParagraphs,
    },
    {
      id: "energy",
      title: "我的能量曲线",
      kind: "list",
      items: energyItems,
    },
    {
      id: "communication",
      title: "沟通偏好",
      kind: "list",
      items: commItems,
    },
    {
      id: "collaboration",
      title: "高效协作方式",
      kind: "list",
      items: doItems,
    },
    {
      id: "feedback",
      title: "我希望你怎样给我反馈",
      kind: "list",
      items: feedbackItems,
    },
    {
      id: "landmines",
      title: "我的雷区 / 底线",
      kind: "list",
      items: dontItems,
    },
    {
      id: "recharge",
      title: "我的能量补给",
      kind: "list",
      items: rechargeItems,
    },
    {
      id: "compatibility",
      title: "最适合与我搭档",
      kind: "list",
      items: compatibility.map(
        (c) => `${c.code}（${c.alias}）· 协作指数 ${c.score} · ${c.note}`,
      ),
    },
    {
      id: "role",
      title: "团队中我的角色",
      kind: "text",
      paragraphs: [
        `**${role.name}**：${role.summary}${role.contribution}`,
      ],
    },
  ];
}

export function buildManualForResult(
  partial: Pick<NmtiResult, "code"> & { dimScores: DimensionScores },
  compatibility: CompatEntry[],
): ManualSection[] {
  const type = TYPE_MAP[partial.code];
  if (!type) return [];
  return buildManual(type, partial.dimScores, compatibility);
}