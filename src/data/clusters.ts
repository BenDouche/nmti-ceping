export type ClusterId = "drive" | "emotion" | "collab" | "exec" | "stance";

export type Cluster = {
  id: ClusterId;
  code: string;
  name: string;
  summary: string;
};

export const CLUSTERS: Cluster[] = [
  {
    id: "drive",
    code: "M1",
    name: "动力引擎",
    summary: "你到底卷不卷：自驱、野心、以及扛不扛得住。",
  },
  {
    id: "emotion",
    code: "M2",
    name: "情绪体质",
    summary: "你的情绪带宽：稳不稳、外不外放、边界在哪。",
  },
  {
    id: "collab",
    code: "M3",
    name: "协作接口",
    summary: "别人该怎么和你对接：说话风格、沟通渠道、面对分歧。",
  },
  {
    id: "exec",
    code: "M4",
    name: "执行风格",
    summary: "你怎么把事做完：做事条理、细节要求、决策速度。",
  },
  {
    id: "stance",
    code: "M5",
    name: "职场姿态",
    summary: "你和公司的关系：存在感、玩梗程度、组织投入。",
  },
];

export const CLUSTER_MAP: Record<ClusterId, Cluster> = Object.fromEntries(
  CLUSTERS.map((c) => [c.id, c]),
) as Record<ClusterId, Cluster>;