"use client";

import type { NmtiResult } from "@/lib/quiz/result";

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return "—";
  }
}

/** 结果历史时间线：强复访钩子，同时回应「结果会变」的设计声明 */
export function ResultHistoryTimeline({ history }: { history: NmtiResult[] }) {
  if (history.length <= 1) return null;

  return (
    <section className="nmti-card p-6">
      <p className="nmti-label">结果时间线</p>
      <h2 className="mt-2 font-display text-xl font-black">你的结果在变</h2>
      <p className="mt-1 text-sm leading-relaxed text-cattle">
        今天测出 BEAST，下周可能测出 OFFL——这不是 bug，这是设计。
      </p>
      <ol className="mt-4 grid gap-3">
        {history.map((h, i) => (
          <li key={h.completedAt} className="flex flex-wrap items-center gap-3">
            <span className="w-24 shrink-0 font-mono text-xs text-cattle">
              {formatDate(h.completedAt)}
            </span>
            <span className="font-mono font-black">{h.code}</span>
            <span className="font-bold">{h.nickname}</span>
            {i === 0 ? <span className="nmti-chip bg-warn text-xs">最近一次</span> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}