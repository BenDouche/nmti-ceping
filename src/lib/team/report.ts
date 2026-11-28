import { compatBand } from "@/data/compatibility";
import { DIMENSIONS, DIMENSION_MAP, type DimensionId } from "@/data/dimensions";
import { ROLES, type RoleId } from "@/data/roles";
import { TAG_MAP } from "@/data/tags";
import { compatScore } from "@/lib/quiz/compatibility";
import type { ManualSection } from "@/lib/quiz/result";
import type { NmtiMember } from "@/lib/share/nmti-code";

export const TEAM_MEMBER_LIMIT = 12;
export const TEAM_PAIR_LIMIT = 3;

const POLE_THRESHOLD = 3.5;
const EXTREME_HIGH = 4.2;
const EXTREME_LOW = 1.8;
const EXTREME_RATIO = 0.5;

/** 去重（code+n+t 指纹）+ 上限，保持入队顺序 */
export function mergeMembers(incoming: NmtiMember[]): NmtiMember[] {
  const seen = new Set<string>();
  const out: NmtiMember[] = [];
  for (const m of incoming) {
    if (seen.has(m.fingerprint)) continue;
    seen.add(m.fingerprint);
    out.push(m);
    if (out.length >= TEAM_MEMBER_LIMIT) break;
  }
  return out;
}

export type TeamRoleStat = {
  role: RoleId;
  name: string;
  summary: string;
  members: NmtiMember[];
};

export type TeamPair = {
  a: NmtiMember;
  b: NmtiMember;
  score: number;
  band: string;
  note: string;
};

export type TeamDimStat = {
  id: DimensionId;
  name: string;
  /** 团队均值 1–5 */
  mean: number;
  /** 每位成员的 0–1 比例，供热力图着色 */
  ratios: number[];
  /** 团队是否整体落在高位（≥3.5） */
  high: boolean;
  /** 是否全员同侧（无分歧） */
  unanimous: boolean;
  /** 是否 ≥50% 成员处于极值 */
  extreme: boolean;
};

export type TeamReport = {
  members: NmtiMember[];
  roleStats: TeamRoleStat[];
  bestPairs: TeamPair[];
  frictionPairs: TeamPair[];
  dimStats: TeamDimStat[];
  /** 出现最多的标签（用于团队 slogan） */
  topTags: string[];
  slogan: string;
  sections: ManualSection[];
};

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function buildRoleStats(members: NmtiMember[]): TeamRoleStat[] {
  return ROLES.map((role) => ({
    role: role.id,
    name: role.name,
    summary: role.summary,
    members: members.filter((m) => m.role === role.id),
  }));
}

function buildPairs(members: NmtiMember[]): {
  best: TeamPair[];
  friction: TeamPair[];
} {
  const pairs: TeamPair[] = [];
  for (let i = 0; i < members.length; i += 1) {
    for (let j = i + 1; j < members.length; j += 1) {
      const score = compatScore(members[i].code, members[j].code);
      const band = compatBand(score);
      pairs.push({
        a: members[i],
        b: members[j],
        score,
        band: band.label,
        note: band.note,
      });
    }
  }
  return {
    best: [...pairs].sort((x, y) => y.score - x.score).slice(0, TEAM_PAIR_LIMIT),
    friction: [...pairs].sort((x, y) => x.score - y.score).slice(0, TEAM_PAIR_LIMIT),
  };
}

function buildDimStats(members: NmtiMember[]): TeamDimStat[] {
  const n = members.length;
  return DIMENSIONS.map((dim) => {
    const values = members.map((m) => m.dimScores[dim.id]);
    const ratios = values.map((v) => (v - 1) / 4);
    const high = mean(values) >= POLE_THRESHOLD;
    const unanimous = values.every((v) => (v >= POLE_THRESHOLD) === high);
    const extremeCount = values.filter(
      (v) => v >= EXTREME_HIGH || v <= EXTREME_LOW,
    ).length;
    return {
      id: dim.id,
      name: dim.name,
      mean: round2(mean(values)),
      ratios,
      high,
      unanimous,
      extreme: n > 0 && extremeCount / n >= EXTREME_RATIO,
    };
  });
}

function topTagLabels(members: NmtiMember[], limit = 3): string[] {
  const counts = new Map<string, number>();
  for (const m of members) {
    for (const id of new Set(m.tagIds)) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id);
}

function dimMean(dimStats: TeamDimStat[], id: DimensionId): number {
  return dimStats.find((d) => d.id === id)?.mean ?? 0;
}

