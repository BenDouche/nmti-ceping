import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ROLE_MAP } from "@/data/roles";
import { TYPE_MAP, NMTI_TYPES } from "@/data/types";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "NMTI 牛马人格图鉴";

export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return NMTI_TYPES.map((t) => ({ code: t.code }));
}

type Props = { params: Promise<{ code: string }> };

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  return buf.buffer.slice(
    buf.byteOffset,
    buf.byteOffset + buf.byteLength,
  ) as ArrayBuffer;
}

let fontCache: { regular: ArrayBuffer; bold: ArrayBuffer } | null = null;

async function loadFonts() {
  if (fontCache) return fontCache;
  const [regular, bold] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/noto-sans-sc-400.woff")),
    readFile(join(process.cwd(), "public/fonts/noto-sans-sc-900.woff")),
  ]);
  fontCache = { regular: toArrayBuffer(regular), bold: toArrayBuffer(bold) };
  return fontCache;
}

/** 品牌色（与 tokens / Logo 组件保持一致） */
const INK = "#0B0B0B";
const PAPER = "#F4F1E8";
const WARN = "#F5E60A";

/** Logo 四格图章：与站点 favicon / 页头同一套几何 */
function MarkTile({ letter, accent = false }: { letter: string; accent?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        width: 26,
        height: 26,
        background: accent ? WARN : INK,
        color: accent ? INK : PAPER,
        alignItems: "center",
        justifyContent: "center",
        fontSize: 19,
        fontWeight: 900,
      }}
    >
      {letter}
    </div>
  );
}

function NmtiMarkOg() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", gap: 4 }}>
        <MarkTile letter="N" />
        <MarkTile letter="M" />
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        <MarkTile letter="T" accent />
        <MarkTile letter="I" />
      </div>
    </div>
  );
}

export default async function OgImage({ params }: Props) {
  const { code } = await params;
  const type = TYPE_MAP[code.toUpperCase()];
  const fonts = await loadFonts();

  const nickname = type?.nickname ?? "牛马人格图鉴";
  const alias = type?.alias ?? "NMTI";
  const snapshot = type?.snapshot ?? "3 分钟测出你的职业说明书。";
  const accent = type?.accent ?? "#F5E60A";
  const roleName = type ? ROLE_MAP[type.role].name : "职场人格";
  const letters = (type?.code ?? "NMTI").split("");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#F4F1E8",
          padding: "56px 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <NmtiMarkOg />
            <div style={{ display: "flex", fontSize: 28, fontWeight: 900, color: INK }}>
              NMTI · 牛马人格图鉴
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#6B4B2A" }}>{roleName}</div>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            {letters.map((letter, i) => (
              <div
                key={`${letter}-${i}`}
                style={{
                  display: "flex",
                  width: 84,
                  height: 84,
                  border: "4px solid #0B0B0B",
                  background: i === 0 ? accent : "#FFFFFF",
                  color: "#0B0B0B",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 48,
                  fontWeight: 900,
                }}
              >
                {letter}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 900, color: "#0B0B0B" }}>
            {nickname}
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#6B4B2A" }}>
            别名 · {alias}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: "#0B0B0B",
            borderTop: "4px solid #0B0B0B",
            paddingTop: 22,
          }}
        >
          “{snapshot}”
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Noto Sans SC", data: fonts.regular, weight: 400, style: "normal" },
        { name: "Noto Sans SC", data: fonts.bold, weight: 900, style: "normal" },
      ],
    },
  );
}