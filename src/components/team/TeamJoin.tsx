"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTeamStore } from "@/lib/store/team-store";
import { codeToMember, type NmtiMember } from "@/lib/share/nmti-code";
import { parseTeamHash } from "@/lib/share/url";
import { MemberChip } from "./MemberChip";

type Row =
  | { code: string; ok: true; member: NmtiMember }
  | { code: string; ok: false; error: string };

export function TeamJoin() {
  const router = useRouter();
  const hydrated = useTeamStore((s) => s.hydrated);
  const hydrate = useTeamStore((s) => s.hydrate);
  const addMembers = useTeamStore((s) => s.addMembers);

  const [rows, setRows] = useState<Row[] | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const rawHash = window.location.hash.replace(/^#/, "");
    let hash = rawHash;
    try {
      hash = decodeURIComponent(rawHash);
    } catch {
      hash = rawHash;
    }
    const codes = parseTeamHash(`#${hash}`);
    setRows(
      codes.map((code) => {
        const decoded = codeToMember(code);
        return decoded.ok
          ? { code, ok: true as const, member: decoded.member }
          : { code, ok: false as const, error: decoded.error };
      }),
    );
  }, []);

  function handleJoin() {
    if (!rows) return;
    addMembers(rows.filter((r): r is Extract<Row, { ok: true }> => r.ok).map((r) => r.member));
    setJoined(true);
    router.push("/team");
  }

  if (rows === null || !hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-cattle">
        正在读取这支队伍…
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="nmti-label">加入队伍</p>
        <h1 className="nmti-section-title mt-2">这个链接里没有队伍</h1>
        <p className="mt-4 leading-relaxed text-cattle">
          可能是链接被聊天软件截断了。请让对方重新生成一次邀请链接，或者你自己先建一支队伍。
        </p>
        <Link href="/team" className="nmti-btn-primary mt-6">
          去建我的团队说明书
        </Link>
      </div>
    );
  }

  const valid = rows.filter((r): r is Extract<Row, { ok: true }> => r.ok);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-12">
      <p className="nmti-label">加入队伍</p>
      <h1 className="nmti-section-title mt-2">
        有人邀请你加入 {valid.length} 人的队伍
      </h1>
      <p className="mt-3 leading-relaxed text-cattle">
        下面这些成员会被加进你自己的团队说明书。数据仍然只存在你的浏览器里。
      </p>

      <div className="mt-6 grid gap-3">
        {rows.map((row, i) =>
          row.ok ? (
            <MemberChip key={`${row.code}-${i}`} member={row.member} />
          ) : (
            <div
              key={`${row.code}-${i}`}
              className="nmti-card-flat border-hot p-4 text-sm"
            >
              <span className="font-black text-hot">✕ 这一行解析失败</span>
              <span className="ml-2 text-cattle">{row.error}</span>
              <p className="mt-1 truncate font-mono text-xs text-cattle">{row.code}</p>
            </div>
          ),
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleJoin}
          disabled={valid.length === 0}
          className="nmti-btn-primary"
        >
          {joined ? "已加入 ✓" : `把这 ${valid.length} 人加进我的团队`}
        </button>
        <Link href="/team" className="nmti-btn-ghost">
          看看我现有的队伍
        </Link>
      </div>
    </div>
  );
}