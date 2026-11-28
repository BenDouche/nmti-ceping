"use client";

import { LIKERT_LABELS } from "@/lib/constants";

type Props = {
  value?: number;
  onSelect: (value: number) => void;
};

export function LikertScale({ value, onSelect }: Props) {
  return (
    <div role="group" aria-label="选择一个最符合你的选项" className="grid gap-3 sm:grid-cols-5">
      {LIKERT_LABELS.map((label, index) => {
        const score = index + 1;
        const active = value === score;
        return (
          <button
            key={score}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(score)}
            className={`nmti-card flex flex-row items-center gap-3 px-4 py-3 text-left sm:flex-col sm:gap-2 sm:px-3 sm:py-5 sm:text-center ${
              active ? "bg-warn" : "hover:bg-paper"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-white font-mono text-base font-black sm:h-10 sm:w-10 sm:text-lg">
              {score}
            </span>
            <span className="text-sm font-bold leading-snug">{label}</span>
          </button>
        );
      })}
    </div>
  );
}