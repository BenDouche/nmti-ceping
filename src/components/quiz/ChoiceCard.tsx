"use client";

import type { ChoiceQuestion } from "@/data/questions";

type Props = {
  question: ChoiceQuestion;
  value?: string;
  onSelect: (key: string) => void;
};

export function ChoiceCard({ question, value, onSelect }: Props) {
  return (
    <div className="grid gap-3">
      {question.options.map((option) => {
        const active = value === option.key;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.key)}
            className={`nmti-card flex items-center gap-4 px-5 py-4 text-left ${
              active ? "bg-warn" : "hover:bg-paper"
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-white font-mono text-lg font-black">
              {option.key}
            </span>
            <span className="font-bold leading-snug">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}