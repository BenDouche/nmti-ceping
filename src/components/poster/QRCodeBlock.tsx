"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

type Props = {
  value: string;
  /** 含静区的整块尺寸（px） */
  size?: number;
  /**
   * 用当前访问域名替换 value 的 origin（页脚等对外入口使用）。
   * 避免构建期环境差异导致二维码指向 localhost 等错误域名。
   */
  useCurrentOrigin?: boolean;
  /**
   * 生成倍率：按 size × renderScale 生成位图，再缩回 size 显示。
   * 海报导出会把整棵子树放大，默认 1 会让二维码模块发虚影响扫码；
   * 需要导出放大的模板应传入导出倍率。
   */
  renderScale?: number;
};

/** 二维码：客户端生成，白底静区，可直接进海报导出子树 */
export function QRCodeBlock({
  value,
  size = 200,
  useCurrentOrigin = false,
  renderScale = 1,
}: Props) {
  const [src, setSrc] = useState<string | null>(null);
  const rasterSize = Math.round(size * renderScale);

  useEffect(() => {
    let alive = true;
    const target = useCurrentOrigin ? window.location.origin : value;
    QRCode.toDataURL(target, {
      margin: 2,
      width: rasterSize,
      color: { dark: "#0B0B0B", light: "#FFFFFF" },
    })
      .then((dataUrl) => {
        if (alive) setSrc(dataUrl);
      })
      .catch(() => {
        if (alive) setSrc(null);
      });
    return () => {
      alive = false;
    };
  }, [value, rasterSize, useCurrentOrigin]);

  return (
    <div className="bg-white" style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt="扫码测试 NMTI"
          width={size}
          height={size}
          style={{ width: size, height: size, display: "block" }}
        />
      ) : (
        <div className="h-full w-full bg-white" />
      )}
    </div>
  );
}