import type { DimensionScores, TagContext } from "@/lib/quiz/types";

export type TagBucket = "identity" | "state" | "abstract";

export type Tag = {
  id: string;
  label: string;
  bucket: TagBucket;
  /** 数值越大越优先被选中 */
  priority: number;
  /** 稀有标签不受配额限制，命中即插入 */
  rare?: boolean;
  /** 命中条件 */
  test: (s: DimensionScores, ctx: TagContext) => boolean;
  /** 标签解读文案（用于 /tags/[tag] 页与结果页悬浮说明） */
  blurb: string;
};

const g = (s: DimensionScores, id: keyof DimensionScores) => s[id];

export const TAGS: Tag[] = [
  // ── 身份类（8）──────────────────────────────
  {
    id: "cattle",
    label: "牛马",
    bucket: "identity",
    priority: 100,
    test: (s) => g(s, "grind") >= 4.2,
    blurb:
      "内卷动能拉满：活是你主动抢来的，加班是你自己留下的。你不是被逼的，你是真的闲不下来。",
  },
  {
    id: "chosen-worker",
    label: "天选打工人",
    bucket: "identity",
    priority: 98,
    test: (s) => g(s, "grind") >= 4.0 && g(s, "persistence") >= 4.0,
    blurb:
      "又能干又扛造：主动揽活，还能在被反复打回后交出下一版。公司最爱你，你也最容易被用干净。",
  },
  {
    id: "mentally-resigned",
    label: "精神离职",
    bucket: "identity",
    priority: 90,
    test: (s) => g(s, "loyalty") <= 1.8,
    blurb:
      "人在工位，心在别处。你把组织投入调到了最低档，用最小的力气维持表面正常运转。",
  },
  {
    id: "light-person",
    label: "淡人",
    bucket: "identity",
    priority: 88,
    test: (s) => g(s, "stability") >= 4.0 && g(s, "expression") <= 2.2,
    blurb:
      "情绪稳定且高度内敛。改需求、背锅、被催，你都能用一句「收到，好的」平稳带过。",
  },
  {
    id: "heavy-person",
    label: "浓人",
    bucket: "identity",
    priority: 88,
    test: (s) => g(s, "expression") >= 4.2,
    blurb:
      "情绪外放且浓度极高。你的状态全写在脸上和群里，开心和不满都不需要别人猜。",
  },
  {
    id: "show-off",
    label: "显眼包",
    bucket: "identity",
    priority: 86,
    test: (s) => g(s, "visibility") >= 4.2,
    blurb:
      "存在感点满：汇报你爱站台前，群里你最爱接话。你相信「做了就要让人看见」，这没错。",
  },
  {
    id: "stealth",
    label: "偷感很重",
    bucket: "identity",
    priority: 86,
    test: (s) => g(s, "visibility") <= 1.8,
    blurb:
      "存在感极低，恨不得活干完就隐身。你不喜欢被注视，只想安静地把事情做完然后消失。",
  },
  {
    id: "invisible",
    label: "透明人",
    bucket: "identity",
    priority: 80,
    test: (s) =>
      g(s, "visibility") <= 2.0 &&
      g(s, "expression") <= 2.5 &&
      g(s, "boundary") >= 3.5,
    blurb:
      "不争不抢、不吵不闹、边界清楚。你在团队里像空气一样存在——离了你不行，但平时没人提起。",
  },

  // ── 状态类（11）─────────────────────────────
  {
    id: "office-smell",
    label: "班味很重",
    bucket: "state",
    priority: 92,
    test: (s) => g(s, "persistence") <= 2.0 && g(s, "stability") <= 2.5,
    blurb:
      "抗压能力见底，情绪也不太稳。你身上那股「被工作腌入味」的气息，隔着屏幕都能闻到。",
  },
  {
    id: "half-dead",
    label: "活人微死",
    bucket: "state",
    priority: 90,
    test: (s) => g(s, "stability") <= 2.0 && g(s, "grind") <= 2.0,
    blurb:
      "情绪波动大，但又完全提不起劲。人还在，魂已凉——一种介于活着和下班之间的中间态。",
  },
  {
    id: "emotion-supplier",
    label: "情绪价值供应商",
    bucket: "state",
    priority: 84,
    test: (s) => g(s, "expression") >= 4.0 && g(s, "boundary") <= 2.0,
    blurb:
      "情绪丰富且毫无边界，全组的开心和抱怨都找你消化。你是团队的免费心理咨询服务。",
  },
  {
    id: "internal-friction",
    label: "精神内耗",
    bucket: "state",
    priority: 88,
    test: (s) => g(s, "stability") <= 2.2 && g(s, "conflict") <= 2.0,
    blurb:
      "情绪不稳又回避冲突，所有不满都在心里反复排练。别人一无所知，你已经演了八百遍。",
  },
  {
    id: "red-warn",
    label: "红温预备役",
    bucket: "state",
    priority: 86,
    test: (s) => g(s, "stability") <= 1.8,
    blurb:
      "情绪稳定度垫底。任何一次临时改需求，都可能成为你从「好的」跳到「红温」的扳机。",
  },
  {
    id: "read-random",
    label: "已读乱回",
    bucket: "state",
    priority: 78,
    test: (s) => g(s, "comm_direct") <= 2.0 && g(s, "expression") <= 2.5,
    blurb:
      "说话风格偏委婉、情绪不外放。别人问你 A，你回一个「嗯」，让人永远猜不透你在想什么。",
  },
  {
    id: "left-on-read",
    label: "已读不回",
    bucket: "state",
    priority: 78,
    test: (s) => g(s, "comm_direct") <= 2.0 && g(s, "boundary") >= 4.0,
    blurb:
      "边界感极强、沟通极简。下班后的消息、不重要的群聊，你都用沉默完成了最高效的处理。",
  },
  {
    id: "battery-dead",
    label: "社交电池耗尽",
    bucket: "state",
    priority: 76,
    test: (s) => g(s, "boundary") >= 4.0 && g(s, "expression") <= 2.5,
    blurb:
      "边界感强、情绪内敛。社交对你来说是纯消耗，一次团建能让你缓一个星期。",
  },
  {
    id: "lie-flat",
    label: "摆烂",
    bucket: "state",
    priority: 74,
    test: (s) => g(s, "grind") <= 1.8 && g(s, "ambition") <= 2.0,
    blurb: "内卷动能和野心双双见底。你不是不会做，你是真的不想做，也不打算装。",
  },
  {
    id: "chill",
    label: "松弛感",
    bucket: "state",
    priority: 72,
    test: (s) => g(s, "stability") >= 4.0 && g(s, "ambition") <= 2.2,
    blurb:
      "情绪极稳且不争不抢。别人在为 KPI 失眠时，你正按自己的节奏把日子过成散文。",
  },
  {
    id: "low-battery",
    label: "电量告急",
    bucket: "state",
    priority: 70,
    test: (s) => g(s, "persistence") <= 2.0 && g(s, "boundary") <= 2.0,
    blurb:
      "抗压能力低且毫无边界：既要硬扛，又不会拒绝，最后把自己耗到自动关机。",
  },

  // ── 抽象 / 行为类（9）───────────────────────
  {
    id: "external-friction",
    label: "外耗",
    bucket: "abstract",
    priority: 96,
    test: (s) => g(s, "conflict") >= 4.0 && g(s, "expression") >= 3.5,
    blurb:
      "面对分歧和外放度双高。你不内耗，你把内耗全部转向外部——有情绪当场发，从不憋着。",
  },
  {
    id: "madness-lit",
    label: "发疯文学",
    bucket: "abstract",
    priority: 84,
    test: (s) => g(s, "irony") >= 4.2 && g(s, "stability") <= 2.2,
    blurb:
      "玩梗程度高、情绪又不稳。你表达不满的方式是把崩溃写成段子，用梗完成一次精准的爆发。",
  },
  {
    id: "abstract",
    label: "抽象",
    bucket: "abstract",
    priority: 82,
    test: (s) => g(s, "irony") >= 4.5,
    blurb:
      "玩梗程度接近满分。你说话像加密，别人要么秒懂，要么完全接不上——这正是你要的效果。",
  },
  {
    id: "unconventional",
    label: "邪修",
    bucket: "abstract",
    priority: 80,
    test: (s) => g(s, "structure") <= 2.0 && g(s, "grind") >= 3.5,
    blurb:
      "做事条理极低但内卷动能很高：不走正道，却总能把活干成。歪门邪道是你的方法论。",
  },
  {
    id: "slack-off",
    label: "摸鱼",
    bucket: "abstract",
    priority: 68,
    test: (s) => g(s, "grind") <= 2.0 && g(s, "boundary") >= 3.5,
    blurb:
      "不主动揽活，但边界清楚。你在工位上的时间有一半属于自己，而且你并不因此愧疚。",
  },
  {
    id: "anti-involution",
    label: "反内卷",
    bucket: "abstract",
    priority: 66,
    test: (s) =>
      g(s, "grind") <= 2.2 && g(s, "ambition") <= 2.2 && g(s, "visibility") >= 3.5,
    blurb:
      "既不想卷、也不想升，但很愿意把想法说出来。你不反对努力，你反对的是没有意义的努力。",
  },
  {
    id: "buddy",
    label: "搭子",
    bucket: "abstract",
    priority: 64,
    test: (s) => g(s, "expression") >= 3.5 && g(s, "async_sync") >= 3.5,
    blurb:
      "情绪外放、偏爱文字沟通。你适合找一个饭搭子、咖啡搭子、吐槽搭子——关系轻，但很治愈。",
  },
  {
    id: "electronic-brufen",
    label: "电子布洛芬",
    bucket: "abstract",
    priority: 62,
    test: (s) => g(s, "irony") >= 3.8 && g(s, "stability") <= 2.8,
    blurb:
      "靠梗和段子止痛的人。你没法改变那份需求，但你可以把它写成一条让全组笑出来的朋友圈。",
  },
  {
    id: "early-eight",
    label: "早八",
    bucket: "abstract",
    priority: 200,
    rare: true,
    test: (_s, ctx) => ctx.hour < 10,
    blurb:
      "稀有标签：上午 10 点之前就做完了这份测试。你不是在通勤路上摸鱼，就是在工位提前到岗——总之，是个早起的人。",
  },
];

export const TAG_MAP: Record<string, Tag> = Object.fromEntries(
  TAGS.map((t) => [t.id, t]),
);

export const TAG_BUCKETS: TagBucket[] = ["identity", "state", "abstract"];

export const BUCKET_LABELS: Record<TagBucket, string> = {
  identity: "身份",
  state: "状态",
  abstract: "抽象",
};