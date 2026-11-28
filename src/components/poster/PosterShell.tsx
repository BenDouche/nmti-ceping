"use client";

import { forwardRef } from "react";
import { SITE_URL } from "@/lib/constants";
import { posterWatermarkText } from "@/lib/poster/poster-config";
import { NmtiMark } from "@/components/shared/NmtiLogo";

type Props = {
  width: number;
  height: number;
  backgroundColor?: string;
  children: React.ReactNode;
  /** 是否盖固定水印，默认开启 */
  watermark?: boolean;
};

/** 按底色感知亮度决定水印用亮字还是暗字 */
function isDarkBackground(hex: string): boolean {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return false;
  const value = parseInt(match[1], 16);
  const r = (value >> 16) & 0xff;
  const g = (value >> 8) & 0xff;
  const b = value & 0xff;
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

/**
 * 海报根容器：固定 CSS 尺寸，导出时像素尺寸 = width*2 × height*2。
 * 显式指定 fontFamily，保证导出子树不依赖 Tailwind 是否能被内联。
 * 右下角恒盖一行低对比度固定水印（域名 + 原创标记），随 PNG 一起导出。
 */
export const PosterShell = forwardRef<HTMLDivElement, Props>(function PosterShell(
  { width, height, backgroundColor = "#F4F1E8", children, watermark = true },
  ref,
) {
  const dark = isDarkBackground(backgroundColor);
  return (
    <div
      ref={ref}
      data-testid="poster-shell"
      style={{
        position: "relative",
        width,
        height,
        backgroundColor,
        fontFamily:
          '"NMTI Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
        overflow: "hidden",
      }}
    >
      {children}
      {watermark ? (
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontFamily: '"JetBrains Mono", "SFMono-Regular", Menlo, monospace',
            fontSize: 15,
            letterSpacing: "0.16em",
            color: dark ? "#F4F1E8" : "#0B0B0B",
            opacity: 0.4,
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          {/* 固定尺寸（不随断点变化），保证导出像素恒定 */}
          <NmtiMark inverse={dark} className="h-5 w-5 shrink-0" />
          <span>{posterWatermarkText(SITE_URL)}</span>
        </div>
      ) : null}
    </div>
  );
});