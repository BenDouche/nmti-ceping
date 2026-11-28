import type { TeamPair } from "@/lib/team/report";

type Props = {
  pairs: TeamPair[];
  emptyText: string;
};

export function TeamPairList({ pairs, emptyText }: Props) {
  if (pairs.length === 0) {
    return <p className="text-sm text-cattle">{emptyText}</p>;
  }
  return (
    <div className="grid gap-3">
      {pairs.map((p) => (
        <div
          key={`${p.a.fingerprint}-${p.b.fingerprint}`}
          className="nmti-card-flat flex flex-wrap items-center gap-3 p-4"
        >
          <span className="font-mono text-sm font-black">
            {p.a.code} × {p.b.code}
          </span>
          <span className="nmti-chip bg-warn">{p.score}</span>
          <span className="text-xs font-bold text-cattle">{p.band}</span>
          <p className="w-full text-sm leading-relaxed text-cattle">{p.note}</p>
        </div>
      ))}
    </div>
  );
}