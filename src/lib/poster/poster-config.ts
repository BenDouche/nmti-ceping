export type PosterSizeId = "portrait";
export type PosterTemplateId = "badge" | "manual";

export type PosterSize = {
  id: PosterSizeId;
  label: string;
  width: number;
  height: number;
};

export type PosterTemplate = {
  id: PosterTemplateId;
  name: string;
  desc: string;
  /** 导出时的底色（写入 PNG，避免透明底） */
  background: string;
};

/**
 * 仅保留一种尺寸：3:4 竖版，适配手机查看（朋友圈 / 小红书 / 群聊信息流）。
 */
export const POSTER_SIZES: Record<PosterSizeId, PosterSize> = {
  portrait: { id: "portrait", label: "竖版 1080×1440", width: 1080, height: 1440 },
};

export const POSTER_TEMPLATES: Record<PosterTemplateId, PosterTemplate> = {
  badge: {
    id: "badge",
    name: "工牌版",
    desc: "像一张刚打印出来的工牌，纸感 + 硬阴影。",
    background: "#F4F1E8",
  },
  manual: {
    id: "manual",
    name: "说明书版",
    desc: "把说明书摘要拼成一张卡，直接发给同事。",
    background: "#F4F1E8",
  },
};

export const POSTER_TEMPLATE_LIST = Object.values(POSTER_TEMPLATES);

/**
 * 导出倍率：2x（1080×1440 → 2160×2880）。
 * 社交平台会再压一次，2x 已足够清晰；比 3x 少约 55% 像素，导出耗时接近减半。
 */
export const EXPORT_PIXEL_RATIO = 2;

/** 文件名形如 NMTI-GHDP-BOSS.png */
export function posterFileName(code: string, alias: string): string {
  const safeAlias = alias.replace(/[^A-Za-z0-9]/g, "") || "NMTI";
  return `NMTI-${code}-${safeAlias}.png`;
}

/** 二维码指向拉新入口：/quiz?from=<code> */
export function posterQrPath(code: string, siteUrl: string): string {
  return `${siteUrl}/quiz?from=${code}`;
}

/**
 * 海报固定水印（方案 §7 防镜像站）：域名 + 原创标记。
 * 盖在每张海报底部，被搬运的图会带着这行字，方便溯源。
 */
export function posterWatermarkText(siteUrl: string): string {
  let host = siteUrl;
  try {
    host = new URL(siteUrl).host;
  } catch {
    /* 非法 URL 时退回原文 */
  }
  return `NMTI 原创出品 · ${host}`;
}