import type { Metadata } from "next";
import { TypeDex } from "@/components/types/TypeDex";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "18 种牛马人格图鉴",
  description:
    "NMTI 的 18 型职场人格全图鉴：16 个常规型 + 2 个特殊型。完成自测或打开分享链接即可点亮对应人格，收集你的图鉴全图。",
  path: "/types",
  keywords: ["牛马人格图鉴", "18 型人格", "职场人格类型", "NMTI 类型"],
});

export default function TypesPage() {
  return <TypeDex />;
}