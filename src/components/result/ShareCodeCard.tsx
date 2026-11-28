"use client";

import { useState } from "react";
import type { NmtiResult } from "@/lib/quiz/result";
import { resultToCode } from "@/lib/share/nmti-code";

/** 结果页的「我的 NMTI 码」卡片：把码发给同事即可组队 */
export function ShareCodeCard({ result }: { result: NmtiResult }) {
  const [copied, setCopied] = useState(false);
  const code = resultToCode(result);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* 剪贴板不可用时静默失败，用户可手动选中 */
    }
  }

  return (
    <div className="nmti-card p-6">
      <p className="nmti-label">我的 NMTI 码</p>
      <p className="mt-2 text-sm leading-relaxed text-cattle">
        把这个码发给同事，他们就能把你加进「团队说明书」。码里只有你的类型和 15 维分数，不含任何身份信息。
      </p>
      <div className="mt-3 flex items-stretch gap-2">
        <code
          className="min-w-0 flex-1 select-all overflow-x-auto whitespace-nowrap border-2 border-ink bg-paper px-3 py-2 font-mono text-xs"
          aria-label="NMTI 码"
        >
          {code}
        </code>
        <button type="button" onClick={handleCopy} className="nmti-btn-ghost shrink-0 px-4 py-2 text-sm">
          {copied ? "已复制 ✓" : "复制"}
        </button>
      </div>
    </div>
  );
}