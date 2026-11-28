import type { Metadata } from "next";
import { TeamBuilder } from "@/components/team/TeamBuilder";

export const metadata: Metadata = {
  title: "团队说明书",
  description:
    "把同事的 NMTI 码粘进来，拼出一份团队说明书：谁是什么角色、怎么搭、雷区在哪。数据只留在浏览器。",
  robots: { index: false, follow: false },
};

export default function TeamPage() {
  return <TeamBuilder />;
}