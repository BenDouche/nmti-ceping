import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "你的职业说明书",
  description:
    "你的 NMTI 结果：18 型牛马人格、15 维画像、4 个流行标签，以及一份可以甩给同事的职业说明书。",
  robots: { index: false, follow: false },
};

export default function ResultPage() {
  return <ResultView />;
}