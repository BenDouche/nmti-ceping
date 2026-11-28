/**
 * 运行环境判定与导出能力上限。
 * 全部为纯函数，传入 UA / 触摸点即可，便于单元测试与跨端复用。
 */

export function isIOSUA(ua: string): boolean {
  return /iPad|iPhone|iPod/.test(ua);
}

/** iPadOS 13+ 的 Safari UA 伪装成 macOS，需要靠触摸点数量补判 */
export function isIPadOSUA(ua: string, maxTouchPoints: number): boolean {
  return /Macintosh/.test(ua) && maxTouchPoints > 1;
}

export function isAndroidUA(ua: string): boolean {
  return /Android/i.test(ua);
}

export function isWeChatUA(ua: string): boolean {
  return /MicroMessenger/i.test(ua);
}

export type ExportCaps = {
  /** 单边最大像素 */
  maxDimension: number;
  /** 总像素上限 */
  maxArea: number;
};

/** 桌面浏览器：放宽到 8192 / 6400 万，保持 2x 输出不被上限收敛 */
export const DESKTOP_EXPORT_CAPS: ExportCaps = {
  maxDimension: 8192,
  maxArea: 64_000_000,
};

/**
 * 移动端（iOS / 安卓）：封顶 4096 / 1600 万像素。
 * 超出 iOS Safari 的 canvas 上限会得到一张全白图，故必须收敛。
 */
export const MOBILE_EXPORT_CAPS: ExportCaps = {
  maxDimension: 4096,
  maxArea: 16_000_000,
};

/**
 * 在 desired 与设备上限之间取一个安全的像素倍率。
 * 结果向下取整到 0.1，保证 (width*ratio) × (height*ratio) 不越过 caps。
 */
export function resolvePixelRatio(
  width: number,
  height: number,
  desired: number,
  caps: ExportCaps,
): number {
  if (width <= 0 || height <= 0) return 1;
  const byDimension = caps.maxDimension / Math.max(width, height);
  const byArea = Math.sqrt(caps.maxArea / (width * height));
  const limit = Math.min(desired, byDimension, byArea);
  return Math.max(1, Math.floor(limit * 10) / 10);
}