export const SITE = {
  name: "NMTI",
  fullName: "NiuMa Type Indicator",
  tagline: "牛马类型指标",
  title: "NMTI 牛马人格测试 · 3 分钟测出你的职业说明书",
  description:
    "NMTI（牛马类型指标）是一个纯娱乐的职场人格自测。32 道题，测出你的 18 型牛马人格与流行标签，生成一份可以甩给同事的职业说明书。免费、免注册、数据只留在你自己的浏览器里。",
  keywords: [
    "牛马人格测试",
    "NMTI",
    "职场人格测试",
    "职业说明书",
    "打工人测试",
    "MBTI 平替",
  ],
} as const;

// 生产域名兜底：即使构建时未注入 NEXT_PUBLIC_SITE_URL，也能生成正确的
// canonical / og:url / robots / sitemap，避免回落 localhost 导致搜索引擎抓错地址。
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://nmticeping.cn";

export const STORAGE_KEYS = {
  quiz: "nmti:quiz:v1",
  result: "nmti:result:v1",
  team: "nmti:team:v1",
  manual: "nmti:manual:v1",
} as const;

export const LIKERT_LABELS = [
  "完全不是我",
  "不太像",
  "看情况",
  "挺像的",
  "这就是我本人",
] as const;

export const TOTAL_QUESTIONS = 32;