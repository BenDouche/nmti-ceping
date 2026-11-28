import { ROLE_MAP } from "@/data/roles";
import { CharacterArt } from "@/components/illustration/CharacterArt";
import type { ManualSection, NmtiResult } from "@/lib/quiz/result";
import { EXPORT_PIXEL_RATIO } from "@/lib/poster/poster-config";
import { selectManualPanels, type ManualPanel } from "@/lib/poster/manual-panels";
import { QRCodeBlock } from "./QRCodeBlock";

type Props = {
  result: NmtiResult;
  sections: ManualSection[];
  qrUrl: string;
};

function SectionPanel({ section, lines }: ManualPanel) {
  if (lines.length === 0) return null;
  const isList = section.kind === "list";

  return (
    <div className="border-[3px] border-ink bg-white px-5 py-3">
      <p className="font-black text-cattle" style={{ fontSize: 20 }}>
        {section.title}
      </p>
      <div className="mt-1" style={{ fontSize: 19 }}>
        {lines.map((line, i) =>
          isList ? (
            <p key={i} className="flex gap-2">
              <span className="font-black text-alert">▸</span>
              <span className="font-bold leading-tight">{line}</span>
            </p>
          ) : (
            <p key={i} className="font-bold leading-tight">
              {line.replace(/\*\*/g, "")}
            </p>
          ),
        )}
      </div>
    </div>
  );
}

export function TemplateManual({ result, sections, qrUrl }: Props) {
  const role = ROLE_MAP[result.role as keyof typeof ROLE_MAP];
  // 按视觉行预算挑面板（最多 6 个，2×3）：超出预算先裁末段行数、再少放面板
  const panels = selectManualPanels(sections);

  return (
    <div className="flex h-full w-full flex-col bg-paper px-14 py-12 text-ink">
      {/*
        中部内容区：flex-1 + min-h-0 + overflow-hidden，
        内容极端变高时收缩裁切，保证底部二维码永远不被挤出海报。
      */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex items-start justify-between border-b-[3px] border-ink pb-5">
          <div>
            <p className="font-black" style={{ fontSize: 34 }}>
              我是这样工作的
            </p>
            <p
              className="font-bold text-cattle"
              style={{ fontSize: 15, marginTop: 6, letterSpacing: "0.24em", whiteSpace: "nowrap" }}
            >
              HOW TO WORK WITH ME · 仅供娱乐
            </p>
          </div>
          <div
            className="rotate-[-6deg] border-[3px] border-hot px-4 py-1 font-black text-hot"
            style={{ fontSize: 22 }}
          >
            {role?.name ?? "牛马认证"}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-6">
          <div>
            <h1 className="font-black leading-none" style={{ fontSize: 56 }}>
              {result.nickname}
            </h1>
            <p className="mt-2 font-bold text-cattle" style={{ fontSize: 24 }}>
              {result.code} · {result.alias}
            </p>
          </div>
          {/* 主角图位：用火柴人角色大图替代原先的小符号，说明书首页即见本尊 */}
          <div className="shrink-0 border-[3px] border-ink bg-white p-2">
            <CharacterArt
              code={result.code}
              alias={result.alias}
              nickname={result.nickname}
              className="w-[180px]"
            />
          </div>
        </div>

        <div className="mt-4 border-[3px] border-ink bg-warn px-6 py-4">
          <p className="font-black leading-snug" style={{ fontSize: 26 }}>
            “{result.snapshot}”
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2">
          {panels.map((panel) => (
            <SectionPanel key={panel.section.id} section={panel.section} lines={panel.lines} />
          ))}
        </div>
      </div>

      <div
        data-testid="manual-footer"
        className="flex shrink-0 items-end justify-between border-t-[3px] border-ink pt-4"
      >
        <div className="flex flex-wrap gap-3">
          {result.tags.slice(0, 4).map((tag) => (
            <span
              key={tag.id}
              className="border-[3px] border-ink bg-white px-4 py-1 font-black"
              style={{ fontSize: 22 }}
            >
              #{tag.label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-4">
          {/*
            二维码直接放纸色底会看不出白边静区，加一圈墨色描边把边界显出来；
            描边紧贴二维码自带的白底静区（不再额外加内衬），避免抬高页脚、
            挤掉中部面板的可用高度。尺寸仍按导出倍率生成，防止放大后模块发虚。
          */}
          <div className="shrink-0 border-[3px] border-ink">
            <QRCodeBlock value={qrUrl} size={130} renderScale={EXPORT_PIXEL_RATIO} />
          </div>
          <div className="text-right">
            <p className="font-black" style={{ fontSize: 20 }}>
              NMTI
            </p>
            <p className="text-cattle" style={{ fontSize: 16 }}>
              扫码测你的型号
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}