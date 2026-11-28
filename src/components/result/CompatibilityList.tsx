import type { CompatEntry } from "@/lib/quiz/result";

export function CompatibilityList({ entries }: { entries: CompatEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <div className="grid gap-3">
      {entries.map((entry) => (
        <div
          key={entry.code}
          className="nmti-card-flat flex items-center gap-4 px-4 py-3"
        >
          <span className="font-display text-lg font-black">{entry.code}</span>
          <div className="flex-1">
            <p className="font-bold">
              {entry.alias}
              <span className="font-normal text-cattle"> · {entry.band}</span>
            </p>
            <p className="text-sm text-cattle">{entry.note}</p>
          </div>
          <span className="font-mono text-2xl font-black">{entry.score}</span>
        </div>
      ))}
    </div>
  );
}