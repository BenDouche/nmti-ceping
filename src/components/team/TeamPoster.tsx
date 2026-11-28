import { ROLE_MAP } from "@/data/roles";
import { TAG_MAP } from "@/data/tags";
import type { TeamReport } from "@/lib/team/report";
import { QRCodeBlock } from "@/components/poster/QRCodeBlock";

type Props = { report: TeamReport; qrUrl: string };

/** 团队海报模板：固定 1080×1440 内容，配合 PosterShell 使用 */
export function TeamPoster({ report, qrUrl }: Props) {
  const roles = report.roleStats.filter((r) => r.members.length > 0);

  return (
    <div className="flex h-full w-full flex-col bg-paper px-16 py-14 text-ink">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center bg-ink font-black text-paper"
            style={{ fontSize: 38 }}
          >
            N
          </div>
          <div>
            <p className="font-black leading-none" style={{ fontSize: 36 }}>
              NMTI 团队说明书
            </p>
            <p
              className="font-bold tracking-[0.35em] text-cattle"
              style={{ fontSize: 17, marginTop: 8 }}
            >
              HOW TO WORK WITH US
            </p>
          </div>
        </div>
        <div
          className="border-[3px] border-ink bg-warn px-5 py-1 font-black"
          style={{ fontSize: 24 }}
        >
          {report.members.length} 人小队
        </div>
      </div>

      <div className="mt-10">
        <p className="font-black" style={{ fontSize: 30 }}>
          角色分布
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {roles.map((r) => (
            <span
              key={r.role}
              className="border-[3px] border-ink bg-white px-5 py-2 font-black"
              style={{ fontSize: 24 }}
            >
              {r.name} ×{r.members.length}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <p className="font-black" style={{ fontSize: 30 }}>
          成员
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4">
          {report.members.map((m) => (
            <div
              key={m.fingerprint}
              className="flex items-center gap-3 border-[3px] border-ink bg-white px-4 py-3"
            >
              <span
                className="h-6 w-6 shrink-0 border-[3px] border-ink"
                style={{ backgroundColor: m.accent }}
              />
              <span className="font-black" style={{ fontSize: 26 }}>
                {m.code}
              </span>
              <span className="truncate font-bold" style={{ fontSize: 22 }}>
                {m.nickname}
              </span>
              <span className="ml-auto font-bold text-cattle" style={{ fontSize: 20 }}>
                {ROLE_MAP[m.role].name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 border-[3px] border-ink bg-warn px-7 py-4">
        <p className="font-black leading-snug" style={{ fontSize: 32 }}>
          {report.slogan}
        </p>
        {report.topTags.length > 0 ? (
          <p className="mt-2 font-bold text-cattle" style={{ fontSize: 22 }}>
            {report.topTags.map((id) => `#${TAG_MAP[id]?.label ?? id}`).join(" ")}
          </p>
        ) : null}
      </div>

      <div className="mt-auto flex items-end justify-between border-t-[3px] border-ink pt-8">
        <div className="flex items-center gap-5">
          <QRCodeBlock value={qrUrl} size={160} />
          <div>
            <p className="font-black" style={{ fontSize: 26 }}>
              扫码测你的牛马型号
            </p>
            <p className="mt-1 text-cattle" style={{ fontSize: 20 }}>
              把同事的码粘进来，合成这份说明书
            </p>
            <p
              className="mt-3 font-bold tracking-[0.25em] text-cattle"
              style={{ fontSize: 16 }}
            >
              纯娱乐 · 数据只留在你的浏览器
            </p>
          </div>
        </div>
        <div className="barcode h-10 w-40" aria-hidden />
      </div>
    </div>
  );
}