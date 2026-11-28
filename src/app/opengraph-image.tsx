import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "@/lib/constants";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "NMTI 牛马人格测试 · 3 分钟测出你的职业说明书";

export const runtime = "nodejs";
export const dynamic = "force-static";

/** 品牌色（与 tokens / Logo 组件保持一致） */
const INK = "#0B0B0B";
const PAPER = "#F4F1E8";
const WARN = "#F5E60A";
const BROWN = "#6B4B2A";

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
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

export default async function OgImage() {
  const fonts = await loadFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          padding: "56px 64px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <NmtiMarkOg />
          <div style={{ display: "flex", fontSize: 28, fontWeight: 900, color: INK }}>
            NMTI · 牛马人格测试
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              fontWeight: 900,
              color: INK,
              lineHeight: 1.1,
            }}
          >
            你是哪种职场牛马？
          </div>
          <div style={{ display: "flex", fontSize: 34, color: BROWN }}>
            32 道题 · 3 分钟 · 测出你的 18 型牛马人格与职业说明书
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: INK,
            borderTop: `4px solid ${INK}`,
            paddingTop: 22,
          }}
        >
          纯娱乐 · 免费 · 免注册 · 数据只留在你自己的浏览器里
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
