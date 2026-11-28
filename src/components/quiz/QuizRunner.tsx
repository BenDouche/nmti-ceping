"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTION_MAP } from "@/data/questions";
import { evaluateAnswers } from "@/lib/quiz/matching";
import { visibleOrder } from "@/lib/quiz/shuffle";
import { useQuizStore } from "@/lib/store/quiz-store";
import { useResultStore } from "@/lib/store/result-store";
import { QuizIntro } from "./QuizIntro";
import { QuizProgress } from "./QuizProgress";
import { QuestionCard } from "./QuestionCard";
import { ResumePrompt } from "./ResumePrompt";

/** 选中后停顿一下再翻页，让用户看到自己点了什么 */
const ADVANCE_DELAY = 180;

export function QuizRunner() {
  const router = useRouter();

  const hydrated = useQuizStore((s) => s.hydrated);
  const order = useQuizStore((s) => s.order);
  const answers = useQuizStore((s) => s.answers);
  const cursor = useQuizStore((s) => s.cursor);
  const hydrate = useQuizStore((s) => s.hydrate);
  const start = useQuizStore((s) => s.start);
  const answerAndAdvance = useQuizStore((s) => s.answerAndAdvance);
  const goTo = useQuizStore((s) => s.goTo);
  const reset = useQuizStore((s) => s.reset);
  const saveResult = useResultStore((s) => s.save);

  const [decision, setDecision] = useState<"idle" | "ask" | "go">("idle");
  const [finishing, setFinishing] = useState(false);
  const [pending, setPending] = useState<number | string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    hydrate();
    const state = useQuizStore.getState();
    setDecision(state.order.length > 0 && state.cursor > 0 ? "ask" : "go");
  }, [hydrate]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const visible = useMemo(() => visibleOrder(order, answers), [order, answers]);
  const total = visible.length;
  const safeCursor = total > 0 ? Math.min(cursor, total - 1) : 0;
  const currentId = visible[safeCursor];
  const current = currentId ? QUESTION_MAP[currentId] : undefined;

  useEffect(() => {
    if (!finishing) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [safeCursor, finishing]);

  const finish = useCallback(
    (finalAnswers: Record<string, number | string>) => {
      setFinishing(true);
      const state = useQuizStore.getState();
      const result = evaluateAnswers({
        answers: finalAnswers,
        durationMs: Date.now() - (state.startedAt || Date.now()),
        hour: new Date().getHours(),
      });
      saveResult(result);
      reset();
      router.push("/result");
    },
    [saveResult, reset, router],
  );

  const handleSelect = useCallback(
    (value: number | string) => {
      if (!currentId || timerRef.current !== null) return;
      setPending(value);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        const merged = { ...useQuizStore.getState().answers, [currentId]: value };
        const nextVisible = visibleOrder(order, merged);
        const nextCursor = safeCursor + 1;
        answerAndAdvance(currentId, value, nextCursor);
        setPending(null);
        if (nextCursor >= nextVisible.length) finish(merged);
      }, ADVANCE_DELAY);
    },
    [currentId, safeCursor, order, answerAndAdvance, finish],
  );

  const handleBack = useCallback(() => {
    if (timerRef.current !== null) return;
    goTo(safeCursor - 1);
  }, [goTo, safeCursor]);

  const handleStart = useCallback(() => {
    start();
    setDecision("go");
  }, [start]);

  const handleRestart = useCallback(() => {
    reset();
    start();
    setDecision("go");
  }, [reset, start]);

  if (finishing) {
    return (
      <div className="mx-auto min-h-[60vh] max-w-2xl px-4 py-24 text-center">
        <span className="sticker">计算中</span>
        <h1 className="mt-6 font-display text-3xl font-black">
          正在生成你的职业说明书…
        </h1>
        <p className="mt-3 text-cattle">马上就好，别刷新。</p>
      </div>
    );
  }

  // 首屏先渲染静态介绍页：它不读 storage，SSR 与首次客户端渲染一致，
  // 因此不会产生 hydration mismatch，也避免了「占位→内容」的布局跳动与偏晚的 LCP。
  if (!hydrated) {
    return <QuizIntro onStart={() => undefined} />;
  }

  if (decision === "idle") {
    return (
      <div className="mx-auto min-h-[60vh] max-w-2xl px-4 py-24 text-center text-cattle">
        正在准备题目…
      </div>
    );
  }

  if (decision === "ask") {
    return (
      <ResumePrompt
        answered={Object.keys(answers).length}
        total={total}
        onContinue={() => setDecision("go")}
        onRestart={handleRestart}
      />
    );
  }

  if (order.length === 0 || !current || !currentId) {
    return <QuizIntro onStart={handleStart} />;
  }

  const isLast = safeCursor >= total - 1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <QuizProgress answered={Object.keys(answers).length} total={total} />
      <div className="mt-6">
        <QuestionCard
          question={current}
          value={pending ?? answers[currentId]}
          onSelect={handleSelect}
        />
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          disabled={safeCursor === 0}
          className="nmti-btn-ghost text-sm"
        >
          ← 上一题
        </button>
        <span className="nmti-label text-right">
          {isLast ? "最后一题，选完出结果" : "选一个，自动进入下一题"}
        </span>
      </div>
    </div>
  );
}