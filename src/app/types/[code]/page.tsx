import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NMTI_TYPES, TYPE_MAP } from "@/data/types";
import { buildMetadata } from "@/lib/seo";
import { TypeDetail } from "@/components/types/TypeDetail";

type PageProps = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return NMTI_TYPES.map((t) => ({ code: t.code }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const type = TYPE_MAP[code.toUpperCase()];
  if (!type) return buildMetadata({ title: "未找到该人格", path: `/types/${code}` });
  return buildMetadata({
    title: `${type.code} ${type.nickname}（${type.alias}）`,
    description: `${type.snapshot} —— ${type.nickname}的完整职场画像、沟通偏好与最佳搭档，来自 NMTI 牛马人格测试。`,
    path: `/types/${type.code}`,
    keywords: [type.nickname, type.alias, `${type.code} 人格`, "牛马人格"],
  });
}

export default async function TypeDetailPage({ params }: PageProps) {
  const { code } = await params;
  const type = TYPE_MAP[code.toUpperCase()];
  if (!type) notFound();

  // 具体展示由客户端按本机解锁状态决定：默认锁定，解锁后展示完整画像
  return <TypeDetail code={type.code} />;
}