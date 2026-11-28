"use client";

type Props = {
  /** 已完成的题数：进度按「已完成 / 总题数」推进，回看上一题不会倒退 */
  answered: number;
  total: number;
};

export function QuizProgress({ answered, total }: Props) {
  const pct = total > 0 ? Math.min(100, Math.round((answered / total) * 100)) : 0;
  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between">
        <span className="nmti-label">Progress</span>
        <span className="font-mono text-sm font-bold">
          已完成 {answered} / {total}
        </span>
      </div>
      <div
        className="mt-2 h-3 w-full border-2 border-ink bg-white"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
        aria-label={`已完成 ${answered} / ${total} 题`}
      >
        <div
          className="h-full bg-alert transition-[width] duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}