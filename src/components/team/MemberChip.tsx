import { ROLE_MAP } from "@/data/roles";
import type { NmtiMember } from "@/lib/share/nmti-code";

type Props = {
  member: NmtiMember;
  onRemove?: (fingerprint: string) => void;
};

export function MemberChip({ member, onRemove }: Props) {
  const role = ROLE_MAP[member.role];
  return (
    <div className="nmti-card-flat flex items-start gap-3 p-4">
      <span
        className="mt-1 h-4 w-4 shrink-0 border-2 border-ink"
        style={{ backgroundColor: member.accent }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-display text-lg font-black">{member.code}</span>
          <span className="font-bold">{member.nickname}</span>
          <span className="text-xs font-bold text-cattle">{member.alias}</span>
        </div>
        <p className="mt-1 text-sm text-cattle">
          {role.name}
          {member.tagLabels.length > 0 ? ` · ${member.tagLabels.join(" / ")}` : ""}
        </p>
      </div>
      {onRemove ? (
        <button
          type="button"
          onClick={() => onRemove(member.fingerprint)}
          aria-label={`移除 ${member.code}`}
          className="shrink-0 border-2 border-ink bg-white px-2 py-1 text-xs font-bold hover:bg-paper"
        >
          移除
        </button>
      ) : null}
    </div>
  );
}