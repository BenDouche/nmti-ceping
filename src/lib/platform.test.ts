import { describe, expect, it } from "vitest";
import {
  DESKTOP_EXPORT_CAPS,
  MOBILE_EXPORT_CAPS,
  isAndroidUA,
  isIOSUA,
  isIPadOSUA,
  isWeChatUA,
  resolvePixelRatio,
} from "./platform";

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPAD_UA =
  "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPADOS_MAC_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const WECHAT_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.44(0x18002c2d) NetType/WIFI Language/zh_CN";
const MAC_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

describe("UA 判定", () => {
  it("识别 iOS 设备", () => {
    expect(isIOSUA(IPHONE_UA)).toBe(true);
    expect(isIOSUA(IPAD_UA)).toBe(true);
    expect(isIOSUA(MAC_UA)).toBe(false);
  });

  it("iPadOS 伪装成 macOS，靠触摸点补判", () => {
    expect(isIPadOSUA(IPADOS_MAC_UA, 5)).toBe(true);
    expect(isIPadOSUA(IPADOS_MAC_UA, 0)).toBe(false);
  });

  it("识别安卓与微信内置浏览器", () => {
    expect(isAndroidUA(ANDROID_UA)).toBe(true);
    expect(isAndroidUA(IPHONE_UA)).toBe(false);
    expect(isWeChatUA(WECHAT_UA)).toBe(true);
    expect(isWeChatUA(IPHONE_UA)).toBe(false);
  });
});

describe("resolvePixelRatio", () => {
  it("桌面竖版 1080×1440 在 desired=3 时保持 3x", () => {
    expect(resolvePixelRatio(1080, 1440, 3, DESKTOP_EXPORT_CAPS)).toBe(3);
  });

  it("桌面方形 1080×1080 保持 3x", () => {
    expect(resolvePixelRatio(1080, 1080, 3, DESKTOP_EXPORT_CAPS)).toBe(3);
  });

  it("移动端竖版收敛到 2.8x，且不越过 canvas 上限", () => {
    const ratio = resolvePixelRatio(1080, 1440, 3, MOBILE_EXPORT_CAPS);
    expect(ratio).toBe(2.8);
    expect(1080 * ratio).toBeLessThanOrEqual(MOBILE_EXPORT_CAPS.maxDimension);
    expect(1440 * ratio).toBeLessThanOrEqual(MOBILE_EXPORT_CAPS.maxDimension);
    expect(1080 * ratio * (1440 * ratio)).toBeLessThanOrEqual(
      MOBILE_EXPORT_CAPS.maxArea,
    );
  });

  it("移动端 story 尺寸收敛到 2.1x", () => {
    expect(resolvePixelRatio(1080, 1920, 3, MOBILE_EXPORT_CAPS)).toBe(2.1);
  });

  it("尺寸极大时不会低于 1x", () => {
    expect(resolvePixelRatio(10000, 10000, 1, MOBILE_EXPORT_CAPS)).toBe(1);
  });

  it("非法尺寸回退到 1x", () => {
    expect(resolvePixelRatio(0, 100, 3, DESKTOP_EXPORT_CAPS)).toBe(1);
    expect(resolvePixelRatio(100, -1, 3, DESKTOP_EXPORT_CAPS)).toBe(1);
  });
});