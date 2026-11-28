import type { Metadata } from "next";
import { PosterPreview } from "@/components/poster/PosterPreview";

export const metadata: Metadata = {
  title: "生成分享海报",
  description: "把你的 NMTI 结果生成一张可下载、可分享的高清海报。",
  robots: { index: false, follow: false },
};

export default function PosterPage() {
  return <PosterPreview />;
}