import {
  isAndroidUA,
  isIPadOSUA,
  isIOSUA,
  DESKTOP_EXPORT_CAPS,
  MOBILE_EXPORT_CAPS,
  type ExportCaps,
} from "@/lib/platform";

/** 是否为移动端（决定导出像素上限） */
export function isMobileRuntime(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    isIOSUA(ua) ||
    isIPadOSUA(ua, navigator.maxTouchPoints ?? 0) ||
    isAndroidUA(ua)
  );
}

/** 按运行环境选择导出像素上限：移动端收敛，避免 iOS Safari canvas 空白图 */
export function runtimeExportCaps(): ExportCaps {
  return isMobileRuntime() ? MOBILE_EXPORT_CAPS : DESKTOP_EXPORT_CAPS;
}

/** 等待导出子树内的图片（二维码）加载完成，避免导出得到空白二维码 */
export async function waitForImages(
  node: HTMLElement,
  timeoutMs = 1500,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const images = Array.from(node.querySelectorAll("img"));
    const allLoaded =
      images.length > 0 &&
      images.every((img) => img.complete && img.naturalWidth > 0);
    if (allLoaded) return;
    await new Promise((resolve) => window.setTimeout(resolve, 60));
  }
}
