import type { ClusterId } from "./clusters";

export type DimensionId =
  | "grind"
  | "ambition"
  | "persistence"
  | "stability"
  | "expression"
  | "boundary"
  | "comm_direct"
  | "async_sync"
  | "conflict"
  | "structure"
  | "detail"
  | "decision"
  | "visibility"
  | "irony"
  | "loyalty";

export type Dimension = {
  id: DimensionId;
  name: string;
  cluster: ClusterId;
  /** 一句话解释这一维在量什么 */
  summary: string;
  /** 高分（≥4.2）在职场是什么样 */
  high: string;
  /** 低分（≤1.8）在职场是什么样 */
  low: string;
  /** 是否参与四字母类型码的计算 */
  inAxis: boolean;
};

export const DIMENSIONS: Dimension[] = [
  {
    id: "grind",
    name: "内卷动能",
    cluster: "drive",
    summary: "你有多主动地往自己身上揽活、往加班里扎。",
    high: "主动抢活、自驱加班，看到 DDL 反而兴奋。",
    low: "到点打卡，能躺不坐，活不主动接。",
    inAxis: true,
  },
  {
    id: "ambition",
    name: "目标野心",
    cluster: "drive",
    summary: "你盯不盯晋升、title 和曝光度。",
    high: "盯晋升、要 title、要资源、盯汇报曝光。",
    low: "完成分内即可，涨薪随缘。",
    inAxis: true,
  },
  {
    id: "persistence",
    name: "抗压能力",
    cluster: "drive",
    summary: "被反复打回时，你还能不能交出下一版。",
    high: "被打回三版，还能平静地交第四版。",
    low: "被否一次，就开始怀疑人生。",
    inAxis: true,
  },
  {
    id: "stability",
    name: "情绪稳定",
    cluster: "emotion",
    summary: "外界怎么折腾，你内心里还有没有波动。",
    high: "淡人，收到、好的、OK，内部毫无波澜。",
    low: "一点就红温，被改需求能当场破防。",
    inAxis: true,
  },
  {
    id: "expression",
    name: "情绪外放",
    cluster: "emotion",
    summary: "你的情绪是写在脸上，还是憋在心里。",
    high: "浓人，工位小喇叭，情绪本身就是产出。",
    low: "内心海啸，嘴上还是「没事」。",
    inAxis: true,
  },
  {
    id: "boundary",
    name: "心理边界",
    cluster: "emotion",
    summary: "你能不能对别人的请求说「不」。",
    high: "下班即失联，拒绝无偿的情绪劳动。",
    low: "有求必应，全组的情绪垃圾桶。",
    inAxis: false,
  },
  {
    id: "comm_direct",
    name: "说话风格",
    cluster: "collab",
    summary: "你说话是先给结论，还是先铺垫情绪。",
    high: "有话直说、结论前置、别铺垫。",
    low: "委婉、需要对方读懂潜台词。",
    inAxis: true,
  },
  {
    id: "async_sync",
    name: "沟通渠道",
    cluster: "collab",
    summary: "你更信文字文档，还是更信会上口头对齐。",
    high: "给我文档，别拉会，别打电话。",
    low: "必须会上说清，口头同步才安心。",
    inAxis: false,
  },
  {
    id: "conflict",
    name: "面对分歧",
    cluster: "collab",
    summary: "有分歧时，你是当面刚还是先忍着。",
    high: "当面刚，对事不对人，吵完拉倒。",
    low: "回避冲突，忍到某天提离职。",
    inAxis: true,
  },
  {
    id: "structure",
    name: "做事条理",
    cluster: "exec",
    summary: "你的活是靠计划推进，还是靠 DDL 驱动。",
    high: "万事看板、DDL 前置、待办分三级。",
    low: "灵感型选手，DDL 才是第一生产力。",
    inAxis: true,
  },
  {
    id: "detail",
    name: "细节要求",
    cluster: "exec",
    summary: "你交付之前，会不会抠到标点级别。",
    high: "一个像素、一个标点都要对齐。",
    low: "先跑起来再说，糙快猛。",
    inAxis: true,
  },
  {
    id: "decision",
    name: "决策速度",
    cluster: "exec",
    summary: "信息不全时，你敢不敢先拍板。",
    high: "先干了再想，边跑边调。",
    low: "要数据、要评审、要再想想。",
    inAxis: true,
  },
  {
    id: "visibility",
    name: "存在感",
    cluster: "stance",
    summary: "你愿不愿意让老板和同事看见你的产出。",
    high: "显眼包，汇报之王，群里最活跃的那位。",
    low: "偷感很重，透明人，交完活没人知道是谁。",
    inAxis: false,
  },
  {
    id: "irony",
    name: "玩梗程度",
    cluster: "stance",
    summary: "你表达不满时，用的是梗还是直球。",
    high: "发疯文学大师，抽象整活，用梗说话。",
    low: "一本正经，表情包里没有自嘲。",
    inAxis: false,
  },
  {
    id: "loyalty",
    name: "组织投入",
    cluster: "stance",
    summary: "你把公司当事业，还是当一份工作。",
    high: "把公司当家（高危），主动补位。",
    low: "精神离职，骑驴找马，人在岗心离岗。",
    inAxis: false,
  },
];

export const DIMENSION_IDS = DIMENSIONS.map((d) => d.id);

export const DIMENSION_MAP: Record<DimensionId, Dimension> =
  Object.fromEntries(DIMENSIONS.map((d) => [d.id, d])) as Record<
    DimensionId,
    Dimension
  >;

export const AXIS_DIMENSION_IDS: DimensionId[] = DIMENSIONS.filter(
  (d) => d.inAxis,
).map((d) => d.id);