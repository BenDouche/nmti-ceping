import { CharacterArt } from "@/components/illustration/CharacterArt";
import type { NmtiResult } from "@/lib/quiz/result";
import { QRCodeBlock } from "./QRCodeBlock";

type Props = { result: NmtiResult; qrUrl: string };

export function TemplateBadge({ result, qrUrl }: Props) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-paper px-16 py-14 text-ink">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center bg-ink font-black text-paper" style={{ fontSize: 38 }}>
            N
          </div>
          <div>
            <p className="font-black leading-none" style={{ fontSize: 36, whiteSpace: "nowrap" }}>
              NMTI 职业说明书
            </p>
            <p
              className="font-bold text-cattle"
              style={{ fontSize: 17, marginTop: 8, letterSpacing: "0.3em", whiteSpace: "nowrap" }}
            >
              HOW TO WORK WITH ME
            </p>
          </div>
        </div>
        <div className="border-[3px] border-ink bg-warn px-5 py-1 font-black" style={{ fontSize: 24 }}>
          NO.{result.code}
        </div>
      </div>

      <div>
        {/* 证件照位：把火柴人主角图镶进照片框，工牌感来自「框 + 白边 + 半身照」 */}
        <div className="flex items-start gap-9">
          <div className="shrink-0 border-[3px] border-ink bg-white p-3">
            <CharacterArt
              code={result.code}
              alias={result.alias}
              nickname={result.nickname}
              className="w-[300px]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex gap-3">
              {result.code.split("").map((letter, i) => (
                <span
                  key={`${letter}-${i}`}
                  className="flex items-center justify-center border-[3px] border-ink font-black"
                  style={{
                    width: 92,
                    height: 92,
                    fontSize: 54,
                    backgroundColor: i === 0 ? result.accent : "#FFFFFF",
                  }}
                >
                  {letter}
                </span>
              ))}
            </div>

            <h1 className="mt-6 font-black leading-none" style={{ fontSize: 76 }}>
              {result.nickname}
            </h1>
            <p className="mt-3 font-bold text-cattle" style={{ fontSize: 28 }}>
              别名 · {result.alias}
            </p>
          </div>
        </div>

        <div className="mt-8 border-[3px] border-ink bg-warn px-7 py-5">
          <p className="font-black leading-snug" style={{ fontSize: 32 }}>
            “{result.snapshot}”
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          {result.tags.map((tag) => (
            <span
              key={tag.id}
              className="border-[3px] border-ink bg-white px-5 py-2 font-black"
              style={{ fontSize: 26 }}
            >
              #{tag.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-5 border-t-[3px] border-ink pt-8">
        <QRCodeBlock value={qrUrl} size={168} />
        <div>
          <p className="font-black" style={{ fontSize: 26 }}>
            扫码测你的牛马型号
          </p>
          <p className="mt-1 text-cattle" style={{ fontSize: 20 }}>
            3 分钟，一份能甩给同事的说明书
          </p>
          <p className="mt-3 font-bold tracking-[0.25em] text-cattle" style={{ fontSize: 16 }}>
            纯娱乐 · 数据只留在你的浏览器
          </p>
        </div>
      </div>
    </div>
  );
}
