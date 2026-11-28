/**
 * 由 src/app/icon.svg 生成各平台所需位图图标（品牌 Logo 的唯一几何来源）。
 * 用法：node scripts/generate-icons.mjs
 *
 * 产物：
 *   public/logo/nmti-icon-192.png            PWA 常规图标
 *   public/logo/nmti-icon-512.png            PWA 常规图标（大）
 *   public/logo/nmti-icon-maskable-512.png   PWA maskable 图标（按安全区缩进）
 *   src/app/apple-icon.png                   iOS 主屏图标（留出圆角裁切区）
 *   src/app/favicon.ico                      老浏览器兜底（PNG-in-ICO）
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ROOT = process.cwd();
const SVG_PATH = join(ROOT, "src/app/icon.svg");
/** 与 icon.svg 中的底板色保持一致，用于 maskable 出血填充 */
const PAPER = "#F4F1E8";

/** size：边长；scale：图形占边长的比例（1 = 满版） */
const TARGETS = [
  { file: "public/logo/nmti-icon-192.png", size: 192, scale: 1 },
  { file: "public/logo/nmti-icon-512.png", size: 512, scale: 1 },
  { file: "public/logo/nmti-icon-maskable-512.png", size: 512, scale: 0.58 },
  { file: "src/app/apple-icon.png", size: 180, scale: 0.76 },
  { file: "src/app/favicon.ico", size: 32, scale: 1 },
];

function buildHtml(svg, size, scale) {
  const inner = Math.round(size * scale);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0}
.frame{width:${size}px;height:${size}px;background:${PAPER};display:flex;align-items:center;justify-content:center;overflow:hidden}
.logo{width:${inner}px;height:${inner}px}
.logo svg{display:block;width:100%;height:100%}
</style></head><body><div class="frame"><div class="logo">${svg}</div></div></body></html>`;
}

/** 单张 PNG 包成 ICO（现代浏览器均支持 PNG-in-ICO） */
function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, png]);
}

async function main() {
  const source = await readFile(SVG_PATH, "utf8");
  // 去掉根元素上的尺寸，改由外层容器控制，保证矢量按目标边长无损缩放
  const svg = source.replace(/<svg\b[^>]*>/, (tag) =>
    tag.replace(/\s(?:width|height)="[^"]*"/g, ""),
  );

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    for (const target of TARGETS) {
      await page.setContent(buildHtml(svg, target.size, target.scale), {
        waitUntil: "load",
      });
      const shot = await page.locator(".frame").screenshot();
      const outPath = join(ROOT, target.file);
      await mkdir(dirname(outPath), { recursive: true });
      const payload = target.file.endsWith(".ico")
        ? pngToIco(shot, target.size)
        : shot;
      await writeFile(outPath, payload);
      console.log(`生成 ${target.file}（${target.size}px，${payload.length} 字节）`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error("图标生成失败：", error);
  process.exit(1);
});