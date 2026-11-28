export type RoleId =
  | "pusher"
  | "glue"
  | "mascot"
  | "watcher"
  | "cleaner"
  | "strategist";

export type Role = {
  id: RoleId;
  name: string;
  summary: string;
  /** 该角色在团队里最常贡献什么 */
  contribution: string;
};

export const ROLES: Role[] = [
  {
    id: "pusher",
    name: "推进者",
    summary: "团队的方向盘与油门。",
    contribution: "定目标、拉节奏、把所有人都推着往前走。",
  },
  {
    id: "glue",
    name: "黏合剂",
    summary: "团队的接口和缓冲垫。",
    contribution: "接住情绪、对齐信息、让协作不至于散架。",
  },
  {
    id: "mascot",
    name: "吉祥物",
    summary: "团队的士气与氧气。",
    contribution: "提供情绪价值，让加班这件事没那么难熬。",
  },
  {
    id: "watcher",
    name: "守夜人",
    summary: "质量与交付的守门人。",
    contribution: "不出声地把活按时做完，兜住最后的底线。",
  },
  {
    id: "cleaner",
    name: "清道夫",
    summary: "团队的应急与收尾。",
    contribution: "专治线上炸、需求没人接、烂摊子没人收拾。",
  },
  {
    id: "strategist",
    name: "军师",
    summary: "团队的流程与规则。",
    contribution: "指出流程漏洞、把需求问清楚、避免全员瞎忙。",
  },
];

export const ROLE_MAP: Record<RoleId, Role> = Object.fromEntries(
  ROLES.map((r) => [r.id, r]),
) as Record<RoleId, Role>;