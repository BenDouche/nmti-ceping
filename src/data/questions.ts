import type { DimensionId } from "./dimensions";

export const Q31_ID = "q_holiday";
export const Q32_ID = "q_criticism";
export const CRITICISM_TRIGGER_ID = "q_persistence_2";

export type LikertQuestion = {
  id: string;
  kind: "likert";
  text: string;
  dimension: DimensionId;
  /** 反向计分：高分代表该维度低 */
  reverse?: boolean;
  weight?: number;
  /** 一致性锚题分组（同组两题语义重复，打乱时强制间隔） */
  anchorGroup?: string;
  /** 固定题序（彩蛋题用） */
  orderPin?: number;
};

export type ChoiceOption = {
  key: string;
  label: string;
  /** 该选项对维度的直接加分（用于彩蛋题，一般不用） */
  effects?: Partial<Record<DimensionId, number>>;
  /** 行为标记，供引擎读取（如隐藏型触发、说明书语气） */
  trigger?: string;
};

export type ChoiceCondition = {
  questionId: string;
  gte?: number;
  lte?: number;
};

export type ChoiceQuestion = {
  id: string;
  kind: "choice";
  text: string;
  options: ChoiceOption[];
  /** 满足条件才出现（条件题） */
  condition?: ChoiceCondition;
  orderPin?: number;
};

export type Question = LikertQuestion | ChoiceQuestion;

export const LIKERT_QUESTIONS: LikertQuestion[] = [
  // M1 动力引擎
  {
    id: "q_grind_1",
    kind: "likert",
    text: "看到同事还在加班，我会有点坐不住。",
    dimension: "grind",
    anchorGroup: "A1",
    weight: 1,
  },
  {
    id: "q_grind_2",
    kind: "likert",
    text: "只要组里还有人没走，我也很难心安理得地下班。",
    dimension: "grind",
    anchorGroup: "A1",
    weight: 1,
  },
  {
    id: "q_ambition_1",
    kind: "likert",
    text: "我会主动去争取更有曝光度的项目。",
    dimension: "ambition",
  },
  {
    id: "q_ambition_2",
    kind: "likert",
    text: "晋升和 title 是我衡量一份工作的重要标尺。",
    dimension: "ambition",
  },
  {
    id: "q_persistence_1",
    kind: "likert",
    text: "被打回第三版，我还能平静地交第四版。",
    dimension: "persistence",
  },
  {
    id: CRITICISM_TRIGGER_ID,
    kind: "likert",
    text: "被当面否定一次方案，我会难受很久。",
    dimension: "persistence",
    reverse: true,
  },

  // M2 情绪体质
  {
    id: "q_stability_1",
    kind: "likert",
    text: "需求临时大改，我内心基本没什么波澜。",
    dimension: "stability",
    anchorGroup: "A2",
  },
  {
    id: "q_stability_2",
    kind: "likert",
    text: "就算甲方半夜改需求，我也能淡定回一句「收到」。",
    dimension: "stability",
    anchorGroup: "A2",
  },
  {
    id: "q_expression_1",
    kind: "likert",
    text: "我的情绪基本都写在脸上和群里。",
    dimension: "expression",
  },
  {
    id: "q_expression_2",
    kind: "likert",
    text: "开不开心，同事不用问就能看出来。",
    dimension: "expression",
  },
  {
    id: "q_boundary_1",
    kind: "likert",
    text: "下班之后，工作消息我可以理直气壮地不回。",
    dimension: "boundary",
  },
  {
    id: "q_boundary_2",
    kind: "likert",
    text: "同事找我帮忙，哪怕我正忙也会立刻答应。",
    dimension: "boundary",
    reverse: true,
  },

  // M3 协作接口
  {
    id: "q_comm_direct_1",
    kind: "likert",
    text: "我习惯先把结论甩出来，再解释原因。",
    dimension: "comm_direct",
  },
  {
    id: "q_comm_direct_2",
    kind: "likert",
    text: "提反对意见前，我会铺垫很久，怕对方不舒服。",
    dimension: "comm_direct",
    reverse: true,
  },
  {
    id: "q_async_sync_1",
    kind: "likert",
    text: "能发一条文档说清的事，我不想开会。",
    dimension: "async_sync",
  },
  {
    id: "q_async_sync_2",
    kind: "likert",
    text: "我会尽量把要说的话先整理成文字再发出去。",
    dimension: "async_sync",
  },
  {
    id: "q_conflict_1",
    kind: "likert",
    text: "有分歧时我倾向当场说清楚，吵完就翻篇。",
    dimension: "conflict",
  },
  {
    id: "q_conflict_2",
    kind: "likert",
    text: "对事不对人地争论一场，对我来说很正常。",
    dimension: "conflict",
  },

  // M4 执行风格
  {
    id: "q_structure_1",
    kind: "likert",
    text: "我的待办是分优先级的，而且会提前排好期。",
    dimension: "structure",
  },
  {
    id: "q_structure_2",
    kind: "likert",
    text: "我会主动把大目标拆成能排期的小任务。",
    dimension: "structure",
  },
  {
    id: "q_detail_1",
    kind: "likert",
    text: "一个像素、一个标点没对齐，我会难受。",
    dimension: "detail",
  },
  {
    id: "q_detail_2",
    kind: "likert",
    text: "交付前我会反复检查，直到挑不出毛病。",
    dimension: "detail",
  },
  {
    id: "q_decision_1",
    kind: "likert",
    text: "我倾向先干起来，边跑边调整。",
    dimension: "decision",
  },
  {
    id: "q_decision_2",
    kind: "likert",
    text: "哪怕信息不全，我也愿意先做个决定。",
    dimension: "decision",
  },

  // M5 职场姿态
  {
    id: "q_visibility_1",
    kind: "likert",
    text: "汇报时我愿意站到台前，让大家看见我的产出。",
    dimension: "visibility",
  },
  {
    id: "q_visibility_2",
    kind: "likert",
    text: "活干完就行，我不太想让太多人知道是我做的。",
    dimension: "visibility",
    reverse: true,
  },
  {
    id: "q_irony_1",
    kind: "likert",
    text: "我习惯用梗和自嘲来表达不满。",
    dimension: "irony",
  },
  {
    id: "q_irony_2",
    kind: "likert",
    text: "发疯文学是我工作沟通里的常用语。",
    dimension: "irony",
  },
  {
    id: "q_loyalty_1",
    kind: "likert",
    text: "公司的事，我常常当成自己的事在操心。",
    dimension: "loyalty",
  },
  {
    id: "q_loyalty_2",
    kind: "likert",
    text: "我只是来上班的，公司好不好跟我关系不大。",
    dimension: "loyalty",
    reverse: true,
  },
];

