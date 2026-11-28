"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_URL } from "@/lib/constants";
import type { NmtiResult } from "@/lib/quiz/result";

export function ShareBar({ result }: { result: NmtiResult }) {
  const [copied, setCopied] = useState(false);
  const tags = result.tags.map((tag) => tag.label).join(" / ");
  const text = `我测出 ${result.code}「${result.nickname}」${
    tags ? `，标签：${tags}` : ""
  }。你是哪种牛马？→ ${SITE_URL}/quiz`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* 剪贴板不可用（无 HTTPS / 无权限）时静默失败 */
    }
  }

  return (
    <div className="nmti-card bg-warn p-6">
      <p className="nmti-label">分享出去</p>
      <p className="mt-2 text-sm leading-relaxed break-words">{text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={handleCopy} className="nmti-btn-ghost">
          {copied ? "已复制 ✓" : "复制文案"}
        </button>
        <Link href="/poster" className="nmti-btn-ghost">
          生成海报
        </Link>
        <Link href="/team" className="nmti-btn-ghost">
          拉同事组队
        </Link>
      </div>
    </div>
  );
}