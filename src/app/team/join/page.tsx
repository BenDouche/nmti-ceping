import type { Metadata } from "next";
import { TeamJoin } from "@/components/team/TeamJoin";

export const metadata: Metadata = {
  title: "加入团队说明书",
  description: "打开分享链接，把这支队伍加进你自己的 NMTI 团队说明书。",
  robots: { index: false, follow: false },
};

export default function TeamJoinPage() {
  return <TeamJoin />;
}