export const CHOICE_QUESTIONS: ChoiceQuestion[] = [
  {
    id: Q31_ID,
    kind: "choice",
    text: "如果公司明天偷偷给你一笔没人知道的带薪假期，你会——",
    orderPin: 31,
    options: [
      { key: "A", label: "立刻订票，谁也别想找到我" },
      { key: "B", label: "先把下周的活干完，再安心出发" },
      {
        key: "C",
        label: "算了，我手头还有活",
        trigger: "hidden:numa",
      },
    ],
  },
  {
    id: Q32_ID,
    kind: "choice",
    text: "被当面否定方案时，你最受不了的是——",
    orderPin: 32,
    condition: { questionId: CRITICISM_TRIGGER_ID, gte: 4 },
    options: [
      { key: "A", label: "当着别人的面被说", trigger: "manual:public" },
      { key: "B", label: "被一句「这不就是常识吗」打发", trigger: "manual:belittle" },
      { key: "C", label: "对方连理由都懒得给你", trigger: "manual:no-reason" },
    ],
  },
];

export const ALL_QUESTIONS: Question[] = [...LIKERT_QUESTIONS, ...CHOICE_QUESTIONS];

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

/** 一致性锚题分组：group -> 题 id 列表 */
export const ANCHOR_GROUPS: Record<string, string[]> = LIKERT_QUESTIONS.reduce(
  (acc, q) => {
    if (!q.anchorGroup) return acc;
    (acc[q.anchorGroup] ??= []).push(q.id);
    return acc;
  },
  {} as Record<string, string[]>,
);

export const ANCHOR_QUESTION_IDS = new Set(
  Object.values(ANCHOR_GROUPS).flat(),
);