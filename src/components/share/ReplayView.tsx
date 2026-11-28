"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DimensionBars } from "@/components/result/DimensionBars";
import { RadarChart } from "@/components/result/RadarChart";
import { ResultHero } from "@/components/result/ResultHero";
import {
  codeToMember,
  memberToResult,
  type NmtiMember,
} from "@/lib/share/nmti-code";
import { teamJoinHash } from "@/lib/share/url";
import { useResultStore } from "@/lib/store/result-store";

type State =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; error: string }
  | { status: "ok"; member: NmtiMember; code: string };

export function ReplayView() {
  const [state, setState] = useState<State>({ status: "loading" });
  const hydrateResults = useResultStore((s) => s.hydrate);
  const unlock = useResultStore((s) => s.unlock);

  useEffect(() => {
    // 先同步恢复已解锁列表，再解锁本次分享的图鉴，避免覆盖历史记录
    hydrateResults();
    const rawHash = window.location.hash.replace(/^#/, "");
    if (!rawHash) {
      setState({ status: "empty" });
      return;
    }
    let hash = rawHash;
    try {
      hash = decodeURIComponent(rawHash);
    } catch {
      hash = rawHash;
    }
    const decoded = codeToMember(hash);
    if (!decoded.ok) {
      setState({ status: "error", error: decoded.error });
      return;
    }
    // 场景二：打开他人分享的结果链接 → 解锁对应人格图鉴
    unlock(decoded.member.code);
    setState({ status: "ok", member: decoded.member, code: hash });
  }, [hydrateResults, unlock]);

  if (state.status === "loading") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        正在读取这份说明书…
      </div>
    );
  }

  if (state.status === "empty") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-cattle">
          这个链接里没有 NMTI 码。如果你是从聊天窗口打开的，可能是链接被截断了。
        </p>
        <Link href="/quiz" className="nmti-btn-primary mt-5">
          自己去测一个
        </Link>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="nmti-label">打不开</p>
        <h1 className="nmti-section-title mt-2">这个码过期或损坏了</h1>
        <p className="mt-4 leading-relaxed text-cattle">
          {state.error}。让它重新生成一个 NMTI 码，或者你自己也去测一个。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className="nmti-btn-primary">
            自己测一个
          </Link>
          <Link href="/types" className="nmti-btn-ghost">
            看看人格图鉴
          </Link>
        </div>
      </div>
    );
  }

  const result = memberToResult(state.member);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="nmti-label">别人分享给你的</p>

      <div className="mt-4">
        <ResultHero result={result} />
      </div>

      <section className="mt-8">
        <p className="nmti-label">15 维画像</p>
        <h2 className="nmti-section-title mt-2">TA 的牛马雷达</h2>
        <div className="nmti-card mt-6 flex justify-center p-6">
          <RadarChart scores={result.dimScores} />
        </div>
        <div className="mt-6">
          <DimensionBars scores={result.dimScores} />
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/quiz" className="nmti-btn-primary">
          我也要测一个
        </Link>
        <Link
          href={`/team/join#${teamJoinHash([state.code])}`}
          className="nmti-btn-ghost"
        >
          把 TA 加进团队说明书
        </Link>
      </div>
    </div>
  );
}