import type { Metadata } from "next";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "开始测你的牛马型号",
  description:
    "32 道题，3–5 分钟，测出你的 NMTI 码、18 型牛马人格与一份可甩给同事的职业说明书。免费、免注册，答案只留在本地。",
  path: "/quiz",
  keywords: ["牛马人格测试", "NMTI 测试题", "职场人格问卷", "打工人人格测试"],
});

export default function QuizPage() {
  return <QuizRunner />;
}