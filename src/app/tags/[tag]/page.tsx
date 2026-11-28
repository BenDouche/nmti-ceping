import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BUCKET_LABELS, TAGS, TAG_MAP } from "@/data/tags";
import { buildMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ tag: string }> };

export function generateStaticParams() {
  return TAGS.map((t) => ({ tag: t.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const hit = TAG_MAP[tag];
  if (!hit) return buildMetadata({ title: "未找到该标签", path: `/tags/${tag}` });
  return buildMetadata({
    title: `#${hit.label} · ${BUCKET_LABELS[hit.bucket]}标签`,
    description: hit.blurb,
    path: `/tags/${hit.id}`,
    keywords: [hit.label, `${hit.label}是什么意思`, "牛马标签", "职场黑话"],
  });
}

export default async function TagPage({ params }: PageProps) {
  const { tag } = await params;
  const hit = TAG_MAP[tag];
  if (!hit) notFound();

  const bucketLabel = BUCKET_LABELS[hit.bucket];
  const related = TAGS.filter((t) => t.bucket === hit.bucket && t.id !== hit.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/types" className="text-sm font-bold text-cattle hover:underline">
        ← 返回图鉴
      </Link>

      <header className="nmti-card mt-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={hit.rare ? "sticker bg-hot text-white" : "sticker"}>
            {hit.rare ? "稀有标签" : `${bucketLabel}类标签`}
          </span>
          <span className="nmti-chip bg-paper font-mono text-xs">#{hit.id}</span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">
          #{hit.label}
        </h1>
        <p className="mt-4 leading-relaxed text-cattle">{hit.blurb}</p>
      </header>

      <section className="nmti-card mt-6 p-6 sm:p-8">
        <p className="nmti-label">How to get it</p>
        <h2 className="mt-2 font-display text-2xl font-black">怎么会被打上这个标签</h2>
        <p className="mt-3 leading-relaxed text-cattle">
          {hit.rare
            ? "这是一个稀有标签，不受配额限制——只要命中条件，它就一定会出现在你的结果里。"
            : `结果引擎在「${bucketLabel}类」里按优先级挑选标签，「#${hit.label}」会在你的作答特征命中它时出现。`}
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl font-black">
          同一类的其他{bucketLabel}标签
        </h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {related.map((t) => (
            <Link key={t.id} href={`/tags/${t.id}`} className="nmti-tag bg-white hover:bg-paper">
              #{t.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="nmti-card mt-8 bg-warn p-8 text-center">
        <h2 className="font-display text-2xl font-black">
          想知道你会被打上哪些标签？
        </h2>
        <p className="mt-2 text-cattle">结果页会给你 4 个当下最流行的标签。</p>
        <Link href="/quiz" className="nmti-btn-ghost mt-5 text-lg">
          开始测我的牛马型号
        </Link>
      </section>
    </div>
  );
}