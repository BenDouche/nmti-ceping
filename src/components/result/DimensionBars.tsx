import { CLUSTERS } from "@/data/clusters";
import { DIMENSIONS } from "@/data/dimensions";
import type { DimensionScores } from "@/lib/quiz/types";
import { scaleColor } from "@/theme/tokens";

export function DimensionBars({ scores }: { scores: DimensionScores }) {
  return (
    <div className="grid gap-8">
      {CLUSTERS.map((cluster) => (
        <div key={cluster.id}>
          <div className="flex items-baseline gap-2">
            <span className="nmti-label">{cluster.code}</span>
            <h3 className="font-display text-xl font-black">{cluster.name}</h3>
          </div>
          <p className="mt-1 text-sm text-cattle">{cluster.summary}</p>
          <div className="mt-3 grid gap-2">
            {DIMENSIONS.filter((dim) => dim.cluster === cluster.id).map((dim) => {
              const score = scores[dim.id];
              const ratio = (score - 1) / 4;
              return (
                <div key={dim.id} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-sm font-bold">{dim.name}</span>
                  <div className="h-4 flex-1 border-2 border-ink bg-white">
                    <div
                      className="h-full"
                      style={{ width: `${ratio * 100}%`, backgroundColor: scaleColor(ratio) }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-mono text-sm font-bold">
                    {score.toFixed(1)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}