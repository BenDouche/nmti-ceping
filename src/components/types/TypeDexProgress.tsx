"use client";

import Link from "next/link";
import { NMTI_TYPES } from "@/data/types";
import { dexProgress } from "@/lib/dex";
import { useResultStore } from "@/lib/store/result-store";

const ALL_CODES = NMTI_TYPES.map((t) => t.code);

/** 图鉴解锁进度：已解锁数 / 总数 + 进度条 */
export function TypeDexProgress() {
  const hydrated = useResultStore((s) => s.hydrated);
  const unlocked = useResultStore((s) => s.unlocked);
  const progress = dexProgress(hydrated ? unlocked : [], ALL_CODES);

  return (
    <div className="nmti-card bg-warn p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="nmti-label">图鉴解锁进度</p>
        <p className="font-mono text-sm font-black">
          已解锁 {progress.unlocked} / {progress.total}
        </p>
      </div>
      <div
        className="mt-3 h-4 border-2 border-ink bg-white"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.unlocked}
        aria-label="人格图鉴解锁进度"
      >
        <div
          className="h-full bg-hot transition-[width] duration-300"
          style={{ width: `${Math.round(progress.ratio * 100)}%` }}
        />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-cattle">
        完成一次自测，或打开别人分享的结果链接，就会点亮对应的人格图鉴。
      </p>
      <Link href="/types" className="nmti-btn-ghost mt-3 inline-block text-sm">
        去看人格图鉴
      </Link>
    </div>
  );
}