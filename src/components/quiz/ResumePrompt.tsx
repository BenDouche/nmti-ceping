"use client";

type Props = {
  answered: number;
  total: number;
  onContinue: () => void;
  onRestart: () => void;
};

export function ResumePrompt({ answered, total, onContinue, onRestart }: Props) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <div className="nmti-card bg-warn p-8">
        <span className="nmti-label">发现未完成的作答</span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-4xl">
          你上次还没答完
        </h1>
        <p className="mt-4 font-bold">
          已经答了 <span className="font-mono text-2xl">{answered}</span> 题，
          一共 {total} 题。
        </p>
        <p className="mt-2 text-sm text-cattle">
          接着答会保留之前的答案；重新开始会清空进度，换一套新的题序。
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onContinue} className="nmti-btn-ghost flex-1 text-lg">
            继续答
          </button>
          <button type="button" onClick={onRestart} className="nmti-btn-ghost flex-1 text-lg">
            重新开始
          </button>
        </div>
      </div>
    </div>
  );
}