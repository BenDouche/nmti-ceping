"use client";

import { toBlob, toPng } from "html-to-image";

export type ExportOptions = {
  width: number;
  height: number;
  pixelRatio?: number;
  backgroundColor?: string;
};

/** 导出前必须显式等待字体就绪，否则中文会缺字或错位 */
export async function waitForExportFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('400 32px "NMTI Sans"'),
      document.fonts.load('900 64px "NMTI Sans"'),
    ]);
  } catch {
    /* 字体 API 不可用时继续，导出仍可能成功 */
  }
}

function baseOptions(o: ExportOptions) {
  return {
    width: o.width,
    height: o.height,
    pixelRatio: o.pixelRatio ?? 2,
    backgroundColor: o.backgroundColor,
    // 关闭 cacheBust：角色 SVG 等资源已在页面加载时缓存，复用浏览器缓存省一次网络往返
    cacheBust: false,
    style: { transform: "none", margin: "0" },
  };
}

/** 主路径：html-to-image → PNG dataURL */
export async function exportPosterDataUrl(
  node: HTMLElement,
  o: ExportOptions,
): Promise<string> {
  await waitForExportFonts();
  return toPng(node, baseOptions(o));
}

/** 兜底路径：直接产出 Blob（规避 iOS Safari 对超长 dataURL 的限制） */
export async function exportPosterBlob(
  node: HTMLElement,
  o: ExportOptions,
): Promise<Blob> {
  await waitForExportFonts();
  const blob = await toBlob(node, baseOptions(o));
  if (!blob) throw new Error("导出失败");
  return blob;
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function dataUrlToFile(
  dataUrl: string,
  filename: string,
): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type || "image/png" });
}