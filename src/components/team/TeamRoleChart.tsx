import type { TeamRoleStat } from "@/lib/team/report";

export function TeamRoleChart({ roleStats }: { roleStats: TeamRoleStat[] }) {
  const max = Math.max(1, ...roleStats.map((r) => r.members.length));

  return (
    <div className="grid gap-3">
      {roleStats.map((stat) => {
        const ratio = stat.members.length / max;
        return (
          <div key={stat.role} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-sm font-bold">{stat.name}</span>
            <div className="h-6 flex-1 border-2 border-ink bg-white">
              <div
                className="flex h-full items-center justify-end bg-warn px-1"
                style={{ width: `${Math.max(ratio * 100, stat.members.length > 0 ? 8 : 0)}%` }}
              >
                {stat.members.length > 0 ? (
                  <span className="font-mono text-xs font-black">{stat.members.length}</span>
                ) : null}
              </div>
            </div>
            <span className="w-32 shrink-0 truncate text-right font-mono text-xs text-cattle">
              {stat.members.map((m) => m.code).join(" ") || "—"}
            </span>
          </div>
        );
      })}
    </div>
  );
}