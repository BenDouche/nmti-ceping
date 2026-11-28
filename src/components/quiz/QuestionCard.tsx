"use client";

import { CLUSTER_MAP } from "@/data/clusters";
import { DIMENSION_MAP } from "@/data/dimensions";
import type { Question } from "@/data/questions";
import { ChoiceCard } from "./ChoiceCard";
import { LikertScale } from "./LikertScale";

type Props = {
  question: Question;
  value?: number | string;
  onSelect: (value: number | string) => void;
};

function questionTag(question: Question): string {
  if (question.kind === "choice") return "彩蛋题";
  const dim = DIMENSION_MAP[question.dimension];
  const cluster = CLUSTER_MAP[dim.cluster];
  return `${cluster.code} · ${cluster.name}`;
}

export function QuestionCard({ question, value, onSelect }: Props) {
  return (
    <div className="nmti-card p-6 sm:p-8">
      <span className="nmti-chip">{questionTag(question)}</span>
      <h2 className="mt-5 font-display text-2xl font-black leading-snug sm:text-3xl">
        {question.text}
      </h2>
      <div className="mt-6">
        {question.kind === "likert" ? (
          <LikertScale
            value={typeof value === "number" ? value : undefined}
            onSelect={onSelect}
          />
        ) : (
          <ChoiceCard
            question={question}
            value={typeof value === "string" ? value : undefined}
            onSelect={onSelect}
          />
        )}
      </div>
    </div>
  );
}