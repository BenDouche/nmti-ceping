import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CLUSTER_MAP } from "@/data/clusters";
import { DIMENSIONS, DIMENSION_MAP } from "@/data/dimensions";
import { buildMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return DIMENSIONS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const dim = DIMENSION_MAP[id as keyof typeof DIMENSION_MAP];
  if (!dim) {
    return buildMetadata({ title: "未找到该维度", path: `/dimensions/${id}` });
  }
  return buildMetadata({
    title: `${dim.name} · ${CLUSTER_MAP[dim.cluster].name}`,
    description: `${dim.summary} 高分：${dim.high} 低分：${dim.low}`,
    path: `/dimensions/${dim.id}`,
    keywords: [dim.name, CLUSTER_MAP[dim.cluster].name, "牛马人格", "职场维度"],
  });
}

export default async function DimensionPage({ params }: PageProps) {
  const { id } = await params;
  const dim = DIMENSION_MAP[id as keyof typeof DIMENSION_MAP];
  if (!dim) notFound();

  const cluster = CLUSTER_MAP[dim.cluster];
  const siblings = DIMENSIONS.filter(
    (d) => d.cluster === dim.cluster && d.id !== dim.id,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/types" className="text-sm font-bold text-cattle hover:underline">
        ← 返回图鉴
      </Link>

      <header className="nmti-card mt-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="sticker">
            {cluster.code} {cluster.name}
          </span>
          <span className="nmti-chip bg-paper text-xs">
            {dim.inAxis ? "参与类型码计算" : "驱动标签与说明书"}
          </span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">
          {dim.name}
        </h1>
        <p className="mt-3 leading-relaxed text-cattle">{dim.summary}</p>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-cattle">
          {dim.id}
        </p>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="nmti-card bg-warn p-6">
          <p className="nmti-label">高分 ≥ 4.2</p>
          <h2 className="mt-2 font-display text-xl font-black">在职场是什么样</h2>
          <p className="mt-3 leading-relaxed">{dim.high}</p>
        </div>
        <div className="nmti-card-flat p-6">
          <p className="nmti-label">低分 ≤ 1.8</p>
          <h2 className="mt-2 font-display text-xl font-black">在职场是什么样</h2>
          <p className="mt-3 leading-relaxed text-cattle">{dim.low}</p>
        </div>
      </section>

      <section className="nmti-card mt-6 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-black">同一簇里的其他维度</h2>
        <p className="mt-2 text-sm text-cattle">{cluster.summary}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {siblings.map((s) => (
            <Link
              key={s.id}
              href={`/dimensions/${s.id}`}
              className="nmti-card-flat block p-4 hover:bg-paper"
            >
              <p className="font-display text-lg font-black">{s.name}</p>
              <p className="mt-1 text-sm text-cattle">{s.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="nmti-card mt-8 bg-warn p-8 text-center">
        <h2 className="font-display text-2xl font-black">
          想知道你的这一维打几分？
        </h2>
        <Link href="/quiz" className="nmti-btn-ghost mt-5 text-lg">
          开始测我的牛马型号
        </Link>
      </section>
    </div>
  );
}