import Link from "next/link";
import { SITE, SITE_URL } from "@/lib/constants";
import { QRCodeBlock } from "@/components/poster/QRCodeBlock";
import { NmtiWordmark } from "./NmtiLogo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-2 border-ink bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-md">
            <NmtiWordmark className="h-9 w-auto" />
            <p className="mt-2 text-cattle">{SITE.fullName} · {SITE.tagline}</p>
            <p className="mt-3 leading-relaxed text-cattle">
              图个乐，别当真。不构成招聘、晋升等职场决策依据。
            </p>
          </div>
          <nav className="flex flex-col gap-2 font-bold">
            <Link href="/quiz" className="hover:underline">
              开始自测
            </Link>
            <Link href="/types" className="hover:underline">
              人格图鉴
            </Link>
            <Link href="/team" className="hover:underline">
              团队说明书
            </Link>
            <Link href="/about" className="hover:underline">
              关于与方法论
            </Link>
          </nav>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-4 text-xs text-cattle">
          <span>© {new Date().getFullYear()} NMTI · 纯本地运行，答案不离开你的设备</span>
          <div className="flex items-center gap-3">
            <span>扫码打开</span>
            {/* 用当前访问域名生成，本地与线上都能扫到真实地址 */}
            <span className="border-2 border-ink">
              <QRCodeBlock value={SITE_URL} useCurrentOrigin size={80} />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}