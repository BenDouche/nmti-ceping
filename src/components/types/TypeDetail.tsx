"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ROLE_MAP } from "@/data/roles";
import { AXIS_LEGENDS, TYPE_MAP } from "@/data/types";
import { rankCompatibility, frictionWarnings } from "@/lib/quiz/compatibility";
import { useResultStore } from "@/lib/store/result-store";
import { CharacterArt } from "@/components/illustration/CharacterArt";
import { SnapshotQuote } from "@/components/result/SnapshotQuote";

/** 图鉴详情：默认锁定，仅当本机解锁过该类型时展示完整画像 */
export function TypeDetail({ code }: { code: string }) {
  const hydrated = useResultStore((s) => s.hydrated);
  const unlocked = useResultStore((s) => s.unlocked);
  const hydrate = useResultStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const type = TYPE_MAP[code.toUpperCase()];
  if (!type) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        没有这个类型。<Link href="/types" className="font-bold underline">返回图鉴</Link>
      </div>
    );
  }

  const unlockedSet = new Set(hydrated ? unlocked.map((c) => c.toUpperCase()) : []);
  if (!unlockedSet.has(type.code)) {
    // 锁定态仍保留服务端可见的公开摘要（类型名、别名、扎心快照、团队角色），
    // 让搜索引擎能索引类型页；完整画像、四字母解读、最佳搭档与雷区仍保持锁定。
    const role = ROLE_MAP[type.role];
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/types" className="text-sm font-bold text-cattle hover:underline">
          ← 返回图鉴
        </Link>

        <header className="nmti-card mt-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="sticker">{type.isSpecial ? "特殊形态" : role.name}</span>
            <span className="font-mono text-sm font-bold text-cattle">{type.code}</span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">
            {type.nickname}
          </h1>
          <p className="mt-1 font-bold text-cattle">别名 · {type.alias}</p>
          <div className="mt-5">
            <SnapshotQuote text={type.snapshot} />
          </div>
        </header>

        <section className="nmti-card mt-6 p-6 sm:p-8">
          <p className="nmti-label">Overview</p>
          <h2 className="mt-2 font-display text-2xl font-black">在团队里是什么角色</h2>
          <p className="mt-4 font-display text-xl font-black text-alert">{role.name}</p>
          <p className="mt-1 text-cattle">{role.summary}</p>
        </section>

        <section className="nmti-card mt-6 bg-warn p-6 sm:p-8 text-center">
          <h2 className="font-display text-2xl font-black">完整画像还没解锁</h2>
          <p className="mt-3 leading-relaxed text-cattle">
            完成一次自测、得出这个人格，或打开别人分享的对应结果链接，就能看到完整画像、最佳搭档与雷区预警。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/quiz" className="nmti-btn-primary">
              花 3 分钟测一次
            </Link>
            <Link href="/types" className="nmti-btn-ghost">
              返回图鉴
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const role = ROLE_MAP[type.role];
  const letters = type.code.split("");
  const isRegular = !type.isSpecial;
  const partners = isRegular ? rankCompatibility(type.code, 3) : [];
  const frictions = isRegular ? frictionWarnings(type.code, 3) : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/types" className="text-sm font-bold text-cattle hover:underline">
        ← 返回图鉴
      </Link>

      <header className="nmti-card mt-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="sticker">{type.isSpecial ? "特殊形态" : role.name}</span>
          <span className="font-mono text-sm font-bold text-cattle">{type.code}</span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">
          {type.nickname}
        </h1>
        <p className="mt-1 font-bold text-cattle">别名 · {type.alias}</p>
        <div className="mt-5">
          <CharacterArt code={type.code} alias={type.alias} nickname={type.nickname} />
        </div>
        <div className="mt-5">
          <SnapshotQuote text={type.snapshot} />
        </div>
      </header>

      <section className="nmti-card mt-6 p-6 sm:p-8">
        <p className="nmti-label">Profile</p>
        <h2 className="mt-2 font-display text-2xl font-black">我的职场画像</h2>
        <p className="nmti-prose mt-4 leading-relaxed text-cattle">{type.profile}</p>
      </section>

      {isRegular ? (
        <section className="mt-6">
          <p className="nmti-label">Decode</p>
          <h2 className="mt-2 font-display text-2xl font-black">
            四字母是什么意思
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {AXIS_LEGENDS.map((axis, i) => {
              const letter = letters[i];
              const isHigh = axis.high.letter === letter;
              const pole = isHigh ? axis.high : axis.low;
              return (
                <div key={axis.position} className="nmti-card-flat p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-warn font-display text-2xl font-black">
                      {pole.letter}
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-cattle">
                        第 {axis.position} 位 · {axis.name}
                      </p>
                      <p className="font-display text-lg font-black">
                        {pole.label} · {pole.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="nmti-card mt-6 bg-warn p-6 sm:p-8">
          <h2 className="font-display text-2xl font-black">这不是常规型</h2>
          <p className="mt-3 leading-relaxed text-cattle">
            {type.code === "HUHU"
              ? "「糊弄学博士」是兜底型：一致性太高、作答太快太一致，任何常规人格都套不上你，于是它成了结果。"
              : "「天选牛马」是隐藏彩蛋：在彩蛋题里选了「算了，我手头还有活」，同时内卷动能拉满，才会解锁。"}
          </p>
        </section>
      )}

      <section className="nmti-card mt-6 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-black">团队中我的角色</h2>
        <p className="mt-4 font-display text-xl font-black text-alert">{role.name}</p>
        <p className="mt-1 text-cattle">{role.summary}</p>
        <p className="mt-3 leading-relaxed text-cattle">{role.contribution}</p>
      </section>

      {isRegular && partners.length > 0 ? (
        <section className="mt-6">
          <h2 className="font-display text-2xl font-black">最适合与我搭档</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {partners.map((p) => (
              <Link key={p.code} href={`/types/${p.code}`} className="nmti-card p-5">
                <p className="font-mono text-sm font-bold text-cattle">{p.code}</p>
                <p className="mt-1 font-display text-lg font-black">
                  {TYPE_MAP[p.code]?.nickname ?? p.alias}
                </p>
                <p className="mt-2 text-2xl font-black text-alert">{p.score}</p>
                <p className="text-xs font-bold uppercase tracking-widest text-cattle">
                  {p.band}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {isRegular && frictions.length > 0 ? (
        <section className="mt-6">
          <h2 className="font-display text-2xl font-black">高摩擦预警</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {frictions.map((p) => (
              <Link key={p.code} href={`/types/${p.code}`} className="nmti-card-flat p-5">
                <p className="font-mono text-sm font-bold text-cattle">{p.code}</p>
                <p className="mt-1 font-display text-lg font-black">
                  {TYPE_MAP[p.code]?.nickname ?? p.alias}
                </p>
                <p className="mt-2 text-2xl font-black text-hot">{p.score}</p>
                <p className="text-xs font-bold uppercase tracking-widest text-cattle">
                  {p.band}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="nmti-card mt-8 bg-warn p-8 text-center">
        <h2 className="font-display text-2xl font-black">你是这一型吗？</h2>
        <p className="mt-2 text-cattle">也许你更接近别的牛马。</p>
        <Link href="/quiz" className="nmti-btn-ghost mt-5 text-lg">
          花 3 分钟测一次
        </Link>
      </section>
    </div>
  );
}