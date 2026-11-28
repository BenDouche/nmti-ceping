"use client";

import Link from "next/link";
import { useEffect } from "react";
import { NmtiMark } from "@/components/shared/NmtiLogo";

/** 全局错误边界：任何客户端异常都不白屏（本站无埋点，仅复位） */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <NmtiMark className="mx-auto h-12 w-12" />
      <p className="nmti-label mt-6">出错了</p>
      <h1 className="nmti-section-title mt-2">这一步翻车了</h1>
      <p className="mt-4 leading-relaxed text-cattle">
        不是你的问题，也不是你的牛马型号的问题。重试一次通常就好了。
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="nmti-btn-primary">
          重试
        </button>
        <Link href="/" className="nmti-btn-ghost">
          回首页
        </Link>
      </div>
    </div>
  );
}