"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useResultStore } from "@/lib/store/result-store";
import { useManualStore } from "@/lib/store/manual-store";
import { applyDraft, manualToMarkdown } from "@/lib/quiz/manual-edit";
import type { ManualSection } from "@/lib/quiz/result";
import { CompatibilityList } from "./CompatibilityList";
import { DimensionBars } from "./DimensionBars";
import { ManualView } from "./ManualView";
import { RadarChart } from "./RadarChart";
import { ResultHero } from "./ResultHero";
import { ResultHistoryTimeline } from "./ResultHistoryTimeline";
import { ShadowCodeCard } from "./ShadowCodeCard";
import { ShareBar } from "./ShareBar";
import { ShareCodeCard } from "./ShareCodeCard";
import { TypeDexProgress } from "@/components/types/TypeDexProgress";
import { PosterPrewarm } from "@/components/poster/PosterPrewarm";
import { posterDraftFingerprint } from "@/lib/poster/poster-cache";

export function ResultView() {
  const router = useRouter();
  const hydrated = useResultStore((s) => s.hydrated);
  const result = useResultStore((s) => s.current);
  const history = useResultStore((s) => s.history);
  const hydrate = useResultStore((s) => s.hydrate);
  const manualDraft = useManualStore((s) => s.draft);
  const hydrateManual = useManualStore((s) => s.hydrate);
  const saveManual = useManualStore((s) => s.save);
  const resetManual = useManualStore((s) => s.reset);
  const [editing, setEditing] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  useEffect(() => {
    hydrate();
    hydrateManual();
  }, [hydrate, hydrateManual]);

  useEffect(() => {
    if (hydrated && !result) router.replace("/quiz");
  }, [hydrated, result, router]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        正在读取你的结果…
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        还没有结果，正在带你去测试…
      </div>
    );
  }

  const res = result;
  const manualSections = res.manual.filter((s) => s.id !== "compatibility");
  const draft = manualDraft?.code === res.code ? manualDraft : null;
  const resolvedSections = applyDraft(manualSections, draft);
  /** 海报预渲染的缓存指纹：草稿一变即换 key，预渲染组件整体重来一遍 */
  const posterFingerprint = posterDraftFingerprint(res.code, draft);

  function handleManualChange(next: ManualSection[]) {
    saveManual({
      version: 1,
      code: res.code,
      editedAt: Date.now(),
      sections: next,
    });
  }

  function handleResetManual() {
    resetManual();
    setEditing(false);
  }

  async function handleCopyManual() {
    try {
      await navigator.clipboard.writeText(
        manualToMarkdown(
          resolvedSections,
          `${res.code} ${res.nickname} · NMTI 职业说明书`,
        ),
      );
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      /* 剪贴板不可用（无 HTTPS / 无权限）时静默失败 */
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <ResultHero result={result} />

      {result.shadowCode ? (
        <div className="mt-5">
          <ShadowCodeCard
            code={result.shadowCode}
            alias={result.shadowAlias}
            nickname={result.shadowNickname}
          />
        </div>
      ) : null}

      {result.isFallback ? (
        <div className="nmti-card mt-5 p-6">
          <p className="font-bold">这份结果是「糊弄学博士」，所以没有说明书。</p>
          <p className="mt-2 text-cattle">
            想拿到一份真正的职业说明书？认真重测一次，它就在那儿等着你。
          </p>
          <Link href="/quiz" className="nmti-btn-primary mt-4">
            认真重测
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-8">
            <p className="nmti-label">15 维画像</p>
            <h2 className="nmti-section-title mt-2">你的牛马雷达</h2>
            <div className="nmti-card mt-6 flex justify-center p-6">
              <RadarChart scores={result.dimScores} />
            </div>
            <div className="mt-6">
              <DimensionBars scores={result.dimScores} />
            </div>
          </section>

          <section className="mt-10">
            <p className="nmti-label">职业说明书</p>
            <h2 className="nmti-section-title mt-2">How to work with me</h2>
            <p className="mt-3 leading-relaxed text-cattle">
              这份说明书是自动生成的初稿，你可以改成自己的话，再发给同事。
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="nmti-btn-primary"
              >
                {editing ? "完成编辑" : "编辑说明书"}
              </button>
              <button
                type="button"
                onClick={handleResetManual}
                disabled={!draft}
                className="nmti-btn-ghost"
              >
                恢复默认
              </button>
              <button
                type="button"
                onClick={handleCopyManual}
                className="nmti-btn-ghost"
              >
                {copiedMd ? "已复制 ✓" : "复制纯文本说明书"}
              </button>
              <Link href="/poster" className="nmti-btn-ghost">
                生成说明书海报
              </Link>
            </div>
            <div className="mt-6">
              <ManualView
                sections={resolvedSections}
                editable={editing}
                onChange={handleManualChange}
              />
            </div>
          </section>

          <section className="mt-10">
            <p className="nmti-label">最佳搭档</p>
            <h2 className="nmti-section-title mt-2">谁跟你最合拍</h2>
            <div className="mt-6">
              <CompatibilityList entries={result.compatibility} />
            </div>
          </section>
        </>
      )}

      <div className="mt-10">
        <TypeDexProgress />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5">
        <ShareCodeCard result={result} />
        <ShareBar result={result} />
        <ResultHistoryTimeline history={history} />
      </div>

      {/* 后台预渲染海报：空闲时串行出图，用户进分享页即可直接保存/分享 */}
      <PosterPrewarm
        key={`${res.code}:${posterFingerprint}`}
        result={result}
        sections={resolvedSections}
        fingerprint={posterFingerprint}
      />
    </div>
  );
}