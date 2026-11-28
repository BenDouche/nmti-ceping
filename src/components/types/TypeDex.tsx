"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { isRegularCode } from "@/data/glyphs";
import { ROLE_MAP, type RoleId } from "@/data/roles";
import { NMTI_TYPES } from "@/data/types";
import { useResultStore } from "@/lib/store/result-store";
import { TypeGlyph, TypeGlyphMini } from "@/components/illustration/TypeGlyph";
import { TypeDexProgress } from "./TypeDexProgress";
import { TypeDexEasterEgg } from "./TypeDexEasterEgg";

const REGULAR = NMTI_TYPES.filter((t) => !t.isSpecial);
const SPECIAL = NMTI_TYPES.filter((t) => t.isSpecial);

type CardProps = {
  code: string;
  accent: string;
  alias: string;
  nickname: string;
  snapshot: string;
  role: RoleId;
  roleName: string;
  /** 刚被彩蛋点亮：播一次性点亮动画 */
  highlight?: boolean;
  /** 移动端网格的附加类（特殊型用 col-span-2 占满一行） */
  cellClassName?: string;
};

function TypeCard({
  code,
  accent,
  alias,
  nickname,
  snapshot,
  role,
  roleName,
  highlight = false,
  cellClassName = "",
}: CardProps) {
  return (
    <Link
      href={`/types/${code}`}
      className={`nmti-card group flex h-[68px] flex-col items-center justify-center gap-1 p-1 text-center sm:block sm:h-auto sm:p-5 sm:text-left ${cellClassName} ${
        highlight ? "nmti-unlock-pop" : ""
      }`}
    >
      {/* 移动端紧凑格子（4 列网格）：微型轴符号 + 代号 */}
      <span className="flex flex-col items-center gap-1 sm:hidden">
        {isRegularCode(code) ? <TypeGlyphMini code={code} accent={accent} /> : null}
        <span className="font-mono text-[11px] font-black leading-none">{code}</span>
      </span>

      {/* 桌面端（sm 起）保留原有富卡片内容 */}
      <div className="hidden sm:block">
        <div className="flex flex-wrap items-start gap-3">
          <TypeGlyph code={code} accent={accent} role={role} size="sm" showRole={false} />
          <div className="min-w-0">
            <p className="font-mono text-lg font-black">{code}</p>
            <p className="text-xs font-bold uppercase tracking-widest text-cattle">{alias}</p>
          </div>
          <span className="ml-auto nmti-chip bg-paper text-xs">{roleName}</span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-black group-hover:underline">
          {nickname}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-cattle">{snapshot}</p>
      </div>
    </Link>
  );
}

/**
 * 未解锁：移动端只露一个中性灰格 + 小锁图标，不透露任何类型信息；
 * sm 起恢复原有的锁定占位（放大锁 + 说明文案）。
 */
function LockedCard({ cellClassName = "" }: { cellClassName?: string }) {
  return (
    <div
      className={`nmti-card-flat flex h-[68px] items-center justify-center bg-paper p-1 sm:min-h-[196px] sm:h-auto sm:flex-col sm:gap-2 sm:bg-white sm:p-6 sm:text-center ${cellClassName}`}
      aria-label="未解锁的人格图鉴"
    >
      <span className="text-xl leading-none sm:text-3xl" aria-hidden>
        🔒
      </span>
      <p className="hidden font-display text-lg font-black text-cattle sm:block">未解锁</p>
      <p className="hidden text-xs leading-relaxed text-cattle sm:block">
        完成自测，或打开别人分享的结果链接
      </p>
    </div>
  );
}

export function TypeDex() {
  const hydrated = useResultStore((s) => s.hydrated);
  const unlocked = useResultStore((s) => s.unlocked);
  const hydrate = useResultStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // 水合前一律视为未解锁，保证「默认全部隐藏」，也避免 SSR/CSR 不一致
  const unlockedSet = new Set(hydrated ? unlocked.map((c) => c.toUpperCase()) : []);

  // 彩蛋点亮后的一次性高亮：记录刚解锁的码，短暂高亮后清除
  const [justUnlocked, setJustUnlocked] = useState<Set<string>>(new Set());
  const highlightTimer = useRef<number | null>(null);

  const handleUnlocked = useCallback((codes: string[]) => {
    setJustUnlocked(new Set(codes.map((c) => c.toUpperCase())));
    if (highlightTimer.current !== null) {
      window.clearTimeout(highlightTimer.current);
    }
    highlightTimer.current = window.setTimeout(
      () => setJustUnlocked(new Set()),
      1400,
    );
  }, []);

  useEffect(
    () => () => {
      if (highlightTimer.current !== null) {
        window.clearTimeout(highlightTimer.current);
      }
    },
    [],
  );

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="nmti-label">Type Index</p>
      <h1 className="nmti-section-title mt-2">18 种牛马人格图鉴</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-cattle">
        四个轴（动力 G/C、情绪 H/L、协作 D/S、执行 P/F）排列组合出 16 个常规型，
        再加上两个隐藏彩蛋。完成自测、或打开别人分享的结果，对应的人格图鉴才会点亮。
      </p>

      <div className="mt-6">
        <TypeDexProgress />
      </div>

      <p className="mt-4 text-sm text-cattle">
        还没测？<Link href="/quiz" className="font-bold underline">先花 3 分钟测一次</Link>。
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-black">16 个常规型</h2>
        <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {REGULAR.map((t) =>
            unlockedSet.has(t.code) ? (
              <TypeCard
                key={t.code}
                code={t.code}
                accent={t.accent}
                alias={t.alias}
                nickname={t.nickname}
                snapshot={t.snapshot}
                role={t.role}
                roleName={ROLE_MAP[t.role].name}
                highlight={justUnlocked.has(t.code)}
              />
            ) : (
              <LockedCard key={t.code} />
            ),
          )}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-black">2 个特殊型</h2>
        <p className="mt-2 text-sm text-cattle">不是测出来的，是「被它测出来」的。</p>
        <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-5">
          {SPECIAL.map((t) =>
            unlockedSet.has(t.code) ? (
              <TypeCard
                key={t.code}
                code={t.code}
                accent={t.accent}
                alias={t.alias}
                nickname={t.nickname}
                snapshot={t.snapshot}
                role={t.role}
                roleName={ROLE_MAP[t.role].name}
                highlight={justUnlocked.has(t.code)}
                cellClassName="col-span-2 sm:col-span-1"
              />
            ) : (
              <LockedCard key={t.code} cellClassName="col-span-2 sm:col-span-1" />
            ),
          )}
        </div>
      </section>
      </div>
      <TypeDexEasterEgg onUnlocked={handleUnlocked} />
    </>
  );
}