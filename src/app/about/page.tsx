import Link from "next/link";
import { SITE } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "关于",
  description: "NMTI 是一个职场视角的趣味人格自测，以及你的数据存在哪。",
  path: "/about",
  keywords: ["NMTI 关于", "牛马人格测试 隐私", "职场人格自测 说明"],
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <h1 className="nmti-section-title">关于 NMTI</h1>
      <p className="mt-4 text-lg leading-relaxed text-cattle">
        {SITE.name}（{SITE.fullName}）是一个职场视角的趣味人格自测：一个玩笑，不做任何诊断，
        也别拿它当招聘、晋升、绩效的依据。
      </p>

      <section className="mt-10">
        <h2 className="nmti-section-title">你的数据在哪</h2>
        <p className="mt-3 leading-relaxed text-cattle">
          数据只存在你自己设备上：答题记录关掉页面就没，结果和团队信息留在本机浏览器；
          分享用的 NMTI 码写在链接里，不会上传。整站没有后端，开着飞行模式也能测。
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/quiz" className="nmti-btn-primary">
          现在开始测
        </Link>
        <Link href="/team" className="nmti-btn-ghost">
          团队说明书
        </Link>
      </div>
    </div>
  );
}
