import type { NmtiMember } from "@/lib/share/nmti-code";
import type { TeamDimStat } from "@/lib/team/report";
import { scaleColor } from "@/theme/tokens";

type Props = {
  members: NmtiMember[];
  dimStats: TeamDimStat[];
};

const CELL_WIDTH = 60;

function textColor(ratio: number): string {
  return ratio >= 0.6 ? "#FFFFFF" : "#0B0B0B";
}

export function TeamHeatmap({ members, dimStats }: Props) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-max">
        <div className="flex">
          <div className="w-24 shrink-0" />
          {members.map((m) => (
            <div
              key={m.fingerprint}
              className="shrink-0 pb-1 text-center font-mono text-xs font-black"
              style={{ width: CELL_WIDTH }}
            >
              {m.code}
            </div>
          ))}
          <div className="w-16 shrink-0 text-center text-xs font-bold text-cattle">
            均值
          </div>
        </div>

        {dimStats.map((dim) => (
          <div key={dim.id} className="flex items-center">
            <div className="flex w-24 shrink-0 items-center gap-1 pr-2 text-xs font-bold">
              <span className="truncate">{dim.name}</span>
              {dim.extreme ? <span className="text-alert">!</span> : null}
            </div>
            {members.map((m, i) => {
              const ratio = dim.ratios[i];
              return (
                <div
                  key={m.fingerprint}
                  className="flex h-8 shrink-0 items-center justify-center border border-ink/30 font-mono text-xs font-bold"
                  style={{
                    width: CELL_WIDTH,
                    backgroundColor: scaleColor(ratio),
                    color: textColor(ratio),
                  }}
                >
                  {m.dimScores[dim.id].toFixed(1)}
                </div>
              );
            })}
            <div className="w-16 shrink-0 text-center font-mono text-xs font-black">
              {dim.mean.toFixed(1)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}