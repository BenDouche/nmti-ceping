import Link from "next/link";
import type { Metadata } from "next";
import { SITE, SITE_URL } from "@/lib/constants";

// 首页自身补全 canonical / OpenGraph / Twitter（此前只继承 layout 的 title+description，
// 缺少 canonical 与社交卡片信息）。标题用 absolute 避免被 layout 的 title 模板二次拼接。
export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  keywords: [...SITE.keywords],
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: SITE_URL,
    siteName: SITE.name,
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

const STEPS = [
  {
    n: "01",
    title: "答 32 道题",
    body: "5 点量表，3–5 分钟。题序每次随机，没有标准答案，怎么想就怎么点。",
  },
  {
    n: "02",
    title: "拿到你的 NMTI 码",
    body: "15 个维度算出一个四字母类型码、一个扎心快照，外加 4 个当下最流行的标签。",
  },
  {
    n: "03",
    title: "生成职业说明书",
    body: "沟通偏好、高效协作方式、反馈方式、雷区底线、能量补给——一份可以甩给同事的说明书。",
  },
  {
    n: "04",
    title: "分享给同事",
    body: "下载海报，或把 NMTI 码发进群。同事粘贴各自的码，就能合成一份团队说明书。",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-16 sm:py-24">
        <span className="sticker">纯娱乐 · 免费 · 免注册</span>
        <h1 className="mt-6 font-display text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl">
          你是哪种
          <br />
          职场牛马？
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cattle">
          {SITE.name}（{SITE.fullName}）是一个职场视角的人格自测。答完 32 道题，
          你会得到一份带流行标签的「职业说明书」——它能告诉同事：怎么跟你说话、
          怎么跟你协作、以及千万别踩哪根线。
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/quiz" className="nmti-btn-primary text-lg">
            开始测我的牛马型号
          </Link>
          <Link href="/types" className="nmti-btn-ghost text-lg">
            先看看 18 种人格
          </Link>
        </div>
        <p className="mt-6 text-sm text-cattle">
          所有计算都在你的浏览器里完成，答案不会上传到任何服务器。
        </p>
      </section>

      <section className="pb-16">
        <p className="nmti-label">How it works</p>
        <h2 className="nmti-section-title mt-2">四步，从答题到分享</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {STEPS.map((s) => (
            <div key={s.n} className="nmti-card p-6">
              <p className="font-mono text-2xl font-bold text-alert">{s.n}</p>
              <h3 className="mt-3 font-display text-xl font-black">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-cattle">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="nmti-card mb-16 bg-warn p-8 text-center">
        <h2 className="font-display text-3xl font-black">
          3 分钟后，你会知道自己是谁
        </h2>
        <p className="mt-3 text-cattle">
          也可能测出「糊弄学博士」——如果你敷衍它的话。
        </p>
        <Link href="/quiz" className="nmti-btn-ghost mt-6 text-lg">
          现在开始
        </Link>
      </section>
    </div>
  );
}