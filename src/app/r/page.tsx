import type { Metadata } from "next";
import { ReplayView } from "@/components/share/ReplayView";

export const metadata: Metadata = {
  title: "NMTI 分享回放",
  description: "查看一份通过 NMTI 码分享过来的职业说明书。",
  robots: { index: false, follow: false },
};

export default function ReplayPage() {
  return <ReplayView />;
}