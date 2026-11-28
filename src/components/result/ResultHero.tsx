import { ROLE_MAP } from "@/data/roles";
import type { NmtiResult } from "@/lib/quiz/result";
import { CharacterArt } from "@/components/illustration/CharacterArt";
import { SnapshotQuote } from "./SnapshotQuote";
import { TagRow } from "./TagRow";

export function ResultHero({ result }: { result: NmtiResult }) {
  const role = ROLE_MAP[result.role as keyof typeof ROLE_MAP];

  return (
    <div className="nmti-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="sticker">
          {result.isHidden ? "隐藏形态" : (role?.name ?? "职场人格")}
        </span>
        <span className="font-mono text-sm font-bold text-cattle">{result.code}</span>
      </div>

      <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">
        {result.nickname}
      </h1>
      <p className="mt-1 font-bold text-cattle">别名 · {result.alias}</p>

      <div className="mt-5">
        <CharacterArt
          code={result.code}
          alias={result.alias}
          nickname={result.nickname}
          className="max-w-sm"
        />
      </div>

      {result.isHidden && result.regularCode ? (
        <p className="mt-3 text-sm font-bold text-alert">
          你的常规形态是 {result.regularCode}。
        </p>
      ) : null}

      <div className="mt-5">
        <SnapshotQuote text={result.snapshot} />
      </div>

      <div className="mt-5">
        <TagRow tags={result.tags} />
      </div>
    </div>
  );
}