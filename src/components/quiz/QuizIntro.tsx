"use client";

import { DISCLAIMER_SHORT } from "@/data/disclaimer";

type Props = {
  onStart: () => void;
};

const RULES = [
  "一共 32 道题，大约 3–5 分钟。",
  "题序每次随机，没有标准答案。",
  "凭第一反应作答，别过度思考。",
  "算完全在本地进行，答案不会上传。",
];

export function QuizIntro({ onStart }: Props) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <span className="sticker">开始前，先读 4 条</span>
      <h1 className="mt-6 font-display text-4xl font-black leading-tight sm:text-5xl">
        测出你的牛马型号
      </h1>
      <p className="mt-4 leading-relaxed text-cattle">
        答完题，你会拿到一个 NMTI 码、一份职业说明书，以及 4 个当下最流行的标签。
      </p>

      <ul className="mt-8 grid gap-3">
        {RULES.map((rule, index) => (
          <li key={rule} className="nmti-card-flat flex items-center gap-4 px-4 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-warn font-mono text-sm font-black">
              {index + 1}
            </span>
            <span className="font-bold leading-snug">{rule}</span>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onStart} className="nmti-btn-primary mt-8 w-full text-lg">
        我准备好了，开始
      </button>

      <p className="mt-4 text-center text-xs text-cattle">{DISCLAIMER_SHORT}</p>
    </div>
  );
}