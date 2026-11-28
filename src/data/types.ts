import type { RoleId } from "./roles";

export type NmtiType = {
  code: string;
  alias: string;
  nickname: string;
  snapshot: string;
  role: RoleId;
  /** 卡片主色调 */
  accent: string;
  /** 职场画像骨架文案（约 120–180 字） */
  profile: string;
  isSpecial?: boolean;
};

export const SPECIAL_CODES = {
  fallback: "HUHU",
  hidden: "NUMA",
} as const;

export const NMTI_TYPES: NmtiType[] = [
  {
    code: "GHDP",
    alias: "BOSS",
    nickname: "卷王指挥官",
    snapshot: "我不仅要做完，还要让全组知道是怎么做完的。",
    role: "pusher",
    accent: "#E4002B",
    profile:
      "你是那种把项目当成自己孩子在养的人。进度、风险、下一步，你脑子里有一张永远在刷新的看板，而且你会忍不住把它同步给所有人。你对「慢」的容忍度极低，宁愿自己多扛一点，也不愿意等一个迟迟不动的环节。优点是团队有你就不容易跑偏；代价是别人常常跟不上你的节奏，也容易把「你的事」和「他们的事」混为一谈。",
  },
  {
    code: "GHDF",
    alias: "RUSH",
    nickname: "冲锋型显眼包",
    snapshot: "方案还没写，我已经在群里 @所有人了。",
    role: "pusher",
    accent: "#FF5C00",
    profile:
      "你靠一股冲劲活着：先干起来再说，边跑边改。群里最先把话题点燃的通常是你，方案的第一版也常常是你扔出来的。你不怕犯错，怕的是没人动。你的能量能带动一群人，但你的草稿也常常需要别人帮你收拾。别人喜欢跟你一起冲锋，前提是得有人负责踩刹车。",
  },
  {
    code: "GHSP",
    alias: "MUM",
    nickname: "暖心卷王",
    snapshot: "我帮你把活干了，还顺便问你今天心情怎么样。",
    role: "glue",
    accent: "#FF5C00",
    profile:
      "你既卷又暖，是团队里最容易被依赖的那种人。你不仅会主动把活接过来，还会顺手照顾旁边那个快崩了的人。你把「帮上忙」当成一种安全感来源，所以很难对请求说不。长期来看，你要小心的不是效率问题，而是你把所有人的情绪都揽到自己身上之后，自己还剩多少。",
  },
  {
    code: "GHSF",
    alias: "VIBE",
    nickname: "气氛组劳模",
    snapshot: "活我抢着干，主要想让大家开心。",
    role: "mascot",
    accent: "#F5E60A",
    profile:
      "你是那种把「一起把事情做完」和「一起开心」当成同一件事的人。你干得多，但你不苦大仇深，反而总在想办法让气氛好一点。你是团队的低气压终结者，也是加班夜里最亮的那盏灯。你唯一需要留意的是，别用「大家都开心」来掩盖自己其实也累了这件事。",
  },
  {
    code: "GLDP",
    alias: "BEAST",
    nickname: "静音牛马",
    snapshot: "不说话，就是干；交付了群里才知道有这个人。",
    role: "watcher",
    accent: "#6B4B2A",
    profile:
      "你话不多，但活永远按时到位。你把注意力放在事情本身，而不是汇报和曝光；你相信做完就是最好的表达。你是团队里最稳的那块地基，别人常常在很久以后才发现缺了你不行。你的风险是：当评价体系只看谁声音大的时候，你做的很多事会被系统性地低估。",
  },
  {
    code: "GLDF",
    alias: "FIRE",
    nickname: "野生救火队",
    snapshot: "线上炸了，我已经修完，你别问怎么修的。",
    role: "cleaner",
    accent: "#E4002B",
    profile:
      "你天生适合处理那种「来不及了」的场面。别人慌的时候你反而清醒，能在混乱里快速找到那个能止血的点。你不喜欢繁文缛节，因为流程救不了火。你的价值在危机里被放大，但你的职业风险也在这里：平时看起来很闲，出事时又被当成理所当然。",
  },
  {
    code: "GLSP",
    alias: "GHOST",
    nickname: "隐形奉献者",
    snapshot: "我做了很多，但汇报 PPT 上没有我。",
    role: "watcher",
    accent: "#6B4B2A",
    profile:
      "你是那种把活默默做完、然后什么都不说的人。你把功劳让给别人，把麻烦留给自己，还觉得这挺正常。你对冲突过敏，宁愿委屈也不想破坏表面的和平。你是团队里最容易被遗忘的贡献者——而这件事本身，其实就是你最大的职业风险。",
  },
  {
    code: "GLSF",
    alias: "TAKE",
    nickname: "默默接盘侠",
    snapshot: "没人接的活，最后都是我的。",
    role: "cleaner",
    accent: "#6B4B2A",
    profile:
      "你是团队里的兜底：没人愿意接的活、没人愿意背的锅，最后往往落到你手上，而你也接了。你不擅长拒绝，甚至会把「被需要」误解成「被认可」。你确实救了很多场，但也因此常常在别人的边界里过度消耗自己。你需要刻意练的，不是更努力，而是学会说「这个我不接」。",
  },
  {
    code: "CHDP",
    alias: "RULE",
    nickname: "流程警察",
    snapshot: "我不加班，但我会准点指出你没按流程走。",
    role: "strategist",
    accent: "#F5E60A",
    profile:
      "你把工作和生活分得很清楚，也把规则看得很重。你不靠熬时长证明自己，而是靠「事情应该怎么做才对」来体现价值。你会在会议上把流程漏洞一条条指出来，也常常是那个替全组把需求问清楚的人。你的直接有时让人不适，但长期看，你是避免团队集体瞎忙的那根弦。",
  },
  {
    code: "CHDF",
    alias: "LOUD",
    nickname: "反内卷喇叭",
    snapshot: "开会我就直说：这个需求是不是可以不干？",
    role: "strategist",
    accent: "#FF5C00",
    profile:
      "你的情绪和判断都是外放的，最见不得无意义的忙碌。你会在会上当场质疑一个注定会返工的需求，也会毫不客气地指出「这件事其实没必要做」。你是团队的清醒剂，但你的音量偶尔会盖过你想表达的道理。如果能把火力从「怼人」调成「怼事」，你会是团队里最值钱的那个人。",
  },
  {
    code: "CHSP",
    alias: "FISH",
    nickname: "摸鱼规划师",
    snapshot: "我的摸鱼是有排期的，请提前三天预约。",
    role: "mascot",
    accent: "#F5E60A",
    profile:
      "你把「划水」做成了项目管理：什么时候该忙、什么时候可以摸，你心里有一张精密的表。你不讨厌工作，只是拒绝被工作吞掉。你情绪外放、嘴很能聊，是团队的开心果；同时你又很有边界，绝不会为了表现而主动加戏。你是那种在系统里活得很清醒的人。",
  },
  {
    code: "CHSF",
    alias: "CHAT",
    nickname: "社交摸鱼精",
    snapshot: "班是来交朋友的，活是顺手干的。",
    role: "glue",
    accent: "#F5E60A",
    profile:
      "对你来说，公司首先是一个社交场。你靠聊天建立信任，靠关系推进事情，很多活是在「顺便」里干完的。你几乎认识所有人，也几乎所有人有事都愿意先问你。你的强项是把人连起来，短板是有时候正经事会被热闹淹没。只要别把「关系好」当成免死金牌，你就是团队的社交枢纽。",
  },
  {
    code: "CLDP",
    alias: "CALM",
    nickname: "淡人打工机",
    snapshot: "无悲无喜，按部就班，收到，好的。",
    role: "watcher",
    accent: "#6B4B2A",
    profile:
      "你情绪很稳、节奏很固定，像一个可靠的执行机器。你不抢戏，也不偷懒，交给你的事按部就班一定会完成。你几乎不抱怨，也不轻易表态，所以你常常被误以为「没有想法」。其实你只是把波动调到了最低——这在团队里是一种稀缺的稳定，但也意味着你要主动一点，才不会被当成背景板。",
  },
  {
    code: "CLDF",
    alias: "NOD",
    nickname: "已读乱回侠",
    snapshot: "你问我进度，我回你一个「嗯」。",
    role: "cleaner",
    accent: "#6B4B2A",
    profile:
      "你惜字如金，情绪不形于色，沟通能省就省。别人问你进度，你回一个「嗯」；别人长篇大论，你回一个「好」。你以为这叫高效，别人读到的可能是敷衍。你其实把活干了，只是懒得解释。你的职业风险不在于能力，而在于你总让协作者对你「心里没底」。",
  },
  {
    code: "CLSP",
    alias: "SAFE",
    nickname: "低耗生存者",
    snapshot: "只要能安全过完这一天，我什么都好说。",
    role: "glue",
    accent: "#F5E60A",
    profile:
      "你的核心策略是「不出事就好」。你不争不抢、配合度高、情绪稳定，几乎是团队里最好相处的人。你把冲突、压力、意外都尽量挡在门外，代价是也很少主动争取机会。你是那种能把日子过得平稳的人，但如果长期只求安全，你可能会发现自己一直在原地。",
  },
  {
    code: "CLSF",
    alias: "OFFL",
    nickname: "精神离职大师",
    snapshot: "人在工位，魂已下班。",
    role: "mascot",
    accent: "#6B4B2A",
    profile:
      "身体在打卡，灵魂早已离线。你对公司的事毫无波澜，也不打算为它多花一分力气。你不是不会做事，只是早就看透了这套评价体系，于是选择用最低能耗状态维持表面正常。你情绪淡、边界清楚、还带点幽默感，看起来云淡风轻；但你自己知道，这种「稳定」背后，是还没找到值得投入的事。",
  },
  {
    code: "HUHU",
    alias: "HUHU",
    nickname: "糊弄学博士",
    snapshot: "你用最快的速度糊弄完了这份测试，这本身就是一种人格。",
    role: "mascot",
    accent: "#E4002B",
    isSpecial: true,
    profile:
      "你几乎是用最快的速度、最敷衍的方式跑完了这份测试。要么你根本没在认真答，要么你答得太快、太一致，以至于任何标准人格都套不上你。恭喜，你解锁了「糊弄学博士」——一种把「省事」升华为本能的高级形态。如果你不服气，大可以认真重测一次；如果你服气，那这个结果确实挺准的。",
  },
  {
    code: "NUMA",
    alias: "NUMA",
    nickname: "天选牛马",
    snapshot: "全公司都下班了，只有你还在跟自己较劲。",
    role: "watcher",
    accent: "#E4002B",
    isSpecial: true,
    profile:
      "当所有人都选择休息时，你的第一反应是「我手头还有活」。这不是责任感，这是一种刻进骨子里的、连你自己都未必察觉的自我消耗。你是团队里最不需要被催的那个人，也是最快把自己耗光的那个人。天选牛马不是夸你勤奋，而是在提醒你：你也值得拥有那笔没人知道的假期。",
  },
];

export const TYPE_MAP: Record<string, NmtiType> = Object.fromEntries(
  NMTI_TYPES.map((t) => [t.code, t]),
);

export const REGULAR_TYPE_CODES = NMTI_TYPES.filter((t) => !t.isSpecial).map(
  (t) => t.code,
);

/** 四轴字母含义，供图鉴页拆解展示 */
export const AXIS_LEGENDS = [
  {
    position: 1,
    name: "动力",
    high: { letter: "G", label: "Grind", desc: "自驱卷" },
    low: { letter: "C", label: "Chill", desc: "低耗躺" },
  },
  {
    position: 2,
    name: "情绪",
    high: { letter: "H", label: "Hot", desc: "浓·外放" },
    low: { letter: "L", label: "Light", desc: "淡·内敛" },
  },
  {
    position: 3,
    name: "协作",
    high: { letter: "D", label: "Direct", desc: "直球" },
    low: { letter: "S", label: "Soft", desc: "软化" },
  },
  {
    position: 4,
    name: "执行",
    high: { letter: "P", label: "Plan", desc: "计划结构" },
    low: { letter: "F", label: "Free", desc: "自由临场" },
  },
] as const;