function buildSections(
  members: NmtiMember[],
  roleStats: TeamRoleStat[],
  dimStats: TeamDimStat[],
  bestPairs: TeamPair[],
  tagIds: string[],
): { sections: ManualSection[]; slogan: string } {
  const present = roleStats.filter((r) => r.members.length > 0);
  const roleLine = present
    .map((r) => `${r.name} ×${r.members.length}（${r.members.map((m) => m.code).join("、")}）`)
    .join("；");

  const driveMean = round2(
    mean(members.map((m) => m.dimScores.grind)),
  );
  const asyncMean = dimMean(dimStats, "async_sync");
  const commMean = dimMean(dimStats, "comm_direct");
  const boundaryMean = dimMean(dimStats, "boundary");
  const stabilityMean = dimMean(dimStats, "stability");

  const extremeDims = dimStats.filter((d) => d.extreme);
  const landmineItems =
    extremeDims.length > 0
      ? extremeDims.map((d) => {
          const dim = DIMENSION_MAP[d.id];
          return d.high
            ? `「${dim.name}」全队普遍偏高（均值 ${d.mean}）：${dim.high}——请在规范里为它留出空间。`
            : `「${dim.name}」全队普遍偏低（均值 ${d.mean}）：${dim.low}——别默认大家都能靠意志力顶上。`;
        })
      : ["暂未出现全队一致的极值维度，说明这是一支分布比较均匀的队伍。"];

  const commItems = [
    commMean >= POLE_THRESHOLD
      ? "说话风格偏直接：先说结论、再补背景，不用铺垫情绪。"
      : "说话风格偏委婉：结论之外多给一句上下文，别让大家靠猜。",
    asyncMean >= POLE_THRESHOLD
      ? "沟通渠道偏文字：默认用文档和留言推进，别随手拉会。"
      : "沟通渠道偏开会：关键节点主动拉个短会，别指望文档自己会被看完。",
    boundaryMean >= POLE_THRESHOLD
      ? "心理边界偏高：下班后非紧急的消息可以第二天再回，尊重彼此的下班时间。"
      : "心理边界偏低：小心「谁好说话谁就被塞活」，任务分配要写清楚负责人。",
    stabilityMean <= 2.5
      ? "情绪稳定度偏低：需求变更请提前打招呼，别搞突然袭击。"
      : "情绪稳定度尚可：可以承受快节奏，但仍要控制无意义的返工。",
  ];

  const meetingAdvice =
    asyncMean >= POLE_THRESHOLD
      ? `团队沟通渠道均值 ${asyncMean}：建议「会前必出文档，会上只对齐结论」。把信息同步放进文档，把分歧留给会议。`
      : `团队开会偏好均值 ${asyncMean}：建议「重要的事拉个 15 分钟短会当面讲清」。别把需要讨论的事塞进文档里等回复。`;

  const pairItems =
    bestPairs.length > 0
      ? bestPairs.map(
          (p) =>
            `${p.a.code} × ${p.b.code} · 协作指数 ${p.score}（${p.band}）：${p.note}`,
        )
      : ["队伍还太小，多拉几个人进来才能算出搭档配置。"];

  const slogan =
    tagIds.length > 0
      ? `一支${tagIds.map((id) => `「${TAG_MAP[id]?.label ?? id}」`).join("")}的队伍。`
      : "一支标签还不够鲜明的队伍。";

  const sections: ManualSection[] = [
    {
      id: "team-profile",
      title: "团队能量画像",
      kind: "text",
      paragraphs: [
        `这支队伍目前有 ${members.length} 人，内卷动能均值 ${driveMean}（1–5），整体更偏${
          driveMean >= POLE_THRESHOLD ? "「自驱卷」" : "「低耗躺」"
        }。`,
        `角色分布：${roleLine || "暂无"}。`,
      ],
    },
    {
      id: "team-comm",
      title: "团队沟通规范建议",
      kind: "list",
      items: commItems,
    },
    {
      id: "team-meeting",
      title: "会议建议",
      kind: "text",
      paragraphs: [meetingAdvice],
    },
    {
      id: "team-landmines",
      title: "雷区红黑榜",
      kind: "list",
      items: landmineItems,
    },
    {
      id: "team-pairs",
      title: "搭档配置",
      kind: "list",
      items: pairItems,
    },
    {
      id: "team-slogan",
      title: "团队 slogan",
      kind: "text",
      paragraphs: [slogan],
    },
  ];

  return { sections, slogan };
}

export function buildTeamReport(members: NmtiMember[]): TeamReport {
  const roleStats = buildRoleStats(members);
  const { best, friction } = buildPairs(members);
  const dimStats = buildDimStats(members);
  const tagIds = topTagLabels(members);
  const { sections, slogan } = buildSections(
    members,
    roleStats,
    dimStats,
    best,
    tagIds,
  );
  return {
    members,
    roleStats,
    bestPairs: best,
    frictionPairs: friction,
    dimStats,
    topTags: tagIds,
    slogan,
    sections,
  };
}